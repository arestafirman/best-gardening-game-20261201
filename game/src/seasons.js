// Apotek Kebun — seasons.js
// Kalender 4 musim tropis + cuaca harian. Musim ganti tiap 7 hari, cuaca
// per hari deterministik dari seed (hari yang sama selalu ber cuaca sama).
import { SEASON_LENGTH_DAYS, hash01 } from './config.js';

export const SEASONS = [
  { name: 'Kemarau', color: '#e9b44c', note: 'Panas terik: siram tiap hari, Cabai & Tomat panen x2' },
  { name: 'Hujan', color: '#3f88c5', note: 'Hujan menyiram gratis (+40 lembap), Mint & Jahe panen x2' },
  { name: 'Peralihan', color: '#8e6cc8', note: 'Cuaca berubah-ubah, Kunyit & Ginseng panen x2' },
  { name: 'Panen Raya', color: '#c96f4a', note: 'Musim pesta panen, Lavender panen x2' },
];

export const WEATHERS = {
  cerah: { label: 'Cerah', moisture: -25, icon: 'sun' },
  mendung: { label: 'Mendung', moisture: -15, icon: 'cloud' },
  gerimis: { label: 'Gerimis', moisture: 15, icon: 'drizzle' },
  hujan: { label: 'Hujan', moisture: 40, icon: 'rain' },
};

/** Musim hari ke-`day`: tiap 7 hari ganti, urutan Kemarau -> Hujan -> Peralihan -> Panen Raya. */
export function seasonForDay(day) {
  return SEASONS[Math.floor((day - 1) / SEASON_LENGTH_DAYS) % SEASONS.length];
}

/** Nama musim hari ke-`day`. */
export function seasonNameForDay(day) {
  return seasonForDay(day).name;
}

/** Cuaca hari ke-`day`, deterministik dari seed dunia. */
export function weatherForDay(seed, day) {
  const season = seasonForDay(day).name;
  const roll = hash01(seed, day);
  if (season === 'Kemarau') return roll < 0.62 ? 'cerah' : roll < 0.85 ? 'mendung' : roll < 0.95 ? 'gerimis' : 'hujan';
  if (season === 'Hujan') return roll < 0.55 ? 'hujan' : roll < 0.78 ? 'gerimis' : roll < 0.9 ? 'mendung' : 'cerah';
  if (season === 'Peralihan') return roll < 0.3 ? 'cerah' : roll < 0.55 ? 'mendung' : roll < 0.8 ? 'gerimis' : 'hujan';
  return roll < 0.55 ? 'cerah' : roll < 0.85 ? 'mendung' : roll < 0.95 ? 'gerimis' : 'hujan';
}
