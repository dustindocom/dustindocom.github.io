// Copies the latest music data from the `charts` branch of the va-charts repo into va/data/ so the site works locally.
// The data is not on main any more (the bot commits it to `charts`), and va/data/ is ignored by git.
// Run from anywhere in the repo:  node va/scripts/get-data.mjs
import { execFileSync } from 'node:child_process';
import { mkdir, writeFile } from 'node:fs/promises';

const DATA = new URL('../data/', import.meta.url);
const git = (...a) => execFileSync('git', a, { cwd: new URL('..', import.meta.url), maxBuffer: 1 << 28 });

// The data is in the public va-charts repo. Until that is set up, it is in this repo's own charts branch.
let ref = 'refs/remotes/va-charts/charts';
try { git('fetch', '--quiet', 'https://github.com/dustindocom/va-charts.git', '+charts:' + ref); } catch {
  ref = 'origin/charts';
  try { git('fetch', '--quiet', 'origin', 'charts:refs/remotes/origin/charts'); } catch {
    ref = 'charts'; // offline: use the local one
    console.warn('Could not fetch the charts from GitHub, using the local charts branch.');
  }
}
await mkdir(new URL('library/', DATA), { recursive: true });
// charts.json and crawl.json, plus the library split by genre (library/<genre>.json and library/deep-<genre>.json) once the branch has it
const lib = String(git('ls-tree', '--full-tree', '--name-only', ref, 'library/')).split('\n').filter((f) => f.endsWith('.json'));
for (const f of ['charts.json', 'crawl.json', ...lib]) {
  await writeFile(new URL(f, DATA), git('show', `${ref}:${f}`));
}
const d = JSON.parse(git('show', `${ref}:charts.json`));
console.log(`va/data updated: ${d.stats?.songs ?? d.songs.length} songs (${lib.length} library files), built ${d.updated}`);
