/* Module 6: Sea Level Rise and Coastal Vulnerability Engine (illustrative model). */
(function (BI) {
  'use strict';
  const { esc } = BI;
  const { formatNumber } = BI.fmt;
  const { COASTAL_CITIES, RISE_PRESETS } = BI.data;
  const { cityExposure } = BI.coastal;

  const FRAME = {
    id: 6,
    group: 'Explore',
    icon: 'bi-cloud-lightning-rain',
    title: 'Sea Level Rise and Coastal Vulnerability Engine',
    summary: 'Choose a sea-level rise and see how many people in four coastal cities could be exposed, and how much warning time evacuation would need. This is an illustrative model, not a forecast.',
    howItWorks: [
      'Exposure share = rise ÷ (elevation × 0.5 + 1.5), capped at 90%. Low-lying cities lose more.',
      'Lead time: 24 h for rise up to 0.5 m, 48 h up to 1.0 m, 72 h above 1.0 m.',
      'Figures use approximate city populations and elevations. Change the rise or sort the cards.',
    ],
  };
  const LEVEL_VARIANT = { success: 'success', warning: 'warning', danger: 'danger' };

  BI.modules[6] = {
    frame: FRAME,
    mount(root) {
      root.innerHTML = BI.ui.frame(FRAME, `<div class="row g-3">
        <div class="col-lg-4">
          ${BI.ui.card({ title: 'Scenario', icon: 'bi-sliders' }, `
            <label for="rise" class="form-label fw-semibold" id="m6-rise-label"></label>
            <input type="range" class="form-range" id="rise" min="0" max="3" step="0.1" value="1">
            <div class="btn-group w-100 mt-2" role="group" aria-label="Preset scenarios" id="m6-presets">
              ${RISE_PRESETS.map((p) => `<button type="button" class="btn" data-preset="${p}">${formatNumber(p, 1)} m</button>`).join('')}
            </div>
            <div class="mb-0 mt-3">
              <label class="form-label" for="sort">Sort cards</label>
              <select class="form-select" id="sort">
                <option value="exposed">Most people exposed first</option>
                <option value="name">Name (A to Z)</option>
              </select>
            </div>
            <div class="small bi-muted mt-3">Lead-time rule: 24 h (up to 0.5 m), 48 h (up to 1.0 m), 72 h (above 1.0 m).</div>`)}
          <div class="mt-3"><div id="m6-total"></div></div>
        </div>
        <div class="col-lg-8">
          <div class="row g-3" id="m6-cards"></div>
          <p class="small bi-muted mt-3 mb-0">Illustrative teaching model. Real risk depends on defences, land use, storm surge and local data.</p>
        </div>
      </div>`);

      const st = { rise: 1.0, sortBy: 'exposed' };
      const slider = BI.$('#rise', root);

      const paint = () => {
        const { rise, sortBy } = st;
        slider.value = rise;
        slider.setAttribute('aria-valuetext', `${rise} metres`);
        BI.$('#m6-rise-label', root).textContent = `Sea-level rise: ${formatNumber(rise, 1)} m`;
        BI.$('#sort', root).value = sortBy;
        BI.$$('[data-preset]', root).forEach((b) => {
          const active = Number(b.dataset.preset) === rise;
          b.className = `btn ${active ? 'btn-info' : 'btn-outline-info'}`;
        });

        const rows = COASTAL_CITIES
          .map((c) => ({ city: c, ...cityExposure(c, rise) }))
          .sort((a, b) => (sortBy === 'exposed' ? b.exposed - a.exposed : a.city.name.localeCompare(b.city.name)));
        const totalExposed = rows.reduce((sum, r) => sum + r.exposed, 0);

        BI.$('#m6-cards', root).innerHTML = rows.map(({ city, share, exposed, leadHours, level }) => {
          const variant = LEVEL_VARIANT[level];
          return `<div class="col-md-6"><div class="glass lift p-3 h-100">
            <div class="d-flex justify-content-between align-items-start">
              <div>
                <h3 class="h5 mb-0">${esc(city.name)}</h3>
                <div class="small bi-muted">${esc(city.country)} · elevation about ${city.elevationM} m</div>
              </div>
              <span class="badge rounded-pill bg-${variant} ${level === 'warning' ? 'text-dark' : ''}">Lead time ${leadHours} h</span>
            </div>
            <div class="mt-3 small bi-muted">Estimated exposed population</div>
            <div class="bi-readout fs-3"><span data-count="${exposed}"></span></div>
            <div class="small bi-muted mb-1">Share of population exposed: ${formatNumber(share * 100, 1)}%</div>
            ${BI.ui.progressBar(share * 100, { variant, label: `${city.name} exposure share` })}
            <div class="small bi-muted mt-2">Population used: about ${formatNumber(city.population / 1e6, 1)} million (approximate)</div>
          </div></div>`;
        }).join('');

        BI.$('#m6-total', root).innerHTML = BI.ui.statTile({
          icon: 'bi-people',
          label: 'Total exposed (illustrative)',
          value: `<span data-count="${totalExposed}"></span>`,
          hint: `At ${formatNumber(rise, 1)} m of rise`,
        });
        BI.hydrateCounts(root);
      };

      slider.addEventListener('input', (e) => { st.rise = Number(e.target.value); paint(); });
      BI.$('#m6-presets', root).addEventListener('click', (e) => {
        const b = e.target.closest('[data-preset]');
        if (b) { st.rise = Number(b.dataset.preset); paint(); }
      });
      BI.$('#sort', root).addEventListener('change', (e) => { st.sortBy = e.target.value; paint(); });
      paint();
    },
  };
})((window.BI = window.BI || {}));
