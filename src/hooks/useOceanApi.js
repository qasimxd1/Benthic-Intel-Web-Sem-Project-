import { useCallback, useEffect, useState } from 'react';

/**
 * Custom hook for REST API calls with loading, error and retry states.
 * The loader receives an AbortSignal; pending requests are cancelled when the
 * component unmounts or the dependencies change, so no stale data overwrites new data.
 *
 * @param {(signal: AbortSignal) => Promise<any>} loader  async function that calls fetch
 * @param {Array} deps   values that trigger a new request when they change
 * @returns {{ data: any, loading: boolean, error: string|null, reload: Function }}
 */
export function useOceanApi(loader, deps = []) {
  const [state, setState] = useState({ data: null, loading: true, error: null });
  const [version, setVersion] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    let active = true;
    setState((s) => ({ ...s, loading: true, error: null }));

    (async () => {
      try {
        const data = await loader(controller.signal);
        if (active) setState({ data, loading: false, error: null });
      } catch (err) {
        if (active && err.name !== 'AbortError') {
          setState({ data: null, loading: false, error: err.message || 'The request failed.' });
        }
      }
    })();

    return () => {
      active = false;
      controller.abort();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [...deps, version]);

  const reload = useCallback(() => setVersion((v) => v + 1), []);
  return { ...state, reload };
}

export default useOceanApi;
