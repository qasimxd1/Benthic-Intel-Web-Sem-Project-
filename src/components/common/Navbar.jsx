import { Link, NavLink } from 'react-router-dom';
import { Navbar as BsNavbar, Nav, Container, Badge, Button } from 'react-bootstrap';
import { useOcean } from '../../context/OceanContext.jsx';

/** Site navigation: brand, group links, unit toggle and online/offline status. */
export default function Navbar() {
  const { online, units, setUnits } = useOcean();
  return (
    <BsNavbar expand="lg" variant="dark" sticky="top" className="glass-nav" aria-label="Main">
      <Container>
        <BsNavbar.Brand as={Link} to="/" className="fw-bold">
          <i className="bi bi-water bi-brand-mark me-1" aria-hidden="true" />Benthic Intel
        </BsNavbar.Brand>
        <BsNavbar.Toggle aria-controls="main-nav" />
        <BsNavbar.Collapse id="main-nav">
          <Nav className="me-auto">
            <Nav.Link as={NavLink} to="/explore">Explore</Nav.Link>
            <Nav.Link as={NavLink} to="/act">Act</Nav.Link>
            <Nav.Link as={NavLink} to="/engage">Engage</Nav.Link>
            <Nav.Link as={NavLink} to="/about">About</Nav.Link>
          </Nav>
          <div className="d-flex align-items-center gap-2">
            <Button
              size="sm"
              variant="outline-info"
              onClick={() => setUnits(units === 'metric' ? 'imperial' : 'metric')}
              aria-label={`Switch depth units, currently ${units}`}
            >
              {units === 'metric' ? 'm' : 'ft'}
            </Button>
            <Badge bg={online ? 'success' : 'warning'} text={online ? undefined : 'dark'} pill role="status">
              {online ? 'Online' : 'Offline'}
            </Badge>
          </div>
        </BsNavbar.Collapse>
      </Container>
    </BsNavbar>
  );
}
