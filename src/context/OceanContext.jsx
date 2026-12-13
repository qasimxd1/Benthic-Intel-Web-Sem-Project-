import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import useLocalStore from '../hooks/useLocalStore.js';

/**
 * Global state shared with the Context API.
 * Lives here: preferences (units), favourite dive sites, signed pledges, followed coastal areas
 * and the online/offline status. Each value is persisted in localStorage under a 'bi:' key.
 * Local component state (form inputs, slider positions) stays in useState inside each module.
 */
const OceanContext = createContext(null);

function useOnlineStatus() {
  const [online, setOnline] = useState(() => (typeof navigator === 'undefined' ? true : navigator.onLine));
  useEffect(() => {
    const up = () => setOnline(true);
    const down = () => setOnline(false);
    window.addEventListener('online', up);
    window.addEventListener('offline', down);
    return () => {
      window.removeEventListener('online', up);
      window.removeEventListener('offline', down);
    };
  }, []);
  return online;
}

function toggleIn(list, id) {
  return list.includes(id) ? list.filter((x) => x !== id) : [...list, id];
}

export function OceanProvider({ children }) {
  const [prefs, setPrefs] = useLocalStore('bi:prefs', { units: 'metric' });
  const [favourites, setFavourites] = useLocalStore('bi:favourites', []);
  const [pledges, setPledges] = useLocalStore('bi:pledges', []);
  const [followed, setFollowed] = useLocalStore('bi:followed', []);
  const online = useOnlineStatus();

  const setUnits = useCallback((units) => setPrefs((p) => ({ ...p, units })), [setPrefs]);
  const toggleFavourite = useCallback((id) => setFavourites((list) => toggleIn(list, id)), [setFavourites]);
  const togglePledge = useCallback((id) => setPledges((list) => toggleIn(list, id)), [setPledges]);
  const toggleFollow = useCallback((id) => setFollowed((list) => toggleIn(list, id)), [setFollowed]);

  const value = useMemo(
    () => ({
      units: prefs.units,
      setUnits,
      favourites,
      toggleFavourite,
      pledges,
      togglePledge,
      followed,
      toggleFollow,
      online,
    }),
    [prefs.units, setUnits, favourites, toggleFavourite, pledges, togglePledge, followed, toggleFollow, online]
  );

  return <OceanContext.Provider value={value}>{children}</OceanContext.Provider>;
}

export function useOcean() {
  const ctx = useContext(OceanContext);
  if (!ctx) throw new Error('useOcean must be used inside <OceanProvider>.');
  return ctx;
}
