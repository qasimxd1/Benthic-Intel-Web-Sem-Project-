/** Reusable glass card with optional icon, title and action area. */
export default function SectionCard({ title, icon, actions, children, className = '', as: Tag = 'section' }) {
  return (
    <Tag className={`glass p-3 p-md-4 h-100 ${className}`}>
      {(title || actions) && (
        <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-3">
          {title && (
            <h3 className="h5 bi-section-title mb-0">
              {icon && <i className={`bi ${icon} me-2 text-info`} aria-hidden="true" />}
              {title}
            </h3>
          )}
          {actions}
        </div>
      )}
      {children}
    </Tag>
  );
}
