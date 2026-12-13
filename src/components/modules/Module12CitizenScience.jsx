import { useMemo, useRef, useState } from 'react';
import { Row, Col, Form, Button, Table, Badge, Image } from 'react-bootstrap';
import ModuleFrame from '../common/ModuleFrame.jsx';
import SectionCard from '../common/SectionCard.jsx';
import SearchBar from '../common/SearchBar.jsx';
import ConfirmModal from '../common/ConfirmModal.jsx';
import PaginationBar from '../common/PaginationBar.jsx';
import EmptyState from '../common/EmptyState.jsx';
import LoadingSpinner from '../common/LoadingSpinner.jsx';
import ErrorMessage from '../common/ErrorMessage.jsx';
import StatTile from '../common/StatTile.jsx';
import CountUp from '../common/CountUp.jsx';
import { useIndexedStore } from '../../hooks/useIndexedStore.js';
import { SPECIES_PRESETS } from '../../data/oceanData.js';
import { validateSighting, validatePhotoFile, hasErrors, MAX_PHOTO_BYTES } from '../../utils/validators.js';
import { formatDate, formatNumber } from '../../utils/formatters.js';
import { useOcean } from '../../context/OceanContext.jsx';
import { formatDepth } from '../../utils/formatters.js';

const today = () => new Date().toISOString().slice(0, 10);
const EMPTY = { species: '', location: '', lat: '', lon: '', date: today(), depthM: '', notes: '', photo: '' };
const PAGE_SIZE = 6;

export default function Module12CitizenScience() {
  const { units } = useOcean();
  const { items, loading, error, reload, add, update, remove } = useIndexedStore('sightings', []);
  const [form, setForm] = useState(EMPTY);
  const [errors, setErrors] = useState({});
  const [editingId, setEditingId] = useState(null);
  const [message, setMessage] = useState('');
  const [query, setQuery] = useState('');
  const [speciesFilter, setSpeciesFilter] = useState('All');
  const [page, setPage] = useState(1);
  const [toDelete, setToDelete] = useState(null);
  const fileRef = useRef(null);

  const filtered = useMemo(
    () => items
      .filter((r) => speciesFilter === 'All' || r.species === speciesFilter)
      .filter((r) => `${r.species} ${r.location} ${r.notes}`.toLowerCase().includes(query.trim().toLowerCase())),
    [items, query, speciesFilter]
  );
  const pageCount = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const pageItems = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);
  const speciesNames = [...new Set(items.map((r) => r.species))];

  const onChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const useMyLocation = () => {
    if (!navigator.geolocation) { setMessage('Location is not available in this browser. Enter coordinates by hand.'); return; }
    navigator.geolocation.getCurrentPosition(
      (pos) => setForm((f) => ({ ...f, lat: pos.coords.latitude.toFixed(4), lon: pos.coords.longitude.toFixed(4) })),
      () => setMessage('Location permission was refused. Enter coordinates by hand.')
    );
  };

  const onPhoto = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const v = validatePhotoFile(file);
    if (hasErrors(v)) { setErrors((er) => ({ ...er, ...v })); fileRef.current.value = ''; return; }
    const reader = new FileReader();
    reader.onload = () => { setForm((f) => ({ ...f, photo: String(reader.result) })); setErrors((er) => ({ ...er, photo: undefined })); };
    reader.readAsDataURL(file);
  };

  const onSubmit = async (e) => {
    e.preventDefault();
    const v = validateSighting(form);
    setErrors(v);
    if (hasErrors(v)) { setMessage('Please fix the highlighted fields.'); return; }
    const data = { species: form.species.trim(), location: form.location.trim(), lat: Number(form.lat), lon: Number(form.lon), date: form.date, depthM: Number(form.depthM), notes: form.notes.trim(), photo: form.photo };
    try {
      if (editingId) { await update(editingId, data); setMessage('Sighting updated.'); }
      else { await add(data); setMessage('Sighting saved. Thank you for contributing.'); }
      setForm({ ...EMPTY, date: today() });
      setEditingId(null);
      if (fileRef.current) fileRef.current.value = '';
    } catch (err) { setMessage(err.message); }
  };

  const startEdit = (row) => {
    setEditingId(row.id);
    setForm({ ...EMPTY, ...row, lat: String(row.lat), lon: String(row.lon), depthM: String(row.depthM) });
    setErrors({});
    setMessage(`Editing sighting of ${row.species}.`);
  };

  const doDelete = async () => {
    try { await remove(toDelete.id); setMessage('Sighting deleted.'); } catch (err) { setMessage(err.message); }
    setToDelete(null);
  };

  const invalid = (k) => ({ isInvalid: !!errors[k] });

  return (
    <ModuleFrame
      id={12}
      group="Act"
      icon="bi-camera"
      title="Citizen Science Portal"
      summary="Log what you see on the coast or at sea: species, place, depth and an optional photo. Entries are saved in your browser and can be edited, filtered and deleted."
      howItWorks={[
        'Every field is validated. Photos must be images of 1 MB or smaller and are stored as a data URL.',
        'Use your location, or type latitude and longitude by hand.',
        'Filters search species, location and notes, and narrow by species.',
      ]}
    >
      <Row className="g-3 mb-3">
        <Col sm={6} lg={3}><StatTile icon="bi-clipboard-data" label="Your sightings" value={<CountUp to={items.length} />} hint="Saved in this browser" /></Col>
        <Col sm={6} lg={3}><StatTile icon="bi-tags" label="Species logged" value={formatNumber(speciesNames.length)} hint="Distinct names" /></Col>
      </Row>
      <Row className="g-3">
        <Col lg={5}>
          <SectionCard title={editingId ? 'Edit sighting' : 'Log a sighting'} icon="bi-pencil-square">
            <Form onSubmit={onSubmit} noValidate>
              <Row className="g-2">
                <Col sm={6}><Form.Group controlId="sp"><Form.Label>Species</Form.Label>
                  <Form.Control name="species" list="species-list" value={form.species} onChange={onChange} placeholder="Pick or type" {...invalid('species')} />
                  <datalist id="species-list">{SPECIES_PRESETS.map((s) => <option key={s.id} value={s.name} />)}</datalist>
                  <Form.Control.Feedback type="invalid">{errors.species}</Form.Control.Feedback></Form.Group></Col>
                <Col sm={6}><Form.Group controlId="loc"><Form.Label>Place name</Form.Label><Form.Control name="location" value={form.location} onChange={onChange} {...invalid('location')} /><Form.Control.Feedback type="invalid">{errors.location}</Form.Control.Feedback></Form.Group></Col>
                <Col sm={6}><Form.Group controlId="lat"><Form.Label>Latitude</Form.Label><Form.Control name="lat" type="number" step="0.0001" value={form.lat} onChange={onChange} {...invalid('lat')} /><Form.Control.Feedback type="invalid">{errors.lat}</Form.Control.Feedback></Form.Group></Col>
                <Col sm={6}><Form.Group controlId="lon"><Form.Label>Longitude</Form.Label><Form.Control name="lon" type="number" step="0.0001" value={form.lon} onChange={onChange} {...invalid('lon')} /><Form.Control.Feedback type="invalid">{errors.lon}</Form.Control.Feedback></Form.Group></Col>
                <Col xs={12}><Button size="sm" variant="outline-info" onClick={useMyLocation}><i className="bi bi-geo me-1" aria-hidden="true" />Use my location</Button></Col>
                <Col sm={6}><Form.Group controlId="sdate"><Form.Label>Date seen</Form.Label><Form.Control type="date" name="date" value={form.date} onChange={onChange} {...invalid('date')} /><Form.Control.Feedback type="invalid">{errors.date}</Form.Control.Feedback></Form.Group></Col>
                <Col sm={6}><Form.Group controlId="sdepth"><Form.Label>Depth (m)</Form.Label><Form.Control name="depthM" type="number" value={form.depthM} onChange={onChange} {...invalid('depthM')} /><Form.Control.Feedback type="invalid">{errors.depthM}</Form.Control.Feedback></Form.Group></Col>
                <Col xs={12}><Form.Group controlId="snotes"><Form.Label>Notes</Form.Label><Form.Control as="textarea" rows={2} name="notes" value={form.notes} onChange={onChange} {...invalid('notes')} /><Form.Control.Feedback type="invalid">{errors.notes}</Form.Control.Feedback></Form.Group></Col>
                <Col xs={12}>
                  <Form.Group controlId="photo"><Form.Label>Photo (optional, 1 MB max)</Form.Label><Form.Control ref={fileRef} type="file" accept="image/*" onChange={onPhoto} isInvalid={!!errors.photo} /><Form.Control.Feedback type="invalid">{errors.photo}</Form.Control.Feedback></Form.Group>
                  {form.photo && <Image src={form.photo} alt="Preview of the photo you selected" thumbnail className="mt-2" style={{ maxHeight: 140 }} />}
                </Col>
              </Row>
              <div className="d-flex gap-2 mt-3">
                <Button type="submit" variant="ocean">{editingId ? 'Save changes' : 'Submit sighting'}</Button>
                {editingId && <Button variant="outline-light" onClick={() => { setEditingId(null); setForm({ ...EMPTY, date: today() }); }}>Cancel</Button>}
              </div>
              <div role="status" className="small text-info mt-2">{message}</div>
            </Form>
          </SectionCard>
        </Col>
        <Col lg={7}>
          <SectionCard title={`Community feed (${filtered.length})`} icon="bi-list-stars">
            <Row className="g-2 mb-3">
              <Col md={7}><SearchBar value={query} onChange={(v) => { setQuery(v); setPage(1); }} placeholder="Search species, place or notes" label="Search sightings" /></Col>
              <Col md={5}><Form.Select aria-label="Filter by species" value={speciesFilter} onChange={(e) => { setSpeciesFilter(e.target.value); setPage(1); }}><option>All</option>{speciesNames.map((n) => <option key={n}>{n}</option>)}</Form.Select></Col>
            </Row>
            {loading && <LoadingSpinner label="Loading sightings…" />}
            {error && <ErrorMessage message={error} onRetry={reload} />}
            {!loading && !error && filtered.length === 0 && <EmptyState title="No sightings yet" text="Submit the first sighting from the form." />}
            <Row className="g-3">
              {pageItems.map((row) => (
                <Col md={6} key={row.id}>
                  <article className="glass p-3 h-100 lift">
                    {row.photo && <Image src={row.photo} alt={`Photo of ${row.species} at ${row.location}`} fluid rounded className="mb-2" style={{ maxHeight: 150, objectFit: 'cover', width: '100%' }} />}
                    <div className="d-flex justify-content-between align-items-start gap-2">
                      <h3 className="h6 mb-1">{row.species}</h3>
                      <Badge bg="info" text="dark">{formatDepth(row.depthM, units)}</Badge>
                    </div>
                    <div className="small bi-muted">{row.location} · {formatDate(row.date)}</div>
                    {row.notes && <p className="small mt-2 mb-2">{row.notes}</p>}
                    <div className="d-flex gap-2 mt-2">
                      <Button size="sm" variant="outline-info" onClick={() => startEdit(row)} aria-label={`Edit sighting of ${row.species}`}><i className="bi bi-pencil" aria-hidden="true" /> Edit</Button>
                      <Button size="sm" variant="outline-danger" onClick={() => setToDelete(row)} aria-label={`Delete sighting of ${row.species}`}><i className="bi bi-trash" aria-hidden="true" /> Delete</Button>
                    </div>
                  </article>
                </Col>
              ))}
            </Row>
            <PaginationBar page={page} pageCount={pageCount} onChange={setPage} />
          </SectionCard>
        </Col>
      </Row>
      <ConfirmModal show={Boolean(toDelete)} title="Delete this sighting?" body="The sighting and its photo will be removed from this browser." onConfirm={doDelete} onCancel={() => setToDelete(null)} />
    </ModuleFrame>
  );
}
