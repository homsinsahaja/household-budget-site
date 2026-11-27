// NestEgg — household budget site, hand-in program.
//
// Runs on Node 22 with the standard library only. It takes the site in app/
// and the screenshots in screenshots/ from this repository, copies both into
// the output directory, and writes dossier.json there with the vendored
// make.fun library (vendor/makefun-frontend.ts, untouched). The grader runs
// this twice and both runs must produce identical bytes, so nothing here
// depends on the time, on randomness, or on the network.
//
// Local run:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

import {
  cpSync,
  existsSync,
  mkdirSync,
  readdirSync,
  readFileSync,
  statSync,
  writeFileSync,
} from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-frontend.ts';

const REPO_ROOT = fileURLToPath(new URL('.', import.meta.url));
const OUTPUT_DIR = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

const SCREENSHOT_LIMIT = 4;
const SCREENSHOT_MAX_BYTES = 262144;

function die(message: string): never {
  console.error(`main.ts: ${message}`);
  process.exit(1);
}

function mustExist(path: string, what: string): void {
  if (!existsSync(path)) die(`missing ${what}: ${path}`);
}

function countFiles(dir: string): number {
  let total = 0;
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const full = join(dir, entry.name);
    total += entry.isDirectory() ? countFiles(full) : 1;
  }
  return total;
}

function checkScreenshots(dir: string): string[] {
  mustExist(dir, 'screenshots directory');
  const names = readdirSync(dir)
    .filter((name) => !name.startsWith('.'))
    .sort();
  if (names.length < 3 || names.length > SCREENSHOT_LIMIT) {
    die(`expected 3 or 4 screenshots, found ${names.length}`);
  }
  for (const name of names) {
    if (!/^[A-Za-z0-9._-]{1,128}$/.test(name) || name.startsWith('-')) {
      die(`bad screenshot name: ${name}`);
    }
    const size = statSync(join(dir, name)).size;
    if (size > SCREENSHOT_MAX_BYTES) {
      die(`screenshot over 256 KiB: ${name} (${size} bytes)`);
    }
  }
  return names;
}

function checkReferences(appDir: string): void {
  // Every local file index.html names must exist under app/: a typo here
  // would ship a broken page, and the gate only counts files, it never
  // loads them, so catch it before handing in.
  const html = readFileSync(join(appDir, 'index.html'), 'utf8');
  const refs = new Set<string>();
  for (const m of html.matchAll(/(?:src|href)="([^"#]+)"/g)) refs.add(m[1]);
  for (const ref of refs) {
    if (ref.startsWith('data:') || ref.startsWith('http')) continue;
    const target = join(appDir, ref);
    if (!existsSync(target) || !statSync(target).isFile()) {
      die(`index.html names a file that is not in app/: ${ref}`);
    }
  }
}

function handIn(): void {
  const appDir = join(REPO_ROOT, 'app');
  const shotsDir = join(REPO_ROOT, 'screenshots');
  mustExist(join(appDir, 'index.html'), 'app/index.html');
  checkReferences(appDir);
  const shots = checkScreenshots(shotsDir);

  mkdirSync(OUTPUT_DIR, { recursive: true });
  cpSync(appDir, join(OUTPUT_DIR, 'app'), { recursive: true });
  mkdirSync(join(OUTPUT_DIR, 'screenshots'), { recursive: true });
  cpSync(shotsDir, join(OUTPUT_DIR, 'screenshots'), { recursive: true });

  const dossier = buildDossier(OUTPUT_DIR, {
    text_max_bytes: 163840,
    screenshots: { max: SCREENSHOT_LIMIT, max_bytes: SCREENSHOT_MAX_BYTES },
    app_max_files: 993,
    app_max_bytes: 16777216,
  });
  writeFileSync(join(OUTPUT_DIR, 'dossier.json'), dossier);

  console.log(`handed in ${countFiles(join(OUTPUT_DIR, 'app'))} app files (${appBytes(join(OUTPUT_DIR, 'app'))} bytes)`);
  console.log(`handed in ${shots.length} screenshots: ${shots.join(', ')}`);
  console.log(`wrote dossier.json (${dossier.length} bytes)`);
}

function appBytes(dir: string): number {
  let total = 0;
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const full = join(dir, entry.name);
    total += entry.isDirectory() ? appBytes(full) : statSync(full).size;
  }
  return total;
}

handIn();
