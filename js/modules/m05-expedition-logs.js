/* Module 5: Historical Expedition Logs (IndexedDB CRUD with validation, search, paging and confirm). */
(function (BI) {
  'use strict';
  const { esc } = BI;
  const { formatNumber, formatDepth } = BI.fmt;
  const { validateExpedition, hasErrors } = BI.val;
  const { SEED_EXPEDITIONS } = BI.data;

  const FRAME = {
    id: 5,
    group: 'Explore',
    icon: 'bi-journal-text',
    title: 'Historical Expedition Logs',
    summary: "A searchable logbook of expeditions and submersible dives. Add, edit and delete entries. Records are saved in your browser's IndexedDB.",
    howItWorks: [
      'Four starter expeditions are seeded the first time the store is empty.',
      'Every form field is validated before saving. Errors appear under each field.',
      'Delete asks for confirmation. Reload the page and your records are still there.',
    ],
  };
  const PAGE_SIZE = 6;

  const field = (id, label, control) => `<div class="mb-2">
      <label class="form-label" for="${id}">${label}</label>${control}<div class="invalid-feedback"></div></div>`;

  BI.modules[5] = {
    frame: FRAME,
    mount(root) {
      root.innerHTML = BI.ui.frame(FRAME, `<div class="row g-3">
        <div class="col-lg-5">
          ${BI.ui.card({ title: 'Add expedition', icon: 'bi-plus-circle', titleId: 'e5-form-title' }, `
            <form id="e5-form" novalidate aria-describedby="exp-message">
              <div class="row g-2">
                <div class="col-4">${field('exp-year', 'Year', '<input class="form-control" id="exp-year" name="year" type="number">')}</div>
                <div class="col-8">${field('exp-depth', 'Depth reached (m)', '<input class="form-control" id="exp-depth" name="depthM" type="number">')}</div>
                <div class="col-12">${field('exp-name', 'Expedition name', '<input class="form-control" id="exp-name" name="name">')}</div>
                <div class="col-6">${field('exp-leader', 'Leader', '<input class="form-control" id="exp-leader" name="leader">')}</div>
                <div class="col-6">${field('exp-vessel', 'Vessel', '<input class="form-control" id="exp-vessel" name="vessel">')}</div>
                <div class="col-12">${field('exp-life', 'Marine life observed (optional)', '<input class="form-control" id="exp-life" name="lifeObserved">')}</div>
                <div class="col-12">${field('exp-findings', 'Findings', '<textarea class="form-control" id="exp-findings" name="findings" rows="3"></textarea>')}</div>
              </div>
              <div class="d-flex gap-2 mt-3">
                <button type="submit" class="btn btn-ocean" id="e5-submit">Save expedition</button>
                <button type="button" class="btn btn-outline-light" id="e5-cancel" style="display:none">Cancel edit</button>
              </div>
              <p id="exp-message" role="status" class="small text-info mt-2 mb-0"></p>
            </form>`)}
        </div>
        <div class="col-lg-7">
          ${BI.ui.card({ title: 'Logbook (0)', icon: 'bi-list-ul', titleId: 'e5-list-title' }, `
            <div class="row g-2 mb-3">
              <div class="col-md-8">${BI.ui.searchBar({ id: 'e5-search', placeholder: 'Search name, leader, vessel or findings', label: 'Search expeditions' })}</div>
              <div class="col-md-4"><input type="number" class="form-control" id="e5-min" aria-label="Minimum depth in metres" placeholder="Min depth (m)"></div>
            </div>
            <div id="e5-list"></div>
            <div class="small bi-muted mt-3" id="e5-total"></div>`)}
        </div>
      </div>`);

      const st = { editingId: null, query: '', minDepth: '', page: 1, message: '' };
      const $ = (id) => BI.$('#' + id, root);
      const msg = (text) => {
        st.message = text;
        $('exp-message').textContent = text;
      };

      const readForm = () => ({
        year: $('exp-year').value,
        depthM: $('exp-depth').value,
        name: $('exp-name').value,
        leader: $('exp-leader').value,
        vessel: $('exp-vessel').value,
        lifeObserved: $('exp-life').value,
        findings: $('exp-findings').value,
      });
      const writeForm = (v) => {
        $('exp-year').value = v.year ?? '';
        $('exp-depth').value = v.depthM ?? '';
        $('exp-name').value = v.name ?? '';
        $('exp-leader').value = v.leader ?? '';
        $('exp-vessel').value = v.vessel ?? '';
        $('exp-life').value = v.lifeObserved ?? '';
        $('exp-findings').value = v.findings ?? '';
      };
      const showErrors = (errors) => {
        ['year', 'depthM', 'name', 'leader', 'vessel', 'findings'].forEach((k) => {
          const input = root.querySelector(`[name="${k}"]`);
          const msgText = errors[k] || '';
          input.classList.toggle('is-invalid', Boolean(msgText));
          BI.ui.feedbackFor(input).textContent = msgText;
        });
      };
      const paintMode = () => {
        $('e5-form-title').textContent = st.editingId ? 'Edit expedition' : 'Add expedition';
        $('e5-submit').textContent = st.editingId ? 'Save changes' : 'Save expedition';
        $('e5-cancel').style.display = st.editingId ? '' : 'none';
      };

      const filtered = () => {
        const q = st.query.trim().toLowerCase();
        return ctl.items
          .filter((e) => !q || `${e.name} ${e.leader} ${e.vessel} ${e.findings}`.toLowerCase().includes(q))
          .filter((e) => st.minDepth === '' || e.depthM >= Number(st.minDepth))
          .sort((a, b) => b.year - a.year);
      };

      const paintList = () => {
        const units = BI.store.state.units;
        const list = filtered();
        const pageCount = Math.max(1, Math.ceil(list.length / PAGE_SIZE));
        if (st.page > pageCount) st.page = pageCount;
        const pageItems = list.slice((st.page - 1) * PAGE_SIZE, st.page * PAGE_SIZE);
        $('e5-list-title').textContent = `Logbook (${list.length})`;
        $('e5-total').textContent = `Total stored: ${formatNumber(ctl.items.length)} records in this browser.`;

        let html = '';
        if (ctl.loading) html += BI.ui.spinner('Reading your logbook…');
        else if (ctl.error) html += BI.ui.errorAlert(ctl.error);
        else if (list.length === 0) html += BI.ui.emptyState({ title: 'No expeditions match', text: 'Clear the filters or add a new expedition.' });
        else {
          html += `<div class="table-responsive"><table class="table table-hover table-dark table-dark-glass align-middle">
            <thead><tr><th>Year</th><th>Expedition</th><th>Depth</th><th><span class="visually-hidden">Actions</span></th></tr></thead>
            <tbody>${pageItems.map((row) => `<tr>
              <td class="bi-mono">${esc(row.year)}</td>
              <td>
                <div class="fw-semibold">${esc(row.name)} ${row.seeded ? '<span class="badge bg-secondary ms-1">Seeded</span>' : ''}</div>
                <div class="small bi-muted">${esc(row.leader)} · ${esc(row.vessel)}</div>
              </td>
              <td class="bi-mono">${formatDepth(row.depthM, units)}</td>
              <td class="text-nowrap">
                <button type="button" class="btn btn-sm btn-outline-info me-1" data-action="edit" data-id="${esc(row.id)}" aria-label="Edit ${esc(row.name)}"><i class="bi bi-pencil" aria-hidden="true"></i></button>
                <button type="button" class="btn btn-sm btn-outline-danger" data-action="delete" data-id="${esc(row.id)}" aria-label="Delete ${esc(row.name)}"><i class="bi bi-trash" aria-hidden="true"></i></button>
              </td>
            </tr>`).join('')}</tbody>
          </table></div>${BI.ui.pagination(st.page, pageCount)}`;
        }
        BI.$('#e5-list', root).innerHTML = html;
      };

      const ctl = BI.indexedStore('expeditions', SEED_EXPEDITIONS, () => paintList());

      $('e5-search').addEventListener('input', (e) => { st.query = e.target.value; st.page = 1; paintList(); });
      $('e5-min').addEventListener('input', (e) => { st.minDepth = e.target.value; st.page = 1; paintList(); });

      $('e5-form').addEventListener('submit', async (e) => {
        e.preventDefault();
        const values = readForm();
        const errors = validateExpedition(values);
        showErrors(errors);
        if (hasErrors(errors)) { msg('Please fix the highlighted fields.'); return; }
        const data = { ...values, year: Number(values.year), depthM: Number(values.depthM) };
        try {
          if (st.editingId) { await ctl.update(st.editingId, data); msg('Expedition updated.'); }
          else { await ctl.add(data); msg('Expedition saved to this browser.'); }
          writeForm({});
          st.editingId = null;
          showErrors({});
          paintMode();
        } catch (err) {
          msg(err.message);
        }
      });

      $('e5-cancel').addEventListener('click', () => {
        st.editingId = null;
        writeForm({});
        showErrors({});
        paintMode();
      });

      root.addEventListener('click', (e) => {
        const pageBtn = e.target.closest('[data-action="page"]');
        if (pageBtn && !pageBtn.disabled) { st.page = Number(pageBtn.dataset.page); paintList(); return; }
        const btn = e.target.closest('[data-action]');
        if (!btn) return;
        const row = ctl.items.find((r) => r.id === btn.dataset.id);
        if (!row) return;
        if (btn.dataset.action === 'edit') {
          st.editingId = row.id;
          writeForm(row);
          showErrors({});
          paintMode();
          msg(`Editing "${row.name}".`);
          $('exp-year').focus();
        }
        if (btn.dataset.action === 'delete') {
          BI.ui.confirm({
            title: 'Delete this expedition?',
            body: `"${row.name}" will be removed from this browser. This cannot be undone.`,
            onConfirm: async () => {
              try { await ctl.remove(row.id); msg('Expedition deleted.'); } catch (err) { msg(err.message); }
            },
          });
        }
      });

      const unsub = BI.store.subscribe((s, changed) => { if (changed.includes('units')) paintList(); });
      ctl.init();
      paintMode();
      return () => {
        unsub();
        ctl.destroy();
      };
    },
  };
})((window.BI = window.BI || {}));
