import { useMemo, useState } from 'react';
import { Row, Col, Form, Badge, Button } from 'react-bootstrap';
import ModuleFrame from '../common/ModuleFrame.jsx';
import SectionCard from '../common/SectionCard.jsx';
import SearchBar from '../common/SearchBar.jsx';
import ProgressRing from '../common/ProgressRing.jsx';
import EmptyState from '../common/EmptyState.jsx';
import { TREATIES, MPA_COVERAGE, WORLD_OCEAN_AREA_KM2 } from '../../data/oceanData.js';
import { formatNumber, formatMillionKm2 } from '../../utils/formatters.js';

const STATUS_VARIANT = { 'In force': 'success', Adopted: 'warning', Pending: 'secondary' };

export default function Module09PolicyTracker() {
  const [status, setStatus] = useState('All');
  const [query, setQuery] = useState('');
  const [target, setTarget] = useState(30);

  const treaties = useMemo(
    () => TREATIES
      .filter((t) => status === 'All' || t.status === status)
      .filter((t) => `${t.name} ${t.scope}`.toLowerCase().includes(query.trim().toLowerCase()))
      .sort((a, b) => b.year - a.year),
    [status, query]
  );

  const gapKm2 = Math.max(0, ((target - MPA_COVERAGE.currentPct) / 100) * WORLD_OCEAN_AREA_KM2);

  return (
    <ModuleFrame
      id={9}
      group="Act"
      icon="bi-file-earmark-text"
      title="Ocean Conservation and Policy Tracker"
      summary="Follow international agreements that protect the ocean, and see how far the world is from protecting 30 percent of it."
      howItWorks={[
        'Filter treaties by status or search by name and scope. Each card links to its official source.',
        'The meter shows protected coverage (approximate). Move the target slider to see the area still to protect.',
        'Area gap = (target − current) ÷ 100 × world ocean area (about 361 million km²).',
      ]}
    >
      <Row className="g-3">
        <Col lg={7}>
          <SectionCard title="Treaty timeline" icon="bi-clock-history" actions={
            <Form.Select aria-label="Filter by status" size="sm" value={status} onChange={(e) => setStatus(e.target.value)} className="w-auto">
              <option>All</option><option>In force</option><option>Adopted</option>
            </Form.Select>
          }>
            <div className="mb-3"><SearchBar value={query} onChange={setQuery} placeholder="Search treaties" label="Search treaties" /></div>
            {treaties.length === 0 && <EmptyState title="No treaty matches" text="Change the status filter or the search text." />}
            <ol className="list-unstyled mb-0">
              {treaties.map((t) => (
                <li key={t.id} className="glass lift p-3 mb-3">
                  <div className="d-flex flex-wrap justify-content-between gap-2">
                    <h3 className="h6 mb-1">{t.name}</h3>
                    <div className="d-flex gap-2 align-items-center">
                      <Badge bg="secondary">{t.year}</Badge>
                      <Badge bg={STATUS_VARIANT[t.status] || 'secondary'} text={t.status === 'Adopted' ? 'dark' : undefined}>{t.status}</Badge>
                    </div>
                  </div>
                  <div className="small bi-muted">{t.scope}</div>
                  <p className="small mt-2 mb-2">{t.note}</p>
                  <a href={t.sourceUrl} target="_blank" rel="noreferrer" className="small">Official source <i className="bi bi-box-arrow-up-right" aria-hidden="true" /></a>
                </li>
              ))}
            </ol>
          </SectionCard>
        </Col>
        <Col lg={5}>
          <SectionCard title="Protected ocean meter" icon="bi-shield-shaded">
            <div className="d-flex flex-column align-items-center">
              <ProgressRing value={MPA_COVERAGE.currentPct} label="protected" color="#3DDC97" />
              <p className="small bi-muted text-center mt-3">{MPA_COVERAGE.note}</p>
            </div>
            <Form.Label htmlFor="target" className="fw-semibold mt-2">Target: {target}% of the ocean</Form.Label>
            <Form.Range id="target" min={10} max={50} step={1} value={target} onChange={(e) => setTarget(Number(e.target.value))} />
            <div className="glass p-3 mt-2">
              <div className="small bi-muted">Area still to protect to reach {target}%</div>
              <div className="bi-readout fs-3">{formatMillionKm2(gapKm2)}</div>
              <div className="small bi-muted mt-1">Current: about {MPA_COVERAGE.currentPct}%. 30 by 30 is the 2030 goal.</div>
            </div>
            <div className="small mt-2">Source: <a href={MPA_COVERAGE.sourceUrl} target="_blank" rel="noreferrer">IUCN</a></div>
            <Button size="sm" variant="outline-info" className="mt-2" onClick={() => setTarget(30)}>Reset to 30%</Button>
          </SectionCard>
        </Col>
      </Row>
    </ModuleFrame>
  );
}
