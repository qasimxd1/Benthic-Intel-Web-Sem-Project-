/* Converted from src/services/obisApi.js (ES module -> classic script). Logic unchanged. */
(function (BI) {
'use strict';
/**
 * OBIS (Ocean Biodiversity Information System) API client.
 * Open access, no API key. Docs: https://api.obis.org
 * Returns normalised sighting records with numeric coordinates only.
 */
const OBIS_URL = 'https://api.obis.org/v3/occurrence';

async function fetchSightings(scientificName, signal, size = 80) {
  const params = new URLSearchParams({
    scientificname: scientificName,
    size: String(size),
  });

  const response = await fetch(`${OBIS_URL}?${params.toString()}`, { signal });
  if (!response.ok) {
    throw new Error(`OBIS responded with status ${response.status}.`);
  }
  const json = await response.json();
  const rows = Array.isArray(json?.results) ? json.results : [];

  return rows
    .filter((r) => typeof r.decimalLatitude === 'number' && typeof r.decimalLongitude === 'number')
    .map((r) => ({
      species: r.scientificName || scientificName,
      lat: r.decimalLatitude,
      lon: r.decimalLongitude,
      date: String(r.eventDate || '').slice(0, 10),
      depthM: typeof r.depth === 'number' ? r.depth : null,
    }));
}

BI.obis = { fetchSightings };
})((window.BI = window.BI || {}));
