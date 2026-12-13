// Adds starter DJs with their MixTapes: reads drafts/new-djs/*.txt, checks every rule, matches each song to an Apple track
// (starter songs first, then the library in data/charts.json, then iTunes search, about 2 seconds each), then writes the MixTapes
// as mt401 and up to js/seed-tapes.js, js/seed-years.js and js/seed-desc.js. The DJs themselves go in js/seed-data.js by hand first.
// Usage (from va/, after node scripts/get-data.mjs): node scripts/tapes/add-djs.mjs [--write]      without --write it only checks and matches
// Re-runnable. Matches are cached in drafts/new-djs/matches.json; to correct one, replace its entry there with the right track.
// Afterwards open admin.html and press "Add new starter content" to update Firestore.
import fs from 'node:fs';
const FIRST = 401, write = process.argv.includes('--write'), dir = 'drafts/new-djs/', cacheF = dir + 'matches.json';
const [seedF, yearsF, descF] = ['js/seed-tapes.js', 'js/seed-years.js', 'js/seed-desc.js'];
globalThis.window = {};
for (const f of [seedF, yearsF]) new Function(fs.readFileSync(f, 'utf8'))();
const D = window.VASeedTapes, Y = window.VASeedYears, year = {};
for (const [y, ids] of Object.entries(Y)) for (const id of ids.split(' ')) year[id] = +y;
const djs = Object.fromEntries([...fs.readFileSync('js/seed-data.js', 'utf8').matchAll(/{id:"([^"]+)",name:"([^"]+)"[^}]*?(,premium:true)?}/g)].map((x) => [x[1], { name: x[2], premium: !!x[3] }]));
const cache = fs.existsSync(cacheF) ? JSON.parse(fs.readFileSync(cacheF, 'utf8')) : {};
D.T = D.T.filter((t) => +t[0].slice(2) < FIRST); // re-runnable

const tapes = [], errs = [];
for (const f of fs.readdirSync(dir).filter((f) => f.endsWith('.txt')).sort()) {
  for (const l of fs.readFileSync(dir + f, 'utf8').split(/\r?\n/)) {
    if (!l.trim() || l.startsWith('//')) continue;
    if (l.startsWith('# ')) { const [o, m, g, ...t] = l.slice(2).split(' | '); tapes.push({ id: 'mt' + (FIRST + tapes.length), o, m: m.split(','), g, title: t.join(' | '), d: '', songs: [] }); continue; }
    const t = tapes.at(-1);
    if (l.startsWith('> ')) t.d = l.slice(2);
    else for (const s of l.split('; ')) { const m = s.match(/^(\d\d) (.+?) - (.+)$/); if (!m) { errs.push(t.title + ': bad song "' + s + '"'); continue; } t.songs.push({ y: +m[1] + (+m[1] <= 26 ? 2000 : 1900), a: m[2], t: m[3], k: (m[2] + '|' + m[3]).toLowerCase() }); }
  }
}
const MOODS = ['chill', 'party', 'feel-good', 'love', 'heartbreak', 'workout', 'summer', 'holiday'], GEN = ['pop', 'hip', 'rnb', 'elec', 'rock', 'lat', 'jazz', 'afro', 'ctry'];
const titles = new Set(D.T.map((t) => t[1].toLowerCase()));
for (const t of tapes) {
  if (!djs[t.o]) errs.push('no DJ ' + t.o);
  if (titles.has(t.title.toLowerCase())) errs.push('title used twice: ' + t.title); titles.add(t.title.toLowerCase());
  if (t.d.length > 150) errs.push('description too long: ' + t.title);
  if (!t.m.every((m) => MOODS.includes(m))) errs.push('bad mood: ' + t.title);
  if (!GEN.includes(t.g)) errs.push('bad genre: ' + t.title);
}
if (errs.length) { console.log(errs.join('\n')); process.exit(1); }

const nk = (s = '') => s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/ø/g, 'o').replace(/&/g, 'and').replace(/^the\s+/, '').replace(/[^a-z0-9$]/g, '');
const base = (t = '') => nk(t.replace(/^\((.*?)\)\s*/, '$1 ').replace(/\s*[([].*$/, '').replace(/\s-\s.*$/, ''));
const parts = (a = '') => [a, ...a.split(/\s*(?:,|&|\bfeat\.?|\bvs\.?|\band\b|\bwith\b)\s*/i)].map(nk).filter(Boolean);
const aOK = (ra, a) => { const A = parts(ra), B = parts(a); return A.some((x) => B.some((y) => x === y || (x.length > 4 && y.length > 4 && (x.includes(y) || y.includes(x))))); };
const tOK = (rt, t) => !!base(t) && base(rt) === base(t);
const JUNK = /\b(live|remix|mix|mixed|instrumental|karaoke|sped up|slowed|acoustic|demo|version|re-?recorded|re-?record|cover|edit|a ?cap+ella|commentary|interlude|reprise|in concert|uncut|\d+" mix|mono take|radio|medley|rmx|refix|re ?shape|dub|narrated|extended|club|outtake|sessions?|mixed|recall|alternate|snack|12" version|vocal|fxed|nicktim|isak|take \d|twister)\b/i;
/* a word like "live" or "club" only counts against a track when the song isn't called that */
const junk = (t, want) => { const m = t.match(JUNK); return !!m && !want.toLowerCase().includes(m[0].toLowerCase()); };
const JUNKART = /tribute|karaoke|jax jones|steve aoki|with midland|celtic|sonny noto|meziah|aphrodite|funkstar|ourvinyl|byu vocal|lullaby|string quartet|^666/i; // not the original recording
const JUNKALB = /karaoke|tribute|lullaby|8-?bit|in the style of|\blive\b|workout|cover|dj mix|remix|sped up|scooby|instrumentals?\b/i;
const G = [[/hip.?hop|rap/i, 'hip'], [/r&b|soul/i, 'rnb'], [/country|folk|americana|bluegrass/i, 'ctry'], [/electronic|dance(?!hall)|house|techno|edm|jungle|garage/i, 'elec'], [/latin|reggaeton|urbano|salsa|bachata|mexican|tropical|regional|boleros/i, 'lat'], [/jazz|funk|blues/i, 'jazz'], [/afro|reggae|dancehall|ska|african/i, 'afro'], [/rock|alternative|metal|punk/i, 'rock'], [/pop|indie/i, 'pop']];
const gk = (n = '') => (G.find(([re]) => re.test(n)) || [])[1];
const short = (u = '') => { u = u.replace(/\d+x\d+(bb)?(?=\.)/, '300x300bb'); return u.startsWith(D.P) && u.endsWith(D.X) ? u.slice(D.P.length, -D.X.length) : u; };
const lib = JSON.parse(fs.readFileSync('data/charts.json', 'utf8')).songs;

let last = 0;
async function ask(q) {
  for (let i = 0; i < 6; i++) {
    const w = last + 2300 - Date.now(); if (w > 0) await new Promise((r) => setTimeout(r, w)); last = Date.now();
    const r = await fetch('https://itunes.apple.com/' + q).catch(() => null);
    if (r && r.ok) return (await r.json()).results || [];
    console.log('  waiting on iTunes', r && r.status); await new Promise((res) => setTimeout(res, 20000 * (i + 1)));
  }
  throw new Error('iTunes kept failing; run it again to continue');
}
const search = (q) => ask('search?media=music&entity=song&country=us&limit=50&' + q);
/* Apple's search leaves explicit songs out, so a song with no good match is looked for among its artist's own songs */
const byArtist = new Map();
async function artistSongs(a) {
  if (!byArtist.has(a)) {
    const rs = (await ask('search?media=music&entity=musicArtist&country=us&limit=5&term=' + encodeURIComponent(a))).filter((x) => nk(x.artistName) === nk(a));
    byArtist.set(a, rs[0] ? await ask('lookup?country=us&entity=song&limit=200&id=' + rs[0].artistId) : []);
  }
  return byArtist.get(a);
}
const todo = new Map(); for (const t of tapes) for (const s of t.songs) if (!(s.k in cache) && !todo.has(s.k)) todo.set(s.k, { ...s, g: t.g });
for (const [k, s] of todo) {
  const h = Object.entries(D.S).find(([, v]) => tOK(v[0], s.t) && aOK(v[1], s.a) && !junk(v[0], s.t) && !JUNKART.test(v[0] + v[1]));
  if (h) { cache[k] = { id: h[0], t: h[1][0], a: h[1][1], g: h[1][2], art: h[1][3], src: 'starter' }; todo.delete(k); continue; }
  const l = lib.find((x) => tOK(x.t, s.t) && aOK(x.a, s.a) && !junk(x.t, s.t) && !JUNKART.test(x.t + x.a) && x.prev && /^\d+$/.test(x.id));
  if (l) { cache[k] = { id: l.id, t: l.t, a: l.a, g: l.g, art: short(l.art), src: 'library ' + (l.y || '') }; todo.delete(k); }
}
const save = () => fs.writeFileSync(cacheF, JSON.stringify(cache, null, 1)); save();
console.log(todo.size + ' songs to search');
let n = 0;
for (const [k, s] of todo) {
  const score = (r) => (junk(r.trackName, s.t) || JUNKART.test(r.trackName + r.artistName) ? 100 : 0) + (JUNKALB.test(r.collectionName || '') ? 60 : 0) + (nk(r.artistName) === nk(s.a) ? 0 : 12) + (r.trackExplicitness === 'explicit' ? 10 : 0)
    + (/greatest|hits|best of|collection|essential|anthology|now that|ultimate|playlist|\d{2}s|gold|icon|various/i.test((r.collectionName || '') + (r.collectionArtistName || '')) ? 5 : 0)
    + Math.min(4, Math.abs(+String(r.releaseDate).slice(0, 4) - s.y) / 5);
  const pick = (rs) => rs.filter((r) => r && r.kind === 'song' && r.previewUrl && aOK(r.artistName, s.a) && tOK(r.trackName, s.t)).sort((a, b) => score(a) - score(b))[0];
  const bare = s.t.replace(/\(.*?\)/g, '').trim() || s.t;
  let r = pick(await search('term=' + encodeURIComponent(s.a.split(/ & |, /)[0] + ' ' + bare))) || pick(await search('attribute=songTerm&term=' + encodeURIComponent(bare)));
  if (!r || score(r) >= 60) r = pick([r, ...await artistSongs(s.a.split(/ & |, /)[0])]);
  cache[k] = r ? { id: String(r.trackId), t: r.trackName, a: r.artistName, g: gk(r.primaryGenreName) || s.g, art: short(r.artworkUrl100), src: r.collectionName + ' (' + String(r.releaseDate).slice(0, 4) + ')' } : null;
  if (!r) console.log('  no match: ' + s.a + ' - ' + s.t);
  if (++n % 10 === 0) save(); if (n % 100 === 0) console.log(n + ' of ' + todo.size);
}
save();

const T = [], odd = [];
for (const t of tapes) {
  const max = djs[t.o].premium ? 20 : 12, ids = [];
  for (const s of t.songs) {
    const r = cache[s.k]; if (!r) continue;
    if (ids.some((i) => i === r.id || (base(D.S[i][0]) === base(r.t) && aOK(D.S[i][1], r.a)))) { odd.push(t.id + ' twice: ' + s.k); continue; }
    if (ids.length >= max) { odd.push(t.id + ' over ' + max + ': ' + s.k); continue; }
    if (!D.S[r.id]) D.S[r.id] = [r.t, r.a, r.g, r.art];
    if (year[r.id] && Math.abs(year[r.id] - s.y) > 1) odd.push(`year ${s.k}: draft ${s.y}, file ${year[r.id]}`);
    if (!year[r.id]) year[r.id] = s.y;
    ids.push(r.id);
  }
  T.push([t.id, t.title, t.o, t.m, t.g, ids]);
}
console.log(odd.join('\n'));
const pr = T.filter((t) => djs[t[2]].premium), fr = T.filter((t) => !djs[t[2]].premium), c = (a, f) => a.filter((t) => f(t[5].length)).length;
console.log(`\n${T.length} MixTapes, ${T.reduce((a, t) => a + t[5].length, 0)} song slots. Premium over 12: ${c(pr, (x) => x > 12)}/${pr.length}. Others with 8-12: ${c(fr, (x) => x > 7)}/${fr.length}. With a description: ${tapes.filter((t) => t.d).length}. Emoji titles: ${tapes.filter((t) => /\p{Extended_Pictographic}/u.test(t.title)).length}`);
console.log('Short: ' + (T.filter((t) => t[5].length < 8).map((t) => t[1] + ' (' + t[5].length + ')').join('; ') || 'none'));
if (write) {
  D.T = D.T.concat(T);
  const used = new Set(D.T.flatMap((t) => t[5])); for (const id of Object.keys(D.S)) if (!used.has(id)) delete D.S[id];
  const src = fs.readFileSync(seedF, 'utf8'), head = src.slice(0, src.indexOf('window.VASeedTapes=')).replace(/\d+ tapes by \d+ DJs/, `${D.T.length} tapes by ${Object.keys(djs).length} DJs`);
  fs.writeFileSync(seedF, `${head}window.VASeedTapes={P:${JSON.stringify(D.P)},X:${JSON.stringify(D.X)},\nS:${JSON.stringify(D.S)},\nT:[\n${D.T.map((t) => JSON.stringify(t)).join(',\n')}\n]};\n`);
  const ys = fs.readFileSync(yearsF, 'utf8'), by = {}; for (const id of Object.keys(year)) if (D.S[id]) (by[year[id]] = by[year[id]] || []).push(id);
  fs.writeFileSync(yearsF, `${ys.slice(0, ys.indexOf('window.VASeedYears='))}window.VASeedYears={\n${Object.keys(by).map((y) => `"${y}":"${by[y].join(' ')}"`).join(',\n')}\n};\n`);
  const MARK = '\n/* ---- DJs added in December 2026, from drafts/new-djs/ ---- */\n';
  let ds = fs.readFileSync(descF, 'utf8').replace(/\r\n/g, '\n'); const cut = ds.indexOf(MARK); ds = (cut < 0 ? ds.slice(0, ds.lastIndexOf('}')) : ds.slice(0, cut)).trimEnd(); if (!ds.endsWith(',')) ds += ',';
  let o = ''; const rows = tapes.filter((t) => t.d).map((t) => { const h = t.o !== o ? `\n/* ${djs[t.o].name} */\n` : ''; o = t.o; return h + t.id + ':' + JSON.stringify(t.d); });
  fs.writeFileSync(descF, ds + '\n' + MARK + rows.join(',\n') + '\n};\n');
  console.log('Written.');
}
