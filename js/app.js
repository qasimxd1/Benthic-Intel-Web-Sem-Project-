/*
 * App shell: hash router (same routes as the React HashRouter), navbar, and start-up.
 * Routes: #/ home, #/explore, #/act, #/engage, #/module/1 to #/module/16, #/about, anything else = not found.
 */
(function (BI) {
  'use strict';

  const GROUP_ROUTES = { '/explore': 'Explore', '/act': 'Act', '/engage': 'Engage' };
  let teardown = null;

  function routePath() {
    const raw = (window.location.hash || '').replace(/^#/, '') || '/';
    const path = raw.split('?')[0].replace(/\/+$/, '');
    return path === '' ? '/' : path;
  }

  function runTeardown() {
    if (teardown) {
      try {
        teardown();
      } catch (err) {
        console.error(err);
      }
    }
    teardown = null;
  }

  function updateNav(path) {
    BI.$$('[data-nav]').forEach((link) => {
      const active = link.getAttribute('data-nav') === path;
      link.classList.toggle('active', active);
      if (active) link.setAttribute('aria-current', 'page');
      else link.removeAttribute('aria-current');
    });
  }

  function render() {
    runTeardown();
    const main = BI.$('#main');
    const path = routePath();
    let match;
    if (path === '/') teardown = BI.pages.home(main);
    else if (GROUP_ROUTES[path]) teardown = BI.pages.group(main, GROUP_ROUTES[path]);
    else if (path === '/about') teardown = BI.pages.about(main);
    else if ((match = /^\/module\/([^/]+)$/.exec(path))) teardown = BI.pages.module(main, match[1]);
    else teardown = BI.pages.notFound(main);
    updateNav(path);
    window.scrollTo(0, 0);
  }

  function paintNavbar(s) {
    const units = BI.$('#units-toggle');
    if (!units) return;
    units.textContent = s.units === 'metric' ? 'm' : 'ft';
    units.setAttribute('aria-label', `Switch depth units, currently ${s.units}`);
    const badge = BI.$('#online-badge');
    badge.className = `badge rounded-pill ${s.online ? 'bg-success' : 'bg-warning text-dark'}`;
    badge.textContent = s.online ? 'Online' : 'Offline';
  }

  function buildNavbar() {
    BI.$('#app-nav').innerHTML = `<nav class="navbar navbar-expand-lg navbar-dark sticky-top glass-nav" aria-label="Main">
      <div class="container">
        <a class="navbar-brand fw-bold" href="#/"><i class="bi bi-water bi-brand-mark me-1" aria-hidden="true"></i>Benthic Intel</a>
        <button class="navbar-toggler" type="button" data-bs-toggle="collapse" data-bs-target="#main-nav" aria-controls="main-nav" aria-expanded="false" aria-label="Toggle navigation">
          <span class="navbar-toggler-icon"></span>
        </button>
        <div class="collapse navbar-collapse" id="main-nav">
          <ul class="navbar-nav me-auto">
            <li class="nav-item"><a class="nav-link" href="#/explore" data-nav="/explore">Explore</a></li>
            <li class="nav-item"><a class="nav-link" href="#/act" data-nav="/act">Act</a></li>
            <li class="nav-item"><a class="nav-link" href="#/engage" data-nav="/engage">Engage</a></li>
            <li class="nav-item"><a class="nav-link" href="#/about" data-nav="/about">About</a></li>
          </ul>
          <div class="d-flex align-items-center gap-2">
            <button type="button" id="units-toggle" class="btn btn-sm btn-outline-info">m</button>
            <span id="online-badge" class="badge rounded-pill bg-success" role="status">Online</span>
          </div>
        </div>
      </div>
    </nav>`;
    BI.$('#units-toggle').addEventListener('click', () => {
      BI.store.set({ units: BI.store.state.units === 'metric' ? 'imperial' : 'metric' });
    });
    paintNavbar(BI.store.state);
    BI.store.subscribe((s) => paintNavbar(s));
  }

  function init() {
    buildNavbar();
    window.addEventListener('online', () => BI.store.set({ online: true }));
    window.addEventListener('offline', () => BI.store.set({ online: false }));
    window.addEventListener('hashchange', render);
    render();
    BI.pwa.register();
  }

  document.addEventListener('DOMContentLoaded', init);
})((window.BI = window.BI || {}));
