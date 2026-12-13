import { Row, Col, Button, Badge, ProgressBar } from 'react-bootstrap';
import ModuleFrame from '../common/ModuleFrame.jsx';
import SectionCard from '../common/SectionCard.jsx';
import StatTile from '../common/StatTile.jsx';
import CountUp from '../common/CountUp.jsx';
import { PLEDGES, COASTAL_AREAS } from '../../data/oceanData.js';
import { useOcean } from '../../context/OceanContext.jsx';

export default function Module15Pledges() {
  const { pledges, togglePledge, followed, toggleFollow } = useOcean();
  const signedCount = pledges.length;
  const followingLatest = COASTAL_AREAS.filter((a) => followed.includes(a.id));

  return (
    <ModuleFrame
      id={15}
      group="Engage"
      icon="bi-flag"
      title="Global Coastline Pact and Community Pledge Hub"
      summary="Sign civic ocean pledges, follow coastal areas, and watch community progress move as you join in. Your choices are saved on this device."
      howItWorks={[
        'Each pledge shows a community total from the bundled dataset. Signing adds one to your own count.',
        'Following a coastal area adds it to your feed of updates. Follow choices are saved through the Context API.',
        'Progress bars show the community total against the target.',
      ]}
    >
      <Row className="g-3 mb-3">
        <Col sm={6} lg={4}><StatTile icon="bi-pen" label="Your pledges signed" value={<CountUp to={signedCount} />} hint="Shared through Context" /></Col>
        <Col sm={6} lg={4}><StatTile icon="bi-geo-alt" label="Coastal areas followed" value={<CountUp to={followed.length} />} hint="Shared through Context" /></Col>
      </Row>
      <Row className="g-3">
        {PLEDGES.map((p) => {
          const signed = pledges.includes(p.id);
          const total = p.base + (signed ? 1 : 0);
          const pct = Math.min(100, (total / p.target) * 100);
          return (
            <Col md={6} xl={4} key={p.id}>
              <article className="glass lift p-3 h-100 d-flex flex-column">
                <div className="fs-2 text-info" aria-hidden="true"><i className={`bi ${p.icon}`} /></div>
                <h3 className="h6 mt-2">{p.title}</h3>
                <div className="small bi-muted mb-2">{total} of {p.target} people {signed && <Badge bg="success" className="ms-1">You signed</Badge>}</div>
                <ProgressBar now={pct} aria-label={`${p.title} progress`} className="mb-3" />
                <div className="mt-auto">
                  <Button variant={signed ? 'success' : 'ocean'} onClick={() => togglePledge(p.id)} aria-pressed={signed} className="w-100">
                    {signed ? <><i className="bi bi-check2 me-1" aria-hidden="true" />Signed (undo)</> : 'Sign the pledge'}
                  </Button>
                </div>
              </article>
            </Col>
          );
        })}
      </Row>
      <Row className="g-3 mt-1">
        <Col lg={5}>
          <SectionCard title="Follow coastal areas" icon="bi-bell">
            <div className="d-flex flex-wrap gap-2">
              {COASTAL_AREAS.map((a) => {
                const on = followed.includes(a.id);
                return (
                  <Button key={a.id} size="sm" variant={on ? 'info' : 'outline-info'} onClick={() => toggleFollow(a.id)} aria-pressed={on}>
                    <i className={`bi ${on ? 'bi-bell-fill' : 'bi-bell'} me-1`} aria-hidden="true" />{a.id}
                  </Button>
                );
              })}
            </div>
          </SectionCard>
        </Col>
        <Col lg={7}>
          <SectionCard title="Updates for areas you follow" icon="bi-megaphone">
            {followingLatest.length === 0 && <div className="small bi-muted">Follow an area to see its latest update here.</div>}
            <ul className="list-unstyled mb-0">
              {followingLatest.map((a) => <li key={a.id} className="border-bottom border-info-subtle py-2"><strong>{a.id}:</strong> {a.latest}</li>)}
            </ul>
          </SectionCard>
        </Col>
      </Row>
    </ModuleFrame>
  );
}
