import { useEffect, useState } from 'react';
import { useElementWidth } from '../hooks.js';
import { nf } from '../format.js';
import summary from '../data/summary.json';

const DOMAIN = [73.5, 76.5];

export default function TrendChart() {
  const [ref, measured] = useElementWidth();
  const [seen, setSeen] = useState(false);
  const width = Math.max(260, measured || 520);
  const narrow = width < 420;
  const height = narrow ? 220 : 250;
  const margin = { top: 38, right: narrow ? 18 : 28, bottom: 38, left: narrow ? 40 : 46 };
  const plotW = width - margin.left - margin.right;
  const plotH = height - margin.top - margin.bottom;

  useEffect(() => {
    const node = ref.current;
    if (!node) return undefined;
    if (typeof IntersectionObserver === 'undefined') {
      setSeen(true);
      return undefined;
    }
    const observer = new IntersectionObserver(
      entries => {
        if (entries.some(entry => entry.isIntersecting)) {
          setSeen(true);
          observer.disconnect();
        }
      },
      { threshold: 0.3 }
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, [ref]);

  const points = summary.ipmTrend;
  const x = index => margin.left + (plotW * index) / (points.length - 1);
  const y = value => margin.top + (1 - (value - DOMAIN[0]) / (DOMAIN[1] - DOMAIN[0])) * plotH;
  const ticks = [74, 75, 76];
  const coords = points.map((point, index) => [x(index), y(point.ipm)]);

  const linePath = coords.reduce((path, [cx, cy], index) => {
    if (index === 0) return `M ${cx} ${cy}`;
    const [px, py] = coords[index - 1];
    const mid = (px + cx) / 2;
    return `${path} C ${mid} ${py}, ${mid} ${cy}, ${cx} ${cy}`;
  }, '');
  const areaPath = `${linePath} L ${coords[coords.length - 1][0]} ${margin.top + plotH} L ${coords[0][0]} ${
    margin.top + plotH
  } Z`;
  const description = `Rata-rata IPM kabupaten dan kota Jawa Timur naik dari ${nf(points[0].ipm)} pada 2022, ${nf(
    points[1].ipm
  )} pada 2023, ${nf(points[2].ipm)} pada 2024, menjadi ${nf(points[3].ipm)} pada 2025.`;

  return (
    <div className="trend-shell" ref={ref}>
      <svg
        className={`trend-chart${seen ? ' is-in' : ''}`}
        width={width}
        height={height}
        viewBox={`0 0 ${width} ${height}`}
        role="img"
        aria-label={description}
      >
        <title>Rata-rata IPM 38 daerah Jawa Timur, 2022 sampai 2025</title>
        <defs>
          <linearGradient id="trend-area" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#9FB0FF" stopOpacity="0.42" />
            <stop offset="100%" stopColor="#9FB0FF" stopOpacity="0" />
          </linearGradient>
          <linearGradient id="trend-line" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="#7F93FF" />
            <stop offset="100%" stopColor="#BFE0FF" />
          </linearGradient>
        </defs>

        {ticks.map(tick => (
          <g key={tick}>
            <line
              x1={margin.left}
              x2={width - margin.right}
              y1={y(tick)}
              y2={y(tick)}
              stroke="rgba(190, 205, 255, 0.12)"
              strokeWidth="1"
              strokeDasharray="3 6"
            />
            <text x={margin.left - 10} y={y(tick) + 4} textAnchor="end" className="axis-tick">
              {nf(tick, 0)}
            </text>
          </g>
        ))}

        <line
          x1={margin.left}
          x2={width - margin.right}
          y1={margin.top + plotH}
          y2={margin.top + plotH}
          stroke="rgba(190, 205, 255, 0.32)"
          strokeWidth="1"
        />

        <path className="trend-area" d={areaPath} fill="url(#trend-area)" />
        <path
          className="trend-line"
          d={linePath}
          fill="none"
          stroke="url(#trend-line)"
          strokeWidth="3"
          strokeLinecap="round"
          pathLength="100"
        />

        {coords.map(([cx, cy], index) => {
          const isLast = index === points.length - 1;
          return (
            <g key={points[index].tahun} className={`trend-point${isLast ? ' is-last' : ''}`} style={{ '--i': index }}>
              {isLast && <circle className="trend-halo" cx={cx} cy={cy} r="12" fill="none" stroke="#BFE0FF" strokeWidth="1.5" />}
              <circle className="trend-dot" cx={cx} cy={cy} r={isLast ? 6.5 : 5} fill="#0B1358" stroke="#C6D2FF" strokeWidth="3" />
              <text
                x={cx}
                y={cy - (isLast ? 18 : 16)}
                textAnchor={index === 0 ? 'start' : isLast ? 'end' : 'middle'}
                className={`trend-value${isLast ? ' is-last' : ''}`}
              >
                {nf(points[index].ipm)}
              </text>
              <text x={cx} y={height - 12} textAnchor="middle" className="axis-tick trend-year">
                {points[index].tahun}
              </text>
            </g>
          );
        })}
      </svg>
    </div>
  );
}
