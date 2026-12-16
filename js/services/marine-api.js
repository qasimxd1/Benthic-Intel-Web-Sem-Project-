/* Converted from src/services/marineApi.js (ES module -> classic script). Logic unchanged. */
(function (BI) {
'use strict';
/**
 * Open-Meteo Marine API client.
 * Free for non-commercial use, no API key. Docs: https://open-meteo.com/en/docs/marine-weather-api
 * Returns the first valid hourly sea-surface temperature and wave height for a point.
 */
const MARINE_URL = 'https://marine-api.open-meteo.com/v1/marine';

async function fetchSeaConditions(lat, lon, signal) {
  const params = new URLSearchParams({
    latitude: String(lat),
    longitude: String(lon),
    hourly: 'sea_surface_temperature,wave_height',
    timezone: 'UTC',
    forecast_days: '1',
  });

  const response = await fetch(`${MARINE_URL}?${params.toString()}`, { signal });
  if (!response.ok) {
    throw new Error(`Open-Meteo responded with status ${response.status}.`);
  }
  const json = await response.json();
  const sst = (json?.hourly?.sea_surface_temperature ?? []).find((v) => typeof v === 'number');
  const wave = (json?.hourly?.wave_height ?? []).find((v) => typeof v === 'number');

  if (sst === undefined) {
    throw new Error('No sea-surface temperature at this point (it may be land or sea ice).');
  }
  return { sst, wave: wave ?? null, source: 'Open-Meteo Marine API' };
}

BI.marine = { fetchSeaConditions };
})((window.BI = window.BI || {}));
