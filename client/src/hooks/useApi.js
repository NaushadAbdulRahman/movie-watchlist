import { useCallback, useEffect, useRef, useState } from "react";

/**
 * Loads data from the API and tracks the three states every page needs: loading, error and data.
 *
 * `key` names what is loaded (for example the movie id). When it changes, the data loads again.
 * `load` receives an AbortSignal, so an old request is cancelled when the key changes or the page closes.
 * `reload()` fetches again, for example after a "Try again" button.
 * While new data loads, the previous data stays on screen, so the page does not flash empty.
 */
export function useApi(load, key) {
  const [result, setResult] = useState({ key: null, data: null, error: null });
  const [attempt, setAttempt] = useState(0);
  const requestKey = `${key}#${attempt}`;

  // Always call the newest `load`, without restarting the request on every render.
  const latestLoad = useRef(load);
  useEffect(() => {
    latestLoad.current = load;
  });

  useEffect(() => {
    const controller = new AbortController();
    latestLoad
      .current(controller.signal)
      .then((data) => setResult({ key: requestKey, data, error: null }))
      .catch((error) => {
        if (error.name !== "AbortError") setResult({ key: requestKey, data: null, error });
      });
    return () => controller.abort();
  }, [requestKey]);

  const reload = useCallback(() => setAttempt((count) => count + 1), []);
  const loading = result.key !== requestKey;

  return { data: result.data, error: loading ? null : result.error, loading, reload };
}
