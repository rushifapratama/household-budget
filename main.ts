// HomeLedger entrypoint (Node 22, standard library only).
//
// The site is app/ — plain static files a browser opens at app/index.html,
// with no build step and no network request. This program hands it in: it
// copies app/ and screenshots/ from beside this file to /output and writes
// /output/dossier.json, the summary the judge reads (the screenshots, the
// first load's files and bytes, and the source), with the vendored make.fun
// library. Leave vendor/makefun-frontend.ts as it is: the scorer requires
// dossier.json to be byte for byte what its own copy writes.
//
// Run it outside the grader with MAKEFUN_OUTPUT_DIR standing in for /output:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
// Two extra modes help while building:
//   node main.ts --check    verify the files the entry needs are all there
//   node main.ts --summary  print a short build report after writing the dossier

import { cpSync, existsSync, lstatSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, DossierError, type DossierCaps } from './vendor/makefun-frontend.ts';

const here = fileURLToPath(new URL('.', import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';
const args = process.argv.slice(2);

// The scorer's own caps: only text_max_bytes shapes the bytes; the others
// refuse an entry the scorer would refuse (more than 4 screenshots or one
// over 256 KiB; more than 993 files and directories in app/ or 16 MiB of
// app files: app/ counts beside /output's own 1000-entry cap, its
// screenshots/ and dossier.json).
const caps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  app_max_files: 993,
  app_max_bytes: 16777216,
};

const REQUIRED_APP_FILES = [
  'index.html',
  'style.css',
  'data.js',
  'charts.js',
  'views.js',
  'app.js',
];

function listFiles(dir: string, base = ''): string[] {
  const found: string[] = [];
  for (const entry of readdirSync(join(dir, base), { withFileTypes: true })) {
    const rel = base ? `${base}/${entry.name}` : entry.name;
    if (entry.isDirectory()) found.push(...listFiles(dir, rel));
    else if (entry.isFile()) found.push(rel);
  }
  return found.sort();
}

function checkTree(): string[] {
  const missing: string[] = [];
  for (const file of REQUIRED_APP_FILES) {
    if (!existsSync(join(here, 'app', file))) missing.push(`app/${file}`);
  }
  if (!existsSync(join(here, 'app', 'index.html'))) missing.push('app/index.html (the page a browser opens)');
  for (const file of ['LICENSE', 'vendor/makefun-frontend.ts']) {
    if (!existsSync(join(here, file))) missing.push(file);
  }
  if (!existsSync(join(here, '.makefun', 'owner.json'))) missing.push('.makefun/owner.json');
  const shots = existsSync(join(here, 'screenshots'))
    ? readdirSync(join(here, 'screenshots')).filter((n) => !n.startsWith('.'))
    : [];
  if (shots.length === 0) missing.push('screenshots/ (at least one screenshot of the site running)');
  if (shots.length > 4) missing.push(`screenshots/ holds ${shots.length} files (at most 4)`);
  for (const name of shots) {
    const size = lstatSync(join(here, 'screenshots', name)).size;
    if (size > 262144) missing.push(`screenshots/${name} is ${size} bytes (at most 262144)`);
  }
  return missing;
}

function summary(outDir: string): string {
  const appFiles = listFiles(join(outDir, 'app'));
  const appBytes = appFiles.reduce((sum, f) => sum + lstatSync(join(outDir, 'app', f)).size, 0);
  const shots = existsSync(join(outDir, 'screenshots'))
    ? readdirSync(join(outDir, 'screenshots')).filter((n) => !n.startsWith('.')).sort()
    : [];
  const dossier = JSON.parse(readFileSync(join(outDir, 'dossier.json'), 'utf8')) as { images?: unknown[] };
  const lines = [
    'HomeLedger — build report',
    `app/: ${appFiles.length} files, ${appBytes.toLocaleString('en-US')} bytes`,
    ...appFiles.map((f) => `  app/${f} (${lstatSync(join(outDir, 'app', f)).size.toLocaleString('en-US')} bytes)`),
    `screenshots/: ${shots.length} file(s)`,
    ...shots.map((n) => `  screenshots/${n} (${lstatSync(join(outDir, 'screenshots', n)).size.toLocaleString('en-US')} bytes)`),
    `dossier.json: ${(lstatSync(join(outDir, 'dossier.json')).size).toLocaleString('en-US')} bytes, ${Array.isArray(dossier.images) ? dossier.images.length : 0} image(s)`,
  ];
  return lines.join('\n');
}

if (args.includes('--check')) {
  const missing = checkTree();
  if (missing.length > 0) {
    console.error(`main.ts --check: ${missing.length} problem(s):\n` + missing.map((m) => `  - ${m}`).join('\n'));
    process.exitCode = 1;
  } else {
    console.log('main.ts --check: all required files are present.');
  }
  process.exit(process.exitCode ?? 0);
}

mkdirSync(out, { recursive: true });
cpSync(join(here, 'app'), join(out, 'app'), { recursive: true });
mkdirSync(join(out, 'screenshots'), { recursive: true });
if (existsSync(join(here, 'screenshots'))) {
  cpSync(join(here, 'screenshots'), join(out, 'screenshots'), { recursive: true });
}

try {
  writeFileSync(join(out, 'dossier.json'), buildDossier(out, caps));
} catch (err) {
  if (!(err instanceof DossierError)) throw err;
  console.error(`main.ts: no dossier.json written: buildDossier refuses this entry: ${err.message}`);
  process.exitCode = 1;
}

if (process.exitCode !== 1 && args.includes('--summary')) {
  console.log(summary(out));
}
