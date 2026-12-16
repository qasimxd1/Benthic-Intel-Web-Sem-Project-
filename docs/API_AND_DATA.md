# APIs and data sources

Benthic Intel is a client-side application. There is no backend server and no database server.

| Source | Type | Used in | Key | Failure handling |
|---|---|---|---|---|
| Open-Meteo Marine API `https://marine-api.open-meteo.com/v1/marine` | Public REST (GET) | Module 2 (sea-surface temperature) | No | Falls back to bundled mean temperature; badge shows "Live unavailable" |
| OBIS API `https://api.obis.org/v3/occurrence` | Public REST (GET) | Module 11 (species sightings) | No | Falls back to bundled sample sightings; badge reads "Sample data" |
| Bundled data (`js/data/ocean-data.js`) | Local JS | Modules 1, 3, 4, 7, 8, 9, 15 and fallbacks | No | Always available offline |
| Map geometry (`js/data/map-data.js`) | Local JS, generated once from world-atlas land-110m with d3-geo | Modules 8 and 11 | No | Always available |
| localStorage | Browser storage | Units, favourites, pledges, followed areas, dive plan | No | Safe read and write |
| IndexedDB `benthic-intel` v1 | Browser database | Expedition logs, sightings, catch ledger, triage reports, lookups | No | Clear error messages |

## Example requests

```
GET https://marine-api.open-meteo.com/v1/marine?latitude=-60&longitude=0&hourly=sea_surface_temperature,wave_height&timezone=UTC&forecast_days=1
GET https://api.obis.org/v3/occurrence?scientificname=Rhincodon%20typus&size=80
```

## IndexedDB schema

| Store | Key | Fields |
|---|---|---|
| expeditions | id | year, name, leader, vessel, depthM, lifeObserved, findings, seeded, createdAt, updatedAt |
| sightings | id | species, location, lat, lon, date, depthM, notes, photo (data URL), createdAt, updatedAt |
| catches | id | date, zoneId, species, kg, createdAt, updatedAt |
| reports | id | input {type, severity, location, description}, output {category, department, priority, rules}, createdAt |
| lookups | id | code, note, createdAt |

## Figures and sources

Figures are approximate and rounded for teaching. Check them before real-world use: Seabed 2030 (https://seabed2030.org), IUCN Protected Planet (https://www.iucn.org), UN treaty records, UNFCCC, CBD (https://www.cbd.int/gbf).

## Ethics and security

- No API keys are needed.
- All user records are dummy or test data.
- Every user-entered value is escaped with `BI.esc()` before it is written into HTML.
- Forms are validated on the client before saving.
