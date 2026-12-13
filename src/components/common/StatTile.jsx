/** Reusable KPI tile with an icon, value and optional hint. */
export default function StatTile({ icon, label, value, hint }) {
  return (
    <div className="glass lift p-3 h-100 bi-stat">
      <div className="d-flex align-items-center gap-2 bi-muted small">
        {icon && <i className={`bi ${icon}`} aria-hidden="true" />}
        <span>{label}</span>
      </div>
      <div className="bi-stat-value mt-1">{value}</div>
      {hint && <div className="small bi-muted">{hint}</div>}
    </div>
  );
}
