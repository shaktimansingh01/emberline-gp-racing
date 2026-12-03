// EMBERLINE GP hand-in program (Node 22, standard library only).
// Copies game/ and screenshots/ into the output directory and writes
// dossier.json with the kit's vendored buildDossier (the gate rebuilds
// the dossier with the same library and compares byte for byte).
// Run: MAKEFUN_OUTPUT_DIR=out node main.ts
import { cpSync, existsSync, mkdirSync, readdirSync, statSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, DossierError, type DossierCaps } from './vendor/makefun-game.ts';

const out = process.env.MAKEFUN_OUTPUT_DIR || '/output';
const root = fileURLToPath(new URL('.', import.meta.url));

function fail(msg: string): never {
  console.error('main.ts: ' + msg);
  process.exit(1);
}

if (!existsSync(join(root, 'game', 'index.html'))) fail('game/index.html is missing');
if (!existsSync(join(root, 'screenshots'))) fail('screenshots/ is missing');

const shots = readdirSync(join(root, 'screenshots')).filter((f) => /\.(png|jpe?g|webp)$/i.test(f)).sort();
if (shots.length < 3 || shots.length > 4) fail('need 3 or 4 screenshots, found ' + shots.length);
for (const s of shots) {
  const size = statSync(join(root, 'screenshots', s)).size;
  if (size > 256 * 1024) fail('screenshot ' + s + ' is ' + size + ' bytes, over the 256 KiB cap');
}

mkdirSync(out, { recursive: true });
cpSync(join(root, 'game'), join(out, 'game'), { recursive: true });
cpSync(join(root, 'screenshots'), join(out, 'screenshots'), { recursive: true });

function treeBytes(dir: string): { files: number; bytes: number } {
  let files = 0, bytes = 0;
  for (const e of readdirSync(dir, { withFileTypes: true })) {
    const p = join(dir, e.name);
    if (e.isDirectory()) { const r = treeBytes(p); files += r.files; bytes += r.bytes; }
    else { files++; bytes += statSync(p).size; }
  }
  return { files, bytes };
}

const gameStats = treeBytes(join(out, 'game'));

// The scorer's caps for this bounty (kit starter main.ts): text_max_bytes
// shapes the dossier bytes; the rest refuse what the scorer would refuse.
const caps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};
try {
  writeFileSync(join(out, 'dossier.json'), buildDossier(out, caps));
} catch (err) {
  if (!(err instanceof DossierError)) throw err;
  fail('buildDossier refuses this entry: ' + err.message);
}
console.log('game/: ' + gameStats.files + ' files, ' + gameStats.bytes + ' bytes');
console.log('screenshots/: ' + shots.join(', '));
console.log('dossier.json written to ' + out);
