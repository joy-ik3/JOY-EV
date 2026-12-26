export const nf = (value, digits = 2) =>
  Number(value).toLocaleString('id-ID', { minimumFractionDigits: digits, maximumFractionDigits: digits });

export const count = value => Number(value).toLocaleString('id-ID');

export const PRIORITY_ORDER = { Tinggi: 3, Sedang: 2, Rendah: 1 };

export const PRIORITY = {
  Tinggi: { slug: 'tinggi', color: '#FF7369', tint: 'rgba(255, 115, 105, 0.16)', text: '#FFB6AE' },
  Sedang: { slug: 'sedang', color: '#FFC24B', tint: 'rgba(255, 194, 75, 0.16)', text: '#FFDD9C' },
  Rendah: { slug: 'rendah', color: '#3FE0A6', tint: 'rgba(63, 224, 166, 0.16)', text: '#9EF2D4' }
};

export const PRIORITY_LIST = ['Tinggi', 'Sedang', 'Rendah'];
