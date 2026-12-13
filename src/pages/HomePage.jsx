import { Link } from 'react-router-dom';
import { Container, Row, Col, Button } from 'react-bootstrap';
import BubbleField from '../components/common/BubbleField.jsx';
import StatTile from '../components/common/StatTile.jsx';
import ModuleCard from '../components/common/ModuleCard.jsx';
import Module01DepthScroll from '../components/modules/Module01DepthScroll.jsx';
import { MODULES, GROUPS } from '../modules/registry.js';
import { SEAFLOOR_MAPPING, MPA_COVERAGE } from '../data/oceanData.js';

/** Opening page: the vertical depth scroll (Module 1), headline stats and the three module groups. */
export default function HomePage() {
  return (
    <>
      <Container className="pt-4">
        <section className="bi-hero">
          <BubbleField />
          <div className="position-relative">
            <p className="text-info text-uppercase small mb-1">Marine Dynamics Hub</p>
            <h1 className="display-4 fw-bold bi-title">Benthic Intel</h1>
            <p className="lead bi-muted col-lg-8 px-0">
              Scroll down from the shoreline to the deepest trench. Then open the modules to compare oceans, model sea-level risk,
              track policy, report sightings and test a triage engine.
            </p>
            <div className="d-flex flex-wrap gap-2">
              <Button as={Link} to="/explore" variant="ocean">Enter the dashboard</Button>
              <Button as={Link} to="/module/13" variant="outline-info">Try the submersible</Button>
            </div>
          </div>
        </section>
      </Container>

      <Module01DepthScroll />

      <Container className="py-4">
        <Row className="g-3 mb-4">
          <Col xs={6} md={3}><StatTile icon="bi-map" label="Seafloor mapped" value={`~${SEAFLOOR_MAPPING.mappedPct}%`} hint={SEAFLOOR_MAPPING.yearLabel} /></Col>
          <Col xs={6} md={3}><StatTile icon="bi-shield-check" label="Ocean protected" value={`~${MPA_COVERAGE.currentPct}%`} hint={`Target ${MPA_COVERAGE.targetPct}% by 2030`} /></Col>
          <Col xs={6} md={3}><StatTile icon="bi-arrow-down" label="Deepest point" value="10,935 m" hint="Challenger Deep" /></Col>
          <Col xs={6} md={3}><StatTile icon="bi-grid-3x3-gap" label="Modules" value={MODULES.length} hint="Across three groups" /></Col>
        </Row>
        <Row className="g-3">
          {Object.entries(GROUPS).map(([name, meta]) => (
            <Col md={4} key={name}>
              <Link to={meta.path} className="text-decoration-none text-reset d-block h-100">
                <div className="glass lift p-4 h-100 glow-border">
                  <i className={`bi ${meta.icon} fs-2 text-info`} aria-hidden="true" />
                  <h2 className="h4 mt-2">{name}</h2>
                  <p className="bi-muted mb-0">{meta.description}</p>
                </div>
              </Link>
            </Col>
          ))}
        </Row>
        <h2 className="h4 mt-5 mb-3 bi-section-title">Featured modules</h2>
        <Row className="g-3">
          {[2, 6, 11, 14].map((id) => (
            <Col sm={6} lg={3} key={id}><ModuleCard module={MODULES.find((m) => m.id === id)} /></Col>
          ))}
        </Row>
      </Container>
    </>
  );
}
