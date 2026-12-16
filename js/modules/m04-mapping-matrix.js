/* Module 4: Bathymetric Mapping Matrix (mapped share ring, what-if slider, depth table). */
(function (BI) {
  'use strict';
  const { esc } = BI;
  const { formatNumber } = BI.fmt;
  const { OCEANS, SEAFLOOR_MAPPING } = BI.data;

  const BASE_YEAR = 2026;
  const FRAME = {
    id: 4,
    group: 'Explore',
    icon: 'bi-pie-chart',
    title: 'Bathymetric Mapping and Depth Comparison',
    summary: 'Roughly a quarter of the seafloor is mapped at high resolution. Compare known maximum depths across oceans and test how fast mapping must grow.',
    howItWorks: [
      'The ring shows the mapped share from Seabed 2030 reporting (approximate).',
      'Move the rate slider to see when full coverage would be reached at that pace.',
      'The table lists the deepest known point in each ocean, with its share of the Pacific maximum.',
    ],
  };

  BI.modules[4] = {
    frame: FRAME,
    mount(root) {
      const mapped = SEAFLOOR_MAPPING.mappedPct;
      const remaining = 100 - mapped;
      const maxDepth = Math.max(...OCEANS.map((o) => o.maxDepthM));
      const rows = [...OCEANS].sort((a, b) => b.maxDepthM - a.maxDepthM);

      root.innerHTML = BI.ui.frame(FRAME, `<div class="row g-3">
        <div class="col-lg-5">
          ${BI.ui.card({ title: 'Seafloor mapped', icon: 'bi-globe2' }, `
            <div class="d-flex flex-column align-items-center">
              ${BI.ui.progressRing({ value: mapped, label: 'mapped' })}
              <p class="small bi-muted text-center mt-3 mb-2">${esc(SEAFLOOR_MAPPING.note)}</p>
              <div class="w-100 d-flex justify-content-between small">
                <span>Mapped: <strong class="text-info">~${mapped}%</strong></span>
                <span>Unmapped: <strong class="text-warning">~${remaining}%</strong></span>
              </div>
              <a href="${esc(SEAFLOOR_MAPPING.sourceUrl)}" target="_blank" rel="noreferrer" class="small mt-2">Source: Seabed 2030</a>
            </div>`)}
        </div>
        <div class="col-lg-7">
          ${BI.ui.card({ title: 'What-if: when could mapping finish?', icon: 'bi-speedometer2' }, `
            <label for="rate" class="form-label fw-semibold" id="m4-rate-label"></label>
            <input type="range" class="form-range" id="rate" min="0.5" max="5" step="0.1" value="1.5">
            <div class="glass p-3 mt-2 text-center">
              <div class="small bi-muted" id="m4-years"></div>
              <div class="bi-readout fs-2">Around <span id="m4-year"></span></div>
            </div>`)}
          ${BI.ui.card({ title: 'Maximum known depth by ocean', icon: 'bi-arrow-down-circle', className: 'mt-3' }, `
            <div class="table-responsive">
              <table class="table table-dark table-dark-glass align-middle mb-0">
                <thead><tr><th>Ocean</th><th>Max known depth (m)</th><th>Share of deepest point</th></tr></thead>
                <tbody>
                  ${rows.map((o) => `<tr>
                    <td>${esc(o.name)}</td>
                    <td class="bi-mono">${formatNumber(o.maxDepthM)}</td>
                    <td style="min-width:160px">${BI.ui.progressBar((o.maxDepthM / maxDepth) * 100, { label: `${o.name} depth share` })}</td>
                  </tr>`).join('')}
                </tbody>
              </table>
            </div>
            <p class="small bi-muted mt-2 mb-0">Depths are approximate and rounded for teaching use.</p>`)}
        </div>
      </div>`);

      const slider = BI.$('#rate', root);
      const paint = () => {
        const rate = Number(slider.value);
        const yearsLeft = remaining / rate;
        const finishYear = Math.round(BASE_YEAR + yearsLeft);
        BI.$('#m4-rate-label', root).textContent = `Mapping growth: ${formatNumber(rate, 1)} percentage points per year`;
        BI.$('#m4-years', root).textContent = `At this pace, full coverage would take about ${formatNumber(yearsLeft, 0)} years`;
        BI.$('#m4-year', root).textContent = formatNumber(finishYear);
      };
      slider.addEventListener('input', paint);
      paint();
      BI.ui.hydrate(root);
    },
  };
})((window.BI = window.BI || {}));
