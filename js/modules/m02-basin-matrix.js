/* Module 2: Ocean Basin Matrix (five parallel live requests, sortable table and bar chart). */
(function (BI) {
  'use strict';
  const { esc } = BI;
  const { formatNumber, formatMillionKm2 } = BI.fmt;
  const { OCEANS } = BI.data;

  const FRAME = {
    id: 2,
    group: 'Explore',
    icon: 'bi-bar-chart-line',
    title: 'Ocean Basin Matrix',
    summary: 'Compare the five major oceans side by side. Temperature is pulled live from the Open-Meteo Marine API at each ocean centre.',
    howItWorks: [
      'Five requests run in parallel. If one fails, the bundled reference value is used for that ocean.',
      'Click a column heading to sort. Switch between a table and a bar chart.',
      'Turn off live data to compare the bundled reference values only.',
    ],
  };

  const METRICS = {
    temp: { label: 'Temperature (°C)', get: (o, live) => (live[o.id] ? live[o.id].sst : o.meanTempC), unit: '°C' },
    biodiversity: { label: 'Biodiversity index (1 to 10)', get: (o) => o.biodiversity, unit: '' },
    shipping: { label: 'Shipping lanes (1 to 10)', get: (o) => o.shippingLanes, unit: '' },
  };

  BI.modules[2] = {
    frame: FRAME,
    mount(root) {
      root.innerHTML = BI.ui.frame(FRAME, BI.ui.card({
        title: 'Basin comparison',
        icon: 'bi-table',
        actions: `<div class="d-flex flex-wrap gap-2 align-items-center">
          <span id="b2-status"></span>
          <div class="form-check form-switch">
            <input class="form-check-input" type="checkbox" role="switch" id="live-switch" checked>
            <label class="form-check-label" for="live-switch">Use live data</label>
          </div>
          <div class="btn-group btn-group-sm" role="group" aria-label="View">
            <button type="button" class="btn btn-info" id="b2-view-table">Table</button>
            <button type="button" class="btn btn-outline-info" id="b2-view-chart">Bar chart</button>
          </div>
        </div>`,
        className: '',
      }, `<div id="b2-metric-wrap" class="mb-0" style="display:none">
            <select class="form-select mb-3 w-auto" aria-label="Metric" id="b2-metric">
              ${Object.entries(METRICS).map(([k, m]) => `<option value="${k}">${esc(m.label)}</option>`).join('')}
            </select></div>
          <div id="b2-body"></div>`));

      const st = { live: {}, status: 'loading', metric: 'temp', view: 'table', sortKey: 'name', sortDir: 'asc', showLive: true };
      const body = BI.$('#b2-body', root);

      const paintStatus = () => {
        BI.$('#b2-status', root).innerHTML = BI.ui.liveBadge(st.status);
      };

      const sortedRows = () => {
        const data = OCEANS.map((o) => ({ ...o, tempShown: METRICS.temp.get(o, st.showLive ? st.live : {}) }));
        const keyVal = (o) => (st.sortKey === 'temp' ? o.tempShown : o[st.sortKey]);
        return [...data].sort((a, b) => {
          const va = keyVal(a);
          const vb = keyVal(b);
          const cmp = typeof va === 'string' ? va.localeCompare(vb) : va - vb;
          return st.sortDir === 'asc' ? cmp : -cmp;
        });
      };

      const headerBtn = (key, label) => {
        const mark = st.sortKey === key ? (st.sortDir === 'asc' ? ' ▲' : ' ▼') : '';
        return `<button type="button" class="btn btn-link p-0 text-info text-decoration-none fw-semibold" data-sort="${key}">${esc(label)}${mark}</button>`;
      };
      const ariaSort = (key) => (st.sortKey === key ? (st.sortDir === 'asc' ? 'ascending' : 'descending') : 'none');

      const paintBody = () => {
        const rows = sortedRows();
        const live = st.showLive ? st.live : {};
        if (st.view === 'table') {
          body.innerHTML = `<div class="table-responsive">
            <table class="table table-hover table-dark table-dark-glass align-middle">
              <thead><tr>
                <th aria-sort="${ariaSort('name')}">${headerBtn('name', 'Ocean')}</th>
                <th aria-sort="${ariaSort('areaKm2')}">${headerBtn('areaKm2', 'Area')}</th>
                <th aria-sort="${ariaSort('meanDepthM')}">${headerBtn('meanDepthM', 'Mean depth (m)')}</th>
                <th aria-sort="${ariaSort('tempShown')}">${headerBtn('tempShown', 'Temp (°C)')}</th>
                <th aria-sort="${ariaSort('biodiversity')}">${headerBtn('biodiversity', 'Biodiversity')}</th>
                <th aria-sort="${ariaSort('shippingLanes')}">${headerBtn('shippingLanes', 'Shipping lanes')}</th>
              </tr></thead>
              <tbody>
                ${rows.map((o) => `<tr>
                  <td class="fw-semibold">${esc(o.name)}</td>
                  <td>${formatMillionKm2(o.areaKm2)}</td>
                  <td>${formatNumber(o.meanDepthM)}</td>
                  <td><span class="bi-mono">${formatNumber(o.tempShown, 1)}</span> ${st.showLive && live[o.id] ? '<small class="text-success">live</small>' : ''}</td>
                  <td style="min-width:120px">${BI.ui.progressBar(o.biodiversity * 10, { label: `Biodiversity ${o.biodiversity} of 10` })}</td>
                  <td style="min-width:120px">${BI.ui.progressBar(o.shippingLanes * 10, { variant: 'warning', label: `Shipping ${o.shippingLanes} of 10` })}</td>
                </tr>`).join('')}
              </tbody>
            </table></div>`;
        } else {
          const values = rows.map((o) => METRICS[st.metric].get(o, live));
          const max = Math.max(...values.map((v) => Math.abs(v)), 1);
          body.innerHTML = `<div class="bi-bar-chart" role="img" aria-label="${esc(`Bar chart of ${METRICS[st.metric].label}`)}">
            ${rows.map((o, i) => {
              const v = values[i];
              const pct = Math.max(4, (Math.abs(v) / max) * 100);
              return `<div class="bi-bar-col">
                <div class="small bi-mono mb-1">${formatNumber(v, st.metric === 'temp' ? 1 : 0)}${METRICS[st.metric].unit}</div>
                <div class="bi-bar" style="height:${pct}%" title="${esc(`${o.name}: ${v}`)}"></div>
                <div class="bi-bar-label">${esc(o.name)}</div>
              </div>`;
            }).join('')}
          </div>`;
        }
        BI.$('#b2-metric-wrap', root).style.display = st.view === 'chart' ? '' : 'none';
        BI.$('#b2-view-table', root).className = `btn ${st.view === 'table' ? 'btn-info' : 'btn-outline-info'}`;
        BI.$('#b2-view-chart', root).className = `btn ${st.view === 'chart' ? 'btn-info' : 'btn-outline-info'}`;
      };

      // Five parallel requests, one per ocean centre. allSettled keeps the good results if one fails.
      const controller = new AbortController();
      Promise.allSettled(OCEANS.map((o) => BI.marine.fetchSeaConditions(o.lat, o.lon, controller.signal))).then((results) => {
        if (controller.signal.aborted) return;
        const map = {};
        results.forEach((r, i) => {
          if (r.status === 'fulfilled') map[OCEANS[i].id] = r.value;
        });
        st.live = map;
        st.status = Object.keys(map).length ? 'live' : 'error';
        paintStatus();
        paintBody();
      });

      root.addEventListener('click', (e) => {
        const sort = e.target.closest('[data-sort]');
        if (sort) {
          const key = sort.dataset.sort;
          if (st.sortKey === key) st.sortDir = st.sortDir === 'asc' ? 'desc' : 'asc';
          else { st.sortKey = key; st.sortDir = 'asc'; }
          paintBody();
          return;
        }
        if (e.target.closest('#b2-view-table')) { st.view = 'table'; paintBody(); }
        if (e.target.closest('#b2-view-chart')) { st.view = 'chart'; paintBody(); }
      });
      BI.$('#live-switch', root).addEventListener('change', (e) => { st.showLive = e.target.checked; paintBody(); });
      BI.$('#b2-metric', root).addEventListener('change', (e) => { st.metric = e.target.value; paintBody(); });

      paintStatus();
      paintBody();
      return () => controller.abort();
    },
  };
})((window.BI = window.BI || {}));
