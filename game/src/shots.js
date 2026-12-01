// Apotek Kebun — shots.js
// Adegan screenshot deterministik: ?shot=cover|brew|seasons|harvest (&seed=N).
// Tiap adegan memainkan aturan asli maju dari dunia baru dengan jadwal tanam
// yang ditulis di sini — bukan state palsu — jadi frame-nya adalah apa yang
// benar-benar dilihat pemain di hari itu.
import { cropById } from './crops.js';
import { buySeed, brewRemedy, fulfillOrder } from './economy.js';
import { mulberry32 } from './config.js';

function waterAllBeds(world) {
  for (let i = 0; i < world.state.beds.length; i += 1) {
    const bed = world.state.beds[i];
    if (bed.cropId && bed.moisture < 100) world.waterBed(i);
  }
}

function ensureSeed(world, cropId) {
  if ((world.state.seeds[cropId] ?? 0) <= 0) buySeed(world.state, cropId);
}

function plantAt(world, bedIndex, cropId) {
  ensureSeed(world, cropId);
  world.state.selectedSeed = cropId;
  world.plantSeed(bedIndex);
}

function endDay(world) {
  waterAllBeds(world);
  world.advanceDay();
}

/** Jadwal tanam hari 1-11 menuju cover Hari 12: beds multi-tahap. */
function simulateToCoverDay(world, brewTehMint = true) {
  const s = world.state;
  // Hari 1: tanam 4 tanaman awal.
  plantAt(world, 0, 'ginseng');
  plantAt(world, 1, 'bunga');
  plantAt(world, 2, 'jahe');
  plantAt(world, 3, 'kunyit');
  endDay(world); // -> Hari 2
  endDay(world); // -> Hari 3
  endDay(world); // -> Hari 4
  endDay(world); // -> Hari 5: kunyit matang
  world.harvestBed(3);
  plantAt(world, 4, 'lavender');
  plantAt(world, 11, 'lavender');
  plantAt(world, 5, 'tomat');
  endDay(world); // -> Hari 6
  endDay(world); // -> Hari 7: jahe matang
  world.harvestBed(2);
  brewRemedy(s, 'kunyit', 'jahe'); // Jamu Kunyit masuk rak
  // Penuhi pesanan yang minta Jamu Kunyit kalau ada.
  const rng = mulberry32(world.state.seed ^ 0x9e3779b9);
  for (let i = 0; i < s.orders.length; i += 1) {
    if (s.orders[i].remedyId === 'jamu-kunyit') fulfillOrder(s, i, rng);
  }
  endDay(world); // -> Hari 8: bunga matang
  plantAt(world, 10, 'mint');
  endDay(world); // -> Hari 9: tomat matang
  world.harvestBed(5);
  plantAt(world, 5, 'tomat');
  plantAt(world, 6, 'cabai');
  endDay(world); // -> Hari 10: lavender + mint matang
  world.harvestBed(10);
  world.harvestBed(11);
  if (brewTehMint) brewRemedy(s, 'mint', 'lavender'); // Teh Mint masuk rak (cover saja)
  plantAt(world, 7, 'mint');
  plantAt(world, 8, 'tomat');
  plantAt(world, 9, 'kunyit');
  endDay(world); // -> Hari 11
  plantAt(world, 2, 'mint');
  plantAt(world, 3, 'cabai');
  endDay(world); // -> Hari 12 (Musim Hujan)
  // Pagi Hari 12: tanam 2 benih terakhir, lalu restock benih dari sisa koin.
  plantAt(world, 10, 'mint');
  plantAt(world, 11, 'lavender');
  buySeed(s, 'mint');
  buySeed(s, 'mint');
  buySeed(s, 'cabai');
  waterAllBeds(world);
  s.selectedSeed = 'mint';
  s.selectedBed = 2;
  s.watering = true;
  // Tetes air beku di tengah siraman untuk cover (di bawah moncong can bed 2).
  s.droplets = [];
  for (let i = 0; i < 10; i += 1) {
    s.droplets.push({ x: 530 + (i % 5) * 7, y: 168 + Math.floor(i / 5) * 18, vy: 0, life: 99 });
  }
  s.log = 'Hari 12, Musim Hujan — hujan menyiram gratis, 5 tanaman matang siap panen!';
}

/** Jadwal tanam menuju Hari 10: tepat 4 tanaman matang bersamaan. */
function simulateToHarvestDay(world) {
  const s = world.state;
  endDay(world); // -> Hari 2
  plantAt(world, 0, 'ginseng');
  endDay(world); // -> Hari 3
  endDay(world); // -> Hari 4
  plantAt(world, 1, 'bunga');
  endDay(world); // -> Hari 5
  plantAt(world, 2, 'jahe');
  endDay(world); // -> Hari 6
  plantAt(world, 6, 'kunyit');
  plantAt(world, 7, 'tomat');
  plantAt(world, 11, 'cabai');
  endDay(world); // -> Hari 7
  plantAt(world, 8, 'cabai');
  plantAt(world, 3, 'kunyit');
  plantAt(world, 5, 'tomat');
  plantAt(world, 10, 'mint');
  endDay(world); // -> Hari 8
  plantAt(world, 9, 'mint');
  endDay(world); // -> Hari 9: mint + cabai bed 11 matang
  world.harvestBed(10);
  world.harvestBed(11);
  endDay(world); // -> Hari 10: kunyit, tomat, cabai, mint matang bersamaan
  s.selectedBed = 6;
  s.selectedSeed = 'mint';
  s.log = 'Hari 10 — 4 tanaman siap panen: Kunyit, Tomat, Cabai, Mint! Klik bed berlabel PANEN.';
  s.summary = 'Hari 9 berakhir (Hujan): panen Mint + Cabai masuk inventory.';
}

/**
 * Siapkan adegan bernama (cover, brew, seasons, harvest; nama lain = cover)
 * dan kembalikan layar yang digambar di atasnya.
 */
export function stageShot(name, world) {
  world.reset();
  if (name === 'harvest') {
    simulateToHarvestDay(world);
  } else if (name === 'seasons') {
    simulateToCoverDay(world);
    world.state.shotMode = 'seasons';
    world.state.log = 'Musim berganti tiap 7 hari — tanaman yang sama tumbuh beda di Kemarau dan Hujan.';
  } else if (name === 'brew') {
    simulateToCoverDay(world, false);
    world.state.modal = 'brew';
    world.state.brewPick = ['mint', 'lavender'];
    world.state.log = 'Panel Racik: pilih 2 bahan panen — Teh Mint butuh Mint + Lavender.';
  } else {
    simulateToCoverDay(world);
  }
  return { screen: 'play' };
}
