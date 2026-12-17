import { mkdir, open, readFile, rename } from "node:fs/promises";
import path from "node:path";

// Windows, antivirus and OneDrive can hold a file for a moment. These errors are worth a retry.
const BRIEF_LOCKS = new Set(["EPERM", "EBUSY", "EACCES"]);
const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

/**
 * Saves the whole text to a temporary file first, then swaps it in with one rename.
 * If the computer stops halfway, the old file is still complete: it is never half-written.
 */
async function saveAtomically(filePath, text) {
  const temporary = `${filePath}.tmp`;
  const handle = await open(temporary, "w");
  try {
    await handle.writeFile(text);
    await handle.sync();
  } finally {
    await handle.close();
  }

  for (let attempt = 1; ; attempt++) {
    try {
      return await rename(temporary, filePath);
    } catch (error) {
      if (!BRIEF_LOCKS.has(error.code) || attempt === 6) throw error;
      await wait(25 * attempt);
    }
  }
}

/**
 * Keeps a list of records in a JSON file.
 * Reads come from memory. Changes run one at a time (a queue), so two requests
 * can never overwrite each other's work.
 */
export function createJsonStore({ filePath, seedPath }) {
  let records;
  let loading;
  let queue = Promise.resolve();

  async function loadFromDisk() {
    let text;
    try {
      text = await readFile(filePath, "utf8");
    } catch (error) {
      if (error.code !== "ENOENT") throw error;
      // First run: start from the sample films.
      text = seedPath ? await readFile(seedPath, "utf8") : "[]";
      await mkdir(path.dirname(filePath), { recursive: true });
      await saveAtomically(filePath, text);
    }

    let data;
    try {
      data = JSON.parse(text);
    } catch {
      throw new Error(`${filePath} is not valid JSON. It was left unchanged: fix it or delete it.`);
    }
    if (!Array.isArray(data)) throw new Error(`${filePath} must contain a JSON list.`);
    records = data;
    return records;
  }

  const load = () => (loading ??= loadFromDisk());

  return {
    /** All records. Treat the list as read-only: change records only through update(). */
    async readAll() {
      await load();
      return records;
    },

    /**
     * Runs `change` on a copy of the records, saves the copy, then makes it the current list.
     * If `change` throws, nothing is saved. Returns whatever `change` returns.
     */
    update(change) {
      const run = queue.then(async () => {
        await load();
        // Copy the CURRENT list. (load() alone gives the list as it was first read from disk.)
        const draft = structuredClone(records);
        const result = change(draft);
        await saveAtomically(filePath, `${JSON.stringify(draft, null, 2)}\n`);
        records = draft;
        return result;
      });
      queue = run.catch(() => {});
      return run;
    },
  };
}
