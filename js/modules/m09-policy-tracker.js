/* Module 9: Conservation and Policy Tracker (treaty filters, protected-ocean meter, 30x30 gap). */
(function (BI) {
  'use strict';
  const { esc } = BI;
  const { formatMillionKm2 } = BI.fmt;
  const { TREATIES, MPA_COVERAGE, WORLD_OCEAN_AREA_KM2 } = BI.data;

  const FRAME = {
    id: 9,
    group: 'Act',
    icon: 'bi-file-earmark-text',
    title: 'Ocean Conservation and Policy Tracker',
    summary: 'Follow international agreements that protect the ocean, and see how far the world is from protecting 30 percent of it.',
    howItWorks: [
      'Filter treaties by status or search by name and scope. Each card links to its official source.',
      'The meter shows protected coverage (approximate). Move the target slider to see the area still to protect.',
      'Area gap = (target − current) ÷ 100 × world ocean area (about 361 million km²).',
    ],
  };
  const STATUS_VARIANT = { 'In force': 'success', Adopted: 'warning', Pending: 'secondary' };

  BI.modules[9] = {
    frame: FRAME,
    mount(root) {
      root.innerHTML = BI.ui.frame(FRAME, `<div class="row g-3">
        <div class="col-lg-7">
          ${BI.ui.card({
            title: 'Treaty timeline',
            icon: 'bi-clock-history',
            actions: `<select aria-label="Filter by status" class="form-select form-select-sm w-auto" id="status">
              <option>All</option><option>In force</option><option>Adopted</option></select>`,
          }, `
            <div class="mb-3">${BI.ui.searchBar({ id: 'treaty-search', placeholder: 'Search treaties', label: 'Search treaties' })}</div>
            <div id="treaty-list"></div>`)}
        </div>
        <div class="col-lg-5">
          ${BI.ui.card({ title: 'Protected ocean meter', icon: 'bi-shield-shaded' }, `
            <div class="d-flex flex-column align-items-center">
              ${BI.ui.progressRing({ value: MPA_COVERAGE.currentPct, label: 'protected', color: '#3DDC97' })}
              <p class="small bi-muted text-center mt-3">${esc(MPA_COVERAGE.note)}</p>
            </div>
            <label for="target" class="form-label fw-semibold mt-2" id="target-label"></label>
            <input type="range" class="form-range" id="target" min="10" max="50" step="1" value="30">
            <div class="glass p-3 mt-2">
              <div class="small bi-muted">Area still to protect to reach <span id="target-pct"></span>%</div>
              <div class="bi-readout fs-3" id="gap"></div>
              <div class="small bi-muted mt-1">Current: about ${MPA_COVERAGE.currentPct}%. 30 by 30 is the 2030 goal.</div>
            </div>
            <div class="small mt-2">Source: <a href="${esc(MPA_COVERAGE.sourceUrl)}" target="_blank" rel="noreferrer">IUCN</a></div>
            <button type="button" class="btn btn-sm btn-outline-info mt-2" id="reset-target">Reset to 30%</button>`)}
        </div>
      </div>`);

      const st = { status: 'All', query: '', target: 30 };
      const $ = (id) => BI.$('#' + id, root);

      const paintList = () => {
        const list = TREATIES
          .filter((t) => st.status === 'All' || t.status === st.status)
          .filter((t) => `${t.name} ${t.scope}`.toLowerCase().includes(st.query.trim().toLowerCase()))
          .sort((a, b) => b.year - a.year);
        $('treaty-list').innerHTML = `${list.length === 0 ? BI.ui.emptyState({ title: 'No treaty matches', text: 'Change the status filter or the search text.' }) : ''}
          <ol class="list-unstyled mb-0">
            ${list.map((t) => {
              const v = STATUS_VARIANT[t.status] || 'secondary';
              return `<li class="glass lift p-3 mb-3">
                <div class="d-flex flex-wrap justify-content-between gap-2">
                  <h3 class="h6 mb-1">${esc(t.name)}</h3>
                  <div class="d-flex gap-2 align-items-center">
                    <span class="badge bg-secondary">${t.year}</span>
                    <span class="badge bg-${v} ${t.status === 'Adopted' ? 'text-dark' : ''}">${esc(t.status)}</span>
                  </div>
                </div>
                <div class="small bi-muted">${esc(t.scope)}</div>
                <p class="small mt-2 mb-2">${esc(t.note)}</p>
                <a href="${esc(t.sourceUrl)}" target="_blank" rel="noreferrer" class="small">Official source <i class="bi bi-box-arrow-up-right" aria-hidden="true"></i></a>
              </li>`;
            }).join('')}
          </ol>`;
      };

      const paintTarget = () => {
        const gapKm2 = Math.max(0, ((st.target - MPA_COVERAGE.currentPct) / 100) * WORLD_OCEAN_AREA_KM2);
        $('target').value = st.target;
        $('target-label').textContent = `Target: ${st.target}% of the ocean`;
        $('target-pct').textContent = st.target;
        $('gap').textContent = formatMillionKm2(gapKm2);
      };

      $('status').addEventListener('change', (e) => { st.status = e.target.value; paintList(); });
      $('treaty-search').addEventListener('input', (e) => { st.query = e.target.value; paintList(); });
      $('target').addEventListener('input', (e) => { st.target = Number(e.target.value); paintTarget(); });
      $('reset-target').addEventListener('click', () => { st.target = 30; paintTarget(); });

      paintList();
      paintTarget();
      BI.ui.hydrate(root);
    },
  };
})((window.BI = window.BI || {}));
