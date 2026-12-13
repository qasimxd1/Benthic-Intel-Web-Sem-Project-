import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { Button, Badge } from 'react-bootstrap';
import ModuleFrame from '../common/ModuleFrame.jsx';
import CountUp from '../common/CountUp.jsx';
import { useOcean } from '../../context/OceanContext.jsx';
import { DEPTH_ZONES, SUBMERSIBLES, DISCOVERED_LIMIT_M } from '../../data/oceanData.js';
import { formatDepth, formatPressure, pressureAtm } from '../../utils/formatters.js';

/** Finds the zone for a depth. Depths in the last zone include the trench bottom. */
function zoneAt(depth) {
  return DEPTH_ZONES.find((z) => depth >= z.from && depth < z.to) ?? DEPTH_ZONES[DEPTH_ZONES.length - 1];
}

export default function Module01DepthScroll() {
  const { units } = useOcean();
  const trackRef = useRef(null);
  const [progress, setProgress] = useState(0);

  // Scroll-driven progress: useRef points at the track, and the value updates on scroll and resize.
  useEffect(() => {
    const update = () => {
      const el = trackRef.current;
      if (!el) return;
      const range = el.offsetHeight - window.innerHeight;
      const rect = el.getBoundingClientRect();
      const p = range <= 0 ? 0 : Math.min(1, Math.max(0, -rect.top / range));
      setProgress(p);
    };
    update();
    window.addEventListener('scroll', update, { passive: true });
    window.addEventListener('resize', update);
    return () => {
      window.removeEventListener('scroll', update);
      window.removeEventListener('resize', update);
    };
  }, []);

  const depth = Math.round(progress * DISCOVERED_LIMIT_M);
  const zone = zoneAt(depth);
  const atBottom = progress > 0.995;
  const atmos = pressureAtm(depth);
  const dark = Math.min(0.85, depth / DISCOVERED_LIMIT_M);

  return (
    <div id="depth-scroll">
      <ModuleFrame
        id={1}
        group="Explore"
        icon="bi-water"
        title="Vertical Ocean-Depth Descent"
        summary="Keep scrolling. The depth ruler, pressure, zone and submersible markers update as you descend to Challenger Deep."
        howItWorks={[
          'The track is 420 viewport heights tall. A sticky stage stays on screen while you scroll.',
          'Depth = scroll progress × 10,935 m. Pressure uses P = 1 + depth/10 atm (approximate).',
          'Submersible markers turn grey once the depth has passed them. Creatures show for the current zone.',
          'Below the trench, the dashed frontier shows the Unknown / Yet to Be Discovered abyss.',
        ]}
      />
      <div className="bi-depth-track" ref={trackRef} aria-label="Depth scroll journey">
        <div className="bi-depth-stage" style={{ background: `linear-gradient(180deg, rgba(14,110,126,${0.35 - dark * 0.3}) 0%, rgba(3,6,12,${0.5 + dark * 0.5}) 100%)` }}>
          <div className="bi-ruler" aria-hidden="true">
            {Array.from({ length: 12 }, (_, i) => (
              <div key={i} className="bi-ruler-tick" style={{ top: `${(i / 11) * 100}%` }}>
                <span>{formatDepth(Math.round((i / 11) * DISCOVERED_LIMIT_M / 1000) * 1000, units)}</span>
              </div>
            ))}
            <div className="bi-ruler-marker" style={{ top: `${progress * 100}%` }} />
            {SUBMERSIBLES.map((s) => (
              <div key={s.name} className={`bi-sub-marker ${depth >= s.depthM ? 'passed' : ''}`} style={{ top: `${(s.depthM / DISCOVERED_LIMIT_M) * 100}%` }} title={`${s.name} (${s.year})`} />
            ))}
          </div>

          <div className="text-center text-md-start">
            <p className="text-info text-uppercase small mb-1">Current depth</p>
            <div className="bi-readout" aria-live="polite">{formatDepth(depth, units)}</div>
            <div className="mt-2 fs-5">
              Pressure: <span className="bi-mono text-warning"><CountUp to={atmos} /> atm</span>
            </div>
            <div className="mt-3">
              <Badge bg="info" text="dark" className="me-1">{zone.name}</Badge>
              <span className="small bi-muted">Temperature {zone.tempBand}</span>
            </div>
            <p className="small bi-muted mt-2">{zone.fact}</p>
            <div className="mt-2">
              {zone.creatures.map((c) => <span key={c} className="bi-creature">{c}</span>)}
            </div>
            {atBottom && (
              <div className="bi-frontier p-3 mt-3" role="status">
                <strong className="text-warning">Unknown / Yet to Be Discovered</strong>
                <div className="small bi-muted">Below the deepest surveyed point lies unexplored ocean.</div>
              </div>
            )}
          </div>

          <aside className="glass p-3 d-none d-lg-block" aria-label="Submersible milestones">
            <h2 className="h6 text-info">Submersible milestones</h2>
            <ul className="list-unstyled small mb-0">
              {SUBMERSIBLES.map((s) => (
                <li key={s.name} className="mb-2">
                  <span className={depth >= s.depthM ? 'bi-muted' : 'text-light'}>
                    <i className="bi bi-check2-circle me-1" aria-hidden="true" />
                    {s.name} ({s.year}): {formatDepth(s.depthM, units)}
                  </span>
                </li>
              ))}
            </ul>
            <Button as={Link} to="/module/13" variant="ocean" size="sm" className="w-100 mt-2">Enter Submersible Mode</Button>
            <Button as={Link} to="/explore" variant="outline-info" size="sm" className="w-100 mt-2">Enter the Dashboard</Button>
          </aside>
        </div>
      </div>
      <div className="container pb-2">
        <div className="bi-frontier p-4 text-center">
          <h2 className="h5 text-warning">Beyond the trench: Unknown / Yet to Be Discovered</h2>
          <p className="bi-muted mb-3">Most of the deep ocean has never been directly observed. Module 4 shows how much seafloor is still unmapped.</p>
          <Button as={Link} to="/explore" variant="ocean">Enter the Dashboard</Button>
        </div>
      </div>
    </div>
  );
}
