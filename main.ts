// Hearth Ledger — the hand-in program (Node 22, standard library only).
//
// The site is plain static files in app/: index.html, style.css, the data
// and view modules, and Chart.js vendored under app/vendor/. Nothing is
// built and nothing is fetched — a browser opens app/index.html as it is.
//
// This program hands the site in. It copies app/ and screenshots/ from
// beside this file into the output directory and writes dossier.json there
// with the vendored make.fun library. The dossier is the summary the judge
// reads: the screenshots, the first load's files and bytes, and the site's
// own source.
//
// vendor/makefun-frontend.ts is the kit's copy, unchanged. The scorer
// rebuilds dossier.json with its own copy and compares the two byte for
// byte, so that file must not be edited.
//
// Outside the grader's container, MAKEFUN_OUTPUT_DIR stands in for /output:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

import { cpSync, existsSync, mkdirSync, statSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-frontend.ts';

const repoRoot = fileURLToPath(new URL('.', import.meta.url));
const outputDir = resolve(process.env.MAKEFUN_OUTPUT_DIR ?? '/output');

const appDir = join(repoRoot, 'app');
const shotsDir = join(repoRoot, 'screenshots');
const indexFile = join(appDir, 'index.html');

if (!existsSync(indexFile) || !statSync(indexFile).isFile()) {
  throw new Error('app/index.html is missing — nothing to hand in');
}

mkdirSync(outputDir, { recursive: true });
cpSync(appDir, join(outputDir, 'app'), { recursive: true });

const outputShots = join(outputDir, 'screenshots');
mkdirSync(outputShots, { recursive: true });
if (existsSync(shotsDir)) cpSync(shotsDir, outputShots, { recursive: true });

// The scorer's caps (reference/gate.json): only text_max_bytes shapes the
// bytes. The other caps refuse an entry the scorer would refuse anyway —
// more than 4 screenshots or one over 256 KiB, more than 993 files and
// directories in app/, or more than 16 MiB of app files (app/ shares
// /output's own 1000-entry cap with screenshots/ and dossier.json).
const dossier = buildDossier(outputDir, {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  app_max_files: 993,
  app_max_bytes: 16777216,
});
writeFileSync(join(outputDir, 'dossier.json'), dossier);
