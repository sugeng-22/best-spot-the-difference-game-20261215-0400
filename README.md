[![make.fun · best-spot-the-difference-game-20261215-0400](https://make.fun/badge/best-spot-the-difference-game-20261215-0400.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400)
[![rank](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/sugeng-22/best-spot-the-difference-game-20261215-0400/rank.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400)
[![reward](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/sugeng-22/best-spot-the-difference-game-20261215-0400/reward.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400)

# Seven Small Secrets — A Spot-the-Difference Tour

A lush, hand-drawn-in-code spot-the-difference game. Four illustrated
scenes hang side by side in gilt frames — **Original** on the left,
**Altered** on the right — and each pair hides exactly **seven quiet
changes**: a clock telling a different time, a cat who lost her bow, a
lighthouse repainted teal, a moon gone full. Find them all before the
clock, and your three hearts, run out.

Built for the [make.fun](https://make.fun) bounty
`best-spot-the-difference-game-20261215-0400`
("Make the best spot the difference game").

## The tour

1. **The Clockwork Conservatory** — glass dome, tiered fountain, a
   canary in a brass cage, and one very smug cat.
2. **Harbour at Dusk** — a striped lighthouse sweeping its beam over
   sailboats, a fish market and a sleeping quay cat.
3. **The Mountain Observatory** — aurora ribbons, a named constellation,
   a great telescope, an owl and a snowman with dress sense.
4. **Market Morning** — fruit, flower and bread stalls under bunting,
   pigeons around the fountain and a bicycle with a flower basket.

Every scene is painted fresh each frame with canvas paths and gradients —
butterflies flap, water falls, gulls wheel, the lighthouse beam sweeps,
snow sparkles. There are no image assets and no network requests; the
whole game is static files under `game/`.

## How to play

- **Click or tap** a difference in *either* picture. A green numbered
  ring marks it on both pictures, with a chime and a burst of sparkles.
- The counter at the top always shows **Found n / 7** and how many
  secrets remain, with a pip for each one.
- A wrong click costs a heart and 10 seconds. Three mistakes (or an
  empty clock) end the scene — and reveal every secret, ringed in red,
  so you can study them before retrying.
- **Hints** (3 per scene) ring one unfound secret in pulsing gold, for
  150 points.
- Chain finds quickly for a **combo multiplier**, finish with time to
  spare for a **time bonus**, and earn up to **three stars** per scene
  for clean, hint-free play.
- Scenes unlock in order; finish all four to complete the tour.

## Controls

| Input | Action |
| --- | --- |
| Mouse / touch | Mark a difference (magnifier cursor over the pictures) |
| Arrow keys | Move the keyboard cursor (crossing the gutter swaps picture) |
| Space | Mark at the keyboard cursor |
| Tab | Swap keyboard cursor to the other picture |
| H | Spend a hint |
| P or Esc | Pause / resume |
| R | Restart the scene |
| M | Mute / unmute |
| L | Back to scene select |
| Enter | Confirm on title and end screens |

## Sound

All audio is synthesized with WebAudio — find chimes that climb with
your combo, a soft thud for mistakes, hint glimmers, a fanfare, and a
gentle music-box loop. Sound starts on your first click and can be
muted with **M**.

## Running it

```sh
node serve.ts          # then open http://localhost:8080
```

No build step and no dependencies — any static file server pointed at
`game/` works too.

Deterministic screenshot scenes (used for this entry's cover images):

- `?shot=play&seed=1` — conservatory mid-game, three secrets ringed
- `?shot=start&seed=1` — title screen with painted scene cards
- `?shot=hint&seed=1` — harbour with a hint ring glowing
- `?shot=end&seed=1` — tour complete over the market

## Files

- `main.ts` — validates the entry, copies `game/` and `screenshots/` to
  the output directory and writes `dossier.json` via the vendored
  make.fun library.
- `serve.ts` — tiny static server for local play.
- `game/index.html` — page shell and status line.
- `game/src/config.js` — layout, palette and tuning constants.
- `game/src/random.js` — seeded PRNG for deterministic decoration.
- `game/src/art-primitives.js` — shared drawing helpers (foliage,
  lanterns, cats, owls, crates…).
- `game/src/scenes-a.js` — conservatory and harbour painters + anchors.
- `game/src/scenes-b.js` — observatory and market painters + anchors.
- `game/src/scenes.js` — the tour registry and scene validation.
- `game/src/state.js` — rules: scoring, hearts, hints, combos, clock.
- `game/src/render.js` — gallery wall, frames, HUD, markers, overlays.
- `game/src/input.js` — pointer and keyboard controls.
- `game/src/audio.js` — synthesized sound effects and music.
- `game/src/shots.js` — deterministic screenshot scenes.
- `game/src/main.js` — wiring and the animation loop.
- `screenshots/` — four 1280×720 captures (first by name is the cover).
- `shots.json` — which screenshot scene each capture came from.
- `vendor/makefun-game.ts` — the make.fun game-kit library, unmodified.

## Sources

All artwork is original and drawn in code with canvas paths; all sound
is original and synthesized with WebAudio oscillators. No external
assets, fonts, libraries or network resources are used. The vendored
`vendor/makefun-game.ts` is the make.fun game-kit library, included
byte-for-byte as the kit requires.

## License

MIT — see [LICENSE](LICENSE).
