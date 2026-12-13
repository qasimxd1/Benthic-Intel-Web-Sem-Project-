import { useState } from 'react';
import { Row, Col, Form, Button, Badge, Accordion } from 'react-bootstrap';
import ModuleFrame from '../common/ModuleFrame.jsx';
import SectionCard from '../common/SectionCard.jsx';
import ConfirmModal from '../common/ConfirmModal.jsx';
import EmptyState from '../common/EmptyState.jsx';
import LoadingSpinner from '../common/LoadingSpinner.jsx';
import ErrorMessage from '../common/ErrorMessage.jsx';
import { triage } from '../../services/triageEngine.js';
import { useIndexedStore } from '../../hooks/useIndexedStore.js';
import { TRIAGE_SAMPLES, TRIAGE_TYPES } from '../../data/oceanData.js';
import { validateReport, hasErrors } from '../../utils/validators.js';
import { formatDate } from '../../utils/formatters.js';

const PRIORITY_BG = { P1: 'danger', P2: 'warning', P3: 'info', P4: 'secondary' };
const EMPTY = { type: 'other', severity: 3, location: '', description: '' };

export default function Module14Triage() {
  const [form, setForm] = useState(EMPTY);
  const [errors, setErrors] = useState({});
  const [result, setResult] = useState(null);
  const [message, setMessage] = useState('');
  const [toDelete, setToDelete] = useState(null);
  const { items, loading, error, reload, add, remove } = useIndexedStore('reports', []);

  const onChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const submit = async (e) => {
    e.preventDefault();
    const v = validateReport(form);
    setErrors(v);
    if (hasErrors(v)) { setResult(null); setMessage('Please fix the highlighted fields.'); return; }
    const output = triage({ ...form, severity: Number(form.severity) });
    setResult(output);
    try {
      await add({ input: { ...form, severity: Number(form.severity) }, output });
      setMessage('Report triaged and saved to this browser.');
    } catch (err) { setMessage(`Triage done, but saving failed: ${err.message}`); }
  };

  const loadSample = (s) => { setForm({ ...s, severity: s.severity }); setErrors({}); setMessage('Sample loaded. Press Triage report to run it.'); };

  return (
    <ModuleFrame
      id={14}
      group="Engage"
      icon="bi-cpu"
      title="AI-Justified Triage Simulator"
      summary="Describe a coastal incident. A transparent rule engine assigns a category, a priority (P1 most urgent to P4), a responsible unit, and lists every rule that fired."
      howItWorks={[
        'This is rule-based logic, not machine learning. Every result comes from named rules R1 to R5.',
        'R1 uses the type you choose. R2 uses keywords when the type is "Not sure". R3 sets priority from severity.',
        'R4 escalates floods at severity 3 or more. R5 raises priority one level when life-risk words appear.',
      ]}
    >
      <Row className="g-3">
        <Col lg={5}>
          <SectionCard title="Report an incident" icon="bi-megaphone">
            <Form onSubmit={submit} noValidate>
              <Form.Group className="mb-2" controlId="rtype"><Form.Label>Type</Form.Label>
                <Form.Select name="type" value={form.type} onChange={onChange}>{TRIAGE_TYPES.map((t) => <option key={t.value} value={t.value}>{t.label}</option>)}</Form.Select>
              </Form.Group>
              <Form.Group className="mb-2" controlId="rsev"><Form.Label>Severity: {form.severity} of 5</Form.Label>
                <Form.Range name="severity" min={1} max={5} step={1} value={form.severity} onChange={onChange} aria-valuetext={`${form.severity} of 5`} />
              </Form.Group>
              <Form.Group className="mb-2" controlId="rloc"><Form.Label>Location</Form.Label>
                <Form.Control name="location" value={form.location} onChange={onChange} isInvalid={!!errors.location} /><Form.Control.Feedback type="invalid">{errors.location}</Form.Control.Feedback>
              </Form.Group>
              <Form.Group className="mb-2" controlId="rdesc"><Form.Label>Description</Form.Label>
                <Form.Control as="textarea" rows={4} name="description" value={form.description} onChange={onChange} isInvalid={!!errors.description} /><Form.Control.Feedback type="invalid">{errors.description}</Form.Control.Feedback>
              </Form.Group>
              <Button type="submit" variant="ocean">Triage report</Button>
              <div role="status" className="small text-info mt-2">{message}</div>
            </Form>
            <div className="small bi-muted mt-3 mb-1">Try a sample</div>
            <div className="d-flex flex-wrap gap-2">
              {TRIAGE_SAMPLES.map((s, i) => <Button key={i} size="sm" variant="outline-info" onClick={() => loadSample(s)}>Sample {i + 1}</Button>)}
            </div>
          </SectionCard>
        </Col>
        <Col lg={7}>
          <SectionCard title="Triage result" icon="bi-diagram-3">
            {!result && <EmptyState icon="bi-cpu" title="No result yet" text="Submit a report or load a sample to see the decision and its reasons." />}
            {result && (
              <>
                <div className="d-flex flex-wrap gap-2 mb-3">
                  <Badge bg="info" text="dark" pill>{result.category}</Badge>
                  <Badge bg={PRIORITY_BG[result.priority]} text={result.priority === 'P2' ? 'dark' : undefined} pill>Priority {result.priority}</Badge>
                  <Badge bg="success" pill>{result.department}</Badge>
                </div>
                <h3 className="h6">Why this result</h3>
                <ul className="mb-3">{result.fired.map((r) => <li key={r.id} className="small"><strong>{r.id}</strong>: {r.text}</li>)}</ul>
                <Accordion className="glass-accordion">
                  <Accordion.Item eventKey="0">
                    <Accordion.Header>Full rule trace (fired and not fired)</Accordion.Header>
                    <Accordion.Body>
                      <ul className="small mb-0">{result.rules.map((r) => <li key={r.id}>{r.fired ? '✔' : '✖'} <strong>{r.id}</strong>: {r.text}</li>)}</ul>
                    </Accordion.Body>
                  </Accordion.Item>
                </Accordion>
              </>
            )}
          </SectionCard>
          <div className="mt-3">
            <SectionCard title="Saved reports" icon="bi-archive">
              {loading && <LoadingSpinner label="Loading reports…" />}
              {error && <ErrorMessage message={error} onRetry={reload} />}
              {!loading && !error && items.length === 0 && <div className="small bi-muted">No saved reports yet.</div>}
              <ul className="list-unstyled mb-0">
                {items.slice(0, 8).map((r) => (
                  <li key={r.id} className="d-flex justify-content-between align-items-center border-bottom border-info-subtle py-2 gap-2">
                    <span className="small"><Badge bg={PRIORITY_BG[r.output.priority]} text={r.output.priority === 'P2' ? 'dark' : undefined} className="me-2">{r.output.priority}</Badge>{r.output.category} · {r.input.location} · {formatDate(r.createdAt?.slice(0, 10))}</span>
                    <Button size="sm" variant="outline-danger" onClick={() => setToDelete(r)} aria-label={`Delete report from ${r.input.location}`}><i className="bi bi-trash" aria-hidden="true" /></Button>
                  </li>
                ))}
              </ul>
            </SectionCard>
          </div>
        </Col>
      </Row>
      <ConfirmModal show={Boolean(toDelete)} title="Delete this report?" body="This removes the saved report from this browser." onConfirm={async () => { await remove(toDelete.id); setToDelete(null); }} onCancel={() => setToDelete(null)} />
    </ModuleFrame>
  );
}
