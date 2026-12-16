# Benthic Intel: GitHub Pages deployment

Benthic Intel is a pure static site: HTML, CSS, vanilla JavaScript and a local copy of Bootstrap. There is no build step and no Node.js or npm.

## 1. Repository name and URL

Expected project-site URL: `https://YOUR-GITHUB-USERNAME.github.io/Benthic-Intel-Web-Sem-Project-/`

All paths in the site are relative, so the app works under any repository name without configuration.

## 2. Push updates

See GUIDE.md for the exact git commands.

## 3. Enable GitHub Pages

1. Repository **Settings > Pages**.
2. **Build and deployment > Source**: select **GitHub Actions**.
3. The workflow `.github/workflows/deploy.yml` copies `index.html`, `sw.js`, `manifest.webmanifest`, `css/`, `js/`, `icons/` and `.nojekyll` into a site artifact and publishes it. The `docs/` folder and the tests are not published.
4. Check the **Actions** tab for a green run.

## 4. Updating a deployed site

Browsers cache the app through the service worker. After you change files, bump `SHELL_CACHE` in `sw.js` (for example `benthic-shell-v2`) so old caches are removed. Users who reload also get fresh copies because shell files are fetched network-first.

## 5. Routing

The app uses hash routes (`#/module/13`), so no server rewrite rules are needed on GitHub Pages.

## 6. Troubleshooting

- Hard refresh with Ctrl+F5, or use a private window.
- DevTools > Application > Service Workers: unregister the old worker and reload.
- Confirm `css/bootstrap.min.css` and `js/app.js` return HTTP 200 in the Network tab.
