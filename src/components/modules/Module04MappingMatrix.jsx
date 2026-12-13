import { useState } from 'react';
import { Row, Col, Table, ProgressBar, Form } from 'react-bootstrap';
import ModuleFrame from '../common/ModuleFrame.jsx';
import SectionCard from '../common/SectionCard.jsx';
import ProgressRing from '../common/ProgressRing.jsx';
import CountUp from '../common/CountUp.jsx';
import { OCEANS, SEAFLOOR_MAPPING } from '../../data/oceanData.js';
import { formatNumber } from '../../utils/formatters.js';

const BASE_YEAR = 2026;

export default function Module04MappingMatrix() {
  const [rate, setRate] = useState(1.5);
  const mapped = SEAFLOOR_MAPPING.mappedPct;
  const remaining = 100 - mapped;
  const yearsLeft = remaining / rate;
  const finishYear = Math.round(BASE_YEAR + yearsLeft);
  const maxDepth = Math.max(...OCEANS.map((o) => o.maxDepthM));

  return (
    <ModuleFrame
      id={4}
      group="Explore"
      icon="bi-pie-chart"
      title="Bathymetric Mapping and Depth Comparison"
      summary="Roughly a quarter of the seafloor is mapped at high resolution. Compare known maximum depths across oceans and test how fast mapping must grow."
      howItWorks={[
        'The ring shows the mapped share from Seabed 2030 reporting (approximate).',
        'Move the rate slider to see when full coverage would be reached at that pace.',
        'The table lists the deepest known point in each ocean, with its share of the Pacific maximum.',
      ]}
    >
      <Row className="g-3">
        <Col lg={5}>
          <SectionCard title="Seafloor mapped" icon="bi-globe2">
            <div className="d-flex flex-column align-items-center">
              <ProgressRing value={mapped} label="mapped" />
              <p className="small bi-muted text-center mt-3 mb-2">{SEAFLOOR_MAPPING.note}</p>
              <div className="w-100 d-flex justify-content-between small">
                <span>Mapped: <strong className="text-info">~{mapped}%</strong></span>
                <span>Unmapped: <strong className="text-warning">~{remaining}%</strong></span>
              </div>
              <a href={SEAFLOOR_MAPPING.sourceUrl} target="_blank" rel="noreferrer" className="small mt-2">Source: Seabed 2030</a>
            </div>
          </SectionCard>
        </Col>
        <Col lg={7}>
          <SectionCard title="What-if: when could mapping finish?" icon="bi-speedometer2">
            <Form.Label htmlFor="rate" className="fw-semibold">Mapping growth: {formatNumber(rate, 1)} percentage points per year</Form.Label>
            <Form.Range id="rate" min={0.5} max={5} step={0.1} value={rate} onChange={(e) => setRate(Number(e.target.value))} />
            <div className="glass p-3 mt-2 text-center">
              <div className="small bi-muted">At this pace, full coverage would take about {formatNumber(yearsLeft, 0)} years</div>
              <div className="bi-readout fs-2">Around <CountUp to={finishYear} /></div>
            </div>
          </SectionCard>
          <SectionCard title="Maximum known depth by ocean" icon="bi-arrow-down-circle" className="mt-3">
            <Table responsive variant="dark" className="table-dark-glass align-middle mb-0">
              <thead><tr><th>Ocean</th><th>Max known depth (m)</th><th>Share of deepest point</th></tr></thead>
              <tbody>
                {[...OCEANS].sort((a, b) => b.maxDepthM - a.maxDepthM).map((o) => (
                  <tr key={o.id}>
                    <td>{o.name}</td>
                    <td className="bi-mono">{formatNumber(o.maxDepthM)}</td>
                    <td style={{ minWidth: 160 }}><ProgressBar now={(o.maxDepthM / maxDepth) * 100} aria-label={`${o.name} depth share`} /></td>
                  </tr>
                ))}
              </tbody>
            </Table>
            <p className="small bi-muted mt-2 mb-0">Depths are approximate and rounded for teaching use.</p>
          </SectionCard>
        </Col>
      </Row>
    </ModuleFrame>
  );
}
