// Apotek Kebun — config.js
// Satu-satunya tempat konstanta permainan tinggal: ukuran layar, palet warna,
// layout panel, dan harga. Tidak ada logika permainan di sini.
export const CANVAS_W = 1280;
export const CANVAS_H = 800;

// Palet sendiri: hijau daun tua + terakota + krem (bukan hijau Stardew).
export const COLORS = {
  bg: '#f3e8cf',
  panel: '#fff8e7',
  panelEdge: '#d9c39a',
  ink: '#2b2118',
  muted: '#6b5a44',
  leafDark: '#2f5233',
  leaf: '#4a7a44',
  leafLight: '#7fb069',
  terra: '#c96f4a',
  terraDark: '#a8542f',
  soil: '#6b4423',
  soilLight: '#8a5a33',
  soilDry: '#a97e52',
  water: '#3f88c5',
  gold: '#e9b44c',
  cream: '#f6ead2',
  danger: '#b3402e',
};

// Layout layar 1280x800. Semua panel dihitung dari sini supaya render.js
// dan input.js selalu sepakat soal posisi yang bisa diklik.
export const LAYOUT = {
  topH: 64,
  beds: { x: 16, y: 76, cols: 4, rows: 3, w: 200, h: 136, gapX: 12, gapY: 12 },
  orders: { x: 868, y: 76, w: 396, h: 432, gap: 12 },
  seeds: { x: 16, y: 520, w: 600, h: 164 },
  harvest: { x: 632, y: 520, w: 632, h: 164 },
  bar: { y: 696, h: 96 },
};

export const SEASON_LENGTH_DAYS = 7;
export const BED_COUNT = 12;
export const START_COINS = 120;
export const START_REPUTATION = 0;

/** RNG deterministik mulberry32: seed yang sama selalu memberi cuaca dan pesanan yang sama. */
export function mulberry32(seed) {
  let a = seed >>> 0;
  return function nextRandom() {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Hash kecil seed+hari jadi angka 0..1 yang stabil, dipakai cuaca per hari. */
export function hash01(seed, day) {
  let h = (seed ^ Math.imul(day + 1, 2654435761)) >>> 0;
  h = Math.imul(h ^ (h >>> 15), 2246822519);
  h = Math.imul(h ^ (h >>> 13), 3266489917);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

export function clamp(value, min, max) {
  return value < min ? min : value > max ? max : value;
}
