import { useState } from 'react';
import { Form, Row, Col, Badge } from 'react-bootstrap';
import ModuleFrame from '../common/ModuleFrame.jsx';
import SectionCard from '../common/SectionCard.jsx';
import CountUp from '../common/CountUp.jsx';
import { DEPTH_ZONES, DISCOVERED_LIMIT_M } from '../../data/oceanData.js';
import { formatDepth, formatPressure, pressureAtm } from '../../utils/formatters.js';
import { useOcean } from '../../context/OceanContext.jsx';

const zoneAt = (d) => DEPTH_ZONES.find((z) => d >= z.from && d < z.to) ?? DEPTH_ZONES[DEPTH_ZONES.length - 1];
const pct = (d) => (d / DISCOVERED_LIMIT_M) * 100;

function DepthPanel({ label, depth, setDepth, color }) {
  const { units } = useOcean();
  const zone = zoneAt(depth);
  return (
    <div className="glass p-3 h-100" style={{ borderColor: color }}>
      <Form.Label htmlFor={`slider-${label}`} className="fw-semibold" style={{ color }}>{label}: {formatDepth(depth, units)}</Form.Label>
      <Form.Range id={`slider-${label}`} min={0} max={DISCOVERED_LIMIT_M} step={50} value={depth} onChange={(e) => setDepth(Number(e.target.value))} aria-valuetext={formatDepth(depth, units)} />
      <div className="small bi-muted">Pressure <span className="bi-mono text-warning">{formatPressure(depth)}</span></div>
      <div className="mt-2"><Badge bg="info" text="dark">{zone.name}</Badge></div>
      <div className="small mt-2">Temperature: {zone.tempBand}</div>
      <div className="mt-2">{zone.creatures.map((c) => <span key={c} className="bi-creature">{c}</span>)}</div>
    </div>
  );
}

export default function Module03DepthComparator() {
  const { units } = useOcean();
  const [depthA, setDepthA] = useState(500);
  const [depthB, setDepthB] = useState(6000);
  const [compare, setCompare] = useState(false);
  const [single, setSingle] = useState(1500);

  const d = compare ? depthA : single;
  const zone = zoneAt(d);

  return (
    <ModuleFrame
      id={3}
      group="Explore"
      icon="bi-sliders"
      title="Depth and Creature Comparator"
      summary="Move the slider from the shoreline to the trench. Pressure, temperature and creatures change with depth. Turn on compare mode to set two depths side by side."
      howItWorks={[
        'Slider steps are 50 m, from 0 m to 10,935 m.',
        'The water column marks the depth you chose. Each zone band is coloured from light to dark.',
        'Compare mode shows the pressure difference between Depth A and Depth B.',
      ]}
    >
      <Row className="g-3">
        <Col lg={7}>
          <SectionCard title="Water column" icon="bi-layers">
            <div className="d-flex justify-content-end mb-2">
              <Form.Check type="switch" id="compare-switch" label="Compare two depths" checked={compare} onChange={(e) => setCompare(e.target.checked)} />
            </div>
            <svg viewBox="0 0 400 520" role="img" aria-label={`Water column showing depth ${formatDepth(d, units)}`} style={{ width: '100%', maxHeight: 520 }}>
              {DEPTH_ZONES.map((z, i) => {
                const y1 = (z.from / DISCOVERED_LIMIT_M) * 500 + 10;
                const y2 = (z.to / DISCOVERED_LIMIT_M) * 500 + 10;
                const shades = ['#0e6e7e', '#0a5a78', '#084468', '#062f55', '#041d3c'];
                return (
                  <g key={z.id}>
                    <rect x="20" y={y1} width="260" height={y2 - y1} fill={shades[i]} opacity="0.9" />
                    <text x="290" y={(y1 + y2) / 2 + 4} fill="#9fb8c6" fontSize="12">{z.name.split(' (')[0]}</text>
                  </g>
                );
              })}
              <line x1="20" x2="280" y1={(d / DISCOVERED_LIMIT_M) * 500 + 10} y2={(d / DISCOVERED_LIMIT_M) * 500 + 10} stroke="#F4A259" strokeWidth="4" />
              <circle cx="150" cy={(d / DISCOVERED_LIMIT_M) * 500 + 10} r="9" fill="#F4A259" />
              {compare && (
                <>
                  <line x1="20" x2="280" y1={(depthB / DISCOVERED_LIMIT_M) * 500 + 10} y2={(depthB / DISCOVERED_LIMIT_M) * 500 + 10} stroke="#00E5FF" strokeWidth="3" strokeDasharray="8 6" />
                  <text x="22" y={(depthB / DISCOVERED_LIMIT_M) * 500 + 4} fill="#00E5FF" fontSize="12">B</text>
                </>
              )}
              <text x="22" y="28" fill="#E6F0F5" fontSize="12">0 m</text>
              <text x="22" y="512" fill="#E6F0F5" fontSize="12">10,935 m</text>
            </svg>
          </SectionCard>
        </Col>
        <Col lg={5}>
          {compare ? (
            <div className="d-grid gap-3">
              <DepthPanel label="Depth A" depth={depthA} setDepth={setDepthA} color="#F4A259" />
              <DepthPanel label="Depth B" depth={depthB} setDepth={setDepthB} color="#00E5FF" />
              <div className="glass p-3">
                <div className="small bi-muted">Pressure difference between A and B</div>
                <div className="bi-readout fs-2"><CountUp to={Math.abs(pressureAtm(depthB) - pressureAtm(depthA))} /> atm</div>
              </div>
            </div>
          ) : (
            <div className="glass p-3 h-100">
              <Form.Label htmlFor="single-slider" className="fw-semibold">Depth: {formatDepth(single, units)}</Form.Label>
              <Form.Range id="single-slider" min={0} max={DISCOVERED_LIMIT_M} step={50} value={single} onChange={(e) => setSingle(Number(e.target.value))} />
              <div className="bi-readout my-2">{formatDepth(single, units)}</div>
              <div className="small bi-muted">Position in the water column: {pct(single).toFixed(1)}%</div>
              <div className="mt-2">Pressure: <span className="bi-mono text-warning">{formatPressure(single)}</span></div>
              <div className="mt-3"><Badge bg="info" text="dark">{zone.name}</Badge></div>
              <div className="small mt-2">Temperature: {zone.tempBand}</div>
              <p className="small bi-muted mt-2">{zone.fact}</p>
              <div>{zone.creatures.map((c) => <span key={c} className="bi-creature">{c}</span>)}</div>
            </div>
          )}
        </Col>
      </Row>
    </ModuleFrame>
  );
}
