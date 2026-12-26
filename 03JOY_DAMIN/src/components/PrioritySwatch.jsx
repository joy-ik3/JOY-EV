import { PRIORITY } from '../format.js';

export default function PrioritySwatch({ prioritas, size = 12 }) {
  const meta = PRIORITY[prioritas];
  return (
    <svg width={size} height={size} viewBox="-9 -9 18 18" aria-hidden="true" focusable="false">
      {prioritas === 'Rendah' && <circle r="6.5" fill={meta.color} />}
      {prioritas === 'Sedang' && <rect x="-6" y="-6" width="12" height="12" rx="2" fill={meta.color} />}
      {prioritas === 'Tinggi' && <path d="M 0 -8 L 8 6 L -8 6 Z" fill={meta.color} />}
    </svg>
  );
}
