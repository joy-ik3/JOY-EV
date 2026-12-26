# DESIGN.md

Portofolio satu halaman: studi kasus pengelompokan daerah prioritas penerima beasiswa di Jawa Timur dengan K-Means.

## Arah

- Referensi visual: kolase `referensi web/ab7dabb72207143c85f435ce304cb50e.webp` (landing fintech TrustIQ). Yang diambil: font geometris, hero biru gradien membulat dengan navigasi pil di dalam hero, headline putih terpusat, tiga kartu putih di dasar hero, kartu fitur abu-abu lembut, pita CTA biru di dekat akhir, footer terang, dan bingkai halaman abu-abu berisi panel putih membulat dengan celah tipis. Yang tidak disalin: isi, logo, klaim, dan struktur layanan finansial.
- Identitas sendiri: seluruh angka dan cerita berasal dari data BPS dan notebook K-Means milik JOY EVANNY. Motif data hadir lewat tiga kartu prioritas di hero, penjelajah scatter, kartu klaster, tabel, dan panel berkas.
- Pembaca: dosen penilai, rekruter, dan teman sejawat yang ingin melihat proses analisis beserta buktinya.
- Bahasa: Indonesia, ringkas, tanpa buzzword, tanpa em dash.

## Dial

ENERGY 2 / RHYTHM 3 / MOTION 2

- ENERGY 2: hero biru tegas dengan tiga kartu prioritas, sisanya terang, tenang, dan padat data.
- RHYTHM 3: tiap section punya komposisi berbeda (hero terpusat, ringkasan kartu fitur, penjelajah data berlatar abu, metode bertahap, hasil berlapis, kebijakan kartu ponsel, laporan dua kolom, pita CTA biru, footer terang).
- MOTION 2: reveal halus saat masuk viewport, hover/focus, lightbox. Tidak ada loop dekoratif, tidak ada bounce. `prefers-reduced-motion` mematikan semuanya.

## Palet

| Peran | Nilai | Alasan |
|---|---|---|
| Bingkai | `#E7E8EE` | Dasar abu-biru dingin seperti bingkai halaman referensi |
| Panel | `#FFFFFF` | Permukaan section dan footer |
| Permukaan | `#F5F6FA` | Kartu fitur, kartu klaster, kartu hasil, panel berkas |
| Permukaan 2 | `#EEF0F6` | Lapisan kedua: header tabel, track bar |
| Ink | `#0D1024` | Teks utama, kontras di atas putih di atas 15:1 |
| Ink lembut | `#565A70` | Teks sekunder |
| Ink samar | `#7C8095` | Label dan keterangan |
| Accent | `#3F46F0` | Biru tombol pil, penanda pilihan aktif, grafik tren |
| Accent gelap | `#2A30C9` | Teks tautan dan label di atas tint accent |
| Accent tint | `#E9EBFF` | Latar chip, badge tahap, baris terpilih |
| Hero | `#5358F6` ke `#4348EE` ke `#3439DF` | Gradien biru hero dan pita CTA, dengan glow radial lembut |
| Rendah | `#0F7A55` / tint `#DDF2E8` / teks `#0A4D36` | Semantik klaster, hijau |
| Sedang | `#B47700` / tint `#FBEFC9` / teks `#5F4000` | Semantik klaster, kuning tua |
| Tinggi | `#C23A31` / tint `#FBE3E0` / teks `#8A1F19` | Semantik klaster, merah bata |

Warna klaster hanya muncul untuk data klaster (titik, bar, chip, label prioritas, garis atas kartu klaster). Bukan hiasan.

## Tipografi

- Satu keluarga: Onest variable (400 sampai 700) dari `@fontsource-variable/onest`, di-inline ke berkas tunggal. Alasan: geometric sans yang mendukung bahasa Indonesia dan mendekati karakter font referensi.
- Display: 500 sampai 600, tracking -0.025em sampai -0.035em, `clamp()` 2.15rem sampai 4.05rem untuk hero dan 1.7rem sampai 2.7rem untuk heading section.
- Tubuh: 16px, tinggi baris 1.5 sampai 1.65.
- Angka data: `font-variant-numeric: tabular-nums` pada tabel, metrik, dan grafik.
- Label kecil: uppercase bertracking 0.04em sampai 0.08em hanya untuk eyebrow, label field, dan eyebrow kartu.

## Bentuk dan Permukaan

- Radius: tombol dan chip 999px, input 12px, kartu 16px sampai 22px, panel section dan hero `clamp(22px, 2.6vw, 32px)`.
- Celah halaman: `clamp(10px, 1.2vw, 18px)` antara hero, main, footer, dan antar section.
- Garis: 1px `rgba(13, 16, 36, 0.10)` untuk batas struktural, `0.18` untuk input dan tombol sekunder.
- Bayangan: hanya kartu hero, panel melayang, dan dialog lightbox. Sisanya datar.
- Kaca/blur: hanya pada navigasi pil di hero, kartu kebijakan, dan backdrop lightbox. Glow radial hanya di hero, section, dan pita CTA.
- Ikon: tidak memakai pustaka ikon. Swatch prioritas adalah SVG bentuk sendiri (lingkaran, kotak, segitiga).

## Section dan Ritme

1. Hero biru: navigasi pil di dalam hero (wordmark, nav tengah, tombol unduh kanan, menu seluler), chip, headline terpusat, dua CTA, lalu tiga kartu putih prioritas Tinggi (kartu utama terangkat, berisi tiga daerah teratas), Sedang, dan Rendah.
2. Ringkasan: tiga kartu fitur indikator (kemiskinan, IPM, TPT) dengan nilai rata-rata dan rentang nyata, empat kartu statistik (38 daerah, 19 kolom, 3 fitur, 2 indikator ikut diperiksa), serta tautan PDF sumber.
3. Jelajah 38 daerah (latar abu): scatter interaktif, pencarian, filter prioritas, detail daerah, tabel yang bisa diurutkan, state memuat, gagal, kosong.
4. Metode: lima tahap notebook di kiri, kartu silhouette k = 2 sampai 6, daftar fitur, catatan outlier, dan korelasi di kanan.
5. Hasil: tiga kartu klaster lengkap (enam metrik rata-rata 2024 dan 2025, rentang anggota, seluruh anggota klaster), catatan pembacaan TPT, komposisi 10/17/11, tren IPM 2022-2025, tabel sepuluh daerah prioritas tinggi dengan 11 kolom, perbandingan kabupaten dan kota, perubahan 2024 ke 2025, dan sepuluh IPM terendah.
6. Kebijakan dan solusi: empat kartu berbentuk ponsel kaca yang ramping dan memanjang ke bawah, berurutan ke samping (Tinggi, Sedang, Rendah, Evaluasi) dengan panah antar kartu, judul dan isi rata tengah memenuhi layar ponsel, muncul bergantian dari bawah saat masuk viewport.
7. Laporan: galeri 23 tangkapan layar dalam tiga tahap (membaca dan memeriksa data, eksplorasi data, clustering dan ekspor) dengan caption penjelas, lightbox dengan navigasi, dan panel berkas unduhan (hasil CSV, data BPS, notebook, PDF BPS).
8. Pita CTA biru: "Semua angka di halaman ini bisa ditelusuri sampai berkas aslinya." dengan CTA unduh CSV dan fakta ringkas 38/3/10/23.
9. Footer terang: wordmark JOY EVANNY, sumber, tautan isi halaman, unduh notebook, catatan teknis.

## Konten

- Semua angka berasal dari `beasiswa_jatim_2025.csv`, `hasil_cluster_beasiswa_jatim_2025.csv`, notebook, dan PDF BPS yang diberikan. Angka ringkas berasal dari `src/data/summary.json`; angka per daerah dihitung dari `src/data/regions.json`.
- Tidak ada testimoni, logo klien, metrik karangan, alamat surel karangan, atau tautan sosial karangan.
- Pemeriksaan yang gagal tidak disembunyikan. Alasan memilih 3 klaster ditulis apa adanya: silhouette k = 3 = 0,383, sedikit di atas k = 2 = 0,380.
- TPT rata-rata lebih rendah di klaster Tinggi daripada Rendah. Ini ditulis eksplisit di kartu metrik, catatan hasil, dan penjelasan indikator agar tidak disalahartikan.

## Keputusan

- Aksen biru hanya untuk aksi, pilihan aktif, dan grafik tren, karena data sudah memakai tiga warna semantik.
- Kartu klaster identik dihindari; tiap klaster adalah satu kartu lebar berisi metrik, rentang, dan seluruh anggota, bukan tiga kartu kecil sejajar.
- Tabel memakai tabular numerals agar angka mudah dibandingkan.
- Screenshot laporan ditampilkan sebagai bukti proses dengan caption yang menjelaskan langkah dan hasilnya, bukan dekorasi.
