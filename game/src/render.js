// Rendering: the gallery wall, gilt frames, HUD, markers and overlays.
// Everything is drawn fresh each frame from GameState; scene painters fill
// the two picture panels, this module owns everything around them.

import {
  FONT_DISPLAY, FONT_UI, PALETTE, PANEL_H, PANEL_LEFT_X, PANEL_RIGHT_X,
  PANEL_W, PANEL_Y, VIEW_H, VIEW_W, easeOutBack, formatClock, panelOrigin,
} from './config.js';
import { PHASE } from './state.js';
import { SCENES } from './scenes.js';
import {
  circle, ellipse, fillRoundRect, line, poly, radialGlow, ring, roundRect,
  softShadow, sparkle, star, textLabel, verticalGradient,
} from './art-primitives.js';
import { SeededRandom } from './random.js';

// Bottom-bar buttons, shared with input handling.
export const BUTTONS = [
  { id: 'hint', label: 'Hint', key: 'H', x: 34, y: 644, w: 132, h: 52 },
  { id: 'pause', label: 'Pause', key: 'P', x: 178, y: 644, w: 132, h: 52 },
  { id: 'restart', label: 'Restart', key: 'R', x: 322, y: 644, w: 142, h: 52 },
  { id: 'mute', label: 'Sound', key: 'M', x: 476, y: 644, w: 132, h: 52 },
  { id: 'levels', label: 'Scenes', key: 'L', x: 620, y: 644, w: 132, h: 52 },
];

export function titleCardRect(index) {
  const w = 268, h = 196, gap = 22;
  const total = SCENES.length * w + (SCENES.length - 1) * gap;
  return { x: (VIEW_W - total) / 2 + index * (w + gap), y: 330, w, h };
}

export function overlayPrimaryButton() {
  return { x: VIEW_W / 2 - 150, y: 512, w: 300, h: 58 };
}

export function pointInRect(px, py, rect) {
  return px >= rect.x && px <= rect.x + rect.w && py >= rect.y && py <= rect.y + rect.h;
}

function drawWall(ctx) {
  ctx.fillStyle = verticalGradient(ctx, 0, VIEW_H, [[0, '#232a45'], [0.55, '#1a2036'], [1, '#12172a']]);
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  // faint damask dots on the gallery wall
  ctx.fillStyle = 'rgba(243,233,210,0.05)';
  for (let y = 18; y < VIEW_H; y += 36) {
    for (let x = ((y / 36) % 2) * 18 + 12; x < VIEW_W; x += 36) {
      circle(ctx, x, y, 2.2, 'rgba(243,233,210,0.05)');
    }
  }
  radialGlow(ctx, VIEW_W / 2, 330, 640, 'rgba(255,217,138,0.10)', 'rgba(255,217,138,0)');
}

function drawHeart(ctx, x, y, size, filled) {
  ctx.beginPath();
  ctx.moveTo(x, y + size * 0.9);
  ctx.bezierCurveTo(x - size * 1.25, y + size * 0.1, x - size * 0.72, y - size * 0.95, x, y - size * 0.32);
  ctx.bezierCurveTo(x + size * 0.72, y - size * 0.95, x + size * 1.25, y + size * 0.1, x, y + size * 0.9);
  ctx.fillStyle = filled ? PALETTE.heartFull : PALETTE.heartEmpty;
  ctx.fill();
  if (filled) ellipse(ctx, x - size * 0.36, y - size * 0.3, size * 0.2, size * 0.13, 'rgba(255,255,255,0.55)', -0.5);
}

function drawHud(ctx, state, now) {
  // top plaque
  fillRoundRect(ctx, 24, 14, VIEW_W - 48, 82, 14, PALETTE.hudPanel);
  roundRect(ctx, 24, 14, VIEW_W - 48, 82, 14);
  ctx.strokeStyle = PALETTE.hudPanelEdge;
  ctx.lineWidth = 2;
  ctx.stroke();

  // left: game + scene titles
  textLabel(ctx, 'SEVEN SMALL SECRETS', 48, 36, 16, PALETTE.gold, 'left', 'bold', FONT_UI);
  textLabel(ctx, state.scene.title, 48, 66, 24, PALETTE.parchment, 'left', 'bold', FONT_DISPLAY);

  // centre: the big counter the whole game is about
  const counter = `Found ${state.foundCount} / 7`;
  const remain = state.remainingCount === 1 ? '1 secret remains' : `${state.remainingCount} secrets remain`;
  fillRoundRect(ctx, 452, 24, 372, 62, 31, 'rgba(232,182,76,0.14)');
  roundRect(ctx, 452, 24, 372, 62, 31);
  ctx.strokeStyle = PALETTE.gold;
  ctx.lineWidth = 2.4;
  ctx.stroke();
  textLabel(ctx, counter, 572, 47, 32, PALETTE.goldBright, 'center', 'bold', FONT_DISPLAY);
  textLabel(ctx, remain, 732, 47, 16.5, PALETTE.parchment, 'center', 'bold', FONT_UI);
  // progress pips along the bottom of the counter pill
  for (let i = 0; i < 7; i++) {
    const x = 566 + i * 25;
    const found = state.found.has(i);
    circle(ctx, x, 73, found ? 7.4 : 5.8, found ? PALETTE.foundRing : 'rgba(243,233,210,0.28)');
    if (found) {
      ctx.strokeStyle = '#0d3b21';
      ctx.lineWidth = 2.4;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(x - 3.2, 73);
      ctx.lineTo(x - 0.9, 75.8);
      ctx.lineTo(x + 3.6, 69.8);
      ctx.stroke();
    }
  }

  // right: score, clock, hearts, hints
  textLabel(ctx, 'SCORE', 852, 34, 13, PALETTE.parchmentDim, 'left', 'bold', FONT_UI);
  textLabel(ctx, String(state.totalScore), 852, 64, 30, PALETTE.parchment, 'left', 'bold', FONT_DISPLAY);
  const urgent = state.timeLeft <= 30 && state.phase === PHASE.PLAYING;
  const blink = urgent && Math.sin(now * 6) > 0;
  textLabel(ctx, 'TIME', 1012, 34, 13, PALETTE.parchmentDim, 'left', 'bold', FONT_UI);
  textLabel(ctx, formatClock(state.timeLeft), 1012, 64, 30, blink ? PALETTE.missMark : PALETTE.parchment, 'left', 'bold', FONT_DISPLAY);
  // timer bar
  fillRoundRect(ctx, 1012, 80, 96, 7, 3.5, 'rgba(243,233,210,0.18)');
  const frac = Math.max(0, Math.min(1, state.timeLeft / 240));
  fillRoundRect(ctx, 1012, 80, 96 * frac, 7, 3.5, urgent ? PALETTE.missMark : PALETTE.gold);
  for (let i = 0; i < 3; i++) drawHeart(ctx, 1152 + i * 34, 42, 13, i < state.hearts);
  textLabel(ctx, `Hints × ${state.hintsLeft}`, 1152 + 34, 72, 16, PALETTE.hintRing, 'center', 'bold', FONT_UI);
  void now;
}

// The frame is painted in two passes: the gilt bands go down first, the
// picture is hung inside them, then the nameplate is screwed on top.
function drawFrameBands(ctx, side) {
  const o = panelOrigin(side);
  softShadow(ctx, o.x + PANEL_W / 2, o.y + PANEL_H + 18, PANEL_W / 2 + 14, 16, 0.4);
  fillRoundRect(ctx, o.x - 12, o.y - 12, PANEL_W + 24, PANEL_H + 24, 10, PALETTE.frameWoodDark);
  fillRoundRect(ctx, o.x - 9, o.y - 9, PANEL_W + 18, PANEL_H + 18, 8, PALETTE.frameWood);
  fillRoundRect(ctx, o.x - 4, o.y - 4, PANEL_W + 8, PANEL_H + 8, 5, PALETTE.brass);
}

function drawFramePlate(ctx, side, label) {
  const o = panelOrigin(side);
  for (const [cx, cy] of [[o.x - 6, o.y - 6], [o.x + PANEL_W + 6, o.y - 6], [o.x - 6, o.y + PANEL_H + 6], [o.x + PANEL_W + 6, o.y + PANEL_H + 6]]) {
    circle(ctx, cx, cy, 6.4, PALETTE.gold);
    circle(ctx, cx, cy, 3, PALETTE.brass);
  }
  const plateW = 168;
  fillRoundRect(ctx, o.x + PANEL_W / 2 - plateW / 2, o.y - 22, plateW, 26, 8, '#2c2114');
  roundRect(ctx, o.x + PANEL_W / 2 - plateW / 2, o.y - 22, plateW, 26, 8);
  ctx.strokeStyle = PALETTE.gold;
  ctx.lineWidth = 2;
  ctx.stroke();
  textLabel(ctx, label, o.x + PANEL_W / 2, o.y - 8, 16, PALETTE.goldBright, 'center', 'bold', FONT_UI);
}

function drawPanelPicture(ctx, state, side, t) {
  const o = panelOrigin(side);
  ctx.save();
  roundRect(ctx, o.x, o.y, PANEL_W, PANEL_H, 3);
  ctx.clip();
  ctx.translate(o.x, o.y);
  state.scene.paint(ctx, side === 1, t);
  // gentle vignette so the picture sits inside its frame
  const vignette = ctx.createRadialGradient(PANEL_W / 2, PANEL_H / 2, PANEL_H * 0.42, PANEL_W / 2, PANEL_H / 2, PANEL_H * 0.86);
  vignette.addColorStop(0, 'rgba(0,0,0,0)');
  vignette.addColorStop(1, 'rgba(20,14,8,0.20)');
  ctx.fillStyle = vignette;
  ctx.fillRect(0, 0, PANEL_W, PANEL_H);
  ctx.restore();
}

function drawFoundMarkers(ctx, state, now) {
  for (const side of [0, 1]) {
    const o = panelOrigin(side);
    state.scene.differences.forEach((diff, i) => {
      if (!state.found.has(i)) return;
      const age = now - (state.foundAt.get(i) ?? now - 1);
      const pop = easeOutBack(Math.min(1, age / 0.45));
      const r = 35 * pop + Math.sin(now * 2.4 + i) * 1.6;
      const x = o.x + diff.x;
      const y = o.y + diff.y;
      radialGlow(ctx, x, y, r + 16, 'rgba(61,220,132,0.28)', 'rgba(61,220,132,0)');
      ring(ctx, x, y, r + 4, 'rgba(255,255,255,0.9)', 5.4);
      ring(ctx, x, y, r + 4, PALETTE.foundRing, 3.4);
      // numbered badge at the ring's shoulder
      const bx = x + (r + 4) * 0.72;
      const by = y - (r + 4) * 0.72;
      circle(ctx, bx, by, 13, PALETTE.foundRing);
      ring(ctx, bx, by, 13, '#ffffff', 2.6);
      textLabel(ctx, String(i + 1), bx, by + 0.5, 15, '#0d3b21', 'center', 'bold', FONT_UI);
    });
  }
}

function drawHintRing(ctx, state, now) {
  if (state.hintTarget < 0) return;
  const diff = state.scene.differences[state.hintTarget];
  for (const side of [0, 1]) {
    const o = panelOrigin(side);
    const x = o.x + diff.x;
    const y = o.y + diff.y;
    const pulse = 0.5 + 0.5 * Math.sin(now * 5);
    const r = 62 + pulse * 14;
    radialGlow(ctx, x, y, r + 26, `rgba(255,209,102,${0.20 + pulse * 0.14})`, 'rgba(255,209,102,0)');
    ctx.save();
    ctx.setLineDash([12, 9]);
    ctx.lineDashOffset = -now * 34;
    ring(ctx, x, y, r, PALETTE.hintRing, 4);
    ctx.restore();
    sparkle(ctx, x, y - r - 8, 11, PALETTE.hintRing);
    textLabel(ctx, '?', x, y + 2, 30, 'rgba(255,209,102,0.9)', 'center', 'bold', FONT_DISPLAY);
  }
}

function drawMissMarks(ctx, state, now) {
  for (const mark of state.missMarks) {
    const o = panelOrigin(mark.side);
    const age = now - mark.at;
    const alpha = Math.max(0, 1 - age / 0.9);
    const r = 17 + age * 10;
    const x = o.x + mark.x;
    const y = o.y + mark.y;
    ctx.save();
    ctx.globalAlpha = alpha;
    ring(ctx, x, y, r + 8, PALETTE.missMark, 3.4);
    line(ctx, x - r * 0.62, y - r * 0.62, x + r * 0.62, y + r * 0.62, PALETTE.missMark, 6);
    line(ctx, x + r * 0.62, y - r * 0.62, x - r * 0.62, y + r * 0.62, PALETTE.missMark, 6);
    ctx.restore();
  }
}

function drawSparkles(ctx, state, now) {
  for (const burst of state.sparkles) {
    const o = panelOrigin(burst.side);
    const age = now - burst.at;
    const rng = new SeededRandom(burst.seed);
    for (let i = 0; i < 16; i++) {
      const angle = rng.range(0, Math.PI * 2);
      const speed = rng.range(34, 104);
      const x = o.x + burst.x + Math.cos(angle) * speed * age;
      const y = o.y + burst.y + Math.sin(angle) * speed * age - age * age * 46;
      const alpha = Math.max(0, 1 - age / 1.05);
      const size = rng.range(3.4, 7.4) * (1 - age * 0.5);
      ctx.save();
      ctx.globalAlpha = alpha;
      sparkle(ctx, x, y, Math.max(1.4, size), rng.pick(['#ffd98a', '#3ddc84', '#ffffff', '#f2a7bb']));
      ctx.restore();
    }
  }
}

function drawMagnifier(ctx, mouse, state) {
  if (!mouse || !mouse.inside || state.phase !== PHASE.PLAYING) return;
  const { x, y } = mouse;
  radialGlow(ctx, x, y, 52, 'rgba(255,240,200,0.16)', 'rgba(255,240,200,0)');
  ring(ctx, x, y, 34, 'rgba(255,255,255,0.92)', 4.4);
  ring(ctx, x, y, 34, PALETTE.brass, 2.2);
  // glass glint
  ctx.save();
  ctx.strokeStyle = 'rgba(255,255,255,0.75)';
  ctx.lineWidth = 4;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.arc(x, y, 26, Math.PI * 1.08, Math.PI * 1.42);
  ctx.stroke();
  ctx.restore();
  line(ctx, x + 25, y + 25, x + 46, y + 46, PALETTE.frameWoodDark, 11);
  line(ctx, x + 25, y + 25, x + 46, y + 46, PALETTE.frameWood, 7);
  // crosshair dot at the exact click point
  circle(ctx, x, y, 3, PALETTE.goldBright);
  ring(ctx, x, y, 6.4, 'rgba(232,182,76,0.85)', 1.8);
}

function drawKeyboardCursor(ctx, cursor, state) {
  if (!cursor || !cursor.active || state.phase !== PHASE.PLAYING) return;
  const o = panelOrigin(cursor.side);
  const x = o.x + cursor.x;
  const y = o.y + cursor.y;
  ctx.save();
  ctx.setLineDash([7, 6]);
  ring(ctx, x, y, 30, PALETTE.goldBright, 3.4);
  ctx.restore();
  line(ctx, x - 12, y, x + 12, y, PALETTE.goldBright, 2.6);
  line(ctx, x, y - 12, x, y + 12, PALETTE.goldBright, 2.6);
  circle(ctx, x, y, 3, PALETTE.goldBright);
}

function drawBottomBar(ctx, state, view) {
  fillRoundRect(ctx, 24, 632, VIEW_W - 48, 76, 14, PALETTE.hudPanel);
  roundRect(ctx, 24, 632, VIEW_W - 48, 76, 14);
  ctx.strokeStyle = PALETTE.hudPanelEdge;
  ctx.lineWidth = 2;
  ctx.stroke();
  for (const button of BUTTONS) {
    const hovered = view.hoverButton === button.id;
    const disabled = button.id === 'hint' && (state.hintsLeft <= 0 || state.phase !== PHASE.PLAYING);
    fillRoundRect(ctx, button.x, button.y, button.w, button.h, 12,
      hovered && !disabled ? 'rgba(232,182,76,0.34)' : 'rgba(243,233,210,0.10)');
    roundRect(ctx, button.x, button.y, button.w, button.h, 12);
    ctx.strokeStyle = disabled ? 'rgba(243,233,210,0.18)' : PALETTE.hudPanelEdge;
    ctx.lineWidth = 2;
    ctx.stroke();
    let label = button.label;
    if (button.id === 'hint') label = `Hint ×${state.hintsLeft}`;
    if (button.id === 'pause') label = state.phase === PHASE.PAUSED ? 'Resume' : 'Pause';
    if (button.id === 'mute') label = state.muted ? 'Muted' : 'Sound';
    textLabel(ctx, label, button.x + button.w / 2 - 12, button.y + button.h / 2, 19,
      disabled ? 'rgba(243,233,210,0.35)' : PALETTE.parchment, 'center', 'bold', FONT_UI);
    // key cap
    fillRoundRect(ctx, button.x + button.w - 34, button.y + 13, 26, 26, 6, 'rgba(18,23,42,0.85)');
    textLabel(ctx, button.key, button.x + button.w - 21, button.y + 27, 15, PALETTE.goldBright, 'center', 'bold', FONT_UI);
  }
  // message / instructions on the right of the bar
  const showMessage = state.message && state.elapsed < state.messageUntil;
  const text = showMessage
    ? state.message
    : 'Click a difference in either picture. Arrows + Space work too.';
  ctx.font = `600 19px ${FONT_UI}`;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = showMessage ? PALETTE.goldBright : PALETTE.parchmentDim;
  // wrap onto two lines if needed
  const words = text.split(' ');
  const lines = [''];
  for (const word of words) {
    const trial = lines[lines.length - 1] ? `${lines[lines.length - 1]} ${word}` : word;
    if (ctx.measureText(trial).width > 452 && lines.length < 2) lines.push(word);
    else lines[lines.length - 1] = trial;
  }
  lines.forEach((lineText, i) => {
    ctx.fillText(lineText, 776, lines.length === 1 ? 670 : 656 + i * 27);
  });
}

function drawConfetti(ctx, now, seed = 7) {
  const rng = new SeededRandom(seed);
  const colours = ['#e4572e', '#e8b64c', '#3ddc84', '#5b8dd9', '#f27bb1', '#ffd98a'];
  for (let i = 0; i < 130; i++) {
    const x = rng.range(0, VIEW_W);
    const speed = rng.range(46, 118);
    const y = ((rng.range(0, VIEW_H) + now * speed) % (VIEW_H + 40)) - 20;
    const w = rng.range(6, 12);
    const sway = Math.sin(now * 2.4 + i) * 14;
    ctx.save();
    ctx.translate(x + sway, y);
    ctx.rotate(now * rng.range(1.2, 3.4) + i);
    ctx.fillStyle = colours[i % colours.length];
    ctx.fillRect(-w / 2, -w / 4, w, w / 2);
    ctx.restore();
  }
}

function drawTitleOverlay(ctx, state, now, view) {
  ctx.fillStyle = 'rgba(13,17,34,0.78)';
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  radialGlow(ctx, VIEW_W / 2, 210, 520, 'rgba(255,217,138,0.16)', 'rgba(255,217,138,0)');
  textLabel(ctx, 'SEVEN SMALL SECRETS', VIEW_W / 2, 118, 66, PALETTE.goldBright, 'center', 'bold', FONT_DISPLAY);
  textLabel(ctx, 'A spot-the-difference tour in four illustrated scenes', VIEW_W / 2, 166, 24, PALETTE.parchment, 'center', 'normal', FONT_DISPLAY);
  textLabel(ctx, 'Each pair of pictures hides seven quiet changes. Click either picture to mark one —', VIEW_W / 2, 210, 20, PALETTE.parchmentDim, 'center', 'normal', FONT_UI);
  textLabel(ctx, 'mind your three hearts, spend hints wisely, and beat the clock for bonus points.', VIEW_W / 2, 238, 20, PALETTE.parchmentDim, 'center', 'normal', FONT_UI);
  // scene cards with live painted thumbnails
  SCENES.forEach((scene, i) => {
    const rect = titleCardRect(i);
    const unlocked = i < state.unlockedScenes;
    const completed = state.completedScenes.has(i);
    const hovered = view.hoverCard === i && unlocked;
    softShadow(ctx, rect.x + rect.w / 2, rect.y + rect.h + 10, rect.w / 2, 12, 0.45);
    fillRoundRect(ctx, rect.x, rect.y, rect.w, rect.h, 14, hovered ? '#2c3557' : '#212945');
    roundRect(ctx, rect.x, rect.y, rect.w, rect.h, 14);
    ctx.strokeStyle = hovered ? PALETTE.gold : PALETTE.hudPanelEdge;
    ctx.lineWidth = hovered ? 3.4 : 2;
    ctx.stroke();
    // thumbnail: the original picture, scaled into the card
    ctx.save();
    roundRect(ctx, rect.x + 10, rect.y + 10, rect.w - 20, 118, 9);
    ctx.clip();
    ctx.translate(rect.x + 10, rect.y + 10);
    ctx.scale((rect.w - 20) / PANEL_W, 118 / PANEL_H);
    scene.paint(ctx, false, 1.4);
    ctx.restore();
    if (!unlocked) {
      ctx.fillStyle = 'rgba(13,17,34,0.62)';
      roundRect(ctx, rect.x + 10, rect.y + 10, rect.w - 20, 118, 9);
      ctx.fill();
      // padlock
      const lx = rect.x + rect.w / 2, ly = rect.y + 66;
      ctx.strokeStyle = PALETTE.parchment;
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.arc(lx, ly - 8, 13, Math.PI, Math.PI * 2);
      ctx.stroke();
      fillRoundRect(ctx, lx - 17, ly - 8, 34, 28, 6, PALETTE.gold);
      circle(ctx, lx, ly + 4, 4.6, '#2c2114');
      fillRoundRect(ctx, lx - 2.4, ly + 4, 4.8, 9, 2, '#2c2114');
    }
    textLabel(ctx, `${i + 1}. ${scene.title}`, rect.x + rect.w / 2, rect.y + 148, 19, PALETTE.parchment, 'center', 'bold', FONT_DISPLAY);
    textLabel(ctx, unlocked ? '7 secrets to find' : 'Finish the scene before', rect.x + rect.w / 2, rect.y + 174, 15.5, PALETTE.parchmentDim, 'center', 'normal', FONT_UI);
    if (completed) {
      circle(ctx, rect.x + rect.w - 24, rect.y + 24, 15, PALETTE.foundRing);
      ctx.strokeStyle = '#0d3b21';
      ctx.lineWidth = 4;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(rect.x + rect.w - 31, rect.y + 24);
      ctx.lineTo(rect.x + rect.w - 26, rect.y + 30);
      ctx.lineTo(rect.x + rect.w - 17, rect.y + 17);
      ctx.stroke();
    }
    star(ctx, rect.x + 24, rect.y + 24, 11, scene.accent);
  });
  const play = overlayPrimaryButton();
  play.y = 544;
  const hovered = view.hoverButton === 'primary';
  fillRoundRect(ctx, play.x, play.y, play.w, play.h, 29, hovered ? '#f2c53d' : PALETTE.gold);
  textLabel(ctx, 'Begin the tour  →', VIEW_W / 2, play.y + play.h / 2 + 1, 26, '#2c2114', 'center', 'bold', FONT_DISPLAY);
  textLabel(ctx, 'Mouse or touch to mark · H hint · P pause · M sound · arrows + Space to play by keyboard', VIEW_W / 2, 624, 17, PALETTE.parchmentDim, 'center', 'normal', FONT_UI);
  void now;
}

function drawEndOverlay(ctx, state, now, view) {
  const campaign = state.phase === PHASE.CAMPAIGN_COMPLETE;
  const gameOver = state.phase === PHASE.GAME_OVER;
  if (campaign) drawConfetti(ctx, now);
  ctx.fillStyle = gameOver ? 'rgba(20,14,24,0.72)' : 'rgba(13,17,34,0.62)';
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  const card = { x: VIEW_W / 2 - 300, y: 168, w: 600, h: 400 };
  softShadow(ctx, VIEW_W / 2, card.y + card.h + 16, 300, 18, 0.5);
  fillRoundRect(ctx, card.x, card.y, card.w, card.h, 20, '#212945');
  roundRect(ctx, card.x, card.y, card.w, card.h, 20);
  ctx.strokeStyle = PALETTE.gold;
  ctx.lineWidth = 3;
  ctx.stroke();
  if (campaign) {
    // trophy
    const tx = VIEW_W / 2, ty = card.y + 78;
    radialGlow(ctx, tx, ty, 86, 'rgba(255,217,138,0.4)', 'rgba(255,217,138,0)');
    poly(ctx, [[tx - 34, ty - 36], [tx + 34, ty - 36], [tx + 24, ty + 14], [tx - 24, ty + 14]], PALETTE.gold);
    ctx.strokeStyle = PALETTE.gold;
    ctx.lineWidth = 7;
    ctx.beginPath();
    ctx.arc(tx - 42, ty - 18, 16, Math.PI * 0.5, Math.PI * 1.6);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(tx + 42, ty - 18, 16, Math.PI * 1.4, Math.PI * 0.5);
    ctx.stroke();
    fillRoundRect(ctx, tx - 7, ty + 14, 14, 20, 3, PALETTE.brass);
    fillRoundRect(ctx, tx - 28, ty + 34, 56, 12, 4, PALETTE.brass);
    star(ctx, tx, ty - 12, 15, '#fff3c4');
    textLabel(ctx, 'Tour complete!', VIEW_W / 2, card.y + 176, 44, PALETTE.goldBright, 'center', 'bold', FONT_DISPLAY);
    textLabel(ctx, 'Every secret in every scene, found by your sharp eyes.', VIEW_W / 2, card.y + 216, 20, PALETTE.parchment, 'center', 'normal', FONT_UI);
    textLabel(ctx, `Final score  ${state.totalScore}`, VIEW_W / 2, card.y + 262, 32, PALETTE.parchment, 'center', 'bold', FONT_DISPLAY);
  } else if (gameOver) {
    textLabel(ctx, 'The pictures keep their secrets…', VIEW_W / 2, card.y + 84, 38, PALETTE.parchment, 'center', 'bold', FONT_DISPLAY);
    textLabel(ctx, `${state.scene.title}: you found ${state.foundCount} of 7.`, VIEW_W / 2, card.y + 134, 22, PALETTE.parchmentDim, 'center', 'normal', FONT_UI);
    textLabel(ctx, 'The seven changes are ringed behind this card —', VIEW_W / 2, card.y + 176, 19, PALETTE.parchmentDim, 'center', 'normal', FONT_UI);
    textLabel(ctx, 'study them, then try the scene again.', VIEW_W / 2, card.y + 204, 19, PALETTE.parchmentDim, 'center', 'normal', FONT_UI);
    textLabel(ctx, `Score so far  ${state.totalScore}`, VIEW_W / 2, card.y + 262, 28, PALETTE.parchment, 'center', 'bold', FONT_DISPLAY);
  } else {
    textLabel(ctx, 'Scene complete!', VIEW_W / 2, card.y + 66, 44, PALETTE.goldBright, 'center', 'bold', FONT_DISPLAY);
    textLabel(ctx, state.scene.title, VIEW_W / 2, card.y + 106, 23, PALETTE.parchment, 'center', 'normal', FONT_DISPLAY);
    for (let i = 0; i < 3; i++) {
      const earned = i < state.starsEarned;
      const pop = easeOutBack(Math.min(1, Math.max(0, (now - (view.overlayAt ?? now)) - i * 0.22) / 0.4));
      star(ctx, VIEW_W / 2 - 76 + i * 76, card.y + 166, 34 * Math.max(0.2, pop), earned ? PALETTE.gold : 'rgba(243,233,210,0.22)');
      if (earned) star(ctx, VIEW_W / 2 - 76 + i * 76, card.y + 166, 15, '#fff3c4');
    }
    const rows = [
      ['Secrets found', '7 / 7'],
      ['Time bonus', `+${state.timeBonus}`],
      ['Mistakes', String(state.misses)],
      ['Hints used', String(state.hintsUsed)],
      ['Scene score', String(state.levelScore)],
      ['Tour score', String(state.totalScore)],
    ];
    rows.forEach(([label, value], i) => {
      const y = card.y + 222 + i * 27;
      textLabel(ctx, label, VIEW_W / 2 - 150, y, 19, PALETTE.parchmentDim, 'left', 'normal', FONT_UI);
      textLabel(ctx, value, VIEW_W / 2 + 150, y, 19, PALETTE.parchment, 'right', 'bold', FONT_UI);
    });
  }
  const button = overlayPrimaryButton();
  button.y = card.y + card.h - 78;
  const hovered = view.hoverButton === 'primary';
  fillRoundRect(ctx, button.x, button.y, button.w, button.h, 29, hovered ? '#f2c53d' : PALETTE.gold);
  const label = campaign ? 'Tour again  ↺' : gameOver ? 'Try this scene again' : (state.isLastScene ? 'Finish the tour  →' : 'Next scene  →');
  textLabel(ctx, label, VIEW_W / 2, button.y + button.h / 2 + 1, 24, '#2c2114', 'center', 'bold', FONT_DISPLAY);
}

function drawPauseOverlay(ctx, state) {
  ctx.fillStyle = 'rgba(13,17,34,0.66)';
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  const card = { x: VIEW_W / 2 - 260, y: 220, w: 520, h: 280 };
  fillRoundRect(ctx, card.x, card.y, card.w, card.h, 20, '#212945');
  roundRect(ctx, card.x, card.y, card.w, card.h, 20);
  ctx.strokeStyle = PALETTE.hudPanelEdge;
  ctx.lineWidth = 2.4;
  ctx.stroke();
  textLabel(ctx, 'Paused', VIEW_W / 2, card.y + 72, 46, PALETTE.goldBright, 'center', 'bold', FONT_DISPLAY);
  textLabel(ctx, `${state.scene.title} — ${state.summaryLine().toLowerCase()}`, VIEW_W / 2, card.y + 124, 20, PALETTE.parchment, 'center', 'normal', FONT_UI);
  textLabel(ctx, 'Press P or click Resume when your eyes are ready.', VIEW_W / 2, card.y + 162, 18, PALETTE.parchmentDim, 'center', 'normal', FONT_UI);
  const button = overlayPrimaryButton();
  button.y = card.y + 196;
  fillRoundRect(ctx, button.x, button.y, button.w, button.h, 29, PALETTE.gold);
  textLabel(ctx, 'Resume  →', VIEW_W / 2, button.y + button.h / 2 + 1, 24, '#2c2114', 'center', 'bold', FONT_DISPLAY);
}

export function renderGame(ctx, state, view) {
  const now = view.now;
  ctx.save();
  if (now < state.shakeUntil) {
    const k = (state.shakeUntil - now) / 0.32;
    ctx.translate(Math.sin(now * 70) * 7 * k, Math.cos(now * 58) * 4 * k);
  }
  drawWall(ctx);
  drawHud(ctx, state, now);
  for (const side of [0, 1]) {
    drawFrameBands(ctx, side);
    drawPanelPicture(ctx, state, side, view.sceneTime);
    drawFramePlate(ctx, side, side === 0 ? 'ORIGINAL' : 'ALTERED');
  }
  // On game over, reveal every secret so the player learns the scene.
  if (state.phase === PHASE.GAME_OVER) {
    for (const side of [0, 1]) {
      const o = panelOrigin(side);
      state.scene.differences.forEach((diff, i) => {
        if (state.found.has(i)) return;
        ctx.save();
        ctx.setLineDash([8, 7]);
        ring(ctx, o.x + diff.x, o.y + diff.y, 35, PALETTE.missMark, 3.4);
        ctx.restore();
      });
    }
  }
  drawFoundMarkers(ctx, state, now);
  drawHintRing(ctx, state, now);
  drawMissMarks(ctx, state, now);
  drawSparkles(ctx, state, now);
  drawKeyboardCursor(ctx, view.keyboardCursor, state);
  drawBottomBar(ctx, state, view);
  // combo badge straddling the gutter between the two frames
  if (state.combo >= 2 && state.phase === PHASE.PLAYING) {
    const pulse = 1 + Math.sin(now * 7) * 0.05;
    ctx.save();
    ctx.translate(VIEW_W / 2, 104);
    ctx.scale(pulse, pulse);
    fillRoundRect(ctx, -62, -15, 124, 30, 15, '#3a2410');
    roundRect(ctx, -62, -15, 124, 30, 15);
    ctx.strokeStyle = '#ff9f43';
    ctx.lineWidth = 2.2;
    ctx.stroke();
    textLabel(ctx, `COMBO ×${state.combo}`, 0, 1, 16.5, '#ffb066', 'center', 'bold', FONT_UI);
    ctx.restore();
  }
  ctx.restore();
  if (state.phase === PHASE.TITLE) drawTitleOverlay(ctx, state, now, view);
  else if (state.phase === PHASE.PAUSED) drawPauseOverlay(ctx, state);
  else if ([PHASE.LEVEL_COMPLETE, PHASE.CAMPAIGN_COMPLETE, PHASE.GAME_OVER].includes(state.phase)) {
    drawEndOverlay(ctx, state, now, view);
  }
  drawMagnifier(ctx, view.mouse, state);
  void PANEL_LEFT_X; void PANEL_RIGHT_X; void PANEL_Y;
}
