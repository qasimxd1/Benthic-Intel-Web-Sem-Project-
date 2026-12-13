import { useMemo } from 'react';
import { geoEquirectangular, geoPath, geoGraticule10 } from 'd3-geo';
import { feature } from 'topojson-client';
import land110 from 'world-atlas/land-110m.json';

const WIDTH = 960;
const HEIGHT = 480;
const landFeature = feature(land110, land110.objects.land);
const graticule = geoGraticule10();

/**
 * Reusable world map (equirectangular, d3-geo). markers: [{ id, lat, lon, r, color, label }].
 * Clicking a marker calls onSelect(id). Keyboard users can tab to each marker.
 */
export default function WorldMap({ markers = [], selectedId = null, onSelect, ariaLabel = 'World map' }) {
  const { pathD, graticuleD, projection } = useMemo(() => {
    const projection = geoEquirectangular().fitSize([WIDTH, HEIGHT], landFeature);
    const path = geoPath(projection);
    return { pathD: path(landFeature), graticuleD: path(graticule), projection };
  }, []);

  return (
    <div className="bi-map-wrap">
      <svg viewBox={`0 0 ${WIDTH} ${HEIGHT}`} role="img" aria-label={ariaLabel}>
        <path className="bi-map-graticule" d={graticuleD} />
        <path className="bi-map-land" d={pathD} />
        {markers.map((m) => {
          const point = projection([m.lon, m.lat]);
          if (!point) return null;
          const selected = selectedId === m.id;
          return (
            <g
              key={m.id}
              role={onSelect ? 'button' : undefined}
              tabIndex={onSelect ? 0 : undefined}
              aria-label={m.label}
              onClick={() => onSelect && onSelect(m.id)}
              onKeyDown={(e) => {
                if (onSelect && (e.key === 'Enter' || e.key === ' ')) {
                  e.preventDefault();
                  onSelect(m.id);
                }
              }}
              style={{ cursor: onSelect ? 'pointer' : 'default' }}
            >
              <circle cx={point[0]} cy={point[1]} r={m.r + 8} fill={m.color} opacity="0.18" className="bi-marker-pulse" />
              <circle cx={point[0]} cy={point[1]} r={selected ? m.r + 3 : m.r} fill={m.color} stroke={selected ? '#fff' : 'none'} strokeWidth="2" className="bi-map-marker" />
              <title>{m.label}</title>
            </g>
          );
        })}
      </svg>
    </div>
  );
}
