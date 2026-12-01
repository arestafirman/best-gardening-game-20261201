// Apotek Kebun — world.js
// Aturan dan state permainan, tanpa gambar dan tanpa browser: bed, kelembapan
// tanah, tumbuh, panen, hari dan musim. Semua aksi mengembalikan pesan teks
// yang ditampilkan di bilah log.
import { BED_COUNT, START_COINS, START_REPUTATION, clamp, mulberry32 } from './config.js';
import { cropById, growthStage } from './crops.js';
import { seasonNameForDay, weatherForDay, WEATHERS } from './seasons.js';
import { makeOrder } from './economy.js';

export const MOISTURE_GROW_MIN = 30;
export const MOISTURE_START = 60;
export const GAME_END_DAY = 28;

export function createWorld(seed) {
  const rng = mulberry32(seed);
  const state = {
    seed,
    day: 1,
    coins: START_COINS,
    reputation: START_REPUTATION,
    seeds: { mint: 3, cabai: 2, tomat: 2, kunyit: 1, lavender: 1, jahe: 1 },
    harvest: {},
    remedies: {},
    beds: [],
    orders: [],
    selectedSeed: 'mint',
    selectedBed: 0,
    modal: null,
    brewPick: [],
    log: 'Selamat datang di Apotek Kebun! Pilih benih, klik bed kosong untuk menanam.',
    summary: '',
    watering: false,
    droplets: [],
    finished: false,
    shotMode: null,
  };
  for (let i = 0; i < BED_COUNT; i += 1) {
    state.beds.push({ cropId: null, daysGrown: 0, moisture: MOISTURE_START, wateredToday: false });
  }
  for (let i = 0; i < 3; i += 1) state.orders.push(makeOrder(rng, state.day));

  function reset() {
    const fresh = createWorld(seed);
    Object.keys(state).forEach((key) => delete state[key]);
    Object.assign(state, fresh.state);
  }

  function bedRect(index) {
    return index;
  }

  function isMature(bed) {
    if (!bed.cropId) return false;
    return bed.daysGrown >= cropById(bed.cropId).growDays;
  }

  function stageOf(bed) {
    if (!bed.cropId) return -1;
    return growthStage(bed.daysGrown, cropById(bed.cropId).growDays);
  }

  /** Tanam benih terpilih di bed kosong. */
  function plantSeed(bedIndex) {
    const bed = state.beds[bedIndex];
    const crop = cropById(state.selectedSeed);
    if (!crop) return 'Pilih benih dulu di inventory bawah.';
    if (bed.cropId) return 'Bed ini sudah ada tanamannya.';
    if ((state.seeds[crop.id] ?? 0) <= 0) return `Benih ${crop.name} habis — beli di Toko Benih.`;
    state.seeds[crop.id] -= 1;
    bed.cropId = crop.id;
    bed.daysGrown = 0;
    bed.wateredToday = false;
    state.selectedBed = bedIndex;
    state.log = `Menanam ${crop.name} di bed ${bedIndex + 1}. Panen ${crop.growDays} hari lagi${crop.season === seasonNameForDay(state.day) ? ' — musim favorit, hasil x2!' : ''}.`;
    return state.log;
  }

  /** Siram satu bed: kelembapan penuh, tetes air beranimasi. */
  function waterBed(bedIndex) {
    const bed = state.beds[bedIndex];
    if (!bed.cropId) return 'Bed kosong — tanam dulu sebelum disiram.';
    if (bed.moisture >= 100) return 'Tanah bed ini sudah basah.';
    bed.moisture = 100;
    bed.wateredToday = true;
    state.watering = true;
    state.selectedBed = bedIndex;
    spawnDroplets(bedIndex);
    state.log = `Menyiram ${cropById(bed.cropId).name} di bed ${bedIndex + 1}. Kelembapan 100%.`;
    return state.log;
  }

  function spawnDroplets(bedIndex) {
    const col = bedIndex % 4;
    const row = Math.floor(bedIndex / 4);
    const bedX = 16 + col * 212;
    const bedY = 76 + row * 148;
    // Ujung moncong watering can: tukang kebun berdiri di kanan bed, can ke kiri.
    const spoutX = bedX + 200 - 40 - 58;
    const spoutY = bedY + 136 - 34 - 18;
    state.droplets = [];
    for (let i = 0; i < 12; i += 1) {
      state.droplets.push({ x: spoutX - 12 + (i % 4) * 8, y: spoutY + 14 + Math.floor(i / 4) * 22, vy: 160 + (i % 4) * 30, life: 0.9 });
    }
  }

  /** Panen tanaman matang: masuk inventory, hasil x2 kalau musim favorit. */
  function harvestBed(bedIndex) {
    const bed = state.beds[bedIndex];
    if (!bed.cropId) return 'Bed ini kosong.';
    if (!isMature(bed)) {
      const crop = cropById(bed.cropId);
      return `${crop.name} belum matang — ${crop.growDays - bed.daysGrown} hari lagi.`;
    }
    const crop = cropById(bed.cropId);
    const bonus = crop.season === seasonNameForDay(state.day);
    const amount = bonus ? 2 : 1;
    state.harvest[crop.id] = (state.harvest[crop.id] ?? 0) + amount;
    bed.cropId = null;
    bed.daysGrown = 0;
    state.log = `Panen ${crop.name} +${amount}${bonus ? ' (musim favorit x2!)' : ''} — masuk inventory panen.`;
    return state.log;
  }

  /** Klik bed: kosong -> tanam, kering -> siram, matang -> panen, tumbuh -> siram/cek. */
  function clickBed(bedIndex) {
    const bed = state.beds[bedIndex];
    state.selectedBed = bedIndex;
    if (!bed.cropId) return plantSeed(bedIndex);
    if (isMature(bed)) return harvestBed(bedIndex);
    if (bed.moisture <= MOISTURE_GROW_MIN) return waterBed(bedIndex);
    const crop = cropById(bed.cropId);
    state.log = `${crop.name} tumbuh ${bed.daysGrown}/${crop.growDays} hari, lembap ${Math.round(bed.moisture)}%. Klik lagi untuk menyiram.`;
    return state.log;
  }

  /** Akhiri hari: cuaca mengubah kelembapan, tanaman tumbuh kalau lembap > 30. */
  function advanceDay() {
    if (state.finished) return state.summary;
    const weatherKey = weatherForDay(state.seed, state.day);
    const weather = WEATHERS[weatherKey];
    let grown = 0;
    let matured = 0;
    for (const bed of state.beds) {
      bed.moisture = clamp(bed.moisture + weather.moisture, 0, 100);
      bed.wateredToday = false;
      if (bed.cropId && !isMature(bed) && bed.moisture > MOISTURE_GROW_MIN) {
        bed.daysGrown += 1;
        grown += 1;
        if (isMature(bed)) matured += 1;
      }
    }
    state.day += 1;
    state.droplets = [];
    state.watering = false;
    // Pesanan yang kedaluwarsa diganti warga baru.
    for (let i = 0; i < state.orders.length; i += 1) {
      if (state.orders[i].deadlineDay < state.day) state.orders[i] = makeOrder(rng, state.day);
    }
    const season = seasonNameForDay(state.day);
    state.summary = `Hari ${state.day - 1} berakhir (${weather.label}): ${grown} tanaman tumbuh${matured > 0 ? `, ${matured} matang!` : ''} — sekarang Hari ${state.day}, Musim ${season}.`;
    state.log = state.summary;
    if (state.day > GAME_END_DAY) {
      state.finished = true;
      state.summary = `Panen Raya selesai! 28 hari berlalu — koin ${state.coins}, reputasi ${state.reputation}. Main lagi?`;
      state.log = state.summary;
    }
    return state.summary;
  }

  /** Lanjutkan animasi tetes air (dt detik). */
  function tickFx(dt) {
    if (state.droplets.length === 0) return;
    for (const drop of state.droplets) {
      drop.y += drop.vy * dt;
      drop.life -= dt;
    }
    state.droplets = state.droplets.filter((drop) => drop.life > 0);
    if (state.droplets.length === 0) state.watering = false;
  }

  return { state, reset, bedRect, isMature, stageOf, plantSeed, waterBed, harvestBed, clickBed, advanceDay, tickFx };
}
