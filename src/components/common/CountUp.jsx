import { useCountUp } from '../../hooks/useCountUp.js';
import { formatNumber } from '../../utils/formatters.js';

/** Reusable animated number readout. */
export default function CountUp({ to, decimals = 0, suffix = '', className = '' }) {
  const value = useCountUp(Number(to));
  return <span className={className}>{formatNumber(value, decimals)}{suffix}</span>;
}
