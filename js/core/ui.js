/*
 * Reusable UI pieces. Each function returns an HTML string (or attaches behaviour), so every
 * component keeps the Bootstrap classes and ARIA attributes of the original React components.
 */
(function (BI) {
  'use strict';
  const esc = BI.esc;
  const pad2 = (n) => String(n).padStart(2, '0');

  BI.ui = {};

  /** The invalid-feedback line that belongs to a form control (same wrapper, not just the next sibling). */
  BI.ui.feedbackFor = (input) => input.parentElement.querySelector(':scope > .invalid-feedback');

  /** ModuleFrame: number, group, title, summary and a "How it works" list. */
  BI.ui.frame = function frame(meta, body = '') {
    const { id, group, icon, title, summary, howItWorks = [] } = meta;
    return `<article id="module-${id}" class="container py-4 bi-fade-in" aria-labelledby="module-${id}-title">
      <header class="bi-page-header">
        <div class="d-flex flex-wrap align-items-center gap-2 mb-2">
          <span class="bi-module-number">MODULE ${pad2(id)}</span>
          <span class="badge bg-info text-dark">${esc(group)}</span>
        </div>
        <h1 id="module-${id}-title" class="display-6 bi-title fw-bold">${icon ? `<i class="bi ${icon} me-2" aria-hidden="true"></i>` : ''}${esc(title)}</h1>
        <p class="lead bi-muted mb-2">${esc(summary)}</p>
        ${howItWorks.length ? `<details class="small bi-muted">
          <summary class="text-info" style="cursor:pointer">How it works</summary>
          <ul class="mt-2 mb-0">${howItWorks.map((s) => `<li>${esc(s)}</li>`).join('')}</ul>
        </details>` : ''}
      </header>
      <div class="mt-3">${body}</div>
    </article>`;
  };

  /** SectionCard: glass card with optional icon, title (id-able for live updates) and actions. */
  BI.ui.card = function card({ title = '', icon = '', titleId = '', actions = '', className = '', tag = 'section', fill = false } = {}, body = '') {
    const head = title || actions
      ? `<div class="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-3">
          ${title ? `<h3 class="h5 bi-section-title mb-0">${icon ? `<i class="bi ${icon} me-2 text-info" aria-hidden="true"></i>` : ''}<span${titleId ? ` id="${titleId}"` : ''}>${esc(title)}</span></h3>` : ''}
          ${actions}
        </div>`
      : '';
    return `<${tag} class="glass p-3 p-md-4 ${fill ? 'h-100' : ''} ${className}">${head}${body}</${tag}>`;
  };

  /** StatTile: KPI card. value is trusted HTML (escape dynamic text before passing it). */
  BI.ui.statTile = function statTile({ icon = '', label, value, hint = '' }) {
    return `<div class="glass lift p-3 h-100 bi-stat">
      <div class="d-flex align-items-center gap-2 bi-muted small">${icon ? `<i class="bi ${icon}" aria-hidden="true"></i>` : ''}<span>${esc(label)}</span></div>
      <div class="bi-stat-value mt-1">${value}</div>
      ${hint ? `<div class="small bi-muted">${esc(hint)}</div>` : ''}
    </div>`;
  };

  /** ModuleCard: link card for one module (used on group pages and the home page). */
  BI.ui.moduleCard = function moduleCard(m) {
    return `<a href="#/module/${m.id}" class="text-decoration-none text-reset d-block h-100">
      <div class="glass lift p-3 h-100 glow-border">
        <div class="d-flex justify-content-between align-items-center mb-2">
          <span class="bi-module-number">${pad2(m.id)}</span>
          <span class="badge bg-info text-dark">${esc(m.group)}</span>
        </div>
        <div class="fs-4 mb-1" aria-hidden="true"><i class="bi ${m.icon}"></i></div>
        <h3 class="h5 mb-1">${esc(m.title)}</h3>
        <p class="small bi-muted mb-0">${esc(m.summary)}</p>
      </div>
    </a>`;
  };

  /** ProgressRing: animated SVG ring. value is 0 to 100. The number animates via [data-count]. */
  BI.ui.progressRing = function progressRing({ value, size = 180, stroke = 14, label = '', color = '#00E5FF' }) {
    const radius = (size - stroke) / 2;
    const circumference = 2 * Math.PI * radius;
    const clamped = Math.min(100, Math.max(0, value));
    const offset = circumference * (1 - clamped / 100);
    const c = size / 2;
    return `<div class="bi-ring" style="width:${size}px;height:${size}px" role="img" aria-label="${esc(`${clamped} percent${label ? `, ${label}` : ''}`)}">
      <svg width="${size}" height="${size}" viewBox="0 0 ${size} ${size}" aria-hidden="true">
        <circle class="track" cx="${c}" cy="${c}" r="${radius}" fill="none" stroke-width="${stroke}"></circle>
        <circle class="value" cx="${c}" cy="${c}" r="${radius}" fill="none" stroke="${color}" stroke-width="${stroke}" stroke-linecap="round"
          stroke-dasharray="${circumference}" stroke-dashoffset="${offset}" transform="rotate(-90 ${c} ${c})"></circle>
      </svg>
      <div class="bi-ring-label" aria-hidden="true"><span data-count="${clamped}" data-suffix="%"></span>${label ? `<small class="bi-muted fs-6 fw-normal">${esc(label)}</small>` : ''}</div>
    </div>`;
  };

  /** Bootstrap progress bar. variant is an optional Bootstrap colour name such as "warning". */
  BI.ui.progressBar = function progressBar(percent, { variant = '', label = '', className = '' } = {}) {
    const pct = Math.max(0, Math.min(100, percent));
    return `<div class="progress ${className}" role="progressbar" aria-label="${esc(label)}" aria-valuenow="${pct}" aria-valuemin="0" aria-valuemax="100">
      <div class="progress-bar ${variant ? `bg-${variant}` : ''}" style="width:${pct}%"></div>
    </div>`;
  };

  BI.ui.liveBadge = function liveBadge(status) {
    if (status === 'live') return '<span class="badge rounded-pill bg-success"><i class="bi bi-broadcast me-1" aria-hidden="true"></i>Live data</span>';
    if (status === 'loading') return '<span class="badge rounded-pill bg-secondary">Loading…</span>';
    if (status === 'error') return '<span class="badge rounded-pill bg-danger">Live unavailable</span>';
    return '<span class="badge rounded-pill bg-warning text-dark">Sample data</span>';
  };

  BI.ui.emptyState = function emptyState({ icon = 'bi-inbox', title, text = '' }) {
    return `<div class="text-center py-4 bi-muted">
      <i class="bi ${icon} fs-1 d-block mb-2" aria-hidden="true"></i>
      <div class="fw-semibold">${esc(title)}</div>
      ${text ? `<div class="small">${esc(text)}</div>` : ''}
    </div>`;
  };

  BI.ui.spinner = function spinner(label = 'Loading…') {
    return `<div class="d-flex align-items-center gap-2 py-3 bi-muted" role="status" aria-live="polite">
      <div class="spinner-border spinner-border-sm text-info" aria-hidden="true"></div><span>${esc(label)}</span>
    </div>`;
  };

  /** Error alert with a "Try again" button. Bind data-action="retry" in the caller. */
  BI.ui.errorAlert = function errorAlert(message) {
    return `<div class="alert alert-danger d-flex flex-wrap justify-content-between align-items-center gap-2" role="alert">
      <span>${esc(message)}</span>
      <button type="button" class="btn btn-sm btn-outline-light" data-action="retry">Try again</button>
    </div>`;
  };

  /** Previous and next pager. Buttons carry data-action="page" and data-page. */
  BI.ui.pagination = function pagination(page, pageCount) {
    if (pageCount <= 1) return '';
    return `<nav class="d-flex align-items-center justify-content-center gap-3 mt-3" aria-label="Pagination">
      <button type="button" class="btn btn-sm btn-outline-info" data-action="page" data-page="${page - 1}" ${page <= 1 ? 'disabled' : ''}>Previous</button>
      <span class="small bi-muted">Page ${page} of ${pageCount}</span>
      <button type="button" class="btn btn-sm btn-outline-info" data-action="page" data-page="${page + 1}" ${page >= pageCount ? 'disabled' : ''}>Next</button>
    </nav>`;
  };

  /** Search input with a magnifier. The input keeps the given id; bind its input event in the caller. */
  BI.ui.searchBar = function searchBar({ id, value = '', placeholder = 'Search…', label = 'Search' }) {
    return `<div class="input-group">
      <span class="input-group-text bg-transparent text-info border-info-subtle"><i class="bi bi-search" aria-hidden="true"></i></span>
      <input type="search" class="form-control" id="${id}" aria-label="${esc(label)}" placeholder="${esc(placeholder)}" value="${esc(value)}">
    </div>`;
  };

  /** Shared field wrapper: label, control and an invalid-feedback line (Bootstrap sibling selector). */
  BI.ui.field = function field({ id, label, control, feedbackId = '' }) {
    return `<div class="mb-2">
      <label class="form-label" for="${id}">${label}</label>
      ${control}
      <div class="invalid-feedback" ${feedbackId ? `id="${feedbackId}"` : ''}></div>
    </div>`;
  };

  /** Bubble and plankton decoration for the hero (CSS only, hidden from screen readers). */
  const BUBBLES = Array.from({ length: 14 }, (_, i) => ({
    left: `${(i * 37) % 100}%`, size: 6 + ((i * 13) % 26), dur: `${8 + ((i * 7) % 9)}s`, delay: `${-(i * 1.7)}s`,
  }));
  const PLANKTON = Array.from({ length: 18 }, (_, i) => ({
    left: `${(i * 53) % 100}%`, top: `${(i * 29) % 100}%`, dur: `${6 + ((i * 5) % 7)}s`, delay: `${-(i * 0.9)}s`,
  }));
  BI.ui.bubbleField = function bubbleField() {
    return `<div class="bi-bubbles" aria-hidden="true"><div class="bi-caustics"></div>
      ${BUBBLES.map((b) => `<span class="bi-bubble" style="left:${b.left};width:${b.size}px;height:${b.size}px;--dur:${b.dur};--delay:${b.delay}"></span>`).join('')}
      ${PLANKTON.map((p) => `<span class="bi-plankton" style="left:${p.left};top:${p.top};--dur:${p.dur};--delay:${p.delay}"></span>`).join('')}
    </div>`;
  };

  /** Animated numbers inside a container get their counting started. */
  BI.ui.hydrate = function hydrate(root) {
    BI.hydrateCounts(root);
  };

  /**
   * Reusable world map (equirectangular projection fitted to the land outline, same as d3-geo).
   * Returns { setMarkers(markers, selectedId) }. Markers: [{ id, lat, lon, r, color, label }].
   */
  BI.ui.worldMap = function worldMap(container, { ariaLabel = 'World map', onSelect = null } = {}) {
    const { width, height, land, graticule, projection: p } = BI.mapData;
    container.innerHTML = `<div class="bi-map-wrap">
      <svg viewBox="0 0 ${width} ${height}" role="img" aria-label="${esc(ariaLabel)}">
        <path class="bi-map-graticule" d="${graticule}"></path>
        <path class="bi-map-land" d="${land}"></path>
        <g class="bi-markers"></g>
      </svg></div>`;
    const layer = container.querySelector('.bi-markers');
    const project = (lon, lat) => [p.tx + p.scale * (lon * Math.PI) / 180, p.ty - p.scale * (lat * Math.PI) / 180];

    const select = (g) => {
      if (onSelect && g) onSelect(g.getAttribute('data-id'));
    };
    layer.addEventListener('click', (e) => select(e.target.closest('g[data-id]')));
    layer.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        select(e.target.closest('g[data-id]'));
      }
    });

    return {
      setMarkers(markers, selectedId = null) {
        layer.innerHTML = markers.map((m) => {
          const [x, y] = project(m.lon, m.lat);
          const selected = selectedId === m.id;
          const interactive = onSelect ? ' role="button" tabindex="0"' : '';
          return `<g${interactive} aria-label="${esc(m.label)}" data-id="${esc(m.id)}" style="cursor:${onSelect ? 'pointer' : 'default'}">
            <circle cx="${x}" cy="${y}" r="${m.r + 8}" fill="${m.color}" opacity="0.18" class="bi-marker-pulse"></circle>
            <circle cx="${x}" cy="${y}" r="${selected ? m.r + 3 : m.r}" fill="${m.color}" stroke="${selected ? '#fff' : 'none'}" stroke-width="2" class="bi-map-marker"></circle>
            <title>${esc(m.label)}</title>
          </g>`;
        }).join('');
      },
    };
  };

  /**
   * Confirmation dialog (ConfirmModal). One shared Bootstrap modal lives in index.html.
   * onConfirm runs only when the user presses the confirm button.
   */
  BI.ui.confirm = function confirm({ title, body, confirmLabel = 'Delete', onConfirm }) {
    const modalEl = document.getElementById('confirm-modal');
    const ok = document.getElementById('confirm-ok');
    document.getElementById('confirm-title').textContent = title;
    document.getElementById('confirm-body').textContent = body;
    ok.textContent = confirmLabel;
    const modal = window.bootstrap.Modal.getOrCreateInstance(modalEl);
    ok.onclick = async () => {
      ok.onclick = null;
      modal.hide();
      try {
        await onConfirm();
      } catch (err) {
        console.error(err);
      }
    };
    modalEl.addEventListener('hidden.bs.modal', () => { ok.onclick = null; }, { once: true });
    modal.show();
  };
})((window.BI = window.BI || {}));
