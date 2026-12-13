import { Badge } from 'react-bootstrap';

/** Shared header for every module: number, group, title, summary and "how it works" list. */
export default function ModuleFrame({ id, title, group, icon, summary, howItWorks = [], children }) {
  return (
    <article id={`module-${id}`} className="container py-4 bi-fade-in" aria-labelledby={`module-${id}-title`}>
      <header className="bi-page-header">
        <div className="d-flex flex-wrap align-items-center gap-2 mb-2">
          <span className="bi-module-number">MODULE {String(id).padStart(2, '0')}</span>
          <Badge bg="info" text="dark">{group}</Badge>
        </div>
        <h1 id={`module-${id}-title`} className="display-6 bi-title fw-bold">
          {icon && <i className={`bi ${icon} me-2`} aria-hidden="true" />}
          {title}
        </h1>
        <p className="lead bi-muted mb-2">{summary}</p>
        {howItWorks.length > 0 && (
          <details className="small bi-muted">
            <summary className="text-info" style={{ cursor: 'pointer' }}>How it works</summary>
            <ul className="mt-2 mb-0">
              {howItWorks.map((step) => <li key={step}>{step}</li>)}
            </ul>
          </details>
        )}
      </header>
      <div className="mt-3">{children}</div>
    </article>
  );
}
