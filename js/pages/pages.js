/* Page renderers: home, group lists, module page (with previous and next), about and not found. */
(function (BI) {
  'use strict';
  const { esc } = BI;
  const { formatNumber } = BI.fmt;
  const { SEAFLOOR_MAPPING, MPA_COVERAGE } = BI.data;

  const TEAM = [
    { name: 'Muhammad Qasim Shafique', roll: 'Fa24-BSSE-220-D', role: 'Group leader, project setup, routing, Context API, deployment, GCR submission' },
    { name: 'M. Shehroz Awan', roll: 'Fa24-BSSE-205-D', role: 'UI/UX design, Bootstrap layout, oceanic CSS theme, accessibility' },
    { name: 'Taha Sadiq', roll: 'Fa24-BSSE-199-D', role: 'Components and API integration: Open-Meteo, OBIS, custom hooks, IndexedDB CRUD' },
    { name: 'Zain', roll: 'Fa24-BSSE-219-D', role: 'Testing, Lighthouse checks, documentation, demo video, triage and PWA diagnostics' },
  ];

  const STACK = [
    ['HTML5', 'Semantic header, nav, main, section, article, footer'],
    ['CSS3', 'Custom properties, glassmorphism, keyframes, media queries, reduced motion'],
    ['JavaScript (ES6+)', 'Classic browser scripts, async/await, fetch, AbortController, Web Audio, BarcodeDetector'],
    ['Bootstrap 5', 'Responsive grid, navbar, cards, modals, tables, tabs, forms, accordion (local copy, no CDN)'],
    ['Hash routing (#/)', 'Six routes plus deep links to 16 modules, refresh-safe on GitHub Pages and from disk'],
    ['Global store (BI.store)', 'Shared state: units, favourites, pledges, followed areas, online status'],
    ['Local state helpers', 'BI.localState (localStorage) and BI.indexedStore (IndexedDB CRUD list controller)'],
    ['localStorage + IndexedDB', 'Preferences in localStorage; CRUD records in IndexedDB'],
    ['Service Worker (PWA)', 'Offline app shell and cached API responses'],
    ['Inline SVG maps', 'Equirectangular world map with land outline pre-generated from world-atlas data'],
  ];

  const APIS = [
    ['Open-Meteo Marine API', 'Sea-surface temperature and wave height (Module 2)', 'Free, no key, non-commercial use'],
    ['OBIS API (api.obis.org)', 'Species sighting records (Module 11)', 'Open access, no key'],
    ['Bundled JS data', 'Depth zones, submersibles, treaties, dive sites, fishing zones, expeditions', 'Offline fallback for every API module'],
  ];

  const pageHeader = (title, lead) => `<header class="bi-page-header">
      <h1 class="display-6 bi-title fw-bold">${esc(title)}</h1>
      <p class="lead bi-muted">${esc(lead)}</p></header>`;

  const noop = () => undefined;

  BI.pages.home = function home(main) {
    main.innerHTML = `<div class="container pt-4">
        <section class="bi-hero">
          ${BI.ui.bubbleField()}
          <div class="position-relative">
            <p class="text-info text-uppercase small mb-1">Marine Dynamics Hub</p>
            <h1 class="display-4 fw-bold bi-title">Benthic Intel</h1>
            <p class="lead bi-muted col-lg-8 px-0">
              Scroll down from the shoreline to the deepest trench. Then open the modules to compare oceans, model sea-level risk,
              track policy, report sightings and test a triage engine.
            </p>
            <div class="d-flex flex-wrap gap-2">
              <a href="#/explore" class="btn btn-ocean">Enter the dashboard</a>
              <a href="#/module/13" class="btn btn-outline-info">Try the submersible</a>
            </div>
          </div>
        </section>
      </div>
      <div id="home-depth"></div>
      <div class="container py-4">
        <div class="row g-3 mb-4">
          <div class="col-6 col-md-3">${BI.ui.statTile({ icon: 'bi-map', label: 'Seafloor mapped', value: `~${SEAFLOOR_MAPPING.mappedPct}%`, hint: SEAFLOOR_MAPPING.yearLabel })}</div>
          <div class="col-6 col-md-3">${BI.ui.statTile({ icon: 'bi-shield-check', label: 'Ocean protected', value: `~${MPA_COVERAGE.currentPct}%`, hint: `Target ${MPA_COVERAGE.targetPct}% by 2030` })}</div>
          <div class="col-6 col-md-3">${BI.ui.statTile({ icon: 'bi-arrow-down', label: 'Deepest point', value: '10,935 m', hint: 'Challenger Deep' })}</div>
          <div class="col-6 col-md-3">${BI.ui.statTile({ icon: 'bi-grid-3x3-gap', label: 'Modules', value: String(BI.registry.MODULES.length), hint: 'Across three groups' })}</div>
        </div>
        <div class="row g-3">
          ${Object.entries(BI.registry.GROUPS).map(([name, meta]) => `<div class="col-md-4">
            <a href="#${meta.path}" class="text-decoration-none text-reset d-block h-100">
              <div class="glass lift p-4 h-100 glow-border">
                <i class="bi ${meta.icon} fs-2 text-info" aria-hidden="true"></i>
                <h2 class="h4 mt-2">${name}</h2>
                <p class="bi-muted mb-0">${esc(meta.description)}</p>
              </div></a></div>`).join('')}
        </div>
        <h2 class="h4 mt-5 mb-3 bi-section-title">Featured modules</h2>
        <div class="row g-3">
          ${[2, 6, 11, 14].map((id) => `<div class="col-sm-6 col-lg-3">${BI.ui.moduleCard(BI.registry.getModule(id))}</div>`).join('')}
        </div>
      </div>`;
    const teardown = BI.modules[1].mount(BI.$('#home-depth', main));
    return teardown || noop;
  };

  BI.pages.group = function group(main, groupName) {
    const meta = BI.registry.GROUPS[groupName];
    main.innerHTML = `<div class="container py-4">
        <header class="bi-page-header">
          <h1 class="display-6 bi-title fw-bold"><i class="bi ${meta.icon} me-2" aria-hidden="true"></i>${esc(groupName)}</h1>
          <p class="lead bi-muted">${esc(meta.description)}</p>
        </header>
        <div class="col-md-6 mb-4 px-0">${BI.ui.searchBar({ id: 'group-search', placeholder: `Search ${groupName} modules`, label: `Search ${groupName} modules` })}</div>
        <div id="group-list"></div>
      </div>`;
    const input = BI.$('#group-search', main);
    const list = BI.$('#group-list', main);
    const draw = () => {
      const q = input.value.trim().toLowerCase();
      const items = BI.registry.MODULES.filter((m) => m.group === groupName && (!q || `${m.title} ${m.summary}`.toLowerCase().includes(q)));
      list.innerHTML = items.length === 0
        ? BI.ui.emptyState({ title: 'No module matches your search', text: 'Try a shorter word.' })
        : `<div class="row g-3">${items.map((m) => `<div class="col-sm-6 col-lg-4">${BI.ui.moduleCard(m)}</div>`).join('')}</div>`;
    };
    input.addEventListener('input', draw);
    draw();
    return noop;
  };

  BI.pages.module = function modulepage(main, id) {
    const entry = BI.registry.getModule(id);
    if (!entry || !BI.modules[entry.id]) return BI.pages.notFound(main);
    const prev = BI.registry.MODULES.find((m) => m.id === entry.id - 1);
    const next = BI.registry.MODULES.find((m) => m.id === entry.id + 1);
    main.innerHTML = `<div id="module-root"></div>
      <div class="container pb-4">
        <nav class="d-flex justify-content-between gap-2" aria-label="Module navigation">
          ${prev ? `<a class="btn btn-outline-info" href="#/module/${prev.id}">Previous: ${esc(prev.title)}</a>` : '<span></span>'}
          ${next ? `<a class="btn btn-outline-info" href="#/module/${next.id}">Next: ${esc(next.title)}</a>` : '<span></span>'}
        </nav>
      </div>`;
    const teardown = BI.modules[entry.id].mount(BI.$('#module-root', main));
    return teardown || noop;
  };

  BI.pages.about = function about(main) {
    const tabs = [
      ['pane-team', 'Team and roles', true],
      ['pane-stack', 'Tech stack', false],
      ['pane-apis', 'APIs and data', false],
      ['pane-ethics', 'Privacy and ethics', false],
    ];
    main.innerHTML = `<div class="container py-4">
        ${pageHeader('About and project documentation', 'Team, technology, data sources and the ethics rules followed by this project.')}
        <div class="glass p-3 p-md-4">
          <ul class="nav nav-pills mb-3" role="tablist">
            ${tabs.map(([id, title, active]) => `<li class="nav-item" role="presentation">
              <button class="nav-link ${active ? 'active' : ''}" id="${id}-tab" data-bs-toggle="tab" data-bs-target="#${id}" type="button" role="tab" aria-controls="${id}" aria-selected="${active}">${title}</button>
            </li>`).join('')}
          </ul>
          <div class="tab-content">
            <div class="tab-pane fade show active" id="pane-team" role="tabpanel" aria-labelledby="pane-team-tab" tabindex="0">
              <div class="table-responsive"><table class="table table-hover table-dark table-dark-glass align-middle">
                <thead><tr><th>Member</th><th>Roll number</th><th>Role and tasks</th></tr></thead>
                <tbody>${TEAM.map((t) => `<tr><td>${esc(t.name)}</td><td class="bi-mono">${esc(t.roll)}</td><td>${esc(t.role)}</td></tr>`).join('')}</tbody>
              </table></div>
              <p class="small bi-muted mb-0">Course: Web Engineering (Lab) SEE6503. Instructor: Ms. Laraib Tariq.</p>
            </div>
            <div class="tab-pane fade" id="pane-stack" role="tabpanel" aria-labelledby="pane-stack-tab" tabindex="0">
              <div class="table-responsive"><table class="table table-dark table-dark-glass">
                <thead><tr><th>Technology</th><th>Used for</th></tr></thead>
                <tbody>${STACK.map(([a, b]) => `<tr><td>${esc(a)}</td><td>${esc(b)}</td></tr>`).join('')}</tbody>
              </table></div>
            </div>
            <div class="tab-pane fade" id="pane-apis" role="tabpanel" aria-labelledby="pane-apis-tab" tabindex="0">
              <div class="table-responsive"><table class="table table-dark table-dark-glass">
                <thead><tr><th>Source</th><th>Used for</th><th>Access</th></tr></thead>
                <tbody>${APIS.map(([a, b, c]) => `<tr><td>${esc(a)}</td><td>${esc(b)}</td><td>${esc(c)}</td></tr>`).join('')}</tbody>
              </table></div>
              <p class="small bi-muted">Full endpoint details are in docs/API_AND_DATA.md.</p>
            </div>
            <div class="tab-pane fade" id="pane-ethics" role="tabpanel" aria-labelledby="pane-ethics-tab" tabindex="0">
              <ul>
                <li>All records are dummy or test data. No real personal data, phone numbers or CNICs are collected.</li>
                <li>No API keys are used. The app is free to run and has no paid services.</li>
                <li>Every user-entered value is escaped before display, never inserted as raw HTML.</li>
                <li>Forms are validated on the client before anything is saved.</li>
                <li>Figures and sources are marked approximate and must be re-checked before real-world use.</li>
              </ul>
              <span class="badge bg-info text-dark">Client-side only</span> <span class="badge bg-success">No backend</span>
            </div>
          </div>
        </div>
      </div>`;
    return noop;
  };

  BI.pages.notFound = function notFound(main) {
    main.innerHTML = `<div class="container py-5 text-center">
        <i class="bi bi-compass fs-1 text-info" aria-hidden="true"></i>
        <h1 class="display-5 mt-3">Page not found</h1>
        <p class="bi-muted">This page is outside the charted waters. Check the address or return to the dashboard.</p>
        <a href="#/" class="btn btn-ocean">Back to home</a>
      </div>`;
    return noop;
  };
})((window.BI = window.BI || {}));
