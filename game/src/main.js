// Apotek Kebun — main.js
// Boot dan satu loop: input dibaca tiap frame, animasi tetes air jalan,
// renderer menggambar state. ?seed=N menetapkan dunia; ?shot=cover|brew|
// seasons|harvest (dengan &seed=N) menyiapkan adegan itu, menggambarnya dua
// kali lalu menandai window.__shotReady untuk screenshot.
import { CANVAS_W, CANVAS_H } from './config.js';
import { createWorld } from './world.js';
import { createInput } from './input.js';
import { createRenderer } from './render.js';
import { stageShot } from './shots.js';

const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');
const seedParam = Number.parseInt(params.get('seed') ?? '', 10);
const seed = Number.isInteger(seedParam) ? seedParam : Math.floor(Math.random() * 4294967296);

const canvas = document.getElementById('game');
const status = document.getElementById('status');
const world = createWorld(seed);
const renderer = createRenderer(canvas);
// Hook untuk playtest otomatis (dan debug): dunia + state yang sama dipakai UI.
window.__world = world;
window.__state = world.state;

function fitCanvas() {
  const scale = Math.min(window.innerWidth / CANVAS_W, window.innerHeight / CANVAS_H);
  canvas.style.width = `${Math.floor(CANVAS_W * scale)}px`;
  canvas.style.height = `${Math.floor(CANVAS_H * scale)}px`;
}

function announce(message) {
  status.textContent = message;
}

function runShot(name) {
  stageShot(name, world);
  let painted = 0;
  function paint() {
    renderer.draw(world.state);
    painted += 1;
    if (painted < 2) requestAnimationFrame(paint);
    else window.__shotReady = true;
  }
  requestAnimationFrame(paint);
}

function runGame() {
  createInput(canvas, world);
  let last = performance.now();
  function frame(now) {
    requestAnimationFrame(frame);
    const dt = Math.min((now - last) / 1000, 0.25);
    last = now;
    world.tickFx(dt);
    renderer.draw(world.state);
  }
  window.addEventListener('resize', fitCanvas);
  fitCanvas();
  announce('Apotek Kebun. Pilih benih, klik bed kosong untuk menanam, siram, panen, racik ramuan.');
  requestAnimationFrame(frame);
}

if (shot) {
  fitCanvas();
  runShot(shot);
} else {
  runGame();
}
