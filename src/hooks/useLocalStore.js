import { useCallback, useEffect, useState } from 'react';

/**
 * Custom hook: a useState-like value persisted to localStorage.
 * Reads safely (bad JSON or blocked storage falls back to the initial value) and
 * writes safely (quota or private-mode errors are ignored, so the UI keeps working).
 *
 * @param {string} key      localStorage key, e.g. 'bi:favourites'
 * @param {*}      initial  value used when nothing is stored yet
 * @returns {[*, Function]} current value and a setter (accepts a value or an updater function)
 */
export function useLocalStore(key, initial) {
  const [value, setValue] = useState(() => {
    try {
      const raw = window.localStorage.getItem(key);
      return raw === null ? initial : JSON.parse(raw);
    } catch {
      return initial;
    }
  });

  useEffect(() => {
    try {
      window.localStorage.setItem(key, JSON.stringify(value));
    } catch {
      /* storage full or unavailable: keep the in-memory value */
    }
  }, [key, value]);

  const set = useCallback((next) => {
    setValue((prev) => (typeof next === 'function' ? next(prev) : next));
  }, []);

  return [value, set];
}

export default useLocalStore;
