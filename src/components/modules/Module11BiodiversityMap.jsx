import { useMemo, useState } from 'react';
import { Row, Col, Form, Button, Badge } from 'react-bootstrap';
import ModuleFrame from '../common/ModuleFrame.jsx';
import SectionCard from '../common/SectionCard.jsx';
import WorldMap from '../common/WorldMap.jsx';
import LiveBadge from '../common/LiveBadge.jsx';
import EmptyState from '../common/EmptyState.jsx';
import { useOceanApi } from '../../hooks/useOceanApi.js';
import { fetchSightings } from '../../services/obisApi.js';
import { SPECIES_PRESETS, SAMPLE_SIGHTINGS } from '../../data/oceanData.js';
import { formatDate, formatDepth } from '../../utils/formatters.js';
import { useOcean } from '../../context/OceanContext.jsx';

const BANDS = { all: 'All depths', shallow: '0 to 50 m', mid: '50 to 200 m', deep: 'Over 200 m' };
const bandMatch = (band, d) => {
  if (band === 'all') return true;
  if (d === null || d === undefined) return false;
  if (band === 'shallow') return d <= 50;
  if (band === 'mid') return d > 50 && d <= 200;
  return d > 200;
};

export default function Module11BiodiversityMap() {
  const { units } = useOcean();
  const [speciesId, setSpeciesId] = useState('whale-shark');
  const [band, setBand] = useState('all');
  const [selected, setSelected] = useState(null);
  const species = SPECIES_PRESETS.find((s) => s.id === speciesId);

  const api = useOceanApi((signal) => fetchSightings(species.scientific, signal), [speciesId]);

  // If OBIS is unreachable, use the bundled sample records for the same species name.
  const usingLive = !api.error && Array.isArray(api.data) && api.data.length > 0;
  const source = usingLive ? api.data : SAMPLE_SIGHTINGS.filter((s) => s.species === species.name);
  const status = api.loading ? 'loading' : usingLive ? 'live' : 'sample';

  const sightings = useMemo(
    () => source.filter((s) => bandMatch(band, s.depthM)).map((s, i) => ({ ...s, key: `${i}-${s.lat}-${s.lon}` })),
    [source, band]
  );
  const markers = sightings.map((s) => ({ id: s.key, lat: s.lat, lon: s.lon, r: 5, color: '#00E5FF', label: `${s.species} on ${s.date || 'unknown date'}` }));
  const chosen = sightings.find((s) => s.key === selected);

  return (
    <ModuleFrame
      id={11}
      group="Act"
      icon="bi-map"
      title="Live Marine Biodiversity Map"
      summary="Sightings of marine species from the OBIS database, plotted on a world map. Filter by species and depth band, and select a marker for details."
      howItWorks={[
        'Choose a species. The app requests recent OBIS occurrence records for its scientific name.',
        'If OBIS cannot be reached, bundled sample records are shown and labelled Sample data.',
        'Depth band filters ignore records with no depth value.',
      ]}
    >
      <Row className="g-3">
        <Col lg={8}>
          <SectionCard title="Sightings map" icon="bi-globe" actions={<LiveBadge status={status} />}>
            <WorldMap markers={markers} selectedId={selected} onSelect={setSelected} ariaLabel={`Map of ${sightings.length} sightings of ${species.name}`} />
            <div className="small bi-muted mt-2">{sightings.length} sightings shown. Select a marker for details.</div>
          </SectionCard>
        </Col>
        <Col lg={4}>
          <SectionCard title="Filters" icon="bi-funnel">
            <Form.Group className="mb-3" controlId="species"><Form.Label>Species</Form.Label>
              <Form.Select value={speciesId} onChange={(e) => { setSpeciesId(e.target.value); setSelected(null); }}>
                {SPECIES_PRESETS.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
              </Form.Select>
              <Form.Text className="bi-muted">{species.scientific}</Form.Text>
            </Form.Group>
            <Form.Group controlId="band"><Form.Label>Depth band</Form.Label>
              <Form.Select value={band} onChange={(e) => setBand(e.target.value)}>
                {Object.entries(BANDS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
              </Form.Select>
            </Form.Group>
            <Button size="sm" variant="outline-info" className="mt-3" onClick={api.reload}>Refresh from OBIS</Button>
            {api.error && <div className="small text-warning mt-2">Live request failed: {api.error}. Showing sample data.</div>}
          </SectionCard>
          <div className="mt-3">
            <SectionCard title="Sighting details" icon="bi-info-circle">
              {!chosen && <EmptyState icon="bi-cursor" title="No marker selected" text="Click a marker on the map." />}
              {chosen && (
                <dl className="row small mb-0">
                  <dt className="col-5 bi-muted">Species</dt><dd className="col-7">{chosen.species}</dd>
                  <dt className="col-5 bi-muted">Date</dt><dd className="col-7">{formatDate(chosen.date)}</dd>
                  <dt className="col-5 bi-muted">Depth</dt><dd className="col-7">{chosen.depthM === null || chosen.depthM === undefined ? 'Not recorded' : formatDepth(chosen.depthM, units)}</dd>
                  <dt className="col-5 bi-muted">Position</dt><dd className="col-7 bi-mono">{chosen.lat.toFixed(2)}, {chosen.lon.toFixed(2)}</dd>
                </dl>
              )}
            </SectionCard>
          </div>
          <div className="mt-3 small bi-muted">Data: <a href="https://obis.org" target="_blank" rel="noreferrer">OBIS</a>. <Badge bg="secondary">{sightings.length}</Badge> records after filters.</div>
        </Col>
      </Row>
    </ModuleFrame>
  );
}
