import { useMemo, useState } from 'react';
import { Form, Row, Col, Button, Table, Badge } from 'react-bootstrap';
import ModuleFrame from '../common/ModuleFrame.jsx';
import SectionCard from '../common/SectionCard.jsx';
import SearchBar from '../common/SearchBar.jsx';
import ConfirmModal from '../common/ConfirmModal.jsx';
import PaginationBar from '../common/PaginationBar.jsx';
import EmptyState from '../common/EmptyState.jsx';
import LoadingSpinner from '../common/LoadingSpinner.jsx';
import ErrorMessage from '../common/ErrorMessage.jsx';
import { useIndexedStore } from '../../hooks/useIndexedStore.js';
import { SEED_EXPEDITIONS } from '../../data/oceanData.js';
import { validateExpedition, hasErrors } from '../../utils/validators.js';
import { formatNumber } from '../../utils/formatters.js';
import { useOcean } from '../../context/OceanContext.jsx';
import { formatDepth } from '../../utils/formatters.js';

const EMPTY = { year: '', name: '', leader: '', vessel: '', depthM: '', findings: '', lifeObserved: '' };
const PAGE_SIZE = 6;

export default function Module05ExpeditionLogs() {
  const { units } = useOcean();
  const { items, loading, error, reload, add, update, remove } = useIndexedStore('expeditions', SEED_EXPEDITIONS);
  const [form, setForm] = useState(EMPTY);
  const [errors, setErrors] = useState({});
  const [editingId, setEditingId] = useState(null);
  const [query, setQuery] = useState('');
  const [minDepth, setMinDepth] = useState('');
  const [page, setPage] = useState(1);
  const [toDelete, setToDelete] = useState(null);
  const [message, setMessage] = useState('');

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return items
      .filter((e) => !q || `${e.name} ${e.leader} ${e.vessel} ${e.findings}`.toLowerCase().includes(q))
      .filter((e) => minDepth === '' || e.depthM >= Number(minDepth))
      .sort((a, b) => b.year - a.year);
  }, [items, query, minDepth]);

  const pageCount = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const pageItems = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  const onChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const onSubmit = async (e) => {
    e.preventDefault();
    const v = validateExpedition(form);
    setErrors(v);
    if (hasErrors(v)) { setMessage('Please fix the highlighted fields.'); return; }
    const data = { ...form, year: Number(form.year), depthM: Number(form.depthM) };
    try {
      if (editingId) { await update(editingId, data); setMessage('Expedition updated.'); }
      else { await add(data); setMessage('Expedition saved to this browser.'); }
      setForm(EMPTY); setEditingId(null); setErrors({});
    } catch (err) { setMessage(err.message); }
  };

  const startEdit = (row) => {
    setEditingId(row.id);
    setForm({ ...EMPTY, ...row });
    setErrors({});
    setMessage(`Editing "${row.name}".`);
  };

  const confirmDelete = async () => {
    try { await remove(toDelete.id); setMessage('Expedition deleted.'); }
    catch (err) { setMessage(err.message); }
    setToDelete(null);
  };

  const invalid = (k) => (errors[k] ? { isInvalid: true } : {});

  return (
    <ModuleFrame
      id={5}
      group="Explore"
      icon="bi-journal-text"
      title="Historical Expedition Logs"
      summary="A searchable logbook of expeditions and submersible dives. Add, edit and delete entries. Records are saved in your browser's IndexedDB."
      howItWorks={[
        'Four starter expeditions are seeded the first time the store is empty.',
        'Every form field is validated before saving. Errors appear under each field.',
        'Delete asks for confirmation. Reload the page and your records are still there.',
      ]}
    >
      <Row className="g-3">
        <Col lg={5}>
          <SectionCard title={editingId ? 'Edit expedition' : 'Add expedition'} icon="bi-plus-circle">
            <Form onSubmit={onSubmit} noValidate aria-describedby="exp-message">
              <Row className="g-2">
                <Col xs={4}><Form.Group controlId="exp-year"><Form.Label>Year</Form.Label><Form.Control name="year" type="number" value={form.year} onChange={onChange} {...invalid('year')} /><Form.Control.Feedback type="invalid">{errors.year}</Form.Control.Feedback></Form.Group></Col>
                <Col xs={8}><Form.Group controlId="exp-depth"><Form.Label>Depth reached (m)</Form.Label><Form.Control name="depthM" type="number" value={form.depthM} onChange={onChange} {...invalid('depthM')} /><Form.Control.Feedback type="invalid">{errors.depthM}</Form.Control.Feedback></Form.Group></Col>
                <Col xs={12}><Form.Group controlId="exp-name"><Form.Label>Expedition name</Form.Label><Form.Control name="name" value={form.name} onChange={onChange} {...invalid('name')} /><Form.Control.Feedback type="invalid">{errors.name}</Form.Control.Feedback></Form.Group></Col>
                <Col xs={6}><Form.Group controlId="exp-leader"><Form.Label>Leader</Form.Label><Form.Control name="leader" value={form.leader} onChange={onChange} {...invalid('leader')} /><Form.Control.Feedback type="invalid">{errors.leader}</Form.Control.Feedback></Form.Group></Col>
                <Col xs={6}><Form.Group controlId="exp-vessel"><Form.Label>Vessel</Form.Label><Form.Control name="vessel" value={form.vessel} onChange={onChange} {...invalid('vessel')} /><Form.Control.Feedback type="invalid">{errors.vessel}</Form.Control.Feedback></Form.Group></Col>
                <Col xs={12}><Form.Group controlId="exp-life"><Form.Label>Marine life observed (optional)</Form.Label><Form.Control name="lifeObserved" value={form.lifeObserved} onChange={onChange} /></Form.Group></Col>
                <Col xs={12}><Form.Group controlId="exp-findings"><Form.Label>Findings</Form.Label><Form.Control as="textarea" rows={3} name="findings" value={form.findings} onChange={onChange} {...invalid('findings')} /><Form.Control.Feedback type="invalid">{errors.findings}</Form.Control.Feedback></Form.Group></Col>
              </Row>
              <div className="d-flex gap-2 mt-3">
                <Button type="submit" variant="ocean">{editingId ? 'Save changes' : 'Save expedition'}</Button>
                {editingId && <Button variant="outline-light" onClick={() => { setEditingId(null); setForm(EMPTY); setErrors({}); }}>Cancel edit</Button>}
              </div>
              <p id="exp-message" role="status" className="small text-info mt-2 mb-0">{message}</p>
            </Form>
          </SectionCard>
        </Col>
        <Col lg={7}>
          <SectionCard title={`Logbook (${filtered.length})`} icon="bi-list-ul">
            <Row className="g-2 mb-3">
              <Col md={8}><SearchBar value={query} onChange={(v) => { setQuery(v); setPage(1); }} placeholder="Search name, leader, vessel or findings" label="Search expeditions" /></Col>
              <Col md={4}>
                <Form.Control type="number" aria-label="Minimum depth in metres" placeholder="Min depth (m)" value={minDepth} onChange={(e) => { setMinDepth(e.target.value); setPage(1); }} />
              </Col>
            </Row>
            {loading && <LoadingSpinner label="Reading your logbook…" />}
            {error && <ErrorMessage message={error} onRetry={reload} />}
            {!loading && !error && filtered.length === 0 && <EmptyState title="No expeditions match" text="Clear the filters or add a new expedition." />}
            {!loading && !error && filtered.length > 0 && (
              <>
                <div className="table-responsive">
                  <Table hover variant="dark" className="table-dark-glass align-middle">
                    <thead><tr><th>Year</th><th>Expedition</th><th>Depth</th><th><span className="visually-hidden">Actions</span></th></tr></thead>
                    <tbody>
                      {pageItems.map((row) => (
                        <tr key={row.id}>
                          <td className="bi-mono">{row.year}</td>
                          <td>
                            <div className="fw-semibold">{row.name} {row.seeded && <Badge bg="secondary" className="ms-1">Seeded</Badge>}</div>
                            <div className="small bi-muted">{row.leader} · {row.vessel}</div>
                          </td>
                          <td className="bi-mono">{formatDepth(row.depthM, units)}</td>
                          <td className="text-nowrap">
                            <Button size="sm" variant="outline-info" className="me-1" onClick={() => startEdit(row)} aria-label={`Edit ${row.name}`}><i className="bi bi-pencil" aria-hidden="true" /></Button>
                            <Button size="sm" variant="outline-danger" onClick={() => setToDelete(row)} aria-label={`Delete ${row.name}`}><i className="bi bi-trash" aria-hidden="true" /></Button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </Table>
                </div>
                <PaginationBar page={page} pageCount={pageCount} onChange={setPage} />
              </>
            )}
            <div className="small bi-muted mt-3">Total stored: {formatNumber(items.length)} records in this browser.</div>
          </SectionCard>
        </Col>
      </Row>
      <ConfirmModal
        show={Boolean(toDelete)}
        title="Delete this expedition?"
        body={toDelete ? `"${toDelete.name}" will be removed from this browser. This cannot be undone.` : ''}
        onConfirm={confirmDelete}
        onCancel={() => setToDelete(null)}
      />
    </ModuleFrame>
  );
}
