// Game state and rules for Seven Small Secrets: campaign progression,
// scoring, hearts, hints, combos and the per-scene clock. Rendering and
// input live elsewhere; this module only decides what is true.

import {
  COMBO_STEP_BONUS, COMBO_WINDOW_SECONDS, FIND_BASE_SCORE, HINT_SCORE_COST,
  HIT_RADIUS, LEVEL_SECONDS, MISS_TIME_PENALTY, START_HEARTS, START_HINTS,
  TIME_BONUS_PER_SECOND,
} from './config.js';
import { SCENES } from './scenes.js';
import { SeededRandom } from './random.js';

export const PHASE = {
  TITLE: 'title',
  PLAYING: 'playing',
  PAUSED: 'paused',
  LEVEL_COMPLETE: 'level-complete',
  CAMPAIGN_COMPLETE: 'campaign-complete',
  GAME_OVER: 'game-over',
};

export class GameState {
  constructor(seed = 1) {
    this.seed = seed;
    this.rng = new SeededRandom(seed);
    this.phase = PHASE.TITLE;
    this.sceneIndex = 0;
    this.unlockedScenes = 1;
    this.completedScenes = new Set();
    this.totalScore = 0;
    this.muted = false;
    this.message = '';
    this.messageUntil = 0;
    this.resetLevel(0);
  }

  get scene() {
    return SCENES[this.sceneIndex];
  }

  get foundCount() {
    return this.found.size;
  }

  get remainingCount() {
    return this.scene.differences.length - this.found.size;
  }

  get isLastScene() {
    return this.sceneIndex >= SCENES.length - 1;
  }

  resetLevel(sceneIndex) {
    this.sceneIndex = sceneIndex;
    this.found = new Set();
    this.foundAt = new Map();       // diff index -> clock time found (for ring animation)
    this.hearts = START_HEARTS;
    this.hintsLeft = START_HINTS;
    this.timeLeft = LEVEL_SECONDS;
    this.levelScore = 0;
    this.combo = 0;
    this.comboExpiresAt = 0;
    this.misses = 0;
    this.hintsUsed = 0;
    this.elapsed = 0;
    this.hintTarget = -1;
    this.hintUntil = 0;
    this.missMarks = [];            // {side, x, y, at}
    this.sparkles = [];             // {side, x, y, at, seed}
    this.shakeUntil = 0;
    this.lastFoundLabel = '';
    this.starsEarned = 0;
    this.timeBonus = 0;
  }

  startCampaign(fromScene = 0) {
    this.totalScore = 0;
    this.completedScenes = new Set();
    this.unlockedScenes = Math.max(this.unlockedScenes, fromScene + 1);
    this.resetLevel(fromScene);
    this.phase = PHASE.PLAYING;
    this.announce(`${this.scene.title} — find all seven secrets!`, 3.2);
  }

  startScene(sceneIndex) {
    this.resetLevel(sceneIndex);
    this.phase = PHASE.PLAYING;
    this.announce(`${this.scene.title} — ${this.scene.subtitle}`, 3.2);
  }

  announce(text, seconds = 2.6) {
    this.message = text;
    this.messageUntil = this.elapsed + seconds;
  }

  // Advance clocks. `now` is the render clock in seconds.
  update(dt, now) {
    if (this.phase !== PHASE.PLAYING) return;
    this.elapsed += dt;
    this.timeLeft -= dt;
    if (this.combo > 0 && now > this.comboExpiresAt) this.combo = 0;
    if (this.hintTarget >= 0 && now > this.hintUntil) this.hintTarget = -1;
    this.missMarks = this.missMarks.filter((mark) => now - mark.at < 0.9);
    this.sparkles = this.sparkles.filter((spark) => now - spark.at < 1.1);
    if (this.timeLeft <= 0) {
      this.timeLeft = 0;
      this.phase = PHASE.GAME_OVER;
      this.announce('Time ran out — the secrets keep their counsel.', 5);
    }
  }

  // A click in scene space on either panel. Returns an outcome object the
  // caller turns into sound and status-line text.
  clickScene(side, x, y, now) {
    if (this.phase !== PHASE.PLAYING) return { kind: 'ignored' };
    let nearest = -1;
    let nearestDist = Infinity;
    this.scene.differences.forEach((diff, i) => {
      if (this.found.has(i)) return;
      const d = Math.hypot(diff.x - x, diff.y - y);
      if (d < nearestDist) {
        nearestDist = d;
        nearest = i;
      }
    });
    if (nearest >= 0 && nearestDist <= HIT_RADIUS) {
      return this.registerFind(nearest, side, now);
    }
    // Clicking an already-found secret is a gentle no-op, not a mistake.
    for (const i of this.found) {
      const diff = this.scene.differences[i];
      if (Math.hypot(diff.x - x, diff.y - y) <= HIT_RADIUS) {
        this.announce('Already found — six… er, keep looking!', 1.6);
        return { kind: 'already-found', index: i };
      }
    }
    return this.registerMiss(side, x, y, now);
  }

  registerFind(index, side, now) {
    this.found.add(index);
    this.foundAt.set(index, now);
    if (this.hintTarget === index) this.hintTarget = -1;
    this.combo = now <= this.comboExpiresAt ? this.combo + 1 : 1;
    this.comboExpiresAt = now + COMBO_WINDOW_SECONDS;
    const gained = FIND_BASE_SCORE + (this.combo - 1) * COMBO_STEP_BONUS;
    this.levelScore += gained;
    this.totalScore += gained;
    const diff = this.scene.differences[index];
    this.lastFoundLabel = diff.label;
    this.sparkles.push({ side, x: diff.x, y: diff.y, at: now, seed: this.rng.int(1, 99999) });
    this.sparkles.push({ side: 1 - side, x: diff.x, y: diff.y, at: now, seed: this.rng.int(1, 99999) });
    const remaining = this.remainingCount;
    if (remaining === 0) {
      this.completeLevel();
      return { kind: 'level-complete', index, gained, combo: this.combo };
    }
    this.announce(`${diff.label}. ${remaining} to go!`, 2.8);
    return { kind: 'found', index, gained, combo: this.combo, remaining };
  }

  registerMiss(side, x, y, now) {
    this.misses += 1;
    this.combo = 0;
    this.hearts -= 1;
    this.timeLeft = Math.max(0, this.timeLeft - MISS_TIME_PENALTY);
    this.missMarks.push({ side, x, y, at: now });
    this.shakeUntil = now + 0.32;
    if (this.hearts <= 0) {
      this.phase = PHASE.GAME_OVER;
      this.announce('Out of hearts — the pictures win this round.', 5);
      return { kind: 'game-over', hearts: 0 };
    }
    if (this.timeLeft <= 0) {
      this.phase = PHASE.GAME_OVER;
      return { kind: 'game-over', hearts: this.hearts };
    }
    this.announce(`Not there — ${MISS_TIME_PENALTY} seconds lost. ${this.hearts} ${this.hearts === 1 ? 'heart' : 'hearts'} left.`, 2.4);
    return { kind: 'miss', hearts: this.hearts };
  }

  useHint(now) {
    if (this.phase !== PHASE.PLAYING) return { kind: 'ignored' };
    if (this.hintsLeft <= 0) {
      this.announce('No hints left — trust your eyes!', 2.2);
      return { kind: 'no-hints' };
    }
    const unfound = this.scene.differences
      .map((_, i) => i)
      .filter((i) => !this.found.has(i));
    if (unfound.length === 0) return { kind: 'ignored' };
    this.hintsLeft -= 1;
    this.hintsUsed += 1;
    this.levelScore = Math.max(0, this.levelScore - HINT_SCORE_COST);
    this.totalScore = Math.max(0, this.totalScore - HINT_SCORE_COST);
    this.hintTarget = unfound[this.rng.int(0, unfound.length - 1)];
    this.hintUntil = now + 3.4;
    this.announce('A secret glimmers somewhere in the ring…', 2.6);
    return { kind: 'hint', index: this.hintTarget, hintsLeft: this.hintsLeft };
  }

  completeLevel() {
    this.timeBonus = Math.round(this.timeLeft) * TIME_BONUS_PER_SECOND;
    this.levelScore += this.timeBonus;
    this.totalScore += this.timeBonus;
    // Stars: flawless-ish play earns three.
    this.starsEarned = 1
      + (this.misses <= 1 ? 1 : 0)
      + (this.misses === 0 && this.hintsUsed === 0 ? 1 : 0);
    this.completedScenes.add(this.sceneIndex);
    this.unlockedScenes = Math.max(this.unlockedScenes, Math.min(SCENES.length, this.sceneIndex + 2));
    this.phase = this.isLastScene && this.completedScenes.size >= SCENES.length
      ? PHASE.CAMPAIGN_COMPLETE
      : PHASE.LEVEL_COMPLETE;
    this.announce('All seven secrets found!', 4);
  }

  nextScene() {
    if (this.isLastScene) {
      this.phase = PHASE.CAMPAIGN_COMPLETE;
      return;
    }
    this.startScene(this.sceneIndex + 1);
  }

  togglePause() {
    if (this.phase === PHASE.PLAYING) {
      this.phase = PHASE.PAUSED;
      return true;
    }
    if (this.phase === PHASE.PAUSED) {
      this.phase = PHASE.PLAYING;
      return true;
    }
    return false;
  }

  summaryLine() {
    return `Found ${this.foundCount} / ${this.scene.differences.length} — ${this.remainingCount} remain`;
  }
}
