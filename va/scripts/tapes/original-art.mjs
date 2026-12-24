// Gives the starter MixTapes' songs that the library doesn't have the artwork of the album they first came out on, with the
// same rule as the library (originalArt in build-charts.mjs). In js/seed-tapes.js a changed song becomes
// [title, artist, genre, artwork path, album id, album name]. Songs the library has get theirs from it, so they are left alone.
// Usage (from va/):
//   node scripts/tapes/original-art.mjs        looks songs up (about 4 seconds each) into drafts/original-art.json; run it again to resume
//   node scripts/tapes/original-art.mjs save   writes what it found to js/seed-tapes.js
// Run both again after adding MixTapes. Songs already looked up are skipped.
import fs from 'node:fs';
import { originalArt, keyOf } from '../build-charts.mjs';

const [cacheF, seedF, yearsF] = ['drafts/original-art.json', 'js/seed-tapes.js', 'js/seed-years.js'];
// the public va-charts repo, or this repo's old charts branch until that one is set up
const RAW = 'https://raw.githubusercontent.com/dustindocom/';
const LIBRARY = RAW + ((await fetch(RAW + 'va-charts/charts/charts.json', { method: 'HEAD' })).ok ? 'va-charts' : 'dustindocom.github.io') + '/charts/library/';
const GENRES = ['pop', 'hip', 'rnb', 'elec', 'rock', 'lat', 'jazz', 'afro', 'ctry'];

globalThis.window = {};
for (const f of [yearsF, seedF]) new Function(fs.readFileSync(f, 'utf8'))();
const D = window.VASeedTapes, year = {};
for (const [y, ids] of Object.entries(window.VASeedYears)) for (const id of ids.split(' ')) year[id] = +y;
// oa: {song id: day settled, or 0 while it waits}, art: {song id: [artwork path, album id, album name]}
const cache = fs.existsSync(cacheF) ? JSON.parse(fs.readFileSync(cacheF, 'utf8')) : { oa: {}, art: {} };

if (process.argv[2] === 'save') {
  let n = 0;
  for (const [id, a] of Object.entries(cache.art)) if (D.S[id]) { D.S[id] = [...D.S[id].slice(0, 3), ...a]; n++; }
  const src = fs.readFileSync(seedF, 'utf8'), head = src.slice(0, src.indexOf('window.VASeedTapes='));
  fs.writeFileSync(seedF, `${head}window.VASeedTapes={P:${JSON.stringify(D.P)},X:${JSON.stringify(D.X)},\nS:${JSON.stringify(D.S)},\nT:[\n${D.T.map((t) => JSON.stringify(t)).join(',\n')}\n]};\n`);
  console.log(`${n} songs have their original album's artwork`);
} else {
  const has = new Set();
  for (const g of GENRES) for (const f of [g, 'deep-' + g]) { // each genre's core and deep files (older data had no deep ones)
    const r = await fetch(LIBRARY + f + '.json');
    if (r.status === 404 && f !== g) continue;
    if (!r.ok) throw new Error(`library ${f}: ${r.status}`);
    for (const s of (await r.json()).songs) has.add(s.id);
  }
  const songs = Object.entries(D.S).filter(([id]) => !has.has(id)).map(([id, s]) => ({ id, t: s[0], a: s[1], y: year[id] || 0 }));
  const lib = { byId: new Map(songs.map((s) => [s.id, s])), key: (s) => keyOf(s.a, s.t) };
  const save = () => {
    for (const s of songs) if (s.oa) cache.art[s.id] = [s.art.replace(/^https:\/\/[^/]+\/image\/thumb\//, '').replace(/\/300x300bb\.\w+$/, ''), s.al, s.an];
    fs.writeFileSync(cacheF, JSON.stringify(cache));
  };
  console.log(`${songs.length} songs the library doesn't have`);
  await originalArt(lib, cache, songs.length, 0); save();
  const waiting = () => songs.filter((s) => cache.oa[s.id] === 0).length;
  for (let last = Infinity; waiting() && waiting() < last;) { // stops when a round gets nowhere: Apple refuses, or it's been running too long
    last = waiting();
    await originalArt(lib, cache, 0, 20).catch((e) => console.warn(e.message));
    save();
  }
  console.log(waiting() ? `${waiting()} left, run it again` : `done: ${Object.keys(cache.art).length} songs to change`);
}
