import { useEffect, useRef, useState } from 'react';

/**
 * Custom hook: animates a number from 0 to `target` using requestAnimationFrame.
 * Users who prefer reduced motion see the final value immediately.
 *
 * @param {number} target    final value
 * @param {number} duration  animation length in milliseconds
 * @returns {number} the current animated value
 */
export function useCountUp(target, duration = 900) {
  const [value, setValue] = useState(0);
  const frame = useRef(0);

  useEffect(() => {
    const reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduce || !Number.isFinite(target)) {
      setValue(Number.isFinite(target) ? target : 0);
      return undefined;
    }
    const start = performance.now();
    const tick = (now) => {
      const t = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - t, 3); // ease-out cubic
      setValue(target * eased);
      if (t < 1) frame.current = requestAnimationFrame(tick);
    };
    frame.current = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame.current);
  }, [target, duration]);

  return value;
}

export default useCountUp;
