// Warung Senja — the game loop. A fixed-step update (60 a second) and a render
// every animation frame, over a canvas scaled to the window. Clicks go to the
// world; the cursor follows what is under the pointer; R restarts; the title
// screen waits for the first click. ?shot=<name>&seed=1 plays a deterministic
// screenshot scene instead of the title screen.

import { FIELD, STEP } from './config.js';
import { createAudio } from './audio.js';
import { ACTION_RESTART, createInput } from './input.js';
import { createRandom } from './random.js';
import { render } from './render.js';
import { applyShot } from './shots.js';
import { createWorld } from './world.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const status = document.getElementById('status');

const params = new URLSearchParams(window.location.search);
const seed = Number(params.get('seed') || '1') || 1;
const shot = params.get('shot');

const world = createWorld(seed);
const input = createInput(canvas, FIELD);
const audio = createAudio();
const random = createRandom(seed);

let lastHoveredId = null;

function resize() {
  const scale = Math.min(window.innerWidth / FIELD.width, window.innerHeight / FIELD.height);
  canvas.width = Math.round(FIELD.width * scale * window.devicePixelRatio);
  canvas.height = Math.round(FIELD.height * scale * window.devicePixelRatio);
  canvas.style.width = `${Math.round(FIELD.width * scale)}px`;
  canvas.style.height = `${Math.round(FIELD.height * scale)}px`;
  ctx.setTransform(canvas.width / FIELD.width, 0, 0, canvas.height / FIELD.height, 0, 0);
}

window.addEventListener('resize', resize);
resize();

if (shot) {
  const ok = applyShot(world, shot, audio);
  if (!ok) world.state.screen = 'title';
} else {
  world.state.screen = 'title';
}

let last = performance.now();
let acc = 0;

function frame(now) {
  const dt = Math.min(0.1, (now - last) / 1000);
  last = now;
  acc += dt;

  // Fixed-step updates.
  while (acc >= STEP) {
    world.update(STEP);
    acc -= STEP;
  }

  // Keys.
  const actions = input.takeActions();
  if (actions & ACTION_RESTART) {
    world.reset();
    if (shot) applyShot(world, shot, audio);
    else world.state.screen = 'title';
  }

  // Clicks, in logical coordinates.
  for (const click of input.takeClicks()) {
    audio.unlock();
    world.clickAt(click.x, click.y, audio);
  }

  // Hover: what hotspot or inventory item is under the pointer. The mouse only
  // counts once it has moved: a scripted screenshot scene keeps its own hover.
  const m = input.mouse();
  const s = world.state;
  if (s.screen === 'play' && input.moved()) {
    const spot = m.x >= 0 ? world.hotspotAt(m.x, m.y) : null;
    s.hovered = spot;
    const slot = m.x >= 0 ? world.inventoryAt(m.x, m.y) : null;
    s.hoveredItem = slot ? slot.id : null;
    const hoveredId = spot ? spot.id : slot ? `item:${slot.id}` : null;
    if (hoveredId !== lastHoveredId) {
      lastHoveredId = hoveredId;
      if (hoveredId) audio.hover();
    }
    canvas.style.cursor = spot || slot ? 'pointer' : 'default';
  } else if (s.screen !== 'play') {
    // Title and win screens show no hover; a play screen the mouse never
    // touched keeps the hover its screenshot scene set.
    s.hovered = null;
    s.hoveredItem = null;
    canvas.style.cursor = 'pointer';
  }

  // One fresh seeded RNG per frame keeps the stars steady.
  render(ctx, world, createRandom(seed));

  // Screen-reader status, updated only when it changes.
  const line = s.screen === 'title'
    ? 'Warung Senja. Klik untuk mulai.'
    : s.screen === 'win'
      ? `Selesai! Skor ${s.score}. Tekan R untuk bermain lagi.`
      : `${world.objective()} ${s.dialogue}`;
  if (status.textContent !== line) status.textContent = line;

  requestAnimationFrame(frame);
}

requestAnimationFrame(frame);
