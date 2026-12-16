/* Module 14: AI-Justified Triage Simulator (rule engine, rule trace and saved reports in IndexedDB). */
(function (BI) {
  'use strict';
  const { esc } = BI;
  const { formatDate } = BI.fmt;
  const { validateReport, hasErrors } = BI.val;
  const { triage } = BI.triage;
  const { TRIAGE_SAMPLES, TRIAGE_TYPES } = BI.data;

  const FRAME = {
    id: 14,
    group: 'Engage',
    icon: 'bi-cpu',
    title: 'AI-Justified Triage Simulator',
    summary: 'Describe a coastal incident. A transparent rule engine assigns a category, a priority (P1 most urgent to P4), a responsible unit, and lists every rule that fired.',
    howItWorks: [
      'This is rule-based logic, not machine learning. Every result comes from named rules R1 to R5.',
      'R1 uses the type you choose. R2 uses keywords when the type is "Not sure". R3 sets priority from severity.',
      'R4 escalates floods at severity 3 or more. R5 raises priority one level when life-risk words appear.',
    ],
  };
  const PRIORITY_BG = { P1: 'danger', P2: 'warning', P3: 'info', P4: 'secondary' };
  const badgeClass = (variant) => `bg-${variant} ${variant === 'warning' ? 'text-dark' : ''}`;

  BI.modules[14] = {
    frame: FRAME,
    mount(root) {
      root.innerHTML = BI.ui.frame(FRAME, `<div class="row g-3">
        <div class="col-lg-5">
          ${BI.ui.card({ title: 'Report an incident', icon: 'bi-megaphone' }, `
            <form id="triage-form" novalidate>
              <div class="mb-2">
                <label class="form-label" for="rtype">Type</label>
                <select class="form-select" id="rtype" name="type">${TRIAGE_TYPES.map((t) => `<option value="${t.value}">${esc(t.label)}</option>`).join('')}</select>
              </div>
              <div class="mb-2">
                <label class="form-label" for="rsev" id="rsev-label"></label>
                <input type="range" class="form-range" id="rsev" name="severity" min="1" max="5" step="1">
              </div>
              <div class="mb-2">
                <label class="form-label" for="rloc">Location</label>
                <input class="form-control" id="rloc" name="location"><div class="invalid-feedback"></div>
              </div>
              <div class="mb-2">
                <label class="form-label" for="rdesc">Description</label>
                <textarea class="form-control" id="rdesc" name="description" rows="4"></textarea><div class="invalid-feedback"></div>
              </div>
              <button type="submit" class="btn btn-ocean">Triage report</button>
              <div role="status" class="small text-info mt-2" id="triage-msg"></div>
            </form>
            <div class="small bi-muted mt-3 mb-1">Try a sample</div>
            <div class="d-flex flex-wrap gap-2">
              ${TRIAGE_SAMPLES.map((s, i) => `<button type="button" class="btn btn-sm btn-outline-info" data-sample="${i}">Sample ${i + 1}</button>`).join('')}
            </div>`)}
        </div>
        <div class="col-lg-7">
          ${BI.ui.card({ title: 'Triage result', icon: 'bi-diagram-3' }, '<div id="triage-result"></div>')}
          <div class="mt-3">
            ${BI.ui.card({ title: 'Saved reports', icon: 'bi-archive' }, '<div id="saved-reports"></div>')}
          </div>
        </div>
      </div>`);

      const st = { result: null, message: '' };
      const $ = (id) => BI.$('#' + id, root);
      const setMsg = (t) => { st.message = t; $('triage-msg').textContent = t; };

      const readForm = () => ({
        type: $('rtype').value,
        severity: $('rsev').value,
        location: $('rloc').value,
        description: $('rdesc').value,
      });

      const paintSeverityLabel = () => {
        $('rsev-label').textContent = `Severity: ${$('rsev').value} of 5`;
        $('rsev').setAttribute('aria-valuetext', `${$('rsev').value} of 5`);
      };

      const showErrors = (errors) => {
        ['location', 'description'].forEach((k) => {
          const input = root.querySelector(`[name="${k}"]`);
          input.classList.toggle('is-invalid', Boolean(errors[k]));
          BI.ui.feedbackFor(input).textContent = errors[k] || '';
        });
      };

      const paintResult = () => {
        const r = st.result;
        $('triage-result').innerHTML = !r
          ? BI.ui.emptyState({ icon: 'bi-cpu', title: 'No result yet', text: 'Submit a report or load a sample to see the decision and its reasons.' })
          : `<div class="d-flex flex-wrap gap-2 mb-3">
              <span class="badge rounded-pill bg-info text-dark">${esc(r.category)}</span>
              <span class="badge rounded-pill ${badgeClass(PRIORITY_BG[r.priority])}">Priority ${r.priority}</span>
              <span class="badge rounded-pill bg-success">${esc(r.department)}</span>
            </div>
            <h3 class="h6">Why this result</h3>
            <ul class="mb-3">${r.fired.map((f) => `<li class="small"><strong>${f.id}</strong>: ${esc(f.text)}</li>`).join('')}</ul>
            <div class="accordion glass-accordion" id="trace-acc">
              <div class="accordion-item bg-transparent">
                <h2 class="accordion-header">
                  <button class="accordion-button collapsed" type="button" data-bs-toggle="collapse" data-bs-target="#trace-body" aria-expanded="false" aria-controls="trace-body">Full rule trace (fired and not fired)</button>
                </h2>
                <div id="trace-body" class="accordion-collapse collapse" data-bs-parent="#trace-acc">
                  <div class="accordion-body">
                    <ul class="small mb-0">${r.rules.map((x) => `<li>${x.fired ? '✔' : '✖'} <strong>${x.id}</strong>: ${esc(x.text)}</li>`).join('')}</ul>
                  </div>
                </div>
              </div>
            </div>`;
      };

      const paintSaved = () => {
        const ctl = saved;
        let html = '';
        if (ctl.loading) html += BI.ui.spinner('Loading reports…');
        else if (ctl.error) html += BI.ui.errorAlert(ctl.error);
        else if (ctl.items.length === 0) html += '<div class="small bi-muted">No saved reports yet.</div>';
        html += `<ul class="list-unstyled mb-0">${ctl.items.slice(0, 8).map((r) => `<li class="d-flex justify-content-between align-items-center border-bottom border-info-subtle py-2 gap-2">
          <span class="small"><span class="badge me-2 ${badgeClass(PRIORITY_BG[r.output.priority])}">${r.output.priority}</span>${esc(r.output.category)} · ${esc(r.input.location)} · ${formatDate(String(r.createdAt || '').slice(0, 10))}</span>
          <button type="button" class="btn btn-sm btn-outline-danger" data-delete="${esc(r.id)}" aria-label="${esc(`Delete report from ${r.input.location}`)}"><i class="bi bi-trash" aria-hidden="true"></i></button>
        </li>`).join('')}</ul>`;
        $('saved-reports').innerHTML = html;
      };

      $('rsev').addEventListener('input', paintSeverityLabel);

      $('triage-form').addEventListener('submit', async (e) => {
        e.preventDefault();
        const v = readForm();
        const errors = validateReport(v);
        showErrors(errors);
        if (hasErrors(errors)) {
          st.result = null;
          paintResult();
          setMsg('Please fix the highlighted fields.');
          return;
        }
        const input = { ...v, severity: Number(v.severity) };
        const output = triage(input);
        st.result = output;
        paintResult();
        try {
          await saved.add({ input, output });
          setMsg('Report triaged and saved to this browser.');
        } catch (err) {
          setMsg(`Triage done, but saving failed: ${err.message}`);
        }
      });

      root.addEventListener('click', (e) => {
        const sample = e.target.closest('[data-sample]');
        if (sample) {
          const s = TRIAGE_SAMPLES[Number(sample.dataset.sample)];
          $('rtype').value = s.type;
          $('rsev').value = s.severity;
          $('rloc').value = s.location;
          $('rdesc').value = s.description;
          paintSeverityLabel();
          showErrors({});
          setMsg('Sample loaded. Press Triage report to run it.');
          return;
        }
        const del = e.target.closest('[data-delete]');
        if (del) {
          const row = saved.items.find((r) => r.id === del.dataset.delete);
          if (!row) return;
          BI.ui.confirm({
            title: 'Delete this report?',
            body: 'This removes the saved report from this browser.',
            onConfirm: async () => { await saved.remove(row.id); },
          });
        }
      });

      const saved = BI.indexedStore('reports', [], () => paintSaved());

      paintSeverityLabel();
      $('rsev').value = 3;
      paintSeverityLabel();
      paintResult();
      saved.init();
      return () => saved.destroy();
    },
  };
})((window.BI = window.BI || {}));
