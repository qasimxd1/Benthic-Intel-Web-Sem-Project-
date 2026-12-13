import { Alert, Button } from 'react-bootstrap';

/** Reusable error message with an optional retry button. */
export default function ErrorMessage({ message, onRetry }) {
  return (
    <Alert variant="danger" role="alert" className="d-flex flex-wrap justify-content-between align-items-center gap-2">
      <span>{message}</span>
      {onRetry && <Button size="sm" variant="outline-light" onClick={onRetry}>Try again</Button>}
    </Alert>
  );
}
