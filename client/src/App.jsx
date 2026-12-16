import { useEffect, useState } from "react";
import { request } from "./lib/api.js";

/** Asks the API if it is alive. `result` is null while we wait for the answer. */
function useServerHealth() {
  const [attempt, setAttempt] = useState(0);
  const [result, setResult] = useState(null);

  useEffect(() => {
    const controller = new AbortController();

    request("/health", { signal: controller.signal })
      .then(() => setResult({ alive: true }))
      .catch((error) => {
        if (error.name !== "AbortError") setResult({ alive: false, message: error.message });
      });

    return () => controller.abort();
  }, [attempt]);

  function checkAgain() {
    setResult(null);
    setAttempt((count) => count + 1);
  }

  return { result, checkAgain };
}

export default function App() {
  const { result, checkAgain } = useServerHealth();

  return (
    <main className="mx-auto flex min-h-dvh max-w-5xl flex-col justify-center gap-6 px-6 py-16 sm:px-10">
      <p className="text-2xl font-semibold font-stretch-expanded">Dusted</p>

      <div aria-live="polite" className="max-w-2xl">
        {result === null && <StatusText title="Asking the server" />}
        {result?.alive && (
          <StatusText
            title="The server is alive"
            detail="React asked Express a question, and Express answered."
          />
        )}
        {result?.alive === false && (
          <StatusText title="No answer yet" detail={result.message} isError />
        )}
      </div>

      <button
        type="button"
        onClick={checkAgain}
        className="h-11 w-fit cursor-pointer rounded-md bg-primary px-5 font-semibold transition-colors duration-150 hover:bg-[#c90812]"
      >
        Check again
      </button>
    </main>
  );
}

function StatusText({ title, detail, isError = false }) {
  return (
    <>
      <h1 className="text-5xl leading-none font-semibold tracking-tight text-balance font-stretch-expanded sm:text-6xl">
        {title}
      </h1>
      {detail && (
        <p className={`mt-5 text-lg ${isError ? "text-primary-text" : "text-muted"}`}>{detail}</p>
      )}
    </>
  );
}
