/* Module 13: Virtual Submersible Mode (requestAnimationFrame loop, hold controls, Web Audio sound). */
(function (BI) {
  'use strict';
  const { esc } = BI;
  const { formatDepth, formatPressure } = BI.fmt;
  const { DEPTH_ZONES, DISCOVERED_LIMIT_M } = BI.data;

  const FRAME = {
    id: 13,
    group: 'Engage',
    icon: 'bi-submarine',
    title: 'Virtual Submersible Mode',
    summary: 'Pilot a submersible to the trench. Hold the button or the arrow keys to move. Watch pressure, hull stress and the creatures you meet. Turn on sound for the ambient hum and sonar ping.',
    howItWorks: [
      'Hold "Descend" or press ArrowDown to go down at 600 m per second. Hold "Ascend" or ArrowUp to rise.',
      'Crossing into a new zone triggers an encounter, a sonar ping (if sound is on), and a log entry.',
      'Hull stress rises with depth. Above 85 percent it turns red. Sound needs one click on "Enable sound" because browsers block autoplay.',
    ],
  };
  const SPEED_M_PER_S = 600;
  const zoneIndexAt = (d) => {
    const i = DEPTH_ZONES.findIndex((z) => d >= z.from && d < z.to);
    return i === -1 ? DEPTH_ZONES.length - 1 : i;
  };

  BI.modules[13] = {
    frame: FRAME,
    mount(root) {
      root.innerHTML = BI.ui.frame(FRAME, `<div class="row g-3">
        <div class="col-lg-7">
          ${BI.ui.card({ title: 'Porthole', icon: 'bi-circle' }, `
            <div class="bi-porthole" role="img" id="m13-porthole" aria-label="Porthole view">
              <div class="bi-porthole-dark" id="m13-dark" style="--dark:0"></div>
              ${Array.from({ length: 8 }, (_, i) => `<span class="bi-glow-flash" style="left:${15 + ((i * 37) % 70)}%;top:${20 + ((i * 53) % 60)}%;animation-delay:${i * 0.2}s;opacity:0"></span>`).join('')}
              <div class="position-absolute top-50 start-50 translate-middle text-center" style="z-index:2">
                <div class="bi-readout" id="m13-readout"></div>
                <div class="small bi-muted" id="m13-zone"></div>
              </div>
              <div id="m13-encounter"></div>
            </div>
            <div class="d-flex flex-wrap justify-content-center gap-2 mt-4">
              <button type="button" class="btn btn-ocean btn-lg" id="btn-down" aria-label="Hold to descend"><i class="bi bi-arrow-down-circle me-2" aria-hidden="true"></i>Hold to descend</button>
              <button type="button" class="btn btn-outline-info btn-lg" id="btn-up" aria-label="Hold to ascend"><i class="bi bi-arrow-up-circle me-2" aria-hidden="true"></i>Hold to ascend</button>
            </div>
            <div class="text-center small bi-muted mt-2" id="m13-moving"></div>`)}
        </div>
        <div class="col-lg-5">
          ${BI.ui.card({ title: 'Instruments', icon: 'bi-speedometer' }, `
            <div class="d-flex justify-content-between mb-2"><span>Depth</span><span class="bi-mono" id="m13-depth"></span></div>
            <div class="d-flex justify-content-between mb-2"><span>Pressure</span><span class="bi-mono text-warning" id="m13-press"></span></div>
            <div class="d-flex justify-content-between mb-1"><span>Hull stress</span><span class="bi-mono" id="m13-stress-val"></span></div>
            <div class="bi-hull-meter mb-3" role="meter" aria-label="Hull stress" aria-valuemin="0" aria-valuemax="100" id="m13-meter" aria-valuenow="0">
              <div id="m13-fill" style="width:0%;background-color:#3DDC97"></div>
            </div>
            <span class="badge bg-danger mb-3" id="m13-warn" style="display:none">Hull stress warning: ascend soon</span>
            <div class="btn-group w-100 mb-3">
              <button type="button" class="btn btn-outline-info" id="sound-btn"></button>
              <button type="button" class="btn btn-outline-light" id="reset-btn">Return to surface</button>
            </div>
            <h3 class="h6 text-info">Dive log</h3>
            <div class="small bi-muted" id="log-empty">Hold a button to start your dive.</div>
            <ol class="small list-unstyled mb-0" id="m13-log"></ol>`)}
        </div>
      </div>`);

      const $ = (id) => BI.$('#' + id, root);
      const st = { depth: 0, moving: 0, muted: true, audioReady: false, log: [] };
      const refs = { depth: 0, moving: 0, lastZone: 0 };
      const audio = { ctx: null, hum: null, gain: null };
      let frame = 0;
      let lastTime = 0;
      let encounterTimer = 0;

      const pushLog = (text) => {
        st.log = [{ id: Date.now() + Math.random(), text, at: new Date().toLocaleTimeString() }, ...st.log].slice(0, 6);
        paintLog();
      };

      const paintLog = () => {
        $('log-empty').style.display = st.log.length ? 'none' : '';
        $('m13-log').innerHTML = st.log.map((l) => `<li class="border-bottom border-info-subtle py-1"><span class="bi-mono bi-muted">${esc(l.at)}</span> ${esc(l.text)}</li>`).join('');
      };

      const ping = () => {
        const { ctx } = audio;
        if (!ctx || st.muted) return;
        const osc = ctx.createOscillator();
        const g = ctx.createGain();
        osc.frequency.value = 880;
        g.gain.setValueAtTime(0.25, ctx.currentTime);
        g.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 0.9);
        osc.connect(g).connect(ctx.destination);
        osc.start();
        osc.stop(ctx.currentTime + 0.95);
      };

      const enableSound = () => {
        if (audio.ctx) return;
        const AC = window.AudioContext || window.webkitAudioContext;
        if (!AC) { pushLog('Web Audio is not supported in this browser.'); return; }
        const ctx = new AC();
        const hum = ctx.createOscillator();
        const gain = ctx.createGain();
        hum.type = 'sine';
        hum.frequency.value = 55;
        gain.gain.value = 0;
        hum.connect(gain).connect(ctx.destination);
        hum.start();
        audio.ctx = ctx;
        audio.hum = hum;
        audio.gain = gain;
        st.audioReady = true;
        st.muted = false;
        paint();
      };

      const paint = () => {
        const units = BI.store.state.units;
        const depth = st.depth;
        const stress = (depth / DISCOVERED_LIMIT_M) * 100;
        const stressColor = stress > 85 ? '#EF476F' : stress > 50 ? '#F4A259' : '#3DDC97';
        const darkness = Math.min(0.85, depth / DISCOVERED_LIMIT_M);
        const zone = DEPTH_ZONES[zoneIndexAt(depth)];

        $('m13-porthole').setAttribute('aria-label', `Porthole view at ${formatDepth(depth, units)}, ${zone.name}`);
        $('m13-dark').style.setProperty('--dark', darkness);
        BI.$$('.bi-glow-flash', root).forEach((f) => { f.style.opacity = darkness > 0.2 ? 1 : 0; });
        $('m13-readout').textContent = formatDepth(depth, units);
        $('m13-zone').textContent = zone.name;
        $('m13-depth').textContent = formatDepth(depth, units);
        $('m13-press').textContent = formatPressure(depth);
        $('m13-stress-val').textContent = `${Math.round(stress)}%`;
        $('m13-meter').setAttribute('aria-valuenow', Math.round(stress));
        $('m13-fill').style.width = `${stress}%`;
        $('m13-fill').style.backgroundColor = stressColor;
        $('m13-warn').style.display = stress > 85 ? '' : 'none';
        $('m13-moving').textContent = `Moving: ${st.moving > 0 ? 'descending' : st.moving < 0 ? 'ascending' : 'holding position'}`;

        const soundBtn = $('sound-btn');
        soundBtn.className = `btn ${st.audioReady && !st.muted ? 'btn-info' : 'btn-outline-info'}`;
        soundBtn.textContent = !st.audioReady ? 'Enable sound' : st.muted ? 'Unmute' : 'Mute';

        if (audio.gain) {
          audio.gain.gain.setTargetAtTime(st.muted ? 0 : 0.02 + (depth / DISCOVERED_LIMIT_M) * 0.05, audio.ctx.currentTime, 0.2);
        }
      };

      const setMoving = (dir) => {
        refs.moving = dir;
        st.moving = dir;
        paint();
      };

      const showEncounter = (text, zoneName) => {
        clearTimeout(encounterTimer);
        $('m13-encounter').innerHTML = `<div class="bi-encounter" role="status"><strong class="text-warning">${esc(text)}</strong><div class="small bi-muted">${esc(zoneName)}</div></div>`;
        encounterTimer = setTimeout(() => { $('m13-encounter').innerHTML = ''; }, 3000);
      };

      // Animation loop, set up once. It reads refs, not state, so it never uses a stale value.
      const step = (now) => {
        const dt = lastTime ? Math.min(0.1, (now - lastTime) / 1000) : 0;
        lastTime = now;
        if (refs.moving !== 0) {
          const next = Math.min(DISCOVERED_LIMIT_M, Math.max(0, refs.depth + refs.moving * SPEED_M_PER_S * dt));
          refs.depth = next;
          st.depth = Math.round(next);
          const zi = zoneIndexAt(next);
          if (zi !== refs.lastZone) {
            refs.lastZone = zi;
            const zone = DEPTH_ZONES[zi];
            const creature = zone.creatures[Math.floor(Math.random() * zone.creatures.length)];
            showEncounter(`Encounter: ${creature}`, zone.name);
            pushLog(`Entered ${zone.name}. Spotted ${creature.toLowerCase()}.`);
            ping();
          }
          paint();
        }
        frame = requestAnimationFrame(step);
      };
      frame = requestAnimationFrame(step);

      const hold = (btn, dir) => {
        btn.addEventListener('pointerdown', (e) => {
          btn.setPointerCapture?.(e.pointerId);
          setMoving(dir);
        });
        const stop = () => setMoving(0);
        btn.addEventListener('pointerup', stop);
        btn.addEventListener('pointerleave', stop);
        btn.addEventListener('pointercancel', stop);
      };
      hold($('btn-down'), 1);
      hold($('btn-up'), -1);

      const onKeyDown = (e) => {
        if (e.key === 'ArrowDown') { e.preventDefault(); setMoving(1); }
        if (e.key === 'ArrowUp') { e.preventDefault(); setMoving(-1); }
      };
      const onKeyUp = (e) => {
        if (e.key === 'ArrowDown' || e.key === 'ArrowUp') setMoving(0);
      };
      window.addEventListener('keydown', onKeyDown);
      window.addEventListener('keyup', onKeyUp);

      $('sound-btn').addEventListener('click', () => {
        if (st.audioReady) {
          st.muted = !st.muted;
          paint();
        } else {
          enableSound();
        }
      });

      $('reset-btn').addEventListener('click', () => {
        refs.depth = 0;
        refs.moving = 0;
        refs.lastZone = 0;
        st.depth = 0;
        st.moving = 0;
        st.log = [];
        $('m13-encounter').innerHTML = '';
        clearTimeout(encounterTimer);
        paint();
        pushLog('Submersible returned to the surface.');
      });

      paint();
      paintLog();
      return () => {
        cancelAnimationFrame(frame);
        clearTimeout(encounterTimer);
        window.removeEventListener('keydown', onKeyDown);
        window.removeEventListener('keyup', onKeyUp);
        if (audio.ctx && audio.ctx.close) audio.ctx.close();
      };
    },
  };
})((window.BI = window.BI || {}));
