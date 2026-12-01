// Apotek Kebun — crops.js
// Data semua tanaman obat (8) dan ramuan (6). Tidak ada logika di sini,
// hanya tabel yang dibaca world.js, economy.js dan render.js.
export const CROPS = [
  { id: 'mint', name: 'Mint', growDays: 2, season: 'Hujan', price: 5, color: '#3f9e4d', desc: 'Daun segar, cepat panen' },
  { id: 'cabai', name: 'Cabai', growDays: 3, season: 'Kemarau', price: 8, color: '#c0392b', desc: 'Pedas, suka panas' },
  { id: 'kunyit', name: 'Kunyit', growDays: 4, season: 'Peralihan', price: 12, color: '#e67e22', desc: 'Rimpang emas jamu' },
  { id: 'tomat', name: 'Tomat', growDays: 4, season: 'Kemarau', price: 10, color: '#d35400', desc: 'Buah merah segar' },
  { id: 'lavender', name: 'Lavender', growDays: 5, season: 'Panen Raya', price: 15, color: '#8e6cc8', desc: 'Bunga ungu wangi' },
  { id: 'jahe', name: 'Jahe', growDays: 6, season: 'Hujan', price: 14, color: '#b08954', desc: 'Hangat, suka hujan' },
  { id: 'bunga', name: 'Bunga Matahari', growDays: 7, season: 'Kemarau', price: 12, color: '#f1c40f', desc: 'Tinggi mengejar mentari' },
  { id: 'ginseng', name: 'Ginseng', growDays: 9, season: 'Peralihan', price: 25, color: '#7fb069', desc: 'Langka, paling berharga' },
];

// Satu ramuan selalu diracik dari DUA hasil panen yang berbeda.
export const REMEDIES = [
  { id: 'teh-mint', name: 'Teh Mint', needs: ['mint', 'lavender'], value: 18, desc: 'Teh hangat penenang' },
  { id: 'salep-cabai', name: 'Salep Cabai', needs: ['cabai', 'jahe'], value: 25, desc: 'Salep hangat pegal linu' },
  { id: 'jamu-kunyit', name: 'Jamu Kunyit', needs: ['kunyit', 'jahe'], value: 30, desc: 'Jamu kunyit asam segar' },
  { id: 'minyak-lavender', name: 'Minyak Lavender', needs: ['lavender', 'bunga'], value: 35, desc: 'Minyak pijat wangi' },
  { id: 'sirup-jahe', name: 'Sirup Jahe', needs: ['jahe', 'mint'], value: 32, desc: 'Sirup jahe madu' },
  { id: 'tonik-ginseng', name: 'Tonik Ginseng', needs: ['ginseng', 'kunyit'], value: 60, desc: 'Tonik langka penambah tenaga' },
];

export const VILLAGERS = ['Bu Sari', 'Pak Budi', 'Mbak Rina', 'Kang Dedi', 'Nek Sumi', 'Mas Agus'];

export function cropById(id) {
  return CROPS.find((crop) => crop.id === id) ?? null;
}

export function remedyById(id) {
  return REMEDIES.find((remedy) => remedy.id === id) ?? null;
}

/** Cari ramuan yang bisa diracik dari dua panen ini (urutan bebas), atau null. */
export function findRemedy(firstCropId, secondCropId) {
  if (firstCropId === secondCropId) return null;
  return REMEDIES.find((remedy) => remedy.needs.includes(firstCropId) && remedy.needs.includes(secondCropId)) ?? null;
}

/** Tahap tumbuh 0..3 dari hari tumbuh dan lama panen: 0 benih, 1 kecambah, 2 tumbuh, 3 matang. */
export function growthStage(daysGrown, growDays) {
  if (daysGrown <= 0) return 0;
  if (daysGrown >= growDays) return 3;
  if (daysGrown === 1) return 1;
  return 2;
}
