// Seven Small Secrets — a spot-the-difference tour in four illustrated
// scenes, entered for the make.fun bounty
// best-spot-the-difference-game-20261215-0400.
//
// The game itself is the static site under game/ (plain HTML and ES
// modules, all art drawn in code, no network). This program is the
// hand-in step: it validates the entry, copies game/ and screenshots/
// into the output directory (MAKEFUN_OUTPUT_DIR, or /output in the
// grader), and writes dossier.json with the vendored make.fun library.
//
// Run locally:  node serve.ts        (play at http://localhost:8080)
//               MAKEFUN_OUTPUT_DIR=out node main.ts

import { cpSync, existsSync, mkdirSync, readFileSync, readdirSync, statSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, DossierError, type DossierCaps } from './vendor/makefun-game.ts';

const entryDir = fileURLToPath(new URL('.', import.meta.url));
const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

const CAPS: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

const PNG_SIGNATURE = [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a];

function isJpeg(head: Buffer): boolean {
  return head.length >= 3 && head[0] === 0xff && head[1] === 0xd8 && head[2] === 0xff;
}

function isPng(head: Buffer): boolean {
  return head.length >= PNG_SIGNATURE.length
    && PNG_SIGNATURE.every((byte, i) => head[i] === byte);
}

// Fail early with readable messages before copying anything: the index
// page must exist, and screenshots/ must hold 3–4 JPEG/PNG images, each
// at most 256 KiB (the first by name is the cover).
function validateEntry(): string[] {
  const problems: string[] = [];
  const indexPath = join(entryDir, 'game', 'index.html');
  if (!existsSync(indexPath)) {
    problems.push('game/index.html is missing');
  }
  const shotsDir = join(entryDir, 'screenshots');
  if (!existsSync(shotsDir)) {
    problems.push('screenshots/ is missing');
    return problems;
  }
  const shots = readdirSync(shotsDir)
    .filter((name) => !name.startsWith('.'))
    .sort();
  if (shots.length < 3 || shots.length > 4) {
    problems.push(`screenshots/ holds ${shots.length} files, expected 3 or 4`);
  }
  for (const name of shots) {
    const path = join(shotsDir, name);
    const { size } = statSync(path);
    if (size > 262144) {
      problems.push(`screenshots/${name} is ${size} bytes, over the 262144 cap`);
    }
    const head = readFileSync(path).subarray(0, 8);
    if (!isJpeg(head) && !isPng(head)) {
      problems.push(`screenshots/${name} is neither JPEG nor PNG`);
    }
  }
  return problems;
}

function handIn(): void {
  const problems = validateEntry();
  if (problems.length > 0) {
    console.error('Seven Small Secrets: entry is not ready to hand in:');
    for (const problem of problems) console.error(`  - ${problem}`);
    process.exitCode = 1;
    return;
  }
  mkdirSync(outputDir, { recursive: true });
  cpSync(join(entryDir, 'game'), join(outputDir, 'game'), { recursive: true });
  cpSync(join(entryDir, 'screenshots'), join(outputDir, 'screenshots'), { recursive: true });
  try {
    const dossier = buildDossier(outputDir, CAPS);
    writeFileSync(join(outputDir, 'dossier.json'), dossier);
    console.log(`Seven Small Secrets: game/, screenshots/ and dossier.json (${dossier.length} bytes) written to ${outputDir}`);
  } catch (err) {
    if (err instanceof DossierError) {
      console.error(`Seven Small Secrets: dossier refused: ${err.message}`);
      process.exitCode = 1;
      return;
    }
    throw err;
  }
}

handIn();
