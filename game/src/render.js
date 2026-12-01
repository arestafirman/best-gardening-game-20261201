// Apotek Kebun — render.js
// Gambar saja: state masuk, piksel keluar. Semua sprite digambar prosedural
// dari bentuk dasar canvas (bukan emoji, bukan aset luar). Layar logis 1280x800.
import { CANVAS_W, CANVAS_H, COLORS, LAYOUT } from './config.js';
import { CROPS, REMEDIES, cropById, growthStage, remedyById } from './crops.js';
import { SEASONS, WEATHERS, seasonForDay, weatherForDay } from './seasons.js';

export const SCREEN_PLAY = 'play';
export const SCREEN_OVER = 'over';

const FONT = 'system-ui, "Segoe UI", sans-serif';
const SHORT_NAMES = { mint: 'Mint', cabai: 'Cabai', kunyit: 'Kunyit', tomat: 'Tomat', lavender: 'Lavender', jahe: 'Jahe', bunga: 'Bunga', ginseng: 'Ginseng' };
const REMEDY_SHORT = { 'teh-mint': 'Teh Mint', 'salep-cabai': 'Salep', 'jamu-kunyit': 'Jamu', 'minyak-lavender': 'Minyak', 'sirup-jahe': 'Sirup', 'tonik-ginseng': 'Tonik' };

// ---- geometri yang bisa diklik (dipakai input.js juga) ----
export function bedRectAt(index) {
  const b = LAYOUT.beds;
  const col = index % b.cols;
  const row = Math.floor(index / b.cols);
  return { x: b.x + col * (b.w + b.gapX), y: b.y + row * (b.h + b.gapY), w: b.w, h: b.h };
}
export function seedSlotRect(i) {
  const p = LAYOUT.seeds;
  return { x: p.x + 15 + i * 72, y: p.y + 44, w: 66, h: 62 };
}
export function harvestSlotRect(i) {
  const p = LAYOUT.harvest;
  return { x: p.x + 24 + i * 70, y: p.y + 44, w: 56, h: 56 };
}
export function remedySlotRect(i) {
  const p = LAYOUT.harvest;
  return { x: p.x + 8 + i * 104, y: p.y + 118, w: 96, h: 44 };
}
export function orderCardRect(i) {
  const o = LAYOUT.orders;
  return { x: o.x, y: o.y + 42 + i * 134, w: o.w, h: 124 };
}
export function buttonRect(name) {
  const bar = LAYOUT.bar;
  if (name === 'shop') return { x: 16, y: bar.y + 8, w: 180, h: 52 };
  if (name === 'brew') return { x: 208, y: bar.y + 8, w: 200, h: 52 };
  if (name === 'endDay') return { x: 420, y: bar.y + 8, w: 240, h: 52 };
  if (name === 'restart') return { x: 520, y: 520, w: 240, h: 56 };
  return { x: 0, y: 0, w: 0, h: 0 };
}
export function shopRowRect(i) {
  return { x: 300, y: 170 + i * 58, w: 680, h: 50 };
}
export function shopBuyRect(i) {
  return { x: 880, y: 174 + i * 58, w: 90, h: 42 };
}
export function brewPickRect(i) {
  return { x: 280 + i * 72, y: 560, w: 64, h: 64 };
}
export function brewButtonRect() {
  return { x: 880, y: 560, w: 140, h: 64 };
}
export function modalCloseRect() {
  return { x: 948, y: 108, w: 48, h: 40 };
}

function hit(rect, x, y) {
  return x >= rect.x && x < rect.x + rect.w && y >= rect.y && y < rect.y + rect.h;
}

export function createRenderer(canvas) {
  const ctx = canvas.getContext('2d');
  canvas.width = CANVAS_W;
  canvas.height = CANVAS_H;

  function rr(x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
  }

  function text(value, x, y, size, color, align = 'left', weight = '700') {
    ctx.font = `${weight} ${size}px ${FONT}`;
    ctx.fillStyle = color;
    ctx.textAlign = align;
    ctx.textBaseline = 'alphabetic';
    ctx.fillText(value, x, y);
  }

  function leaf(x, y, len, wid, angle, color) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(angle);
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.ellipse(0, -len / 2, wid / 2, len / 2, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  function stem(x, yTop, yBase, color) {
    ctx.strokeStyle = color;
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(x, yBase);
    ctx.lineTo(x, yTop);
    ctx.stroke();
  }

  // ---- tanaman: satu siluet beda per tanaman per tahap ----
  function drawPlant(crop, stage, cx, baseY, s) {
    if (stage === 0) {
      ctx.fillStyle = '#3a2412';
      for (let i = 0; i < 3; i += 1) {
        ctx.beginPath();
        ctx.arc(cx - 16 + i * 16, baseY - 4, 4, 0, Math.PI * 2);
        ctx.fill();
      }
      return;
    }
    if (stage === 1) {
      stem(cx, baseY - 18 * s, baseY, '#4a7a44');
      leaf(cx - 6, baseY - 16 * s, 16 * s, 9 * s, -0.7, '#7fb069');
      leaf(cx + 6, baseY - 16 * s, 16 * s, 9 * s, 0.7, '#5d9b4f');
      return;
    }
    const h = 62 * s;
    if (crop.id === 'mint') {
      for (let i = -1; i <= 1; i += 1) {
        const x = cx + i * 20 * s;
        stem(x, baseY - h * 0.8, baseY, '#2f5233');
        ctx.fillStyle = i === 0 ? '#3f9e4d' : '#5d9b4f';
        for (let j = 0; j < 3; j += 1) {
          ctx.beginPath();
          ctx.arc(x + (j - 1) * 9 * s, baseY - h * (0.55 + j * 0.18), 8 * s, 0, Math.PI * 2);
          ctx.fill();
        }
      }
    } else if (crop.id === 'cabai') {
      stem(cx, baseY - h, baseY, '#2f5233');
      leaf(cx - 10, baseY - h * 0.55, 26 * s, 13 * s, -0.6, '#4a7a44');
      leaf(cx + 10, baseY - h * 0.55, 26 * s, 13 * s, 0.6, '#5d9b4f');
      ctx.fillStyle = '#c0392b';
      for (let i = 0; i < 3; i += 1) {
        const x = cx - 18 * s + i * 18 * s;
        const y = baseY - h * (0.35 + (i % 2) * 0.2);
        ctx.beginPath();
        ctx.moveTo(x, y);
        ctx.quadraticCurveTo(x + 8 * s, y + 14 * s, x + 2 * s, y + 24 * s);
        ctx.quadraticCurveTo(x - 6 * s, y + 12 * s, x, y);
        ctx.fill();
      }
    } else if (crop.id === 'kunyit') {
      for (let i = -1; i <= 1; i += 1) {
        leaf(cx + i * 18 * s, baseY - h * 0.5, 44 * s, 16 * s, i * 0.5 - 0.2, i === 0 ? '#5d9b4f' : '#7fb069');
      }
      ctx.fillStyle = '#e67e22';
      for (let i = 0; i < 3; i += 1) {
        ctx.beginPath();
        ctx.arc(cx - 12 + i * 12, baseY - 5, 6 * s, 0, Math.PI * 2);
        ctx.fill();
      }
    } else if (crop.id === 'tomat') {
      stem(cx, baseY - h * 0.85, baseY, '#2f5233');
      leaf(cx - 14, baseY - h * 0.5, 30 * s, 15 * s, -0.7, '#4a7a44');
      leaf(cx + 14, baseY - h * 0.5, 30 * s, 15 * s, 0.7, '#4a7a44');
      leaf(cx, baseY - h * 0.7, 28 * s, 14 * s, 0, '#5d9b4f');
      ctx.fillStyle = '#d35400';
      for (let i = 0; i < 3; i += 1) {
        ctx.beginPath();
        ctx.arc(cx - 16 * s + i * 16 * s, baseY - h * (0.25 + (i % 2) * 0.15), 9 * s, 0, Math.PI * 2);
        ctx.fill();
      }
    } else if (crop.id === 'lavender') {
      for (let i = -1; i <= 1; i += 1) {
        const x = cx + i * 16 * s;
        stem(x, baseY - h * 0.75, baseY, '#4a7a44');
        ctx.fillStyle = '#8e6cc8';
        for (let j = 0; j < 4; j += 1) {
          ctx.beginPath();
          ctx.arc(x, baseY - h * (0.78 + j * 0.06), 5 * s, 0, Math.PI * 2);
          ctx.fill();
        }
      }
    } else if (crop.id === 'jahe') {
      ctx.fillStyle = '#b08954';
      for (let i = -2; i <= 2; i += 1) {
        const x = cx + i * 12 * s;
        ctx.beginPath();
        ctx.moveTo(x - 4 * s, baseY);
        ctx.lineTo(x, baseY - h * (0.8 + (Math.abs(i) % 2) * 0.2));
        ctx.lineTo(x + 4 * s, baseY);
        ctx.closePath();
        ctx.fill();
      }
    } else if (crop.id === 'bunga') {
      stem(cx, baseY - h, baseY, '#2f5233');
      leaf(cx - 12, baseY - h * 0.4, 30 * s, 14 * s, -0.7, '#4a7a44');
      leaf(cx + 12, baseY - h * 0.4, 30 * s, 14 * s, 0.7, '#4a7a44');
      const fx = cx;
      const fy = baseY - h - 12 * s;
      ctx.fillStyle = '#f1c40f';
      for (let i = 0; i < 10; i += 1) {
        const a = (i / 10) * Math.PI * 2;
        ctx.beginPath();
        ctx.ellipse(fx + Math.cos(a) * 20 * s, fy + Math.sin(a) * 20 * s, 12 * s, 6 * s, a, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.fillStyle = '#6b4423';
      ctx.beginPath();
      ctx.arc(fx, fy, 13 * s, 0, Math.PI * 2);
      ctx.fill();
    } else if (crop.id === 'ginseng') {
      stem(cx, baseY - h * 0.7, baseY, '#2f5233');
      for (let i = -2; i <= 2; i += 1) {
        leaf(cx + i * 12 * s, baseY - h * 0.7, 30 * s, 12 * s, i * 0.45, '#7fb069');
      }
      ctx.fillStyle = '#c0392b';
      for (let i = 0; i < 3; i += 1) {
        ctx.beginPath();
        ctx.arc(cx - 10 + i * 10, baseY - h * 0.85, 3.5 * s, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  }

  function drawWeatherIcon(kind, x, y, s) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(s, s);
    if (kind === 'sun') {
      ctx.fillStyle = '#e9b44c';
      ctx.beginPath();
      ctx.arc(0, 0, 12, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#e9b44c';
      ctx.lineWidth = 3;
      for (let i = 0; i < 8; i += 1) {
        const a = (i / 8) * Math.PI * 2;
        ctx.beginPath();
        ctx.moveTo(Math.cos(a) * 17, Math.sin(a) * 17);
        ctx.lineTo(Math.cos(a) * 23, Math.sin(a) * 23);
        ctx.stroke();
      }
    } else {
      ctx.fillStyle = '#8fa3b0';
      ctx.beginPath();
      ctx.arc(-10, 2, 9, 0, Math.PI * 2);
      ctx.arc(0, -4, 11, 0, Math.PI * 2);
      ctx.arc(10, 2, 9, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillRect(-19, 2, 38, 8);
      if (kind === 'rain' || kind === 'drizzle') {
        ctx.fillStyle = '#3f88c5';
        const drops = kind === 'rain' ? 4 : 2;
        for (let i = 0; i < drops; i += 1) {
          ctx.beginPath();
          ctx.arc(-13 + i * 9, 18, 2.5, 0, Math.PI * 2);
          ctx.fill();
        }
      }
    }
    ctx.restore();
  }

  function drawCoin(x, y, r) {
    ctx.fillStyle = '#e9b44c';
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#c98f2e';
    ctx.lineWidth = 2;
    ctx.stroke();
    text('K', x, y + 5, r, '#7a5a10', 'center');
  }

  function drawTopBar(state) {
    ctx.fillStyle = COLORS.leafDark;
    ctx.fillRect(0, 0, CANVAS_W, LAYOUT.topH);
    text('APOTEK KEBUN', 18, 34, 28, '#f6ead2');
    text('Kebun Herbal Desa', 18, 54, 14, '#cfe0b8');
    // Kalender musim: 4 chip + hari + cuaca.
    let x = 320;
    for (const season of SEASONS) {
      const current = season.name === seasonForDay(state.day).name;
      ctx.fillStyle = current ? season.color : '#3a5a3c';
      rr(x, 14, 108, 36, 8);
      ctx.fill();
      if (current) {
        ctx.strokeStyle = '#f6ead2';
        ctx.lineWidth = 2;
        ctx.stroke();
      }
      text(season.name, x + 54, 38, 15, current ? COLORS.ink : '#dfe9cf', 'center');
      x += 116;
    }
    const weatherKey = weatherForDay(state.seed, state.day);
    const weather = WEATHERS[weatherKey];
    text(`Hari ${state.day}`, 800, 38, 18, '#f6ead2', 'left');
    drawWeatherIcon(weather.icon, 920, 32, 0.9);
    text(weather.label, 942, 38, 16, '#f6ead2');
    drawCoin(1062, 32, 13);
    text(String(state.coins), 1082, 38, 18, '#f6ead2');
    ctx.fillStyle = '#e9b44c';
    ctx.beginPath();
    ctx.moveTo(1160, 20);
    ctx.lineTo(1164, 29);
    ctx.lineTo(1174, 29);
    ctx.lineTo(1166, 35);
    ctx.lineTo(1169, 44);
    ctx.lineTo(1160, 39);
    ctx.lineTo(1151, 44);
    ctx.lineTo(1154, 35);
    ctx.lineTo(1146, 29);
    ctx.lineTo(1156, 29);
    ctx.closePath();
    ctx.fill();
    text(String(state.reputation), 1182, 38, 18, '#f6ead2');
  }

  function drawBeds(state) {
    for (let i = 0; i < state.beds.length; i += 1) {
      const bed = state.beds[i];
      const r = bedRectAt(i);
      const selected = state.selectedBed === i;
      ctx.fillStyle = selected ? COLORS.terra : '#8a5a33';
      rr(r.x, r.y, r.w, r.h, 10);
      ctx.fill();
      const dry = bed.cropId && bed.moisture <= 30;
      ctx.fillStyle = dry ? COLORS.soilDry : COLORS.soil;
      rr(r.x + 8, r.y + 30, r.w - 16, r.h - 56, 6);
      ctx.fill();
      if (dry) {
        ctx.strokeStyle = '#5a3a1a';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(r.x + 30, r.y + 50);
        ctx.lineTo(r.x + 60, r.y + 70);
        ctx.lineTo(r.x + 50, r.y + 90);
        ctx.moveTo(r.x + 130, r.y + 45);
        ctx.lineTo(r.x + 110, r.y + 75);
        ctx.stroke();
      }
      if (!bed.cropId) {
        text(`Bed ${i + 1}`, r.x + 14, r.y + 22, 15, '#f6ead2');
        text('Klik: tanam', r.x + r.w / 2, r.y + 78, 15, '#d9c39a', 'center');
      } else {
        const crop = cropById(bed.cropId);
        const stageNum = growthStage(bed.daysGrown, crop.growDays);
        text(SHORT_NAMES[crop.id], r.x + 14, r.y + 22, 15, '#f6ead2');
        drawPlant(crop, stageNum, r.x + r.w / 2, r.y + r.h - 30, stageNum === 2 ? 0.75 : 1);
        if (bed.daysGrown >= crop.growDays) {
          ctx.fillStyle = COLORS.terra;
          rr(r.x + r.w - 86, r.y + 6, 78, 22, 11);
          ctx.fill();
          text('PANEN!', r.x + r.w - 47, r.y + 22, 14, '#fff8e7', 'center');
        } else if (dry) {
          ctx.fillStyle = COLORS.danger;
          rr(r.x + r.w - 86, r.y + 6, 78, 22, 11);
          ctx.fill();
          text('KERING!', r.x + r.w - 47, r.y + 22, 14, '#fff8e7', 'center');
        }
      }
      // Bilah kelembapan tanah + hari tumbuh.
      ctx.fillStyle = '#3a2412';
      rr(r.x + 10, r.y + r.h - 20, 84, 12, 6);
      ctx.fill();
      ctx.fillStyle = COLORS.water;
      rr(r.x + 10, r.y + r.h - 20, Math.max(12, Math.round(84 * bed.moisture / 100)), 12, 6);
      ctx.fill();
      text(bed.cropId ? `${Math.round(bed.moisture)}% ${bed.daysGrown}/${cropById(bed.cropId).growDays}` : `${Math.round(bed.moisture)}%`, r.x + 100, r.y + r.h - 9, 14, COLORS.ink);
    }
  }

  function drawGardener(state) {
    const bed = state.beds[state.selectedBed];
    if (!bed) return;
    const r = bedRectAt(state.selectedBed);
    // Berdiri di atas tanah bed aktif (kaki di dasar tanah, kepala tetap di dalam bed).
    const x = r.x + r.w - 40;
    const feetY = r.y + r.h - 34;
    // Badan tukang kebun.
    ctx.fillStyle = COLORS.leaf;
    rr(x - 13, feetY - 46, 26, 34, 8);
    ctx.fill();
    // Kepala + topi jerami.
    ctx.fillStyle = '#e8b98a';
    ctx.beginPath();
    ctx.arc(x, feetY - 54, 10, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = COLORS.gold;
    ctx.beginPath();
    ctx.ellipse(x, feetY - 61, 19, 5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#c98f2e';
    ctx.beginPath();
    ctx.arc(x, feetY - 61, 9, Math.PI, 0);
    ctx.fill();
    // Lengan + watering can terakota di tangan, moncong mengarah ke tanaman.
    ctx.strokeStyle = '#e8b98a';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(x - 9, feetY - 38);
    ctx.lineTo(x - 26, feetY - 26);
    ctx.stroke();
    ctx.fillStyle = COLORS.terra;
    rr(x - 46, feetY - 36, 24, 18, 4);
    ctx.fill();
    ctx.strokeStyle = COLORS.terraDark;
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(x - 46, feetY - 30);
    ctx.lineTo(x - 58, feetY - 18);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(x - 22, feetY - 30);
    ctx.arc(x - 18, feetY - 27, 6, Math.PI * 1.5, Math.PI * 0.5);
    ctx.stroke();
    // Tetes air saat menyiram.
    if (state.watering || state.droplets.length > 0) {
      ctx.fillStyle = COLORS.water;
      for (const drop of state.droplets) {
        ctx.beginPath();
        ctx.ellipse(drop.x, drop.y, 3, 6, 0, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  }

  function drawOrders(state) {
    const o = LAYOUT.orders;
    ctx.fillStyle = COLORS.panel;
    rr(o.x, o.y, o.w, o.h, 12);
    ctx.fill();
    ctx.strokeStyle = COLORS.panelEdge;
    ctx.lineWidth = 2;
    ctx.stroke();
    text('PESANAN WARGA', o.x + 16, o.y + 28, 18, COLORS.leafDark);
    for (let i = 0; i < state.orders.length; i += 1) {
      const order = state.orders[i];
      const remedy = remedyById(order.remedyId);
      const r = orderCardRect(i);
      const owned = (state.remedies[order.remedyId] ?? 0) > 0;
      ctx.fillStyle = owned ? '#e6f0d8' : '#fdf3dd';
      rr(r.x, r.y, r.w, r.h, 10);
      ctx.fill();
      ctx.strokeStyle = owned ? COLORS.leaf : COLORS.panelEdge;
      ctx.lineWidth = owned ? 3 : 2;
      ctx.stroke();
      text(order.villager, r.x + 14, r.y + 26, 17, COLORS.ink);
      text(remedy.name, r.x + 14, r.y + 52, 16, COLORS.terraDark);
      text(`Bayaran: ${order.reward} koin`, r.x + 14, r.y + 78, 15, COLORS.muted);
      text(`Tenggat: Hari ${order.deadlineDay}`, r.x + 14, r.y + 102, 15, COLORS.muted);
      if (owned) {
        ctx.fillStyle = COLORS.leaf;
        rr(r.x + r.w - 96, r.y + 12, 82, 26, 13);
        ctx.fill();
        text('SIAP!', r.x + r.w - 55, r.y + 31, 14, '#fff8e7', 'center');
        text('Klik: serahkan', r.x + r.w - 14, r.y + 102, 14, COLORS.leaf, 'right');
      } else {
        text('Butuh 1 ' + remedy.name, r.x + r.w - 14, r.y + 102, 14, COLORS.danger, 'right');
      }
    }
  }

  function drawSeedPanel(state) {
    const p = LAYOUT.seeds;
    ctx.fillStyle = COLORS.panel;
    rr(p.x, p.y, p.w, p.h, 12);
    ctx.fill();
    ctx.strokeStyle = COLORS.panelEdge;
    ctx.lineWidth = 2;
    ctx.stroke();
    text('BENIH — klik untuk memilih, lalu klik bed kosong', p.x + 16, p.y + 28, 16, COLORS.leafDark);
    for (let i = 0; i < CROPS.length; i += 1) {
      const crop = CROPS[i];
      const r = seedSlotRect(i);
      const selected = state.selectedSeed === crop.id;
      const count = state.seeds[crop.id] ?? 0;
      ctx.fillStyle = count > 0 ? '#fdf3dd' : '#e8dcc0';
      rr(r.x, r.y, r.w, r.h, 10);
      ctx.fill();
      ctx.strokeStyle = selected ? COLORS.terra : COLORS.panelEdge;
      ctx.lineWidth = selected ? 3 : 2;
      ctx.stroke();
      ctx.fillStyle = crop.color;
      ctx.beginPath();
      ctx.arc(r.x + r.w / 2, r.y + 24, 15, 0, Math.PI * 2);
      ctx.fill();
      text(crop.name[0], r.x + r.w / 2, r.y + 30, 16, '#fff8e7', 'center');
      text(String(count), r.x + r.w - 6, r.y + r.h - 6, 16, count > 0 ? COLORS.ink : COLORS.danger, 'right');
      text(SHORT_NAMES[crop.id], r.x + r.w / 2, r.y + r.h + 18, 14, COLORS.ink, 'center');
      text(`${crop.price} K`, r.x + r.w / 2, r.y + r.h + 36, 14, COLORS.muted, 'center');
    }
  }

  function drawHarvestPanel(state) {
    const p = LAYOUT.harvest;
    ctx.fillStyle = COLORS.panel;
    rr(p.x, p.y, p.w, p.h, 12);
    ctx.fill();
    ctx.strokeStyle = COLORS.panelEdge;
    ctx.lineWidth = 2;
    ctx.stroke();
    text('HASIL PANEN', p.x + 16, p.y + 28, 16, COLORS.leafDark);
    for (let i = 0; i < CROPS.length; i += 1) {
      const crop = CROPS[i];
      const r = harvestSlotRect(i);
      const count = state.harvest[crop.id] ?? 0;
      ctx.fillStyle = count > 0 ? '#fdf3dd' : '#efe4c8';
      rr(r.x, r.y, r.w, r.h, 9);
      ctx.fill();
      ctx.strokeStyle = state.brewPick.includes(crop.id) ? COLORS.terra : COLORS.panelEdge;
      ctx.lineWidth = state.brewPick.includes(crop.id) ? 3 : 1;
      ctx.stroke();
      ctx.fillStyle = crop.color;
      ctx.beginPath();
      ctx.arc(r.x + r.w / 2, r.y + 22, 13, 0, Math.PI * 2);
      ctx.fill();
      text(crop.name[0], r.x + r.w / 2, r.y + 27, 15, '#fff8e7', 'center');
      text(String(count), r.x + r.w - 4, r.y + r.h - 4, 15, count > 0 ? COLORS.ink : COLORS.muted, 'right');
    }
    text('RAK RAMUAN', p.x + 16, p.y + 116, 16, COLORS.leafDark);
    for (let i = 0; i < REMEDIES.length; i += 1) {
      const remedy = REMEDIES[i];
      const r = remedySlotRect(i);
      const count = state.remedies[remedy.id] ?? 0;
      ctx.fillStyle = count > 0 ? '#e6f0d8' : '#efe4c8';
      rr(r.x, r.y, r.w, r.h, 8);
      ctx.fill();
      ctx.strokeStyle = COLORS.panelEdge;
      ctx.lineWidth = 1;
      ctx.stroke();
      text(REMEDY_SHORT[remedy.id], r.x + r.w / 2, r.y + 18, 14, count > 0 ? COLORS.ink : COLORS.muted, 'center');
      text(`x${count}`, r.x + r.w / 2, r.y + 36, 14, count > 0 ? COLORS.ink : COLORS.muted, 'center');
    }
  }

  function drawBottomBar(state) {
    const bar = LAYOUT.bar;
    const shopBtn = buttonRect('shop');
    const brewBtn = buttonRect('brew');
    const endBtn = buttonRect('endDay');
    for (const [rect, label, color] of [
      [shopBtn, 'Toko Benih (T)', COLORS.leaf],
      [brewBtn, 'Racik Ramuan (B)', COLORS.leafDark],
      [endBtn, 'Akhiri Hari (Spasi)', COLORS.terra],
    ]) {
      ctx.fillStyle = color;
      rr(rect.x, rect.y, rect.w, rect.h, 10);
      ctx.fill();
      text(label, rect.x + rect.w / 2, rect.y + 34, 17, '#fff8e7', 'center');
    }
    const selected = cropById(state.selectedSeed);
    text(selected ? `Benih dipilih: ${selected.name} — ${selected.desc}` : 'Pilih benih di bawah', 690, bar.y + 42, 15, COLORS.muted);
    ctx.fillStyle = COLORS.panel;
    rr(16, bar.y + 68, CANVAS_W - 32, 24, 6);
    ctx.fill();
    text(state.log, 28, bar.y + 86, 15, COLORS.ink);
  }

  function drawSeasonSplit(state) {
    const b = LAYOUT.beds;
    const half = { w: (b.w * b.cols + b.gapX * 3 - 12) / 2, h: b.h * b.rows + b.gapY * 2 };
    // Kiri: Kemarau kering, Hari 3. Kanan: Hujan subur, Hari 12.
    const scenes = [
      { x: b.x, title: 'KEMARAU · Hari 3', sub: 'Tanah retak, lembap 15% — siram tiap hari', dry: true, crop: cropById('cabai'), stage: 1, moisture: 15 },
      { x: b.x + half.w + 12, title: 'HUJAN · Hari 12', sub: 'Hujan menyiram gratis, lembap 90% — panen x2', dry: false, crop: cropById('bunga'), stage: 3, moisture: 90 },
    ];
    for (const scene of scenes) {
      ctx.fillStyle = COLORS.panel;
      rr(scene.x, b.y, half.w, half.h, 12);
      ctx.fill();
      ctx.strokeStyle = COLORS.panelEdge;
      ctx.lineWidth = 2;
      ctx.stroke();
      text(scene.title, scene.x + 20, b.y + 34, 20, COLORS.leafDark);
      text(scene.sub, scene.x + 20, b.y + 58, 15, COLORS.muted);
      ctx.fillStyle = scene.dry ? COLORS.soilDry : COLORS.soil;
      rr(scene.x + 20, b.y + 80, half.w - 40, half.h - 150, 10);
      ctx.fill();
      if (scene.dry) {
        ctx.strokeStyle = '#5a3a1a';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(scene.x + 60, b.y + 120);
        ctx.lineTo(scene.x + 110, b.y + 180);
        ctx.lineTo(scene.x + 90, b.y + 240);
        ctx.moveTo(scene.x + 260, b.y + 110);
        ctx.lineTo(scene.x + 220, b.y + 190);
        ctx.stroke();
      } else {
        ctx.fillStyle = '#3f88c5';
        for (let i = 0; i < 8; i += 1) {
          ctx.beginPath();
          ctx.ellipse(scene.x + 60 + i * 40, b.y + 100 + (i % 2) * 30, 3, 7, 0, 0, Math.PI * 2);
          ctx.fill();
        }
      }
      const cx = scene.x + half.w / 2;
      const baseY = b.y + half.h - 90;
      drawPlant(scene.crop, scene.stage, cx - 70, baseY, 1.6);
      drawPlant(cropById('mint'), scene.dry ? 1 : 3, cx + 80, baseY, 1.6);
      ctx.fillStyle = '#3a2412';
      rr(scene.x + 20, b.y + half.h - 52, 220, 14, 7);
      ctx.fill();
      ctx.fillStyle = COLORS.water;
      rr(scene.x + 20, b.y + half.h - 52, Math.round(220 * scene.moisture / 100), 14, 7);
      ctx.fill();
      text(`Lembap ${scene.moisture}%`, scene.x + 252, b.y + half.h - 40, 15, COLORS.ink);
    }
  }

  function drawModalBackdrop() {
    ctx.fillStyle = 'rgba(43,33,24,0.55)';
    ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);
  }

  function drawShop(state) {
    drawModalBackdrop();
    ctx.fillStyle = COLORS.panel;
    rr(260, 96, 760, 560, 14);
    ctx.fill();
    ctx.strokeStyle = COLORS.terra;
    ctx.lineWidth = 3;
    ctx.stroke();
    text('TOKO BENIH', 300, 140, 24, COLORS.leafDark);
    text(`Koin: ${state.coins}`, 900, 140, 18, COLORS.ink, 'right');
    text('Klik BELI untuk membeli 1 benih. Esc / X untuk tutup.', 300, 164, 15, COLORS.muted);
    for (let i = 0; i < CROPS.length; i += 1) {
      const crop = CROPS[i];
      const r = shopRowRect(i);
      ctx.fillStyle = '#fdf3dd';
      rr(r.x, r.y, r.w, r.h, 8);
      ctx.fill();
      ctx.fillStyle = crop.color;
      ctx.beginPath();
      ctx.arc(r.x + 26, r.y + 25, 14, 0, Math.PI * 2);
      ctx.fill();
      text(crop.name[0], r.x + 26, r.y + 30, 15, '#fff8e7', 'center');
      text(crop.name, r.x + 52, r.y + 30, 17, COLORS.ink);
      text(`Panen ${crop.growDays} hari · Favorit: ${crop.season}`, r.x + 220, r.y + 30, 15, COLORS.muted);
      text(`${crop.price} koin`, r.x + 520, r.y + 30, 16, COLORS.ink);
      const buy = shopBuyRect(i);
      ctx.fillStyle = state.coins >= crop.price ? COLORS.leaf : '#b8ab8d';
      rr(buy.x, buy.y, buy.w, buy.h, 8);
      ctx.fill();
      text('BELI', buy.x + buy.w / 2, buy.y + 28, 16, '#fff8e7', 'center');
    }
    const close = modalCloseRect();
    ctx.fillStyle = COLORS.danger;
    rr(close.x, close.y, close.w, close.h, 8);
    ctx.fill();
    text('X', close.x + close.w / 2, close.y + 28, 18, '#fff8e7', 'center');
  }

  function drawBrew(state) {
    drawModalBackdrop();
    ctx.fillStyle = COLORS.panel;
    rr(240, 96, 800, 580, 14);
    ctx.fill();
    ctx.strokeStyle = COLORS.terra;
    ctx.lineWidth = 3;
    ctx.stroke();
    text('RACIK RAMUAN', 280, 140, 24, COLORS.leafDark);
    text('Pilih 2 bahan panen, lalu tekan RACIK.', 280, 164, 15, COLORS.muted);
    for (let i = 0; i < REMEDIES.length; i += 1) {
      const remedy = REMEDIES[i];
      const y = 180 + i * 52;
      ctx.fillStyle = '#fdf3dd';
      rr(280, y, 720, 44, 8);
      ctx.fill();
      text(remedy.name, 296, y + 28, 17, COLORS.ink);
      const needNames = remedy.needs.map((id) => cropById(id).name).join(' + ');
      text(needNames, 520, y + 28, 15, COLORS.muted);
      text(`Nilai ${remedy.value} koin`, 900, y + 28, 15, COLORS.ink, 'right');
    }
    text('Bahan yang dipilih:', 280, 552, 16, COLORS.leafDark);
    for (let i = 0; i < CROPS.length; i += 1) {
      const crop = CROPS[i];
      const r = brewPickRect(i);
      const count = state.harvest[crop.id] ?? 0;
      const picked = state.brewPick.includes(crop.id);
      ctx.fillStyle = picked ? '#e6f0d8' : '#fdf3dd';
      rr(r.x, r.y, r.w, r.h, 9);
      ctx.fill();
      ctx.strokeStyle = picked ? COLORS.terra : COLORS.panelEdge;
      ctx.lineWidth = picked ? 3 : 1;
      ctx.stroke();
      ctx.fillStyle = crop.color;
      ctx.beginPath();
      ctx.arc(r.x + r.w / 2, r.y + 24, 14, 0, Math.PI * 2);
      ctx.fill();
      text(crop.name[0], r.x + r.w / 2, r.y + 29, 15, '#fff8e7', 'center');
      text(String(count), r.x + r.w - 4, r.y + r.h - 4, 15, COLORS.ink, 'right');
    }
    const btn = brewButtonRect();
    ctx.fillStyle = COLORS.terra;
    rr(btn.x, btn.y, btn.w, btn.h, 10);
    ctx.fill();
    text('RACIK', btn.x + btn.w / 2, btn.y + 40, 18, '#fff8e7', 'center');
    const close = modalCloseRect();
    ctx.fillStyle = COLORS.danger;
    rr(close.x, close.y, close.w, close.h, 8);
    ctx.fill();
    text('X', close.x + close.w / 2, close.y + 28, 18, '#fff8e7', 'center');
    if (state.brewPick.length > 0) {
      const names = state.brewPick.map((id) => cropById(id).name).join(' + ');
      text(`Dipilih: ${names}`, 280, 648, 15, COLORS.muted);
    }
  }

  function drawFinished(state) {
    ctx.fillStyle = 'rgba(43,33,24,0.55)';
    ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);
    ctx.fillStyle = COLORS.panel;
    rr(340, 200, 600, 380, 14);
    ctx.fill();
    ctx.strokeStyle = COLORS.terra;
    ctx.lineWidth = 3;
    ctx.stroke();
    text('PANEN RAYA SELESAI!', 640, 280, 30, COLORS.leafDark, 'center');
    text('28 hari merawat Apotek Kebun.', 640, 320, 17, COLORS.muted, 'center');
    text(`Koin akhir: ${state.coins}`, 640, 370, 19, COLORS.ink, 'center');
    text(`Reputasi: ${state.reputation} warga terbantu`, 640, 404, 19, COLORS.ink, 'center');
    const totalHarvest = Object.values(state.harvest).reduce((a, b) => a + b, 0);
    const totalRemedies = Object.values(state.remedies).reduce((a, b) => a + b, 0);
    text(`Panen tersimpan: ${totalHarvest} · Ramuan: ${totalRemedies}`, 640, 438, 19, COLORS.ink, 'center');
    const btn = buttonRect('restart');
    ctx.fillStyle = COLORS.terra;
    rr(btn.x, btn.y, btn.w, btn.h, 10);
    ctx.fill();
    text('Main Lagi (R)', btn.x + btn.w / 2, btn.y + 36, 18, '#fff8e7', 'center');
  }

  function draw(state) {
    ctx.fillStyle = COLORS.bg;
    ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);
    drawTopBar(state);
    if (state.shotMode === 'seasons') drawSeasonSplit(state);
    else {
      drawBeds(state);
      drawGardener(state);
    }
    drawOrders(state);
    drawSeedPanel(state);
    drawHarvestPanel(state);
    drawBottomBar(state);
    if (state.modal === 'shop') drawShop(state);
    else if (state.modal === 'brew') drawBrew(state);
    if (state.finished) drawFinished(state);
  }

  return { draw };
}
