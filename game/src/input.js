// Apotek Kebun — input.js
// Klik dan keyboard. Semua hit-test memakai geometri dari render.js, jadi
// yang terlihat di layar persis yang bisa diklik. Tidak ada logika aturan di sini.
import { CROPS } from './crops.js';
import { buySeed, brewRemedy, fulfillOrder } from './economy.js';
import {
  bedRectAt, seedSlotRect, harvestSlotRect, remedySlotRect, orderCardRect,
  buttonRect, shopRowRect, shopBuyRect, brewPickRect, brewButtonRect, modalCloseRect,
} from './render.js';
import { mulberry32 } from './config.js';

function inside(rect, x, y) {
  return x >= rect.x && x < rect.x + rect.w && y >= rect.y && y < rect.y + rect.h;
}

export function createInput(canvas, world) {
  const state = world.state;
  const orderRng = mulberry32(state.seed ^ 0x9e3779b9);

  function clickAt(x, y) {
    if (state.finished) {
      if (inside(buttonRect('restart'), x, y)) {
        world.reset();
        state.log = 'Kebun baru dimulai! Pilih benih, klik bed kosong untuk menanam.';
      }
      return;
    }
    if (state.modal === 'shop') {
      if (inside(modalCloseRect(), x, y)) {
        state.modal = null;
        return;
      }
      for (let i = 0; i < CROPS.length; i += 1) {
        if (inside(shopBuyRect(i), x, y) || inside(shopRowRect(i), x, y)) {
          buySeed(state, CROPS[i].id);
          return;
        }
      }
      return;
    }
    if (state.modal === 'brew') {
      if (inside(modalCloseRect(), x, y)) {
        state.modal = null;
        state.brewPick = [];
        return;
      }
      if (inside(brewButtonRect(), x, y)) {
        if (state.brewPick.length === 2) {
          brewRemedy(state, state.brewPick[0], state.brewPick[1]);
          state.brewPick = [];
        } else {
          state.log = 'Pilih 2 bahan panen dulu untuk diracik.';
        }
        return;
      }
      for (let i = 0; i < CROPS.length; i += 1) {
        if (inside(brewPickRect(i), x, y)) {
          const id = CROPS[i].id;
          if ((state.harvest[id] ?? 0) <= 0) {
            state.log = `Tidak ada panen ${CROPS[i].name} di inventory.`;
            return;
          }
          const at = state.brewPick.indexOf(id);
          if (at >= 0) state.brewPick.splice(at, 1);
          else if (state.brewPick.length < 2) state.brewPick.push(id);
          else state.brewPick = [state.brewPick[1], id];
          return;
        }
      }
      return;
    }

    for (let i = 0; i < state.beds.length; i += 1) {
      if (inside(bedRectAt(i), x, y)) {
        world.clickBed(i);
        return;
      }
    }
    for (let i = 0; i < CROPS.length; i += 1) {
      if (inside(seedSlotRect(i), x, y)) {
        state.selectedSeed = CROPS[i].id;
        state.log = `Benih dipilih: ${CROPS[i].name} — ${CROPS[i].desc}. Klik bed kosong untuk menanam.`;
        return;
      }
    }
    for (let i = 0; i < CROPS.length; i += 1) {
      if (inside(harvestSlotRect(i), x, y)) {
        const id = CROPS[i].id;
        state.log = `Panen ${CROPS[i].name}: ${state.harvest[id] ?? 0} buah. Buka Racik untuk membuat ramuan.`;
        return;
      }
    }
    for (let i = 0; i < state.orders.length; i += 1) {
      if (inside(orderCardRect(i), x, y)) {
        fulfillOrder(state, i, orderRng);
        return;
      }
    }
    if (inside(buttonRect('shop'), x, y)) {
      state.modal = 'shop';
      return;
    }
    if (inside(buttonRect('brew'), x, y)) {
      state.modal = 'brew';
      state.brewPick = [];
      return;
    }
    if (inside(buttonRect('endDay'), x, y)) {
      world.advanceDay();
    }
  }

  function keyDown(event) {
    if (event.repeat) return;
    const code = event.code;
    if (code === 'Escape') {
      state.modal = null;
      state.brewPick = [];
      return;
    }
    if (code === 'KeyT') {
      state.modal = state.modal === 'shop' ? null : 'shop';
      return;
    }
    if (code === 'KeyB') {
      state.modal = state.modal === 'brew' ? null : 'brew';
      state.brewPick = [];
      return;
    }
    if (code === 'Space' || code === 'Enter') {
      if (state.finished) world.reset();
      else if (!state.modal) world.advanceDay();
      event.preventDefault();
      return;
    }
    if (code === 'KeyR' && state.finished) {
      world.reset();
      return;
    }
    if (code.startsWith('Digit')) {
      const n = Number(code.slice(5));
      if (n >= 1 && n <= CROPS.length) {
        state.selectedSeed = CROPS[n - 1].id;
        state.log = `Benih dipilih: ${CROPS[n - 1].name}. Klik bed kosong untuk menanam.`;
      }
    }
  }

  canvas.addEventListener('pointerdown', (event) => {
    const rect = canvas.getBoundingClientRect();
    const x = (event.clientX - rect.left) * (canvas.width / rect.width);
    const y = (event.clientY - rect.top) * (canvas.height / rect.height);
    clickAt(x, y);
  });
  window.addEventListener('keydown', keyDown);

  return { clickAt, keyDown };
}
