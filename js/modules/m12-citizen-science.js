/* Module 12: Citizen Science Portal (validated sighting form with photo, geolocation, filters, edit and delete). */
(function (BI) {
  'use strict';
  const { esc } = BI;
  const { formatDate, formatNumber, formatDepth } = BI.fmt;
  const { validateSighting, validatePhotoFile, hasErrors } = BI.val;
  const { SPECIES_PRESETS } = BI.data;

  const FRAME = {
    id: 12,
    group: 'Act',
    icon: 'bi-camera',
    title: 'Citizen Science Portal',
    summary: 'Log what you see on the coast or at sea: species, place, depth and an optional photo. Entries are saved in your browser and can be edited, filtered and deleted.',
    howItWorks: [
      'Every field is validated. Photos must be images of 1 MB or smaller and are stored as a data URL.',
      'Use your location, or type latitude and longitude by hand.',
      'Filters search species, location and notes, and narrow by species.',
    ],
  };
  const PAGE_SIZE = 6;
  const today = () => new Date().toISOString().slice(0, 10);

  BI.modules[12] = {
    frame: FRAME,
    mount(root) {
      const field = (id, label, control, extra = '') => `<div class="mb-2">
        <label class="form-label" for="${id}">${label}</label>${control}<div class="invalid-feedback"></div>${extra}</div>`;

      root.innerHTML = BI.ui.frame(FRAME, `
        <div class="row g-3 mb-3">
          <div class="col-sm-6 col-lg-3">${BI.ui.statTile({ icon: 'bi-clipboard-data', label: 'Your sightings', value: '<span id="c12-count" data-count="0"></span>', hint: 'Saved in this browser' })}</div>
          <div class="col-sm-6 col-lg-3">${BI.ui.statTile({ icon: 'bi-tags', label: 'Species logged', value: '<span id="c12-species">0</span>', hint: 'Distinct names' })}</div>
        </div>
        <div class="row g-3">
          <div class="col-lg-5">
            ${BI.ui.card({ title: 'Log a sighting', icon: 'bi-pencil-square', titleId: 'c12-form-title' }, `
              <form id="sight-form" novalidate>
                <div class="row g-2">
                  <div class="col-sm-6">
                    ${field('sp', 'Species', `<input class="form-control" id="sp" name="species" list="species-list" placeholder="Pick or type">
                      <datalist id="species-list">${SPECIES_PRESETS.map((s) => `<option value="${esc(s.name)}"></option>`).join('')}</datalist>`)}
                  </div>
                  <div class="col-sm-6">${field('loc', 'Place name', '<input class="form-control" id="loc" name="location">')}</div>
                  <div class="col-sm-6">${field('lat', 'Latitude', '<input class="form-control" id="lat" name="lat" type="number" step="0.0001">')}</div>
                  <div class="col-sm-6">${field('lon', 'Longitude', '<input class="form-control" id="lon" name="lon" type="number" step="0.0001">')}</div>
                  <div class="col-12"><button type="button" class="btn btn-sm btn-outline-info" id="geo"><i class="bi bi-geo me-1" aria-hidden="true"></i>Use my location</button></div>
                  <div class="col-sm-6">${field('sdate', 'Date seen', '<input class="form-control" id="sdate" name="date" type="date">')}</div>
                  <div class="col-sm-6">${field('sdepth', 'Depth (m)', '<input class="form-control" id="sdepth" name="depthM" type="number">')}</div>
                  <div class="col-12">${field('snotes', 'Notes', '<textarea class="form-control" id="snotes" name="notes" rows="2"></textarea>')}</div>
                  <div class="col-12">
                    ${field('photo', 'Photo (optional, 1 MB max)', '<input class="form-control" id="photo" type="file" accept="image/*">')}
                    <img id="photo-preview" class="img-thumbnail mt-2" alt="Preview of the photo you selected" style="max-height:140px;display:none">
                  </div>
                </div>
                <div class="d-flex gap-2 mt-3">
                  <button type="submit" class="btn btn-ocean" id="sub-btn">Submit sighting</button>
                  <button type="button" class="btn btn-outline-light" id="cancel-edit" style="display:none">Cancel</button>
                </div>
                <div role="status" class="small text-info mt-2" id="sight-msg"></div>
              </form>`)}
          </div>
          <div class="col-lg-7">
            ${BI.ui.card({ title: 'Community feed (0)', icon: 'bi-list-stars', titleId: 'c12-feed-title' }, `
              <div class="row g-2 mb-3">
                <div class="col-md-7">${BI.ui.searchBar({ id: 'c12-search', placeholder: 'Search species, place or notes', label: 'Search sightings' })}</div>
                <div class="col-md-5"><select class="form-select" aria-label="Filter by species" id="c12-species-filter"><option>All</option></select></div>
              </div>
              <div id="c12-feed"></div>`)}
          </div>
        </div>`);

      const st = { editingId: null, photo: '', query: '', speciesFilter: 'All', page: 1, message: '' };
      const $ = (id) => BI.$('#' + id, root);
      const msg = (t) => { st.message = t; $('sight-msg').textContent = t; };

      const speciesNames = () => [...new Set(ctl.items.map((r) => r.species))];

      const paintStats = () => {
        $('c12-count').dataset.count = ctl.items.length;
        BI.hydrateCounts(BI.$('.row.g-3.mb-3', root));
        $('c12-species').textContent = formatNumber(speciesNames().length);
      };

      const paintFilterOptions = () => {
        const sel = $('c12-species-filter');
        const names = speciesNames();
        sel.innerHTML = `<option>All</option>${names.map((n) => `<option ${n === st.speciesFilter ? 'selected' : ''}>${esc(n)}</option>`).join('')}`;
      };

      const filtered = () => ctl.items
        .filter((r) => st.speciesFilter === 'All' || r.species === st.speciesFilter)
        .filter((r) => `${r.species} ${r.location} ${r.notes}`.toLowerCase().includes(st.query.trim().toLowerCase()));

      const paintFeed = () => {
        const units = BI.store.state.units;
        const list = filtered();
        const pageCount = Math.max(1, Math.ceil(list.length / PAGE_SIZE));
        if (st.page > pageCount) st.page = pageCount;
        const items = list.slice((st.page - 1) * PAGE_SIZE, st.page * PAGE_SIZE);
        $('c12-feed-title').textContent = `Community feed (${list.length})`;
        let html = '';
        if (ctl.loading) html += BI.ui.spinner('Loading sightings…');
        else if (ctl.error) html += BI.ui.errorAlert(ctl.error);
        else if (list.length === 0) html += BI.ui.emptyState({ title: 'No sightings yet', text: 'Submit the first sighting from the form.' });
        html += `<div class="row g-3">${items.map((row) => `<div class="col-md-6"><article class="glass p-3 h-100 lift">
          ${row.photo ? `<img src="${esc(row.photo)}" alt="${esc(`Photo of ${row.species} at ${row.location}`)}" class="img-fluid rounded mb-2" style="max-height:150px;object-fit:cover;width:100%">` : ''}
          <div class="d-flex justify-content-between align-items-start gap-2">
            <h3 class="h6 mb-1">${esc(row.species)}</h3>
            <span class="badge bg-info text-dark">${formatDepth(row.depthM, units)}</span>
          </div>
          <div class="small bi-muted">${esc(row.location)} · ${formatDate(row.date)}</div>
          ${row.notes ? `<p class="small mt-2 mb-2">${esc(row.notes)}</p>` : ''}
          <div class="d-flex gap-2 mt-2">
            <button type="button" class="btn btn-sm btn-outline-info" data-action="edit" data-id="${esc(row.id)}" aria-label="${esc(`Edit sighting of ${row.species}`)}"><i class="bi bi-pencil" aria-hidden="true"></i> Edit</button>
            <button type="button" class="btn btn-sm btn-outline-danger" data-action="delete" data-id="${esc(row.id)}" aria-label="${esc(`Delete sighting of ${row.species}`)}"><i class="bi bi-trash" aria-hidden="true"></i> Delete</button>
          </div>
        </article></div>`).join('')}</div>`;
        html += BI.ui.pagination(st.page, pageCount);
        $('c12-feed').innerHTML = html;
      };

      const paintMode = () => {
        $('c12-form-title').textContent = st.editingId ? 'Edit sighting' : 'Log a sighting';
        $('sub-btn').textContent = st.editingId ? 'Save changes' : 'Submit sighting';
        $('cancel-edit').style.display = st.editingId ? '' : 'none';
      };

      const setFieldErrors = (errors) => {
        ['species', 'location', 'lat', 'lon', 'date', 'depthM', 'notes'].forEach((k) => {
          const input = root.querySelector(`[name="${k}"]`);
          input.classList.toggle('is-invalid', Boolean(errors[k]));
          BI.ui.feedbackFor(input).textContent = errors[k] || '';
        });
      };

      const resetForm = () => {
        ['sp', 'loc', 'lat', 'lon', 'snotes', 'sdepth'].forEach((id) => { $(id).value = ''; });
        $('sdate').value = today();
        $('photo').value = '';
        $('photo').classList.remove('is-invalid');
        BI.ui.feedbackFor($('photo')).textContent = '';
        st.photo = '';
        $('photo-preview').style.display = 'none';
        setFieldErrors({});
      };

      const readForm = () => ({
        species: $('sp').value,
        location: $('loc').value,
        lat: $('lat').value,
        lon: $('lon').value,
        date: $('sdate').value,
        depthM: $('sdepth').value,
        notes: $('snotes').value,
      });

      $('geo').addEventListener('click', () => {
        if (!navigator.geolocation) { msg('Location is not available in this browser. Enter coordinates by hand.'); return; }
        navigator.geolocation.getCurrentPosition(
          (pos) => {
            $('lat').value = pos.coords.latitude.toFixed(4);
            $('lon').value = pos.coords.longitude.toFixed(4);
          },
          () => msg('Location permission was refused. Enter coordinates by hand.')
        );
      });

      $('photo').addEventListener('change', (e) => {
        const file = e.target.files?.[0];
        if (!file) return;
        const v = validatePhotoFile(file);
        if (hasErrors(v)) {
          $('photo').classList.add('is-invalid');
          BI.ui.feedbackFor($('photo')).textContent = v.photo;
          $('photo').value = '';
          return;
        }
        const reader = new FileReader();
        reader.onload = () => {
          st.photo = String(reader.result);
          $('photo').classList.remove('is-invalid');
          BI.ui.feedbackFor($('photo')).textContent = '';
          $('photo-preview').src = st.photo;
          $('photo-preview').style.display = '';
        };
        reader.readAsDataURL(file);
      });

      $('sight-form').addEventListener('submit', async (e) => {
        e.preventDefault();
        const values = readForm();
        const errors = validateSighting(values);
        setFieldErrors(errors);
        if (hasErrors(errors)) { msg('Please fix the highlighted fields.'); return; }
        const data = {
          species: values.species.trim(),
          location: values.location.trim(),
          lat: Number(values.lat),
          lon: Number(values.lon),
          date: values.date,
          depthM: Number(values.depthM),
          notes: values.notes.trim(),
          photo: st.photo,
        };
        try {
          if (st.editingId) { await ctl.update(st.editingId, data); msg('Sighting updated.'); }
          else { await ctl.add(data); msg('Sighting saved. Thank you for contributing.'); }
          st.editingId = null;
          resetForm();
          paintMode();
        } catch (err) {
          msg(err.message);
        }
      });

      $('cancel-edit').addEventListener('click', () => {
        st.editingId = null;
        resetForm();
        paintMode();
      });

      $('c12-search').addEventListener('input', (e) => { st.query = e.target.value; st.page = 1; paintFeed(); });
      $('c12-species-filter').addEventListener('change', (e) => { st.speciesFilter = e.target.value; st.page = 1; paintFeed(); });

      root.addEventListener('click', (e) => {
        const pageBtn = e.target.closest('[data-action="page"]');
        if (pageBtn && !pageBtn.disabled) { st.page = Number(pageBtn.dataset.page); paintFeed(); return; }
        const btn = e.target.closest('[data-action]');
        if (!btn) return;
        const row = ctl.items.find((r) => r.id === btn.dataset.id);
        if (!row) return;
        if (btn.dataset.action === 'edit') {
          st.editingId = row.id;
          $('sp').value = row.species;
          $('loc').value = row.location;
          $('lat').value = String(row.lat);
          $('lon').value = String(row.lon);
          $('sdate').value = row.date;
          $('sdepth').value = String(row.depthM);
          $('snotes').value = row.notes || '';
          st.photo = row.photo || '';
          $('photo-preview').src = st.photo;
          $('photo-preview').style.display = st.photo ? '' : 'none';
          setFieldErrors({});
          paintMode();
          msg(`Editing sighting of ${row.species}.`);
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }
        if (btn.dataset.action === 'delete') {
          BI.ui.confirm({
            title: 'Delete this sighting?',
            body: 'The sighting and its photo will be removed from this browser.',
            onConfirm: async () => {
              try { await ctl.remove(row.id); msg('Sighting deleted.'); } catch (err) { msg(err.message); }
            },
          });
        }
      });

      const ctl = BI.indexedStore('sightings', [], () => {
        paintStats();
        paintFilterOptions();
        paintFeed();
      });

      const unsub = BI.store.subscribe((s, changed) => { if (changed.includes('units')) paintFeed(); });
      $('sdate').value = today();
      paintMode();
      ctl.init();
      return () => {
        unsub();
        ctl.destroy();
      };
    },
  };
})((window.BI = window.BI || {}));
