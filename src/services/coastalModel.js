/**
 * Illustrative sea-level rise model (teaching model, not a forecast).
 *
 * Exposure share = rise / (elevation x 0.5 + 1.5), capped at 90 percent.
 * Lower-lying cities lose a larger share for the same rise. The formula is
 * deliberately simple so every number on screen can be explained in a viva.
 *
 * Evacuation lead time (hours authorities need to warn and move residents):
 *   rise up to 0.5 m  -> 24 h
 *   rise up to 1.0 m  -> 48 h
 *   rise above 1.0 m  -> 72 h
 */
export function exposureShare(riseM, elevationM) {
  if (!(riseM > 0)) return 0;
  return Math.min(0.9, riseM / (elevationM * 0.5 + 1.5));
}

export function leadTimeHours(riseM) {
  if (riseM <= 0.5) return 24;
  if (riseM <= 1.0) return 48;
  return 72;
}

export function leadTimeLevel(hours) {
  if (hours >= 72) return 'danger';
  if (hours >= 48) return 'warning';
  return 'success';
}

export function cityExposure(city, riseM) {
  const share = exposureShare(riseM, city.elevationM);
  const exposed = Math.round(city.population * share);
  const leadHours = leadTimeHours(riseM);
  return { share, exposed, leadHours, level: leadTimeLevel(leadHours) };
}
