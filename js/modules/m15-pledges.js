/* Module 15: Global Coastline Pact and Community Pledge Hub (pledges and followed areas via the global store). */
(function (BI) {
  'use strict';
  const { esc } = BI;
  const { PLEDGES, COASTAL_AREAS } = BI.data;

  const FRAME = {
    id: 15,
    group: 'Engage',
    icon: 'bi-flag',
    title: 'Global Coastline Pact and Community Pledge Hub',
    summary: 'Sign civic ocean pledges, follow coastal areas, and watch community progress move as you join in. Your choices are saved on this device.',
    howItWorks: [
      'Each pledge shows a community total from the bundled dataset. Signing adds one to your own count.',
      'Following a coastal area adds it to your feed of updates. Follow choices are saved through the global store.',
      'Progress bars show the community total against the target.',
    ],
  };

  BI.modules[15] = {
    frame: FRAME,
    mount(root) {
      root.innerHTML = BI.ui.frame(FRAME, `
        <div class="row g-3 mb-3">
          <div class="col-sm-6 col-lg-4" id="p-stat1"></div>
          <div class="col-sm-6 col-lg-4" id="p-stat2"></div>
        </div>
        <div class="row g-3" id="p-cards"></div>
        <div class="row g-3 mt-1">
          <div class="col-lg-5">${BI.ui.card({ title: 'Follow coastal areas', icon: 'bi-bell' }, '<div class="d-flex flex-wrap gap-2" id="p-follow"></div>')}</div>
          <div class="col-lg-7">${BI.ui.card({ title: 'Updates for areas you follow', icon: 'bi-megaphone' }, '<div id="p-updates"></div>')}</div>
        </div>`);

      const paint = () => {
        const { pledges, followed } = BI.store.state;
        $stat('p-stat1', BI.ui.statTile({ icon: 'bi-pen', label: 'Your pledges signed', value: `<span data-count="${pledges.length}"></span>`, hint: 'Shared through the global store' }));
        $stat('p-stat2', BI.ui.statTile({ icon: 'bi-geo-alt', label: 'Coastal areas followed', value: `<span data-count="${followed.length}"></span>`, hint: 'Shared through the global store' }));

        BI.$('#p-cards', root).innerHTML = PLEDGES.map((p) => {
          const signed = pledges.includes(p.id);
          const total = p.base + (signed ? 1 : 0);
          const pct = Math.min(100, (total / p.target) * 100);
          return `<div class="col-md-6 col-xl-4"><article class="glass lift p-3 h-100 d-flex flex-column">
            <div class="fs-2 text-info" aria-hidden="true"><i class="bi ${p.icon}"></i></div>
            <h3 class="h6 mt-2">${esc(p.title)}</h3>
            <div class="small bi-muted mb-2">${total} of ${p.target} people ${signed ? '<span class="badge bg-success ms-1">You signed</span>' : ''}</div>
            <div class="mb-3">${BI.ui.progressBar(pct, { label: `${p.title} progress` })}</div>
            <div class="mt-auto">
              <button type="button" class="btn ${signed ? 'btn-success' : 'btn-ocean'} w-100" data-pledge="${esc(p.id)}" aria-pressed="${signed}">
                ${signed ? '<i class="bi bi-check2 me-1" aria-hidden="true"></i>Signed (undo)' : 'Sign the pledge'}
              </button>
            </div>
          </article></div>`;
        }).join('');

        BI.$('#p-follow', root).innerHTML = COASTAL_AREAS.map((a) => {
          const on = followed.includes(a.id);
          return `<button type="button" class="btn btn-sm ${on ? 'btn-info' : 'btn-outline-info'}" data-follow="${esc(a.id)}" aria-pressed="${on}">
            <i class="bi ${on ? 'bi-bell-fill' : 'bi-bell'} me-1" aria-hidden="true"></i>${esc(a.id)}</button>`;
        }).join('');

        const following = COASTAL_AREAS.filter((a) => followed.includes(a.id));
        BI.$('#p-updates', root).innerHTML = following.length === 0
          ? '<div class="small bi-muted">Follow an area to see its latest update here.</div>'
          : `<ul class="list-unstyled mb-0">${following.map((a) => `<li class="border-bottom border-info-subtle py-2"><strong>${esc(a.id)}:</strong> ${esc(a.latest)}</li>`).join('')}</ul>`;

        BI.hydrateCounts(root);
      };

      const $stat = (id, html) => { BI.$('#' + id, root).innerHTML = html; };

      root.addEventListener('click', (e) => {
        const pledge = e.target.closest('[data-pledge]');
        if (pledge) { BI.store.toggleIn('pledges', pledge.dataset.pledge); return; }
        const follow = e.target.closest('[data-follow]');
        if (follow) BI.store.toggleIn('followed', follow.dataset.follow);
      });

      const unsub = BI.store.subscribe((s, changed) => {
        if (changed.includes('pledges') || changed.includes('followed')) paint();
      });
      paint();
      return () => unsub();
    },
  };
})((window.BI = window.BI || {}));
