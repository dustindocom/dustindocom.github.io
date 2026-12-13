// Adds songs to existing starter MixTapes from drafts/premium-extra.txt: matches each one to an Apple track (songs already in
// the starter data first, then iTunes search, about 2 seconds each), then updates js/seed-tapes.js and js/seed-years.js.
// Songs are only added, never removed or swapped. Re-runnable: a song already on the MixTape is skipped. Run it again after merge-tapes.mjs.
// Usage (from va/): node scripts/tapes/extend-tapes.mjs [--write]      without --write it only matches and reports
// Matches are cached in drafts/premium-extra-matches.json. To correct one, replace its entry there with the right track.
// Afterwards open admin.html and press "Add new starter content" to update Firestore.
import fs from 'node:fs';
const write = process.argv.includes('--write');
const [txtF, cacheF, seedF, yearsF] = ['drafts/premium-extra.txt', 'drafts/premium-extra-matches.json', 'js/seed-tapes.js', 'js/seed-years.js'];
globalThis.window = {};
new Function(fs.readFileSync(seedF, 'utf8'))(); new Function(fs.readFileSync(yearsF, 'utf8'))();
const D = window.VASeedTapes, Y = window.VASeedYears, year = {};
for (const [y, ids] of Object.entries(Y)) for (const id of ids.split(' ')) year[id] = +y;
const prem = new Set([...fs.readFileSync('js/seed-data.js', 'utf8').matchAll(/{id:"([^"]+)"[^}]*premium:true}/g)].map((x) => x[1]));
const cache = fs.existsSync(cacheF) ? JSON.parse(fs.readFileSync(cacheF, 'utf8')) : {};

const extra = []; let cur;
for (const l of fs.readFileSync(txtF, 'utf8').split(/\r?\n/)) {
  if (l.startsWith('== ')) extra.push(cur = { id: l.slice(3).trim(), songs: [] });
  else if (/^\d{4} \| /.test(l)) { const r = l.slice(7), i = r.indexOf(' - '); cur.songs.push({ y: +l.slice(0, 4), a: r.slice(0, i), t: r.slice(i + 3) }); }
}

const nk = (s = '') => s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/ø/g, 'o').replace(/&/g, 'and').replace(/^the\s+/, '').replace(/[^a-z0-9$]/g, '');
const base = (t = '') => nk(t.replace(/^\((.*?)\)\s*/, '$1 ').replace(/\s*[([].*$/, '').replace(/\s-\s.*$/, ''));
const first = (a = '') => a.split(/\s*(?:,|&|\bfeat\.?)\s*/i)[0];
const aOK = (ra, a) => nk(ra).includes(nk(first(a))) || nk(a).includes(nk(first(ra)));
const JUNK = /\b(live|remix|mix|mixed|instrumental|karaoke|sped up|slowed|acoustic|demo|version|re-?recorded|re-?record|cover|edit|a ?cappella|commentary)\b/i;
const JUNKALB = /karaoke|tribute|lullaby|8-?bit|in the style of|\blive\b|workout|cover|dj mix|remix/i;
const G = [[/hip.?hop|rap/i, 'hip'], [/r&b|soul/i, 'rnb'], [/country|folk|americana|bluegrass/i, 'ctry'], [/electronic|dance(?!hall)|house|techno|edm/i, 'elec'], [/latin|reggaeton|urbano|salsa|bachata|mexican|tropical|regional|boleros/i, 'lat'], [/jazz|funk|blues/i, 'jazz'], [/afro|reggae|dancehall|african/i, 'afro'], [/rock|alternative|metal|punk/i, 'rock'], [/pop|indie/i, 'pop']];
const gk = (n = '') => (G.find(([re]) => re.test(n)) || [])[1];
const short = (u = '') => { u = u.replace(/\d+x\d+(bb)?(?=\.)/, '300x300bb'); return u.startsWith(D.P) && u.endsWith(D.X) ? u.slice(D.P.length, -D.X.length) : u; };
const tape = (id) => D.T.find((t) => t[0] === id);

let last = 0;
async function search(term) {
  for (let i = 0; i < 5; i++) {
    const w = last + 2300 - Date.now(); if (w > 0) await new Promise((r) => setTimeout(r, w)); last = Date.now();
    const r = await fetch('https://itunes.apple.com/search?media=music&entity=song&country=us&limit=50&term=' + encodeURIComponent(term)).catch(() => null);
    if (r && r.ok) return (await r.json()).results || [];
    await new Promise((res) => setTimeout(res, 20000 * (i + 1)));
  }
  throw new Error('iTunes kept failing; run it again to continue');
}
const missing = [];
for (const x of extra) for (const s of x.songs) {
  const k = (s.a + '|' + s.t).toLowerCase(); s.k = k;
  if (cache[k]) continue;
  const have = Object.entries(D.S).find(([, v]) => base(v[0]) === base(s.t) && aOK(v[1], s.a) && !JUNK.test(v[0]));
  if (have) { cache[k] = { id: have[0], t: have[1][0], a: have[1][1], g: have[1][2], art: have[1][3], src: 'starter data' }; continue; }
  const ok = (await search(first(s.a) + ' ' + s.t.replace(/\(.*?\)/g, ''))).filter((r) => r.kind === 'song' && r.previewUrl && aOK(r.artistName, s.a) && base(r.trackName) === base(s.t));
  const score = (r) => (JUNK.test(r.trackName) ? 100 : 0) + (JUNKALB.test(r.collectionName || '') ? 60 : 0) + (r.trackExplicitness === 'explicit' ? 10 : 0)
    + (/greatest|hits|best of|collection|essential|anthology|now that|ultimate|playlist|\d{2}s|gold|icon|various/i.test((r.collectionName || '') + (r.collectionArtistName || '')) ? 5 : 0)
    + Math.min(4, Math.abs(+String(r.releaseDate).slice(0, 4) - s.y) / 5);
  ok.sort((a, b) => score(a) - score(b));
  const r = ok[0];
  if (!r) { missing.push(x.id + ' ' + s.a + ' - ' + s.t); continue; }
  cache[k] = { id: String(r.trackId), t: r.trackName, a: r.artistName, g: gk(r.primaryGenreName) || tape(x.id)[4], art: short(r.artworkUrl100), src: r.collectionName + ' (' + String(r.releaseDate).slice(0, 4) + ')' };
  fs.writeFileSync(cacheF, JSON.stringify(cache, null, 1));
}
fs.writeFileSync(cacheF, JSON.stringify(cache, null, 1));

for (const x of extra) {
  const t = tape(x.id), ids = t[5], was = ids.length;
  if (!prem.has(t[2])) throw new Error(x.id + ' is not a premium DJ\'s MixTape');
  /* a MixTape that already runs oldest to newest keeps doing so; on any other the new songs go at the end */
  const ys = ids.map((i) => year[i] || 0), ups = ys.filter((y, i) => i && y >= ys[i - 1]).length, inOrder = ups / (ys.length - 1) >= .7;
  console.log(`\n${x.id} ${t[1]} (${t[2]})`);
  for (const s of x.songs) {
    const r = cache[s.k]; if (!r) continue;
    const dup = ids.some((i) => i === r.id || (base(D.S[i][0]) === base(r.t) && aOK(D.S[i][1], r.a)));
    if (dup) { console.log('   already on it: ' + s.a + ' - ' + s.t); continue; }
    if (ids.length >= 20) throw new Error(x.id + ' would pass 20 songs');
    let at = ids.length;
    if (inOrder) { at = 0; ids.forEach((i, n) => { if ((year[i] || 0) <= s.y) at = n + 1; }); }
    ids.splice(at, 0, r.id);
    if (!D.S[r.id]) D.S[r.id] = [r.t, r.a, r.g, r.art];
    if (!year[r.id]) year[r.id] = s.y;
    console.log(`   + ${r.t} - ${r.a} ${s.y} [${r.g}] <${r.src}>`);
  }
  console.log(`   ${was} -> ${ids.length}${inOrder ? ', by year' : ''}`);
}
const pt = D.T.filter((t) => prem.has(t[2])), big = pt.filter((t) => t[5].length > 12).length;
console.log(`\nPremium MixTapes with more than 12 songs: ${big} of ${pt.length} (${Math.round(100 * big / pt.length)}%). Not found: ${missing.join('; ') || 'none'}`);
if (write) {
  const src = fs.readFileSync(seedF, 'utf8'), head = src.slice(0, src.indexOf('window.VASeedTapes='));
  fs.writeFileSync(seedF, `${head}window.VASeedTapes={P:${JSON.stringify(D.P)},X:${JSON.stringify(D.X)},\nS:${JSON.stringify(D.S)},\nT:[\n${D.T.map((t) => JSON.stringify(t)).join(',\n')}\n]};\n`);
  const ysrc = fs.readFileSync(yearsF, 'utf8'), yhead = ysrc.slice(0, ysrc.indexOf('window.VASeedYears=')), by = {};
  for (const id of Object.keys(year)) if (D.S[id]) (by[year[id]] = by[year[id]] || []).push(id);
  fs.writeFileSync(yearsF, `${yhead}window.VASeedYears={\n${Object.keys(by).map((y) => `"${y}":"${by[y].join(' ')}"`).join(',\n')}\n};\n`);
  console.log('Written.');
}
