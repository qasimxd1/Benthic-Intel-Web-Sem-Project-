import { useEffect, useRef, useState } from 'react';
import { Button, Badge, Row, Col, ButtonGroup } from 'react-bootstrap';
import ModuleFrame from '../common/ModuleFrame.jsx';
import SectionCard from '../common/SectionCard.jsx';
import { DEPTH_ZONES, DISCOVERED_LIMIT_M } from '../../data/oceanData.js';
import { formatDepth, formatPressure } from '../../utils/formatters.js';
import { useOcean } from '../../context/OceanContext.jsx';

const SPEED_M_PER_S = 600;
const zoneIndexAt = (d) => {
  const i = DEPTH_ZONES.findIndex((z) => d >= z.from && d < z.to);
  return i === -1 ? DEPTH_ZONES.length - 1 : i;
};

export default function Module13Submersible() {
  const { units } = useOcean();
  const [depth, setDepth] = useState(0);
  const [moving, setMoving] = useState(0); // +1 descend, -1 ascend, 0 hold
  const [encounter, setEncounter] = useState(null);
  const [log, setLog] = useState([]);
  const [muted, setMuted] = useState(true);
  const [audioReady, setAudioReady] = useState(false);

  const depthRef = useRef(0);
  const movingRef = useRef(0);
  const lastZone = useRef(0);
  const frame = useRef(0);
  const lastTime = useRef(0);
  const audio = useRef({ ctx: null, hum: null, gain: null });
  // The animation loop is set up once, so it reads mute state through a ref instead of a stale closure.
  const mutedRef = useRef(true);
  useEffect(() => { mutedRef.current = muted; }, [muted]);

  const pushLog = (text) => setLog((l) => [{ id: Date.now() + Math.random(), text, at: new Date().toLocaleTimeString() }, ...l].slice(0, 6));

  // Ambient sound and sonar ping with the Web Audio API. Created only after a user gesture.
  const enableSound = () => {
    if (audio.current.ctx) return;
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
    audio.current = { ctx, hum, gain };
    setAudioReady(true);
    setMuted(false);
  };

  const ping = () => {
    const { ctx } = audio.current;
    if (!ctx || mutedRef.current) return;
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.frequency.value = 880;
    g.gain.setValueAtTime(0.25, ctx.currentTime);
    g.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 0.9);
    osc.connect(g).connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + 0.95);
  };

  // Keep the hum volume in step with the mute toggle and depth.
  useEffect(() => {
    const { ctx, gain } = audio.current;
    if (!ctx || !gain) return;
    gain.gain.setTargetAtTime(muted ? 0 : 0.02 + (depth / DISCOVERED_LIMIT_M) * 0.05, ctx.currentTime, 0.2);
  }, [muted, depth]);

  // Keyboard: hold ArrowDown to descend, ArrowUp to ascend.
  useEffect(() => {
    const down = (e) => {
      if (e.key === 'ArrowDown') { e.preventDefault(); movingRef.current = 1; setMoving(1); }
      if (e.key === 'ArrowUp') { e.preventDefault(); movingRef.current = -1; setMoving(-1); }
    };
    const up = (e) => {
      if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { movingRef.current = 0; setMoving(0); }
    };
    window.addEventListener('keydown', down);
    window.addEventListener('keyup', up);
    return () => {
      window.removeEventListener('keydown', down);
      window.removeEventListener('keyup', up);
    };
  }, []);

  // Animation loop: requestAnimationFrame with refs, so the loop does not restart on every render.
  useEffect(() => {
    const step = (now) => {
      const dt = lastTime.current ? Math.min(0.1, (now - lastTime.current) / 1000) : 0;
      lastTime.current = now;
      if (movingRef.current !== 0) {
        const next = Math.min(DISCOVERED_LIMIT_M, Math.max(0, depthRef.current + movingRef.current * SPEED_M_PER_S * dt));
        depthRef.current = next;
        setDepth(Math.round(next));
        const zi = zoneIndexAt(next);
        if (zi !== lastZone.current) {
          lastZone.current = zi;
          const zone = DEPTH_ZONES[zi];
          const creature = zone.creatures[Math.floor(Math.random() * zone.creatures.length)];
          setEncounter({ id: now, text: `Encounter: ${creature}`, zone: zone.name });
          pushLog(`Entered ${zone.name}. Spotted ${creature.toLowerCase()}.`);
          ping();
        }
      }
      frame.current = requestAnimationFrame(step);
    };
    frame.current = requestAnimationFrame(step);
    return () => cancelAnimationFrame(frame.current);
    // ping and pushLog read the latest mute state through refs and closures; the loop is set up once.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Clear the encounter banner after 3 seconds.
  useEffect(() => {
    if (!encounter) return undefined;
    const t = setTimeout(() => setEncounter(null), 3000);
    return () => clearTimeout(t);
  }, [encounter]);

  // Close the audio context on unmount.
  useEffect(() => () => { audio.current.ctx?.close?.(); }, []);

  const hold = (dir) => ({
    onPointerDown: (e) => { e.currentTarget.setPointerCapture?.(e.pointerId); movingRef.current = dir; setMoving(dir); },
    onPointerUp: () => { movingRef.current = 0; setMoving(0); },
    onPointerLeave: () => { movingRef.current = 0; setMoving(0); },
    onPointerCancel: () => { movingRef.current = 0; setMoving(0); },
  });

  const reset = () => {
    depthRef.current = 0;
    movingRef.current = 0;
    lastZone.current = 0;
    setDepth(0);
    setMoving(0);
    setLog([]);
    setEncounter(null);
    pushLog('Submersible returned to the surface.');
  };

  const stress = (depth / DISCOVERED_LIMIT_M) * 100;
  const stressColor = stress > 85 ? '#EF476F' : stress > 50 ? '#F4A259' : '#3DDC97';
  const darkness = Math.min(0.85, depth / DISCOVERED_LIMIT_M);
  const zone = DEPTH_ZONES[zoneIndexAt(depth)];

  return (
    <ModuleFrame
      id={13}
      group="Engage"
      icon="bi-submarine"
      title="Virtual Submersible Mode"
      summary="Pilot a submersible to the trench. Hold the button or the arrow keys to move. Watch pressure, hull stress and the creatures you meet. Turn on sound for the ambient hum and sonar ping."
      howItWorks={[
        'Hold "Descend" or press ArrowDown to go down at 600 m per second. Hold "Ascend" or ArrowUp to rise.',
        'Crossing into a new zone triggers an encounter, a sonar ping (if sound is on), and a log entry.',
        'Hull stress rises with depth. Above 85 percent it turns red. Sound needs one click on "Enable sound" because browsers block autoplay.',
      ]}
    >
      <Row className="g-3">
        <Col lg={7}>
          <SectionCard title="Porthole" icon="bi-circle">
            <div className="bi-porthole" role="img" aria-label={`Porthole view at ${formatDepth(depth, units)}, ${zone.name}`}>
              <div className="bi-porthole-dark" style={{ '--dark': darkness }} />
              {[...Array(8)].map((_, i) => (
                <span key={i} className="bi-glow-flash" style={{ left: `${15 + ((i * 37) % 70)}%`, top: `${20 + ((i * 53) % 60)}%`, opacity: darkness > 0.2 ? 1 : 0, animationDelay: `${i * 0.2}s` }} />
              ))}
              <div className="position-absolute top-50 start-50 translate-middle text-center" style={{ zIndex: 2 }}>
                <div className="bi-readout">{formatDepth(depth, units)}</div>
                <div className="small bi-muted">{zone.name}</div>
              </div>
              {encounter && (
                <div key={encounter.id} className="bi-encounter" role="status">
                  <strong className="text-warning">{encounter.text}</strong>
                  <div className="small bi-muted">{encounter.zone}</div>
                </div>
              )}
            </div>
            <div className="d-flex flex-wrap justify-content-center gap-2 mt-4">
              <Button variant="ocean" size="lg" {...hold(1)} aria-label="Hold to descend">
                <i className="bi bi-arrow-down-circle me-2" aria-hidden="true" />Hold to descend
              </Button>
              <Button variant="outline-info" size="lg" {...hold(-1)} aria-label="Hold to ascend">
                <i className="bi bi-arrow-up-circle me-2" aria-hidden="true" />Hold to ascend
              </Button>
            </div>
            <div className="text-center small bi-muted mt-2">Moving: {moving > 0 ? 'descending' : moving < 0 ? 'ascending' : 'holding position'}</div>
          </SectionCard>
        </Col>
        <Col lg={5}>
          <SectionCard title="Instruments" icon="bi-speedometer">
            <div className="d-flex justify-content-between mb-2"><span>Depth</span><span className="bi-mono">{formatDepth(depth, units)}</span></div>
            <div className="d-flex justify-content-between mb-2"><span>Pressure</span><span className="bi-mono text-warning">{formatPressure(depth)}</span></div>
            <div className="d-flex justify-content-between mb-1"><span>Hull stress</span><span className="bi-mono">{Math.round(stress)}%</span></div>
            <div className="bi-hull-meter mb-3" role="meter" aria-label="Hull stress" aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(stress)}>
              <div style={{ width: `${stress}%`, backgroundColor: stressColor }} />
            </div>
            {stress > 85 && <Badge bg="danger" className="mb-3">Hull stress warning: ascend soon</Badge>}
            <ButtonGroup className="w-100 mb-3">
              <Button variant={audioReady && !muted ? 'info' : 'outline-info'} onClick={() => (audioReady ? setMuted((m) => !m) : enableSound())}>
                {!audioReady ? 'Enable sound' : muted ? 'Unmute' : 'Mute'}
              </Button>
              <Button variant="outline-light" onClick={reset}>Return to surface</Button>
            </ButtonGroup>
            <h3 className="h6 text-info">Dive log</h3>
            {log.length === 0 && <div className="small bi-muted">Hold a button to start your dive.</div>}
            <ol className="small list-unstyled mb-0">
              {log.map((l) => <li key={l.id} className="border-bottom border-info-subtle py-1"><span className="bi-mono bi-muted">{l.at}</span> {l.text}</li>)}
            </ol>
          </SectionCard>
        </Col>
      </Row>
    </ModuleFrame>
  );
}
