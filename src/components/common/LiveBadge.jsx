import { Badge } from 'react-bootstrap';

/** Shows whether a figure came from a live API, bundled sample data, or is still loading. */
export default function LiveBadge({ status }) {
  if (status === 'live') return <Badge bg="success" pill><i className="bi bi-broadcast me-1" aria-hidden="true" />Live data</Badge>;
  if (status === 'loading') return <Badge bg="secondary" pill>Loading…</Badge>;
  if (status === 'error') return <Badge bg="danger" pill>Live unavailable</Badge>;
  return <Badge bg="warning" text="dark" pill>Sample data</Badge>;
}
