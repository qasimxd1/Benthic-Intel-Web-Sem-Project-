/* Module 16: Offline-First PWA Diagnostics (service worker, caches, IndexedDB counts, install prompt). */
(function (BI) {
  'use strict';
  const { formatNumber } = BI.fmt;
  const { STORES } = BI.db;

  const FRAME = {
    id: 16,
    group: 'Engage',
    icon: 'bi-wifi-off',
    title: 'Offline-First PWA Diagnostics',
    summary: 'See whether the app is online, whether the service worker is active, what is cached, and how much data is stored. Install the app to your home screen.',
    howItWorks: [
      'The app shell is cached on the first visit. Pages and assets then open without a connection.',
      'Live API responses are cached network-first, so the last known data stays visible offline.',
      'Records are kept in IndexedDB and preferences in localStorage, so they survive reloads.',
    ],
  };

  BI.modules[16] = {
    frame: FRAME,
    mount(root) {
      root.innerHTML = BI.ui.frame(FRAME, `<div class="row g-3 mb-3">
          <div class="col-sm-6 col-lg-3" id="w-conn"></div>
          <div class="col-sm-6 col-lg-3" id="w-sw"></div>
          <div class="col-sm-6 col-lg-3" id="w-cache"></div>
          <div class="col-sm-6 col-lg-3" id="w-storage"></div>
        </div>
        <div class="row g-3">
          <div class="col-lg-6">
            ${BI.ui.card({ title: 'Caches', icon: 'bi-box', actions: '<button type="button" class="btn btn-sm btn-outline-info" id="w-refresh">Refresh</button>' }, `
              <table class="table table-sm table-dark table-dark-glass mb-3">
                <thead><tr><th>Cache name</th><th>Entries</th></tr></thead>
                <tbody id="w-caches"></tbody>
              </table>
              <button type="button" class="btn btn-sm btn-outline-danger" id="w-clear">Clear live-data cache</button>`)}
          </div>
          <div class="col-lg-6">
            ${BI.ui.card({ title: 'Local data', icon: 'bi-database' }, `
              <table class="table table-sm table-dark table-dark-glass mb-3">
                <thead><tr><th>IndexedDB store</th><th>Records</th></tr></thead>
                <tbody>${STORES.map((s) => `<tr><td class="bi-mono">${s}</td><td data-store="${s}">…</td></tr>`).join('')}</tbody>
              </table>
              <div class="small bi-muted mb-3" id="w-keys"></div>
              <button type="button" class="btn btn-sm btn-ocean" id="w-install" disabled><i class="bi bi-download me-1" aria-hidden="true"></i>Install app</button>
              <span class="badge bg-secondary ms-2" id="w-install-badge">Install not offered yet</span>
              <div role="status" class="small text-info mt-3" id="w-note"></div>`)}
          </div>
        </div>`);

      const st = { swState: 'checking', caches: [], storage: null, online: BI.store.state.online, installEvent: null };
      const $ = (id) => BI.$('#' + id, root);

      const paintStats = () => {
        const totalEntries = st.caches.reduce((s, c) => s + c.entries, 0);
        const usedMb = st.storage?.usage ? st.storage.usage / (1024 * 1024) : null;
        const active = st.swState === 'active' || st.swState === 'controlled';
        $('w-conn').innerHTML = BI.ui.statTile({ icon: 'bi-wifi', label: 'Connection', value: st.online ? 'Online' : 'Offline', hint: st.online ? 'Live data can load' : 'Showing cached data' });
        $('w-sw').innerHTML = BI.ui.statTile({ icon: 'bi-gear', label: 'Service worker', value: active ? 'Active' : 'Inactive', hint: st.swState });
        $('w-cache').innerHTML = BI.ui.statTile({ icon: 'bi-archive', label: 'Cached entries', value: formatNumber(totalEntries), hint: `${st.caches.length} cache(s)` });
        $('w-storage').innerHTML = BI.ui.statTile({ icon: 'bi-hdd', label: 'Storage used', value: usedMb === null ? '-' : `${formatNumber(usedMb, 2)} MB`, hint: 'Browser estimate' });
        $('w-caches').innerHTML = st.caches.length === 0
          ? '<tr><td colspan="2" class="bi-muted">No caches yet. Load the app once while online.</td></tr>'
          : st.caches.map((c) => `<tr><td class="bi-mono">${BI.esc(c.name)}</td><td>${c.entries}</td></tr>`).join('');
        $('w-install').disabled = !st.installEvent;
        $('w-install-badge').style.display = st.installEvent ? 'none' : '';
      };

      const refresh = async () => {
        // Service worker status
        if (!('serviceWorker' in navigator)) {
          st.swState = 'unsupported';
        } else {
          const reg = await navigator.serviceWorker.getRegistration();
          st.swState = reg?.active
            ? 'active'
            : navigator.serviceWorker.controller
              ? 'controlled'
              : 'not registered (open over http or https, for example GitHub Pages or localhost)';
        }
        // Cache storage: names and entry counts
        if ('caches' in window) {
          const names = await caches.keys();
          st.caches = await Promise.all(names.map(async (n) => ({ name: n, entries: (await (await caches.open(n)).keys()).length })));
        }
        // Storage estimate
        if (navigator.storage?.estimate) st.storage = await navigator.storage.estimate();
        paintStats();
        // IndexedDB record counts
        for (const s of STORES) {
          let value;
          try { value = await BI.db.countRecords(s); } catch { value = 'unavailable'; }
          const cell = root.querySelector(`[data-store="${s}"]`);
          if (cell) cell.textContent = value;
        }
        // localStorage keys used by this app
        let localKeys = 0;
        try {
          localKeys = Object.keys(window.localStorage).filter((k) => k.startsWith('bi:')).length;
        } catch {
          localKeys = 0;
        }
        $('w-keys').textContent = `localStorage keys used by Benthic Intel: ${localKeys}`;
        paintStats();
      };

      const onBeforeInstall = (e) => {
        e.preventDefault();
        st.installEvent = e;
        paintStats();
      };
      window.addEventListener('beforeinstallprompt', onBeforeInstall);

      const unsub = BI.store.subscribe((s) => {
        st.online = s.online;
        paintStats();
      });

      root.addEventListener('click', async (e) => {
        if (e.target.closest('#w-refresh')) { refresh(); return; }
        if (e.target.closest('#w-clear')) {
          if (!('caches' in window)) return;
          await caches.delete('benthic-api-v1');
          $('w-note').textContent = 'API cache cleared. Live data will be fetched again.';
          refresh();
          return;
        }
        if (e.target.closest('#w-install')) {
          if (!st.installEvent) {
            $('w-note').textContent = 'Install is offered by the browser when the site is served over HTTPS and the app is not already installed.';
            return;
          }
          const evt = st.installEvent;
          evt.prompt();
          const choice = await evt.userChoice;
          $('w-note').textContent = choice.outcome === 'accepted' ? 'App installed.' : 'Install was dismissed.';
          st.installEvent = null;
          paintStats();
        }
      });

      paintStats();
      refresh();
      return () => {
        window.removeEventListener('beforeinstallprompt', onBeforeInstall);
        unsub();
      };
    },
  };
})((window.BI = window.BI || {}));
