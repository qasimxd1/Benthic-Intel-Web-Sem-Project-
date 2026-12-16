/* Module 3: Depth and Creature Comparator (sliders, water column SVG, compare mode). */
(function (BI) {
  'use strict';
  const { esc } = BI;
  const { formatDepth, formatNumber, formatPressure, pressureAtm } = BI.fmt;
  const { DEPTH_ZONES, DISCOVERED_LIMIT_M } = BI.data;

  const FRAME = {
    id: 3,
    group: 'Explore',
    icon: 'bi-sliders',
    title: 'Depth and Creature Comparator',
    summary: 'Move the slider from the shoreline to the trench. Pressure, temperature and creatures change with depth. Turn on compare mode to set two depths side by side.',
    howItWorks: [
      'Slider steps are 50 m, from 0 m to 10,935 m.',
      'The water column marks the depth you chose. Each zone band is coloured from light to dark.',
      'Compare mode shows the pressure difference between Depth A and Depth B.',
    ],
  };

  const zoneAt = (d) => DEPTH_ZONES.find((z) => d >= z.from && d < z.to) ?? DEPTH_ZONES[DEPTH_ZONES.length - 1];
  const yOf = (depth) => (depth / DISCOVERED_LIMIT_M) * 500 + 10;
  const pct = (d) => (d / DISCOVERED_LIMIT_M) * 100;
  const SHADES = ['#0e6e7e', '#0a5a78', '#084468', '#062f55', '#041d3c'];

  /** Depth panel markup. The range input is created once, so dragging is never interrupted. */
  const panel = (key, label, color) => `<div class="glass p-3 h-100" style="border-color:${color}" data-panel="${key}">
      <label for="slider-${key}" class="form-label fw-semibold" style="color:${color}" data-lbl></label>
      <input type="range" class="form-range" id="slider-${key}" min="0" max="${DISCOVERED_LIMIT_M}" step="50" aria-label="${esc(label)}">
      <div class="small bi-muted">Pressure <span class="bi-mono text-warning" data-press></span></div>
      <div class="mt-2"><span class="badge bg-info text-dark" data-zone></span></div>
      <div class="small mt-2">Temperature: <span data-temp></span></div>
      <div class="mt-2" data-creatures></div>
    </div>`;

  BI.modules[3] = {
    frame: FRAME,
    mount(root) {
      const bands = DEPTH_ZONES.map((z, i) => {
        const y1 = yOf(z.from);
        const y2 = yOf(z.to);
        return `<g><rect x="20" y="${y1}" width="260" height="${y2 - y1}" fill="${SHADES[i]}" opacity="0.9"></rect>
          <text x="290" y="${(y1 + y2) / 2 + 4}" fill="#9fb8c6" font-size="12">${esc(z.name.split(' (')[0])}</text></g>`;
      }).join('');

      root.innerHTML = BI.ui.frame(FRAME, `<div class="row g-3">
        <div class="col-lg-7">
          ${BI.ui.card({ title: 'Water column', icon: 'bi-layers' }, `
            <div class="d-flex justify-content-end mb-2">
              <div class="form-check form-switch">
                <input class="form-check-input" type="checkbox" role="switch" id="compare-switch">
                <label class="form-check-label" for="compare-switch">Compare two depths</label>
              </div>
            </div>
            <svg viewBox="0 0 400 520" role="img" id="c3-svg" aria-label="Water column" style="width:100%;max-height:520px">
              ${bands}
              <line id="c3-line" x1="20" x2="280" stroke="#F4A259" stroke-width="4"></line>
              <circle id="c3-dot" cx="150" r="9" fill="#F4A259"></circle>
              <g id="c3-b" style="display:none">
                <line id="c3-bline" x1="20" x2="280" stroke="#00E5FF" stroke-width="3" stroke-dasharray="8 6"></line>
                <text id="c3-btext" x="22" fill="#00E5FF" font-size="12">B</text>
              </g>
              <text x="22" y="28" fill="#E6F0F5" font-size="12">0 m</text>
              <text x="22" y="512" fill="#E6F0F5" font-size="12">10,935 m</text>
            </svg>`)}
        </div>
        <div class="col-lg-5">
          <div id="c3-compare" class="d-grid gap-3" style="display:none">
            ${panel('a', 'Depth A', '#F4A259')}
            ${panel('b', 'Depth B', '#00E5FF')}
            <div class="glass p-3">
              <div class="small bi-muted">Pressure difference between A and B</div>
              <div class="bi-readout fs-2" id="c3-diff"></div>
            </div>
          </div>
          <div id="c3-single" class="glass p-3 h-100">
            <label for="single-slider" class="form-label fw-semibold" id="c3-single-label"></label>
            <input type="range" class="form-range" id="single-slider" min="0" max="${DISCOVERED_LIMIT_M}" step="50">
            <div class="bi-readout my-2" id="c3-single-readout"></div>
            <div class="small bi-muted" id="c3-single-pos"></div>
            <div class="mt-2">Pressure: <span class="bi-mono text-warning" id="c3-single-press"></span></div>
            <div class="mt-3"><span class="badge bg-info text-dark" id="c3-single-zone"></span></div>
            <div class="small mt-2" id="c3-single-temp"></div>
            <p class="small bi-muted mt-2" id="c3-single-fact"></p>
            <div id="c3-single-creatures"></div>
          </div>
        </div>
      </div>`);

      const st = { depthA: 500, depthB: 6000, compare: false, single: 1500 };
      const $ = (id) => BI.$('#' + id, root);

      const paintCreatures = (el, zone) => {
        if (el.dataset.zone !== zone.id) {
          el.dataset.zone = zone.id;
          el.innerHTML = zone.creatures.map((c) => `<span class="bi-creature">${esc(c)}</span>`).join('');
        }
      };

      const paintPanel = (key, label, depth) => {
        const units = BI.store.state.units;
        const box = BI.$(`[data-panel="${key}"]`, root);
        const zone = zoneAt(depth);
        BI.$('[data-lbl]', box).textContent = `${label}: ${formatDepth(depth, units)}`;
        const input = BI.$(`#slider-${key}`, root);
        input.value = depth;
        input.setAttribute('aria-valuetext', formatDepth(depth, units));
        BI.$('[data-press]', box).textContent = formatPressure(depth);
        BI.$('[data-zone]', box).textContent = zone.name;
        BI.$('[data-temp]', box).textContent = zone.tempBand;
        paintCreatures(BI.$('[data-creatures]', box), zone);
      };

      const paint = () => {
        const units = BI.store.state.units;
        const d = st.compare ? st.depthA : st.single;
        const zone = zoneAt(d);

        // Water column
        $('c3-svg').setAttribute('aria-label', `Water column showing depth ${formatDepth(d, units)}`);
        $('c3-line').setAttribute('y1', yOf(d));
        $('c3-line').setAttribute('y2', yOf(d));
        $('c3-dot').setAttribute('cy', yOf(d));
        $('c3-b').style.display = st.compare ? '' : 'none';
        $('c3-bline').setAttribute('y1', yOf(st.depthB));
        $('c3-bline').setAttribute('y2', yOf(st.depthB));
        $('c3-btext').setAttribute('y', yOf(st.depthB) + 4);

        // Compare mode or single slider
        $('compare-switch').checked = st.compare;
        $('c3-compare').style.display = st.compare ? '' : 'none';
        $('c3-single').style.display = st.compare ? 'none' : '';
        if (st.compare) {
          paintPanel('a', 'Depth A', st.depthA);
          paintPanel('b', 'Depth B', st.depthB);
          $('c3-diff').textContent = `${formatNumber(Math.abs(pressureAtm(st.depthB) - pressureAtm(st.depthA)))} atm`;
        } else {
          $('c3-single-label').textContent = `Depth: ${formatDepth(st.single, units)}`;
          $('single-slider').value = st.single;
          $('single-slider').setAttribute('aria-valuetext', formatDepth(st.single, units));
          $('c3-single-readout').textContent = formatDepth(st.single, units);
          $('c3-single-pos').textContent = `Position in the water column: ${pct(st.single).toFixed(1)}%`;
          $('c3-single-press').textContent = formatPressure(st.single);
          $('c3-single-zone').textContent = zone.name;
          $('c3-single-temp').textContent = `Temperature: ${zone.tempBand}`;
          $('c3-single-fact').textContent = zone.fact;
          paintCreatures($('c3-single-creatures'), zone);
        }
      };

      $('compare-switch').addEventListener('change', (e) => { st.compare = e.target.checked; paint(); });
      $('single-slider').addEventListener('input', (e) => { st.single = Number(e.target.value); paint(); });
      $('slider-a').addEventListener('input', (e) => { st.depthA = Number(e.target.value); paint(); });
      $('slider-b').addEventListener('input', (e) => { st.depthB = Number(e.target.value); paint(); });

      const unsub = BI.store.subscribe((s, changed) => { if (changed.includes('units')) paint(); });
      paint();
      return () => unsub();
    },
  };
})((window.BI = window.BI || {}));
