// LANTERNFALL — Nine Lanterns Duel: hand-in program (Node 22, standard library only).
// Copies this repository's game/ and screenshots/ to the output directory and writes
// dossier.json with the vendored make.fun library, exactly as the bounty gate rebuilds it.
// Outside the grader, MAKEFUN_OUTPUT_DIR stands in for /output:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
// Play locally with: node serve.ts   (then open http://localhost:8080)

import { cpSync, existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, DossierError, type DossierCaps } from './vendor/makefun-game.ts';

const repoRoot = fileURLToPath(new URL('.', import.meta.url));
const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

// The gate's caps: text_max_bytes shapes the dossier text; the rest refuse an entry the
// scorer would refuse (over 4 screenshots or one over 256 KiB, over 993 game entries,
// over 48 MiB of game files, or a game path over 1000 bytes).
const gateCaps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

function copyEntryIntoOutput(): void {
  mkdirSync(outputDir, { recursive: true });
  cpSync(join(repoRoot, 'game'), join(outputDir, 'game'), { recursive: true });
  mkdirSync(join(outputDir, 'screenshots'), { recursive: true });
  const shotsDir = join(repoRoot, 'screenshots');
  if (existsSync(shotsDir)) {
    cpSync(shotsDir, join(outputDir, 'screenshots'), { recursive: true });
  }
}

function writeDossierOrReportRefusal(): void {
  try {
    writeFileSync(join(outputDir, 'dossier.json'), buildDossier(outputDir, gateCaps));
  } catch (err) {
    if (err instanceof DossierError) {
      console.error(`main.ts: dossier refused: ${err.message}`);
      process.exitCode = 1;
      return;
    }
    throw err;
  }
}

copyEntryIntoOutput();
writeDossierOrReportRefusal();
if (!process.exitCode) {
  // One deterministic summary line so a local run shows the hand-in shape at a glance:
  // LANTERNFALL ships game/ (index.html + src modules) and four 1280x800 screenshots.
  console.log('lanternfall: copied game/ + screenshots/ and wrote dossier.json');
}
