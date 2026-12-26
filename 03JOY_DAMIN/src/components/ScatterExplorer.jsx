import { useMemo, useRef, useState } from 'react';
import { useRegions } from '../hooks/useRegions.js';
import { useElementWidth } from '../hooks.js';
import { count, nf, PRIORITY, PRIORITY_LIST, PRIORITY_ORDER } from '../format.js';
import summary from '../data/summary.json';
import PriorityShape from './PrioritySwatch.jsx';

const X_DOMAIN = [2, 22];
const Y_DOMAIN = [66, 87];

const SORT_PRESETS = [
  { value: 'prioritas:desc', key: 'prioritas', dir: 'desc', label: 'Prioritas: Tinggi ke Rendah' },
  { value: 'miskin2025:desc', key: 'miskin2025', dir: 'desc', label: 'Kemiskinan: tertinggi dulu' },
  { value: 'ipm2025:asc', key: 'ipm2025', dir: 'asc', label: 'IPM: terendah dulu' },
  { value: 'tpt2025:desc', key: 'tpt2025', dir: 'desc', label: 'TPT: tertinggi dulu' },
  { value: 'mahasiswa2024:desc', key: 'mahasiswa2024', dir: 'desc', label: 'Mahasiswa: terbanyak dulu' },
  { value: 'nama:asc', key: 'nama', dir: 'asc', label: 'Nama: A ke Z' }
];

const DEFAULT_DIR = { prioritas: 'desc', miskin2025: 'desc', ipm2025: 'asc', tpt2025: 'desc', mahasiswa2024: 'desc', nama: 'asc' };

function Chart({ regions, selected, hovered, onSelect, onHover, focusIndex, onFocusIndex }) {
  const [chartRef, measured] = useElementWidth();
  const pointRefs = useRef(new Map());
  const width = Math.max(240, measured || 720);
  const narrow = width < 560;
  const height = narrow ? 380 : 460;
  const margin = { top: 20, right: narrow ? 12 : 22, bottom: 58, left: narrow ? 52 : 58 };
  const plotW = width - margin.left - margin.right;
  const plotH = height - margin.top - margin.bottom;
  const yLabelX = narrow ? 11 : 14;
  const yTickX = margin.left - (narrow ? 8 : 10);

  const x = value => margin.left + ((value - X_DOMAIN[0]) / (X_DOMAIN[1] - X_DOMAIN[0])) * plotW;
  const y = value => margin.top + (1 - (value - Y_DOMAIN[0]) / (Y_DOMAIN[1] - Y_DOMAIN[0])) * plotH;
  const xTicks = narrow ? [5, 10, 15, 20] : [2.5, 5, 7.5, 10, 12.5, 15, 17.5, 20];
  const yTicks = narrow ? [67.5, 72.5, 77.5, 82.5] : [67.5, 70, 72.5, 75, 77.5, 80, 82.5, 85];

  const moveFocus = (event, index) => {
    const total = regions.length;
    let next = null;
    if (event.key === 'ArrowRight' || event.key === 'ArrowDown') next = (index + 1) % total;
    else if (event.key === 'ArrowLeft' || event.key === 'ArrowUp') next = (index - 1 + total) % total;
    else if (event.key === 'Home') next = 0;
    else if (event.key === 'End') next = total - 1;
    else if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      onSelect(regions[index]);
      return;
    }
    if (next !== null) {
      event.preventDefault();
      onFocusIndex(next);
      pointRefs.current.get(regions[next].nama)?.focus();
    }
  };

  const activeIndex = Math.min(focusIndex, Math.max(regions.length - 1, 0));

  return (
    <div className="chart-shell" ref={chartRef}>
      <svg
        className="scatter"
        width={width}
        height={height}
        viewBox={`0 0 ${width} ${height}`}
        role="group"
        aria-labelledby="scatter-title"
        aria-describedby="scatter-desc"
      >
        <title id="scatter-title">Sebaran daerah menurut kemiskinan dan IPM 2025</title>
        <desc id="scatter-desc">
          Grafik titik 38 kabupaten dan kota. Sumbu mendatar adalah persentase penduduk miskin 2025, sumbu tegak adalah
          IPM 2025. Bentuk dan warna menandai prioritas klaster. Untuk navigasi papan ketik, gunakan tampilan tabel atau
          tombol panah saat fokus berada di titik.
        </desc>

        {yTicks.map(tick => (
          <g key={`y-${tick}`}>
            <line
              x1={margin.left}
              x2={width - margin.right}
              y1={y(tick)}
              y2={y(tick)}
              stroke="rgba(190, 205, 255, 0.12)"
              strokeWidth="1"
            />
            <text x={yTickX} y={y(tick) + 4} textAnchor="end" className="axis-tick">
              {nf(tick, tick % 1 === 0 ? 0 : 1)}
            </text>
          </g>
        ))}

        {xTicks.map(tick => (
          <g key={`x-${tick}`}>
            <line
              x1={x(tick)}
              x2={x(tick)}
              y1={margin.top}
          y2={height - margin.bottom}
          stroke="rgba(190, 205, 255, 0.32)"
          strokeWidth="1"
        />
            <text x={x(tick)} y={height - margin.bottom + 24} textAnchor="middle" className="axis-tick">
              {nf(tick, tick % 1 === 0 ? 0 : 1)}
            </text>
          </g>
        ))}

        <line
          x1={margin.left}
          x2={width - margin.right}
          y1={height - margin.bottom}
          y2={height - margin.bottom}
          stroke="rgba(20, 18, 46, 0.35)"
          strokeWidth="1"
        />
        <line
          x1={margin.left}
          x2={margin.left}
          y1={margin.top}
          y2={height - margin.bottom}
          stroke="rgba(20, 18, 46, 0.35)"
          strokeWidth="1"
        />

        <text x={margin.left + plotW / 2} y={height - 12} textAnchor="middle" className="axis-label">
          {narrow ? 'Penduduk miskin 2025 (%)' : 'Persentase penduduk miskin 2025 (%)'}
        </text>
        <text
          x={yLabelX}
          y={margin.top + plotH / 2}
          textAnchor="middle"
          className="axis-label"
          transform={`rotate(-90 ${yLabelX} ${margin.top + plotH / 2})`}
        >
          IPM 2025
        </text>

        {regions.map((region, index) => {
          const isSelected = selected?.nama === region.nama;
          const isHovered = hovered?.nama === region.nama;
          const px = x(region.miskin2025);
          const py = y(region.ipm2025);
          const scale = isSelected || isHovered ? 1.16 : 1;
          const dimmed = selected && !isSelected && !isHovered;
          const meta = PRIORITY[region.prioritas];
          return (
            <g
              key={region.nama}
              className="point"
              transform={`translate(${px} ${py})`}
              opacity={dimmed ? 0.4 : 1}
              style={{ transition: 'opacity 160ms ease', '--pi': index }}
            >
              {isSelected && <circle className="point-glow" r="17" fill={meta.color} opacity="0.22" />}
              {isSelected && <circle className="point-ring" r="13" fill="none" stroke="#D7E0FF" strokeWidth="2" />}
              <g transform={`scale(${scale})`} style={{ transition: 'transform 140ms ease' }}>
                {region.prioritas === 'Rendah' && (
                  <circle className="point-mark" r="6.5" fill={meta.color} stroke="#F5F7FF" strokeWidth="1.5" />
                )}
                {region.prioritas === 'Sedang' && (
                  <rect
                    className="point-mark"
                    x="-6"
                    y="-6"
                    width="12"
                    height="12"
                    rx="2"
                    fill={meta.color}
                    stroke="#F5F7FF"
                    strokeWidth="1.5"
                  />
                )}
                {region.prioritas === 'Tinggi' && (
                  <path
                    className="point-mark"
                    d="M 0 -8.5 L 8.5 6.5 L -8.5 6.5 Z"
                    fill={meta.color}
                    stroke="#F5F7FF"
                    strokeWidth="1.5"
                  />
                )}
              </g>
              <circle
                ref={node => {
                  if (node) pointRefs.current.set(region.nama, node);
                  else pointRefs.current.delete(region.nama);
                }}
                r="15"
                fill="transparent"
                style={{ cursor: 'pointer' }}
                role="button"
                tabIndex={index === activeIndex ? 0 : -1}
                aria-pressed={isSelected}
                aria-label={`${region.nama}, prioritas ${region.prioritas}, penduduk miskin ${nf(region.miskin2025)} persen, IPM ${nf(region.ipm2025)}`}
                onFocus={() => {
                  onFocusIndex(index);
                  onHover(region);
                }}
                onBlur={() => onHover(prev => (prev?.nama === region.nama ? null : prev))}
                onMouseEnter={() => onHover(region)}
                onMouseLeave={() => onHover(prev => (prev?.nama === region.nama ? null : prev))}
                onClick={() => onSelect(region)}
                onKeyDown={event => moveFocus(event, index)}
              />
            </g>
          );
        })}
      </svg>
    </div>
  );
}

function RegionDetail({ region }) {
  const meta = PRIORITY[region.prioritas];
  const cluster = summary.byPriority[region.prioritas];
  const miskinDiff = region.miskin2025 - region.miskin2024;
  const ipmDiff = region.ipm2025 - region.ipm2024;
  const arahMiskin = miskinDiff < 0 ? 'turun' : miskinDiff > 0 ? 'naik' : 'tetap';
  const arahIpm = ipmDiff > 0 ? 'naik' : ipmDiff < 0 ? 'turun' : 'tetap';

  return (
    <aside className="region-detail" key={region.nama} aria-label="Detail daerah terpilih">
      <div className="region-detail-top">
        <span className={`chip chip-${meta.slug}`}>
          <PriorityShape prioritas={region.prioritas} size={11} />
          Prioritas {region.prioritas}
        </span>
        <span className="region-detail-kicker">Daerah terpilih</span>
      </div>
      <h3>{region.nama}</h3>
      <p className="region-detail-meta">
        {region.jenis} · Klaster {region.prioritas}
      </p>

      <dl className="metric-grid">
        <div>
          <dt>Penduduk miskin 2025</dt>
          <dd>{nf(region.miskin2025)}%</dd>
        </div>
        <div>
          <dt>IPM 2025</dt>
          <dd>{nf(region.ipm2025)}</dd>
        </div>
        <div>
          <dt>TPT 2025</dt>
          <dd>{nf(region.tpt2025)}%</dd>
        </div>
        <div>
          <dt>Mahasiswa 2024</dt>
          <dd>{count(region.mahasiswa2024)}</dd>
        </div>
      </dl>

      <div className="change-list">
        <div className="change-row">
          <span>Kemiskinan 2024 ke 2025</span>
          <strong>
            {nf(region.miskin2024)}% ke {nf(region.miskin2025)}%
            {arahMiskin !== 'tetap' && (
              <em>
                {' '}
                ({arahMiskin} {nf(Math.abs(miskinDiff))} poin)
              </em>
            )}
          </strong>
        </div>
        <div className="change-row">
          <span>IPM 2024 ke 2025</span>
          <strong>
            {nf(region.ipm2024)} ke {nf(region.ipm2025)}
            {arahIpm !== 'tetap' && (
              <em>
                {' '}
                ({arahIpm} {nf(Math.abs(ipmDiff))} poin)
              </em>
            )}
          </strong>
        </div>
      </div>

      <p className="region-detail-note">
        Anggota klaster {region.prioritas}: {cluster.jumlah} daerah. Rata-rata klaster {nf(cluster.means.miskin2025)}%
        penduduk miskin dengan IPM {nf(cluster.means.ipm2025)}.
      </p>
    </aside>
  );
}

function SortHeader({ id, label, sort, onToggle, className = '' }) {
  const active = sort.key === id;
  return (
    <th
      scope="col"
      aria-sort={active ? (sort.dir === 'asc' ? 'ascending' : 'descending') : 'none'}
      className={className}
    >
      <button type="button" className="sort-btn" onClick={() => onToggle(id)}>
        {label}
        <span className="sort-mark" aria-hidden="true">
          {active ? (sort.dir === 'asc' ? '▲' : '▼') : ''}
        </span>
      </button>
    </th>
  );
}

export default function ScatterExplorer() {
  const { status, data, reload } = useRegions();
  const [query, setQuery] = useState('');
  const [prioritas, setPrioritas] = useState('Semua');
  const [view, setView] = useState('sebaran');
  const [selectedNama, setSelectedNama] = useState('Kabupaten Sampang');
  const [hovered, setHovered] = useState(null);
  const [focusIndex, setFocusIndex] = useState(0);
  const [sort, setSort] = useState({ key: 'prioritas', dir: 'desc' });

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return data.filter(region => {
      const matchPriority = prioritas === 'Semua' || region.prioritas === prioritas;
      const matchQuery = q === '' || region.nama.toLowerCase().includes(q);
      return matchPriority && matchQuery;
    });
  }, [data, query, prioritas]);

  const sorted = useMemo(() => {
    const list = [...filtered];
    list.sort((a, b) => {
      if (sort.key === 'prioritas') {
        const cmp = (PRIORITY_ORDER[a.prioritas] - PRIORITY_ORDER[b.prioritas]) * (sort.dir === 'asc' ? 1 : -1);
        if (cmp !== 0) return cmp;
        return b.miskin2025 - a.miskin2025;
      }
      if (sort.key === 'nama') {
        const cmp = a.nama.localeCompare(b.nama, 'id');
        return sort.dir === 'asc' ? cmp : -cmp;
      }
      const diff = a[sort.key] - b[sort.key];
      if (diff !== 0) return sort.dir === 'asc' ? diff : -diff;
      return a.nama.localeCompare(b.nama, 'id');
    });
    return list;
  }, [filtered, sort]);

  const effectiveSelected = filtered.find(region => region.nama === selectedNama) || sorted[0] || null;
  const hoveredRegion = hovered && filtered.some(region => region.nama === hovered.nama) ? hovered : null;
  const statusRegion = hoveredRegion || effectiveSelected;

  const selectRegion = region => {
    setSelectedNama(region.nama);
    setHovered(null);
  };

  const toggleSort = key => {
    setSort(prev => {
      if (prev.key === key) return { key, dir: prev.dir === 'asc' ? 'desc' : 'asc' };
      return { key, dir: DEFAULT_DIR[key] };
    });
  };

  const selectSortPreset = value => {
    const preset = SORT_PRESETS.find(item => item.value === value);
    if (preset) setSort({ key: preset.key, dir: preset.dir });
  };

  const resetFilters = () => {
    setQuery('');
    setPrioritas('Semua');
    setHovered(null);
    setFocusIndex(0);
  };

  const activePreset = SORT_PRESETS.find(item => item.key === sort.key && item.dir === sort.dir);
  const counts = useMemo(() => {
    const map = { Semua: data.length };
    PRIORITY_LIST.forEach(p => {
      map[p] = data.filter(region => region.prioritas === p).length;
    });
    return map;
  }, [data]);

  const isDirty = query.trim() !== '' || prioritas !== 'Semua';

  return (
    <section className="section explorer" id="jelajah" aria-labelledby="jelajah-title">
      <div className="container">
        <div className="section-head section-head-center">
          <p className="eyebrow">Jelajah data</p>
          <h2 id="jelajah-title">Jelajahi 38 daerah.</h2>
          <p>Cari daerah, saring prioritas, lalu pilih titik atau baris untuk melihat profilnya.</p>
        </div>

        {status === 'loading' && (
          <div className="state-card" role="status" aria-live="polite">
            <div className="loader-bars" aria-hidden="true">
              <span />
              <span />
              <span />
              <span />
              <span />
              <span />
            </div>
            <p>Memuat data 38 daerah dari berkas lokal...</p>
          </div>
        )}

        {status === 'error' && (
          <div className="state-card state-error" role="alert">
            <h3>Data daerah gagal dimuat.</h3>
            <p>Berkas data tidak bisa diakses. Coba muat ulang; jika masih gagal, periksa koneksi lalu muat ulang halaman.</p>
            <button type="button" className="btn btn-primary btn-small" onClick={reload}>
              Coba lagi
            </button>
          </div>
        )}

        {status === 'ready' && (
          <>
            <div className="explorer-toolbar">
              <div className="field">
                <label htmlFor="cari-daerah">Cari kabupaten atau kota</label>
                <input
                  id="cari-daerah"
                  type="search"
                  value={query}
                  placeholder="Contoh: Sampang, Malang"
                  autoComplete="off"
                  onChange={event => {
                    setQuery(event.target.value);
                    setFocusIndex(0);
                    setHovered(null);
                  }}
                />
              </div>

              <div className="field field-filters">
                <span className="field-label" id="filter-label">
                  Saring prioritas
                </span>
                <div className="chip-row" role="group" aria-labelledby="filter-label">
                  <button
                    type="button"
                    className={`filter-chip${prioritas === 'Semua' ? ' is-active' : ''}`}
                    aria-pressed={prioritas === 'Semua'}
                    onClick={() => {
                      setPrioritas('Semua');
                      setFocusIndex(0);
                      setHovered(null);
                    }}
                  >
                    Semua <span>{counts.Semua}</span>
                  </button>
                  {PRIORITY_LIST.map(p => (
                    <button
                      key={p}
                      type="button"
                      className={`filter-chip${prioritas === p ? ' is-active' : ''}`}
                      aria-pressed={prioritas === p}
                      onClick={() => {
                        setPrioritas(p);
                        setFocusIndex(0);
                        setHovered(null);
                      }}
                    >
                      <PriorityShape prioritas={p} size={12} />
                      {p} <span>{counts[p]}</span>
                    </button>
                  ))}
                </div>
              </div>

              <div className="field field-view">
                <span className="field-label" id="view-label">
                  Tampilan
                </span>
                <div className="segmented" role="group" aria-labelledby="view-label">
                  <button
                    type="button"
                    aria-pressed={view === 'sebaran'}
                    className={view === 'sebaran' ? 'is-active' : ''}
                    onClick={() => setView('sebaran')}
                  >
                    Sebaran
                  </button>
                  <button
                    type="button"
                    aria-pressed={view === 'tabel'}
                    className={view === 'tabel' ? 'is-active' : ''}
                    onClick={() => setView('tabel')}
                  >
                    Tabel
                  </button>
                </div>
              </div>
            </div>

            {filtered.length === 0 ? (
              <div className="state-card state-empty">
                <h3>Tidak ada daerah yang cocok.</h3>
                <p>
                  Pencarian &quot;{query.trim() || '...'}&quot; dengan prioritas {prioritas === 'Semua' ? 'semua tingkat' : prioritas}{' '}
                  tidak menemukan baris. Hapus filter untuk kembali ke 38 daerah.
                </p>
                <button type="button" className="btn btn-primary btn-small" onClick={resetFilters}>
                  Hapus pencarian dan filter
                </button>
              </div>
            ) : (
              <>
                <p className="result-count" aria-live="polite">
                  Menampilkan {sorted.length} dari {data.length} daerah
                  {prioritas !== 'Semua' ? `, prioritas ${prioritas}` : ''}
                  {query.trim() ? `, kata kunci "${query.trim()}"` : ''}.
                </p>

                {view === 'sebaran' ? (
                  <div className="explorer-grid">
                    <div className="explorer-main">
                      <p key={statusRegion?.nama || 'empty'} className="chart-status" role="status" aria-live="polite">
                        {statusRegion ? (
                          <>
                            <strong>{statusRegion.nama}</strong>: {nf(statusRegion.miskin2025)}% penduduk miskin, IPM{' '}
                            {nf(statusRegion.ipm2025)}, prioritas {statusRegion.prioritas}.
                          </>
                        ) : (
                          'Arahkan kursor atau fokus ke titik, lalu tekan Enter untuk memilih.'
                        )}
                      </p>
                      <Chart
                        regions={filtered}
                        selected={effectiveSelected}
                        hovered={hoveredRegion}
                        onSelect={selectRegion}
                        onHover={setHovered}
                        focusIndex={focusIndex}
                        onFocusIndex={setFocusIndex}
                      />
                      <p className="chart-hint">
                        Tombol panah berpindah titik, Enter memilih. Nilai lengkap ada di tampilan tabel.
                      </p>
                    </div>
                    <RegionDetail region={effectiveSelected} />
                  </div>
                ) : (
                  <div className="table-view">
                    <div className="sort-mobile">
                      <label htmlFor="sort-mobile">Urutkan</label>
                      <select
                        id="sort-mobile"
                        value={activePreset ? activePreset.value : 'custom'}
                        onChange={event => selectSortPreset(event.target.value)}
                      >
                        {!activePreset && (
                          <option value="custom" disabled>
                            Urutan lain
                          </option>
                        )}
                        {SORT_PRESETS.map(preset => (
                          <option key={preset.value} value={preset.value}>
                            {preset.label}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div className="table-wrap">
                      <table className="data-table">
                        <caption className="sr-only">
                          Profil 38 kabupaten dan kota Jawa Timur beserta prioritas klaster. Pilih nama daerah untuk
                          melihat detail.
                        </caption>
                        <thead>
                          <tr>
                            <SortHeader id="nama" label="Daerah" sort={sort} onToggle={toggleSort} />
                            <th scope="col">Jenis</th>
                            <SortHeader id="prioritas" label="Prioritas" sort={sort} onToggle={toggleSort} />
                            <SortHeader id="miskin2025" label="Miskin 2025" sort={sort} onToggle={toggleSort} className="num" />
                            <SortHeader id="ipm2025" label="IPM 2025" sort={sort} onToggle={toggleSort} className="num" />
                            <SortHeader id="tpt2025" label="TPT 2025" sort={sort} onToggle={toggleSort} className="num" />
                            <SortHeader id="mahasiswa2024" label="Mahasiswa 2024" sort={sort} onToggle={toggleSort} className="num" />
                          </tr>
                        </thead>
                        <tbody>
                          {sorted.map((region, rowIndex) => {
                            const meta = PRIORITY[region.prioritas];
                            const isSelected = effectiveSelected?.nama === region.nama;
                            return (
                              <tr
                                key={region.nama}
                                className={isSelected ? 'is-selected' : ''}
                                style={{ '--ri': rowIndex }}
                                onClick={() => selectRegion(region)}
                              >
                                <td data-label="Daerah" className="cell-name">
                                  <button
                                    type="button"
                                    className="row-select"
                                    aria-pressed={isSelected}
                                    onClick={event => {
                                      event.stopPropagation();
                                      selectRegion(region);
                                    }}
                                  >
                                    {region.nama}
                                  </button>
                                </td>
                                <td data-label="Jenis">{region.jenis}</td>
                                <td data-label="Prioritas">
                                  <span className={`chip chip-${meta.slug}`}>
                                    <PriorityShape prioritas={region.prioritas} size={10} />
                                    {region.prioritas}
                                  </span>
                                </td>
                                <td data-label="Miskin 2025" className="num">
                                  {nf(region.miskin2025)}%
                                </td>
                                <td data-label="IPM 2025" className="num">
                                  {nf(region.ipm2025)}
                                </td>
                                <td data-label="TPT 2025" className="num">
                                  {nf(region.tpt2025)}%
                                </td>
                                <td data-label="Mahasiswa 2024" className="num">
                                  {count(region.mahasiswa2024)}
                                </td>
                              </tr>
                            );
                          })}
                        </tbody>
                      </table>
                    </div>
                    <RegionDetail region={effectiveSelected} />
                  </div>
                )}

                {isDirty && (
                  <div className="explorer-foot">
                    <button type="button" className="text-btn" onClick={resetFilters}>
                      Tampilkan semua 38 daerah
                    </button>
                  </div>
                )}
              </>
            )}
          </>
        )}
      </div>
    </section>
  );
}
