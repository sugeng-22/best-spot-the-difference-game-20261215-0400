// Seven Small Secrets — shared layout, palette and tuning constants.
// The whole game renders into one 1280x720 canvas. Each picture panel is a
// 580x500 "scene space"; every scene painter and every difference anchor is
// expressed in that space, then translated to the left or right frame.

export const VIEW_W = 1280;
export const VIEW_H = 720;

export const PANEL_W = 580;
export const PANEL_H = 500;
export const PANEL_Y = 112;
export const PANEL_LEFT_X = 34;
export const PANEL_RIGHT_X = 666;
export const FRAME_PAD = 10;

export const DIFFERENCES_PER_SCENE = 7;
export const HIT_RADIUS = 46;          // generous: a click near a secret counts
export const START_HEARTS = 3;
export const START_HINTS = 3;
export const LEVEL_SECONDS = 240;      // four relaxed minutes per scene
export const MISS_TIME_PENALTY = 10;   // seconds lost on a wrong click
export const HINT_SCORE_COST = 150;
export const FIND_BASE_SCORE = 300;
export const COMBO_STEP_BONUS = 60;    // extra per chained find
export const COMBO_WINDOW_SECONDS = 12;
export const TIME_BONUS_PER_SECOND = 4;

export const PALETTE = {
  ink: '#1c2030',
  parchment: '#f3e9d2',
  parchmentDim: '#cdbf9e',
  gold: '#e8b64c',
  goldBright: '#ffd98a',
  brass: '#a97c2f',
  frameWood: '#5a3d24',
  frameWoodDark: '#3d2817',
  hudPanel: 'rgba(24, 29, 48, 0.92)',
  hudPanelEdge: 'rgba(232, 182, 76, 0.45)',
  foundRing: '#3ddc84',
  foundRingDark: '#14532d',
  hintRing: '#ffd166',
  missMark: '#ff5d5d',
  heartFull: '#ff6b81',
  heartEmpty: 'rgba(243,233,210,0.22)',
};

export const FONT_DISPLAY = 'Georgia, "Times New Roman", serif';
export const FONT_UI = '"Trebuchet MS", Verdana, sans-serif';

export function panelOrigin(side) {
  return { x: side === 0 ? PANEL_LEFT_X : PANEL_RIGHT_X, y: PANEL_Y };
}

// Convert a canvas point to scene space for the panel it falls in, or null.
export function canvasToScene(px, py) {
  for (const side of [0, 1]) {
    const o = panelOrigin(side);
    if (px >= o.x && px <= o.x + PANEL_W && py >= o.y && py <= o.y + PANEL_H) {
      return { side, x: px - o.x, y: py - o.y };
    }
  }
  return null;
}

export function formatClock(totalSeconds) {
  const s = Math.max(0, Math.ceil(totalSeconds));
  const m = Math.floor(s / 60);
  const r = s % 60;
  return `${m}:${String(r).padStart(2, '0')}`;
}

export function clamp(value, lo, hi) {
  return value < lo ? lo : value > hi ? hi : value;
}

export function lerp(a, b, t) {
  return a + (b - a) * t;
}

export function easeOutCubic(t) {
  const u = 1 - clamp(t, 0, 1);
  return 1 - u * u * u;
}

export function easeOutBack(t) {
  const c = 1.70158;
  const u = clamp(t, 0, 1) - 1;
  return 1 + (c + 1) * u * u * u + c * u * u;
}
