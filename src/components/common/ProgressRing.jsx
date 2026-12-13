import CountUp from './CountUp.jsx';

/** Reusable animated SVG progress ring. value is 0 to 100. */
export default function ProgressRing({ value, size = 180, stroke = 14, label, color = '#00E5FF' }) {
  const radius = (size - stroke) / 2;
  const circumference = 2 * Math.PI * radius;
  const clamped = Math.min(100, Math.max(0, value));
  const offset = circumference * (1 - clamped / 100);
  return (
    <div className="bi-ring" style={{ width: size, height: size }} role="img" aria-label={`${clamped} percent${label ? `, ${label}` : ''}`}>
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} aria-hidden="true">
        <circle className="track" cx={size / 2} cy={size / 2} r={radius} fill="none" strokeWidth={stroke} />
        <circle
          className="value"
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke={color}
          strokeWidth={stroke}
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          transform={`rotate(-90 ${size / 2} ${size / 2})`}
        />
      </svg>
      <div className="bi-ring-label" aria-hidden="true">
        <CountUp to={clamped} suffix="%" />
        {label && <small className="bi-muted fs-6 fw-normal">{label}</small>}
      </div>
    </div>
  );
}
