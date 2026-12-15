// Seven Small Secrets — entry point. Wires state, rendering, input and
// sound together, runs the animation loop, and handles the deterministic
// screenshot scenes used for the entry's cover images.

import { GameState, PHASE } from './state.js';
import { renderGame } from './render.js';
import { InputController } from './input.js';
import { SoundBank } from './audio.js';
import { applyShotScene, parseShotParams } from './shots.js';

const canvas = document.getElementById('game');
const statusLine = document.getElementById('status');
const ctx = canvas.getContext('2d');

const { shot, seed } = parseShotParams(window.location.search);
const state = new GameState(seed);
const sound = new SoundBank();

const clockStart = performance.now() / 1000;
const now = () => performance.now() / 1000 - clockStart;

let shotView = null;
let overlayAt = 0;
let lastPhase = state.phase;
let lastTickSecond = -1;

function setStatus(html) {
  statusLine.innerHTML = html;
}

function refreshStatus() {
  if (state.phase === PHASE.TITLE) {
    setStatus('<b>Seven Small Secrets</b> — pick a scene, or begin the tour.');
  } else if (state.phase === PHASE.PLAYING || state.phase === PHASE.PAUSED) {
    setStatus(`<b>${state.scene.title}</b> · ${state.summaryLine()} · score ${state.totalScore}`);
  } else if (state.phase === PHASE.CAMPAIGN_COMPLETE) {
    setStatus(`<b>Tour complete!</b> Final score ${state.totalScore}.`);
  } else if (state.phase === PHASE.LEVEL_COMPLETE) {
    setStatus(`<b>${state.scene.title} complete</b> — ${state.starsEarned} star${state.starsEarned === 1 ? '' : 's'}, tour score ${state.totalScore}.`);
  } else {
    setStatus(`<b>${state.scene.title}</b> — found ${state.foundCount} of 7. Try again!`);
  }
}

function handleOutcome(outcome) {
  if (!outcome) return;
  if (outcome.kind === 'found') {
    sound.playFound(outcome.combo);
  } else if (outcome.kind === 'level-complete') {
    sound.playFound(outcome.combo);
    sound.playFanfare(state.phase === PHASE.CAMPAIGN_COMPLETE);
  } else if (outcome.kind === 'miss') {
    sound.playMiss();
  } else if (outcome.kind === 'game-over') {
    sound.playMiss();
    sound.playGameOver();
  } else if (outcome.kind === 'already-found') {
    sound.playClick();
  }
  refreshStatus();
}

function handleButton(id) {
  sound.ensureContext();
  if (id === 'hint') {
    const outcome = state.useHint(now());
    if (outcome.kind === 'hint') sound.playHint();
    else sound.playClick();
  } else if (id === 'pause') {
    if (state.togglePause()) sound.playClick();
  } else if (id === 'restart') {
    if (state.phase !== PHASE.TITLE) {
      state.startScene(state.sceneIndex);
      sound.playClick();
    }
  } else if (id === 'mute') {
    state.muted = !state.muted;
    sound.setMuted(state.muted);
    if (state.muted) sound.stopMusic();
    else sound.startMusic();
  } else if (id === 'levels') {
    state.phase = PHASE.TITLE;
    sound.playClick();
  }
  refreshStatus();
}

function handlePrimary() {
  sound.ensureContext();
  sound.playClick();
  if (state.phase === PHASE.TITLE) {
    state.startCampaign(0);
    sound.startMusic();
  } else if (state.phase === PHASE.PAUSED) {
    state.togglePause();
  } else if (state.phase === PHASE.LEVEL_COMPLETE) {
    state.nextScene();
  } else if (state.phase === PHASE.CAMPAIGN_COMPLETE) {
    state.startCampaign(0);
  } else if (state.phase === PHASE.GAME_OVER) {
    state.startScene(state.sceneIndex);
  }
  refreshStatus();
}

function handleCard(sceneIndex) {
  sound.ensureContext();
  sound.playClick();
  state.totalScore = 0;
  state.startScene(sceneIndex);
  sound.startMusic();
  refreshStatus();
}

const input = new InputController(canvas, {
  state,
  now,
  onOutcome: handleOutcome,
  onButton: handleButton,
  onPrimary: handlePrimary,
  onCard: handleCard,
  onKeyboardMove: () => {},
});

if (shot) {
  shotView = applyShotScene(state, shot, now());
  overlayAt = now() - 2; // star pop-in already finished
}
refreshStatus();

let previous = now();
let shotFrames = 0;

function frame() {
  const t = now();
  const dt = Math.min(0.05, t - previous);
  previous = t;
  if (!shot) {
    state.update(dt, t);
    // last-ten-seconds tick
    if (state.phase === PHASE.PLAYING && state.timeLeft <= 10.5 && state.timeLeft > 0) {
      const second = Math.ceil(state.timeLeft);
      if (second !== lastTickSecond) {
        lastTickSecond = second;
        sound.playTick();
      }
    }
    if (state.phase !== lastPhase) {
      overlayAt = t;
      lastPhase = state.phase;
      refreshStatus();
    }
  }
  renderGame(ctx, state, {
    now: shot ? 10 : t,
    sceneTime: shot ? shotView.sceneTime : t,
    mouse: shot ? shotView.mouse : input.mouse,
    keyboardCursor: shot ? { active: false } : input.keyboardCursor,
    hoverButton: shot ? null : input.hoverButton,
    hoverCard: shot ? -1 : input.hoverCard,
    overlayAt: shot ? 8 : overlayAt,
  });
  if (shot) {
    shotFrames += 1;
    if (shotFrames >= 3) window.__shotReady = true;
  }
  requestAnimationFrame(frame);
}

requestAnimationFrame(frame);
