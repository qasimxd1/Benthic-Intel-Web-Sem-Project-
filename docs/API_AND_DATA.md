# APIs and Data Sources

Benthic Intel is a front-end single-page application. It has no backend server and no database server.

| Source | Type | Used in | Key needed | Terms | Failure handling |
|---|---|---|---|---|---|
| Open-Meteo Marine API `https://marine-api.open-meteo.com/v1/marine` | Public REST (GET) | Module 2 (sea-surface temperature, wave height) | No | Free for non-commercial use | Falls back to the bundled mean temperature for that ocean; status badge shows "Live unavailable" |
| OBIS API `https://api.obis.org/v3/occurrence` | Public REST (GET) | Module 11 (species sightings) | No | Open access | Falls back to bundled sample sightings; the badge reads "Sample data" |
| Bundled JSON (`src/data/oceanData.js`) | Local data | Modules 1, 3, 4, 7, 8, 9, 15 and fallbacks | No | Compiled from public references (approximate) | Always available offline |
| Browser localStorage | Browser storage | Units, favourites, pledges, followed areas, dive plan | No | Per device | Safe read/write; errors ignored |
| Browser IndexedDB (`benthic-intel` v1) | Browser database | Expedition logs, sightings, catch ledger, triage reports, lookups | No | Per device | Clear error messages if unavailable |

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

Figures in the app are approximate and rounded for teaching. Check them before any real-world use:
- Seafloor mapping: Seabed 2030 (https://seabed2030.org)
- Protected ocean: IUCN Protected Planet (https://www.iucn.org)
- Treaties: UN treaty records, UNFCCC, CBD (https://www.cbd.int/gbf)
- Population and elevation for coastal cities: rounded public estimates, used only for the illustrative model.

## Ethics and security

- No API keys are needed. If a key is ever added, use an environment variable (`VITE_*`) and never commit it.
- All user records are dummy or test data. No real personal data is collected.
- User input is rendered by React as text. The code never uses innerHTML or dangerouslySetInnerHTML.
- Forms are validated on the client before saving.
