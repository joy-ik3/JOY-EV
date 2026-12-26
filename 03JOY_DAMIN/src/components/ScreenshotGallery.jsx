import { useCallback, useEffect, useRef, useState } from 'react';
import shot01 from '../assets/laporan/01-judul-sumber.jpg';
import shot02 from '../assets/laporan/02-baca-csv-head.jpg';
import shot03 from '../assets/laporan/03-info-kolom.jpg';
import shot04 from '../assets/laporan/04-tail-duplikat.jpg';
import shot05 from '../assets/laporan/05-duplikat-jenis.jpg';
import shot06 from '../assets/laporan/06-data-kosong-negatif.jpg';
import shot07 from '../assets/laporan/07-rentang-nilai.jpg';
import shot08 from '../assets/laporan/08-konsistensi-outlier.jpg';
import shot09 from '../assets/laporan/09-kolom-selisih.jpg';
import shot10 from '../assets/laporan/10-descriptive.jpg';
import shot11 from '../assets/laporan/11-top10-miskin.jpg';
import shot12 from '../assets/laporan/12-top10-miskin-grafik.jpg';
import shot13 from '../assets/laporan/13-ipm-terendah.jpg';
import shot14 from '../assets/laporan/14-tren-ipm.jpg';
import shot15 from '../assets/laporan/15-scatter-miskin-ipm.jpg';
import shot16 from '../assets/laporan/16-boxplot-jenis.jpg';
import shot17 from '../assets/laporan/17-heatmap-korelasi.jpg';
import shot18 from '../assets/laporan/18-histogram-miskin.jpg';
import shot19 from '../assets/laporan/19-clustering-silhouette.jpg';
import shot20 from '../assets/laporan/20-kmeans-rata-rata.jpg';
import shot21 from '../assets/laporan/21-scatter-klaster.jpg';
import shot22 from '../assets/laporan/22-jumlah-prioritas.jpg';
import shot23 from '../assets/laporan/23-unduh-hasil.jpg';

const STAGES = [
  { id: 'baca', no: 'Tahap 01', title: 'Membaca dan memeriksa data' },
  { id: 'eksplorasi', no: 'Tahap 02', title: 'Eksplorasi data' },
  { id: 'klaster', no: 'Tahap 03', title: 'Clustering dan ekspor' }
];

const SHOTS = [
  {
    file: '01-judul-sumber.jpg',
    src: shot01,
    w: 1600,
    h: 440,
    stage: 'baca',
    title: 'Judul, sumber data, dan unggah berkas',
    caption:
      'Judul, sumber BPS (tabel 4.6.2, 4.6.5, 3.2.16, 4.1.10), dan unggah beasiswa_jatim_2025.csv. Karena data penerima beasiswa tidak tersedia, prioritas diukur lewat indikator pengganti.',
    alt: 'Cuplikan notebook Colab berisi judul analisis, daftar sumber tabel BPS, penjelasan indikator pengganti, dan sel files.upload() dengan berkas beasiswa_jatim_2025.csv.'
  },
  {
    file: '02-baca-csv-head.jpg',
    src: shot02,
    w: 1600,
    h: 600,
    stage: 'baca',
    title: 'Membaca CSV dan lima baris pertama',
    caption:
      'CSV dibaca pandas menjadi 38 baris × 19 kolom. df.head menampilkan Pacitan sampai Blitar.',
    alt: 'Cuplikan notebook berisi kode pandas read_csv dan tabel df.head dengan lima daerah pertama serta 19 kolom.'
  },
  {
    file: '03-info-kolom.jpg',
    src: shot03,
    w: 1600,
    h: 502,
    stage: 'baca',
    title: 'Struktur data: 38 baris, 19 kolom',
    caption:
      'df.info: 38 entri, 19 kolom, tanpa sel kosong; 14 float, 3 int, 2 teks.',
    alt: 'Output df.info dari notebook: 38 entri, 19 kolom, semua non-null, dengan daftar nama kolom dan tipe datanya.'
  },
  {
    file: '04-tail-duplikat.jpg',
    src: shot04,
    w: 1600,
    h: 517,
    stage: 'baca',
    title: 'Lima baris terakhir dan cek duplikat',
    caption:
      'df.tail: lima kota terakhir. Pemeriksaan duplikat: 0 baris, 0 nama daerah.',
    alt: 'Cuplikan notebook berisi tabel df.tail dengan lima kota terakhir dan output pemeriksaan duplikat bernilai nol.'
  },
  {
    file: '05-duplikat-jenis.jpg',
    src: shot05,
    w: 1600,
    h: 585,
    stage: 'baca',
    title: 'Komposisi jenis daerah: 29 kabupaten, 9 kota',
    caption:
      'Nama daerah dirapikan. Komposisi: 29 kabupaten dan 9 kota.',
    alt: 'Cuplikan notebook yang menampilkan 38 daerah dan hitungan jenis: 29 kabupaten serta 9 kota.'
  },
  {
    file: '06-data-kosong-negatif.jpg',
    src: shot06,
    w: 1600,
    h: 467,
    stage: 'baca',
    title: 'Nol sel kosong dan nol nilai negatif',
    caption:
      'Pemeriksaan sel kosong dan nilai negatif: keduanya 0.',
    alt: 'Cuplikan notebook dengan output total sel kosong nol dan hitungan nilai negatif nol.'
  },
  {
    file: '07-rentang-nilai.jpg',
    src: shot07,
    w: 1600,
    h: 584,
    stage: 'baca',
    title: 'Rentang nilai wajar 0 sampai 100',
    caption:
      'Semua persen dan IPM di rentang 0–100. Kemiskinan 2,86–20,61%; IPM 67,23–85,65; TPT 1,33–5,75%; TPAK 67,99–80,82%.',
    alt: 'Cuplikan notebook berisi output pemeriksaan rentang: tidak ada kolom di luar 0 sampai 100, diikuti tabel nilai minimum dan maksimum tiap kolom.'
  },
  {
    file: '08-konsistensi-outlier.jpg',
    src: shot08,
    w: 1600,
    h: 595,
    stage: 'baca',
    title: 'Konsistensi total dan deteksi outlier',
    caption:
      'Total miskin dan mahasiswa cocok dengan PDF; selisih hanya pembulatan. Outlier IQR: Sampang (miskin); Jember, Kota Malang, Kota Surabaya (mahasiswa). Tidak dibuang.',
    alt: 'Cuplikan notebook berisi output total penduduk miskin dan mahasiswa terhadap PDF BPS serta daftar outlier metode IQR.'
  },
  {
    file: '09-kolom-selisih.jpg',
    src: shot09,
    w: 1600,
    h: 579,
    stage: 'eksplorasi',
    title: 'Dua kolom selisih 2024 ke 2025',
    caption:
      'Kolom selisih_miskin dan selisih_ipm 2024 ke 2025. Contoh: Pacitan −0,11 dan +0,77; Blitar −0,59 dan +0,99.',
    alt: 'Cuplikan notebook berisi kode pembuatan kolom selisih kemiskinan dan IPM serta tabel lima baris pertama dengan nilai selisihnya.'
  },
  {
    file: '10-descriptive.jpg',
    src: shot10,
    w: 1600,
    h: 605,
    stage: 'eksplorasi',
    title: 'Statistik deskriptif dan ringkasan angka',
    caption:
      'Describe: rata-rata miskin 9,48% (median 8,82), IPM 76,06, TPT 3,78%, TPAK 74,34%, mahasiswa 24.927,66.',
    alt: 'Cuplikan notebook berisi tabel statistik deskriptif tujuh kolom dan output ringkasan angka utama.'
  },
  {
    file: '11-top10-miskin.jpg',
    src: shot11,
    w: 1600,
    h: 627,
    stage: 'eksplorasi',
    title: 'Sepuluh daerah dengan kemiskinan tertinggi',
    caption:
      'Top 10 kemiskinan: Sampang 20,61% sampai Lamongan 12,03%. Sembilan masuk klaster Tinggi; Lamongan Sedang.',
    alt: 'Cuplikan notebook berisi kode dan diagram batang horizontal sepuluh daerah dengan persentase penduduk miskin tertinggi Maret 2025.'
  },
  {
    file: '12-top10-miskin-grafik.jpg',
    src: shot12,
    w: 1246,
    h: 603,
    stage: 'eksplorasi',
    title: 'Grafik top 10 kemiskinan, tampilan penuh',
    caption:
      'Grafik top 10 kemiskinan tanpa kode. Urutan sama, sumbu dalam persen.',
    alt: 'Diagram batang penuh sepuluh daerah dengan persentase penduduk miskin tertinggi 2025, dipuncaki Kabupaten Sampang.'
  },
  {
    file: '13-ipm-terendah.jpg',
    src: shot13,
    w: 1600,
    h: 565,
    stage: 'eksplorasi',
    title: 'Sepuluh daerah dengan IPM terendah',
    caption:
      '10 IPM terendah: Sampang 67,23 sampai Pacitan 72,26. Delapan klaster Tinggi; Lumajang dan Jember Sedang.',
    alt: 'Cuplikan notebook berisi diagram batang horizontal sepuluh daerah dengan IPM terendah 2025.'
  },
  {
    file: '14-tren-ipm.jpg',
    src: shot14,
    w: 1600,
    h: 593,
    stage: 'eksplorasi',
    title: 'Tren rata-rata IPM 2022 sampai 2025',
    caption:
      'Rata-rata IPM naik konsisten: 74,00 → 74,68 → 75,31 → 76,06.',
    alt: 'Cuplikan notebook berisi diagram garis rata-rata IPM kabupaten dan kota Jawa Timur yang naik dari 2022 sampai 2025.'
  },
  {
    file: '15-scatter-miskin-ipm.jpg',
    src: shot15,
    w: 1600,
    h: 538,
    stage: 'eksplorasi',
    title: 'Hubungan kemiskinan dan IPM',
    caption:
      'Sebaran kemiskinan dan IPM: makin tinggi kemiskinan, makin rendah IPM (r = −0,82). Kota mengelompok di kiri atas.',
    alt: 'Diagram sebar dari notebook yang membandingkan persentase penduduk miskin dan IPM 2025 dengan warna kabupaten dan kota.'
  },
  {
    file: '16-boxplot-jenis.jpg',
    src: shot16,
    w: 1600,
    h: 528,
    stage: 'eksplorasi',
    title: 'Kabupaten dibanding kota',
    caption:
      'Boxplot kabupaten dan kota: kemiskinan kota 2,86–6,60%, kabupaten sampai 20,61%. Semua kota klaster Rendah.',
    alt: 'Dua boxplot dari notebook yang membandingkan persentase kemiskinan dan IPM antara kabupaten dan kota.'
  },
  {
    file: '17-heatmap-korelasi.jpg',
    src: shot17,
    w: 1582,
    h: 703,
    stage: 'eksplorasi',
    title: 'Heatmap korelasi tujuh variabel',
    caption:
      'Korelasi: miskin–IPM −0,82; IPM–TPT +0,58; miskin–TPT −0,54; TPT–TPAK −0,69.',
    alt: 'Heatmap korelasi antar variabel dari notebook dengan kotak merah dan biru serta nilai korelasi di tiap sel.'
  },
  {
    file: '18-histogram-miskin.jpg',
    src: shot18,
    w: 1600,
    h: 551,
    stage: 'eksplorasi',
    title: 'Distribusi kemiskinan condong ke kanan',
    caption:
      'Histogram kemiskinan condong ke kanan; mayoritas 5–13%, ekor kanan dari Sampang (20,61%).',
    alt: 'Histogram dan boxplot distribusi persentase penduduk miskin 2025 dari notebook, dengan satu outlier di sisi kanan.'
  },
  {
    file: '19-clustering-silhouette.jpg',
    src: shot19,
    w: 1600,
    h: 529,
    stage: 'klaster',
    title: 'Fitur klaster dan pemilihan k = 3',
    caption:
      'Fitur: persen_miskin_2025, ipm_2025, tpt_2025. Silhouette k = 2 sampai 6: 0,380; 0,383; 0,374; 0,311; 0,278. k = 3 dipilih.',
    alt: 'Cuplikan notebook berisi alasan pemilihan fitur, kode StandardScaler, dan output silhouette score untuk k dua sampai enam.'
  },
  {
    file: '20-kmeans-rata-rata.jpg',
    src: shot20,
    w: 1600,
    h: 359,
    stage: 'klaster',
    title: 'Hasil K-Means: rata-rata dan anggota tiap klaster',
    caption:
      'Rata-rata klaster (miskin/IPM): Rendah 5,28%/82,26; Sedang 9,01%/74,88; Tinggi 14,90%/71,26.',
    alt: 'Cuplikan notebook berisi kode KMeans, tabel rata-rata indikator per prioritas, dan daftar anggota tiap klaster.'
  },
  {
    file: '21-scatter-klaster.jpg',
    src: shot21,
    w: 1600,
    h: 548,
    stage: 'klaster',
    title: 'Peta klaster pada bidang kemiskinan dan IPM',
    caption:
      'Scatter klaster: Rendah biru di kiri atas, Sedang oranye di tengah, Tinggi hijau di kanan bawah.',
    alt: 'Diagram sebar hasil clustering dari notebook dengan titik berwarna biru, oranye, dan hijau untuk tiga tingkat prioritas.'
  },
  {
    file: '22-jumlah-prioritas.jpg',
    src: shot22,
    w: 1600,
    h: 524,
    stage: 'klaster',
    title: 'Jumlah daerah per tingkat prioritas',
    caption:
      'Jumlah daerah: Rendah 11, Sedang 17, Tinggi 10. Total 38.',
    alt: 'Diagram batang dari notebook berjudul Jumlah Daerah per Tingkat Prioritas dengan batang hijau 11, kuning 17, dan merah 10.'
  },
  {
    file: '23-unduh-hasil.jpg',
    src: shot23,
    w: 1600,
    h: 523,
    stage: 'klaster',
    title: 'Menyusun dan mengunduh hasil akhir',
    caption:
      'Hasil diurutkan: 10 klaster Tinggi teratas, Sampang 20,61% sampai Situbondo 11,17%. Disimpan dan diunduh sebagai hasil_cluster_beasiswa_jatim_2025.csv.',
    alt: 'Cuplikan notebook berisi tabel hasil clustering sepuluh baris teratas dan kode penyimpanan serta pengunduhan berkas CSV.'
  }
];

export default function ScreenshotGallery() {
  const [index, setIndex] = useState(0);
  const [openIndex, setOpenIndex] = useState(null);
  const dialogRef = useRef(null);
  const thumbRefs = useRef([]);
  const touchX = useRef(null);
  const firstThumbEffect = useRef(true);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (openIndex !== null && !dialog.open) dialog.showModal();
    if (openIndex === null && dialog.open) dialog.close();
  }, [openIndex]);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return undefined;
    const handleClose = () => setOpenIndex(null);
    dialog.addEventListener('close', handleClose);
    return () => dialog.removeEventListener('close', handleClose);
  }, []);

  useEffect(() => {
    if (firstThumbEffect.current) {
      firstThumbEffect.current = false;
      return;
    }
    const thumb = thumbRefs.current[index];
    const strip = thumb && thumb.parentElement;
    if (!thumb || !strip) return;
    const reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const stripRect = strip.getBoundingClientRect();
    const thumbRect = thumb.getBoundingClientRect();
    const left = strip.scrollLeft + (thumbRect.left - stripRect.left) - (strip.clientWidth - thumb.clientWidth) / 2;
    strip.scrollTo({ left, behavior: reduce ? 'auto' : 'smooth' });
  }, [index]);

  const go = useCallback(delta => {
    setIndex(current => (current + delta + SHOTS.length) % SHOTS.length);
  }, []);

  const step = useCallback(delta => {
    setOpenIndex(current => (current === null ? current : (current + delta + SHOTS.length) % SHOTS.length));
  }, []);

  const handleKeyDown = event => {
    if (event.key === 'ArrowRight') {
      event.preventDefault();
      step(1);
    } else if (event.key === 'ArrowLeft') {
      event.preventDefault();
      step(-1);
    }
  };

  const handleSliderKeyDown = event => {
    if (event.target.closest('.slider-thumb')) return;
    if (event.key === 'ArrowRight') {
      event.preventDefault();
      go(1);
    } else if (event.key === 'ArrowLeft') {
      event.preventDefault();
      go(-1);
    }
  };

  const onTouchStart = event => {
    touchX.current = event.touches[0].clientX;
  };

  const onTouchEnd = event => {
    if (touchX.current === null) return;
    const dx = event.changedTouches[0].clientX - touchX.current;
    touchX.current = null;
    if (Math.abs(dx) > 40) go(dx < 0 ? 1 : -1);
  };

  const close = () => setOpenIndex(null);

  const slide = SHOTS[index];
  const stage = STAGES.find(item => item.id === slide.stage);
  const shot = openIndex !== null ? SHOTS[openIndex] : null;

  return (
    <>
      <section
        className="report-slider"
        aria-roledescription="carousel"
        aria-label="Tangkapan layar laporan notebook"
        onKeyDown={handleSliderKeyDown}
      >
        <div className="slider-stage">
          <div className="slider-top">
            <span className="stage-no">{stage.no}</span>
            <span className="slider-stage-name">{stage.title}</span>
            <span className="slider-count">
              <strong>{String(index + 1).padStart(2, '0')}</strong> / {SHOTS.length}
            </span>
          </div>

          <div className="slider-viewport" onTouchStart={onTouchStart} onTouchEnd={onTouchEnd}>
            <button
              type="button"
              className="slider-frame"
              aria-label={`Perbesar tangkapan layar ${index + 1}: ${slide.title}`}
              onClick={() => setOpenIndex(index)}
            >
              <img
                key={slide.file}
                src={slide.src}
                alt={slide.alt}
                width={slide.w}
                height={slide.h}
                decoding="async"
              />
            </button>
          </div>

          <div className="slider-foot">
            <div className="slider-caption">
              <p className="shot-title">
                <span className="shot-no">{String(index + 1).padStart(2, '0')}</span>
                {slide.title}
              </p>
              <p className="shot-text">{slide.caption}</p>
            </div>
            <div className="slider-nav">
              <button type="button" onClick={() => go(-1)} aria-label="Tangkapan layar sebelumnya">
                <span aria-hidden="true">←</span>
              </button>
              <button type="button" onClick={() => go(1)} aria-label="Tangkapan layar berikutnya">
                <span aria-hidden="true">→</span>
              </button>
            </div>
          </div>
        </div>

        <div className="slider-thumbs" role="group" aria-label="Pilih tangkapan layar">
          {SHOTS.map((item, i) => (
            <button
              key={item.file}
              type="button"
              ref={node => {
                thumbRefs.current[i] = node;
              }}
              className={`slider-thumb${i === index ? ' is-active' : ''}`}
              aria-label={`Tangkapan layar ${i + 1}: ${item.title}`}
              aria-current={i === index ? 'true' : undefined}
              onClick={() => setIndex(i)}
            >
              <img src={item.src} alt="" width={item.w} height={item.h} loading="lazy" decoding="async" />
              <span aria-hidden="true">{String(i + 1).padStart(2, '0')}</span>
            </button>
          ))}
        </div>
      </section>

      <dialog
        ref={dialogRef}
        className="lightbox"
        aria-labelledby="lightbox-title"
        onKeyDown={handleKeyDown}
        onClick={event => {
          if (event.target === dialogRef.current) close();
        }}
      >
        {shot && (
          <div className="lightbox-inner">
            <div className="lightbox-bar">
              <p className="lightbox-count">
                {openIndex + 1} / {SHOTS.length}
              </p>
              <button type="button" className="lightbox-close" onClick={close} aria-label="Tutup pratinjau">
                Tutup <span aria-hidden="true">×</span>
              </button>
            </div>
            <img src={shot.src} alt={shot.alt} width={shot.w} height={shot.h} />
            <div className="lightbox-foot">
              <div>
                <p id="lightbox-title" className="lightbox-title">
                  <span className="shot-no">{String(openIndex + 1).padStart(2, '0')}</span>
                  {shot.title}
                </p>
                <p className="lightbox-text">{shot.caption}</p>
              </div>
              <div className="lightbox-nav">
                <button type="button" onClick={() => step(-1)}>
                  Sebelumnya
                </button>
                <button type="button" onClick={() => step(1)}>
                  Berikutnya
                </button>
              </div>
            </div>
          </div>
        )}
      </dialog>
    </>
  );
}
