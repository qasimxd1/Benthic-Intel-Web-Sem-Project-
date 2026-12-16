/* Module 1: Vertical Ocean-Depth Descent (scroll-driven depth stage). */
(function (BI) {
  'use strict';
  const { esc } = BI;
  const { formatDepth, formatNumber, pressureAtm } = BI.fmt;
  const { DEPTH_ZONES, SUBMERSIBLES, DISCOVERED_LIMIT_M } = BI.data;

  const FRAME = {
    id: 1,
    group: 'Explore',
    icon: 'bi-water',
    title: 'Vertical Ocean-Depth Descent',
    summary: 'Keep scrolling. The depth ruler, pressure, zone and submersible markers update as you descend to Challenger Deep.',
    howItWorks: [
      'The track is 420 viewport heights tall. A sticky stage stays on screen while you scroll.',
      'Depth = scroll progress × 10,935 m. Pressure uses P = 1 + depth/10 atm (approximate).',
      'Submersible markers turn grey once the depth has passed them. Creatures show for the current zone.',
      'Below the trench, the dashed frontier shows the Unknown / Yet to Be Discovered abyss.',
    ],
  };


  /* Sea life that swims across the depth stage. Each creature is visible only inside its depth band. */
  const SVG = {
    shark: '<path d="M4 32 Q40 16 92 28 L116 12 L112 34 L122 46 Q80 48 52 44 Q24 52 4 32Z" fill="#8fb3c4"/><path d="M58 24 L70 4 L78 26Z" fill="#6f95a8"/><path d="M34 40 Q48 50 60 44 L56 40Z" fill="#c9dde6"/><circle cx="24" cy="30" r="2" fill="#03060c"/>',
    whale: '<g class="tail"><path d="M108 30 L124 14 L122 34 L124 46Z" fill="#4f7d92"/></g><path d="M4 36 Q14 10 72 12 Q104 14 110 30 Q102 44 70 44 Q36 46 4 36Z" fill="#4f7d92"/><path d="M24 40 Q50 48 80 42 Q50 46 24 40Z" fill="#c9dde6"/><circle cx="26" cy="26" r="2" fill="#03060c"/>',
    dolphin: '<g class="tail"><path d="M100 28 L116 16 L112 32 L116 42Z" fill="#6fb1c9"/></g><path d="M6 34 Q24 14 70 20 Q96 24 102 30 Q86 40 60 40 Q30 44 6 34Z" fill="#6fb1c9"/><path d="M50 40 Q60 52 74 40Z" fill="#c9e6f0"/>',
    tuna: '<g class="tail"><path d="M84 30 L108 12 L104 30 L108 48Z" fill="#9dc0cf"/></g><path d="M8 30 Q40 10 88 30 Q40 50 8 30Z" fill="#9dc0cf"/><path d="M30 22 Q46 30 30 38" fill="none" stroke="#5f8799" stroke-width="2"/>',
    turtle: '<ellipse cx="50" cy="30" rx="34" ry="18" fill="#5c9a6a"/><path d="M36 20 L26 4 L44 16Z M60 40 L70 56 L52 44Z M40 42 L26 56 L46 46Z M62 18 L74 4 L58 16Z" fill="#7bbf88"/><circle cx="82" cy="26" r="4" fill="#5c9a6a"/>',
    jelly: '<path d="M10 30 Q10 6 50 6 Q90 6 90 30 Q70 38 50 34 Q30 38 10 30Z" fill="#b6a7ff" opacity=".85"/><path d="M24 34 Q20 46 26 56 M40 34 Q38 50 42 60 M56 34 Q60 48 56 58 M72 34 Q74 46 70 56" stroke="#b6a7ff" stroke-width="2" fill="none" class="tent"/>',
    squid: '<path d="M30 20 Q30 4 56 4 Q82 4 82 22 Q82 34 56 36 Q30 34 30 20Z" fill="#c4537a"/><path d="M40 34 Q36 50 40 62 M52 36 Q50 54 54 66 M64 36 Q66 50 62 62 M74 32 Q80 46 76 60" stroke="#c4537a" stroke-width="3" fill="none" class="tent"/><circle cx="46" cy="18" r="3" fill="#fff"/>',
    anglerfish: '<path d="M30 34 Q40 16 70 22 Q96 28 92 40 Q76 52 46 48 Q34 46 30 34Z" fill="#2c2a3f"/><path d="M40 22 Q34 6 20 4" stroke="#7f7aa8" stroke-width="2" fill="none"/><circle cx="18" cy="4" r="5" fill="#ffd166" class="lure"/><path d="M76 30 L86 26 L84 36Z" fill="#fff" opacity=".7"/>',
    eel: '<path d="M4 40 Q20 20 40 36 Q60 52 80 30 Q100 12 118 26" stroke="#6b7f5a" stroke-width="7" fill="none" stroke-linecap="round"/><circle cx="118" cy="26" r="3" fill="#e6f0f5"/>',
    lantern: '<path d="M8 30 Q24 18 44 30 Q24 42 8 30Z" fill="#7ad7e6"/><circle cx="20" cy="28" r="1.8" fill="#00e5ff" class="glow"/><circle cx="30" cy="32" r="1.5" fill="#00e5ff" class="glow"/>',
    snailfish: '<path d="M6 30 Q30 14 72 24 Q92 28 104 36 Q80 46 46 42 Q20 42 6 30Z" fill="#e0a28b"/><circle cx="92" cy="30" r="2.5" fill="#03060c"/>',
    cucumber: '<rect x="12" y="20" width="84" height="22" rx="11" fill="#9b7d6b"/><path d="M20 28 L100 28 M24 34 L96 34" stroke="#6e5646" stroke-width="2"/>',
  };
  const LIFE = [
    { key: 'whale', name: 'Sperm whale', from: 0, to: 1800, w: 200, top: 14, dir: 1, dur: 34, delay: -4 },
    { key: 'shark', name: 'Great white shark', from: 0, to: 900, w: 160, top: 44, dir: -1, dur: 22, delay: -9 },
    { key: 'turtle', name: 'Sea turtle', from: 0, to: 220, w: 110, top: 70, dir: 1, dur: 28, delay: -15 },
    { key: 'dolphin', name: 'Dolphin pod', from: 0, to: 300, w: 120, top: 26, dir: -1, dur: 18, delay: -3 },
    { key: 'tuna', name: 'Bluefin tuna', from: 40, to: 800, w: 120, top: 58, dir: 1, dur: 16, delay: -6 },
    { key: 'lantern', name: 'Lanternfish school', from: 200, to: 1200, w: 80, top: 36, dir: -1, dur: 14, delay: -2 },
    { key: 'jelly', name: 'Moon jellyfish', from: 100, to: 1000, w: 90, top: 66, dir: 1, dur: 30, delay: -12 },
    { key: 'squid', name: 'Giant squid', from: 400, to: 1400, w: 150, top: 30, dir: 1, dur: 38, delay: -20 },
    { key: 'eel', name: 'Gulper eel', from: 1000, to: 4000, w: 150, top: 52, dir: -1, dur: 26, delay: -8 },
    { key: 'anglerfish', name: 'Anglerfish', from: 1000, to: 4000, w: 120, top: 26, dir: 1, dur: 24, delay: -11 },
    { key: 'cucumber', name: 'Sea cucumber', from: 4000, to: 6000, w: 130, top: 80, dir: 1, dur: 40, delay: -5 },
    { key: 'snailfish', name: 'Hadal snailfish', from: 6000, to: 11000, w: 110, top: 40, dir: -1, dur: 30, delay: -14 },
  ];
  const lifeHTML = () => LIFE.map((c, i) => `<div class="bi-life-item ${c.dir < 0 ? 'rtl' : ''}" data-life="${i}" style="top:${c.top}%;--w:${c.w}px;--dur:${c.dur}s;--delay:${c.delay}s" title="${esc(c.name)}" aria-hidden="true">
      <svg viewBox="0 0 130 64" style="width:${c.w}px;height:auto"><g class="flip">${SVG[c.key]}</g></svg></div>`).join('');

  const zoneAt = (depth) => DEPTH_ZONES.find((z) => depth >= z.from && depth < z.to) ?? DEPTH_ZONES[DEPTH_ZONES.length - 1];

  BI.modules[1] = {
    frame: FRAME,
    mount(root) {
      root.innerHTML = `<div id="depth-scroll">
        ${BI.ui.frame(FRAME)}
        <div class="bi-depth-track" id="d1-track" aria-label="Depth scroll journey">
          <div class="bi-depth-stage" id="d1-stage">
            <div class="bi-life" aria-hidden="true">${lifeHTML()}</div>
            <div class="bi-ruler" aria-hidden="true">
              ${Array.from({ length: 12 }, (_, i) => `<div class="bi-ruler-tick" style="top:${(i / 11) * 100}%"><span data-tick="${i}"></span></div>`).join('')}
              <div class="bi-ruler-marker" id="d1-marker"></div>
              ${SUBMERSIBLES.map((s) => `<div class="bi-sub-marker" data-sub="${esc(s.name)}" style="top:${(s.depthM / DISCOVERED_LIMIT_M) * 100}%" title="${esc(`${s.name} (${s.year})`)}"></div>`).join('')}
            </div>
            <div class="text-center text-md-start">
              <p class="text-info text-uppercase small mb-1">Current depth</p>
              <div class="bi-readout" aria-live="polite" id="d1-depth"></div>
              <div class="mt-2 fs-5">Pressure: <span class="bi-mono text-warning" id="d1-atm"></span></div>
              <div class="mt-3">
                <span class="badge bg-info text-dark me-1" id="d1-zone"></span>
                <span class="small bi-muted" id="d1-temp"></span>
              </div>
              <p class="small bi-muted mt-2" id="d1-fact"></p>
              <div class="mt-2" id="d1-creatures"></div>
              <div class="bi-frontier p-3 mt-3" id="d1-frontier" role="status" style="display:none">
                <strong class="text-warning">Unknown / Yet to Be Discovered</strong>
                <div class="small bi-muted">Below the deepest surveyed point lies unexplored ocean.</div>
              </div>
            </div>
            <aside class="glass p-3 d-none d-lg-block" aria-label="Submersible milestones">
              <h2 class="h6 text-info">Submersible milestones</h2>
              <ul class="list-unstyled small mb-0" id="d1-milestones">
                ${SUBMERSIBLES.map((s) => `<li class="mb-2"><span data-ms="${esc(s.name)}"><i class="bi bi-check2-circle me-1" aria-hidden="true"></i>${esc(s.name)} (${s.year}): <span data-msdepth="${s.depthM}"></span></span></li>`).join('')}
              </ul>
              <a href="#/module/13" class="btn btn-ocean btn-sm w-100 mt-2">Enter Submersible Mode</a>
              <a href="#/explore" class="btn btn-outline-info btn-sm w-100 mt-2">Enter the Dashboard</a>
            </aside>
          </div>
        </div>
        <div class="container pb-2">
          <div class="bi-frontier p-4 text-center">
            <h2 class="h5 text-warning">Beyond the trench: Unknown / Yet to Be Discovered</h2>
            <p class="bi-muted mb-3">Most of the deep ocean has never been directly observed. Module 4 shows how much seafloor is still unmapped.</p>
            <a href="#/explore" class="btn btn-ocean">Enter the Dashboard</a>
          </div>
        </div>
      </div>`;

      const track = BI.$('#d1-track', root);
      const stage = BI.$('#d1-stage', root);
      const marker = BI.$('#d1-marker', root);
      const subs = BI.$$('.bi-sub-marker', root);
      const lifeEls = BI.$$('[data-life]', root);
      const el = {
        depth: BI.$('#d1-depth', root),
        atm: BI.$('#d1-atm', root),
        zone: BI.$('#d1-zone', root),
        temp: BI.$('#d1-temp', root),
        fact: BI.$('#d1-fact', root),
        creatures: BI.$('#d1-creatures', root),
        frontier: BI.$('#d1-frontier', root),
      };
      let progress = 0;
      let zoneId = null;

      const paintUnits = () => {
        const units = BI.store.state.units;
        BI.$$('[data-tick]', root).forEach((t) => {
          const i = Number(t.dataset.tick);
          t.textContent = formatDepth(Math.round((i / 11) * DISCOVERED_LIMIT_M / 1000) * 1000, units);
        });
        BI.$$('[data-msdepth]', root).forEach((t) => {
          t.textContent = formatDepth(Number(t.dataset.msdepth), units);
        });
      };

      const update = () => {
        const units = BI.store.state.units;
        const depth = Math.round(progress * DISCOVERED_LIMIT_M);
        const zone = zoneAt(depth);
        const atBottom = progress > 0.995;
        const dark = Math.min(0.85, depth / DISCOVERED_LIMIT_M);

        stage.style.background = `linear-gradient(180deg, rgba(14,110,126,${0.35 - dark * 0.3}) 0%, rgba(3,6,12,${0.5 + dark * 0.5}) 100%)`;
        marker.style.top = `${progress * 100}%`;
        subs.forEach((s, i) => s.classList.toggle('passed', depth >= SUBMERSIBLES[i].depthM));
        lifeEls.forEach((el, i) => el.classList.toggle('on', depth >= LIFE[i].from && depth < LIFE[i].to));
        BI.$$('[data-ms]', root).forEach((li) => {
          const s = SUBMERSIBLES.find((x) => x.name === li.dataset.ms);
          li.className = depth >= s.depthM ? 'bi-muted' : 'text-light';
        });

        el.depth.textContent = formatDepth(depth, units);
        // The original counted the pressure value up on every scroll tick, so it lagged behind the depth.
        // Here it is shown directly.
        el.atm.textContent = `${formatNumber(pressureAtm(depth))} atm`;
        el.zone.textContent = zone.name;
        el.temp.textContent = `Temperature ${zone.tempBand}`;
        el.fact.textContent = zone.fact;
        if (zoneId !== zone.id) {
          zoneId = zone.id;
          el.creatures.innerHTML = zone.creatures.map((c) => `<span class="bi-creature">${esc(c)}</span>`).join('');
        }
        el.frontier.style.display = atBottom ? '' : 'none';
      };

      const measure = () => {
        const range = track.offsetHeight - window.innerHeight;
        const rect = track.getBoundingClientRect();
        progress = range <= 0 ? 0 : Math.min(1, Math.max(0, -rect.top / range));
        update();
      };

      paintUnits();
      measure();
      const onScroll = () => measure();
      const onResize = () => measure();
      window.addEventListener('scroll', onScroll, { passive: true });
      window.addEventListener('resize', onResize);
      const unsub = BI.store.subscribe((s, changed) => {
        if (changed.includes('units')) {
          paintUnits();
          update();
        }
      });
      return () => {
        window.removeEventListener('scroll', onScroll);
        window.removeEventListener('resize', onResize);
        unsub();
      };
    },
  };
})((window.BI = window.BI || {}));
