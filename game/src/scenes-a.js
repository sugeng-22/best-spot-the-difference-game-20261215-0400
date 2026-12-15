// Scene painters, part one: the Clockwork Conservatory and Harbour at Dusk.
// Each painter receives `altered` — false paints the original picture, true
// paints the same picture with exactly seven quiet changes applied. The
// difference anchors exported beside each painter point at those changes.

import {
  barrel, butterfly, circle, cloud, crate, ellipse, fillRoundRect, flower,
  hangingLantern, leaf, leafyBranch, line, poly, pottedPlant, radialGlow,
  ring, roundRect, seagull, sittingCat, softShadow, sparkle, star,
  textLabel, verticalGradient, windowPane,
} from './art-primitives.js';
import { SeededRandom, scatterPoints } from './random.js';

/* ------------------------------------------------------------------ */
/* Scene 1 — The Clockwork Conservatory                                */
/* ------------------------------------------------------------------ */

export const CONSERVATORY_DIFFERENCES = [
  { x: 290, y: 80, label: 'The conservatory clock tells a different time' },
  { x: 66, y: 176, label: 'The left lantern has gone out' },
  { x: 128, y: 380, label: 'The cat has lost her red bow' },
  { x: 458, y: 142, label: 'The big butterfly changed colour' },
  { x: 452, y: 352, label: 'The tall pot blooms blue instead of pink' },
  { x: 508, y: 452, label: 'The watering can is teal, not red' },
  { x: 188, y: 392, label: 'The bench cushion lost its stripes' },
];

function conservatoryGlasshouse(ctx) {
  ctx.fillStyle = verticalGradient(ctx, 0, 500, [[0, '#bfe8d8'], [0.45, '#e6f4d9'], [0.78, '#cfe8c0'], [1, '#a8cf9a']]);
  ctx.fillRect(0, 0, 580, 500);
  // distant garden seen through the glass
  radialGlow(ctx, 290, 120, 300, 'rgba(255,250,205,0.75)', 'rgba(255,250,205,0)');
  for (const [x, y, s] of [[70, 250, 1], [510, 240, 1.1], [180, 210, 0.7], [410, 205, 0.65]]) {
    cloud(ctx, x, y, s, 'rgba(120,180,120,0.35)');
  }
  // arched window frames across the back wall
  for (let i = 0; i < 5; i++) {
    const x = 28 + i * 112;
    ctx.strokeStyle = 'rgba(46,94,72,0.55)';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(x, 392);
    ctx.lineTo(x, 150);
    ctx.quadraticCurveTo(x, 74, x + 48, 66);
    ctx.quadraticCurveTo(x + 96, 74, x + 96, 150);
    ctx.lineTo(x + 96, 392);
    ctx.stroke();
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.moveTo(x + 48, 68); ctx.lineTo(x + 48, 392);
    ctx.moveTo(x, 210); ctx.lineTo(x + 96, 210);
    ctx.moveTo(x, 300); ctx.lineTo(x + 96, 300);
    ctx.stroke();
    ctx.fillStyle = 'rgba(255,255,255,0.13)';
    poly(ctx, [[x + 8, 380], [x + 40, 90], [x + 58, 90], [x + 26, 380]], 'rgba(255,255,255,0.13)');
  }
  // dome ribs sweeping overhead
  ctx.strokeStyle = 'rgba(46,94,72,0.7)';
  ctx.lineWidth = 6;
  for (const spread of [-260, -170, -85, 0, 85, 170, 260]) {
    ctx.beginPath();
    ctx.moveTo(290 + spread, 96);
    ctx.quadraticCurveTo(290 + spread * 0.55, 8, 290, -6);
    ctx.stroke();
  }
  ctx.beginPath();
  ctx.ellipse(290, 96, 292, 44, 0, Math.PI, Math.PI * 2);
  ctx.strokeStyle = 'rgba(46,94,72,0.5)';
  ctx.lineWidth = 4;
  ctx.stroke();
  // hanging vines from the dome
  leafyBranch(ctx, 36, 26, 130, 1.25, 11, ['#2e7d46', '#3d9957', '#57b06a']);
  leafyBranch(ctx, 544, 22, 138, 1.9, 12, ['#2e7d46', '#3d9957', '#57b06a']);
  leafyBranch(ctx, 150, 6, 96, 1.45, 13, ['#3d9957', '#57b06a', '#7cc47f']);
  leafyBranch(ctx, 432, 4, 92, 1.7, 14, ['#3d9957', '#57b06a', '#7cc47f']);
}

function conservatoryFloor(ctx) {
  ctx.fillStyle = verticalGradient(ctx, 392, 500, [[0, '#d9c49a'], [1, '#b89a6e']]);
  ctx.fillRect(0, 392, 580, 108);
  // chequered tiles in perspective rows
  for (let row = 0; row < 4; row++) {
    const y = 392 + row * 27;
    const h = 27;
    for (let col = 0; col < 10; col++) {
      if ((row + col) % 2 === 0) {
        ctx.fillStyle = 'rgba(120,90,55,0.20)';
        ctx.fillRect(col * 58, y, 58, h);
      }
    }
    line(ctx, 0, y, 580, y, 'rgba(110,82,50,0.45)', 2);
  }
  for (let col = 0; col <= 10; col++) line(ctx, col * 58, 392, col * 58 - 14, 500, 'rgba(110,82,50,0.35)', 2);
  // round rug under the fountain
  ellipse(ctx, 290, 448, 148, 40, '#9e3d4e');
  ellipse(ctx, 290, 448, 132, 34, '#c1556a');
  ellipse(ctx, 290, 448, 104, 26, '#e8b64c');
  ellipse(ctx, 290, 448, 88, 21, '#f3e9d2');
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    flower(ctx, 290 + Math.cos(a) * 118, 448 + Math.sin(a) * 30, 6, '#f3e9d2', '#9e3d4e', 5);
  }
}

function conservatoryClock(ctx, altered) {
  softShadow(ctx, 290, 122, 40, 7, 0.18);
  circle(ctx, 290, 80, 42, '#5a3d24');
  circle(ctx, 290, 80, 37, '#a97c2f');
  circle(ctx, 290, 80, 33, '#fdf6e0');
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    const big = i % 3 === 0;
    line(ctx,
      290 + Math.cos(a) * (big ? 25 : 28), 80 + Math.sin(a) * (big ? 25 : 28),
      290 + Math.cos(a) * 31, 80 + Math.sin(a) * 31,
      '#5a3d24', big ? 3.4 : 1.8);
  }
  // original: ten past ten, the classic clock-face smile.
  // altered: twenty-five past four.
  const hourAngle = altered ? ((4.42 / 12) * Math.PI * 2 - Math.PI / 2) : ((10.17 / 12) * Math.PI * 2 - Math.PI / 2);
  const minuteAngle = altered ? ((25 / 60) * Math.PI * 2 - Math.PI / 2) : ((10 / 60) * Math.PI * 2 - Math.PI / 2);
  line(ctx, 290, 80, 290 + Math.cos(hourAngle) * 19, 80 + Math.sin(hourAngle) * 19, '#1c2030', 5);
  line(ctx, 290, 80, 290 + Math.cos(minuteAngle) * 27, 80 + Math.sin(minuteAngle) * 27, '#1c2030', 3.6);
  circle(ctx, 290, 80, 4.4, '#a97c2f');
  // little finial and pendulum window below
  circle(ctx, 290, 34, 6, '#a97c2f');
  fillRoundRect(ctx, 282, 116, 16, 26, 7, '#5a3d24');
  circle(ctx, 290, 134, 5.4, '#e8b64c');
}

function conservatoryFountain(ctx, t) {
  const cx = 290;
  softShadow(ctx, cx, 452, 96, 15, 0.25);
  // basin
  ellipse(ctx, cx, 428, 92, 24, '#7d8fa3');
  ellipse(ctx, cx, 420, 92, 24, '#a9bccd');
  ellipse(ctx, cx, 419, 80, 19, '#5ec8d8');
  ellipse(ctx, cx, 417, 62, 13, '#8fe0ec');
  // ripples and lily pads
  for (const [dx, dy, r] of [[-44, 4, 15], [38, 7, 12], [6, -3, 18]]) {
    ctx.strokeStyle = 'rgba(255,255,255,0.65)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.ellipse(cx + dx, 419 + dy, r + Math.sin(t * 2 + dx) * 2, r * 0.32, 0, 0, Math.PI * 2);
    ctx.stroke();
  }
  ellipse(ctx, cx - 52, 424, 13, 5, '#3d9957');
  flower(ctx, cx - 52, 420, 6, '#f2a7bb', '#ffd166', 5);
  ellipse(ctx, cx + 56, 426, 11, 4.4, '#2e7d46');
  // pedestal and upper tier
  poly(ctx, [[cx - 13, 420], [cx + 13, 420], [cx + 8, 372], [cx - 8, 372]], '#8fa5ba');
  ellipse(ctx, cx, 374, 46, 13, '#a9bccd');
  ellipse(ctx, cx, 371, 38, 10, '#6fd3e4');
  poly(ctx, [[cx - 6, 372], [cx + 6, 372], [cx + 4, 338], [cx - 4, 338]], '#8fa5ba');
  ellipse(ctx, cx, 340, 24, 8, '#a9bccd');
  ellipse(ctx, cx, 338, 18, 6, '#8fe0ec');
  // stone songbird on top
  ellipse(ctx, cx, 324, 11, 8, '#7d8fa3', -0.3);
  circle(ctx, cx + 9, 317, 6, '#8fa5ba');
  poly(ctx, [[cx + 14, 317], [cx + 21, 319], [cx + 14, 321]], '#e8b64c');
  circle(ctx, cx + 10, 316, 1.6, '#1c2030');
  poly(ctx, [[cx - 9, 326], [cx - 22, 334], [cx - 8, 332]], '#6b7f95');
  // falling water arcs
  ctx.strokeStyle = 'rgba(160,230,245,0.85)';
  ctx.lineWidth = 3;
  ctx.lineCap = 'round';
  for (const side of [-1, 1]) {
    for (let i = 0; i < 3; i++) {
      ctx.beginPath();
      ctx.moveTo(cx + side * (8 + i * 5), 342);
      ctx.quadraticCurveTo(cx + side * (34 + i * 7), 356, cx + side * (36 + i * 6), 374);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(cx + side * (26 + i * 8), 376);
      ctx.quadraticCurveTo(cx + side * (58 + i * 8), 394, cx + side * (60 + i * 7), 418);
      ctx.stroke();
    }
  }
  for (let i = 0; i < 10; i++) {
    const a = (i / 10) * Math.PI * 2 + t * 0.4;
    circle(ctx, cx + Math.cos(a) * 44, 412 + Math.sin(a) * 5, 2, 'rgba(255,255,255,0.8)');
  }
}

function conservatoryBenchAndCat(ctx, altered) {
  // wrought-iron bench, left foreground
  softShadow(ctx, 140, 438, 86, 10);
  ctx.strokeStyle = '#2e4a3e';
  ctx.lineWidth = 5;
  ctx.lineCap = 'round';
  for (const x of [66, 214]) {
    ctx.beginPath();
    ctx.moveTo(x, 436);
    ctx.lineTo(x, 356);
    ctx.quadraticCurveTo(x, 338, x + (x < 140 ? 16 : -16), 340);
    ctx.stroke();
  }
  for (let i = 0; i < 6; i++) {
    const x = 84 + i * 22;
    line(ctx, x, 344, x, 402, '#2e4a3e', 3.4);
    circle(ctx, x, 342, 3.6, '#e8b64c');
  }
  line(ctx, 62, 352, 218, 352, '#2e4a3e', 5);
  line(ctx, 62, 404, 218, 404, '#2e4a3e', 6);
  // seat slats
  for (let i = 0; i < 3; i++) fillRoundRect(ctx, 60, 406 + i * 9, 160, 6, 3, '#8a5a33');
  for (const x of [72, 208]) fillRoundRect(ctx, x - 4, 428, 8, 12, 2, '#2e4a3e');
  // cushion — striped in the original, plain plum in the altered picture
  fillRoundRect(ctx, 96, 380, 108, 27, 10, altered ? '#7d4a7e' : '#c1556a');
  if (!altered) {
    ctx.save();
    roundRect(ctx, 96, 380, 108, 27, 10);
    ctx.clip();
    for (let i = 0; i < 6; i++) {
      ctx.fillStyle = i % 2 ? '#f3e9d2' : '#e8b64c';
      ctx.fillRect(104 + i * 18, 380, 8, 27);
    }
    ctx.restore();
  }
  roundRect(ctx, 96, 380, 108, 27, 10);
  ctx.strokeStyle = 'rgba(61,40,23,0.5)';
  ctx.lineWidth = 2;
  ctx.stroke();
  // the resident cat, sitting before the bench (bow in the original only)
  sittingCat(ctx, 112, 462, 1.02, '#e8933c', '#fdf0dc', { bow: !altered, eyesOpen: true });
  // a ball of yarn she has been ignoring
  circle(ctx, 162, 466, 13, '#5b8dd9');
  ctx.strokeStyle = 'rgba(28,32,48,0.4)';
  ctx.lineWidth = 2;
  for (const a of [0.4, 1.2, 2.1, 2.9]) {
    ctx.beginPath();
    ctx.ellipse(162, 466, 13, 6, a, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.strokeStyle = '#5b8dd9';
  ctx.lineWidth = 2.6;
  ctx.beginPath();
  ctx.moveTo(172, 472);
  ctx.quadraticCurveTo(196, 482, 214, 470);
  ctx.stroke();
}

function conservatoryRightSide(ctx, altered, t) {
  // tall flowering pot — pink blooms, or blue in the altered picture
  pottedPlant(ctx, 452, 428, 1.25, 41, '#b85c38', altered ? '#5b8dd9' : '#f27bb1');
  pottedPlant(ctx, 386, 440, 0.85, 42, '#8a5a33', '#ffd166');
  // watering can beside it — red, or teal when altered
  const can = altered ? '#1f8a8a' : '#c93b3b';
  const canDark = altered ? '#146666' : '#962828';
  softShadow(ctx, 508, 470, 34, 7);
  fillRoundRect(ctx, 486, 436, 44, 34, 7, can);
  ellipse(ctx, 508, 437, 22, 6, canDark);
  ctx.strokeStyle = canDark;
  ctx.lineWidth = 6;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(530, 444);
  ctx.quadraticCurveTo(552, 438, 556, 420);
  ctx.stroke();
  ellipse(ctx, 557, 417, 8, 5, canDark, -0.7);
  ctx.beginPath();
  ctx.moveTo(486, 442);
  ctx.quadraticCurveTo(466, 448, 470, 464);
  ctx.stroke();
  ctx.strokeStyle = can;
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.arc(508, 436, 17, Math.PI, Math.PI * 2);
  ctx.stroke();
  flower(ctx, 508, 454, 8, '#fdf6e0', '#e8b64c', 5);
  // small side table with teapot and book, mid-right
  softShadow(ctx, 512, 392, 40, 7);
  fillRoundRect(ctx, 476, 356, 72, 7, 3, '#5a3d24');
  for (const x of [484, 540]) fillRoundRect(ctx, x - 3, 363, 6, 30, 2, '#5a3d24');
  ellipse(ctx, 500, 344, 17, 13, '#3d7ea6');
  ellipse(ctx, 500, 333, 9, 4, '#2c5f7e');
  circle(ctx, 500, 330, 3.4, '#e8b64c');
  poly(ctx, [[485, 342], [472, 334], [484, 350]], '#3d7ea6');
  ctx.strokeStyle = '#2c5f7e';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.arc(519, 344, 8, -1.1, 1.1);
  ctx.stroke();
  ctx.strokeStyle = 'rgba(255,255,255,0.75)';
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.moveTo(494, 322);
  ctx.quadraticCurveTo(490, 312, 496, 304);
  ctx.stroke();
  fillRoundRect(ctx, 522, 348, 24, 8, 2, '#9e3d4e');
  fillRoundRect(ctx, 524, 342, 20, 7, 2, '#2e6e5e');
}

function conservatoryExtras(ctx, altered, t) {
  // birdcage hanging left of the clock, canary inside
  line(ctx, 168, 60, 168, 108, '#5a3d24', 2.6);
  ctx.strokeStyle = '#a97c2f';
  ctx.lineWidth = 2.6;
  ctx.beginPath();
  ctx.arc(168, 146, 34, Math.PI, Math.PI * 2);
  ctx.stroke();
  for (let i = -3; i <= 3; i++) {
    const x = 168 + i * 10;
    const topY = 146 - Math.sqrt(Math.max(0, 34 * 34 - (i * 10) ** 2));
    line(ctx, x, topY, x, 182, 'rgba(169,124,47,0.85)', 2);
  }
  fillRoundRect(ctx, 130, 180, 76, 8, 3, '#a97c2f');
  line(ctx, 142, 162, 194, 162, '#8a5a33', 3.4);
  ellipse(ctx, 168, 150, 10, 8, '#ffd166', -0.25);
  circle(ctx, 177, 143, 6, '#ffd166');
  poly(ctx, [[182, 143], [189, 145], [182, 147]], '#e4572e');
  circle(ctx, 178, 142, 1.6, '#1c2030');
  ellipse(ctx, 164, 150, 7, 4.4, '#f2a93b', -0.4);
  // string of paper stars across the dome
  const rng = new SeededRandom(77);
  ctx.strokeStyle = 'rgba(90,61,36,0.6)';
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  ctx.moveTo(24, 118);
  ctx.quadraticCurveTo(290, 168, 556, 112);
  ctx.stroke();
  const starColours = ['#e4572e', '#e8b64c', '#5b8dd9', '#f27bb1', '#3d9957'];
  for (let i = 0; i < 11; i++) {
    const u = (i + 0.5) / 11;
    const x = (1 - u) * (1 - u) * 24 + 2 * (1 - u) * u * 290 + u * u * 556;
    const y = (1 - u) * (1 - u) * 118 + 2 * (1 - u) * u * 168 + u * u * 112;
    star(ctx, x, y + 12, 9, starColours[i % starColours.length]);
    void rng;
  }
  // butterflies: the big one changes colour; two small ones never do
  butterfly(ctx, 458, 142, 1.25, altered ? '#f27b2e' : '#8b5cf6', altered ? '#ffd166' : '#f2a7bb', t * 6);
  butterfly(ctx, 96, 252, 0.8, '#5ec8d8', '#5b8dd9', t * 7 + 2);
  butterfly(ctx, 512, 262, 0.7, '#f27bb1', '#ffd166', t * 8 + 4);
  // bees drifting over the flower beds
  for (const [bx, by, ph] of [[226, 300, 0], [356, 286, 2.2]]) {
    const x = bx + Math.sin(t * 1.6 + ph) * 12;
    const y = by + Math.cos(t * 2.3 + ph) * 7;
    ellipse(ctx, x, y, 8, 6, '#ffd166');
    line(ctx, x - 2, y - 5, x - 2, y + 5, '#1c2030', 3);
    line(ctx, x + 3, y - 5, x + 3, y + 5, '#1c2030', 3);
    ellipse(ctx, x - 1, y - 8, 6, 3.4, 'rgba(255,255,255,0.75)', -0.4);
  }
  // flower beds flanking the path
  const bedRng = new SeededRandom(99);
  for (const [bx, bw] of [[16, 150], [414, 150]]) {
    ellipse(ctx, bx + bw / 2, 404, bw / 2, 17, '#4a7c43');
    for (let i = 0; i < 26; i++) {
      const x = bx + bedRng.range(8, bw - 8);
      const y = 404 + bedRng.range(-11, 11);
      leaf(ctx, x, y, bedRng.range(12, 20), bedRng.range(-2.4, -0.7), bedRng.pick(['#2e7d46', '#3d9957', '#57b06a']));
      if (bedRng.chance(0.55)) {
        flower(ctx, x, y - 6, bedRng.range(5, 8), bedRng.pick(['#f27bb1', '#ffd166', '#f4f7fa', '#e4572e']), '#fff3c4', 5);
      }
    }
  }
  // hanging baskets trailing over the middle windows
  for (const [hx, hy, seed] of [[238, 226, 61], [352, 214, 62]]) {
    line(ctx, hx - 20, hy - 74, hx, hy, 'rgba(90,61,36,0.75)', 2.2);
    line(ctx, hx + 20, hy - 74, hx, hy, 'rgba(90,61,36,0.75)', 2.2);
    line(ctx, hx, hy - 84, hx, hy, 'rgba(90,61,36,0.75)', 2.2);
    const basketRng = new SeededRandom(seed);
    for (let i = 0; i < 12; i++) {
      const a = basketRng.range(-2.9, -0.25);
      leaf(ctx, hx, hy - 4, basketRng.range(24, 42), a, basketRng.pick(['#2e7d46', '#3d9957', '#57b06a']));
    }
    for (let i = 0; i < 6; i++) {
      flower(ctx, hx + basketRng.range(-26, 26), hy - basketRng.range(8, 30), basketRng.range(6, 9),
        basketRng.pick(['#f27bb1', '#ffd166', '#f4f7fa']), '#fff3c4', 5);
    }
    // trailing strands
    for (let strand = -2; strand <= 2; strand++) {
      const sx = hx + strand * 13;
      ctx.strokeStyle = '#2e7d46';
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.moveTo(sx, hy + 8);
      ctx.quadraticCurveTo(sx + strand * 4, hy + 34, sx + strand * 6, hy + 52 + Math.abs(strand) * -6);
      ctx.stroke();
      for (let i = 0; i < 4; i++) {
        leaf(ctx, sx + strand * i * 1.6, hy + 16 + i * 11, 13, i % 2 ? 0.5 : 2.4, '#3d9957');
      }
    }
    poly(ctx, [[hx - 27, hy - 2], [hx + 27, hy - 2], [hx + 18, hy + 17], [hx - 18, hy + 17]], '#8a5a33');
    ctx.strokeStyle = 'rgba(61,40,23,0.6)';
    ctx.lineWidth = 2;
    for (let i = -2; i <= 2; i++) line(ctx, hx + i * 11, hy - 1, hx + i * 8, hy + 16, 'rgba(61,40,23,0.55)', 2);
  }
  // terracotta pots along the back wall
  pottedPlant(ctx, 52, 398, 0.8, 51, '#b85c38', '#e4572e');
  pottedPlant(ctx, 532, 398, 0.8, 52, '#b85c38', '#f27bb1');
  pottedPlant(ctx, 196, 402, 0.62, 53, '#8a5a33', '#ffd166');
}

export function paintConservatory(ctx, altered, t) {
  conservatoryGlasshouse(ctx);
  conservatoryFloor(ctx);
  hangingLantern(ctx, 66, 176, 1.15, !altered);   // left lantern: out when altered
  hangingLantern(ctx, 514, 168, 1.15, true);
  conservatoryExtras(ctx, altered, t);
  conservatoryClock(ctx, altered);
  conservatoryBenchAndCat(ctx, altered);
  conservatoryRightSide(ctx, altered, t);
  conservatoryFountain(ctx, t);
}

/* ------------------------------------------------------------------ */
/* Scene 2 — Harbour at Dusk                                           */
/* ------------------------------------------------------------------ */

export const HARBOUR_DIFFERENCES = [
  { x: 478, y: 196, label: 'The lighthouse stripes turned teal' },
  { x: 234, y: 306, label: 'The sailboat hoisted a coral sail' },
  { x: 138, y: 92, label: 'One seagull has flown away' },
  { x: 94, y: 154, label: 'The harbour flag changed its colours' },
  { x: 116, y: 321, label: 'A warehouse window went dark' },
  { x: 415, y: 450, label: 'A barrel is missing from the quay' },
  { x: 336, y: 376, label: 'The fishing boat lit its lantern' },
];

function harbourSky(ctx, t) {
  ctx.fillStyle = verticalGradient(ctx, 0, 320, [[0, '#2b2a5e'], [0.38, '#7e4a7e'], [0.68, '#e2703a'], [0.9, '#f7b267'], [1, '#ffd98a']]);
  ctx.fillRect(0, 0, 580, 322);
  // early stars in the purple
  for (const p of scatterPoints(301, 60, 8, 8, 572, 150)) {
    const tw = 0.55 + 0.45 * Math.sin(t * 2 + p.phase);
    circle(ctx, p.x, p.y, p.r, `rgba(255,246,220,${0.75 * tw})`);
  }
  // low sun with a halo, half sunk behind the headland
  radialGlow(ctx, 252, 306, 150, 'rgba(255,205,110,0.65)', 'rgba(255,205,110,0)');
  circle(ctx, 252, 306, 42, '#ffe3a3');
  circle(ctx, 252, 306, 36, '#fff3c4');
  // layered dusk clouds
  cloud(ctx, 110, 150, 1.15, 'rgba(90,58,110,0.75)');
  cloud(ctx, 430, 108, 0.95, 'rgba(110,66,116,0.7)');
  cloud(ctx, 330, 196, 0.8, 'rgba(226,112,58,0.55)');
  cloud(ctx, 70, 232, 0.75, 'rgba(247,178,103,0.6)');
  cloud(ctx, 520, 210, 0.7, 'rgba(226,112,58,0.5)');
  // distant headlands
  poly(ctx, [[0, 322], [0, 268], [90, 244], [190, 276], [260, 322]], '#4a3a63');
  poly(ctx, [[580, 322], [580, 252], [500, 232], [420, 272], [380, 322]], '#3e3160');
  poly(ctx, [[0, 322], [0, 292], [120, 278], [210, 322]], '#372b52');
}

function harbourSea(ctx, t) {
  ctx.fillStyle = verticalGradient(ctx, 318, 500, [[0, '#e88a4e'], [0.25, '#9a5a7e'], [0.6, '#3e4a7e'], [1, '#27335e']]);
  ctx.fillRect(0, 318, 580, 182);
  // sun glitter path
  const rng = new SeededRandom(302);
  for (let i = 0; i < 70; i++) {
    const y = 326 + rng.range(0, 120);
    const spread = 26 + (y - 318) * 0.55;
    const x = 252 + rng.range(-spread, spread) + Math.sin(t * 2 + i) * 3;
    const w = rng.range(8, 30);
    ctx.fillStyle = `rgba(255,214,140,${rng.range(0.25, 0.75)})`;
    fillRoundRect(ctx, x - w / 2, y, w, 3, 1.5, ctx.fillStyle);
  }
  // wave strokes everywhere else
  ctx.strokeStyle = 'rgba(220,232,255,0.4)';
  ctx.lineWidth = 2.4;
  ctx.lineCap = 'round';
  for (let i = 0; i < 42; i++) {
    const x = rng.range(10, 560);
    const y = rng.range(330, 452);
    const w = rng.range(12, 34);
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.quadraticCurveTo(x + w / 2, y - 4, x + w, y);
    ctx.stroke();
  }
}

function harbourLighthouse(ctx, altered, t) {
  const x = 478;
  // rocky point
  poly(ctx, [[416, 372], [448, 330], [512, 330], [548, 372], [540, 396], [428, 396]], '#4c4356');
  poly(ctx, [[448, 330], [512, 330], [528, 362], [436, 362]], '#5d5470');
  for (const [rx, ry, rw] of [[440, 378, 30], [500, 384, 36], [468, 366, 24]]) {
    ellipse(ctx, rx, ry, rw / 2, 9, '#3e3750');
  }
  softShadow(ctx, x, 338, 44, 8, 0.3);
  // tapered tower with bands — red bands, or teal when altered
  const band = altered ? '#1f8a8a' : '#c93b3b';
  const towerTop = 128, towerBase = 336;
  const halfAt = (y) => 17 + ((y - towerTop) / (towerBase - towerTop)) * 13;
  for (let i = 0; i < 5; i++) {
    const y0 = towerTop + i * ((towerBase - towerTop) / 5);
    const y1 = towerTop + (i + 1) * ((towerBase - towerTop) / 5);
    poly(ctx, [
      [x - halfAt(y0), y0], [x + halfAt(y0), y0],
      [x + halfAt(y1), y1], [x - halfAt(y1), y1],
    ], i % 2 === 0 ? '#f4f1e6' : band);
  }
  ctx.strokeStyle = 'rgba(28,32,48,0.35)';
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.moveTo(x - halfAt(towerTop), towerTop);
  ctx.lineTo(x - halfAt(towerBase), towerBase);
  ctx.moveTo(x + halfAt(towerTop), towerTop);
  ctx.lineTo(x + halfAt(towerBase), towerBase);
  ctx.stroke();
  // little windows up the tower and a door
  windowPane(ctx, x - 7, 168, 14, 20, true, '#33333f');
  windowPane(ctx, x - 7, 238, 14, 20, false, '#33333f');
  fillRoundRect(ctx, x - 10, 302, 20, 34, 8, '#33333f');
  circle(ctx, x + 5, 320, 2.2, '#e8b64c');
  // gallery, lamp room and roof
  fillRoundRect(ctx, x - 30, 116, 60, 10, 3, '#33333f');
  for (let i = 0; i < 7; i++) line(ctx, x - 27 + i * 9, 104, x - 27 + i * 9, 116, '#33333f', 2.6);
  line(ctx, x - 30, 104, x + 30, 104, '#33333f', 3);
  radialGlow(ctx, x, 88, 66, 'rgba(255,225,150,0.75)', 'rgba(255,225,150,0)');
  fillRoundRect(ctx, x - 17, 72, 34, 34, 4, '#ffe9b0');
  ctx.strokeStyle = '#33333f';
  ctx.lineWidth = 3;
  roundRect(ctx, x - 17, 72, 34, 34, 4);
  ctx.stroke();
  line(ctx, x, 72, x, 106, '#33333f', 3);
  circle(ctx, x, 89, 8, '#fff7d6');
  poly(ctx, [[x - 24, 72], [x + 24, 72], [x, 44]], '#33333f');
  circle(ctx, x, 42, 4, '#e8b64c');
  // sweeping light beam
  const beamAngle = Math.sin(t * 0.45) * 0.16;
  ctx.save();
  ctx.translate(x, 89);
  ctx.rotate(beamAngle);
  const beam = ctx.createLinearGradient(0, 0, -330, 0);
  beam.addColorStop(0, 'rgba(255,233,176,0.5)');
  beam.addColorStop(1, 'rgba(255,233,176,0)');
  ctx.fillStyle = beam;
  poly(ctx, [[-14, -7], [-330, -52], [-330, 66], [-14, 7]], beam);
  ctx.restore();
  // keeper's cottage at the foot
  fillRoundRect(ctx, 402, 330, 52, 38, 3, '#f0e2c8');
  poly(ctx, [[396, 332], [460, 332], [428, 308]], '#9e3d4e');
  windowPane(ctx, 412, 342, 15, 17, true);
  fillRoundRect(ctx, 436, 344, 13, 24, 5, '#5a3d24');
}

function harbourBoats(ctx, altered, t) {
  // the big sailboat, centre-left — cream sail, or coral when altered
  const bx = 212, by = 356 + Math.sin(t * 1.3) * 2.4;
  softShadow(ctx, bx, by + 34, 62, 8, 0.3);
  ellipse(ctx, bx, by + 30, 54, 7, 'rgba(255,214,140,0.35)');
  line(ctx, bx, by - 96, bx, by + 8, '#5a3d24', 5);
  // main sail
  poly(ctx, [[bx + 5, by - 92], [bx + 5, by - 6], [bx + 58, by - 6]], altered ? '#f27059' : '#fdf3dc');
  ctx.strokeStyle = 'rgba(120,90,55,0.55)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(bx + 5, by - 92); ctx.lineTo(bx + 58, by - 6); ctx.lineTo(bx + 5, by - 6);
  ctx.stroke();
  if (altered) {
    ctx.save();
    poly(ctx, [[bx + 5, by - 92], [bx + 5, by - 6], [bx + 58, by - 6]], 'rgba(0,0,0,0)');
    ctx.clip();
    for (let i = 0; i < 4; i++) {
      ctx.fillStyle = 'rgba(253,243,220,0.85)';
      ctx.fillRect(bx, by - 78 + i * 20, 64, 8);
    }
    ctx.restore();
  }
  // jib
  poly(ctx, [[bx - 5, by - 84], [bx - 5, by - 6], [bx - 44, by - 6]], '#f7e3bc');
  // pennant at the masthead
  poly(ctx, [[bx, by - 96], [bx + 26, by - 90], [bx, by - 84]], '#e8b64c');
  // hull
  poly(ctx, [[bx - 58, by], [bx + 62, by], [bx + 44, by + 26], [bx - 38, by + 26]], '#7a3b2e');
  poly(ctx, [[bx - 58, by], [bx + 62, by], [bx + 56, by + 10], [bx - 50, by + 10]], '#9e4a38');
  line(ctx, bx - 58, by + 1, bx + 62, by + 1, '#e8b64c', 3.4);
  for (let i = 0; i < 3; i++) circle(ctx, bx - 24 + i * 24, by + 16, 5, '#ffe9b0');
  // skipper silhouette
  circle(ctx, bx - 30, by - 16, 7, '#2c2c34');
  fillRoundRect(ctx, bx - 37, by - 10, 14, 14, 5, '#2c2c34');
  fillRoundRect(ctx, bx - 39, by - 24, 18, 5, 2, '#e8b64c');

  // little fishing boat, centre — its lantern is lit only when altered
  const fx = 330, fy = 414 + Math.sin(t * 1.7 + 1) * 2;
  softShadow(ctx, fx, fy + 26, 48, 7, 0.3);
  line(ctx, fx + 6, fy - 58, fx + 6, fy + 2, '#5a3d24', 4);
  poly(ctx, [[fx - 50, fy], [fx + 52, fy], [fx + 36, fy + 22], [fx - 34, fy + 22]], '#2e6e5e');
  line(ctx, fx - 50, fy + 1, fx + 52, fy + 1, '#f3e9d2', 3);
  crate(ctx, fx - 36, fy - 16, 26, 18, '#9a6b3f');
  barrel(ctx, fx + 16, fy - 18, 20, 20, '#8a5a33');
  // fishing rod and line
  line(ctx, fx - 18, fy - 8, fx - 58, fy - 40, '#5a3d24', 3);
  ctx.strokeStyle = 'rgba(244,247,250,0.7)';
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.moveTo(fx - 58, fy - 40);
  ctx.quadraticCurveTo(fx - 62, fy - 12, fx - 60, fy + 12);
  ctx.stroke();
  circle(ctx, fx - 60, fy + 13, 3, '#e4572e');
  hangingLantern(ctx, fx + 6, fy - 40, 0.72, altered);

  // distant third boat on the horizon
  const dx = 96, dy = 330;
  line(ctx, dx, dy - 44, dx, dy + 2, 'rgba(44,44,52,0.8)', 3.4);
  poly(ctx, [[dx + 3, dy - 42], [dx + 3, dy - 2], [dx + 30, dy - 2]], 'rgba(253,243,220,0.9)');
  poly(ctx, [[dx - 28, dy], [dx + 34, dy], [dx + 24, dy + 12], [dx - 18, dy + 12]], '#4c3a4a');
  // bobbing buoys
  for (const [ux, uy, ph] of [[140, 420, 0], [452, 430, 2], [262, 452, 4]]) {
    const bobY = uy + Math.sin(t * 2 + ph) * 3;
    poly(ctx, [[ux - 10, bobY + 8], [ux + 10, bobY + 8], [ux + 5, bobY - 8], [ux - 5, bobY - 8]], '#e4572e');
    ctx.fillStyle = '#f4f7fa';
    ctx.fillRect(ux - 8, bobY - 1, 16, 5);
    circle(ctx, ux, bobY - 11, 3.4, '#ffd166');
    ellipse(ctx, ux, bobY + 12, 16, 3.4, 'rgba(255,255,255,0.35)');
  }
}

function harbourQuay(ctx, altered, t) {
  // cobbled quay across the foreground
  ctx.fillStyle = verticalGradient(ctx, 448, 500, [[0, '#6b5a6e'], [1, '#4c3f56']]);
  ctx.fillRect(0, 448, 580, 52);
  const rng = new SeededRandom(303);
  for (let i = 0; i < 90; i++) {
    ellipse(ctx, rng.range(6, 574), rng.range(456, 494), rng.range(9, 17), rng.range(4, 6), `rgba(255,240,220,${rng.range(0.05, 0.14)})`);
  }
  line(ctx, 0, 448, 580, 448, '#8a7694', 4);
  // warehouse on the left with its windows (one goes dark when altered)
  fillRoundRect(ctx, 22, 288, 128, 92, 4, '#8a4a3e');
  ctx.fillStyle = 'rgba(0,0,0,0.14)';
  for (let y = 300; y < 376; y += 14) ctx.fillRect(22, y, 128, 2.4);
  poly(ctx, [[12, 292], [160, 292], [86, 252]], '#4c3a4a');
  fillRoundRect(ctx, 78, 262, 16, 22, 2, '#6b4a3e');
  windowPane(ctx, 38, 306, 24, 30, true);
  windowPane(ctx, 104, 306, 24, 30, !altered);
  windowPane(ctx, 71, 300, 24, 26, true);
  fillRoundRect(ctx, 62, 342, 48, 38, 3, '#5a3d24');
  line(ctx, 62, 342, 110, 380, '#3d2817', 3.4);
  line(ctx, 110, 342, 62, 380, '#3d2817', 3.4);
  fillRoundRect(ctx, 44, 284, 84, 17, 3, '#f3e9d2');
  textLabel(ctx, 'FISH MARKET', 86, 293, 12.5, '#5a3d24');
  // harbour flag pole — stripes swap colours when altered
  line(ctx, 64, 252, 64, 140, '#d9d3c3', 5);
  circle(ctx, 64, 136, 5, '#e8b64c');
  const flagTop = altered ? '#1f8a8a' : '#c93b3b';
  const flagBottom = altered ? '#f3e9d2' : '#2e6e5e';
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(66, 146);
  ctx.quadraticCurveTo(96, 140 + Math.sin(t * 3) * 3, 122, 150);
  ctx.quadraticCurveTo(96, 160, 66, 164);
  ctx.closePath();
  ctx.clip();
  ctx.fillStyle = flagTop;
  ctx.fillRect(64, 138, 62, 14);
  ctx.fillStyle = flagBottom;
  ctx.fillRect(64, 152, 62, 14);
  circle(ctx, 84, 155, 6, '#e8b64c');
  ctx.restore();
  // lamp post, crates, rope coils and the barrel row
  line(ctx, 196, 452, 196, 372, '#2c2c34', 6);
  hangingLantern(ctx, 196, 372, 1.0, true);
  crate(ctx, 222, 416, 44, 36);
  crate(ctx, 230, 384, 36, 32, '#8a5a33');
  crate(ctx, 268, 424, 34, 28, '#a97c4f');
  for (let i = 0; i < 3; i++) {
    ring(ctx, 160, 466 - i * 5, 20 - i * 4, '#c9a86a', 4.4);
  }
  barrel(ctx, 322, 428, 34, 44);
  barrel(ctx, 360, 428, 34, 44, '#7a4e2c');
  if (!altered) barrel(ctx, 398, 428, 34, 44, '#96683c');
  // stacked lobster pots and a resting cat on the crates
  for (let i = 0; i < 2; i++) {
    ctx.strokeStyle = '#8a6a44';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(512, 452 - i * 22, 30, Math.PI, Math.PI * 2);
    ctx.stroke();
    for (let j = -2; j <= 2; j++) line(ctx, 512 + j * 13, 452 - i * 22 - Math.sqrt(Math.max(0, 900 - (j * 13) ** 2)), 512 + j * 13, 452 - i * 22, 'rgba(138,106,68,0.8)', 2.2);
  }
  sittingCat(ctx, 248, 386, 0.72, '#4a4a55', '#d9d3c3', { eyesOpen: false });
  // gulls: three in the original, the high one missing when altered
  if (!altered) seagull(ctx, 138, 92, 1.05, t * 5);
  seagull(ctx, 238, 128, 0.85, t * 5 + 2);
  seagull(ctx, 356, 76, 0.75, t * 5 + 4);
  seagull(ctx, 96, 190, 0.65, t * 5 + 1);
}

export function paintHarbour(ctx, altered, t) {
  harbourSky(ctx, t);
  harbourSea(ctx, t);
  harbourLighthouse(ctx, altered, t);
  harbourBoats(ctx, altered, t);
  harbourQuay(ctx, altered, t);
}
