// Deterministic seeded randomness (mulberry32) so screenshot scenes and
// decorative scatter (stars, leaves, confetti) are identical on every load.

export function mulberry32(seed) {
  let a = seed >>> 0;
  return function next() {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function hashString(text) {
  let h = 2166136261;
  for (let i = 0; i < text.length; i++) {
    h ^= text.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

// A tiny convenience wrapper with range / pick / chance helpers.
export class SeededRandom {
  constructor(seed) {
    this.next = mulberry32(seed);
  }
  range(lo, hi) { return lo + this.next() * (hi - lo); }
  int(lo, hi) { return Math.floor(this.range(lo, hi + 1)); }
  pick(list) { return list[Math.floor(this.next() * list.length)]; }
  chance(p) { return this.next() < p; }
  shuffle(list) {
    const copy = list.slice();
    for (let i = copy.length - 1; i > 0; i--) {
      const j = Math.floor(this.next() * (i + 1));
      [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    return copy;
  }
}

export function scatterPoints(seed, count, x0, y0, x1, y1) {
  const rng = new SeededRandom(seed);
  const points = [];
  for (let i = 0; i < count; i++) {
    points.push({ x: rng.range(x0, x1), y: rng.range(y0, y1), r: rng.range(0.6, 1.9), phase: rng.range(0, Math.PI * 2) });
  }
  return points;
}
