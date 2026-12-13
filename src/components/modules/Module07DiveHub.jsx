import { useMemo, useState } from 'react';
import { Row, Col, Form, Button, Badge, ListGroup } from 'react-bootstrap';
import ModuleFrame from '../common/ModuleFrame.jsx';
import SectionCard from '../common/SectionCard.jsx';
import EmptyState from '../common/EmptyState.jsx';
import SearchBar from '../common/SearchBar.jsx';
import { DIVE_SITES } from '../../data/oceanData.js';
import { useOcean } from '../../context/OceanContext.jsx';
import useLocalStore from '../../hooks/useLocalStore.js';
import { validatePlanItem, hasErrors } from '../../utils/validators.js';
import { formatNumber } from '../../utils/formatters.js';

const CONDITION_VARIANT = { Calm: 'success', Good: 'success', Moderate: 'warning', Variable: 'warning', 'Strong currents': 'danger' };

export default function Module07DiveHub() {
  const { favourites, toggleFavourite } = useOcean();
  const [region, setRegion] = useState('All');
  const [minClarity, setMinClarity] = useState(0);
  const [minSafety, setMinSafety] = useState(0);
  const [query, setQuery] = useState('');
  const [plan, setPlan] = useLocalStore('bi:dive-plan', []);
  const [planText, setPlanText] = useState('');
  const [planError, setPlanError] = useState('');

  const regions = useMemo(() => ['All', ...new Set(DIVE_SITES.map((s) => s.region))], []);
  const sites = useMemo(
    () => DIVE_SITES.filter((s) => (region === 'All' || s.region === region) && s.clarityM >= minClarity && s.safety >= minSafety && `${s.name} ${s.type}`.toLowerCase().includes(query.trim().toLowerCase())),
    [region, minClarity, minSafety, query]
  );

  const addPlanItem = (e) => {
    e.preventDefault();
    const errs = validatePlanItem(planText);
    if (hasErrors(errs)) { setPlanError(errs.text); return; }
    setPlan((list) => [...list, { id: `${Date.now()}`, text: planText.trim(), done: false }]);
    setPlanText('');
    setPlanError('');
  };

  return (
    <ModuleFrame
      id={7}
      group="Act"
      icon="bi-geo-alt"
      title="Scuba and Marine Tourism Hub"
      summary="A directory of dive sites with water clarity, conditions and a safety rating. Save favourites and build a checklist for your next dive."
      howItWorks={[
        'Filter by region, minimum clarity (metres) and minimum safety rating.',
        'Favourites are shared across the app through the Context API and saved in localStorage.',
        'The plan checklist is saved in localStorage. Ratings come from a teaching dataset and are not official.',
      ]}
    >
      <Row className="g-3">
        <Col lg={4}>
          <SectionCard title="Filters" icon="bi-funnel">
            <Form.Group className="mb-3" controlId="region"><Form.Label>Region</Form.Label>
              <Form.Select value={region} onChange={(e) => setRegion(e.target.value)}>{regions.map((r) => <option key={r}>{r}</option>)}</Form.Select>
            </Form.Group>
            <Form.Group className="mb-3" controlId="clarity"><Form.Label>Minimum clarity: {minClarity} m</Form.Label>
              <Form.Range min={0} max={30} step={1} value={minClarity} onChange={(e) => setMinClarity(Number(e.target.value))} />
            </Form.Group>
            <Form.Group className="mb-3" controlId="safety"><Form.Label>Minimum safety rating</Form.Label>
              <Form.Select value={minSafety} onChange={(e) => setMinSafety(Number(e.target.value))}>
                <option value={0}>Any</option><option value={3}>3 stars and up</option><option value={4}>4 stars and up</option><option value={4.5}>4.5 stars and up</option>
              </Form.Select>
            </Form.Group>
            <SearchBar value={query} onChange={setQuery} placeholder="Name or type" label="Search dive sites" />
          </SectionCard>
          <div className="mt-3">
            <SectionCard title="My dive plan" icon="bi-check2-square">
              <Form onSubmit={addPlanItem} noValidate>
                <Form.Group controlId="plan-text" className="mb-2">
                  <Form.Label className="visually-hidden">Checklist item</Form.Label>
                  <Form.Control placeholder="e.g. Check tide times" value={planText} onChange={(e) => setPlanText(e.target.value)} isInvalid={Boolean(planError)} />
                  <Form.Control.Feedback type="invalid">{planError}</Form.Control.Feedback>
                </Form.Group>
                <Button type="submit" variant="ocean" size="sm">Add item</Button>
              </Form>
              <ListGroup className="mt-3" variant="flush">
                {plan.length === 0 && <div className="small bi-muted">No items yet.</div>}
                {plan.map((item) => (
                  <ListGroup.Item key={item.id} className="bg-transparent text-light border-info-subtle d-flex align-items-center gap-2">
                    <Form.Check id={`plan-${item.id}`} checked={item.done} onChange={() => setPlan((l) => l.map((x) => (x.id === item.id ? { ...x, done: !x.done } : x)))} />
                    <label htmlFor={`plan-${item.id}`} className={`flex-grow-1 ${item.done ? 'text-decoration-line-through bi-muted' : ''}`}>{item.text}</label>
                    <Button size="sm" variant="outline-danger" onClick={() => setPlan((l) => l.filter((x) => x.id !== item.id))} aria-label={`Remove ${item.text}`}><i className="bi bi-x" aria-hidden="true" /></Button>
                  </ListGroup.Item>
                ))}
              </ListGroup>
            </SectionCard>
          </div>
        </Col>
        <Col lg={8}>
          <div className="small bi-muted mb-2">Showing {sites.length} of {DIVE_SITES.length} sites · {favourites.length} saved as favourites</div>
          {sites.length === 0 ? (
            <EmptyState title="No sites match these filters" text="Lower the clarity or safety requirement." />
          ) : (
            <Row className="g-3">
              {sites.map((s) => {
                const fav = favourites.includes(s.id);
                return (
                  <Col md={6} key={s.id}>
                    <article className="glass lift p-3 h-100">
                      <div className="rounded-3 mb-3 p-3" style={{ background: 'linear-gradient(135deg, rgba(14,110,126,.7), rgba(3,6,12,.9))', minHeight: 90 }} aria-hidden="true">
                        <i className="bi bi-water fs-1 text-info" />
                      </div>
                      <div className="d-flex justify-content-between align-items-start gap-2">
                        <h3 className="h6 mb-1">{s.name}</h3>
                        <Button size="sm" variant={fav ? 'warning' : 'outline-warning'} onClick={() => toggleFavourite(s.id)} aria-pressed={fav} aria-label={`${fav ? 'Remove' : 'Save'} ${s.name} ${fav ? 'from' : 'to'} favourites`}>
                          <i className={`bi ${fav ? 'bi-star-fill' : 'bi-star'}`} aria-hidden="true" />
                        </Button>
                      </div>
                      <div className="small bi-muted">{s.region} · {s.type}</div>
                      <div className="mt-2 small">Clarity: <span className="bi-mono">{s.clarityM} m</span></div>
                      <div className="small" aria-label={`Safety ${s.safety} of 5`}>
                        Safety: {[1, 2, 3, 4, 5].map((n) => <i key={n} className={`bi ${s.safety >= n ? 'bi-star-fill text-warning' : s.safety >= n - 0.5 ? 'bi-star-half text-warning' : 'bi-star bi-muted'}`} aria-hidden="true" />)} <span className="bi-mono">{formatNumber(s.safety, 1)}</span>
                      </div>
                      <Badge className="mt-2" bg={CONDITION_VARIANT[s.conditions] || 'secondary'} text={CONDITION_VARIANT[s.conditions] === 'warning' ? 'dark' : undefined} pill>{s.conditions}</Badge>
                    </article>
                  </Col>
                );
              })}
            </Row>
          )}
        </Col>
      </Row>
    </ModuleFrame>
  );
}
