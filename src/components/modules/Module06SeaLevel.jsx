import { useMemo, useState } from 'react';
import { Row, Col, Form, Button, ButtonGroup, Badge, ProgressBar } from 'react-bootstrap';
import ModuleFrame from '../common/ModuleFrame.jsx';
import SectionCard from '../common/SectionCard.jsx';
import CountUp from '../common/CountUp.jsx';
import StatTile from '../common/StatTile.jsx';
import { COASTAL_CITIES, RISE_PRESETS } from '../../data/oceanData.js';
import { cityExposure } from '../../services/coastalModel.js';
import { formatNumber } from '../../utils/formatters.js';

const LEVEL_VARIANT = { success: 'success', warning: 'warning', danger: 'danger' };

export default function Module06SeaLevel() {
  const [rise, setRise] = useState(1.0);
  const [sortBy, setSortBy] = useState('exposed');

  const rows = useMemo(
    () =>
      COASTAL_CITIES.map((c) => ({ city: c, ...cityExposure(c, rise) }))
        .sort((a, b) => (sortBy === 'exposed' ? b.exposed - a.exposed : a.city.name.localeCompare(b.city.name))),
    [rise, sortBy]
  );
  const totalExposed = rows.reduce((sum, r) => sum + r.exposed, 0);

  return (
    <ModuleFrame
      id={6}
      group="Explore"
      icon="bi-cloud-lightning-rain"
      title="Sea Level Rise and Coastal Vulnerability Engine"
      summary="Choose a sea-level rise and see how many people in four coastal cities could be exposed, and how much warning time evacuation would need. This is an illustrative model, not a forecast."
      howItWorks={[
        'Exposure share = rise ÷ (elevation × 0.5 + 1.5), capped at 90%. Low-lying cities lose more.',
        'Lead time: 24 h for rise up to 0.5 m, 48 h up to 1.0 m, 72 h above 1.0 m.',
        'Figures use approximate city populations and elevations. Change the rise or sort the cards.',
      ]}
    >
      <Row className="g-3">
        <Col lg={4}>
          <SectionCard title="Scenario" icon="bi-sliders">
            <Form.Label htmlFor="rise" className="fw-semibold">Sea-level rise: {formatNumber(rise, 1)} m</Form.Label>
            <Form.Range id="rise" min={0} max={3} step={0.1} value={rise} onChange={(e) => setRise(Number(e.target.value))} aria-valuetext={`${rise} metres`} />
            <ButtonGroup className="w-100 mt-2" aria-label="Preset scenarios">
              {RISE_PRESETS.map((p) => (
                <Button key={p} variant={rise === p ? 'info' : 'outline-info'} onClick={() => setRise(p)}>{formatNumber(p, 1)} m</Button>
              ))}
            </ButtonGroup>
            <Form.Group className="mt-3" controlId="sort">
              <Form.Label>Sort cards</Form.Label>
              <Form.Select value={sortBy} onChange={(e) => setSortBy(e.target.value)}>
                <option value="exposed">Most people exposed first</option>
                <option value="name">Name (A to Z)</option>
              </Form.Select>
            </Form.Group>
            <div className="small bi-muted mt-3">Lead-time rule: 24 h (up to 0.5 m), 48 h (up to 1.0 m), 72 h (above 1.0 m).</div>
          </SectionCard>
          <div className="mt-3">
            <StatTile icon="bi-people" label="Total exposed (illustrative)" value={<CountUp to={totalExposed} />} hint={`At ${formatNumber(rise, 1)} m of rise`} />
          </div>
        </Col>
        <Col lg={8}>
          <Row className="g-3">
            {rows.map(({ city, share, exposed, leadHours, level }) => (
              <Col md={6} key={city.id}>
                <div className="glass lift p-3 h-100">
                  <div className="d-flex justify-content-between align-items-start">
                    <div>
                      <h3 className="h5 mb-0">{city.name}</h3>
                      <div className="small bi-muted">{city.country} · elevation about {city.elevationM} m</div>
                    </div>
                    <Badge bg={LEVEL_VARIANT[level]} text={level === 'warning' ? 'dark' : undefined} pill>Lead time {leadHours} h</Badge>
                  </div>
                  <div className="mt-3 small bi-muted">Estimated exposed population</div>
                  <div className="bi-readout fs-3"><CountUp to={exposed} /></div>
                  <div className="small bi-muted mb-1">Share of population exposed: {formatNumber(share * 100, 1)}%</div>
                  <ProgressBar now={share * 100} variant={LEVEL_VARIANT[level]} aria-label={`${city.name} exposure share`} />
                  <div className="small bi-muted mt-2">Population used: about {formatNumber(city.population / 1e6, 1)} million (approximate)</div>
                </div>
              </Col>
            ))}
          </Row>
          <p className="small bi-muted mt-3 mb-0">Illustrative teaching model. Real risk depends on defences, land use, storm surge and local data.</p>
        </Col>
      </Row>
    </ModuleFrame>
  );
}
