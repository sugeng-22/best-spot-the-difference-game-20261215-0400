// Deterministic screenshot scenes, selected with ?shot=start|play|hint|end
// (and &seed=1). Each one freezes the game in a representative, photogenic
// state — no audio, no randomness beyond the seed — then raises
// window.__shotReady so the capture script knows the frame is final.

import { PHASE } from './state.js';

export function parseShotParams(search) {
  const params = new URLSearchParams(search);
  const shot = params.get('shot');
  const seed = Number.parseInt(params.get('seed') ?? '1', 10);
  return {
    shot: ['start', 'play', 'hint', 'end'].includes(shot) ? shot : null,
    seed: Number.isFinite(seed) ? seed : 1,
  };
}

function markFound(state, indices, now) {
  for (const i of indices) {
    state.found.add(i);
    state.foundAt.set(i, now - 2); // rings fully popped, no mid-animation
  }
}

export function applyShotScene(state, shot, now) {
  if (shot === 'start') {
    // Title screen over the conservatory pair, tour partly explored.
    state.resetLevel(0);
    state.phase = PHASE.TITLE;
    state.unlockedScenes = 4;
    state.completedScenes = new Set([0]);
    state.totalScore = 2850;
    state.levelScore = 2850;
    state.timeLeft = 187;
    markFound(state, [0, 3, 5], now);
    return { sceneTime: 1.4, mouse: { x: 640, y: 420, inside: false } };
  }
  if (shot === 'play') {
    // Cover frame: conservatory mid-game, three secrets ringed on both
    // pictures, four still hiding, magnifier hovering over the fountain.
    state.resetLevel(0);
    state.phase = PHASE.PLAYING;
    state.unlockedScenes = 4;
    state.completedScenes = new Set();
    state.totalScore = 1240;
    state.levelScore = 1240;
    state.hearts = 3;
    state.hintsLeft = 3;
    state.timeLeft = 172;
    state.combo = 3;
    state.comboExpiresAt = now + 60;
    state.elapsed = 68;
    markFound(state, [0, 2, 5], now);
    state.announce('The cat has lost her red bow. 4 to go!', 999);
    return { sceneTime: 1.4, mouse: { x: 956, y: 470, inside: true } };
  }
  if (shot === 'hint') {
    // Harbour at dusk with a hint ring glowing around a hidden secret.
    state.resetLevel(1);
    state.phase = PHASE.PLAYING;
    state.unlockedScenes = 4;
    state.completedScenes = new Set([0]);
    state.totalScore = 3980;
    state.levelScore = 940;
    state.hearts = 2;
    state.hintsLeft = 2;
    state.hintsUsed = 1;
    state.timeLeft = 143;
    state.elapsed = 97;
    markFound(state, [1, 3], now);
    state.hintTarget = 0; // the lighthouse stripes
    state.hintUntil = now + 999;
    state.announce('A secret glimmers somewhere in the ring…', 999);
    return { sceneTime: 2.2, mouse: { x: 300, y: 430, inside: true } };
  }
  if (shot === 'end') {
    // Campaign complete over the market, all seven secrets ringed.
    state.resetLevel(3);
    state.phase = PHASE.CAMPAIGN_COMPLETE;
    state.unlockedScenes = 4;
    state.completedScenes = new Set([0, 1, 2, 3]);
    state.totalScore = 11240;
    state.levelScore = 2860;
    state.hearts = 3;
    state.hintsLeft = 2;
    state.timeLeft = 96;
    state.elapsed = 144;
    state.starsEarned = 3;
    state.timeBonus = 384;
    markFound(state, [0, 1, 2, 3, 4, 5, 6], now);
    return { sceneTime: 1.8, mouse: { x: 640, y: 400, inside: false } };
  }
  return null;
}
