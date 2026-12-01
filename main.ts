// Sunpatch Hollow — make.fun gardening game entry (Node 22, standard library only).
//
// This program hands the game in: it copies this repository's game/ and
// screenshots/ folders into the output directory and writes dossier.json
// there with buildDossier from the vendored make.fun library, so the judge
// reads exactly the files this repository ships. The output directory is
// /output in the grader and $MAKEFUN_OUTPUT_DIR anywhere else.
//
// The copy is idempotent and deterministic: the output folder itself is
// never deleted, only the game/, screenshots/ and dossier.json entries
// inside it are refreshed, so running twice writes the same bytes.

import { cpSync, existsSync, mkdirSync, rmSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, DossierError, type DossierCaps } from './vendor/makefun-game.ts';

const repoRoot = fileURLToPath(new URL('.', import.meta.url));
const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

/** Replace one output entry with a fresh copy from the repository. */
function refreshCopy(name: string): void {
  const target = join(outputDir, name);
  rmSync(target, { recursive: true, force: true });
  cpSync(join(repoRoot, name), target, { recursive: true });
}

mkdirSync(outputDir, { recursive: true });
refreshCopy('game');
if (existsSync(join(repoRoot, 'screenshots'))) {
  refreshCopy('screenshots');
} else {
  mkdirSync(join(outputDir, 'screenshots'), { recursive: true });
}

// The same caps the bounty scorer applies: a 160 KiB dossier text, at most
// four screenshots of 256 KiB, and the game tree limits.
const caps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

try {
  const dossier = buildDossier(outputDir, caps);
  writeFileSync(join(outputDir, 'dossier.json'), dossier);
  console.log(`dossier.json written (${dossier.length} bytes)`);
} catch (err) {
  if (err instanceof DossierError) {
    console.error(`main.ts: the entry was refused: ${err.message}`);
    process.exitCode = 1;
  } else {
    throw err;
  }
}
