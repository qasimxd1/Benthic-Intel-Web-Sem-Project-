import { Link } from 'react-router-dom';
import { Container, Button } from 'react-bootstrap';

/** "Page not found" page, shown for unknown routes and unknown module numbers. */
export default function NotFoundPage() {
  return (
    <Container className="py-5 text-center">
      <i className="bi bi-compass fs-1 text-info" aria-hidden="true" />
      <h1 className="display-5 mt-3">Page not found</h1>
      <p className="bi-muted">This page is outside the charted waters. Check the address or return to the dashboard.</p>
      <Button as={Link} to="/" variant="ocean">Back to home</Button>
    </Container>
  );
}
