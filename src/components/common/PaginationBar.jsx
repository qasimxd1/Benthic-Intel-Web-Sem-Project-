import { Button } from 'react-bootstrap';

/** Reusable previous / next pager. */
export default function PaginationBar({ page, pageCount, onChange }) {
  if (pageCount <= 1) return null;
  return (
    <nav className="d-flex align-items-center justify-content-center gap-3 mt-3" aria-label="Pagination">
      <Button size="sm" variant="outline-info" disabled={page <= 1} onClick={() => onChange(page - 1)}>Previous</Button>
      <span className="small bi-muted">Page {page} of {pageCount}</span>
      <Button size="sm" variant="outline-info" disabled={page >= pageCount} onClick={() => onChange(page + 1)}>Next</Button>
    </nav>
  );
}
