import { useMemo, useState } from 'react';
import { Row, Col, Form, Button, Table, Badge } from 'react-bootstrap';
import ModuleFrame from '../common/ModuleFrame.jsx';
import SectionCard from '../common/SectionCard.jsx';
import WorldMap from '../common/WorldMap.jsx';
import EmptyState from '../common/EmptyState.jsx';
import ConfirmModal from '../common/ConfirmModal.jsx';
import ErrorMessage from '../common/ErrorMessage.jsx';
import LoadingSpinner from '../common/LoadingSpinner.jsx';
import { FISHING_ZONES } from '../../data/oceanData.js';
import { useIndexedStore } from '../../hooks/useIndexedStore.js';
import { validateCatch, hasErrors } from '../../utils/validators.js';
import { formatNumber, formatDate } from '../../utils/formatters.js';

const STATUS_COLOR = { Restricted: '#EF476F', Managed: '#F4A259', Sustainable: '#3DDC97' };
const STATUS_BADGE = { Restricted: 'danger', Managed: 'warning', Sustainable: 'success' };
const EMPTY = { date: new Date().toISOString().slice(0, 10), zoneId: '', species: '', kg: '' };

/** Compliance rule: restricted zones allow no catch; other zones allow up to their quota per trip. */
export function checkCompliance(zone, kg) {
  if (!zone) return { ok: false, reason: 'Unknown zone.' };
  if (zone.status === 'Restricted') return { ok: false, reason: 'Restricted zone: no catch allowed.' };
  if (kg > zone.quotaKg) return { ok: false, reason: `Over the ${zone.quotaKg} kg trip quota.` };
  return { ok: true, reason: `Within the ${zone.quotaKg} kg trip quota.` };
}

export default function Module08FishingLedger() {
  const [selectedId, setSelectedId] = useState('fz1');
  const [form, setForm] = useState(EMPTY);
  const [errors, setErrors] = useState({});
  const [message, setMessage] = useState('');
  const [toDelete, setToDelete] = useState(null);
  const { items, loading, error, reload, add, remove } = useIndexedStore('catches', []);
  const zone = FISHING_ZONES.find((z) => z.id === selectedId);

  const markers = useMemo(() => FISHING_ZONES.map((z) => ({ id: z.id, lat: z.lat, lon: z.lon, r: 9, color: STATUS_COLOR[z.status], label: `${z.name}: ${z.status}` })), []);
  const ledger = useMemo(() => items.map((row) => ({ ...row, compliance: checkCompliance(FISHING_ZONES.find((z) => z.id === row.zoneId), row.kg) })), [items]);

  const onChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const onSubmit = async (e) => {
    e.preventDefault();
    const v = validateCatch(form, FISHING_ZONES.map((z) => z.id));
    setErrors(v);
    if (hasErrors(v)) { setMessage('Please fix the highlighted fields.'); return; }
    try {
      await add({ date: form.date, zoneId: form.zoneId, species: form.species.trim(), kg: Number(form.kg) });
      setForm({ ...EMPTY, date: form.date });
      setMessage('Catch entry saved.');
    } catch (err) { setMessage(err.message); }
  };

  const doDelete = async () => {
    try { await remove(toDelete.id); setMessage('Entry deleted.'); } catch (err) { setMessage(err.message); }
    setToDelete(null);
  };

  return (
    <ModuleFrame
      id={8}
      group="Act"
      icon="bi-globe-americas"
      title="Sustainable Fishing Ledger"
      summary="Click a fishing zone on the map to read its rules. Log your catches and the ledger checks each entry against the zone's rules."
      howItWorks={[
        'Marker colour shows status: green sustainable, amber managed, red restricted.',
        'Compliance rule: restricted zones allow no catch. Other zones allow up to their trip quota.',
        'Entries are saved in IndexedDB. Use dummy data only.',
      ]}
    >
      <Row className="g-3">
        <Col lg={7}>
          <SectionCard title="Fishing zone map" icon="bi-map">
            <WorldMap markers={markers} selectedId={selectedId} onSelect={setSelectedId} ariaLabel="Fishing zones map. Select a marker to see its rules." />
            <div className="d-flex flex-wrap gap-3 small mt-2">
              {Object.entries(STATUS_COLOR).map(([k, c]) => <span key={k}><span style={{ color: c }}>●</span> {k}</span>)}
            </div>
          </SectionCard>
        </Col>
        <Col lg={5}>
          {zone && (
            <SectionCard title={zone.name} icon="bi-shield-check">
              <Badge bg={STATUS_BADGE[zone.status]} text={zone.status === 'Managed' ? 'dark' : undefined} pill>{zone.status}</Badge>
              <p className="mt-3 mb-0">{zone.rule}</p>
              <div className="small bi-muted mt-2">Trip quota in this model: {zone.quotaKg === 0 ? 'none' : `${formatNumber(zone.quotaKg)} kg`}</div>
            </SectionCard>
          )}
          <div className="mt-3">
            <SectionCard title="Log a catch" icon="bi-pencil-square">
              <Form onSubmit={onSubmit} noValidate>
                <Row className="g-2">
                  <Col sm={6}><Form.Group controlId="cdate"><Form.Label>Date</Form.Label><Form.Control type="date" name="date" value={form.date} onChange={onChange} isInvalid={!!errors.date} /><Form.Control.Feedback type="invalid">{errors.date}</Form.Control.Feedback></Form.Group></Col>
                  <Col sm={6}><Form.Group controlId="czone"><Form.Label>Zone</Form.Label><Form.Select name="zoneId" value={form.zoneId} onChange={onChange} isInvalid={!!errors.zoneId}><option value="">Choose…</option>{FISHING_ZONES.map((z) => <option key={z.id} value={z.id}>{z.name}</option>)}</Form.Select><Form.Control.Feedback type="invalid">{errors.zoneId}</Form.Control.Feedback></Form.Group></Col>
                  <Col sm={6}><Form.Group controlId="cspecies"><Form.Label>Species</Form.Label><Form.Control name="species" value={form.species} onChange={onChange} isInvalid={!!errors.species} /><Form.Control.Feedback type="invalid">{errors.species}</Form.Control.Feedback></Form.Group></Col>
                  <Col sm={6}><Form.Group controlId="ckg"><Form.Label>Catch (kg)</Form.Label><Form.Control type="number" step="0.1" name="kg" value={form.kg} onChange={onChange} isInvalid={!!errors.kg} /><Form.Control.Feedback type="invalid">{errors.kg}</Form.Control.Feedback></Form.Group></Col>
                </Row>
                <Button type="submit" variant="ocean" className="mt-3">Save entry</Button>
                <div role="status" className="small text-info mt-2">{message}</div>
              </Form>
            </SectionCard>
          </div>
        </Col>
      </Row>
      <div className="mt-3">
        <SectionCard title="Compliance ledger" icon="bi-journal-check">
          {loading && <LoadingSpinner label="Loading ledger…" />}
          {error && <ErrorMessage message={error} onRetry={reload} />}
          {!loading && !error && ledger.length === 0 && <EmptyState title="No entries yet" text="Save a catch to see its compliance check." />}
          {ledger.length > 0 && (
            <div className="table-responsive">
              <Table hover variant="dark" className="table-dark-glass align-middle">
                <thead><tr><th>Date</th><th>Zone</th><th>Species</th><th>Kg</th><th>Compliance</th><th><span className="visually-hidden">Delete</span></th></tr></thead>
                <tbody>
                  {ledger.map((row) => (
                    <tr key={row.id}>
                      <td>{formatDate(row.date)}</td>
                      <td>{FISHING_ZONES.find((z) => z.id === row.zoneId)?.name}</td>
                      <td>{row.species}</td>
                      <td className="bi-mono">{formatNumber(row.kg, 1)}</td>
                      <td><Badge bg={row.compliance.ok ? 'success' : 'danger'}>{row.compliance.ok ? 'Compliant' : 'Review'}</Badge> <span className="small bi-muted">{row.compliance.reason}</span></td>
                      <td><Button size="sm" variant="outline-danger" onClick={() => setToDelete(row)} aria-label={`Delete entry for ${row.species}`}><i className="bi bi-trash" aria-hidden="true" /></Button></td>
                    </tr>
                  ))}
                </tbody>
              </Table>
            </div>
          )}
        </SectionCard>
      </div>
      <ConfirmModal show={Boolean(toDelete)} title="Delete this entry?" body="This removes the entry from this browser." onConfirm={doDelete} onCancel={() => setToDelete(null)} />
    </ModuleFrame>
  );
}
