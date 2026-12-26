import { useEffect, useRef, useState } from 'react';
import GradientASCII from './components/GradientASCII.jsx';
import ScatterExplorer from './components/ScatterExplorer.jsx';
import TrendChart from './components/TrendChart.jsx';
import ScreenshotGallery from './components/ScreenshotGallery.jsx';
import PrioritySwatch from './components/PrioritySwatch.jsx';
import Reveal from './components/Reveal.jsx';
import AnimatedNumber from './components/AnimatedNumber.jsx';
import ClusterDots from './components/ClusterDots.jsx';
import IpmArcs from './components/IpmArcs.jsx';
import summary from './data/summary.json';
import regionsData from './data/regions.json';
import { usePrefersReducedMotion } from './hooks.js';
import { count, nf, PRIORITY, PRIORITY_LIST } from './format.js';

const FILE_BASE = './files/';

const BG_COLORS = ['#1b2ad8', '#0a1260', '#4e67ff', '#9fd4ff'];

const NAV = [
  { id: 'ringkasan', label: 'Ringkasan' },
  { id: 'jelajah', label: 'Jelajah data' },
  { id: 'metode', label: 'Metode' },
  { id: 'hasil', label: 'Hasil' },
  { id: 'kebijakan', label: 'Kebijakan' },
  { id: 'laporan', label: 'Laporan' }
];

const POLICIES = [
  {
    tone: 'tinggi',
    tag: 'Prioritas tinggi',
    title: 'Fokuskan kuota utama',
    body:
      'Sepuluh kabupaten di klaster Tinggi menjadi sasaran pertama penerima beasiswa. Alokasikan kuota terbesar dan verifikasi data calon penerima di tiap daerah.',
    meta: '10 daerah · rata-rata kemiskinan 14,90%'
  },
  {
    tone: 'sedang',
    tag: 'Prioritas sedang',
    title: 'Perluas secara bertahap',
    body:
      'Klaster Sedang menerima kuota tahap berikutnya. Daerah dengan kemiskinan mendekati batas atas diprioritaskan lebih dulu sebelum daerah lain.',
    meta: '17 daerah · rata-rata kemiskinan 9,01%'
  },
  {
    tone: 'rendah',
    tag: 'Prioritas rendah',
    title: 'Pertahankan capaian',
    body:
      'Sembilan kota serta Gresik dan Sidoarjo dijaga agar tetap stabil. Fokuskan pada pemeliharaan akses pendidikan, bukan penambahan kuota utama.',
    meta: '11 daerah · rata-rata kemiskinan 5,28%'
  },
  {
    tone: 'evaluasi',
    tag: 'Evaluasi',
    title: 'Tinjau ulang tiap tahun',
    body:
      'Perbarui kemiskinan, IPM, dan TPT memakai data BPS terbaru. Klaster dan urutan prioritas dapat berubah mengikuti kondisi daerah.',
    meta: 'Tahunan · data BPS'
  }
];

const STEPS = [
  {
    title: 'Sumber data',
    body:
      'Empat tabel BPS: kemiskinan (4.6.2), IPM (4.6.5), TPT dan TPAK (3.2.16), mahasiswa (4.1.10). 38 daerah, 19 kolom.'
  },
  {
    title: 'Pemeriksaan kualitas',
    body:
      '0 duplikat, 0 sel kosong, 0 nilai negatif. Total penduduk miskin dan mahasiswa cocok dengan PDF; selisihnya hanya pembulatan.'
  },
  { title: 'Standardisasi', body: 'StandardScaler menyamakan skala tiga fitur.' },
  {
    title: 'K-Means dengan k = 3',
    body: 'n_init = 10, random_state = 42. Silhouette 0,383, tertinggi tipis di atas k = 2 (0,380).'
  },
  { title: 'Pelabelan prioritas', body: 'Klaster diurutkan dari rata-rata kemiskinan: 10 Tinggi, 17 Sedang, 11 Rendah.' }
];

const FILES = [
  {
    name: 'hasil_cluster_beasiswa_jatim_2025.csv',
    desc: 'Hasil akhir: 38 daerah, fitur klaster, klaster, prioritas',
    size: '2,2 KB',
    format: 'CSV'
  },
  {
    name: 'beasiswa_jatim_2025.csv',
    desc: 'Data mentah 19 kolom dari tabel BPS',
    size: '4,8 KB',
    format: 'CSV'
  },
  {
    name: 'JOY_Beasiswa_Jatim.ipynb',
    desc: 'Notebook Google Colab: pembersihan, EDA, K-Means',
    size: '18,6 KB',
    format: 'IPYNB'
  },
  {
    name: 'BPS3500-provinsi_jawa_timur_dalam_angka_2026.pdf',
    desc: 'Sumber asli: Provinsi Jawa Timur Dalam Angka 2026',
    size: '14,6 MB',
    format: 'PDF'
  }
];

const shortName = name => name.replace('Kabupaten ', 'Kab. ');
const meanOf = (list, key) => list.reduce((sum, region) => sum + region[key], 0) / list.length;
const rangeOf = (list, key) => [Math.min(...list.map(region => region[key])), Math.max(...list.map(region => region[key]))];

const CLUSTERS = Object.fromEntries(
  PRIORITY_LIST.map(p => [p, regionsData.filter(region => region.prioritas === p).sort((a, b) => b.miskin2025 - a.miskin2025)])
);

const kabupaten = regionsData.filter(region => region.jenis === 'Kabupaten');
const kota = regionsData.filter(region => region.jenis === 'Kota');

const miskinDelta = regionsData
  .map(region => ({ nama: region.nama, delta: region.miskin2025 - region.miskin2024 }))
  .sort((a, b) => a.delta - b.delta);
const ipmDelta = regionsData
  .map(region => ({ nama: region.nama, delta: region.ipm2025 - region.ipm2024 }))
  .sort((a, b) => b.delta - a.delta);

const tptSorted = [...regionsData].sort((a, b) => a.tpt2025 - b.tpt2025);
const tptMin = tptSorted[0];
const tptMax = tptSorted[tptSorted.length - 1];

const INDICATORS = [
  {
    no: '01',
    name: 'Persentase penduduk miskin',
    meta: 'Maret 2025',
    value: summary.means.miskin2025,
    digits: 2,
    suffix: '%',
    lowVal: summary.range.miskinMin.nilai,
    highVal: summary.range.miskinMax.nilai,
    scale: summary.range.miskinMax.nilai,
    low: `${nf(summary.range.miskinMin.nilai)}% · ${summary.range.miskinMin.nama}`,
    high: `${nf(summary.range.miskinMax.nilai)}% · ${summary.range.miskinMax.nama}`,
    desc: 'Makin tinggi, makin besar kebutuhan bantuan.'
  },
  {
    no: '02',
    name: 'Indeks Pembangunan Manusia',
    meta: '2025',
    value: summary.means.ipm2025,
    digits: 2,
    suffix: '',
    lowVal: summary.range.ipmMin.nilai,
    highVal: summary.range.ipmMax.nilai,
    scale: 100,
    low: `${nf(summary.range.ipmMin.nilai)} · ${summary.range.ipmMin.nama}`,
    high: `${nf(summary.range.ipmMax.nilai)} · ${summary.range.ipmMax.nama}`,
    desc: 'Makin rendah, makin rendah pembangunan manusia.'
  },
  {
    no: '03',
    name: 'Tingkat Pengangguran Terbuka',
    meta: '2025',
    value: summary.means.tpt2025,
    digits: 2,
    suffix: '%',
    lowVal: tptMin.tpt2025,
    highVal: tptMax.tpt2025,
    scale: tptMax.tpt2025,
    low: `${nf(tptMin.tpt2025)}% · ${tptMin.nama}`,
    high: `${nf(tptMax.tpt2025)}% · ${tptMax.nama}`,
    desc: 'Rata-rata lebih tinggi di klaster Rendah (4,71%) daripada Tinggi (2,63%).'
  }
];

const CLUSTER_NOTES = {
  Tinggi: 'Kemiskinan tertinggi, IPM terendah. Semua anggota kabupaten.',
  Sedang: 'Kelompok tengah. Rentang kemiskinan 5,96% sampai 12,03%.',
  Rendah: '9 dari 11 anggota adalah kota. Dua kabupaten: Gresik dan Sidoarjo.'
};

function Header({ active, menuOpen, setMenuOpen }) {
  const navRef = useRef(null);

  useEffect(() => {
    if (!menuOpen) return undefined;
    const onKeyDown = event => {
      if (event.key === 'Escape') setMenuOpen(false);
    };
    const onPointerDown = event => {
      if (navRef.current && !navRef.current.contains(event.target)) setMenuOpen(false);
    };
    document.addEventListener('keydown', onKeyDown);
    document.addEventListener('pointerdown', onPointerDown);
    return () => {
      document.removeEventListener('keydown', onKeyDown);
      document.removeEventListener('pointerdown', onPointerDown);
    };
  }, [menuOpen, setMenuOpen]);

  return (
    <header className="hero-nav" ref={navRef}>
      <div className="container hero-nav-inner">
        <a href="#top" className="wordmark" aria-label="JOY EVANNY, kembali ke awal halaman">
          JOY EVANNY<span aria-hidden="true">.</span>
        </a>

        <nav className="desktop-nav" aria-label="Navigasi utama">
          <ul>
            {NAV.map(item => (
              <li key={item.id}>
                <a href={`#${item.id}`} aria-current={active === item.id ? 'location' : undefined}>
                  {item.label}
                </a>
              </li>
            ))}
          </ul>
        </nav>

        <div className="header-right">
          <a className="header-cta" href={`${FILE_BASE}hasil_cluster_beasiswa_jatim_2025.csv`} download>
            Unduh CSV <span aria-hidden="true">↓</span>
          </a>
          <button
            type="button"
            className="menu-toggle"
            aria-expanded={menuOpen}
            aria-controls="mobile-menu"
            onClick={() => setMenuOpen(open => !open)}
          >
            <span className="menu-bars" aria-hidden="true">
              <span />
              <span />
            </span>
            {menuOpen ? 'Tutup' : 'Menu'}
          </button>
        </div>
      </div>

      {menuOpen && (
        <nav className="mobile-menu" id="mobile-menu" aria-label="Navigasi seluler">
          <ul className="container">
            {NAV.map(item => (
              <li key={item.id}>
                <a
                  href={`#${item.id}`}
                  aria-current={active === item.id ? 'location' : undefined}
                  onClick={() => setMenuOpen(false)}
                >
                  {item.label}
                </a>
              </li>
            ))}
          </ul>
        </nav>
      )}
    </header>
  );
}

function HeroCard({ prioritas, index }) {
  const group = summary.byPriority[prioritas];
  const meta = PRIORITY[prioritas];
  const top = CLUSTERS[prioritas].slice(0, 3);
  const isMain = prioritas === 'Tinggi';

  return (
    <article
      className={`hero-card hero-card-${meta.slug}${isMain ? ' hero-card-main' : ''}`}
      style={{ '--card-i': index }}
    >
      <div className="hero-card-head">
        <span className="hero-card-badge">
          <PrioritySwatch prioritas={prioritas} size={13} />
        </span>
        <div className="hero-card-name">
          <span>Prioritas</span>
          <h2>{prioritas}</h2>
        </div>
        <span className="hero-card-count">{group.jumlah} daerah</span>
      </div>

      <div className="hero-rank-block">
        <p className="hero-rank-head">Kemiskinan tertinggi</p>
        <ol className="hero-bars">
          {top.map((region, rank) => (
            <li key={region.nama} className="hero-bar">
              <span className="hero-bar-plot">
                <span className="hero-bar-val">{nf(region.miskin2025)}%</span>
                <span className="hero-bar-track" aria-hidden="true">
                  <span
                    className={`hero-bar-fill bar-${meta.slug}`}
                    style={{ '--h': `${(region.miskin2025 / top[0].miskin2025) * 100}%`, '--bi': rank }}
                  />
                </span>
              </span>
              <span className="hero-bar-name">{shortName(region.nama)}</span>
            </li>
          ))}
        </ol>
      </div>

      <dl className="hero-card-metrics">
        <div>
          <dt>Miskin 2025</dt>
          <dd>
            <AnimatedNumber value={group.means.miskin2025} digits={2} suffix="%" />
          </dd>
        </div>
        <div>
          <dt>IPM 2025</dt>
          <dd>
            <AnimatedNumber value={group.means.ipm2025} digits={2} />
          </dd>
        </div>
        <div>
          <dt>TPT 2025</dt>
          <dd>
            <AnimatedNumber value={group.means.tpt2025} digits={2} suffix="%" />
          </dd>
        </div>
      </dl>
    </article>
  );
}

function Hero({ active, menuOpen, setMenuOpen }) {
  return (
    <section className="hero" id="top" aria-labelledby="hero-title">
      <Header active={active} menuOpen={menuOpen} setMenuOpen={setMenuOpen} />

      <div className="container hero-inner">
        <p className="hero-kicker">
          <span className="live-dot" aria-hidden="true" />
          K-Means · 38 kabupaten dan kota · BPS 2026
        </p>
        <h1 id="hero-title">Daerah mana yang paling perlu diprioritaskan untuk beasiswa?</h1>
        <p className="hero-lead">38 daerah di Jawa Timur dikelompokkan dengan K-Means memakai kemiskinan, IPM, dan TPT.</p>
        <div className="hero-actions">
          <a className="hero-link" href="#hasil">
            Lihat hasil <span aria-hidden="true">→</span>
          </a>
          <a className="hero-link is-quiet" href="#jelajah">
            Jelajah 38 daerah
          </a>
        </div>
      </div>

      <div className="container hero-cards">
        <HeroCard prioritas="Tinggi" index={0} />
        <HeroCard prioritas="Sedang" index={1} />
        <HeroCard prioritas="Rendah" index={2} />
      </div>
    </section>
  );
}

function Summary() {
  return (
    <section className="section summary" id="ringkasan" aria-labelledby="ringkasan-title">
      <div className="container">
        <Reveal className="section-head">
          <p className="eyebrow">Ringkasan</p>
          <h2 id="ringkasan-title">
            Data penerima beasiswa tidak tersedia di BPS. Prioritas daerah diukur lewat tiga indikator pengganti.
          </h2>
        </Reveal>

        <div className="feature-grid">
          {INDICATORS.map((item, index) => (
            <Reveal key={item.no} className="feature-card" delay={index * 70}>
              <div className="feature-top">
                <span className="feature-no" aria-hidden="true">
                  {item.no}
                </span>
                <span className="feature-tag">{item.meta}</span>
              </div>
              <p className="feature-value">
                <AnimatedNumber value={item.value} digits={item.digits} suffix={item.suffix} />
              </p>
              <p className="feature-value-label">rata-rata 38 daerah</p>
              <div className="feature-range">
                <div className="feature-track" aria-hidden="true">
                  <span
                    className="feature-range-fill"
                    style={{
                      left: `${(item.lowVal / item.scale) * 100}%`,
                      width: `${((item.highVal - item.lowVal) / item.scale) * 100}%`
                    }}
                  />
                </div>
                <div className="feature-range-labels">
                  <span>{item.low}</span>
                  <span>{item.high}</span>
                </div>
              </div>
              <h3>{item.name}</h3>
              <p className="feature-desc">{item.desc}</p>
            </Reveal>
          ))}
        </div>

        <div className="stats-strip">
          <Reveal className="stat-card">
            <p className="stat-label">Cakupan</p>
            <p className="stat-value">
              <AnimatedNumber value={38} digits={0} /> daerah
            </p>
            <p className="stat-note">29 kabupaten dan 9 kota</p>
          </Reveal>
          <Reveal className="stat-card" delay={60}>
            <p className="stat-label">Kolom data</p>
            <p className="stat-value">
              <AnimatedNumber value={19} digits={0} /> kolom
            </p>
            <p className="stat-note">0 sel kosong, 0 duplikat, 0 negatif</p>
          </Reveal>
          <Reveal className="stat-card" delay={120}>
            <p className="stat-label">Fitur klaster</p>
            <p className="stat-value">
              <AnimatedNumber value={3} digits={0} /> indikator
            </p>
            <p className="stat-note">Kemiskinan, IPM, dan TPT 2025</p>
          </Reveal>
          <Reveal className="stat-card" delay={180}>
            <p className="stat-label">Ikut diperiksa</p>
            <p className="stat-value">
              <AnimatedNumber value={74.34} digits={2} suffix="%" />
            </p>
            <p className="stat-note">TPAK 2025 · 947.251 mahasiswa 2024</p>
          </Reveal>
        </div>

        <p className="summary-note">
          Sumber: BPS, Provinsi Jawa Timur Dalam Angka 2026.{' '}
          <a
            className="text-link"
            href={`${FILE_BASE}BPS3500-provinsi_jawa_timur_dalam_angka_2026.pdf`}
            target="_blank"
            rel="noreferrer"
          >
            Buka PDF (14,6 MB)
            <span className="sr-only">, membuka tab baru</span>
            <span aria-hidden="true"> ↗</span>
          </a>
        </p>
      </div>
    </section>
  );
}

function Method() {
  return (
    <section className="section method" id="metode" aria-labelledby="metode-title">
      <div className="container">
        <Reveal className="section-head">
          <p className="eyebrow">Metode</p>
          <h2 id="metode-title">Dari 19 kolom menjadi tiga tingkat prioritas.</h2>
          <p>Fitur klaster: kemiskinan, IPM, dan TPT 2025. Mahasiswa bukan fitur klaster.</p>
        </Reveal>

        <ol className="method-steps">
          {STEPS.map((step, index) => (
            <Reveal as="li" key={step.title} className="method-step" delay={index * 60}>
              <span className="method-step-no" aria-hidden="true">
                {String(index + 1).padStart(2, '0')}
              </span>
              <h3>{step.title}</h3>
              <p>{step.body}</p>
            </Reveal>
          ))}
        </ol>

        <div className="method-panels">
          <Reveal className="method-panel method-panel-sil">
            <div className="panel-head">
              <h3>Silhouette score per jumlah klaster</h3>
              <span className="panel-chip">k = 3 dipakai</span>
            </div>
            <p className="panel-note">Tertinggi tipis di atas k = 2 (0,380).</p>
            <ul className="silhouette-list">
              {summary.silhouette.map(item => (
                <li key={item.k} className={item.k === 3 ? 'is-chosen' : ''}>
                  <span className="sil-label">k = {item.k}</span>
                  <span className="sil-track" aria-hidden="true">
                    <span className="sil-fill" style={{ width: `${(item.score / 0.4) * 100}%` }} />
                  </span>
                  <strong>{nf(item.score, 3)}</strong>
                </li>
              ))}
            </ul>

            <div className="feature-note">
              <h4>Fitur klaster</h4>
              <ul className="tag-list">
                <li>persen_miskin_2025</li>
                <li>ipm_2025</li>
                <li>tpt_2025</li>
              </ul>
              <p>StandardScaler · K-Means k = 3 · n_init = 10 · random_state = 42</p>
            </div>
          </Reveal>

          <Reveal className="method-panel" delay={70}>
            <h3>Outlier tidak dibuang</h3>
            <p>
              IQR menemukan Sampang (kemiskinan) serta Jember, Kota Malang, dan Kota Surabaya (mahasiswa). Semuanya
              kondisi nyata.
            </p>
          </Reveal>

          <Reveal className="method-panel" delay={140}>
            <h3>Korelasi</h3>
            <p>Miskin–IPM −0,82 · IPM–TPT +0,58 · TPT–TPAK −0,69. Korelasi bukan sebab-akibat.</p>
          </Reveal>
        </div>
      </div>
    </section>
  );
}

function ClusterCard({ prioritas, no }) {
  const group = summary.byPriority[prioritas];
  const meta = PRIORITY[prioritas];
  const members = CLUSTERS[prioritas];
  const [miskinMin, miskinMax] = rangeOf(members, 'miskin2025');
  const [ipmMin, ipmMax] = rangeOf(members, 'ipm2025');
  const [tptMin, tptMax] = rangeOf(members, 'tpt2025');
  const tpt2024 = meanOf(members, 'tpt2024');
  const tpak2024 = meanOf(members, 'tpak2024');
  const totalMiskinRibu = members.reduce((sum, region) => sum + region.miskinRibu2025, 0);
  const miskinChange = group.means.miskin2025 - group.means.miskin2024;
  const ipmChange = group.means.ipm2025 - group.means.ipm2024;
  const tptChange = group.means.tpt2025 - tpt2024;
  const tpakChange = group.means.tpak2025 - tpak2024;
  const signed = value => `${value > 0 ? '+' : value < 0 ? '-' : ''}${nf(Math.abs(value))}`;
  const arah = value => (value < 0 ? 'turun' : value > 0 ? 'naik' : 'tetap');

  return (
    <article className={`cluster-card priority-${meta.slug}`} aria-labelledby={`klaster-${meta.slug}`}>
      <div className="cluster-main">
        <div className="cluster-title">
          <span className="cluster-no" aria-hidden="true">
            {no}
          </span>
          <span className="cluster-swatch">
            <PrioritySwatch prioritas={prioritas} size={16} />
          </span>
          <h3 id={`klaster-${meta.slug}`}>Prioritas {prioritas}</h3>
          <span className="cluster-count">{group.jumlah} daerah</span>
        </div>
        <p className="cluster-lead">{CLUSTER_NOTES[prioritas]}</p>

        <dl className="cluster-stats">
          <div>
            <dt>Rata-rata miskin 2025</dt>
            <dd>{nf(group.means.miskin2025)}%</dd>
            <span>
              2024: {nf(group.means.miskin2024)}% ({arah(miskinChange)} {nf(Math.abs(miskinChange))} poin)
            </span>
          </div>
          <div>
            <dt>Rata-rata IPM 2025</dt>
            <dd>{nf(group.means.ipm2025)}</dd>
            <span>
              2024: {nf(group.means.ipm2024)} ({signed(ipmChange)} poin)
            </span>
          </div>
          <div>
            <dt>Rata-rata TPT 2025</dt>
            <dd>{nf(group.means.tpt2025)}%</dd>
            <span>
              2024: {nf(tpt2024)}% ({arah(tptChange)} {nf(Math.abs(tptChange))} poin)
            </span>
          </div>
          <div>
            <dt>Rata-rata TPAK 2025</dt>
            <dd>{nf(group.means.tpak2025)}%</dd>
            <span>
              2024: {nf(tpak2024)}% ({signed(tpakChange)} poin)
            </span>
          </div>
          <div>
            <dt>Rata-rata mahasiswa 2024</dt>
            <dd>{count(group.means.mahasiswa2024)}</dd>
            <span>bukan fitur klaster</span>
          </div>
          <div>
            <dt>Penduduk miskin 2025</dt>
            <dd>{count(Math.round(totalMiskinRibu))} ribu</dd>
            <span>jumlah anggota klaster</span>
          </div>
        </dl>

        <p className="cluster-range">
          Rentang: kemiskinan {nf(miskinMin)}% sampai {nf(miskinMax)}% · IPM {nf(ipmMin)} sampai {nf(ipmMax)} · TPT{' '}
          {nf(tptMin)}% sampai {nf(tptMax)}%.
        </p>
      </div>

      <div className="cluster-members">
        <h4>
          Anggota klaster
          <span>{group.jumlah} daerah, urut kemiskinan 2025</span>
        </h4>
        <ul className="member-list">
          {members.map(region => (
            <li key={region.nama} className="member-row">
              <span className="member-name">{shortName(region.nama)}</span>
              <span className="member-val">{nf(region.miskin2025)}%</span>
              <span className="member-ipm">IPM {nf(region.ipm2025)}</span>
            </li>
          ))}
        </ul>
      </div>
    </article>
  );
}

function Results() {
  const kabMeanMiskin = meanOf(kabupaten, 'miskin2025');
  const kotMeanMiskin = meanOf(kota, 'miskin2025');
  const kabMeanIpm = meanOf(kabupaten, 'ipm2025');
  const kotMeanIpm = meanOf(kota, 'ipm2025');
  const kabMeanTpt = meanOf(kabupaten, 'tpt2025');
  const kotMeanTpt = meanOf(kota, 'tpt2025');
  const kabMeanTpak = meanOf(kabupaten, 'tpak2025');
  const kotMeanTpak = meanOf(kota, 'tpak2025');
  const kabMeanMhs = meanOf(kabupaten, 'mahasiswa2024');
  const kotMeanMhs = meanOf(kota, 'mahasiswa2024');

  const turunMiskin = miskinDelta.filter(item => item.delta < 0).length;
  const naikIpm = ipmDelta.filter(item => item.delta > 0).length;
  const miskinTerbaik = miskinDelta[0];

  return (
    <section className="section results" id="hasil" aria-labelledby="hasil-title">
      <div className="container">
        <Reveal className="section-head">
          <p className="eyebrow">Hasil</p>
          <h2 id="hasil-title">Tiga tingkat prioritas, dengan profil lengkap tiap klaster.</h2>
          <p>Rata-rata, rentang, seluruh anggota, sepuluh daerah prioritas tinggi, dan perubahan 2024 ke 2025.</p>
        </Reveal>

        <div className="cluster-stack">
          <Reveal>
            <ClusterCard prioritas="Tinggi" no="01" />
          </Reveal>
          <Reveal delay={60}>
            <ClusterCard prioritas="Sedang" no="02" />
          </Reveal>
          <Reveal delay={120}>
            <ClusterCard prioritas="Rendah" no="03" />
          </Reveal>
        </div>

        <p className="results-note">
          TPT lebih rendah di klaster Tinggi (2,63%) daripada Rendah (4,71%). Klaster mengukur kemiripan, bukan
          sebab-akibat.
        </p>

        <div className="evidence-grid">
          <Reveal as="figure" className="evidence-card">
            <figcaption>
              <strong>Komposisi 38 daerah</strong>
              <span>10 tinggi · 17 sedang · 11 rendah</span>
            </figcaption>
            <ClusterDots />
            <p className="evidence-note">
              Kemiskinan turun di {turunMiskin} dari 38 daerah; terbesar {shortName(miskinTerbaik.nama)} (−
              {nf(Math.abs(miskinTerbaik.delta))} poin).
            </p>
          </Reveal>

          <Reveal as="figure" className="evidence-card" delay={80}>
            <figcaption>
              <strong>Rata-rata IPM, 2022–2025</strong>
              <span>74,00 → 76,06</span>
            </figcaption>
            <TrendChart />
            <p className="evidence-note">Naik 2,06 poin; 0,75 di antaranya pada 2024 ke 2025.</p>
          </Reveal>
        </div>

        <Reveal className="results-table-block">
          <h3>Sepuluh daerah prioritas tinggi</h3>
          <p className="insight-sub">Semua kabupaten, diurutkan menurut kemiskinan 2025.</p>
          <div
            className="table-scroll"
            tabIndex={0}
            role="region"
            aria-label="Tabel sepuluh daerah prioritas tinggi, dapat digeser ke samping"
          >
            <table className="priority-table">
              <caption className="sr-only">
                Sepuluh daerah klaster prioritas tinggi beserta kemiskinan 2024 dan 2025, IPM, TPT, TPAK, mahasiswa, dan
                jumlah penduduk miskin 2025.
              </caption>
              <thead>
                <tr>
                  <th scope="col">No</th>
                  <th scope="col">Daerah</th>
                  <th scope="col">Jenis</th>
                  <th scope="col" className="num">
                    Miskin 2024 (%)
                  </th>
                  <th scope="col" className="num">
                    Miskin 2025 (%)
                  </th>
                  <th scope="col" className="num">
                    Selisih
                  </th>
                  <th scope="col" className="num">
                    IPM 2025
                  </th>
                  <th scope="col" className="num">
                    TPT 2025 (%)
                  </th>
                  <th scope="col" className="num">
                    TPAK 2025 (%)
                  </th>
                  <th scope="col" className="num">
                    Mahasiswa 2024
                  </th>
                  <th scope="col" className="num">
                    Miskin 2025 (ribu)
                  </th>
                </tr>
              </thead>
              <tbody>
                {CLUSTERS.Tinggi.map((region, index) => {
                  const delta = region.miskin2025 - region.miskin2024;
                  const deltaClass = delta > 0 ? 'up' : 'down';
                  return (
                    <tr key={region.nama}>
                      <td className="rank">
                        <span className={`rank-badge${index < 3 ? ' is-top' : ''}`}>{index + 1}</span>
                      </td>
                      <td className="name">{region.nama}</td>
                      <td>{region.jenis}</td>
                      <td className="num">{nf(region.miskin2024)}</td>
                      <td className="num">
                        <span className="table-bar">
                          <span className="table-bar-val">{nf(region.miskin2025)}</span>
                          <span className="table-bar-track" aria-hidden="true">
                            <span
                              className="table-bar-fill"
                              style={{ width: `${(region.miskin2025 / 22) * 100}%` }}
                            />
                          </span>
                        </span>
                      </td>
                      <td className="num">
                        <span className={`delta-pill ${deltaClass}`}>
                          <span aria-hidden="true">{delta > 0 ? '▲' : delta < 0 ? '▼' : '•'}</span>
                          {delta > 0 ? '+' : ''}
                          {nf(delta)}
                        </span>
                      </td>
                      <td className="num">{nf(region.ipm2025)}</td>
                      <td className="num">{nf(region.tpt2025)}</td>
                      <td className="num">{nf(region.tpak2025)}</td>
                      <td className="num">{count(region.mahasiswa2024)}</td>
                      <td className="num">{nf(region.miskinRibu2025)}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </Reveal>

        <div className="insight-grid">
          <Reveal className="insight-card">
            <h3>Kabupaten dibanding kota</h3>
            <p className="insight-sub">29 kabupaten, 9 kota. Semua kota masuk klaster Rendah.</p>
            <table className="compare-table">
              <caption className="sr-only">Perbandingan rata-rata indikator antara kabupaten dan kota</caption>
              <thead>
                <tr>
                  <th scope="col">Rata-rata</th>
                  <th scope="col" className="num">
                    Kabupaten (29)
                  </th>
                  <th scope="col" className="num">
                    Kota (9)
                  </th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td>Kemiskinan 2025</td>
                  <td className="num">{nf(kabMeanMiskin)}%</td>
                  <td className="num">{nf(kotMeanMiskin)}%</td>
                </tr>
                <tr>
                  <td>IPM 2025</td>
                  <td className="num">{nf(kabMeanIpm)}</td>
                  <td className="num">{nf(kotMeanIpm)}</td>
                </tr>
                <tr>
                  <td>TPT 2025</td>
                  <td className="num">{nf(kabMeanTpt)}%</td>
                  <td className="num">{nf(kotMeanTpt)}%</td>
                </tr>
                <tr>
                  <td>TPAK 2025</td>
                  <td className="num">{nf(kabMeanTpak)}%</td>
                  <td className="num">{nf(kotMeanTpak)}%</td>
                </tr>
                <tr>
                  <td>Mahasiswa 2024</td>
                  <td className="num">{count(Math.round(kabMeanMhs))}</td>
                  <td className="num">{count(Math.round(kotMeanMhs))}</td>
                </tr>
              </tbody>
            </table>
          </Reveal>

          <Reveal className="insight-card" delay={60}>
            <h3>Perubahan 2024 ke 2025</h3>
            <ul className="delta-list">
              <li>
                <strong>Kemiskinan turun di {turunMiskin} dari 38 daerah</strong>
                Rata-rata 9,78% → 9,48%. Terbesar {shortName(miskinTerbaik.nama)} (−{nf(Math.abs(miskinTerbaik.delta))}{' '}
                poin).
              </li>
              <li>
                <strong>IPM naik di {naikIpm} dari 38 daerah</strong>
                Rata-rata 75,31 → 76,06. Terbesar Kabupaten Blitar dan Bojonegoro (+0,99 poin).
              </li>
              <li>
                <strong>Sejak 2022 IPM naik 2,06 poin</strong>
                Terbesar Kabupaten Bojonegoro dan Kota Kediri (+2,59 poin).
              </li>
              <li>
                <strong>Penduduk miskin 3.982,73 → 3.875,89 ribu</strong>
                Berkurang 106,84 ribu dibanding 2024.
              </li>
            </ul>
          </Reveal>

          <Reveal className="insight-card is-wide" delay={100}>
            <h3>Sepuluh IPM terendah 2025</h3>
            <p className="insight-sub">Delapan di klaster Tinggi; Lumajang dan Jember di Sedang. Skala 0–100.</p>
            <IpmArcs />
          </Reveal>
        </div>
      </div>
    </section>
  );
}

function Policy() {
  return (
    <section className="section policy" id="kebijakan" aria-labelledby="kebijakan-title">
      <div className="container">
        <Reveal className="section-head">
          <p className="eyebrow">Kebijakan &amp; solusi</p>
          <h2 id="kebijakan-title">Kebijakan yang diambil dari hasil klaster.</h2>
          <p>Empat langkah berurutan dari prioritas Tinggi, Sedang, Rendah, sampai evaluasi tahunan.</p>
        </Reveal>

        <ol className="policy-board">
          {POLICIES.map((item, index) => (
            <Reveal as="li" key={item.tone} className="policy-step" delay={index * 140}>
              <article className={`policy-card policy-card-${item.tone}`}>
                <span className="policy-notch" aria-hidden="true" />
                <div className="policy-card-top">
                  <span className={`policy-tag policy-tag-${item.tone}`}>{item.tag}</span>
                </div>
                <h3>{item.title}</h3>
                <p>{item.body}</p>
                <p className="policy-meta">{item.meta}</p>
                <span className="policy-home" aria-hidden="true" />
              </article>
            </Reveal>
          ))}
        </ol>
      </div>
    </section>
  );
}

function Report() {
  return (
    <section className="section report" id="laporan" aria-labelledby="laporan-title">
      <div className="container">
        <Reveal className="section-head report-head">
          <h2 id="laporan-title">Laporan</h2>
        </Reveal>

        <Reveal className="report-slides">
          <ScreenshotGallery />
        </Reveal>

        <Reveal className="file-board" delay={80}>
          <h3 id="files-title">Berkas</h3>
          <ul className="file-board-list">
            {FILES.map(file => (
              <li key={file.name}>
                <a
                  className="file-tile"
                  href={`${FILE_BASE}${file.name}`}
                  download
                  aria-label={`Unduh ${file.name}, ${file.size}`}
                >
                  <span className="file-tile-top">
                    <span className="file-format">{file.format}</span>
                    <span className="file-size">{file.size}</span>
                  </span>
                  <span className="file-name">{file.name}</span>
                  <span className="file-action">
                    Unduh <span aria-hidden="true">↓</span>
                  </span>
                </a>
              </li>
            ))}
          </ul>
        </Reveal>
      </div>
    </section>
  );
}

function Band() {
  return (
    <section className="band" aria-labelledby="band-title">
      <div className="band-glow" aria-hidden="true" />
      <div className="container band-inner">
        <p className="band-kicker">Berkas</p>
        <h2 id="band-title">Semua angka bisa ditelusuri sampai berkas aslinya.</h2>
        <div className="band-links">
          <a className="band-link" href={`${FILE_BASE}hasil_cluster_beasiswa_jatim_2025.csv`} download>
            CSV hasil <span aria-hidden="true">↓</span>
          </a>
          <a className="band-link" href={`${FILE_BASE}JOY_Beasiswa_Jatim.ipynb`} download>
            Notebook <span aria-hidden="true">↓</span>
          </a>
          <a
            className="band-link"
            href={`${FILE_BASE}BPS3500-provinsi_jawa_timur_dalam_angka_2026.pdf`}
            target="_blank"
            rel="noreferrer"
          >
            PDF BPS <span aria-hidden="true">↗</span>
            <span className="sr-only">, membuka tab baru</span>
          </a>
        </div>
        <p className="band-meta">38 daerah · 3 fitur klaster · 10 prioritas tinggi · 23 tangkapan layar</p>
      </div>
    </section>
  );
}

function Footer() {
  return (
    <footer className="footer">
      <div className="container footer-grid">
        <div className="footer-brand">
          <p className="footer-wordmark">
            JOY EVANNY<span aria-hidden="true">.</span>
          </p>
        </div>

        <nav className="footer-nav" aria-label="Navigasi footer">
          <ul>
            {NAV.map(item => (
              <li key={item.id}>
                <a href={`#${item.id}`}>{item.label}</a>
              </li>
            ))}
            <li>
              <a href="#top">Kembali ke awal</a>
            </li>
          </ul>
        </nav>
      </div>
      <div className="container footer-bottom">
        <p>Sumber: BPS, Provinsi Jawa Timur Dalam Angka 2026.</p>
        <p>Dibangun dengan React dan Vite.</p>
      </div>
    </footer>
  );
}

export default function App() {
  const [active, setActive] = useState('');
  const [menuOpen, setMenuOpen] = useState(false);
  const reduced = usePrefersReducedMotion();

  useEffect(() => {
    if (typeof IntersectionObserver === 'undefined') return undefined;
    const ids = NAV.map(item => item.id);
    const nodes = ids.map(id => document.getElementById(id)).filter(Boolean);
    const observer = new IntersectionObserver(
      entries => {
        entries.forEach(entry => {
          if (entry.isIntersecting) setActive(entry.target.id);
        });
      },
      { rootMargin: '-45% 0px -50% 0px', threshold: 0 }
    );
    nodes.forEach(node => observer.observe(node));
    return () => observer.disconnect();
  }, []);

  return (
    <>
      <a className="skip-link" href="#konten">
        Lewati ke konten utama
      </a>
      <div className="page-bg" aria-hidden="true">
        <GradientASCII
          colors={BG_COLORS}
          shape="horizon"
          cellSize={26}
          density={0.55}
          glyphOpacity={0.5}
          glow={0.14}
          gradientOpacity={0.5}
          grain={0.06}
          flicker={0.1}
          flow={0.5}
          speed={reduced ? 0 : 0.35}
          mouseInteraction={false}
          clickEffect="none"
          intro={!reduced}
        />
      </div>
      <div className="page">
        <Hero active={active} menuOpen={menuOpen} setMenuOpen={setMenuOpen} />
        <main id="konten" tabIndex={-1}>
          <Summary />
          <ScatterExplorer />
          <Method />
          <Results />
          <Policy />
          <Report />
          <Band />
        </main>
        <Footer />
      </div>
    </>
  );
}
