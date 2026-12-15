// The tour itinerary: four illustrated scenes, each hiding seven secrets.
// Painters live in scenes-a.js and scenes-b.js; this registry gives every
// scene its title, its postcard blurb and its difference anchors.

import {
  CONSERVATORY_DIFFERENCES, HARBOUR_DIFFERENCES,
  paintConservatory, paintHarbour,
} from './scenes-a.js';
import {
  MARKET_DIFFERENCES, OBSERVATORY_DIFFERENCES,
  paintMarket, paintObservatory,
} from './scenes-b.js';

export const SCENES = [
  {
    id: 'conservatory',
    title: 'The Clockwork Conservatory',
    subtitle: 'Glass, ferns and one very smug cat',
    accent: '#3d9957',
    paint: paintConservatory,
    differences: CONSERVATORY_DIFFERENCES,
  },
  {
    id: 'harbour',
    title: 'Harbour at Dusk',
    subtitle: 'Last light over the fishing fleet',
    accent: '#e2703a',
    paint: paintHarbour,
    differences: HARBOUR_DIFFERENCES,
  },
  {
    id: 'observatory',
    title: 'The Mountain Observatory',
    subtitle: 'Aurora, snow and a telescope with opinions',
    accent: '#5b8dd9',
    paint: paintObservatory,
    differences: OBSERVATORY_DIFFERENCES,
  },
  {
    id: 'market',
    title: 'Market Morning',
    subtitle: 'Fruit, flowers and fresh bread',
    accent: '#e8b64c',
    paint: paintMarket,
    differences: MARKET_DIFFERENCES,
  },
];

export function sceneById(id) {
  return SCENES.find((scene) => scene.id === id) ?? SCENES[0];
}

// Sanity helpers used by the headless playtest in work/.
export function validateScenes(panelW, panelH) {
  const problems = [];
  for (const scene of SCENES) {
    if (scene.differences.length !== 7) {
      problems.push(`${scene.id}: ${scene.differences.length} differences, expected 7`);
    }
    scene.differences.forEach((diff, i) => {
      if (diff.x < 0 || diff.x > panelW || diff.y < 0 || diff.y > panelH) {
        problems.push(`${scene.id} diff ${i} anchor (${diff.x},${diff.y}) outside panel`);
      }
      if (!diff.label) problems.push(`${scene.id} diff ${i} has no label`);
    });
    // anchors must not crowd each other, or one click could claim two secrets
    for (let i = 0; i < scene.differences.length; i++) {
      for (let j = i + 1; j < scene.differences.length; j++) {
        const a = scene.differences[i];
        const b = scene.differences[j];
        const d = Math.hypot(a.x - b.x, a.y - b.y);
        if (d < 70) problems.push(`${scene.id} diffs ${i}/${j} only ${d.toFixed(0)}px apart`);
      }
    }
  }
  return problems;
}
