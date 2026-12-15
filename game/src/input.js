// Pointer and keyboard input. Mouse/touch clicks land either on the two
// pictures (mark a secret), on the bottom-bar buttons, or on overlay
// controls; the keyboard offers a full alternative way to play.

import { PANEL_H, PANEL_W, canvasToScene, clamp } from './config.js';
import { PHASE } from './state.js';
import { BUTTONS, overlayPrimaryButton, pointInRect, titleCardRect } from './render.js';
import { SCENES } from './scenes.js';

export class InputController {
  constructor(canvas, hooks) {
    this.canvas = canvas;
    this.hooks = hooks; // { state, onOutcome, onButton, onPrimary, onCard }
    this.mouse = { x: 0, y: 0, inside: false };
    this.hoverButton = null;
    this.hoverCard = -1;
    this.keyboardCursor = { active: false, side: 0, x: PANEL_W / 2, y: PANEL_H / 2 };
    this.bindPointer();
    this.bindKeyboard();
  }

  canvasPoint(event) {
    const rect = this.canvas.getBoundingClientRect();
    return {
      x: ((event.clientX - rect.left) / rect.width) * this.canvas.width,
      y: ((event.clientY - rect.top) / rect.height) * this.canvas.height,
    };
  }

  updateHover(point) {
    const { state } = this.hooks;
    this.hoverButton = null;
    this.hoverCard = -1;
    if (state.phase === PHASE.TITLE) {
      SCENES.forEach((_, i) => {
        if (pointInRect(point.x, point.y, titleCardRect(i))) this.hoverCard = i;
      });
      const play = overlayPrimaryButton();
      play.y = 544;
      if (pointInRect(point.x, point.y, play)) this.hoverButton = 'primary';
      return;
    }
    if (state.phase !== PHASE.PLAYING) {
      const button = overlayPrimaryButton();
      // overlay cards place their button lower; accept a generous band
      if (point.x >= button.x && point.x <= button.x + button.w && point.y >= 400 && point.y <= 620) {
        this.hoverButton = 'primary';
      }
    }
    for (const button of BUTTONS) {
      if (pointInRect(point.x, point.y, button)) this.hoverButton = button.id;
    }
  }

  bindPointer() {
    this.canvas.addEventListener('pointermove', (event) => {
      const point = this.canvasPoint(event);
      this.mouse = { ...point, inside: true };
      this.updateHover(point);
    });
    this.canvas.addEventListener('pointerleave', () => {
      this.mouse.inside = false;
      this.hoverButton = null;
      this.hoverCard = -1;
    });
    this.canvas.addEventListener('pointerdown', (event) => {
      event.preventDefault();
      const point = this.canvasPoint(event);
      this.mouse = { ...point, inside: true };
      this.handlePress(point);
    });
  }

  handlePress(point) {
    const { state } = this.hooks;
    this.updateHover(point);
    if (state.phase === PHASE.TITLE) {
      if (this.hoverCard >= 0 && this.hoverCard < state.unlockedScenes) {
        this.hooks.onCard(this.hoverCard);
        return;
      }
      if (this.hoverButton === 'primary') this.hooks.onPrimary();
      return;
    }
    if (this.hoverButton && this.hoverButton !== 'primary') {
      this.hooks.onButton(this.hoverButton);
      return;
    }
    if (state.phase !== PHASE.PLAYING) {
      if (this.hoverButton === 'primary') this.hooks.onPrimary();
      return;
    }
    const hit = canvasToScene(point.x, point.y);
    if (hit) {
      this.keyboardCursor = { active: false, side: hit.side, x: hit.x, y: hit.y };
      const outcome = state.clickScene(hit.side, hit.x, hit.y, this.hooks.now());
      this.hooks.onOutcome(outcome);
    }
  }

  bindKeyboard() {
    window.addEventListener('keydown', (event) => {
      const { state } = this.hooks;
      const key = event.key.toLowerCase();
      if (['arrowup', 'arrowdown', 'arrowleft', 'arrowright', ' '].includes(key)) {
        event.preventDefault();
      }
      if (key === 'h') { this.hooks.onButton('hint'); return; }
      if (key === 'p' || key === 'escape') { this.hooks.onButton('pause'); return; }
      if (key === 'm') { this.hooks.onButton('mute'); return; }
      if (key === 'r') { this.hooks.onButton('restart'); return; }
      if (key === 'l') { this.hooks.onButton('levels'); return; }
      if (key === 'enter') {
        if (state.phase !== PHASE.PLAYING) this.hooks.onPrimary();
        return;
      }
      if (state.phase !== PHASE.PLAYING) return;
      const step = event.shiftKey ? 42 : 18;
      const cursor = this.keyboardCursor;
      if (key.startsWith('arrow')) {
        cursor.active = true;
        if (key === 'arrowleft') cursor.x -= step;
        if (key === 'arrowright') cursor.x += step;
        if (key === 'arrowup') cursor.y -= step;
        if (key === 'arrowdown') cursor.y += step;
        // crossing the gutter swaps to the other picture
        if (cursor.x < 0) { cursor.side = 0; cursor.x = PANEL_W + cursor.x; }
        if (cursor.x > PANEL_W) { cursor.side = 1; cursor.x = cursor.x - PANEL_W; }
        cursor.x = clamp(cursor.x, 0, PANEL_W);
        cursor.y = clamp(cursor.y, 0, PANEL_H);
        this.hooks.onKeyboardMove();
        return;
      }
      if (key === 'tab') {
        event.preventDefault();
        cursor.active = true;
        cursor.side = 1 - cursor.side;
        this.hooks.onKeyboardMove();
        return;
      }
      if (key === ' ' && cursor.active) {
        const outcome = state.clickScene(cursor.side, cursor.x, cursor.y, this.hooks.now());
        this.hooks.onOutcome(outcome);
      }
    });
  }
}
