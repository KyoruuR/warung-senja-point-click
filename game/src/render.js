// Warung Senja — every pixel the game paints. One canvas, one fixed 1280x720
// logical field, scaled to the window. The scene is drawn fresh each frame from
// the world's state: the lantern's glow, the steam, the cat's blink and the
// dialogue bar all answer what the player has done. No image files: the whole
// painting is vector shapes, so the game loads nothing over the network.

import { FIELD, FONT, FONT_DISPLAY, PALETTE } from './config.js';

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function ellipse(ctx, x, y, rx, ry) {
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
  ctx.fill();
}

function text(ctx, str, x, y, size, color, align, font, weight) {
  ctx.fillStyle = color;
  ctx.font = `${weight || ''} ${size}px ${font || FONT}`.trim();
  ctx.textAlign = align || 'left';
  ctx.textBaseline = 'alphabetic';
  ctx.fillText(str, x, y);
}

/** Word-wrap a string into lines that fit maxWidth, at the current font. */
function wrapText(ctx, str, maxWidth) {
  const words = str.split(' ');
  const lines = [];
  let line = '';
  for (const word of words) {
    const test = line ? `${line} ${word}` : word;
    if (ctx.measureText(test).width > maxWidth && line) {
      lines.push(line);
      line = word;
    } else line = test;
  }
  if (line) lines.push(line);
  return lines;
}

function drawSky(ctx, s, random) {
  const g = ctx.createLinearGradient(0, 0, 0, 560);
  g.addColorStop(0, PALETTE.skyTop);
  g.addColorStop(0.55, PALETTE.skyMid);
  g.addColorStop(1, PALETTE.skyLow);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, FIELD.width, 560);
  // Stars, seeded so the same seed paints the same sky.
  ctx.fillStyle = PALETTE.stars;
  for (let i = 0; i < 90; i += 1) {
    const x = random() * FIELD.width;
    const y = random() * 260;
    const r = 0.6 + random() * 1.4;
    const tw = 0.4 + 0.6 * Math.abs(Math.sin(s.time * 0.8 + i));
    ctx.globalAlpha = tw;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
  // Moon with a soft halo.
  const glow = ctx.createRadialGradient(1080, 110, 10, 1080, 110, 130);
  glow.addColorStop(0, PALETTE.moonGlow);
  glow.addColorStop(1, 'rgba(246, 231, 193, 0)');
  ctx.fillStyle = glow;
  ctx.fillRect(930, -40, 300, 300);
  ctx.fillStyle = PALETTE.moon;
  ellipse(ctx, 1080, 110, 52, 52);
  ctx.fillStyle = 'rgba(190, 170, 130, 0.5)';
  ellipse(ctx, 1062, 96, 10, 8);
  ellipse(ctx, 1096, 128, 13, 10);
  ellipse(ctx, 1088, 88, 6, 6);
}

function drawHills(ctx) {
  ctx.fillStyle = PALETTE.hillFar;
  ctx.beginPath();
  ctx.moveTo(0, 470);
  ctx.quadraticCurveTo(300, 380, 640, 460);
  ctx.quadraticCurveTo(980, 530, 1280, 430);
  ctx.lineTo(1280, 560);
  ctx.lineTo(0, 560);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = PALETTE.hillNear;
  ctx.beginPath();
  ctx.moveTo(0, 520);
  ctx.quadraticCurveTo(420, 470, 900, 520);
  ctx.quadraticCurveTo(1120, 545, 1280, 510);
  ctx.lineTo(1280, 560);
  ctx.lineTo(0, 560);
  ctx.closePath();
  ctx.fill();
  // The road the night bus left on.
  ctx.fillStyle = PALETTE.road;
  ctx.beginPath();
  ctx.moveTo(0, 560);
  ctx.lineTo(1280, 560);
  ctx.lineTo(1280, 640);
  ctx.lineTo(0, 640);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = PALETTE.roadLine;
  for (let x = 20; x < 1280; x += 90) ctx.fillRect(x, 596, 46, 5);
}

function drawStall(ctx, s) {
  const lit = s.flags.lanternLit;
  // Back wall and the door to the back room.
  ctx.fillStyle = PALETTE.stallWoodDark;
  ctx.fillRect(60, 200, 1160, 360);
  ctx.fillStyle = PALETTE.door;
  ctx.fillRect(90, 230, 130, 300);
  ctx.strokeStyle = '#2e1f12';
  ctx.lineWidth = 4;
  ctx.strokeRect(90, 230, 130, 300);
  ctx.fillStyle = '#c9b458';
  ellipse(ctx, 200, 390, 7, 7);
  text(ctx, 'PINTU', 155, 260, 13, '#c9b458', 'center');
  // Wooden planks on the back wall.
  ctx.strokeStyle = 'rgba(0,0,0,0.25)';
  ctx.lineWidth = 2;
  for (let y = 240; y < 540; y += 46) {
    ctx.beginPath();
    ctx.moveTo(240, y);
    ctx.lineTo(1220, y);
    ctx.stroke();
  }
  // The sugar shelf, on the right wall below the awning.
  ctx.fillStyle = PALETTE.shelf;
  ctx.fillRect(1090, 224, 130, 14);
  ctx.fillRect(1090, 238, 130, 8);
  if (lit && !s.flags.sugarFound) {
    ctx.fillStyle = '#c98f3d';
    roundRect(ctx, 1115, 190, 80, 34, 5);
    ctx.fill();
    text(ctx, 'GULA', 1155, 212, 13, '#2e1c12', 'center', FONT, 'bold');
  } else if (!lit) {
    ctx.fillStyle = 'rgba(0,0,0,0.45)';
    roundRect(ctx, 1115, 190, 80, 34, 5);
    ctx.fill();
  }
  // The awning: red and cream stripes over the counter.
  for (let i = 0; i < 12; i += 1) {
    ctx.fillStyle = i % 2 === 0 ? PALETTE.awning : PALETTE.awningStripe;
    const x = 560 + i * 58;
    ctx.beginPath();
    ctx.moveTo(x, 130);
    ctx.lineTo(x + 58, 130);
    ctx.lineTo(x + 48, 190);
    ctx.lineTo(x + 10, 190);
    ctx.closePath();
    ctx.fill();
  }
  ctx.fillStyle = 'rgba(0,0,0,0.2)';
  ctx.fillRect(560, 186, 700, 8);
  // Hanging lantern.
  const lx = 635;
  const ly = 205;
  ctx.strokeStyle = '#2e1f12';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(lx, 190);
  ctx.lineTo(lx, 205);
  ctx.stroke();
  if (lit) {
    const flicker = 0.85 + 0.15 * Math.sin(s.time * 6) * Math.sin(s.time * 2.3);
    const glow = ctx.createRadialGradient(lx, ly + 40, 8, lx, ly + 40, 150 * flicker);
    glow.addColorStop(0, PALETTE.lanternGlow);
    glow.addColorStop(1, 'rgba(255, 190, 90, 0)');
    ctx.fillStyle = glow;
    ctx.fillRect(lx - 160, ly - 110, 320, 320);
  }
  ctx.fillStyle = '#3a2a18';
  ctx.fillRect(lx - 26, ly, 52, 10);
  ctx.fillStyle = lit ? PALETTE.lanternFlame : '#5d5346';
  roundRect(ctx, lx - 24, ly + 10, 48, 56, 8);
  ctx.fill();
  ctx.strokeStyle = '#2e1f12';
  ctx.lineWidth = 3;
  ctx.strokeRect(lx - 24, ly + 10, 48, 56);
  ctx.fillStyle = '#3a2a18';
  ctx.fillRect(lx - 26, ly + 66, 52, 8);
  // The counter.
  ctx.fillStyle = PALETTE.counter;
  ctx.fillRect(560, 470, 700, 24);
  ctx.fillStyle = PALETTE.stallWood;
  ctx.fillRect(560, 494, 700, 66);
  ctx.strokeStyle = 'rgba(0,0,0,0.3)';
  ctx.lineWidth = 2;
  for (let x = 620; x < 1260; x += 70) {
    ctx.beginPath();
    ctx.moveTo(x, 494);
    ctx.lineTo(x, 560);
    ctx.stroke();
  }
  // The wooden drawer in the counter's front face.
  ctx.fillStyle = PALETTE.drawer;
  roundRect(ctx, 640, 500, 130, 40, 6);
  ctx.fill();
  ctx.strokeStyle = '#3a2412';
  ctx.lineWidth = 3;
  ctx.strokeRect(640, 500, 130, 40);
  ctx.fillStyle = '#c9b458';
  ellipse(ctx, 705, 520, 8, 8);
  // The copper kettle on the counter.
  const kx = 1070;
  const ky = 400;
  ctx.fillStyle = PALETTE.kettleDark;
  ctx.beginPath();
  ctx.moveTo(kx - 52, ky + 10);
  ctx.quadraticCurveTo(kx - 62, ky - 40, kx - 10, ky - 48);
  ctx.lineTo(kx + 30, ky - 48);
  ctx.quadraticCurveTo(kx + 62, ky - 40, kx + 52, ky + 10);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = PALETTE.kettle;
  ctx.beginPath();
  ctx.moveTo(kx - 44, ky + 10);
  ctx.quadraticCurveTo(kx - 52, ky - 32, kx - 8, ky - 40);
  ctx.lineTo(kx + 28, ky - 40);
  ctx.quadraticCurveTo(kx + 52, ky - 32, kx + 44, ky + 10);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = PALETTE.kettleDark;
  ctx.fillRect(kx - 8, ky - 62, 36, 16);
  ellipse(ctx, kx + 10, ky - 62, 10, 6);
  // Spout.
  ctx.strokeStyle = PALETTE.kettleDark;
  ctx.lineWidth = 10;
  ctx.beginPath();
  ctx.moveTo(kx + 48, ky - 20);
  ctx.quadraticCurveTo(kx + 78, ky - 34, kx + 66, ky - 58);
  ctx.stroke();
  // Steam when the coffee is brewed.
  if (s.flags.brewed || s.flags.served) {
    ctx.strokeStyle = 'rgba(240, 230, 210, 0.55)';
    ctx.lineWidth = 4;
    for (let i = 0; i < 3; i += 1) {
      const sway = Math.sin(s.time * 2 + i * 2) * 8;
      ctx.beginPath();
      ctx.moveTo(kx - 10 + i * 16, ky - 66);
      ctx.quadraticCurveTo(kx - 10 + i * 16 + sway, ky - 96, kx - 4 + i * 16 - sway, ky - 118);
      ctx.stroke();
    }
  }
  // A small clay pot of flowers on the counter.
  ctx.fillStyle = PALETTE.pot;
  ctx.beginPath();
  ctx.moveTo(950, 440);
  ctx.lineTo(990, 440);
  ctx.lineTo(984, 470);
  ctx.lineTo(956, 470);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#9ed68a';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(970, 440);
  ctx.quadraticCurveTo(962, 412, 950, 400);
  ctx.moveTo(970, 440);
  ctx.quadraticCurveTo(978, 410, 992, 402);
  ctx.stroke();
  ctx.fillStyle = '#e87a9a';
  ellipse(ctx, 950, 398, 7, 7);
  ellipse(ctx, 992, 400, 7, 7);
}

function drawMbah(ctx, s) {
  const x = 875;
  const y = 540;
  const bob = Math.sin(s.time * 1.4) * 2;
  // Shadow.
  ctx.fillStyle = 'rgba(0,0,0,0.35)';
  ellipse(ctx, x, y + 4, 62, 12);
  // Dress and apron.
  ctx.fillStyle = PALETTE.mbahDress;
  ctx.beginPath();
  ctx.moveTo(x - 52, y);
  ctx.quadraticCurveTo(x - 58, y - 130, x - 26, y - 148);
  ctx.lineTo(x + 26, y - 148);
  ctx.quadraticCurveTo(x + 58, y - 130, x + 52, y);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = PALETTE.mbahApron;
  ctx.beginPath();
  ctx.moveTo(x - 30, y - 10);
  ctx.lineTo(x - 22, y - 140);
  ctx.lineTo(x + 22, y - 140);
  ctx.lineTo(x + 30, y - 10);
  ctx.closePath();
  ctx.fill();
  // Arms, one resting on the counter.
  ctx.strokeStyle = PALETTE.mbahSkin;
  ctx.lineWidth = 16;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(x - 34, y - 132);
  ctx.quadraticCurveTo(x - 62, y - 96, x - 44, y - 66);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(x + 34, y - 132);
  ctx.quadraticCurveTo(x + 66, y - 100, x + 52, y - 72);
  ctx.stroke();
  // Head, hair bun and kind face.
  ctx.fillStyle = PALETTE.mbahSkin;
  ellipse(ctx, x, y - 178 + bob, 34, 38);
  ctx.fillStyle = PALETTE.mbahHair;
  ellipse(ctx, x, y - 204 + bob, 32, 20);
  ellipse(ctx, x, y - 216 + bob, 14, 12);
  ctx.fillStyle = '#2e2a33';
  const blink = Math.sin(s.time * 0.7) > 0.96 ? 1 : 4;
  ellipse(ctx, x - 13, y - 182 + bob, 3.5, blink);
  ellipse(ctx, x + 13, y - 182 + bob, 3.5, blink);
  ctx.strokeStyle = '#8a5a33';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(x, y - 168 + bob, 10, 0.15 * Math.PI, 0.85 * Math.PI);
  ctx.stroke();
  // Wrinkles of a smile.
  ctx.strokeStyle = 'rgba(120, 70, 40, 0.5)';
  ctx.beginPath();
  ctx.arc(x - 20, y - 176 + bob, 6, -0.4, 1.2);
  ctx.arc(x + 20, y - 176 + bob, 6, Math.PI - 1.2, Math.PI + 0.4);
  ctx.stroke();
  // A shawl over her shoulders.
  ctx.fillStyle = '#a8543a';
  ctx.beginPath();
  ctx.moveTo(x - 40, y - 140);
  ctx.quadraticCurveTo(x, y - 164, x + 40, y - 140);
  ctx.lineTo(x + 30, y - 118);
  ctx.quadraticCurveTo(x, y - 136, x - 30, y - 118);
  ctx.closePath();
  ctx.fill();
}

function drawCat(ctx, s) {
  // The orange cat naps on the road in front of the stall.
  const x = 475;
  const y = 620;
  const blink = s.catBlink > 0 ? 0.4 : 1;
  ctx.fillStyle = 'rgba(0,0,0,0.35)';
  ellipse(ctx, x, y + 6, 48, 9);
  ctx.fillStyle = PALETTE.cat;
  // Body and tail.
  ellipse(ctx, x, y - 12, 44, 20);
  ctx.strokeStyle = PALETTE.cat;
  ctx.lineWidth = 10;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(x + 40, y - 16);
  ctx.quadraticCurveTo(x + 66, y - 30, x + 58, y - 52 + Math.sin(s.time * 1.8) * 6);
  ctx.stroke();
  // Head with ears.
  ellipse(ctx, x - 38, y - 26, 22, 19);
  ctx.beginPath();
  ctx.moveTo(x - 56, y - 38);
  ctx.lineTo(x - 52, y - 56);
  ctx.lineTo(x - 42, y - 42);
  ctx.closePath();
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(x - 28, y - 42);
  ctx.lineTo(x - 22, y - 58);
  ctx.lineTo(x - 16, y - 40);
  ctx.closePath();
  ctx.fill();
  // Eyes: golden, narrowed when petted.
  ctx.fillStyle = PALETTE.catEye;
  ellipse(ctx, x - 46, y - 28, 3.5, 3.5 * blink);
  ellipse(ctx, x - 32, y - 28, 3.5, 3.5 * blink);
  // Whiskers.
  ctx.strokeStyle = 'rgba(232, 228, 218, 0.7)';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(x - 58, y - 20);
  ctx.lineTo(x - 74, y - 24);
  ctx.moveTo(x - 58, y - 16);
  ctx.lineTo(x - 74, y - 14);
  ctx.stroke();
}

function drawHotspotGlow(ctx, s, world) {
  if (!s.hovered) return;
  const spot = s.hovered;
  ctx.save();
  ctx.strokeStyle = PALETTE.hotGlow;
  ctx.lineWidth = 4;
  ctx.setLineDash([10, 8]);
  ctx.lineDashOffset = -s.time * 24;
  roundRect(ctx, spot.x - 6, spot.y - 6, spot.w + 12, spot.h + 12, 12);
  ctx.stroke();
  ctx.restore();
  // Label above the hotspot.
  ctx.font = `bold 17px ${FONT}`;
  const w = ctx.measureText(spot.label).width + 22;
  const lx = Math.max(8, Math.min(FIELD.width - w - 8, spot.x + spot.w / 2 - w / 2));
  const ly = Math.max(8, spot.y - 38);
  ctx.fillStyle = 'rgba(20, 14, 28, 0.88)';
  roundRect(ctx, lx, ly, w, 28, 8);
  ctx.fill();
  ctx.strokeStyle = PALETTE.accent;
  ctx.lineWidth = 1.5;
  ctx.stroke();
  text(ctx, spot.label, lx + w / 2, ly + 20, 17, PALETTE.accent, 'center', FONT, 'bold');
}

function drawSparkle(ctx, s) {
  if (!s.sparkle) return;
  const p = s.sparkle;
  const a = 1 - p.t / 0.9;
  ctx.save();
  ctx.globalAlpha = a;
  ctx.strokeStyle = PALETTE.accent;
  ctx.lineWidth = 2.5;
  for (let i = 0; i < 8; i += 1) {
    const ang = (i / 8) * Math.PI * 2 + p.t * 2;
    const r1 = 6 + p.t * 26;
    const r2 = 12 + p.t * 26;
    ctx.beginPath();
    ctx.moveTo(p.x + Math.cos(ang) * r1, p.y + Math.sin(ang) * r1);
    ctx.lineTo(p.x + Math.cos(ang) * r2, p.y + Math.sin(ang) * r2);
    ctx.stroke();
  }
  ctx.restore();
}

function drawItemIcon(ctx, id, color, x, y, size) {
  const c = size / 2;
  ctx.save();
  ctx.translate(x, y);
  if (id === 'coin') {
    ctx.fillStyle = color;
    ellipse(ctx, c, c, size * 0.36, size * 0.36);
    ctx.strokeStyle = '#7a5518';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(c, c, size * 0.36, 0, Math.PI * 2);
    ctx.stroke();
    text(ctx, 'Rp', c, c + 5, 13, '#7a5518', 'center', FONT, 'bold');
  } else if (id === 'letter') {
    ctx.fillStyle = color;
    roundRect(ctx, 6, 8, size - 12, size - 16, 3);
    ctx.fill();
    ctx.strokeStyle = '#8a7a5a';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(6, 10);
    ctx.lineTo(c, c + 4);
    ctx.lineTo(size - 6, 10);
    ctx.stroke();
    ctx.fillStyle = '#b8452f';
    ellipse(ctx, c, c + 8, 5, 5);
  } else if (id === 'matches') {
    ctx.fillStyle = '#8a5a33';
    roundRect(ctx, 8, c - 6, size - 16, 12, 3);
    ctx.fill();
    ctx.fillStyle = '#b8452f';
    ellipse(ctx, size - 10, c, 7, 7);
    ctx.fillStyle = '#e8dcc0';
    ctx.fillRect(12, c - 3, size - 30, 6);
  } else if (id === 'sugar') {
    ctx.fillStyle = color;
    roundRect(ctx, 8, 10, size - 16, size - 20, 4);
    ctx.fill();
    ctx.fillStyle = '#e8dcc0';
    ctx.fillRect(8, 14, size - 16, 5);
    text(ctx, 'GULA', c, c + 12, 11, '#e8dcc0', 'center', FONT, 'bold');
  } else if (id === 'beans') {
    ctx.fillStyle = color;
    ellipse(ctx, c - 8, c - 4, 9, 11);
    ellipse(ctx, c + 9, c + 5, 9, 11);
    ellipse(ctx, c + 2, c - 12, 8, 10);
    ctx.strokeStyle = '#2e1c12';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.arc(c - 8, c - 4, 6, 0.3, Math.PI - 0.3);
    ctx.stroke();
  } else if (id === 'coffee') {
    ctx.fillStyle = '#f4ead8';
    roundRect(ctx, 10, 12, size - 20, size - 22, 4);
    ctx.fill();
    ctx.fillStyle = '#2e1c12';
    ellipse(ctx, c, 20, size * 0.28, 6);
    ctx.strokeStyle = '#f4ead8';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(c + size * 0.3, c + 2, 9, -1.2, 1.2);
    ctx.stroke();
    ctx.strokeStyle = 'rgba(240, 230, 210, 0.8)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(c - 6, 8);
    ctx.quadraticCurveTo(c - 2, 2, c - 6, -4);
    ctx.stroke();
  }
  ctx.restore();
}

function drawHud(ctx, s, world) {
  // Objective panel, top left.
  ctx.fillStyle = 'rgba(20, 14, 28, 0.82)';
  roundRect(ctx, 16, 14, 430, 64, 10);
  ctx.fill();
  ctx.strokeStyle = PALETTE.panelEdge;
  ctx.lineWidth = 1.5;
  ctx.stroke();
  text(ctx, 'TUGAS', 32, 36, 13, PALETTE.accent, 'left', FONT, 'bold');
  text(ctx, world.objective(), 32, 60, 16, PALETTE.text);
  // Score and steps, top right.
  ctx.fillStyle = 'rgba(20, 14, 28, 0.82)';
  roundRect(ctx, FIELD.width - 246, 14, 230, 64, 10);
  ctx.fill();
  ctx.strokeStyle = PALETTE.panelEdge;
  ctx.stroke();
  text(ctx, `Skor  ${s.score}`, FIELD.width - 230, 38, 17, PALETTE.text, 'left', FONT, 'bold');
  text(ctx, `Langkah  ${s.stepsDone} / 5`, FIELD.width - 230, 62, 15, PALETTE.muted);
  // Little log under the objective.
  ctx.font = `13px ${FONT}`;
  s.log.forEach((line, i) => {
    ctx.globalAlpha = 1 - i * 0.22;
    text(ctx, `• ${line}`, 32, 100 + i * 20, 13, PALETTE.muted);
  });
  ctx.globalAlpha = 1;
}

function drawDialogue(ctx, s) {
  // The dialogue bar sits in the top row, between the objective and the score,
  // so the whole painted scene below stays visible.
  const boxX = 460;
  const boxY = 14;
  const boxW = 560;
  const boxH = 78;
  ctx.fillStyle = 'rgba(20, 14, 28, 0.9)';
  roundRect(ctx, boxX, boxY, boxW, boxH, 12);
  ctx.fill();
  ctx.strokeStyle = PALETTE.panelEdge;
  ctx.lineWidth = 1.5;
  ctx.stroke();
  ctx.fillStyle = PALETTE.accent;
  ctx.beginPath();
  ctx.moveTo(boxX, boxY + 12);
  ctx.lineTo(boxX, boxY + 44);
  ctx.lineTo(boxX + 14, boxY + 28);
  ctx.closePath();
  ctx.fill();
  text(ctx, s.dialogueFrom, boxX + 28, boxY + 26, 14, PALETTE.accent, 'left', FONT, 'bold');
  ctx.font = `14px ${FONT}`;
  const lines = wrapText(ctx, s.dialogue, boxW - 56);
  lines.slice(0, 2).forEach((line, i) => {
    text(ctx, line, boxX + 28, boxY + 50 + i * 19, 14, PALETTE.text);
  });
}

function drawInventory(ctx, s, world) {
  const slots = world.inventorySlots();
  ctx.fillStyle = 'rgba(20, 14, 28, 0.82)';
  roundRect(ctx, 16, 632, FIELD.width - 32, 76, 12);
  ctx.fill();
  ctx.strokeStyle = PALETTE.panelEdge;
  ctx.lineWidth = 1.5;
  ctx.stroke();
  text(ctx, 'TAS', 34, 660, 13, PALETTE.accent, 'left', FONT, 'bold');
  text(ctx, 'Klik benda untuk memilih, lalu klik tempat untuk menggunakannya', 34, 694, 13, PALETTE.muted);
  for (const slot of slots) {
    const selected = s.selected === slot.id;
    const hovered = s.hoveredItem === slot.id;
    ctx.fillStyle = selected ? '#3a2b4e' : PALETTE.invBg;
    roundRect(ctx, slot.x, slot.y, slot.w, slot.h, 8);
    ctx.fill();
    ctx.strokeStyle = selected ? PALETTE.invSelected : hovered ? PALETTE.accent : PALETTE.invEdge;
    ctx.lineWidth = selected ? 3 : 1.5;
    ctx.stroke();
    drawItemIcon(ctx, slot.id, world.itemColor(slot.id), slot.x + 8, slot.y + 6, 44);
    text(ctx, world.itemShort(slot.id), slot.x + slot.w / 2, slot.y + slot.h - 6, 12, selected ? PALETTE.accent : PALETTE.text, 'center', FONT, 'bold');
  }
}

function drawTitle(ctx, s, world) {
  ctx.fillStyle = 'rgba(12, 8, 20, 0.45)';
  ctx.fillRect(0, 0, FIELD.width, FIELD.height);
  text(ctx, 'WARUNG SENJA', 640, 250, 84, PALETTE.moon, 'center', FONT_DISPLAY, 'bold');
  text(ctx, 'sebuah kisah point & click', 640, 292, 24, PALETTE.accent, 'center', FONT_DISPLAY, 'italic');
  ctx.font = `18px ${FONT}`;
  const lines = wrapText(ctx, 'Bus malam meninggalkanmu di jalan sepi. Satu warung masih buka — dan Mbah Sari menunggu seseorang yang mau menyeduh Kopi Senja bersamanya.', 760);
  lines.forEach((line, i) => text(ctx, line, 640, 350 + i * 28, 18, PALETTE.text, 'center'));
  // The pulsing start button.
  const pulse = 0.75 + 0.25 * Math.sin(s.time * 3);
  ctx.save();
  ctx.globalAlpha = pulse;
  ctx.fillStyle = PALETTE.accent;
  roundRect(ctx, 520, 440, 240, 56, 12);
  ctx.fill();
  ctx.restore();
  text(ctx, 'MULAI  ▶', 640, 477, 22, '#241a30', 'center', FONT, 'bold');
  text(ctx, 'Klik untuk bermain  •  R untuk mulai lagi', 640, 540, 15, PALETTE.muted, 'center');
}

function drawWin(ctx, s) {
  ctx.fillStyle = 'rgba(12, 8, 20, 0.6)';
  ctx.fillRect(0, 0, FIELD.width, FIELD.height);
  // A clean panel behind the ending text, so the scene never shows through it.
  ctx.fillStyle = 'rgba(20, 14, 28, 0.92)';
  roundRect(ctx, 180, 190, 920, 360, 16);
  ctx.fill();
  ctx.strokeStyle = PALETTE.accent;
  ctx.lineWidth = 2;
  ctx.stroke();
  text(ctx, 'KOPI SENJA TERSEDUH', 640, 260, 56, PALETTE.moon, 'center', FONT_DISPLAY, 'bold');
  text(ctx, 'Mbah Sari menyeruput perlahan, lalu tersenyum.', 640, 310, 22, PALETTE.text, 'center', FONT_DISPLAY, 'italic');
  ctx.font = `18px ${FONT}`;
  const lines = wrapText(ctx, '"Rasanya persis seperti dulu — saat ibumu masih sering mampir. Terima kasih, Nak. Warung Senja kini punya penjaga baru: kamu."', 760);
  lines.forEach((line, i) => text(ctx, line, 640, 360 + i * 28, 18, PALETTE.text, 'center'));
  text(ctx, `Skor akhir: ${s.score}   •   Langkah: ${s.moves}   •   Waktu: ${Math.round(s.wonAt - s.startedAt)} detik`, 640, 470, 18, PALETTE.accent, 'center', FONT, 'bold');
  text(ctx, 'Tekan R untuk bermain lagi', 640, 520, 15, PALETTE.muted, 'center');
}

/** Paint one frame. `random` is a fresh seeded RNG each frame for the stars. */
export function render(ctx, world, random) {
  const s = world.state;
  ctx.clearRect(0, 0, FIELD.width, FIELD.height);
  drawSky(ctx, s, random);
  drawHills(ctx);
  drawStall(ctx, s);
  drawCat(ctx, s);
  drawMbah(ctx, s);
  drawHotspotGlow(ctx, s, world);
  drawSparkle(ctx, s);
  if (s.screen === 'play' || s.screen === 'win') {
    drawHud(ctx, s, world);
    drawDialogue(ctx, s);
    drawInventory(ctx, s, world);
  }
  if (s.screen === 'title') drawTitle(ctx, s, world);
  if (s.screen === 'win') drawWin(ctx, s);
}
