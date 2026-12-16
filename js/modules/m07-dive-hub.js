/* Module 7: Scuba and Marine Tourism Hub (filters, favourites via global store, dive plan checklist). */
(function (BI) {
  'use strict';
  const { esc } = BI;
  const { formatNumber } = BI.fmt;
  const { validatePlanItem, hasErrors } = BI.val;
  const { DIVE_SITES } = BI.data;

  const FRAME = {
    id: 7,
    group: 'Act',
    icon: 'bi-geo-alt',
    title: 'Scuba and Marine Tourism Hub',
    summary: 'A directory of dive sites with water clarity, conditions and a safety rating. Save favourites and build a checklist for your next dive.',
    howItWorks: [
      'Filter by region, minimum clarity (metres) and minimum safety rating.',
      'Favourites are shared across the app through the global store and saved in localStorage.',
      'The plan checklist is saved in localStorage. Ratings come from a teaching dataset and are not official.',
    ],
  };
  const CONDITION_VARIANT = { Calm: 'success', Good: 'success', Moderate: 'warning', Variable: 'warning', 'Strong currents': 'danger' };

  BI.modules[7] = {
    frame: FRAME,
    mount(root) {
      const regions = ['All', ...new Set(DIVE_SITES.map((s) => s.region))];
      root.innerHTML = BI.ui.frame(FRAME, `<div class="row g-3">
        <div class="col-lg-4">
          ${BI.ui.card({ title: 'Filters', icon: 'bi-funnel' }, `
            <div class="mb-3">
              <label class="form-label" for="region">Region</label>
              <select class="form-select" id="region">${regions.map((r) => `<option>${esc(r)}</option>`).join('')}</select>
            </div>
            <div class="mb-3">
              <label class="form-label" for="clarity" id="clarity-label">Minimum clarity: 0 m</label>
              <input type="range" class="form-range" id="clarity" min="0" max="30" step="1" value="0">
            </div>
            <div class="mb-3">
              <label class="form-label" for="safety">Minimum safety rating</label>
              <select class="form-select" id="safety">
                <option value="0">Any</option><option value="3">3 stars and up</option><option value="4">4 stars and up</option><option value="4.5">4.5 stars and up</option>
              </select>
            </div>
            ${BI.ui.searchBar({ id: 'dive-search', placeholder: 'Name or type', label: 'Search dive sites' })}`)}
          <div class="mt-3">
            ${BI.ui.card({ title: 'My dive plan', icon: 'bi-check2-square' }, `
              <form id="plan-form" novalidate>
                <label class="visually-hidden" for="plan-text">Checklist item</label>
                <input class="form-control mb-2" id="plan-text" placeholder="e.g. Check tide times">
                <div class="invalid-feedback" id="plan-error"></div>
                <button type="submit" class="btn btn-ocean btn-sm">Add item</button>
              </form>
              <div class="list-group list-group-flush mt-3" id="plan-list"></div>`)}
          </div>
        </div>
        <div class="col-lg-8">
          <div class="small bi-muted mb-2" id="dive-count"></div>
          <div class="row g-3" id="dive-grid"></div>
        </div>
      </div>`);

      const st = { region: 'All', minClarity: 0, minSafety: 0, query: '' };
      const plan = BI.localState('bi:dive-plan', []);

      const sitesMatching = () => DIVE_SITES.filter((s) =>
        (st.region === 'All' || s.region === st.region) &&
        s.clarityM >= st.minClarity &&
        s.safety >= st.minSafety &&
        `${s.name} ${s.type}`.toLowerCase().includes(st.query.trim().toLowerCase()));

      const paintGrid = () => {
        const sites = sitesMatching();
        const favs = BI.store.state.favourites;
        BI.$('#dive-count', root).textContent = `Showing ${sites.length} of ${DIVE_SITES.length} sites · ${favs.length} saved as favourites`;
        BI.$('#dive-grid', root).innerHTML = sites.length === 0
          ? `<div class="col-12">${BI.ui.emptyState({ title: 'No sites match these filters', text: 'Lower the clarity or safety requirement.' })}</div>`
          : sites.map((s) => {
            const fav = favs.includes(s.id);
            const stars = [1, 2, 3, 4, 5].map((n) => `<i class="bi ${s.safety >= n ? 'bi-star-fill text-warning' : s.safety >= n - 0.5 ? 'bi-star-half text-warning' : 'bi-star bi-muted'}" aria-hidden="true"></i>`).join('');
            const cv = CONDITION_VARIANT[s.conditions] || 'secondary';
            return `<div class="col-md-6"><article class="glass lift p-3 h-100">
              <div class="rounded-3 mb-3 p-3" style="background:linear-gradient(135deg, rgba(14,110,126,.7), rgba(3,6,12,.9));min-height:90px" aria-hidden="true">
                <i class="bi bi-water fs-1 text-info"></i>
              </div>
              <div class="d-flex justify-content-between align-items-start gap-2">
                <h3 class="h6 mb-1">${esc(s.name)}</h3>
                <button type="button" class="btn btn-sm ${fav ? 'btn-warning' : 'btn-outline-warning'}" data-fav="${s.id}" aria-pressed="${fav}"
                  aria-label="${fav ? 'Remove' : 'Save'} ${esc(s.name)} ${fav ? 'from' : 'to'} favourites">
                  <i class="bi ${fav ? 'bi-star-fill' : 'bi-star'}" aria-hidden="true"></i>
                </button>
              </div>
              <div class="small bi-muted">${esc(s.region)} · ${esc(s.type)}</div>
              <div class="mt-2 small">Clarity: <span class="bi-mono">${s.clarityM} m</span></div>
              <div class="small" aria-label="Safety ${s.safety} of 5">Safety: ${stars} <span class="bi-mono">${formatNumber(s.safety, 1)}</span></div>
              <span class="badge rounded-pill mt-2 bg-${cv} ${cv === 'warning' ? 'text-dark' : ''}">${esc(s.conditions)}</span>
            </article></div>`;
          }).join('');
      };

      const paintPlan = () => {
        const list = plan.get();
        BI.$('#plan-list', root).innerHTML = list.length === 0
          ? '<div class="small bi-muted">No items yet.</div>'
          : list.map((item) => `<div class="list-group-item bg-transparent text-light border-info-subtle d-flex align-items-center gap-2">
              <input class="form-check-input mt-0" type="checkbox" id="plan-${esc(item.id)}" data-plan-toggle="${esc(item.id)}" ${item.done ? 'checked' : ''}>
              <label for="plan-${esc(item.id)}" class="flex-grow-1 ${item.done ? 'text-decoration-line-through bi-muted' : ''}">${esc(item.text)}</label>
              <button type="button" class="btn btn-sm btn-outline-danger" data-plan-remove="${esc(item.id)}" aria-label="Remove ${esc(item.text)}"><i class="bi bi-x" aria-hidden="true"></i></button>
            </div>`).join('');
      };

      const syncFilters = () => {
        BI.$('#clarity-label', root).textContent = `Minimum clarity: ${st.minClarity} m`;
      };

      BI.$('#region', root).addEventListener('change', (e) => { st.region = e.target.value; paintGrid(); });
      BI.$('#clarity', root).addEventListener('input', (e) => { st.minClarity = Number(e.target.value); syncFilters(); paintGrid(); });
      BI.$('#safety', root).addEventListener('change', (e) => { st.minSafety = Number(e.target.value); paintGrid(); });
      BI.$('#dive-search', root).addEventListener('input', (e) => { st.query = e.target.value; paintGrid(); });

      root.addEventListener('click', (e) => {
        const fav = e.target.closest('[data-fav]');
        if (fav) { BI.store.toggleIn('favourites', fav.dataset.fav); return; }
        const remove = e.target.closest('[data-plan-remove]');
        if (remove) { plan.set((l) => l.filter((x) => x.id !== remove.dataset.planRemove)); paintPlan(); }
      });
      root.addEventListener('change', (e) => {
        const toggle = e.target.closest('[data-plan-toggle]');
        if (toggle) {
          plan.set((l) => l.map((x) => (x.id === toggle.dataset.planToggle ? { ...x, done: !x.done } : x)));
          paintPlan();
        }
      });
      BI.$('#plan-form', root).addEventListener('submit', (e) => {
        e.preventDefault();
        const input = BI.$('#plan-text', root);
        const errs = validatePlanItem(input.value);
        const err = BI.$('#plan-error', root);
        input.classList.toggle('is-invalid', hasErrors(errs));
        err.textContent = errs.text || '';
        if (hasErrors(errs)) return;
        plan.set((list) => [...list, { id: `${Date.now()}`, text: input.value.trim(), done: false }]);
        input.value = '';
        input.classList.remove('is-invalid');
        err.textContent = '';
        paintPlan();
      });

      const unsub = BI.store.subscribe((s, changed) => { if (changed.includes('favourites')) paintGrid(); });
      syncFilters();
      paintGrid();
      paintPlan();
      return () => unsub();
    },
  };
})((window.BI = window.BI || {}));
