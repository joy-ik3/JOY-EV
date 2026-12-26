import regionsData from '../data/regions.json';
import { nf } from '../format.js';

const shortName = name => name.replace('Kabupaten ', 'Kab. ');
const lowest = [...regionsData].sort((a, b) => a.ipm2025 - b.ipm2025).slice(0, 10);

export default function IpmArcs() {
  return (
    <ol className="arc-grid">
      {lowest.map((region, index) => (
        <li
          key={region.nama}
          className={`arc-item arc-${region.prioritas.toLowerCase()}`}
          style={{ '--i': index }}
        >
          <div className="arc-wrap">
            <svg viewBox="0 0 84 84" role="img" aria-label={`${region.nama}: IPM ${nf(region.ipm2025)}`}>
              <circle className="arc-track" cx="42" cy="42" r="32" />
              <circle
                className="arc-fill"
                cx="42"
                cy="42"
                r="32"
                pathLength="100"
                style={{ '--target': 100 - region.ipm2025 }}
              />
            </svg>
            <span className="arc-value">{nf(region.ipm2025)}</span>
          </div>
          <span className="arc-name">{shortName(region.nama)}</span>
          <span className="arc-tag">{region.prioritas}</span>
        </li>
      ))}
    </ol>
  );
}
