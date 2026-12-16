/* Module 10: Seafood Traceability Tracker (code lookup, optional BarcodeDetector camera scan). */
(function (BI) {
  'use strict';
  const { esc } = BI;
  const { isValidCode } = BI.val;
  const { TRACE_PRODUCTS } = BI.data;

  const FRAME = {
    id: 10,
    group: 'Act',
    icon: 'bi-upc-scan',
    title: 'Seafood Traceability Tracker',
    summary: 'Type a product code or scan a barcode to see where a seafood product came from, how it was handled, and its sustainability status.',
    howItWorks: [
      'Enter 8 to 14 digits, or use the camera if your browser supports the BarcodeDetector API.',
      'Known codes show origin, handling steps and status. Unknown codes can be saved as unverified lookups.',
      'Try the sample codes 8901234567890 and 8901234567906.',
    ],
  };
  const STATUS_BG = { Sustainable: 'success', Monitored: 'warning' };

  BI.modules[10] = {
    frame: FRAME,
    mount(root) {
      root.innerHTML = BI.ui.frame(FRAME, `<div class="row g-3">
        <div class="col-lg-5">
          ${BI.ui.card({ title: 'Look up a product', icon: 'bi-search' }, `
            <form id="trace-form" novalidate>
              <div class="mb-2">
                <label class="form-label" for="code">Product code</label>
                <input class="form-control" id="code" inputmode="numeric" placeholder="8901234567890">
                <div class="invalid-feedback" id="code-error"></div>
              </div>
              <button type="submit" class="btn btn-ocean">Look up</button>
            </form>
            <div class="small bi-muted mt-3 mb-1">Sample codes</div>
            <div class="d-flex flex-wrap gap-2">
              ${Object.keys(TRACE_PRODUCTS).map((c) => `<button type="button" class="btn btn-sm btn-outline-info" data-sample="${c}">${c}</button>`).join('')}
            </div>
            <hr class="border-info-subtle">
            <div class="d-flex gap-2 mb-2"><button type="button" class="btn btn-sm btn-outline-light" id="scan-btn"><i class="bi bi-camera me-1" aria-hidden="true"></i>Scan with camera</button></div>
            <div class="alert alert-warning py-2 small" id="scan-msg" style="display:none"></div>
            <video id="scan-video" class="w-100 rounded-3 d-none" muted playsinline aria-label="Camera preview for barcode scanning"></video>`)}
          <div class="mt-3">
            ${BI.ui.card({ title: 'Recent unverified lookups', icon: 'bi-clock' }, '<div id="recent" class="small"></div>')}
          </div>
        </div>
        <div class="col-lg-7" id="trace-result"></div>
      </div>`);

      const st = { result: null, scanning: false };
      const $ = (id) => BI.$('#' + id, root);
      const video = $('scan-video');
      let stream = null;
      let rafId = 0;

      function stopCamera() {
        cancelAnimationFrame(rafId);
        if (stream) stream.getTracks().forEach((t) => t.stop());
        stream = null;
      }

      const paintResult = () => {
        const r = st.result;
        let html = '';
        if (!r) html = BI.ui.card({}, BI.ui.emptyState({ icon: 'bi-box-seam', title: 'No product checked yet', text: 'Look up a code to see its origin and handling.' }));
        else if (r.notFound) {
          html = BI.ui.card({ title: 'Not found', icon: 'bi-question-circle' }, `
            <p>Code <span class="bi-mono">${esc(r.code)}</span> is not in the product table.</p>
            <button type="button" class="btn btn-outline-warning" id="save-unverified">Save as unverified lookup</button>`);
        } else {
          const bg = STATUS_BG[r.status] || 'secondary';
          html = BI.ui.card({ title: r.product, icon: 'bi-patch-check' }, `
            <span class="badge rounded-pill bg-${bg} ${r.status === 'Monitored' ? 'text-dark' : ''} mb-3">${esc(r.status)}</span>
            <div class="small bi-muted">Origin</div>
            <div class="mb-2">${esc(r.origin)}</div>
            <div class="small bi-muted">Handling</div>
            <div class="mb-3">${esc(r.handling)}</div>
            <div class="small bi-muted mb-2">Origin to plate</div>
            <ol class="list-unstyled d-flex flex-column gap-2 mb-0">
              ${r.steps.map((s, i) => `<li class="d-flex align-items-center gap-3 bi-fade-in" style="animation-delay:${i * 0.15}s">
                <span class="rounded-circle d-inline-flex align-items-center justify-content-center" style="width:30px;height:30px;background:var(--bi-teal)">${i + 1}</span>
                <span>${esc(s)}</span></li>`).join('')}
            </ol>`);
        }
        $('trace-result').innerHTML = html;
      };

      const setError = (text) => {
        const input = $('code');
        input.classList.toggle('is-invalid', Boolean(text));
        $('code-error').textContent = text;
      };

      const lookup = (value) => {
        const clean = String(value).trim();
        if (!isValidCode(clean)) {
          setError('Enter 8 to 14 digits, for example 8901234567890.');
          st.result = null;
          paintResult();
          return;
        }
        setError('');
        $('code').value = clean;
        st.result = TRACE_PRODUCTS[clean] ? { code: clean, ...TRACE_PRODUCTS[clean] } : { code: clean, notFound: true };
        paintResult();
      };

      const showScanMsg = (text) => {
        const box = $('scan-msg');
        box.textContent = text;
        box.style.display = text ? '' : 'none';
      };

      const paintScanButton = () => {
        $('scan-btn').innerHTML = st.scanning
          ? 'Stop camera'
          : '<i class="bi bi-camera me-1" aria-hidden="true"></i>Scan with camera';
        $('scan-btn').className = `btn btn-sm ${st.scanning ? 'btn-outline-danger' : 'btn-outline-light'}`;
        video.classList.toggle('d-none', !st.scanning);
      };

      const stopScan = () => {
        stopCamera();
        st.scanning = false;
        paintScanButton();
      };

      const startScan = async () => {
        showScanMsg('');
        if (!('BarcodeDetector' in window) || !navigator.mediaDevices?.getUserMedia) {
          showScanMsg('Camera scanning is not supported in this browser. Type the code instead.');
          return;
        }
        try {
          stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' } });
          video.srcObject = stream;
          await video.play();
          st.scanning = true;
          paintScanButton();
          const detector = new window.BarcodeDetector({ formats: ['ean_13', 'ean_8', 'upc_a', 'code_128'] });
          const tick = async () => {
            if (!stream) return;
            try {
              const found = await detector.detect(video);
              if (found.length) {
                stopScan();
                lookup(found[0].rawValue);
                return;
              }
            } catch {
              /* frame not ready yet */
            }
            rafId = requestAnimationFrame(tick);
          };
          rafId = requestAnimationFrame(tick);
        } catch {
          showScanMsg('Camera permission was refused or no camera is available. Type the code instead.');
        }
      };

      $('trace-form').addEventListener('submit', (e) => { e.preventDefault(); lookup($('code').value); });
      root.addEventListener('click', async (e) => {
        const sample = e.target.closest('[data-sample]');
        if (sample) { lookup(sample.dataset.sample); return; }
        if (e.target.closest('#scan-btn')) {
          if (st.scanning) stopScan(); else await startScan();
          return;
        }
        if (e.target.closest('#save-unverified') && st.result) {
          await ctl.add({ code: st.result.code, note: 'Not found in the product table. Saved as unverified.' });
        }
      });

      const ctl = BI.indexedStore('lookups', [], () => {
        const list = ctl.items.slice(0, 5);
        $('recent').innerHTML = list.length === 0
          ? '<div class="small bi-muted">None saved yet.</div>'
          : `<ul class="small mb-0">${list.map((l) => `<li class="bi-mono">${esc(l.code)}</li>`).join('')}</ul>`;
      });

      paintResult();
      paintScanButton();
      ctl.init();
      return () => {
        stopCamera();
        ctl.destroy();
      };
    },
  };
})((window.BI = window.BI || {}));
