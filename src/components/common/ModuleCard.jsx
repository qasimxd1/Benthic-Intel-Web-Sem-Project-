import { Link } from 'react-router-dom';
import { Badge } from 'react-bootstrap';

/** Reusable card linking to one module (used by group pages and the home page). */
export default function ModuleCard({ module }) {
  return (
    <Link to={`/module/${module.id}`} className="text-decoration-none text-reset d-block h-100">
      <div className="glass lift p-3 h-100 glow-border">
        <div className="d-flex justify-content-between align-items-center mb-2">
          <span className="bi-module-number">{String(module.id).padStart(2, '0')}</span>
          <Badge bg="info" text="dark">{module.group}</Badge>
        </div>
        <div className="fs-4 mb-1" aria-hidden="true"><i className={`bi ${module.icon}`} /></div>
        <h3 className="h5 mb-1">{module.title}</h3>
        <p className="small bi-muted mb-0">{module.summary}</p>
      </div>
    </Link>
  );
}
