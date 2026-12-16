# Benthic Intel: guide

Benthic Intel is a pure client-side web app. It uses HTML5, CSS3 (with Bootstrap 5 and bootstrap-icons), vanilla JavaScript (ES6+), free public APIs (Open-Meteo Marine, OBIS), and browser storage (localStorage and IndexedDB). There is no Node.js, no npm, no JSX and no build step.

## 1. Run the app locally (no Node.js)

Option A (simplest): double-click `index.html`, or drag it into a browser window. Everything works, except the service worker (offline caching) which browsers only allow over http or https.

Option B (recommended, enables offline and install): run any static server from the project folder. For example, with Python:

```
python -m http.server 8000
```

Then open http://localhost:8000/ in Chrome or Edge.

## 2. Verify the implementation

1. Open `tests/verify.html`. It should show "N of N checks passed" (logic for formatters, validators, triage engine and sea-level model).
2. Open the app and check the navbar: Explore, Act, Engage, About, the unit toggle (m / ft) and the Online badge.
3. Module checklist (all 16 must open with their title and "How it works" panel):

| # | Module | Quick check |
|---|---|---|
| 1 | Vertical Ocean-Depth Descent | Scroll the home page: depth readout goes from 0 m to 10,935 m |
| 2 | Ocean Basin Matrix | Click a column heading to sort; switch to Bar chart |
| 3 | Depth and Creature Comparator | Move the slider; turn on "Compare two depths" |
| 4 | Bathymetric Mapping Matrix | Move the rate slider; the finish year changes |
| 5 | Historical Expedition Logs | Submit an empty form (errors); add a record; reload (it stays) |
| 6 | Sea Level Rise Engine | Click 2.0 m; lead time shows 72 h |
| 7 | Scuba and Marine Tourism Hub | Filter by clarity; star a site; add a plan item |
| 8 | Sustainable Fishing Ledger | Click a map marker; save a catch in Sindh shelf (flagged Review) |
| 9 | Conservation and Policy Tracker | Choose status "Adopted"; move the 30 by 30 target |
| 10 | Seafood Traceability Tracker | Click sample code 8901234567890 |
| 11 | Live Marine Biodiversity Map | Change species; markers appear (live OBIS, or Sample data offline) |
| 12 | Citizen Science Portal | Submit a sighting; it appears in the feed; reload |
| 13 | Virtual Submersible Mode | Hold "Hold to descend" for 3 s; encounter and dive log appear |
| 14 | AI-Justified Triage Simulator | Load Sample 1 and triage; rule trace is listed |
| 15 | Coastline Pact and Pledge Hub | Sign a pledge; follow an area |
| 16 | Offline-First PWA Diagnostics | Shows connection, service worker, caches and IndexedDB counts |

4. Deep links work: `#/module/13`, `#/explore`, `#/about`. Unknown links show "Page not found".
5. Refresh the page after adding records in modules 5, 7, 8, 12 and 15. Data must still be there.

## 3. Project structure

```
index.html            entry page (loads the scripts in order)
manifest.webmanifest  PWA manifest
sw.js                 service worker (offline shell, API cache)
css/                  bootstrap.min.css, bootstrap-icons, oceanic.css (theme), fonts/
js/bootstrap.bundle.min.js
js/core/              base.js (store, state helpers), format.js, validators.js, ui.js (components)
js/services/          db.js (IndexedDB), marine-api.js, obis-api.js, triage-engine.js, coastal-model.js, pwa.js
js/data/              ocean-data.js (reference data), map-data.js (land outline)
js/modules/           m01 to m16 (one file per module) and registry.js
js/pages/pages.js     home, group, module, about and not-found pages
js/app.js             hash router, navbar and start-up
icons/, .nojekyll     icon and GitHub Pages setting
docs/                 API_AND_DATA.md, DEPLOYMENT.md, TEST_CASES.csv, project report (.docx)
tests/verify.html     logic checks in the browser
.github/workflows/    GitHub Pages deployment (no Node.js)
```

## 4. Push the updated project to the existing GitHub repository

Do not re-initialise the repository. Your `.git` folder keeps the history. Run these in your existing clone, after copying the new project files into it.

1. Check the state and the remote:

```
git status
git remote -v
```

2. Remove the old React/Vite files (they are no longer used). These commands ignore files that are already gone:

```
git rm -r --ignore-unmatch src dist node_modules public scripts vite.config.js vercel.json package.json package-lock.json .env.example
```

3. Stage everything in the new layout:

```
git add -A
git status
```

4. Commit:

```
git commit -m "Convert Benthic Intel to pure HTML, CSS, JavaScript and Bootstrap"
```

5. Push to main:

```
git push origin main
```

6. Open the repository on GitHub, go to Actions, and wait for "Deploy Benthic Intel to GitHub Pages" to finish green. Then open your Pages URL.

If `git status` shows the old files as deleted but the new ones as untracked, that is expected. `git add -A` takes care of both.

## 5. Troubleshooting

- The live page shows old content: hard refresh (Ctrl+F5) or use a private window. Then bump `SHELL_CACHE` in `sw.js`, commit and push again.
- Module 11 shows "Sample data": OBIS was not reachable. This is expected offline. The fallback is intended.
- Camera scan (Module 10) needs HTTPS or localhost and a browser with BarcodeDetector (Chrome on Android, or Chrome desktop with flags). Typing the code always works.
- Sound (Module 13) starts after you click "Enable sound" (browser autoplay rule).

## 6. Notes on changes from the React version

- Module 1 pressure value updates instantly. The React version counted it up on every scroll tick, so it lagged behind the depth.
- Sliders in Modules 3 and 4 update their numbers instantly, for the same reason.
- The service worker uses network-first for app files, so code changes reach users without a manual cache clear.
- All 16 modules, the routes, the navbar, the footer, the About page and the PWA features are preserved.
