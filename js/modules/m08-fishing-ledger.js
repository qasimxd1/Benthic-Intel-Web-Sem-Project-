/* Module 8: Sustainable Fishing Ledger (zone map, compliance rules, IndexedDB catch ledger). */
(function (BI) {
  'use strict';
  const { esc } = BI;
  const { formatNumber, formatDate } = BI.fmt;
  const { validateCatch, hasErrors } = BI.val;
  const { FISHING_ZONES } = BI.data;

  const FRAME = {
    id: 8,
    group: 'Act',
    icon: 'bi-globe-americas',
    title: 'Sustainable Fishing Ledger',
    summary: "Click a fishing zone on the map to read its rules. Log your catches and the ledger checks each entry against the zone's rules.",
    howItWorks: [
      'Marker colour shows status: green sustainable, amber managed, red restricted.',
      'Compliance rule: restricted zones allow no catch. Other zones allow up to their trip quota.',
      'Entries are saved in IndexedDB. Use dummy data only.',
    ],
  };
  const STATUS_COLOR = { Restricted: '#EF476F', Managed: '#F4A259', Sustainable: '#3DDC97' };
  const STATUS_BADGE = { Restricted: 'danger', Managed: 'warning', Sustainable: 'success' };
  const todayIso = () => new Date().toISOString().slice(0, 10);

  /** Compliance rule: restricted zones allow no catch; other zones allow up to their quota per trip. */
  function checkCompliance(zone, kg) {
    if (!zone) return { ok: false, reason: 'Unknown zone.' };
    if (zone.status === 'Restricted') return { ok: false, reason: 'Restricted zone: no catch allowed.' };
    if (kg > zone.quotaKg) return { ok: false, reason: `Over the ${zone.quotaKg} kg trip quota.` };
    return { ok: true, reason: `Within the ${zone.quotaKg} kg trip quota.` };
  }

  BI.modules[8] = {
    frame: FRAME,
    checkCompliance,
    mount(root) {
      const legend = Object.entries(STATUS_COLOR)
        .map(([k, c]) => `<span><span style="color:${c}">●</span> ${k}</span>`).join('');
      root.innerHTML = BI.ui.frame(FRAME, `<div class="row g-3">
        <div class="col-lg-7">
          ${BI.ui.card({ title: 'Fishing zone map', icon: 'bi-map' }, `
            <div id="m8-map"></div>
            <div class="d-flex flex-wrap gap-3 small mt-2">${legend}</div>`)}
        </div>
        <div class="col-lg-5">
          <div id="m8-zone"></div>
          <div class="mt-3">
            ${BI.ui.card({ title: 'Log a catch', icon: 'bi-pencil-square' }, `
              <form id="catch-form" novalidate>
                <div class="row g-2">
                  <div class="col-sm-6"><label class="form-label" for="cdate">Date</label><input type="date" class="form-control" id="cdate" name="date"><div class="invalid-feedback"></div></div>
                  <div class="col-sm-6"><label class="form-label" for="czone">Zone</label><select class="form-select" id="czone" name="zoneId"><option value="">Choose…</option>${FISHING_ZONES.map((z) => `<option value="${z.id}">${esc(z.name)}</option>`).join('')}</select><div class="invalid-feedback"></div></div>
                  <div class="col-sm-6"><label class="form-label" for="cspecies">Species</label><input class="form-control" id="cspecies" name="species"><div class="invalid-feedback"></div></div>
                  <div class="col-sm-6"><label class="form-label" for="ckg">Catch (kg)</label><input type="number" step="0.1" class="form-control" id="ckg" name="kg"><div class="invalid-feedback"></div></div>
                </div>
                <button type="submit" class="btn btn-ocean mt-3">Save entry</button>
                <div role="status" class="small text-info mt-2" id="catch-msg"></div>
              </form>`)}
          </div>
        </div>
      </div>
      <div class="mt-3">
        ${BI.ui.card({ title: 'Compliance ledger', icon: 'bi-journal-check' }, '<div id="m8-ledger"></div>')}
      </div>`);

      const st = { selectedId: 'fz1', message: '' };
      const $ = (id) => BI.$('#' + id, root);
      const map = BI.ui.worldMap($('m8-map'), {
        ariaLabel: 'Fishing zones map. Select a marker to see its rules.',
        onSelect: (id) => { st.selectedId = id; paintZone(); paintMarkers(); },
      });
      const markers = FISHING_ZONES.map((z) => ({ id: z.id, lat: z.lat, lon: z.lon, r: 9, color: STATUS_COLOR[z.status], label: `${z.name}: ${z.status}` }));
      const paintMarkers = () => map.setMarkers(markers, st.selectedId);

      const paintZone = () => {
        const zone = FISHING_ZONES.find((z) => z.id === st.selectedId);
        $('m8-zone').innerHTML = zone ? BI.ui.card({ title: zone.name, icon: 'bi-shield-check' }, `
          <span class="badge rounded-pill bg-${STATUS_BADGE[zone.status]} ${zone.status === 'Managed' ? 'text-dark' : ''}">${zone.status}</span>
          <p class="mt-3 mb-0">${esc(zone.rule)}</p>
          <div class="small bi-muted mt-2">Trip quota in this model: ${zone.quotaKg === 0 ? 'none' : `${formatNumber(zone.quotaKg)} kg`}</div>`) : '';
      };

      const ctl = BI.indexedStore('catches', [], () => paintLedger());
      const paintLedger = () => {
        const zoneName = (id) => FISHING_ZONES.find((z) => z.id === id)?.name;
        const ledger = ctl.items.map((row) => ({ ...row, compliance: checkCompliance(FISHING_ZONES.find((z) => z.id === row.zoneId), row.kg) }));
        let html = '';
        if (ctl.loading) html += BI.ui.spinner('Loading ledger…');
        else if (ctl.error) html += BI.ui.errorAlert(ctl.error);
        else if (ledger.length === 0) html += BI.ui.emptyState({ title: 'No entries yet', text: 'Save a catch to see its compliance check.' });
        if (ledger.length > 0) {
          html += `<div class="table-responsive"><table class="table table-hover table-dark table-dark-glass align-middle">
            <thead><tr><th>Date</th><th>Zone</th><th>Species</th><th>Kg</th><th>Compliance</th><th><span class="visually-hidden">Delete</span></th></tr></thead>
            <tbody>${ledger.map((row) => `<tr>
              <td>${formatDate(row.date)}</td>
              <td>${esc(zoneName(row.zoneId))}</td>
              <td>${esc(row.species)}</td>
              <td class="bi-mono">${formatNumber(row.kg, 1)}</td>
              <td><span class="badge bg-${row.compliance.ok ? 'success' : 'danger'}">${row.compliance.ok ? 'Compliant' : 'Review'}</span> <span class="small bi-muted">${esc(row.compliance.reason)}</span></td>
              <td><button type="button" class="btn btn-sm btn-outline-danger" data-delete="${esc(row.id)}" aria-label="Delete entry for ${esc(row.species)}"><i class="bi bi-trash" aria-hidden="true"></i></button></td>
            </tr>`).join('')}</tbody></table></div>`;
        }
        $('m8-ledger').innerHTML = html;
      };

      const setMsg = (t) => { st.message = t; $('catch-msg').textContent = t; };
      $('cdate').value = todayIso();

      $('catch-form').addEventListener('submit', async (e) => {
        e.preventDefault();
        const v = {
          date: $('cdate').value,
          zoneId: $('czone').value,
          species: $('cspecies').value,
          kg: $('ckg').value,
        };
        const errs = validateCatch(v, FISHING_ZONES.map((z) => z.id));
        ['date', 'zoneId', 'species', 'kg'].forEach((k) => {
          const input = root.querySelector(`[name="${k}"]`);
          input.classList.toggle('is-invalid', Boolean(errs[k]));
          BI.ui.feedbackFor(input).textContent = errs[k] || '';
        });
        if (hasErrors(errs)) { setMsg('Please fix the highlighted fields.'); return; }
        try {
          await ctl.add({ date: v.date, zoneId: v.zoneId, species: v.species.trim(), kg: Number(v.kg) });
          $('cspecies').value = '';
          $('ckg').value = '';
          $('czone').value = '';
          setMsg('Catch entry saved.');
        } catch (err) {
          setMsg(err.message);
        }
      });

      root.addEventListener('click', (e) => {
        const del = e.target.closest('[data-delete]');
        if (!del) return;
        const row = ctl.items.find((r) => r.id === del.dataset.delete);
        if (!row) return;
        BI.ui.confirm({
          title: 'Delete this entry?',
          body: 'This removes the entry from this browser.',
          onConfirm: async () => {
            try { await ctl.remove(row.id); setMsg('Entry deleted.'); } catch (err) { setMsg(err.message); }
          },
        });
      });

      paintZone();
      paintMarkers();
      ctl.init();
      return () => ctl.destroy();
    },
  };
})((window.BI = window.BI || {}));
