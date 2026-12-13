/** Reusable empty-list message. */
export default function EmptyState({ icon = 'bi-inbox', title, text }) {
  return (
    <div className="text-center py-4 bi-muted">
      <i className={`bi ${icon} fs-1 d-block mb-2`} aria-hidden="true" />
      <div className="fw-semibold">{title}</div>
      {text && <div className="small">{text}</div>}
    </div>
  );
}
