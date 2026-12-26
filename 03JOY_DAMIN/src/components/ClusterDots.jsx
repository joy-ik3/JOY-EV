import summary from '../data/summary.json';
import { PRIORITY, PRIORITY_LIST } from '../format.js';

export default function ClusterDots() {
  return (
    <div className="dot-groups">
      {PRIORITY_LIST.map((prioritas, groupIndex) => {
        const meta = PRIORITY[prioritas];
        const group = summary.byPriority[prioritas];
        return (
          <div key={prioritas} className={`dot-group dot-${meta.slug}`} style={{ '--gi': groupIndex }}>
            <div className="dot-grid" aria-hidden="true">
              {Array.from({ length: group.jumlah }).map((_, index) => (
                <span key={index} style={{ '--i': index }} />
              ))}
            </div>
            <p className="dot-meta">
              <span>{prioritas}</span>
              <strong>{group.jumlah}</strong>
            </p>
          </div>
        );
      })}
    </div>
  );
}
