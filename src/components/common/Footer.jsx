import { Link } from 'react-router-dom';
import { Container } from 'react-bootstrap';

/** Site footer with team credit, data sources and the dummy-data notice. */
export default function Footer() {
  return (
    <footer className="mt-5 py-4 border-top border-info-subtle">
      <Container className="small bi-muted d-flex flex-column flex-md-row justify-content-between gap-2">
        <div>
          Benthic Intel: Marine Dynamics Hub. Web Engineering (SEE6503), Lahore Garrison University.
          <br />
          Sample and reference data are approximate. All user records are dummy or test data.
        </div>
        <div className="d-flex gap-3">
          <Link to="/about" className="text-info">Team and docs</Link>
          <a href="https://open-meteo.com" target="_blank" rel="noreferrer" className="text-info">Open-Meteo</a>
          <a href="https://obis.org" target="_blank" rel="noreferrer" className="text-info">OBIS</a>
        </div>
      </Container>
    </footer>
  );
}
