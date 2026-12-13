/** Decorative rising bubbles and plankton (CSS-only, hidden from screen readers). */
const BUBBLES = Array.from({ length: 14 }, (_, i) => ({
  left: `${(i * 37) % 100}%`,
  size: 6 + ((i * 13) % 26),
  dur: `${8 + ((i * 7) % 9)}s`,
  delay: `${-(i * 1.7)}s`,
}));
const PLANKTON = Array.from({ length: 18 }, (_, i) => ({
  left: `${(i * 53) % 100}%`,
  top: `${(i * 29) % 100}%`,
  dur: `${6 + ((i * 5) % 7)}s`,
  delay: `${-(i * 0.9)}s`,
}));

export default function BubbleField() {
  return (
    <div className="bi-bubbles" aria-hidden="true">
      <div className="bi-caustics" />
      {BUBBLES.map((b, i) => (
        <span key={`b${i}`} className="bi-bubble" style={{ left: b.left, width: b.size, height: b.size, '--dur': b.dur, '--delay': b.delay }} />
      ))}
      {PLANKTON.map((p, i) => (
        <span key={`p${i}`} className="bi-plankton" style={{ left: p.left, top: p.top, '--dur': p.dur, '--delay': p.delay }} />
      ))}
    </div>
  );
}
