import { Spinner } from 'react-bootstrap';

/** Reusable loading indicator with an accessible label. */
export default function LoadingSpinner({ label = 'Loading…' }) {
  return (
    <div className="d-flex align-items-center gap-2 py-3 bi-muted" role="status" aria-live="polite">
      <Spinner animation="border" size="sm" variant="info" />
      <span>{label}</span>
    </div>
  );
}
