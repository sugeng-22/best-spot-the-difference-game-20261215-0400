// Drawing primitives shared by every scene painter: shapes, gradients,
// foliage, architecture fragments, animals and little props. Everything is
// drawn with canvas paths — the game ships no image assets at all.

import { SeededRandom } from './random.js';

export function roundRect(ctx, x, y, w, h, r) {
  const rad = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + rad, y);
  ctx.arcTo(x + w, y, x + w, y + h, rad);
  ctx.arcTo(x + w, y + h, x, y + h, rad);
  ctx.arcTo(x, y + h, x, y, rad);
  ctx.arcTo(x, y, x + w, y, rad);
  ctx.closePath();
}

export function fillRoundRect(ctx, x, y, w, h, r, fill) {
  roundRect(ctx, x, y, w, h, r);
  ctx.fillStyle = fill;
  ctx.fill();
}

export function circle(ctx, x, y, r, fill) {
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fillStyle = fill;
  ctx.fill();
}

export function ellipse(ctx, x, y, rx, ry, fill, rotation = 0) {
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, rotation, 0, Math.PI * 2);
  ctx.fillStyle = fill;
  ctx.fill();
}

export function ring(ctx, x, y, r, stroke, width) {
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.strokeStyle = stroke;
  ctx.lineWidth = width;
  ctx.stroke();
}

export function line(ctx, x0, y0, x1, y1, stroke, width, cap = 'round') {
  ctx.beginPath();
  ctx.moveTo(x0, y0);
  ctx.lineTo(x1, y1);
  ctx.strokeStyle = stroke;
  ctx.lineWidth = width;
  ctx.lineCap = cap;
  ctx.stroke();
}

export function poly(ctx, points, fill) {
  ctx.beginPath();
  ctx.moveTo(points[0][0], points[0][1]);
  for (let i = 1; i < points.length; i++) ctx.lineTo(points[i][0], points[i][1]);
  ctx.closePath();
  ctx.fillStyle = fill;
  ctx.fill();
}

export function verticalGradient(ctx, y0, y1, stops) {
  const g = ctx.createLinearGradient(0, y0, 0, y1);
  for (const [at, colour] of stops) g.addColorStop(at, colour);
  return g;
}

export function radialGlow(ctx, x, y, r, inner, outer) {
  const g = ctx.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, inner);
  g.addColorStop(1, outer);
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();
}

export function softShadow(ctx, x, y, rx, ry, alpha = 0.22) {
  ellipse(ctx, x, y, rx, ry, `rgba(20,16,10,${alpha})`);
}

export function cloud(ctx, x, y, scale, fill) {
  ctx.fillStyle = fill;
  for (const [dx, dy, r] of [[0, 0, 26], [-30, 6, 19], [30, 6, 21], [-12, -10, 20], [16, -8, 17]]) {
    ctx.beginPath();
    ctx.arc(x + dx * scale, y + dy * scale, r * scale, 0, Math.PI * 2);
    ctx.fill();
  }
  roundRect(ctx, x - 48 * scale, y - 2 * scale, 96 * scale, 18 * scale, 9 * scale);
  ctx.fill();
}

export function star(ctx, x, y, r, fill, points = 5, rotation = -Math.PI / 2) {
  ctx.beginPath();
  for (let i = 0; i < points * 2; i++) {
    const rad = i % 2 === 0 ? r : r * 0.45;
    const a = rotation + (i * Math.PI) / points;
    const px = x + Math.cos(a) * rad;
    const py = y + Math.sin(a) * rad;
    if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
  }
  ctx.closePath();
  ctx.fillStyle = fill;
  ctx.fill();
}

export function sparkle(ctx, x, y, r, fill) {
  ctx.beginPath();
  ctx.moveTo(x, y - r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.quadraticCurveTo(x, y, x, y + r);
  ctx.quadraticCurveTo(x, y, x - r, y);
  ctx.quadraticCurveTo(x, y, x, y - r);
  ctx.fillStyle = fill;
  ctx.fill();
}

export function leaf(ctx, x, y, length, angle, fill) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.quadraticCurveTo(length * 0.5, -length * 0.34, length, 0);
  ctx.quadraticCurveTo(length * 0.5, length * 0.34, 0, 0);
  ctx.fillStyle = fill;
  ctx.fill();
  ctx.strokeStyle = 'rgba(0,0,0,0.18)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(2, 0);
  ctx.lineTo(length - 3, 0);
  ctx.stroke();
  ctx.restore();
}

export function leafyBranch(ctx, x, y, length, angle, seed, greens) {
  const rng = new SeededRandom(seed);
  const tipX = x + Math.cos(angle) * length;
  const tipY = y + Math.sin(angle) * length;
  ctx.strokeStyle = '#4a3520';
  ctx.lineWidth = 4;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(x, y);
  ctx.quadraticCurveTo(x + Math.cos(angle) * length * 0.5, y + Math.sin(angle) * length * 0.5 - 8, tipX, tipY);
  ctx.stroke();
  for (let i = 0; i < 9; i++) {
    const t = 0.18 + (i / 9) * 0.82;
    const px = x + Math.cos(angle) * length * t;
    const py = y + Math.sin(angle) * length * t - Math.sin(t * Math.PI) * 8;
    leaf(ctx, px, py, rng.range(20, 34), angle + rng.range(-0.9, -0.35), rng.pick(greens));
    leaf(ctx, px, py, rng.range(18, 30), angle + rng.range(0.35, 0.9), rng.pick(greens));
  }
}

export function flower(ctx, x, y, r, petal, centre, petals = 6) {
  for (let i = 0; i < petals; i++) {
    const a = (i / petals) * Math.PI * 2;
    ellipse(ctx, x + Math.cos(a) * r * 0.72, y + Math.sin(a) * r * 0.72, r * 0.62, r * 0.4, petal, a);
  }
  circle(ctx, x, y, r * 0.42, centre);
  circle(ctx, x - r * 0.12, y - r * 0.12, r * 0.14, 'rgba(255,255,255,0.55)');
}

export function pottedPlant(ctx, x, y, scale, seed, potColour, flowerColour) {
  softShadow(ctx, x, y + 4, 30 * scale, 7 * scale);
  // foliage mound
  const rng = new SeededRandom(seed);
  const greens = ['#2e7d46', '#3d9957', '#57b06a', '#256b3a'];
  for (let i = 0; i < 16; i++) {
    const a = rng.range(-Math.PI * 0.95, -Math.PI * 0.05);
    leaf(ctx, x, y - 26 * scale, rng.range(26, 46) * scale, a, rng.pick(greens));
  }
  for (let i = 0; i < 5; i++) {
    flower(ctx, x + rng.range(-30, 30) * scale, y - rng.range(38, 66) * scale, rng.range(7, 11) * scale, flowerColour, '#ffd166');
  }
  // terracotta pot
  poly(ctx, [[x - 24 * scale, y - 30 * scale], [x + 24 * scale, y - 30 * scale], [x + 17 * scale, y], [x - 17 * scale, y]], potColour);
  fillRoundRect(ctx, x - 27 * scale, y - 38 * scale, 54 * scale, 11 * scale, 3 * scale, potColour);
  ctx.fillStyle = 'rgba(0,0,0,0.16)';
  ctx.fillRect(x - 27 * scale, y - 30 * scale, 54 * scale, 3 * scale);
}

export function pineTree(ctx, x, y, height, seed, snowy) {
  const rng = new SeededRandom(seed);
  softShadow(ctx, x, y + 3, height * 0.24, 6);
  ctx.fillStyle = '#4a3520';
  ctx.fillRect(x - 4, y - height * 0.14, 8, height * 0.14);
  const tiers = 4;
  for (let i = 0; i < tiers; i++) {
    const t = i / tiers;
    const w = height * (0.52 - t * 0.3);
    const baseY = y - height * 0.1 - t * height * 0.72;
    const topY = baseY - height * 0.34;
    poly(ctx, [[x - w / 2, baseY], [x + w / 2, baseY], [x, topY]], i % 2 ? '#1f5c3d' : '#276e49');
    if (snowy) {
      poly(ctx, [[x - w * 0.3, baseY - height * 0.13], [x + w * 0.3, baseY - height * 0.13], [x, topY]], 'rgba(240,248,255,0.92)');
    }
    for (let j = 0; j < 4; j++) {
      circle(ctx, x + rng.range(-w / 3, w / 3), baseY - rng.range(2, height * 0.14), 2.2, snowy ? '#ffffff' : '#3d9957');
    }
  }
}

export function roundTree(ctx, x, y, scale, seed, greens) {
  const rng = new SeededRandom(seed);
  softShadow(ctx, x, y + 4, 44 * scale, 8 * scale);
  ctx.strokeStyle = '#5a3d24';
  ctx.lineWidth = 9 * scale;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(x, y);
  ctx.quadraticCurveTo(x - 4 * scale, y - 44 * scale, x - 16 * scale, y - 70 * scale);
  ctx.moveTo(x, y - 26 * scale);
  ctx.quadraticCurveTo(x + 14 * scale, y - 48 * scale, x + 24 * scale, y - 66 * scale);
  ctx.stroke();
  for (let i = 0; i < 22; i++) {
    const a = rng.range(0, Math.PI * 2);
    const d = rng.range(0, 40) * scale;
    circle(ctx, x + Math.cos(a) * d, y - 92 * scale + Math.sin(a) * d * 0.72, rng.range(16, 28) * scale, rng.pick(greens));
  }
  for (let i = 0; i < 8; i++) {
    circle(ctx, x + rng.range(-42, 42) * scale, y - rng.range(66, 122) * scale, 3.4 * scale, '#e4572e');
  }
}

export function hangingLantern(ctx, x, y, scale, lit, glassColour = '#ffd98a') {
  line(ctx, x, y - 46 * scale, x, y - 14 * scale, '#2c2c34', 2.4 * scale);
  poly(ctx, [[x - 13 * scale, y - 12 * scale], [x + 13 * scale, y - 12 * scale], [x + 7 * scale, y - 22 * scale], [x - 7 * scale, y - 22 * scale]], '#33333f');
  if (lit) radialGlow(ctx, x, y + 4 * scale, 44 * scale, 'rgba(255,205,110,0.5)', 'rgba(255,205,110,0)');
  fillRoundRect(ctx, x - 11 * scale, y - 12 * scale, 22 * scale, 30 * scale, 5 * scale, lit ? glassColour : '#8b93a7');
  ctx.strokeStyle = '#33333f';
  ctx.lineWidth = 2.4 * scale;
  roundRect(ctx, x - 11 * scale, y - 12 * scale, 22 * scale, 30 * scale, 5 * scale);
  ctx.stroke();
  line(ctx, x, y - 12 * scale, x, y + 18 * scale, 'rgba(51,51,63,0.7)', 1.8 * scale);
  if (lit) {
    ellipse(ctx, x, y + 4 * scale, 4.4 * scale, 7.5 * scale, '#fff3c4');
    ellipse(ctx, x, y + 6 * scale, 2.2 * scale, 4 * scale, '#ff9f43');
  }
  fillRoundRect(ctx, x - 13 * scale, y + 18 * scale, 26 * scale, 5 * scale, 2 * scale, '#33333f');
}

export function sittingCat(ctx, x, y, scale, fur, belly, options = {}) {
  const { bow = false, eyesOpen = true, stripes = true } = options;
  softShadow(ctx, x, y + 3, 30 * scale, 6 * scale);
  // tail curling round the front
  ctx.strokeStyle = fur;
  ctx.lineWidth = 8 * scale;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(x + 20 * scale, y - 8 * scale);
  ctx.quadraticCurveTo(x + 42 * scale, y - 4 * scale, x + 26 * scale, y + 2 * scale);
  ctx.quadraticCurveTo(x + 8 * scale, y + 6 * scale, x - 6 * scale, y + 1 * scale);
  ctx.stroke();
  if (stripes) {
    ctx.strokeStyle = 'rgba(0,0,0,0.22)';
    ctx.lineWidth = 3.4 * scale;
    for (const dx of [30, 20, 8]) {
      ctx.beginPath();
      ctx.moveTo(x + dx * scale, y - 3 * scale);
      ctx.lineTo(x + (dx - 3) * scale, y + 3 * scale);
      ctx.stroke();
    }
  }
  // body
  ellipse(ctx, x, y - 24 * scale, 23 * scale, 27 * scale, fur);
  ellipse(ctx, x, y - 16 * scale, 13 * scale, 18 * scale, belly);
  // front legs and paws
  fillRoundRect(ctx, x - 13 * scale, y - 22 * scale, 8 * scale, 22 * scale, 4 * scale, fur);
  fillRoundRect(ctx, x + 5 * scale, y - 22 * scale, 8 * scale, 22 * scale, 4 * scale, fur);
  ellipse(ctx, x - 9 * scale, y, 7 * scale, 4.4 * scale, belly);
  ellipse(ctx, x + 9 * scale, y, 7 * scale, 4.4 * scale, belly);
  // head with ears
  poly(ctx, [[x - 17 * scale, y - 62 * scale], [x - 13 * scale, y - 82 * scale], [x - 3 * scale, y - 68 * scale]], fur);
  poly(ctx, [[x + 17 * scale, y - 62 * scale], [x + 13 * scale, y - 82 * scale], [x + 3 * scale, y - 68 * scale]], fur);
  poly(ctx, [[x - 14 * scale, y - 64 * scale], [x - 12 * scale, y - 76 * scale], [x - 6 * scale, y - 67 * scale]], '#f2a7bb');
  poly(ctx, [[x + 14 * scale, y - 64 * scale], [x + 12 * scale, y - 76 * scale], [x + 6 * scale, y - 67 * scale]], '#f2a7bb');
  circle(ctx, x, y - 58 * scale, 19 * scale, fur);
  if (stripes) {
    ctx.strokeStyle = 'rgba(0,0,0,0.2)';
    ctx.lineWidth = 2.6 * scale;
    for (const dx of [-8, 0, 8]) line(ctx, x + dx * scale, y - 76 * scale, x + dx * scale, y - 69 * scale, 'rgba(0,0,0,0.2)', 2.6 * scale);
  }
  // face
  if (eyesOpen) {
    circle(ctx, x - 7 * scale, y - 60 * scale, 2.6 * scale, '#1c2030');
    circle(ctx, x + 7 * scale, y - 60 * scale, 2.6 * scale, '#1c2030');
    circle(ctx, x - 6 * scale, y - 61 * scale, 0.9 * scale, '#ffffff');
    circle(ctx, x + 8 * scale, y - 61 * scale, 0.9 * scale, '#ffffff');
  } else {
    ctx.strokeStyle = '#1c2030';
    ctx.lineWidth = 2 * scale;
    for (const dx of [-7, 7]) {
      ctx.beginPath();
      ctx.arc(x + dx * scale, y - 62 * scale, 3.4 * scale, 0.15 * Math.PI, 0.85 * Math.PI);
      ctx.stroke();
    }
  }
  poly(ctx, [[x - 2.6 * scale, y - 54 * scale], [x + 2.6 * scale, y - 54 * scale], [x, y - 50.6 * scale]], '#e56b8c');
  ctx.strokeStyle = 'rgba(28,32,48,0.65)';
  ctx.lineWidth = 1.4 * scale;
  for (const side of [-1, 1]) {
    for (let i = 0; i < 3; i++) {
      line(ctx, x + side * 10 * scale, y + (-54 + i * 3) * scale, x + side * 24 * scale, y + (-56 + i * 4) * scale, 'rgba(28,32,48,0.5)', 1.2 * scale);
    }
  }
  if (bow) {
    const bx = x + 15 * scale, by = y - 74 * scale;
    poly(ctx, [[bx, by], [bx - 11 * scale, by - 6 * scale], [bx - 11 * scale, by + 6 * scale]], '#e63950');
    poly(ctx, [[bx, by], [bx + 11 * scale, by - 6 * scale], [bx + 11 * scale, by + 6 * scale]], '#e63950');
    circle(ctx, bx, by, 3.4 * scale, '#b81f38');
  }
}

export function butterfly(ctx, x, y, scale, wingColour, accent, flap = 0) {
  const lift = Math.sin(flap) * 0.35;
  ctx.save();
  ctx.translate(x, y);
  for (const side of [-1, 1]) {
    ctx.save();
    ctx.scale(side, 1);
    ctx.rotate(-lift);
    ellipse(ctx, 11 * scale, -6 * scale, 12 * scale, 8 * scale, wingColour, -0.5);
    ellipse(ctx, 10 * scale, 6 * scale, 10 * scale, 7 * scale, accent, 0.55);
    circle(ctx, 13 * scale, -7 * scale, 2.6 * scale, 'rgba(255,255,255,0.85)');
    ctx.restore();
  }
  ellipse(ctx, 0, 0, 3 * scale, 10 * scale, '#2c2c34');
  circle(ctx, 0, -11 * scale, 3.6 * scale, '#2c2c34');
  ctx.strokeStyle = '#2c2c34';
  ctx.lineWidth = 1.4 * scale;
  for (const side of [-1, 1]) {
    ctx.beginPath();
    ctx.moveTo(0, -13 * scale);
    ctx.quadraticCurveTo(side * 7 * scale, -20 * scale, side * 11 * scale, -19 * scale);
    ctx.stroke();
    circle(ctx, side * 11 * scale, -19 * scale, 1.8 * scale, '#2c2c34');
  }
  ctx.restore();
}

export function seagull(ctx, x, y, scale, flapPhase = 0) {
  const lift = Math.sin(flapPhase) * 6 * scale;
  ctx.strokeStyle = '#f4f7fa';
  ctx.lineWidth = 4.4 * scale;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(x - 20 * scale, y - lift);
  ctx.quadraticCurveTo(x - 8 * scale, y - 8 * scale - lift, x, y);
  ctx.quadraticCurveTo(x + 8 * scale, y - 8 * scale - lift, x + 20 * scale, y - lift);
  ctx.stroke();
  ellipse(ctx, x, y + 2 * scale, 8 * scale, 4.4 * scale, '#ffffff');
  circle(ctx, x + 8 * scale, y, 3.6 * scale, '#ffffff');
  poly(ctx, [[x + 11 * scale, y], [x + 17 * scale, y + 1.6 * scale], [x + 11 * scale, y + 3 * scale]], '#f59e0b');
}

export function owl(ctx, x, y, scale, eyesOpen = true) {
  softShadow(ctx, x, y + 4, 18 * scale, 5 * scale, 0.3);
  ellipse(ctx, x, y - 20 * scale, 17 * scale, 22 * scale, '#7a5230');
  ellipse(ctx, x, y - 14 * scale, 11 * scale, 15 * scale, '#d9b98a');
  for (let row = 0; row < 3; row++) {
    for (let col = -1; col <= 1; col++) {
      ctx.strokeStyle = 'rgba(122,82,48,0.7)';
      ctx.lineWidth = 1.6 * scale;
      ctx.beginPath();
      ctx.arc(x + col * 7 * scale, y - (22 - row * 7) * scale, 3.4 * scale, 0.1 * Math.PI, 0.9 * Math.PI);
      ctx.stroke();
    }
  }
  poly(ctx, [[x - 15 * scale, y - 38 * scale], [x - 11 * scale, y - 50 * scale], [x - 4 * scale, y - 40 * scale]], '#7a5230');
  poly(ctx, [[x + 15 * scale, y - 38 * scale], [x + 11 * scale, y - 50 * scale], [x + 4 * scale, y - 40 * scale]], '#7a5230');
  circle(ctx, x - 7 * scale, y - 34 * scale, 6.4 * scale, '#f3e9d2');
  circle(ctx, x + 7 * scale, y - 34 * scale, 6.4 * scale, '#f3e9d2');
  if (eyesOpen) {
    circle(ctx, x - 7 * scale, y - 34 * scale, 3.2 * scale, '#1c2030');
    circle(ctx, x + 7 * scale, y - 34 * scale, 3.2 * scale, '#1c2030');
    circle(ctx, x - 6 * scale, y - 35 * scale, 1.1 * scale, '#fff');
    circle(ctx, x + 8 * scale, y - 35 * scale, 1.1 * scale, '#fff');
  } else {
    line(ctx, x - 11 * scale, y - 34 * scale, x - 3 * scale, y - 34 * scale, '#1c2030', 2 * scale);
    line(ctx, x + 3 * scale, y - 34 * scale, x + 11 * scale, y - 34 * scale, '#1c2030', 2 * scale);
  }
  poly(ctx, [[x - 3 * scale, y - 28 * scale], [x + 3 * scale, y - 28 * scale], [x, y - 23 * scale]], '#f59e0b');
  for (const side of [-1, 1]) {
    ellipse(ctx, x + side * 16 * scale, y - 18 * scale, 5 * scale, 13 * scale, '#66452a', side * 0.25);
    for (let toe = -1; toe <= 1; toe++) {
      line(ctx, x + side * 6 * scale + toe * 3 * scale, y, x + side * 6 * scale + toe * 4.4 * scale, y + 4 * scale, '#f59e0b', 2 * scale);
    }
  }
}

export function windowPane(ctx, x, y, w, h, lit, frameColour = '#3d2817') {
  fillRoundRect(ctx, x - 3, y - 3, w + 6, h + 6, 4, frameColour);
  const glass = lit
    ? verticalGradient(ctx, y, y + h, [[0, '#ffe9b0'], [1, '#ffb84d']])
    : verticalGradient(ctx, y, y + h, [[0, '#31456e'], [1, '#1d2a47']]);
  ctx.fillStyle = glass;
  ctx.fillRect(x, y, w, h);
  if (lit) radialGlow(ctx, x + w / 2, y + h / 2, w * 1.1, 'rgba(255,200,100,0.35)', 'rgba(255,200,100,0)');
  ctx.strokeStyle = frameColour;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(x + w / 2, y); ctx.lineTo(x + w / 2, y + h);
  ctx.moveTo(x, y + h / 2); ctx.lineTo(x + w, y + h / 2);
  ctx.stroke();
  ctx.fillStyle = 'rgba(255,255,255,0.28)';
  poly(ctx, [[x + 3, y + h - 4], [x + w * 0.42, y + 3], [x + w * 0.6, y + 3], [x + w * 0.2, y + h - 4]], 'rgba(255,255,255,0.20)');
}

export function buntingString(ctx, x0, y0, x1, y1, sag, colours, count = 9, flagSize = 15) {
  ctx.strokeStyle = 'rgba(40,34,28,0.75)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(x0, y0);
  ctx.quadraticCurveTo((x0 + x1) / 2, Math.max(y0, y1) + sag, x1, y1);
  ctx.stroke();
  for (let i = 0; i < count; i++) {
    const t = (i + 0.5) / count;
    const px = (1 - t) * (1 - t) * x0 + 2 * (1 - t) * t * ((x0 + x1) / 2) + t * t * x1;
    const py = (1 - t) * (1 - t) * y0 + 2 * (1 - t) * t * (Math.max(y0, y1) + sag) + t * t * y1;
    poly(ctx, [[px - flagSize / 2, py], [px + flagSize / 2, py], [px, py + flagSize * 1.25]], colours[i % colours.length]);
  }
}

export function crate(ctx, x, y, w, h, wood = '#9a6b3f') {
  fillRoundRect(ctx, x, y, w, h, 3, wood);
  ctx.strokeStyle = 'rgba(61,40,23,0.75)';
  ctx.lineWidth = 3;
  roundRect(ctx, x + 2, y + 2, w - 4, h - 4, 3);
  ctx.stroke();
  line(ctx, x + 3, y + 3, x + w - 3, y + h - 3, 'rgba(61,40,23,0.5)', 3);
  line(ctx, x + w - 3, y + 3, x + 3, y + h - 3, 'rgba(61,40,23,0.5)', 3);
  ctx.fillStyle = 'rgba(255,255,255,0.12)';
  ctx.fillRect(x, y, w, 5);
}

export function barrel(ctx, x, y, w, h, wood = '#8a5a33') {
  ctx.beginPath();
  ctx.moveTo(x + 4, y);
  ctx.quadraticCurveTo(x - 3, y + h / 2, x + 4, y + h);
  ctx.lineTo(x + w - 4, y + h);
  ctx.quadraticCurveTo(x + w + 3, y + h / 2, x + w - 4, y);
  ctx.closePath();
  ctx.fillStyle = wood;
  ctx.fill();
  ellipse(ctx, x + w / 2, y + 2, w / 2 - 4, 6, '#a97c4f');
  ctx.strokeStyle = 'rgba(40,34,28,0.8)';
  ctx.lineWidth = 4;
  for (const t of [0.22, 0.78]) {
    ctx.beginPath();
    ctx.moveTo(x + 1, y + h * t);
    ctx.quadraticCurveTo(x + w / 2, y + h * t + 5, x + w - 1, y + h * t);
    ctx.stroke();
  }
  ctx.strokeStyle = 'rgba(61,40,23,0.45)';
  ctx.lineWidth = 2;
  for (const t of [0.3, 0.5, 0.7]) line(ctx, x + w * t, y + 4, x + w * t, y + h - 3, 'rgba(61,40,23,0.4)', 2);
}

export function textLabel(ctx, text, x, y, size, fill, align = 'center', weight = 'bold', family = 'Georgia, serif') {
  ctx.font = `${weight} ${size}px ${family}`;
  ctx.textAlign = align;
  ctx.textBaseline = 'middle';
  ctx.fillStyle = fill;
  ctx.fillText(text, x, y);
}
