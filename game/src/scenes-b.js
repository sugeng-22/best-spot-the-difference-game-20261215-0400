// Scene painters, part two: the Mountain Observatory and Market Morning.
// Same contract as scenes-a.js: `altered` applies exactly seven changes,
// and the exported anchors point at each one.

import {
  barrel, buntingString, circle, cloud, crate, ellipse, fillRoundRect, flower,
  hangingLantern, leaf, line, owl, pineTree, poly, radialGlow, ring,
  roundRect, roundTree, sittingCat, softShadow, sparkle, star, textLabel,
  verticalGradient, windowPane,
} from './art-primitives.js';
import { SeededRandom, scatterPoints } from './random.js';

/* ------------------------------------------------------------------ */
/* Scene 3 — The Mountain Observatory                                  */
/* ------------------------------------------------------------------ */

export const OBSERVATORY_DIFFERENCES = [
  { x: 470, y: 84, label: 'The moon is full instead of crescent' },
  { x: 300, y: 196, label: 'The great telescope swung to a new star' },
  { x: 128, y: 368, label: 'The owl opened her eyes' },
  { x: 85, y: 339, label: 'The cabin window glows green' },
  { x: 196, y: 142, label: 'A new star joined the constellation' },
  { x: 512, y: 362, label: 'The tall pine lost its snow' },
  { x: 392, y: 402, label: 'The snowman swapped his scarf for a bow tie' },
];

function observatorySky(ctx, altered, t) {
  ctx.fillStyle = verticalGradient(ctx, 0, 500, [[0, '#0d1230'], [0.45, '#1d2a5e'], [0.75, '#35507e'], [1, '#5a7ea6']]);
  ctx.fillRect(0, 0, 580, 500);
  // aurora ribbons
  for (const [baseY, colour, phase] of [[86, 'rgba(80,230,170,0.20)', 0], [122, 'rgba(120,170,255,0.16)', 2], [58, 'rgba(200,140,255,0.13)', 4]]) {
    ctx.beginPath();
    ctx.moveTo(-10, baseY + 30);
    for (let x = 0; x <= 590; x += 30) {
      ctx.lineTo(x, baseY + Math.sin(x / 90 + phase + t * 0.35) * 22);
    }
    for (let x = 590; x >= -10; x -= 30) {
      ctx.lineTo(x, baseY + 44 + Math.sin(x / 90 + phase + t * 0.35) * 22);
    }
    ctx.closePath();
    ctx.fillStyle = colour;
    ctx.fill();
  }
  // star field
  for (const p of scatterPoints(401, 150, 6, 6, 574, 300)) {
    const tw = 0.5 + 0.5 * Math.sin(t * 2.4 + p.phase);
    circle(ctx, p.x, p.y, p.r, `rgba(255,250,230,${0.35 + 0.6 * tw})`);
    if (p.r > 1.65) sparkle(ctx, p.x, p.y, 6, `rgba(255,250,230,${0.5 * tw})`);
  }
  // the named constellation, upper left — one extra star when altered
  const constellation = [[120, 66], [152, 92], [196, 84], [228, 118], [262, 104]];
  ctx.strokeStyle = 'rgba(190,220,255,0.55)';
  ctx.lineWidth = 1.8;
  ctx.setLineDash([5, 5]);
  ctx.beginPath();
  constellation.forEach(([x, y], i) => (i === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y)));
  if (altered) ctx.lineTo(196, 142);
  ctx.stroke();
  ctx.setLineDash([]);
  for (const [x, y] of constellation) {
    star(ctx, x, y, 7, '#fff3c4', 4);
    circle(ctx, x, y, 2.6, '#ffffff');
  }
  if (altered) {
    star(ctx, 196, 142, 8.5, '#ffd166', 4);
    circle(ctx, 196, 142, 3, '#ffffff');
    sparkle(ctx, 196, 142, 14, 'rgba(255,209,102,0.7)');
  }
  // moon, upper right — crescent in the original, full when altered
  radialGlow(ctx, 470, 84, 86, 'rgba(255,244,200,0.4)', 'rgba(255,244,200,0)');
  circle(ctx, 470, 84, 34, '#fdf3d0');
  circle(ctx, 458, 72, 6, 'rgba(220,200,160,0.55)');
  circle(ctx, 482, 96, 8, 'rgba(220,200,160,0.5)');
  circle(ctx, 466, 102, 4.6, 'rgba(220,200,160,0.55)');
  if (!altered) {
    // bite the crescent out with sky-coloured disc
    circle(ctx, 492, 74, 30, '#16204a');
    ctx.strokeStyle = 'rgba(253,243,208,0.35)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(470, 84, 34, 0, Math.PI * 2);
    ctx.stroke();
  }
  // shooting star
  const sx = 90 + ((t * 46) % 420);
  const sy = 40 + ((t * 46) % 420) * 0.32;
  if (sx < 470) {
    const grad = ctx.createLinearGradient(sx, sy, sx - 64, sy - 20);
    grad.addColorStop(0, 'rgba(255,255,255,0.95)');
    grad.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.strokeStyle = grad;
    ctx.lineWidth = 3;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(sx, sy);
    ctx.lineTo(sx - 64, sy - 20);
    ctx.stroke();
  }
}

function observatoryMountains(ctx) {
  // far snowy range
  poly(ctx, [[0, 340], [70, 240], [140, 300], [215, 218], [300, 306], [380, 232], [460, 308], [530, 250], [580, 300], [580, 500], [0, 500]], '#33477a');
  for (const [x, y] of [[70, 240], [215, 218], [380, 232], [530, 250]]) {
    poly(ctx, [[x - 26, y + 34], [x, y], [x + 26, y + 34], [x + 10, y + 26], [x, y + 38], [x - 12, y + 25]], '#eaf3ff');
  }
  // near ridge
  poly(ctx, [[0, 500], [0, 380], [120, 336], [260, 372], [400, 340], [580, 386], [580, 500]], '#26355e');
  // snowy foreground meadow
  ctx.fillStyle = verticalGradient(ctx, 402, 500, [[0, '#dfeaf8'], [1, '#b9cde8']]);
  ctx.beginPath();
  ctx.moveTo(0, 430);
  ctx.quadraticCurveTo(160, 402, 320, 424);
  ctx.quadraticCurveTo(470, 444, 580, 428);
  ctx.lineTo(580, 500);
  ctx.lineTo(0, 500);
  ctx.closePath();
  ctx.fill();
  // sparkle in the snow and a winding path of footprints
  const rng = new SeededRandom(402);
  for (let i = 0; i < 70; i++) {
    sparkle(ctx, rng.range(8, 572), rng.range(428, 494), rng.range(2.4, 4.6), 'rgba(255,255,255,0.85)');
  }
  ctx.fillStyle = 'rgba(120,150,200,0.5)';
  for (let i = 0; i < 9; i++) {
    const x = 150 + i * 26;
    const y = 486 - i * 5.4 + (i % 2 ? 5 : -3);
    ellipse(ctx, x, y, 7, 3.6, 'rgba(120,150,200,0.55)', 0.5);
  }
}

function observatoryDome(ctx, altered, t) {
  const cx = 300;
  softShadow(ctx, cx, 438, 118, 16, 0.3);
  // stone drum of the observatory
  fillRoundRect(ctx, cx - 96, 300, 192, 132, 8, '#8d99b5');
  ctx.fillStyle = 'rgba(40,50,80,0.18)';
  const rng = new SeededRandom(403);
  for (let row = 0; row < 6; row++) {
    const y = 312 + row * 20;
    ctx.fillRect(cx - 96, y, 192, 2.6);
    for (let i = 0; i < 5; i++) ctx.fillRect(cx - 80 + i * 38 + (row % 2) * 18, y, 2.6, 20);
  }
  void rng;
  // arched door with wreath and lanterns
  fillRoundRect(ctx, cx - 24, 364, 48, 68, 20, '#4a3520');
  fillRoundRect(ctx, cx - 19, 369, 38, 63, 16, '#5f452a');
  line(ctx, cx, 372, cx, 430, '#3d2817', 3);
  circle(ctx, cx - 7, 402, 3, '#e8b64c');
  circle(ctx, cx + 7, 402, 3, '#e8b64c');
  ring(ctx, cx, 384, 11, '#2e7d46', 6);
  for (let i = 0; i < 7; i++) {
    const a = (i / 7) * Math.PI * 2;
    circle(ctx, cx + Math.cos(a) * 11, 384 + Math.sin(a) * 11, 2.6, '#e63950');
  }
  hangingLantern(ctx, cx - 52, 372, 0.85, true);
  hangingLantern(ctx, cx + 52, 372, 0.85, true);
  windowPane(ctx, cx - 78, 330, 26, 34, true, '#33333f');
  windowPane(ctx, cx + 52, 330, 26, 34, true, '#33333f');
  // the great dome with its open slit
  ctx.beginPath();
  ctx.arc(cx, 302, 104, Math.PI, Math.PI * 2);
  ctx.closePath();
  ctx.fillStyle = verticalGradient(ctx, 198, 302, [[0, '#c7d3e8'], [0.6, '#93a5c4'], [1, '#7186ab']]);
  ctx.fill();
  ctx.strokeStyle = 'rgba(40,50,80,0.4)';
  ctx.lineWidth = 3;
  for (const spread of [-78, -44, 44, 78]) {
    ctx.beginPath();
    ctx.moveTo(cx + spread, 302);
    ctx.quadraticCurveTo(cx + spread * 0.72, 224, cx + spread * 0.3, 202);
    ctx.stroke();
  }
  ctx.beginPath();
  ctx.ellipse(cx, 302, 104, 15, 0, 0, Math.PI * 2);
  ctx.strokeStyle = '#5a6d94';
  ctx.lineWidth = 5;
  ctx.stroke();
  // slit opening
  poly(ctx, [[cx - 17, 302], [cx - 13, 206], [cx + 15, 200], [cx + 19, 302]], '#141c3d');
  // telescope poking through the slit — swung right when altered
  ctx.save();
  ctx.translate(cx, 252);
  ctx.rotate(altered ? 0.62 : -0.58);
  fillRoundRect(ctx, -13, -118, 26, 118, 9, '#b8862f');
  fillRoundRect(ctx, -16, -128, 32, 22, 6, '#8a6420');
  ellipse(ctx, 0, -128, 13, 5, '#bfe8ff');
  fillRoundRect(ctx, -13, -70, 26, 10, 3, '#8a6420');
  fillRoundRect(ctx, -13, -30, 26, 10, 3, '#8a6420');
  fillRoundRect(ctx, -6, 0, 12, 20, 4, '#5a4520');
  circle(ctx, 0, -118, 4, '#ffd98a');
  ctx.restore();
  // mount and counterweight inside the slit
  poly(ctx, [[cx - 16, 302], [cx + 16, 302], [cx + 7, 262], [cx - 7, 262]], '#33333f');
  circle(ctx, cx, 258, 10, '#4a4a55');
  // weather vane star on the dome shoulder
  line(ctx, cx - 88, 252, cx - 88, 216, '#e8b64c', 3);
  star(ctx, cx - 88, 208, 10, '#ffd166');
  // astronomer with a mug on the steps
  circle(ctx, cx + 74, 398, 10, '#f2c49b');
  fillRoundRect(ctx, cx + 62, 386, 24, 9, 4, '#9e3d4e');
  fillRoundRect(ctx, cx + 66, 376, 16, 12, 4, '#c1556a');
  circle(ctx, cx + 74, 374, 5, '#f3e9d2');
  fillRoundRect(ctx, cx + 60, 408, 28, 30, 9, '#2e6e5e');
  fillRoundRect(ctx, cx + 62, 436, 10, 16, 4, '#33333f');
  fillRoundRect(ctx, cx + 77, 436, 10, 16, 4, '#33333f');
  fillRoundRect(ctx, cx + 86, 414, 11, 10, 3, '#e4572e');
  ctx.strokeStyle = 'rgba(255,255,255,0.8)';
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.moveTo(cx + 91, 410);
  ctx.quadraticCurveTo(cx + 87, 402, cx + 92, 396);
  ctx.stroke();
  void t;
}

function observatoryCabinAndOwl(ctx, altered) {
  // cosy side cabin, left — its window glows amber, or green when altered
  softShadow(ctx, 104, 388, 84, 12, 0.3);
  fillRoundRect(ctx, 40, 300, 128, 84, 5, '#7a5230');
  ctx.fillStyle = 'rgba(0,0,0,0.2)';
  for (let y = 312; y < 382; y += 14) ctx.fillRect(40, y, 128, 2.6);
  poly(ctx, [[28, 304], [180, 304], [104, 254]], '#5a3d24');
  poly(ctx, [[28, 304], [180, 304], [104, 254]], 'rgba(0,0,0,0)');
  // snow blanket on the roof
  poly(ctx, [[34, 300], [104, 256], [174, 300], [158, 300], [104, 266], [50, 300]], '#eef5ff');
  fillRoundRect(ctx, 138, 262, 17, 34, 3, '#8d99b5');
  for (let i = 0; i < 3; i++) {
    circle(ctx, 146 + i * 7, 248 - i * 15, 8 + i * 3.4, 'rgba(240,246,255,0.75)');
  }
  // the cabin window (the difference)
  fillRoundRect(ctx, 63, 317, 44, 44, 5, '#3d2817');
  const glass = altered
    ? verticalGradient(ctx, 322, 356, [[0, '#b8ffd0'], [1, '#2ecc71']])
    : verticalGradient(ctx, 322, 356, [[0, '#ffe9b0'], [1, '#ffb84d']]);
  ctx.fillStyle = glass;
  ctx.fillRect(68, 322, 34, 34);
  radialGlow(ctx, 85, 339, 52, altered ? 'rgba(80,255,160,0.4)' : 'rgba(255,200,100,0.4)', 'rgba(255,200,100,0)');
  line(ctx, 85, 322, 85, 356, '#3d2817', 3.4);
  line(ctx, 68, 339, 102, 339, '#3d2817', 3.4);
  // silhouette of a kettle on the sill
  ellipse(ctx, 76, 350, 7, 5.4, 'rgba(40,30,20,0.85)');
  // door, wood pile and sled
  fillRoundRect(ctx, 122, 326, 32, 58, 12, '#4a3520');
  circle(ctx, 147, 356, 2.8, '#e8b64c');
  for (let row = 0; row < 3; row++) {
    for (let i = 0; i < 4 - (row === 2 ? 1 : 0); i++) {
      const x = 176 + i * 17 + row * 8;
      const y = 376 - row * 15;
      circle(ctx, x, y, 8, '#a97c4f');
      ring(ctx, x, y, 5, '#7a5230', 2);
      circle(ctx, x, y, 1.8, '#7a5230');
    }
  }
  ctx.strokeStyle = '#9e3d4e';
  ctx.lineWidth = 5;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(34, 428);
  ctx.lineTo(104, 428);
  ctx.quadraticCurveTo(118, 428, 116, 414);
  ctx.stroke();
  for (let i = 0; i < 4; i++) fillRoundRect(ctx, 42 + i * 17, 414, 13, 6, 3, '#c1556a');
  // the owl on her stump — asleep in the original, wide awake when altered
  poly(ctx, [[104, 404], [152, 404], [146, 446], [110, 446]], '#6b4a2e');
  ellipse(ctx, 128, 404, 24, 7, '#c9a86a');
  ring(ctx, 128, 404, 15, '#a97c4f', 2.4);
  ring(ctx, 128, 404, 8, '#a97c4f', 2);
  owl(ctx, 128, 400, 1.06, altered);
  // snowy pines framing the meadow (the tall right one sheds snow when altered)
  pineTree(ctx, 30, 452, 148, 411, true);
  pineTree(ctx, 556, 462, 168, 412, true);
  pineTree(ctx, 512, 452, 196, 413, !altered);
  pineTree(ctx, 452, 438, 118, 414, true);
  pineTree(ctx, 196, 442, 104, 415, true);
  // snowman with carrot nose — scarf in the original, bow tie when altered
  const sx = 392, sy = 470;
  softShadow(ctx, sx, sy + 2, 40, 8, 0.25);
  circle(ctx, sx, sy - 22, 27, '#f4f9ff');
  circle(ctx, sx, sy - 58, 19, '#fbfdff');
  circle(ctx, sx, sy - 86, 14, '#ffffff');
  circle(ctx, sx - 5, sy - 90, 2.4, '#1c2030');
  circle(ctx, sx + 5, sy - 90, 2.4, '#1c2030');
  poly(ctx, [[sx, sy - 86], [sx + 22, sy - 82], [sx, sy - 80]], '#e4572e');
  ctx.strokeStyle = '#1c2030';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(sx, sy - 80, 7, 0.25 * Math.PI, 0.8 * Math.PI);
  ctx.stroke();
  circle(ctx, sx - 10, sy - 82, 3.6, 'rgba(242,167,187,0.8)');
  for (let i = 0; i < 3; i++) circle(ctx, sx, sy - 66 + i * 13, 3, '#1c2030');
  // stick arms
  line(ctx, sx - 17, sy - 62, sx - 44, sy - 84, '#5a3d24', 4);
  line(ctx, sx - 36, sy - 77, sx - 44, sy - 92, '#5a3d24', 3);
  line(ctx, sx + 17, sy - 62, sx + 42, sy - 78, '#5a3d24', 4);
  line(ctx, sx + 34, sy - 72, sx + 44, sy - 84, '#5a3d24', 3);
  if (altered) {
    poly(ctx, [[sx, sy - 70], [sx - 15, sy - 78], [sx - 15, sy - 62]], '#e63950');
    poly(ctx, [[sx, sy - 70], [sx + 15, sy - 78], [sx + 15, sy - 62]], '#e63950');
    circle(ctx, sx, sy - 70, 4, '#b81f38');
  } else {
    fillRoundRect(ctx, sx - 15, sy - 76, 30, 11, 5, '#2e8a8a');
    fillRoundRect(ctx, sx + 6, sy - 66, 11, 30, 4, '#2e8a8a');
    ctx.fillStyle = '#ffd166';
    ctx.fillRect(sx - 15, sy - 72, 30, 3.4);
    ctx.fillRect(sx + 6, sy - 52, 11, 3.4);
    ctx.fillRect(sx + 6, sy - 42, 11, 3.4);
  }
  // top hat
  fillRoundRect(ctx, sx - 13, sy - 112, 26, 16, 3, '#2c2c34');
  ellipse(ctx, sx, sy - 97, 19, 4.6, '#2c2c34');
  ctx.fillStyle = '#e63950';
  ctx.fillRect(sx - 13, sy - 102, 26, 5);
}

export function paintObservatory(ctx, altered, t) {
  observatorySky(ctx, altered, t);
  observatoryMountains(ctx);
  observatoryDome(ctx, altered, t);
  observatoryCabinAndOwl(ctx, altered);
}

/* ------------------------------------------------------------------ */
/* Scene 4 — Market Morning                                            */
/* ------------------------------------------------------------------ */

export const MARKET_DIFFERENCES = [
  { x: 110, y: 214, label: 'The fruit stall awning turned green' },
  { x: 70, y: 278, label: 'The apples became oranges' },
  { x: 507, y: 150, label: 'The bakery sign now says SALE' },
  { x: 174, y: 118, label: 'One bunting flag changed colour' },
  { x: 529, y: 436, label: 'The bicycle lost its front basket' },
  { x: 250, y: 442, label: 'A cat appeared by the fountain' },
  { x: 392, y: 176, label: 'The clock tower shows a different hour' },
];

function marketBackdrop(ctx, altered, t) {
  ctx.fillStyle = verticalGradient(ctx, 0, 500, [[0, '#8fd0f2'], [0.5, '#cdeffd'], [0.8, '#fdf0d0'], [1, '#f7dcb0']]);
  ctx.fillRect(0, 0, 580, 500);
  radialGlow(ctx, 76, 64, 110, 'rgba(255,236,170,0.85)', 'rgba(255,236,170,0)');
  circle(ctx, 76, 64, 30, '#fff3c4');
  circle(ctx, 76, 64, 24, '#ffe9a3');
  cloud(ctx, 220, 62, 0.95, 'rgba(255,255,255,0.92)');
  cloud(ctx, 470, 48, 0.8, 'rgba(255,255,255,0.9)');
  cloud(ctx, 350, 104, 0.6, 'rgba(255,255,255,0.75)');
  // row of townhouses behind the stalls
  const houses = [
    { x: 6, w: 104, h: 210, wall: '#f2c49b', roof: '#9e3d4e' },
    { x: 112, w: 96, h: 244, wall: '#f7e3bc', roof: '#5a7ea6' },
    { x: 210, w: 92, h: 196, wall: '#f2a7a7', roof: '#7a4a63' },
    { x: 440, w: 134, h: 226, wall: '#cfe3c0', roof: '#2e6e5e' },
  ];
  for (const house of houses) {
    const top = 352 - house.h;
    fillRoundRect(ctx, house.x, top + 34, house.w, house.h - 34, 4, house.wall);
    poly(ctx, [[house.x - 6, top + 38], [house.x + house.w + 6, top + 38], [house.x + house.w / 2, top]], house.roof);
    for (let row = 0; row < 2; row++) {
      for (let col = 0; col < 2; col++) {
        const wx = house.x + 16 + col * (house.w - 52);
        const wy = top + 56 + row * 62;
        if (wy + 40 < 352) windowPane(ctx, wx, wy, 22, 32, false, '#5a3d24');
        // flower box under each window
        fillRoundRect(ctx, wx - 3, wy + 34, 28, 8, 3, '#8a5a33');
        for (let i = 0; i < 4; i++) flower(ctx, wx + 3 + i * 7, wy + 33, 4.4, ['#f27bb1', '#e4572e', '#ffd166'][i % 3], '#fff3c4', 5);
      }
    }
  }
  // clock tower centre-right — the hour differs when altered
  fillRoundRect(ctx, 356, 128, 72, 224, 5, '#e8dcc0');
  ctx.fillStyle = 'rgba(120,90,55,0.25)';
  for (let y = 150; y < 348; y += 24) ctx.fillRect(356, y, 72, 2.6);
  poly(ctx, [[348, 132], [436, 132], [392, 66]], '#9e3d4e');
  line(ctx, 392, 66, 392, 48, '#5a3d24', 3.4);
  poly(ctx, [[392, 48], [414, 54], [392, 60]], '#e8b64c');
  circle(ctx, 392, 176, 30, '#5a3d24');
  circle(ctx, 392, 176, 26, '#fdf6e0');
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    line(ctx, 392 + Math.cos(a) * 20, 176 + Math.sin(a) * 20, 392 + Math.cos(a) * 24, 176 + Math.sin(a) * 24, '#5a3d24', i % 3 === 0 ? 3 : 1.6);
  }
  const hourAngle = altered ? ((2.0 / 12) * Math.PI * 2 - Math.PI / 2) : ((9.0 / 12) * Math.PI * 2 - Math.PI / 2);
  line(ctx, 392, 176, 392 + Math.cos(hourAngle) * 15, 176 + Math.sin(hourAngle) * 15, '#1c2030', 4.6);
  line(ctx, 392, 176, 392, 176 - 21, '#1c2030', 3.2);
  circle(ctx, 392, 176, 3.6, '#a97c2f');
  windowPane(ctx, 380, 232, 24, 36, false, '#5a3d24');
  fillRoundRect(ctx, 374, 300, 36, 52, 16, '#4a3520');
  // bakery sign on the green house — OPEN, or SALE when altered
  fillRoundRect(ctx, 448, 132, 118, 36, 8, '#fdf6e0');
  roundRect(ctx, 448, 132, 118, 36, 8);
  ctx.strokeStyle = '#2e6e5e';
  ctx.lineWidth = 3.4;
  ctx.stroke();
  textLabel(ctx, altered ? 'SALE!' : 'BAKERY', 507, 151, 23, altered ? '#c93b3b' : '#2e6e5e');
  // bunting strung across the square (middle flag changes colour)
  const colours = ['#e4572e', '#e8b64c', '#5b8dd9', '#f27bb1', '#3d9957', '#8b5cf6', '#e4572e', '#e8b64c', '#5b8dd9'];
  const shown = colours.slice();
  if (altered) shown[4] = '#1c2030';
  buntingString(ctx, 18, 88, 330, 66, 52, shown, 9, 17);
  buntingString(ctx, 330, 66, 566, 96, 46, ['#3d9957', '#f27bb1', '#e8b64c', '#5b8dd9', '#e4572e', '#8b5cf6', '#3d9957'], 7, 16);
  void t;
}

function marketGround(ctx) {
  ctx.fillStyle = verticalGradient(ctx, 352, 500, [[0, '#e0c9a0'], [1, '#c2a678']]);
  ctx.fillRect(0, 352, 580, 148);
  const rng = new SeededRandom(501);
  for (let i = 0; i < 130; i++) {
    ellipse(ctx, rng.range(6, 574), rng.range(360, 494), rng.range(10, 20), rng.range(4, 7), `rgba(120,90,55,${rng.range(0.08, 0.2)})`);
  }
  // central medallion paving
  ellipse(ctx, 290, 452, 120, 34, 'rgba(158,61,78,0.35)');
  ellipse(ctx, 290, 452, 96, 26, 'rgba(243,233,210,0.5)');
  ellipse(ctx, 290, 452, 64, 17, 'rgba(232,182,76,0.45)');
  star(ctx, 290, 452, 15, 'rgba(158,61,78,0.65)');
}

function marketStall(ctx, x, y, awningA, awningB, seed, goods) {
  softShadow(ctx, x + 84, y + 128, 96, 12);
  // posts and counter
  for (const px of [x + 6, x + 156]) fillRoundRect(ctx, px, y, 8, 126, 3, '#6b4a2e');
  fillRoundRect(ctx, x - 2, y + 76, 172, 14, 4, '#8a5a33');
  fillRoundRect(ctx, x + 4, y + 90, 160, 36, 4, '#a97c4f');
  ctx.fillStyle = 'rgba(61,40,23,0.3)';
  for (let i = 0; i < 6; i++) ctx.fillRect(x + 16 + i * 26, y + 90, 3, 36);
  // striped scalloped awning
  const awnW = 184;
  for (let i = 0; i < 8; i++) {
    const sx = x - 8 + i * (awnW / 8);
    poly(ctx, [[sx, y - 34], [sx + awnW / 8, y - 34], [sx + awnW / 8 + 6, y + 8], [sx - 2, y + 8]], i % 2 ? awningB : awningA);
    ellipse(ctx, sx + awnW / 16 + 2, y + 9, awnW / 16, 7, i % 2 ? awningB : awningA);
  }
  line(ctx, x - 10, y - 34, x + awnW - 6, y - 34, 'rgba(61,40,23,0.6)', 4);
  // goods piled on the counter
  const rng = new SeededRandom(seed);
  goods(ctx, x, y, rng);
  // crates and sacks at the foot
  crate(ctx, x + 8, y + 128, 40, 30);
  crate(ctx, x + 118, y + 128, 40, 30, '#8a5a33');
  ellipse(ctx, x + 84, y + 146, 20, 14, '#c9a86a');
  ellipse(ctx, x + 84, y + 136, 13, 8, '#b8935a');
}

function fruitPile(ctx, cx, cy, fruit, leafColour) {
  // pyramid of round fruit in a shallow crate
  fillRoundRect(ctx, cx - 34, cy + 8, 68, 16, 3, '#8a5a33');
  const rows = [5, 4, 3];
  rows.forEach((count, row) => {
    for (let i = 0; i < count; i++) {
      const x = cx + (i - (count - 1) / 2) * 14;
      const y = cy + 4 - row * 11;
      circle(ctx, x, y, 8, fruit);
      circle(ctx, x - 2.6, y - 2.6, 2.4, 'rgba(255,255,255,0.55)');
      leaf(ctx, x + 2, y - 7, 9, -0.7, leafColour);
    }
  });
}

function marketStalls(ctx, altered) {
  // fruit stall, left — red awning, or green when altered; apples or oranges
  marketStall(ctx, 26, 230, altered ? '#2e8a5e' : '#c93b3b', '#fdf3dc', 511, (c, x, y) => {
    fruitPile(c, x + 44, y + 52, altered ? '#f2852e' : '#d93b3b', '#2e7d46');
    fruitPile(c, x + 118, y + 52, '#ffd166', '#3d9957');
    // hanging banana bunch and grape cluster
    for (let i = 0; i < 4; i++) {
      c.strokeStyle = '#f2c53d';
      c.lineWidth = 6;
      c.lineCap = 'round';
      c.beginPath();
      c.moveTo(x + 82, y + 14);
      c.quadraticCurveTo(x + 70 + i * 8, y + 34, x + 66 + i * 10, y + 46);
      c.stroke();
    }
    const grapeRng = new SeededRandom(512);
    for (let i = 0; i < 14; i++) {
      circle(c, x + 152 + grapeRng.range(-9, 9), y + 22 + grapeRng.range(0, 26), 5.4, grapeRng.pick(['#7d4a9e', '#8b5cf6', '#6b3d8a']));
    }
    leaf(c, x + 152, y + 14, 16, -0.4, '#2e7d46');
    // price sign
    fillRoundRect(c, x + 30, y + 66, 34, 16, 3, '#fdf6e0');
    textLabel(c, altered ? '2 for 1' : 'fresh!', x + 47, y + 74, 10.5, '#5a3d24');
  });
  // flower stall, right
  marketStall(ctx, 384, 238, '#5b8dd9', '#fdf3dc', 513, (c, x, y, rng) => {
    for (let bucket = 0; bucket < 3; bucket++) {
      const bx = x + 34 + bucket * 52;
      poly(c, [[bx - 15, y + 44], [bx + 15, y + 44], [bx + 11, y + 76], [bx - 11, y + 76]], '#7d8fa3');
      for (let i = 0; i < 7; i++) {
        const fx = bx + rng.range(-15, 15);
        const fy = y + rng.range(6, 30);
        line(c, bx, y + 48, fx, fy + 6, '#2e7d46', 2.6);
        flower(c, fx, fy, rng.range(7, 10), rng.pick(['#f27bb1', '#e4572e', '#ffd166', '#8b5cf6', '#f4f7fa']), '#fff3c4', 6);
      }
    }
  });
  // bread stall peeking centre-back
  marketStall(ctx, 206, 262, '#e8b64c', '#fdf3dc', 514, (c, x, y, rng) => {
    for (let i = 0; i < 5; i++) {
      const bx = x + 26 + i * 30;
      ellipse(c, bx, y + 58, 15, 10, '#d99a4e');
      ellipse(c, bx, y + 54, 13, 8, '#eab266');
      for (let s = 0; s < 3; s++) line(c, bx - 7 + s * 7, y + 50, bx - 4 + s * 7, y + 56, '#b87a34', 2.4);
    }
    for (let i = 0; i < 6; i++) {
      const bx = x + 30 + i * 24;
      ellipse(c, bx, y + 34, 10, 6.4, rng.pick(['#eab266', '#d99a4e', '#c9853e']), 0.3);
    }
  });
}

function marketForeground(ctx, altered, t) {
  // little fountain in the square centre
  const cx = 290;
  softShadow(ctx, cx, 470, 62, 10);
  ellipse(ctx, cx, 458, 56, 15, '#7d8fa3');
  ellipse(ctx, cx, 452, 56, 15, '#a9bccd');
  ellipse(ctx, cx, 451, 46, 11, '#6fd3e4');
  poly(ctx, [[cx - 7, 452], [cx + 7, 452], [cx + 5, 416], [cx - 5, 416]], '#8fa5ba');
  ellipse(ctx, cx, 418, 26, 8, '#a9bccd');
  ellipse(ctx, cx, 416, 20, 6, '#8fe0ec');
  ctx.strokeStyle = 'rgba(160,230,245,0.9)';
  ctx.lineWidth = 2.8;
  ctx.lineCap = 'round';
  for (const side of [-1, 1]) {
    ctx.beginPath();
    ctx.moveTo(cx + side * 6, 404);
    ctx.quadraticCurveTo(cx + side * 26, 410, cx + side * 28, 428);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(cx + side * 18, 420);
    ctx.quadraticCurveTo(cx + side * 40, 432, cx + side * 42, 450);
    ctx.stroke();
  }
  circle(ctx, cx, 398, 6, '#e8b64c');
  // pigeons pecking around the paving
  for (const [px, py, flip] of [[196, 478, 1], [222, 488, -1], [368, 484, 1], [402, 474, -1]]) {
    const peck = Math.sin(t * 3 + px) > 0.6 ? 3 : 0;
    ellipse(ctx, px, py, 11, 7.4, '#8b93a7', flip * 0.15);
    circle(ctx, px + flip * 10, py - 6 + peck, 4.6, '#5a6d94');
    poly(ctx, [[px + flip * 14, py - 6 + peck], [px + flip * 19, py - 4 + peck], [px + flip * 14, py - 3 + peck]], '#e4572e');
    poly(ctx, [[px - flip * 10, py - 2], [px - flip * 20, py - 8], [px - flip * 18, py + 2]], '#6b7f95');
    line(ctx, px - 2, py + 7, px - 2, py + 12, '#e4572e', 2);
    line(ctx, px + 3, py + 7, px + 3, py + 12, '#e4572e', 2);
  }
  // the cat appears by the fountain only in the altered picture
  if (altered) sittingCat(ctx, 250, 466, 0.78, '#2c2c34', '#f3e9d2', { eyesOpen: true });
  // bicycle leaning right — front basket present, or missing when altered
  const bx = 478, by = 452;
  softShadow(ctx, bx + 20, by + 34, 66, 8);
  for (const wx of [bx - 34, bx + 52]) {
    ring(ctx, wx, by + 16, 21, '#2c2c34', 4);
    ring(ctx, wx, by + 16, 17, 'rgba(120,130,150,0.7)', 1.6);
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI;
      line(ctx, wx - Math.cos(a) * 18, by + 16 - Math.sin(a) * 18, wx + Math.cos(a) * 18, by + 16 + Math.sin(a) * 18, 'rgba(120,130,150,0.55)', 1.4);
    }
    circle(ctx, wx, by + 16, 3.4, '#5a3d24');
  }
  ctx.strokeStyle = '#c93b3b';
  ctx.lineWidth = 5;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(bx - 34, by + 16);
  ctx.lineTo(bx - 6, by - 18);
  ctx.lineTo(bx + 40, by - 16);
  ctx.lineTo(bx + 52, by + 16);
  ctx.moveTo(bx - 6, by - 18);
  ctx.lineTo(bx + 8, by + 16);
  ctx.lineTo(bx + 40, by - 16);
  ctx.moveTo(bx + 8, by + 16);
  ctx.lineTo(bx - 34, by + 16);
  ctx.stroke();
  line(ctx, bx - 14, by - 24, bx + 2, by - 24, '#5a3d24', 6);   // saddle
  line(ctx, bx + 40, by - 16, bx + 46, by - 30, '#2c2c34', 4.4); // handlebar stem
  ctx.beginPath();
  ctx.arc(bx + 48, by - 32, 8, Math.PI * 0.9, Math.PI * 2.1);
  ctx.strokeStyle = '#2c2c34';
  ctx.lineWidth = 4;
  ctx.stroke();
  circle(ctx, bx + 8, by + 16, 7, '#8b93a7');
  if (!altered) {
    // wicker basket full of flowers on the handlebars
    poly(ctx, [[bx + 34, by - 26], [bx + 68, by - 26], [bx + 62, by - 2], [bx + 40, by - 2]], '#b8935a');
    ctx.strokeStyle = 'rgba(90,61,36,0.65)';
    ctx.lineWidth = 2;
    for (let i = 0; i < 4; i++) line(ctx, bx + 36, by - 20 + i * 6, bx + 66, by - 20 + i * 6, 'rgba(90,61,36,0.55)', 2);
    for (let i = 0; i < 5; i++) line(ctx, bx + 40 + i * 6, by - 26, bx + 42 + i * 5, by - 2, 'rgba(90,61,36,0.45)', 2);
    const rng = new SeededRandom(515);
    for (let i = 0; i < 6; i++) {
      flower(ctx, bx + 40 + rng.range(0, 22), by - 30 + rng.range(-4, 2), rng.range(6, 8.6), rng.pick(['#f27bb1', '#ffd166', '#e4572e']), '#fff3c4', 5);
    }
  }
  // shopper with a tote bag, mid-left; child with a balloon, centre
  const sx = 228, sy = 430;
  softShadow(ctx, sx, sy + 42, 22, 6);
  fillRoundRect(ctx, sx - 11, sy + 12, 9, 30, 4, '#35507e');
  fillRoundRect(ctx, sx + 3, sy + 12, 9, 30, 4, '#35507e');
  poly(ctx, [[sx - 15, sy + 16], [sx + 15, sy + 16], [sx + 10, sy - 20], [sx - 10, sy - 20]], '#2e8a8a');
  circle(ctx, sx, sy - 30, 11, '#8a5a3b');
  ctx.beginPath();
  ctx.arc(sx, sy - 33, 11.4, Math.PI, Math.PI * 2);
  ctx.fillStyle = '#2c2c34';
  ctx.fill();
  circle(ctx, sx, sy - 45, 6, '#2c2c34');
  line(ctx, sx - 12, sy - 14, sx - 24, sy + 8, '#8a5a3b', 6);
  line(ctx, sx + 12, sy - 14, sx + 24, sy + 4, '#8a5a3b', 6);
  fillRoundRect(ctx, sx + 18, sy + 2, 20, 24, 3, '#f2c53d');
  flower(ctx, sx + 28, sy + 14, 6, '#e4572e', '#fff3c4', 5);
  const kx = 352, ky = 444;
  softShadow(ctx, kx, ky + 34, 17, 5);
  fillRoundRect(ctx, kx - 8, ky + 10, 7, 24, 3, '#9e3d4e');
  fillRoundRect(ctx, kx + 2, ky + 10, 7, 24, 3, '#9e3d4e');
  fillRoundRect(ctx, kx - 11, ky - 14, 22, 26, 7, '#f2852e');
  circle(ctx, kx, ky - 24, 9.4, '#f2c49b');
  ctx.beginPath();
  ctx.arc(kx, ky - 27, 9.6, Math.PI, Math.PI * 2);
  ctx.fillStyle = '#5a3d24';
  ctx.fill();
  line(ctx, kx + 10, ky - 8, kx + 26, ky - 30, '#f2c49b', 5.4);
  ctx.strokeStyle = 'rgba(61,40,23,0.7)';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(kx + 26, ky - 30);
  ctx.quadraticCurveTo(kx + 34, ky - 52, kx + 30, ky - 70);
  ctx.stroke();
  ellipse(ctx, kx + 30, ky - 88, 17, 21, '#e63950');
  ellipse(ctx, kx + 24, ky - 96, 6, 9, 'rgba(255,255,255,0.5)', -0.4);
  poly(ctx, [[kx + 26, ky - 68], [kx + 34, ky - 68], [kx + 30, ky - 62]], '#b81f38');
  // barrels and a round tree at the edges
  barrel(ctx, 16, 442, 32, 42, '#8a5a33');
  barrel(ctx, 50, 448, 28, 36, '#96683c');
  roundTree(ctx, 548, 446, 0.92, 516, ['#2e7d46', '#3d9957', '#57b06a', '#7cc47f']);
}

export function paintMarket(ctx, altered, t) {
  marketBackdrop(ctx, altered, t);
  marketGround(ctx);
  marketStalls(ctx, altered);
  marketForeground(ctx, altered, t);
}
