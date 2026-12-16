/* Module 11: Live Marine Biodiversity Map (OBIS occurrences with bundled sample fallback). */
(function (BI) {
  'use strict';
  const { esc } = BI;
  const { formatDate, formatDepth } = BI.fmt;
  const { SPECIES_PRESETS, SAMPLE_SIGHTINGS } = BI.data;

  const FRAME = {
    id: 11,
    group: 'Act',
    icon: 'bi-map',
    title: 'Live Marine Biodiversity Map',
    summary: 'Sightings of marine species from the OBIS database, plotted on a world map. Filter by species and depth band, and select a marker for details.',
    howItWorks: [
      'Choose a species. The app requests recent OBIS occurrence records for its scientific name.',
      'If OBIS cannot be reached, bundled sample records are shown and labelled Sample data.',
      'Depth band filters ignore records with no depth value.',
    ],
  };
  const BANDS = { all: 'All depths', shallow: '0 to 50 m', mid: '50 to 200 m', deep: 'Over 200 m' };
  const bandMatch = (band, d) => {
    if (band === 'all') return true;
    if (d === null || d === undefined) return false;
    if (band === 'shallow') return d <= 50;
    if (band === 'mid') return d > 50 && d <= 200;
    return d > 200;
  };

  BI.modules[11] = {
    frame: FRAME,
    mount(root) {
      root.innerHTML = BI.ui.frame(FRAME, `<div class="row g-3">
        <div class="col-lg-8">
          ${BI.ui.card({ title: 'Sightings map', icon: 'bi-globe', actions: '<span id="m11-status"></span>' }, `
            <div id="m11-map"></div>
            <div class="small bi-muted mt-2" id="m11-count"></div>`)}
        </div>
        <div class="col-lg-4">
          ${BI.ui.card({ title: 'Filters', icon: 'bi-funnel' }, `
            <div class="mb-3">
              <label class="form-label" for="species">Species</label>
              <select class="form-select" id="species">${SPECIES_PRESETS.map((s) => `<option value="${s.id}">${esc(s.name)}</option>`).join('')}</select>
              <div class="form-text bi-muted" id="sci-name"></div>
            </div>
            <div>
              <label class="form-label" for="band">Depth band</label>
              <select class="form-select" id="band">${Object.entries(BANDS).map(([k, v]) => `<option value="${k}">${v}</option>`).join('')}</select>
            </div>
            <button type="button" class="btn btn-sm btn-outline-info mt-3" id="refresh">Refresh from OBIS</button>
            <div class="small text-warning mt-2" id="api-error" style="display:none"></div>`)}
          <div class="mt-3">
            ${BI.ui.card({ title: 'Sighting details', icon: 'bi-info-circle' }, '<div id="m11-details"></div>')}
          </div>
          <div class="mt-3 small bi-muted">Data: <a href="https://obis.org" target="_blank" rel="noreferrer">OBIS</a>. <span class="badge bg-secondary" id="m11-records">0</span> records after filters.</div>
        </div>
      </div>`);

      const st = { speciesId: 'whale-shark', band: 'all', selected: null, loading: true, error: null, data: null };
      const $ = (id) => BI.$('#' + id, root);
      let controller = null;
      const species = () => SPECIES_PRESETS.find((s) => s.id === st.speciesId);

      const map = BI.ui.worldMap($('m11-map'), {
        ariaLabel: 'Sightings map',
        onSelect: (key) => { st.selected = key; paint(); },
      });

      const load = () => {
        if (controller) controller.abort();
        controller = new AbortController();
        const mine = controller;
        st.loading = true;
        st.error = null;
        paint();
        BI.obis.fetchSightings(species().scientific, mine.signal)
          .then((rows) => {
            if (mine.signal.aborted) return;
            st.data = rows;
            st.loading = false;
            paint();
          })
          .catch((err) => {
            if (mine.signal.aborted || err.name === 'AbortError') return;
            st.error = err.message || 'The request failed.';
            st.data = null;
            st.loading = false;
            paint();
          });
      };

      const paint = () => {
        const units = BI.store.state.units;
        const sp = species();
        const usingLive = !st.error && Array.isArray(st.data) && st.data.length > 0;
        const source = usingLive ? st.data : SAMPLE_SIGHTINGS.filter((s) => s.species === sp.name);
        const status = st.loading ? 'loading' : usingLive ? 'live' : 'sample';
        const sightings = source
          .filter((s) => bandMatch(st.band, s.depthM))
          .map((s, i) => ({ ...s, key: `${i}-${s.lat}-${s.lon}` }));
        const markers = sightings.map((s) => ({ id: s.key, lat: s.lat, lon: s.lon, r: 5, color: '#00E5FF', label: `${s.species} on ${s.date || 'unknown date'}` }));
        const chosen = sightings.find((s) => s.key === st.selected);

        $('m11-status').innerHTML = BI.ui.liveBadge(status);
        BI.$('#sci-name', root).textContent = sp.scientific;
        $('api-error').style.display = st.error ? '' : 'none';
        $('api-error').textContent = st.error ? `Live request failed: ${st.error}. Showing sample data.` : '';
        $('m11-map').querySelector('svg').setAttribute('aria-label', `Map of ${sightings.length} sightings of ${sp.name}`);
        map.setMarkers(markers, st.selected);
        $('m11-count').textContent = `${sightings.length} sightings shown. Select a marker for details.`;
        $('m11-records').textContent = sightings.length;
        $('m11-details').innerHTML = chosen
          ? `<dl class="row small mb-0">
              <dt class="col-5 bi-muted">Species</dt><dd class="col-7">${esc(chosen.species)}</dd>
              <dt class="col-5 bi-muted">Date</dt><dd class="col-7">${formatDate(chosen.date)}</dd>
              <dt class="col-5 bi-muted">Depth</dt><dd class="col-7">${chosen.depthM === null || chosen.depthM === undefined ? 'Not recorded' : formatDepth(chosen.depthM, units)}</dd>
              <dt class="col-5 bi-muted">Position</dt><dd class="col-7 bi-mono">${chosen.lat.toFixed(2)}, ${chosen.lon.toFixed(2)}</dd>
            </dl>`
          : BI.ui.emptyState({ icon: 'bi-cursor', title: 'No marker selected', text: 'Click a marker on the map.' });
      };

      $('species').addEventListener('change', (e) => { st.speciesId = e.target.value; st.selected = null; load(); });
      $('band').addEventListener('change', (e) => { st.band = e.target.value; paint(); });
      $('refresh').addEventListener('click', () => load());

      const unsub = BI.store.subscribe((s, changed) => { if (changed.includes('units')) paint(); });
      load();
      return () => {
        if (controller) controller.abort();
        unsub();
      };
    },
  };
})((window.BI = window.BI || {}));
