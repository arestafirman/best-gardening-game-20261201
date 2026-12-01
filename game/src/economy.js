// Apotek Kebun — economy.js
// Koin, toko benih, racik ramuan, dan pesanan warga. Tidak ada gambar di sini.
import { CROPS, REMEDIES, VILLAGERS, cropById, findRemedy, remedyById } from './crops.js';

/** Satu pesanan warga baru: ramuan acak, bayaran = nilai ramuan + bonus reputasi. */
export function makeOrder(rng, day) {
  const remedy = REMEDIES[Math.floor(rng() * REMEDIES.length)];
  const villager = VILLAGERS[Math.floor(rng() * VILLAGERS.length)];
  const reward = remedy.value + 8 + Math.floor(rng() * 10);
  return {
    villager,
    remedyId: remedy.id,
    reward,
    deadlineDay: day + 3 + Math.floor(rng() * 3),
  };
}

/** Beli 1 benih di toko. */
export function buySeed(state, cropId) {
  const crop = cropById(cropId);
  if (!crop) return 'Benih tidak dikenal.';
  if (state.coins < crop.price) return `Koin kurang — ${crop.name} harganya ${crop.price} koin.`;
  state.coins -= crop.price;
  state.seeds[cropId] = (state.seeds[cropId] ?? 0) + 1;
  state.log = `Beli benih ${crop.name} (${crop.price} koin). Sisa koin ${state.coins}.`;
  return state.log;
}

/** Racik ramuan dari dua hasil panen yang dipilih di panel racik. */
export function brewRemedy(state, firstCropId, secondCropId) {
  const remedy = findRemedy(firstCropId, secondCropId);
  if (!remedy) {
    const a = cropById(firstCropId)?.name ?? '?';
    const b = cropById(secondCropId)?.name ?? '?';
    return `${a} + ${b} belum jadi ramuan apa-apa. Cek resep di panel Racik.`;
  }
  if ((state.harvest[firstCropId] ?? 0) <= 0 || (state.harvest[secondCropId] ?? 0) <= 0) {
    return `Bahan kurang untuk ${remedy.name}.`;
  }
  state.harvest[firstCropId] -= 1;
  state.harvest[secondCropId] -= 1;
  state.remedies[remedy.id] = (state.remedies[remedy.id] ?? 0) + 1;
  state.log = `Meracik ${remedy.name}! ${cropById(firstCropId).name} + ${cropById(secondCropId).name} -> 1 ${remedy.name}.`;
  return state.log;
}

/** Penuhi pesanan warga: ramuan diserahkan, koin + reputasi masuk. */
export function fulfillOrder(state, orderIndex, rng) {
  const order = state.orders[orderIndex];
  if (!order) return 'Pesanan tidak ada.';
  const remedy = remedyById(order.remedyId);
  if ((state.remedies[order.remedyId] ?? 0) <= 0) {
    return `${order.villager} minta ${remedy.name} — racik dulu dari hasil panen.`;
  }
  state.remedies[order.remedyId] -= 1;
  state.coins += order.reward;
  state.reputation += 1;
  state.orders[orderIndex] = makeOrder(rng, state.day);
  state.log = `${order.villager} senang! ${remedy.name} diserahkan, +${order.reward} koin, reputasi +1.`;
  return state.log;
}

export { CROPS };
