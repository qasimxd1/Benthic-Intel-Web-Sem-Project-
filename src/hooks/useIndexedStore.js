import { useCallback, useEffect, useState } from 'react';
import { listRecords, addRecord, updateRecord, removeRecord, seedIfEmpty } from '../services/db.js';

/**
 * Custom hook: full CRUD on one IndexedDB object store with loading and error states.
 *
 * @param {string} storeName  one of the stores defined in services/db.js
 * @param {Array}  seed       optional starter records, inserted only when the store is empty
 */
export function useIndexedStore(storeName, seed = []) {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const reload = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      setItems(await listRecords(storeName));
    } catch (err) {
      setError(err.message || 'Could not read local data.');
    } finally {
      setLoading(false);
    }
  }, [storeName]);

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        await seedIfEmpty(storeName, seed);
      } catch {
        /* seeding is optional; reload reports any real storage error */
      }
      if (active) reload();
    })();
    return () => {
      active = false;
    };
    // seed is a module-level constant in every caller, so it is intentionally not a dependency
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [storeName, reload]);

  const add = useCallback(async (data) => {
    await addRecord(storeName, data);
    await reload();
  }, [storeName, reload]);

  const update = useCallback(async (id, data) => {
    await updateRecord(storeName, id, data);
    await reload();
  }, [storeName, reload]);

  const remove = useCallback(async (id) => {
    await removeRecord(storeName, id);
    await reload();
  }, [storeName, reload]);

  return { items, loading, error, reload, add, update, remove };
}

export default useIndexedStore;
