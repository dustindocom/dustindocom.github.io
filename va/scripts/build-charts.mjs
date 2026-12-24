// Builds data/charts.json for Various Artists by DD. Runs in GitHub Actions, scheduled every 3 hours (Node 20+, no dependencies).
// The data lives on the `charts` branch, not main: the workflow checks that branch out into va/data,
// runs this script, and commits the result there. The app reads it from that branch on raw.githubusercontent.com.
// charts.json is a growing library, not a snapshot. Each run:
//   1. loads the previous charts.json, so no song is ever lost
//   2. refreshes the hot chart from Apple's "most played" top 100 and logs each song's days on the chart
//   3. goes through the artists: the hand-picked SEEDS by decade and genre, plus artists discovered from the hot
//      chart, other countries' Apple charts, Last.fm top and similar artists, ListenBrainz and Billboard year-end lists.
//      With LASTFM_KEY, each artist's songs are ranked by Last.fm listeners, with no fixed count per artist: every song
//      above LISTENER_FLOOR joins one queue across all artists, and each run adds the most-listened ones first. Without
//      the key, each artist gets Apple's top PER_ARTIST songs. Billboard year-end Hot 100 songs (from Wikipedia) are also
//      added directly.
//   4. with LASTFM_KEY: tags songs with a style and mood (see vocab.mjs), and records listeners and plays per listener
//   5. counts karaoke and tribute versions of the biggest songs (a sign people love to sing them)
//   6. gives songs the artwork of the artist's own album they're on, before a soundtrack, a single or a hits set
//   7. scores the perennial lists: All-time, Evergreens, On repeat, Singalongs
// data/crawl.json remembers every request already made, so a run never repeats one until it is due again.
// When Apple has both a clean and an explicit version of a song, only the clean one is kept. Explicit songs carry e:1.
//
// Song fields: id t a art prev url | g genre, gn Apple genre name, st styles, md moods | y dec era | e explicit
//   ls Last.fm listeners, rp plays per listener, pc Last.fm total plays, pd plays per day since the last check, kv karaoke/tribute versions, vn versions by the artist,
//   cd days on the hot chart, ce times it came back to the chart, ev evergreen score, r rank within its search
//   oa 1 when art is the original album's and not that of the release id belongs to; al and an are then that album's id and name
import { readFile, writeFile, mkdir } from 'node:fs/promises';
import { pathToFileURL } from 'node:url';
import { STYLES, mapTags, appVocab } from './vocab.mjs';

const COUNTRY = process.env.CHART_COUNTRY || 'us';
const LASTFM_KEY = process.env.LASTFM_KEY || '';
const BUDGET = +process.env.CRAWL_BUDGET || 80; // artist searches per run (see itunes() for the pace)
// Apple "most played" charts from other countries. Their songs are looked up in the US store so they can play here.
const FOREIGN = (process.env.CHART_COUNTRIES || 'gb,ca,au,ie,nz,mx,br,es,ar,co,cl,de,fr,it,nl,se,ng,za,gh,ke,jm,kr,jp,ph,in').split(',').filter((c) => c && c !== COUNTRY);
// Priority: songs people know and recognize across the decades first, without ignoring what is hot now. So the
// perennial sources (Billboard year-end, all-time listener lists, decade tags) get the bigger budgets and weights.
const FOREIGN_PER_RUN = 4;
const FOREIGN_REFRESH_DAYS = 7;
const YEAR_END_BUDGET = +process.env.YEAR_END_BUDGET || 80; // iTunes searches per run for Billboard year-end hits
const YEAR_END_FIRST = 1959; // the first Year-End Hot 100
// Artist discovery. The artist list only grows through these, so they are wide: every known artist's similar artists, and
// the top artists of every genre, decade and style tag, plus the extra tags below.
const SIMILAR_PER_RUN = +process.env.SIMILAR_PER_RUN || 300; // Last.fm similar-artist lookups per run, most-listened artists first
const SIMILAR_LIMIT = 20; // similar artists read per lookup
const SIMILAR_MATCH = 0.3; // Last.fm's similarity score (0 to 1) an artist needs to be kept
const SIMILAR_DAYS = 90; // an artist's similar artists are asked for again after this long
const DISCOVER_REFRESH_DAYS = 7; // Last.fm and ListenBrainz top lists
const TAG_ARTISTS = 200; // top artists read per Last.fm genre and decade tag
const STYLE_TAG_ARTISTS = 100; // top artists read for each style in vocab.mjs (its first Last.fm tag)
// Scenes the genre and style tags reach too little of: their top artists are read deeper. Tag → genre.
const EXTRA_TAGS = {
  'underground hip-hop': 'hip', 'turntablism': 'hip', 'abstract hip-hop': 'hip', 'experimental hip hop': 'hip',
  'instrumental hip-hop': 'hip', 'jazz rap': 'hip', 'boom bap': 'hip', 'horrorcore': 'hip',
};
const EXTRA_TAG_ARTISTS = 500;
const LB_PAGES = 3; // pages of 1,000 ListenBrainz all-time top artists
const MAX_FOUND = 40000; // discovered artists kept in crawl.json; past this the ones on the fewest lists go
const KV_BUDGET = +process.env.KV_BUDGET || 40; // karaoke searches per run
const ART_CHECK = +process.env.ART_CHECK || 3000; // songs per run whose album's date is checked, 150 to a request
const ART_RULE = 3; // raise it after changing how the original album is picked: every song is checked again
const ART_BUDGET = +process.env.ART_BUDGET || 1500; // songs per run searched for their original album, about 4 seconds each
const RUN_MINUTES = +process.env.RUN_MINUTES || 150; // no new artwork searches after this long, so a run ends before the next is due
const TRACK_BUDGET = +process.env.TRACK_BUDGET || 3000; // Last.fm song lookups per run
const ARTIST_TAG_BUDGET = 1000;
const LFM_TAGS_PER_RUN = 4;
const LFM_TAG_TRACKS = 100; // top tracks read per Last.fm genre or decade tag
const PER_ARTIST = 6; // without Last.fm only: songs taken from each artist's Apple search
const PER_GENRE = 15;
const RECRAWL_DAYS = 90; // a song Apple doesn't have is asked about again after this long; without Last.fm, an artist too
// The popularity crawl (rankArtists, addQueued). Last.fm allows about 4 requests a second, Apple about 18 a minute.
const LISTENER_FLOOR = +process.env.LISTENER_FLOOR || 50000; // songs with fewer Last.fm listeners aren't queued
// except an artist's best few: so smaller artists (underground, regional) still get their best-known songs in
const ARTIST_MIN_SONGS = 3;
const ARTIST_MIN_LISTENERS = 5000;
const RANK_BUDGET = +process.env.RANK_BUDGET || 2000; // Last.fm requests per run for artists' song rankings
const RANK_EVERY_RUN = 100; // the most-listened artists are checked again every run, for their new songs
const RANK_PAGE = 100; // songs per Last.fm page; an artist's next page is read while songs are still above the floor
const ADD_BUDGET = +process.env.ADD_BUDGET || 300; // Apple requests per run for adding queued songs, about 3.4 seconds each
const RETAG_DAYS = 60; // a song's Last.fm tags and counts are refreshed after this long
const LFM_REFRESH_DAYS = 7;
const MAX_SONGS = +process.env.MAX_SONGS || 150000; // the least-listened songs past this are dropped
const LATIN_HITS = 100; // how many Latin songs get the Latin hits style
const ERA_CUTOFF = 2000;
const DATA = new URL('../data/', import.meta.url);
const STARTED = Date.now();
const TODAY = Math.floor(STARTED / 864e5);
const THIS_YEAR = new Date().getFullYear();

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const ITUNES = 'https://itunes.apple.com/';
const isLimit = (e) => e.status === 403 || e.status === 429;
const J = async (url) => {
  let status = 0;
  for (let i = 0; i < 3; i++) {
    const res = await fetch(url, { headers: { 'user-agent': 'va-by-dd-chart-builder' } }).catch(() => null); // no connection: try again
    if (res?.ok) return res.json();
    status = res?.status || 0;
    if (isLimit({ status }) && url.startsWith(ITUNES)) break; // never push: see itunes()
    await sleep(4000 * (i + 1));
  }
  const e = new Error(`request failed (${status}): ${url.replace(/api_key=\w+/, 'api_key=…')}`);
  e.status = status;
  throw e;
};
const throttled = (gap, base) => {
  let last = 0;
  return async (path) => {
    const wait = last + gap - Date.now();
    if (wait > 0) await sleep(wait);
    last = Date.now();
    return J(base + path);
  };
};
// Apple allows about 20 requests a minute; this keeps to about 18, to leave room for others. If it ever refuses one, the run asks it for nothing more:
// what's done is saved, and the next run carries on from there.
const itunesGet = throttled(3400, ITUNES);
let refused = false;
async function itunes(path) {
  if (refused) throw Object.assign(new Error('Apple refused a request earlier, no more this run'), { status: 429 });
  try { return await itunesGet(path); } catch (e) {
    if (isLimit(e)) { refused = true; console.warn(`Apple refused a request (${e.status}), no more to it this run`); }
    throw e;
  }
}
const lfmGet = throttled(250, 'https://ws.audioscrobbler.com/2.0/?format=json&api_key=' + LASTFM_KEY + '&');
const lastfm = async (q) => {
  const d = await lfmGet(q);
  if (d && d.error) { const e = new Error('Last.fm: ' + d.message); e.lfm = d.error; throw e; }
  return d;
};

/* ---------- genres, decades, song keys ---------- */
const GMAP = [
  [/hip.?hop|rap/i, 'hip'], [/r&b|soul/i, 'rnb'], [/country|folk|americana|bluegrass/i, 'ctry'],
  [/electronic|dance(?!hall)|house|techno|edm/i, 'elec'], [/latin|reggaeton|urbano|salsa|bachata/i, 'lat'],
  [/jazz|funk|blues/i, 'jazz'], [/afro|reggae|dancehall|world/i, 'afro'], [/rock|alternative|metal|punk/i, 'rock'], [/pop|indie/i, 'pop'],
];
const matchGenre = (n = '') => { for (const [re, k] of GMAP) if (re.test(n)) return k; return null; };
export const genreKey = (n = '') => matchGenre(n) || 'pop';
const GENRES = ['pop', 'hip', 'rnb', 'elec', 'rock', 'lat', 'jazz', 'afro', 'ctry'];
const TAGS = { hip: 'hip-hop', rnb: 'rnb', elec: 'electronic', pop: 'pop', rock: 'rock', lat: 'latin', jazz: 'jazz', afro: 'afrobeats', ctry: 'country' };
const DECADE_TAGS = ['60s', '70s', '80s', '90s', '00s', '2010s'];
const DECS = ['50s', '60s', '70s', '80s', '90s', '00s', '10s', '20s'];
const decOf = (y) => (y < 1960 ? '50s' : String((Math.floor(y / 10) * 10) % 100).padStart(2, '0') + 's');
const decStart = (d) => (d === '50s' ? 1950 : +d.slice(0, 2) + (+d.slice(0, 2) < 50 ? 2000 : 1900));
const eraOf = (y) => (y < ERA_CUTOFF ? 'classics' : 'modern');
const yearOf = (r) => +String(r.releaseDate || '').slice(0, 4) || 0;
const bigArt = (u = '') => u.replace(/\d+x\d+(bb)?(?=\.)/, '300x300bb');

const nk = (s = '') => s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '')
  .replace(/\(.*?\)|\[.*?\]/g, '').replace(/\s-\s.*$/, '').replace(/[^a-z0-9]/g, '');
const primaryArtist = (a = '') => a.split(/\s*(?:,|&|\+|\bfeat\.?|\bft\.?|\bfeaturing\b|\bwith\b|\sx\s)\s*/i)[0];
export const keyOf = (artist, title) => nk(primaryArtist(artist)) + '|' + nk(title);
const baseTitle = (t = '') => t.replace(/\s*[(\[].*$/, '').replace(/\s-\s.*$/, '').trim();
const SEP = /^\s*(,|&|\+|feat\.?|ft\.?|featuring|with|x|and)\s/i;
const byArtist = (name, seed) => {
  const a = name.toLowerCase(), s = seed.toLowerCase();
  return nk(a) === nk(s) || (a.startsWith(s) && SEP.test(a.slice(s.length) + ' '));
};
const JUNK_TRACK = /[(\[-][^)\]]*\b(live|remix|mix|instrumental|karaoke|sped up|slowed|acoustic|demo)\b/i;
const JUNK_ALBUM = /karaoke|tribute|lullaby|8-?bit|in the style of|\(live\)|\blive (at|from|in)\b/i;
const COMPILATION = /greatest|hits|best of|collection|essential|anthology|remaster|deluxe|anniversary|\bgold\b|number ones|#1s|platinum|legend|definitive|ultimate|[eé]xitos|lo mejor|colecci[oó]n|antolog[ií]a|\b(serie|las|los) \d+\b|\b\d+ (triunfadoras|canciones|cl[aá]sicos)|grandes (canciones|temas)|sucessos|o melhor/i;

export const usable = (r) => r && r.kind === 'song' && r.trackId && r.previewUrl;
const clean = (r) => usable(r) && !JUNK_TRACK.test(r.trackName || '') && !JUNK_ALBUM.test(r.collectionName || '');

export const toSong = (r, o = {}) => {
  const s = {
    id: String(r.trackId), t: r.trackName, a: r.artistName, art: bigArt(r.artworkUrl100),
    prev: r.previewUrl, url: r.trackViewUrl, g: matchGenre(r.primaryGenreName) || o.g || 'pop', r: o.r ?? 9,
  };
  if (r.primaryGenreName) s.gn = r.primaryGenreName;
  if (r.trackExplicitness === 'explicit') s.e = 1;
  const y = o.y ?? yearOf(r);
  if (y) Object.assign(s, { y, dec: decOf(y), era: eraOf(y) });
  else if (o.dec) Object.assign(s, { dec: o.dec, era: eraOf(decStart(o.dec)) });
  if (o.vn) s.vn = o.vn;
  return s;
};

/* Several results for one song (single, album, compilation, clean, explicit): keep the clean one and the earliest year. */
function pickVersion(group) {
  const best = group.find((r) => clean(r) && r.trackExplicitness !== 'explicit') || group.find(clean) || group[0];
  const ys = group.map(yearOf).filter(Boolean);
  return { r: best, y: ys.length ? Math.min(...ys) : 0 };
}
function groupByKey(results) {
  const groups = new Map();
  for (const r of results) {
    const k = keyOf(r.artistName, r.trackName);
    if (!groups.has(k)) groups.set(k, []);
    groups.get(k).push(r);
  }
  return groups;
}

/* ---------- the library ---------- */
const ORIGINAL = ['art', 'al', 'an', 'oa'];
const CARRY = ['y', 'dec', 'era', 'gn', 'st', 'md', 'ls', 'rp', 'pc', 'pd', 'kv', 'vn', 'cd', 'ce'];
export class Library {
  constructor(songs = []) {
    this.byId = new Map(); this.byKey = new Map(); this.alias = new Map(); this.added = 0;
    for (const s of songs) this.put(s, true);
  }
  has(key) { return this.byKey.has(key); }
  get(key) { return this.byKey.get(key); }
  key(s) { return keyOf(s.a, s.t); }
  id(id) { while (this.alias.has(id)) id = this.alias.get(id); return this.byId.has(id) ? id : null; }
  put(s, loading = false) {
    const k = keyOf(s.a, s.t);
    const old = this.byKey.get(k);
    if (!old) {
      this.byId.set(s.id, s); this.byKey.set(k, s);
      if (!loading) this.added++;
      return s;
    }
    let keep = old;
    if (old.id === s.id) Object.assign(old, { prev: s.prev, url: s.url, art: (!old.oa && s.art) || old.art }); // fresh links
    else if (old.e && !s.e) { // a clean version turned up: it replaces the explicit one
      keep = { ...s };
      this.byId.delete(old.id); this.byId.set(keep.id, keep); this.byKey.set(k, keep); this.alias.set(old.id, keep.id);
      for (const f of CARRY) if (keep[f] == null && old[f] != null) keep[f] = old[f];
      if (old.oa) for (const f of ORIGINAL) keep[f] = old[f];
    }
    const other = keep === old ? s : old;
    if (other.y && (!keep.y || other.y < keep.y)) Object.assign(keep, { y: other.y, dec: decOf(other.y), era: eraOf(other.y) });
    else if (!keep.dec && other.dec) Object.assign(keep, { dec: other.dec, era: other.era });
    if (other.vn > (keep.vn || 0)) keep.vn = other.vn;
    keep.r = Math.min(old.r ?? 9, s.r ?? 9);
    return keep;
  }
}

/* ---------- 1. hot chart, with a running history of days on the chart ---------- */
async function hotChart(lib) {
  const feed = await J(`https://rss.marketingtools.apple.com/api/v2/${COUNTRY}/music/most-played/100/songs.json`);
  const ids = (feed.feed?.results || []).map((x) => String(x.id));
  const out = [];
  for (let i = 0; i < ids.length; i += 100) {
    const d = await itunes(`lookup?country=${COUNTRY}&id=${ids.slice(i, i + 100).join(',')}`);
    const by = new Map((d.results || []).filter(usable).map((r) => [String(r.trackId), r]));
    for (const id of ids.slice(i, i + 100)) {
      const r = by.get(id);
      if (!r) continue;
      const s = lib.put(toSong(r, { r: 0 }));
      if (!out.includes(s.id)) out.push(s.id);
    }
  }
  return out;
}
// hist[key] = [days on chart, first day, last day, times it came back after 7+ days away, months seen as a bitmask]
function logChart(lib, hot, crawl) {
  const month = new Date().getMonth();
  for (const id of hot) {
    const s = lib.byId.get(id), k = lib.key(s);
    const h = crawl.hist[k] || [0, TODAY, -1, 0, 0];
    if (h[2] !== TODAY) {
      if (h[0] && TODAY - h[2] > 7) h[3]++;
      h[0]++; h[2] = TODAY;
    }
    h[4] |= 1 << month;
    crawl.hist[k] = h;
  }
  for (const s of lib.byId.values()) {
    const h = crawl.hist[lib.key(s)];
    if (h) { s.cd = h[0]; if (h[3]) s.ce = h[3]; else delete s.ce; }
  }
}

/* ---------- original artwork ---------- */
/* Apple lists a song once for every album it's on, and often a hits set or a film's soundtrack comes first. The song's own date is no help:
   Apple repeats the original's on later albums (Billie Jean is 1982 on a 2026 soundtrack). The album's date is right, so the earliest album wins,
   with a head start for the artist's own: it can come out up to about three years after the soundtrack or single that had the song first.
   A song that was never on one keeps the soundtrack it's from (Lose Yourself), then its single, and a hits set only when there's nothing else. */
const REISSUE = /remaster|deluxe|anniversary|expanded|edition|bonus|reissue|version\)/i;
const SOUNDTRACK = /soundtrack|motion picture|music from|for the film|the album$/i;
const RERECORDED = /taylor.s version|re-?record/i; // a new recording has its own cover
const OUTTAKE = /[(\[-][^)\]]*\b(takes? \d|early take|outtake|alternate|rehearsal|session|rough|a cappella)\b/i; // on box sets dated like the album itself
const SPINOFF = /\bremixes\b|\(remix\)|\bremix ep\b|\bdj mix\b|sing-?a-?long|remixes? &|\blive and\b|unplugged|in concert/i; // remix EPs carry the single's date
const DAY = 864e5;
const dayOf = (r) => Math.floor(Date.parse(r?.releaseDate || '') / DAY);
const VARIOUS = /^various artists$/i;
// how many years after the song a film that used it came out; 0 when the song came out on the soundtrack
const filmLate = (c, y) => (y && SOUNDTRACK.test(c.collectionName || '') ? Math.max(0, yearOf(c) - y) : 0);
const spinoff = (c) => SPINOFF.test(c.collectionName || '') && !SOUNDTRACK.test(c.collectionName || ''); // Curious George's songs are sing-a-longs
const lastResort = (c, y) => spinoff(c) || filmLate(c, y) > 1;
const hitsSet = (n) => /\bsingles\b/i.test(n) || COMPILATION.test(n.replace(new RegExp(REISSUE, 'gi'), '')); // a deluxe album is no hits set
const SHORT = / - (Single|EP)$/;
const YEAR = 365;
// albums: the collections a song is on, in Apple's order; y: the song's year, if known; artist: the song's. Returns the one whose cover it gets.
export function pickOriginal(albums, y = 0, artist = '') {
  const me = nk(primaryArtist(artist));
  const at = (c) => { // the album's date, plus how long the artist's own album may come after it and still win
    const n = c.collectionName || '', d = dayOf(c), own = nk(primaryArtist(c.artistName)) === me;
    if (lastResort(c, y)) return d + YEAR * 60;
    if (SOUNDTRACK.test(n)) return d + YEAR * (filmLate(c, y) ? 5 : 3) + (SPINOFF.test(n) ? 200 : REISSUE.test(n) ? 30 : 0);
    if (SHORT.test(n)) return d + YEAR * 3 + 120; // just after a soundtrack: its single comes out a little before it
    if (!own) return d + YEAR * 7; // a DJ's mix, or another artist's album the song is also on
    if (hitsSet(n)) return d + YEAR * (y && yearOf(c) - y <= 1 ? 3 : 6); // sooner when the song was new on it (September), or it's no hits set (Mellow Gold)
    return REISSUE.test(n) ? d + YEAR : d; // these keep the original's date, but can have bonus tracks from elsewhere
  };
  return albums.filter((c) => !Number.isNaN(dayOf(c)) && !JUNK_ALBUM.test(c.collectionName || '')
    && (!VARIOUS.test(c.artistName || '') || SOUNDTRACK.test(c.collectionName || '')))
    .sort((a, b) => at(a) - at(b))[0] || null;
}
// The same song for artwork: "(Radio Mix)" and the like are no remix, and brackets in a title come and go
const OWN_MIX = /\s*[(\[](radio|single|album|original|main) (mix|version|edit)[)\]]/i;
const flat = (t = '') => t.toLowerCase().normalize('NFD').replace(/[^a-z0-9]/g, '');
const sameSong = (r, s) => clean({ ...r, trackName: (r.trackName || '').replace(OWN_MIX, '') }) && !RERECORDED.test(r.trackName) && !OUTTAKE.test(r.trackName)
  && nk(primaryArtist(r.artistName)) === nk(primaryArtist(s.a)) && (nk(r.trackName) === nk(s.t) || flat(r.trackName) === flat(s.t));
export async function lookupAll(ids) {
  const by = new Map();
  for (let i = 0; i < ids.length; i += 150) {
    const d = await itunes(`lookup?country=${COUNTRY}&id=${ids.slice(i, i + 150).join(',')}`);
    for (const r of d.results || []) by.set(String(r.wrapperType === 'track' ? r.trackId : r.collectionId), r);
  }
  return by;
}
// Hand picks where the rule gets it wrong: artist and title → the Apple album id whose cover the song gets.
// Find the id in the album's Apple Music link (the number after the album name), or with iTunes search.
export const ART_FIX = {
  [keyOf('Survivor', 'Eye of the Tiger')]: '254685010', // its own album, not the Rocky III score
  [keyOf('Kenny Loggins', 'Danger Zone')]: '387193895', // Top Gun, not a hits set: the song's year is wrong
  [keyOf('Band of Horses', 'The Funeral')]: '1862267701', // its own album, not One Tree Hill's
};
// Every album Apple has each song on, and the song's year: one search a song, then all their albums in one request
export async function albumsOf(songs) {
  const found = [], now = await lookupAll(songs.map((s) => s.id));
  for (const s of songs) {
    let on = [];
    for (const a of new Set([s.a, primaryArtist(s.a)])) { // all the names first: the first of Earth, Wind & Fire is no artist
      const d = await itunes(`search?media=music&entity=song&country=${COUNTRY}&limit=100&term=${encodeURIComponent(baseTitle(s.t) + ' ' + a)}`);
      on = (d.results || []).filter((r) => sameSong(r, s));
      if (on.length) break;
    }
    if (now.has(s.id)) on.push(now.get(s.id)); // the search can miss the album it's on now
    // a year from before Apple's first release of the song is a wrong one
    const first = Math.min(...on.map(yearOf).filter(Boolean));
    found.push([s, [...new Set(on.map((r) => String(r.collectionId)))], s.y && first < 9999 ? Math.max(s.y, first) : s.y]);
  }
  const by = await lookupAll([...new Set(found.flatMap(([, ids]) => ids))]);
  return found.map(([s, ids, y]) => ({ s, albums: ids.map((id) => by.get(id)).filter(Boolean), y }));
}
// crawl.oa[id]: the day a song was settled, or 0 while it waits for a search. Best-known songs first.
// crawl.oaNew[id]: the day to search a recent single again, in case its album is out by then
export async function originalArt(lib, crawl, check = ART_CHECK, budget = ART_BUDGET) {
  const known = (a, b) => (b.ls || 0) - (a.ls || 0);
  crawl.oaNew ||= {};
  for (const [id, day] of Object.entries(crawl.oaNew)) if (day <= TODAY) { delete crawl.oaNew[id]; crawl.oa[id] = 0; }
  const fixed = [...lib.byId.values()].filter((s) => ART_FIX[lib.key(s)]);
  const fixAlbums = await lookupAll([...new Set(fixed.filter((s) => String(s.al || '') !== ART_FIX[lib.key(s)]).map((s) => ART_FIX[lib.key(s)]))]);
  for (const s of fixed) {
    const c = fixAlbums.get(ART_FIX[lib.key(s)]);
    if (c && c.artworkUrl100) Object.assign(s, { art: bigArt(c.artworkUrl100), al: c.collectionId, an: c.collectionName, oa: 1 });
    crawl.oa[s.id] = TODAY; // never searched
  }
  const fresh = [...lib.byId.values()].filter((s) => crawl.oa[s.id] == null && /^\d+$/.test(s.id)).sort(known).slice(0, check);
  const tracks = await lookupAll(fresh.map((s) => s.id));
  const albums = await lookupAll([...new Set([...tracks.values()].map((r) => r.collectionId).filter(Boolean))]);
  for (const s of fresh) {
    const r = tracks.get(s.id), c = r && albums.get(String(r.collectionId));
    const other = !c || JUNK_TRACK.test(s.t) || RERECORDED.test(s.t); // gone from the store, or a version with a cover of its own
    const ok = other || (dayOf(c) - dayOf(r) < 300 && !(s.y && yearOf(c) - s.y > 1) && ![REISSUE, COMPILATION, SOUNDTRACK, SHORT].some((x) => x.test(c.collectionName)));
    crawl.oa[s.id] = ok ? TODAY : 0;
  }
  const due = [...lib.byId.values()].filter((s) => crawl.oa[s.id] === 0).sort(known).slice(0, budget);
  let changed = 0, searched = 0, fails = 0;
  for (let i = 0; i < due.length; i += 10) {
    if (Date.now() - STARTED > RUN_MINUTES * 6e4) { console.log('original artwork: out of time, the rest is for the next run'); break; }
    let found;
    try { found = await albumsOf(due.slice(i, i + 10)); } catch (e) { // these ten keep their place in line
      console.warn('Original artwork:', e.message);
      if (isLimit(e) || ++fails >= 5) break;
      continue;
    }
    searched += found.length;
    for (const { s, albums, y } of found) {
      const best = pickOriginal(albums, y, s.a);
      crawl.oa[s.id] = TODAY;
      if (best && SHORT.test(best.collectionName) && TODAY - dayOf(best) < YEAR * 3) crawl.oaNew[s.id] = TODAY + RECRAWL_DAYS;
      if (!best || !best.artworkUrl100 || (lastResort(best, y) && !s.oa)) continue; // nothing better than what it has
      Object.assign(s, { art: bigArt(best.artworkUrl100), al: best.collectionId, an: best.collectionName, oa: 1 });
      changed++;
    }
  }
  const left = [...lib.byId.values()].filter((s) => !crawl.oa[s.id]).length;
  console.log(`original artwork: ${fresh.length} checked, ${searched} searched, ${changed} set, ${left} to go`);
}

/* Songs from older runs that have no release year yet get one from a cheap batch lookup. */
async function backfillYears(lib) {
  const need = [...lib.byId.values()].filter((s) => (!s.y || !s.gn) && !s.ny && /^\d+$/.test(s.id)).slice(0, 300);
  for (let i = 0; i < need.length; i += 100) {
    const chunk = need.slice(i, i + 100);
    const d = await itunes(`lookup?country=${COUNTRY}&id=${chunk.map((s) => s.id).join(',')}`);
    const by = new Map((d.results || []).map((r) => [String(r.trackId), r]));
    for (const s of chunk) {
      const r = by.get(s.id), y = r && yearOf(r);
      if (!r) { s.ny = 1; continue; }
      if (r.primaryGenreName) { s.gn = r.primaryGenreName; s.g = matchGenre(s.gn) || s.g; }
      if (!s.y && y) Object.assign(s, { y, dec: decOf(y), era: eraOf(y) });
      if (r.trackExplicitness === 'explicit') s.e = 1;
      if (!s.y) s.ny = 1;
    }
  }
}

/* ---------- 2. artist crawl by decade and genre ---------- */
// Each run takes the next BUDGET artists that are due, round-robin across the cells so every run is a mix.
const SEEDS = {
  '50s pop': 'Elvis Presley|Doris Day|Paul Anka|The Everly Brothers|Dean Martin',
  '50s rock': 'Chuck Berry|Buddy Holly|Little Richard|Jerry Lee Lewis|Bill Haley & His Comets|Fats Domino',
  '50s rnb': 'Ray Charles|Sam Cooke|The Platters|Etta James|Jackie Wilson',
  '50s jazz': 'Miles Davis|Ella Fitzgerald|Louis Armstrong|Dave Brubeck|Nat King Cole|Frank Sinatra',
  '50s lat': 'Tito Puente|Celia Cruz|Pérez Prado|Ritchie Valens',
  '50s ctry': 'Hank Williams|Johnny Cash|Patsy Cline|Patti Page',
  '60s pop': 'The Beatles|The Beach Boys|The Supremes|Dusty Springfield|The Monkees|Simon & Garfunkel',
  '60s rock': 'The Rolling Stones|The Who|Jimi Hendrix|The Doors|The Kinks|Creedence Clearwater Revival',
  '60s rnb': 'Aretha Franklin|Marvin Gaye|Otis Redding|The Temptations|Stevie Wonder|James Brown',
  '60s jazz': 'John Coltrane|Nina Simone|Stan Getz|Herbie Hancock|Wes Montgomery',
  '60s lat': 'Sérgio Mendes|Antônio Carlos Jobim|Santana|Eddie Palmieri',
  '60s afro': 'Miriam Makeba|Desmond Dekker|Toots & The Maytals|The Skatalites',
  '60s ctry': 'Bob Dylan|Loretta Lynn|Merle Haggard|Glen Campbell|The Byrds',
  '70s pop': 'ABBA|Elton John|Fleetwood Mac|Carpenters|Bee Gees|Olivia Newton-John',
  '70s rock': 'Led Zeppelin|Queen|Pink Floyd|Eagles|Aerosmith|David Bowie',
  '70s rnb': 'Earth, Wind & Fire|Al Green|Bill Withers|Barry White|The Isley Brothers|Chaka Khan',
  '70s elec': 'Donna Summer|Kraftwerk|Chic|Giorgio Moroder',
  '70s jazz': 'Parliament|Kool & The Gang|George Benson|Weather Report|Grover Washington, Jr.',
  '70s hip': 'The Sugarhill Gang|Kurtis Blow',
  '70s lat': 'Héctor Lavoe|Willie Colón|Rubén Blades|Fania All Stars',
  '70s afro': 'Bob Marley & The Wailers|Fela Kuti|Jimmy Cliff|Manu Dibango',
  '70s ctry': 'Dolly Parton|Willie Nelson|John Denver|Waylon Jennings|Kenny Rogers',
  '80s pop': 'Michael Jackson|Madonna|Prince|Whitney Houston|Cyndi Lauper|Wham!|Lionel Richie',
  '80s rock': 'Bon Jovi|Guns N\' Roses|U2|The Police|Journey|Def Leppard|Mötley Crüe',
  '80s rnb': 'Luther Vandross|Janet Jackson|Anita Baker|Sade|New Edition',
  '80s hip': 'Run-DMC|LL Cool J|Public Enemy|Beastie Boys|Salt-N-Pepa|Eric B. & Rakim|Ultramagnetic MCs',
  '80s elec': 'New Order|Depeche Mode|Pet Shop Boys|Eurythmics|a-ha',
  '80s lat': 'Gloria Estefan|Juan Gabriel|Julio Iglesias|Los Lobos',
  '80s afro': 'UB40|Yellowman|Peter Tosh|Steel Pulse',
  '80s ctry': 'Reba McEntire|George Strait|Alabama|Randy Travis',
  '90s pop': 'Mariah Carey|Backstreet Boys|Britney Spears|Spice Girls|Celine Dion|TLC',
  '90s rock': 'Nirvana|Pearl Jam|Red Hot Chili Peppers|Oasis|Green Day|Radiohead',
  '90s rnb': 'Boyz II Men|Lauryn Hill|Aaliyah|Mary J. Blige|Destiny\'s Child|Brandy',
  '90s hip': '2Pac|The Notorious B.I.G.|Dr. Dre|Snoop Dogg|OutKast|A Tribe Called Quest|' +
    // underground and turntablism
    'Dr. Octagon|Kool Keith|Gang Starr|Pete Rock & C.L. Smooth|The Pharcyde|Del the Funky Homosapien|Souls of Mischief|Hieroglyphics|' +
    'Company Flow|Freestyle Fellowship|Organized Konfusion|Black Star|DJ Shadow|Invisibl Skratch Piklz|Rob Swift',
  '90s elec': 'Daft Punk|The Prodigy|Fatboy Slim|Moby|Robin S.',
  '90s lat': 'Selena|Ricky Martin|Shakira|Marc Anthony|Enrique Iglesias',
  '90s afro': 'Shaggy|Shabba Ranks|Beenie Man|Chaka Demus & Pliers',
  '90s jazz': 'Diana Krall|Kenny G|Buena Vista Social Club',
  '90s ctry': 'Garth Brooks|Shania Twain|Faith Hill|Tim McGraw|The Chicks',
  '00s pop': 'Beyoncé|Kelly Clarkson|Justin Timberlake|Rihanna|Lady Gaga|Christina Aguilera',
  '00s rock': 'Coldplay|Linkin Park|The Killers|Foo Fighters|Kings of Leon|The White Stripes',
  '00s rnb': 'Alicia Keys|Ne-Yo|Usher|Ciara|John Legend|Amy Winehouse',
  '00s hip': 'Eminem|Kanye West|JAY-Z|50 Cent|Missy Elliott|Lil Wayne|' +
    'Kutmasta Kurt|Motion Man|The X-Ecutioners|MF DOOM|Madvillain|Madlib|Deltron 3030|Aesop Rock|Atmosphere|Jurassic 5|' +
    'Blackalicious|Cannibal Ox|El-P|J Dilla|Little Brother|Mos Def|Talib Kweli|Dilated Peoples|People Under the Stairs|Cut Chemist',
  '00s elec': 'David Guetta|Basement Jaxx|The Chemical Brothers|Justice',
  '00s lat': 'Daddy Yankee|Juanes|Don Omar|Wisin & Yandel|Aventura',
  '00s afro': 'Sean Paul|Damian Marley|Sizzla',
  '00s jazz': 'Norah Jones|Michael Bublé|Jamie Cullum',
  '00s ctry': 'Carrie Underwood|Kenny Chesney|Rascal Flatts|Brad Paisley',
  '10s pop': 'Taylor Swift|Adele|Bruno Mars|Ed Sheeran|Katy Perry|Ariana Grande',
  '10s rock': 'Imagine Dragons|Arctic Monkeys|Twenty One Pilots|Tame Impala|Florence + The Machine',
  '10s rnb': 'The Weeknd|Frank Ocean|SZA|H.E.R.|Miguel',
  '10s hip': 'Drake|Kendrick Lamar|J. Cole|Travis Scott|Nicki Minaj|Post Malone|' +
    'Run the Jewels|Danny Brown|Earl Sweatshirt|Freddie Gibbs|Joey Bada$$|Open Mike Eagle|billy woods|Armand Hammer',
  '10s elec': 'Avicii|Calvin Harris|Marshmello|Kygo|Disclosure|Zedd',
  '10s lat': 'J Balvin|Bad Bunny|Ozuna|Luis Fonsi|Maluma',
  '10s afro': 'Wizkid|Burna Boy|Davido|Mr Eazi',
  '10s jazz': 'Kamasi Washington|Gregory Porter|Esperanza Spalding',
  '10s ctry': 'Luke Combs|Chris Stapleton|Kacey Musgraves|Florida Georgia Line|Luke Bryan',
  '20s pop': 'Dua Lipa|Olivia Rodrigo|Harry Styles|Doja Cat|Billie Eilish|Sabrina Carpenter',
  '20s rock': 'Måneskin|Hozier|Paramore|Turnstile',
  '20s rnb': 'Summer Walker|Giveon|Victoria Monét|Brent Faiyaz|Jorja Smith',
  '20s hip': 'Lil Baby|Megan Thee Stallion|Jack Harlow|Ice Spice|Doechii|Westside Gunn|Conway the Machine|Boldy James|Navy Blue',
  '20s elec': 'Fred again..|Peggy Gou|FISHER|Charli xcx',
  '20s lat': 'KAROL G|Peso Pluma|Rauw Alejandro|Feid',
  '20s afro': 'Tems|Rema|Tyla|Asake',
  '20s jazz': 'Samara Joy|Laufey',
  '20s ctry': 'Morgan Wallen|Zach Bryan|Lainey Wilson|Jelly Roll',
};
function seedQueue() {
  const cells = Object.entries(SEEDS).map(([cell, list]) => {
    const [dec, g] = cell.split(' ');
    return list.split('|').map((artist) => ({ dec, g, artist, id: `${dec}|${g}|${artist}` }));
  });
  const out = [];
  for (let i = 0; cells.some((c) => i < c.length); i++) for (const c of cells) if (c[i]) out.push(c[i]);
  return out;
}

/* ---------- 2a. discovered artists ---------- */
// crawl.found[key] = { a: name, g: genre, s: { source: weight }, d: day last seen }. An artist's priority is the sum of
// its source weights. Lasting popularity counts most: each Billboard year-end list an artist made, the all-time
// listener lists and the decade tags. Today's charts still count, so hot new artists are not ignored.
const W = { ye: 4, lb: 5, lbm: 2, lfm: 4, tag: 3, hot: 6, cc: 2, sim: 1 };
const SEED_SCORE = 6;
const seedKeys = new Set(Object.values(SEEDS).flatMap((l) => l.split('|').map((a) => nk(a))));
const fscore = (f) => Object.values(f.s).reduce((a, b) => a + b, 0);
function discover(crawl, name, src, w, g) {
  const a = primaryArtist(name || '').trim(), k = nk(a);
  if (!k || k.length < 2 || seedKeys.has(k) || /various artists|soundtrack|cast of|karaoke/i.test(a)) return;
  const f = crawl.found[k] || (crawl.found[k] = { a, s: {} });
  f.s[src] = w; f.d = TODAY;
  if (g && !f.g) f.g = g;
}
function crawlQueue(crawl) {
  // a discovered artist that has since been added to SEEDS is only listed once, as a seed
  const found = Object.entries(crawl.found).filter(([k]) => !seedKeys.has(k)).map(([k, f]) => ({ artist: f.a, g: f.g, id: '@' + k, score: fscore(f) }))
    .sort((a, b) => b.score - a.score);
  return { seeds: seedQueue(), found };
}
const isDue = (crawl) => (s) => TODAY - (crawl.seeds[s.id] ?? -1e9) >= RECRAWL_DAYS;
// Three discovered artists for every hand-picked seed, best first; whichever list runs dry, the other fills the batch.
// only: which artists may be picked (with Last.fm, only the ones it doesn't know)
function pickDue(crawl, only = () => true) {
  const { seeds, found } = crawlQueue(crawl), due = (s) => isDue(crawl)(s) && only(s);
  const a = found.filter(due), b = seeds.filter(due).map((s) => ({ ...s, score: SEED_SCORE })), out = [];
  while (out.length < BUDGET && (a.length || b.length)) {
    for (let i = 0; i < 3 && a.length && out.length < BUDGET; i++) out.push(a.shift());
    if (b.length && out.length < BUDGET) out.push(b.shift());
  }
  return out;
}
function pruneFound(crawl) {
  const ks = Object.keys(crawl.found);
  if (ks.length <= MAX_FOUND) return;
  ks.sort((x, y) => fscore(crawl.found[x]) - fscore(crawl.found[y]) || crawl.found[x].d - crawl.found[y].d)
    .slice(0, ks.length - MAX_FOUND).forEach((k) => { delete crawl.found[k]; delete crawl.seeds['@' + k]; delete crawl.rk['@' + k]; });
}

// Other countries' Apple charts: a few countries per run, each refreshed every few days. One feed read and one US-store
// lookup per country. Songs not sold in the US store are skipped.
async function foreignCharts(lib, crawl) {
  const due = FOREIGN.filter((c) => TODAY - (crawl.cc[c] ?? -1e9) >= FOREIGN_REFRESH_DAYS)
    .sort((a, b) => (crawl.cc[a] ?? -1e9) - (crawl.cc[b] ?? -1e9)).slice(0, FOREIGN_PER_RUN);
  for (const c of due) {
    try {
      const feed = await J(`https://rss.marketingtools.apple.com/api/v2/${c}/music/most-played/100/songs.json`);
      const ids = (feed.feed?.results || []).map((x) => String(x.id));
      if (!ids.length) throw new Error('empty feed');
      const d = await itunes(`lookup?country=${COUNTRY}&id=${ids.join(',')}`);
      const before = lib.added;
      let n = 0;
      for (const r of (d.results || []).filter(usable)) {
        n++;
        discover(crawl, r.artistName, 'cc:' + c, W.cc, matchGenre(r.primaryGenreName));
        if (clean(r)) lib.put(toSong(r, { r: 1 }));
      }
      crawl.cc[c] = TODAY;
      console.log(`chart ${c}: ${n}/${ids.length} in the ${COUNTRY} store, +${lib.added - before} songs`);
    } catch (e) {
      console.warn(`chart ${c} failed:`, e.message);
      if (e.status === 403 || e.status === 429) break;
      crawl.cc[c] = TODAY - FOREIGN_REFRESH_DAYS + 1; // try again tomorrow
    }
  }
}

// Last.fm global top artists and tracks; top artists per genre, decade and style tag and per EXTRA_TAGS; and the
// artists similar to every known artist.
async function lastfmDiscover(crawl) {
  if (TODAY - (crawl.disc.lfm ?? -1e9) >= DISCOVER_REFRESH_DAYS) {
    try {
      const a = await lastfm('method=chart.gettopartists&limit=300');
      for (const x of a.artists?.artist || []) discover(crawl, x.name, 'lfm', W.lfm);
      const t = await lastfm('method=chart.gettoptracks&limit=300');
      for (const x of t.tracks?.track || []) discover(crawl, x.artist?.name, 'lfm', W.lfm);
      const tags = [
        ...Object.entries(TAGS).map(([g, tag]) => [tag, g, TAG_ARTISTS]),
        ...DECADE_TAGS.map((tag) => [tag, null, TAG_ARTISTS]),
        ...Object.values(STYLES).map(([, g, tag]) => [tag, g, STYLE_TAG_ARTISTS]),
        ...Object.entries(EXTRA_TAGS).map(([tag, g]) => [tag, g, EXTRA_TAG_ARTISTS]),
      ];
      let n = 0;
      for (const [tag, g, limit] of tags) {
        try {
          const d = await lastfm(`method=tag.gettopartists&tag=${encodeURIComponent(tag)}&limit=${limit}`);
          for (const x of d.topartists?.artist || []) { discover(crawl, x.name, 'tag:' + tag, W.tag, g); n++; }
        } catch (e) { if (!e.lfm) throw e; } // a tag Last.fm doesn't have: skip it
      }
      crawl.disc.lfm = TODAY;
      console.log(`Last.fm top artists: done, ${tags.length} tags, ${n} artists listed`);
    } catch (e) { console.warn('Last.fm top artists failed:', e.message); }
  }
  // Similar artists for every known artist, most-listened first, each asked again after SIMILAR_DAYS. This is how the
  // list reaches artists no chart or tag list has, one step at a time (Kool Keith → Dr. Octagon → Kutmasta Kurt).
  const { seeds, found } = crawlQueue(crawl), listened = (x) => crawl.rk[x.id]?.t || 0;
  const from = [...seeds.map((s) => ({ ...s, k: nk(s.artist), score: SEED_SCORE })), ...found.map((f) => ({ ...f, k: f.id.slice(1) }))]
    .filter((x) => TODAY - (crawl.sim[x.k] ?? -1e9) >= SIMILAR_DAYS)
    .sort((a, b) => listened(b) - listened(a) || b.score - a.score).slice(0, SIMILAR_PER_RUN);
  let n = 0;
  for (const x of from) {
    try {
      const d = await lastfm(`method=artist.getsimilar&autocorrect=1&limit=${SIMILAR_LIMIT}&artist=${encodeURIComponent(x.artist)}`);
      for (const s of d.similarartists?.artist || []) if (+s.match >= SIMILAR_MATCH) { discover(crawl, s.name, 'sim', W.sim, x.g); n++; }
    } catch (e) { if (!e.lfm || e.lfm === 29) { console.warn('Last.fm similar stopped:', e.message); break; } }
    crawl.sim[x.k] = TODAY;
  }
  if (from.length) console.log(`Last.fm similar: ${from.length} artists asked, ${n} similar found`);
}

// ListenBrainz sitewide top artists, all time and this month. Free, no key.
async function listenbrainzDiscover(crawl) {
  if (TODAY - (crawl.disc.lb ?? -1e9) < DISCOVER_REFRESH_DAYS) return;
  try {
    const lists = [['all_time', 0, 'lb'], ['month', 0, 'lbm']];
    for (let p = 1; p < LB_PAGES; p++) lists.push(['all_time', p * 1000, 'lb']);
    for (const [range, offset, src] of lists) {
      const count = src === 'lbm' ? 150 : 1000;
      const d = await J(`https://api.listenbrainz.org/1/stats/sitewide/artists?count=${count}&offset=${offset}&range=${range}`);
      for (const x of d.payload?.artists || []) discover(crawl, x.artist_name, src, W[src]);
    }
    crawl.disc.lb = TODAY;
    console.log('ListenBrainz top artists: done');
  } catch (e) { console.warn('ListenBrainz failed:', e.message); }
}

/* ---------- 2b. Billboard year-end Hot 100s, from Wikipedia ---------- */
const unwiki = (s = '') => s.replace(/<ref[^>]*\/>|<ref[^>]*>[\s\S]*?<\/ref>/g, '').replace(/\{\{[^{}]*\}\}/g, '')
  .replace(/\[\[(?:[^|\]]*\|)?([^\]]*)\]\]/g, '$1').replace(/<[^>]+>/g, '').replace(/'{2,}/g, '')
  .replace(/&amp;/g, '&').replace(/&nbsp;/g, ' ').replace(/\s+/g, ' ').trim();
export function parseYearEnd(text) {
  const out = [];
  for (const row of text.split(/\n\|-/)) {
    const flat = row.replace(/\[\[[^\]]*\]\]/g, (x) => x.replace(/\|/g, '¦')); // hide link pipes from the cell split
    const m = /(?:^|\|)[ \t]*"([^"\n]+)"[ \t]*(?:\|\||\n\|)[ \t]*([^\n]*)/m.exec(flat);
    if (!m) continue;
    const fix = (s) => unwiki(s.replace(/¦/g, '|'));
    const t = fix(m[1]), a = fix(m[2].split('||')[0].replace(/^\s*(?:rowspan|style|scope)[^|]*\|/, ''));
    if (t && a && !/=/.test(t)) out.push({ t, a });
  }
  return out;
}
const wiki = (q) => J('https://en.wikipedia.org/w/api.php?format=json&formatversion=2&' + q);
const yearEndPage = (y) => wiki('action=parse&prop=wikitext&page=' + encodeURIComponent(`Billboard Year-End Hot 100 singles of ${y}`))
  .then((d) => d.parse?.wikitext || '');
// One year at a time, decades mixed (1985, 1995, 2005... then 1986...). A year is done once every song on it has been
// found in the library or looked up; an unfinished year carries on next run.
async function yearEnd(lib, crawl) {
  const years = [];
  for (let y = YEAR_END_FIRST; y < THIS_YEAR; y++) years.push(y);
  years.sort((a, b) => ((a + 5) % 10) - ((b + 5) % 10) || b - a);
  let budget = YEAR_END_BUDGET, added = 0;
  for (const y of years) {
    if (budget <= 0) break;
    if (crawl.ye[y] && TODAY - crawl.ye[y] < 365) continue;
    let rows;
    try { rows = parseYearEnd(await yearEndPage(y)); } catch (e) { console.warn(`Billboard ${y} failed:`, e.message); break; }
    if (rows.length < 20) { crawl.ye[y] = TODAY; console.warn(`Billboard ${y}: no list found`); continue; }
    let finished = true;
    for (const [i, t] of rows.entries()) {
      discover(crawl, t.a, 'ye:' + y, W.ye);
      const k = keyOf(t.a, t.t);
      if (lib.has(k) || crawl.miss[k]) continue;
      if (budget-- <= 0) { finished = false; break; }
      try {
        const hit = await resolve(t);
        if (!hit) { crawl.miss[k] = TODAY; continue; }
        // A later year on the only version found is a reissue; the song was a hit in y.
        const year = hit.y && hit.y <= y ? hit.y : y;
        const before = lib.added;
        lib.put(toSong(hit.r, { r: Math.min(9, Math.floor(i / 10)), y: year }));
        added += lib.added - before;
      } catch (e) {
        if (e.status === 403 || e.status === 429) { finished = false; budget = 0; break; }
      }
    }
    if (finished) crawl.ye[y] = TODAY;
    console.log(`Billboard ${y}: ${rows.length} songs${finished ? '' : ' (continues next run)'}`);
  }
  console.log(`Billboard year-end: +${added} songs`);
}

async function crawlArtist(lib, seed) {
  const d = await itunes(`search?media=music&entity=song&attribute=artistTerm&country=${COUNTRY}&limit=50&term=${encodeURIComponent(seed.artist)}`);
  const mine = (d.results || []).filter((r) => usable(r) && byArtist(r.artistName, seed.artist));
  let rank = 0, added = 0;
  for (const group of groupByKey(mine).values()) {
    if (rank >= PER_ARTIST) break;
    if (!group.some(clean)) continue; // only live takes, remixes or karaoke: skip
    const { r, y } = pickVersion(group);
    let year = y;
    // A greatest-hits or remaster date two or more decades after the artist's era is a reissue, not the original.
    if (year && seed.dec && year >= decStart(seed.dec) + 20 && group.every((x) => COMPILATION.test(x.collectionName || ''))) year = 0;
    const before = lib.added;
    // vn: how many releases of this song the artist has (album, singles, hits sets, live, remasters)
    lib.put(toSong(r, { g: seed.g, r: rank, y: year, dec: year ? null : seed.dec, vn: group.length }));
    added += lib.added - before;
    rank++;
  }
  return added;
}

/* ---------- 2c. the popularity crawl: each artist's songs, most-listened first, with no fixed count ---------- */
// crawl.rk[artist id] = { d: day its Last.fm ranking was last read, t: listeners of its most-listened song (0: Last.fm doesn't know it) }
// crawl.q[song key] = [artist, title, listeners, genre, day queued, place in the artist's ranking]: songs above the floor
//   that the library doesn't have yet, from every artist
// crawl.cat[artist key] = the day Apple's list of the artist's songs was last read
// Each run reads the most-listened artists again (for their new songs), then artists never read, then the ones read
// longest ago, each at most once a day. Last.fm is quick, so every artist comes round every day or two.
async function rankArtists(lib, crawl) {
  const { seeds, found } = crawlQueue(crawl), rk = crawl.rk;
  const all = [...seeds.map((s) => ({ ...s, score: SEED_SCORE })), ...found];
  const top = all.filter((x) => rk[x.id]?.t).sort((a, b) => rk[b.id].t - rk[a.id].t).slice(0, RANK_EVERY_RUN);
  const topIds = new Set(top.map((x) => x.id));
  const never = all.filter((x) => !rk[x.id]).sort((a, b) => b.score - a.score);
  const stale = all.filter((x) => rk[x.id] && !topIds.has(x.id) && rk[x.id].d < TODAY)
    .sort((a, b) => rk[a.id].d - rk[b.id].d || rk[b.id].t - rk[a.id].t);
  let used = 0, checked = 0, queued = 0, filled = 0;
  for (const x of [...top, ...never, ...stale]) {
    if (used >= RANK_BUDGET) break;
    const tracks = [];
    try {
      for (let page = 1; ; page++) {
        used++;
        const d = await lastfm(`method=artist.gettoptracks&autocorrect=1&limit=${RANK_PAGE}&page=${page}&artist=${encodeURIComponent(x.artist)}`);
        const list = d.toptracks?.track || [];
        tracks.push(...list);
        const pages = +d.toptracks?.['@attr']?.totalPages || 1;
        // Last.fm orders them by plays: the next page is only worth reading while this one still had songs above the floor
        if (list.length < RANK_PAGE || page >= pages || !list.some((t) => +t.listeners >= LISTENER_FLOOR) || used >= RANK_BUDGET) break;
      }
    } catch (e) {
      if (!e.lfm || e.lfm === 29) { console.warn('Last.fm rankings stopped:', e.message); break; } // no connection, or too many requests
      if (e.lfm !== 6) continue; // a passing error: this artist waits for the next run. 6: Last.fm doesn't know the artist
    }
    let best = 0, rank = 0;
    const seen = new Set();
    for (const t of tracks) {
      const title = t.name || '', a = t.artist?.name || x.artist, k = keyOf(a, title);
      if (!nk(title) || JUNK_TRACK.test(title) || seen.has(k)) continue; // a live or remixed take: its studio song has its own line
      seen.add(k);
      const ls = +t.listeners || 0, pc = +t.playcount || 0, place = rank++;
      best = Math.max(best, ls);
      const s = lib.get(k);
      if (s) { // a song the library has: it gets a listener count now, if it had none (tagSongs keeps them fresh)
        if (!s.ls && ls) { s.ls = ls; if (pc) s.rp = Math.round((pc / ls) * 10) / 10; filled++; }
        continue;
      }
      const best3 = place < ARTIST_MIN_SONGS && ls >= ARTIST_MIN_LISTENERS; // one of a smaller artist's best few
      if ((ls < LISTENER_FLOOR && !best3) || crawl.miss[k]) continue;
      if (crawl.q[k]) crawl.q[k][2] = ls;
      else { crawl.q[k] = [a, title, ls, x.g || null, TODAY, place]; queued++; }
    }
    rk[x.id] = { d: TODAY, t: best };
    checked++;
  }
  console.log(`Last.fm rankings: ${checked} artists in ${used} requests, ${queued} songs queued, ${filled} library songs given listeners`);
  return checked;
}

// Adds queued songs to the library, most listeners first, whoever the artist. One Apple search returns up to 200 of an
// artist's songs, and every queued song of theirs found there is added at once. A song it misses, or one queued after
// that search, gets a search of its own; one Apple doesn't have is asked about again after RECRAWL_DAYS.
async function addQueued(lib, crawl) {
  for (const k of Object.keys(crawl.q)) if (lib.has(k) || crawl.miss[k]) delete crawl.q[k]; // found another way meanwhile
  const queue = Object.entries(crawl.q).sort((a, b) => b[1][2] - a[1][2]);
  const mine = new Map(); // artist key → that artist's queued songs
  for (const e of queue) {
    const ak = nk(primaryArtist(e[1][0]));
    if (!mine.has(ak)) mine.set(ak, []);
    mine.get(ak).push(e);
  }
  const put = ([, , ls, g, , place], { r, y }) => {
    const s = lib.put(toSong(r, { g: g || undefined, r: Math.min(9, place ?? 9), y: y || undefined }));
    if (!s.ls) s.ls = ls;
  };
  const before = lib.added;
  let budget = ADD_BUDGET, lists = 0, searches = 0;
  for (const [k, q] of queue) {
    if (budget <= 0) break;
    if (!crawl.q[k]) continue; // added with its artist's list
    const ak = nk(primaryArtist(q[0]));
    try {
      if ((crawl.cat[ak] ?? -1) < q[4]) {
        budget--; lists++;
        const d = await itunes(`search?media=music&entity=song&attribute=artistTerm&country=${COUNTRY}&limit=200&term=${encodeURIComponent(primaryArtist(q[0]))}`);
        crawl.cat[ak] = TODAY;
        const groups = groupByKey((d.results || []).filter(usable));
        for (const [qk, qq] of mine.get(ak)) {
          const group = crawl.q[qk] && groups.get(qk);
          if (group && group.some(clean)) { put(qq, pickVersion(group)); delete crawl.q[qk]; }
        }
        if (!crawl.q[k] || budget <= 0) continue;
      }
      budget--; searches++;
      const hit = await resolve({ a: q[0], t: q[1] });
      if (hit) put(q, hit); else crawl.miss[k] = TODAY;
      delete crawl.q[k];
    } catch (e) {
      console.warn(`  ${q[0]} - ${q[1]} failed:`, e.message);
      if (isLimit(e)) break;
    }
  }
  console.log(`queue: ${lists} artist lists and ${searches} song searches on Apple, +${lib.added - before} songs, ${Object.keys(crawl.q).length} still queued`);
  return lib.added - before;
}

/* ---------- 3. Last.fm: listeners, plays per listener, styles and moods ---------- */
async function artistStyles(name, crawl) {
  const k = nk(primaryArtist(name));
  const c = crawl.art[k];
  if (c && TODAY - c.d < RECRAWL_DAYS * 2) return c.st;
  if (crawl._artBudget-- <= 0) return null;
  let st = [];
  try {
    const d = await lastfm(`method=artist.gettoptags&autocorrect=1&artist=${encodeURIComponent(primaryArtist(name))}`);
    const tags = (d.toptags?.tag || []).filter((t) => +t.count >= 10).map((t) => t.name);
    st = mapTags(tags, 2, 0).st;
  } catch (e) { if (!e.lfm) throw e; }
  crawl.art[k] = { d: TODAY, st };
  return st;
}
async function tagSongs(lib, hot, crawl) {
  crawl._artBudget = ARTIST_TAG_BUDGET;
  const hotSet = new Set(hot);
  const due = [...lib.byId.values()].filter((s) => TODAY - (crawl.tg[lib.key(s)] ?? -1e9) >= RETAG_DAYS)
    .sort((a, b) => (hotSet.has(b.id) - hotSet.has(a.id)) || ((a.r ?? 9) - (b.r ?? 9)))
    .slice(0, TRACK_BUDGET);
  let n = 0;
  for (const s of due) {
    try {
      const d = await lastfm(`method=track.getinfo&autocorrect=1&artist=${encodeURIComponent(primaryArtist(s.a))}&track=${encodeURIComponent(baseTitle(s.t))}`);
      const tr = d.track || {};
      const ls = +tr.listeners || 0, pc = +tr.playcount || 0;
      if (ls) { s.ls = ls; s.rp = Math.round((pc / ls) * 10) / 10; }
      if (pc) {
        // pd: plays per day since the last check, so a song's current pull can be compared with its lifetime total
        const last = crawl.tg[lib.key(s)];
        if (s.pc && last != null && TODAY > last && pc >= s.pc) s.pd = Math.round((pc - s.pc) / (TODAY - last));
        s.pc = pc;
      }
      const { st, md } = mapTags((tr.toptags?.tag || []).map((t) => t.name));
      if (md.length) s.md = md; else delete s.md;
      s.st = st.length ? st : (await artistStyles(s.a, crawl)) || s.st || [];
      if (!s.st.length) delete s.st;
      // Apple's genre name was too general to place the song (Soundtrack, Singer/Songwriter...): let the style decide.
      if (s.st && !matchGenre(s.gn)) s.g = STYLES[s.st[0]][1];
      n++;
    } catch (e) {
      if (!e.lfm) { console.warn('Last.fm stopped:', e.message); break; }
    }
    crawl.tg[lib.key(s)] = TODAY;
  }
  delete crawl._artBudget;
  console.log(`Last.fm: tagged ${n} songs`);
}

// Last.fm genre and decade tag charts: finds well-loved songs the artist crawl missed, and feeds "hot in genre".
async function resolve(t) {
  const d = await itunes(`search?media=music&entity=song&country=${COUNTRY}&limit=10&term=${encodeURIComponent(primaryArtist(t.a) + ' ' + baseTitle(t.t))}`);
  const want = keyOf(t.a, t.t);
  const group = (d.results || []).filter((r) => usable(r) && keyOf(r.artistName, r.trackName) === want);
  return group.some(clean) ? pickVersion(group) : null;
}
async function crawlLastfmTags(lib, crawl) {
  const all = [...Object.entries(TAGS).map(([g, tag]) => ({ g, tag })), ...DECADE_TAGS.map((tag) => ({ tag }))];
  const due = all.filter((x) => TODAY - (crawl.lfm[x.tag]?.day || 0) >= LFM_REFRESH_DAYS)
    .sort((a, b) => (crawl.lfm[a.tag]?.day || 0) - (crawl.lfm[b.tag]?.day || 0)).slice(0, LFM_TAGS_PER_RUN);
  for (const { g, tag } of due) {
    const ids = [];
    try {
      const d = await lastfm(`method=tag.gettoptracks&tag=${encodeURIComponent(tag)}&limit=${LFM_TAG_TRACKS}`);
      const tracks = (d.tracks?.track || []).map((t) => ({ t: t.name, a: t.artist?.name || '' }));
      for (const [i, t] of tracks.entries()) {
        const k = keyOf(t.a, t.t);
        let s = lib.get(k);
        if (!s && !crawl.miss[k]) { // only ask iTunes about songs the library does not have yet
          const hit = await resolve(t).catch(() => null);
          if (hit) s = lib.put(toSong(hit.r, { g, r: Math.floor(i / 5), y: hit.y }));
          else crawl.miss[k] = TODAY;
        }
        if (s && !ids.includes(s.id)) ids.push(s.id);
      }
      crawl.lfm[tag] = { day: TODAY, ids: g ? ids.slice(0, PER_GENRE) : [] };
      console.log(`Last.fm tag ${tag}: ${ids.length} songs`);
    } catch (e) { console.warn('Last.fm failed for', tag, e.message); }
  }
}

/* ---------- 4. karaoke and tribute versions ---------- */
// Searching "title karaoke" brings back karaoke tracks, backing tracks and tribute covers. The number of different
// acts that made one of this song (not of another song with the same title) is a good sign people love to sing it.
const KARAOKE = /karaoke|in the style of|originally performed|made famous|backing track|tribute|cover/i;
async function countKaraoke(lib, crawl, budget) {
  const due = [...lib.byId.values()].filter((s) => s.kv == null && s.y && s.y <= THIS_YEAR - 5 && !crawl.kvd[lib.key(s)])
    .sort((a, b) => (b.ls || 0) - (a.ls || 0) || (a.r ?? 9) - (b.r ?? 9) || (b.vn || 0) - (a.vn || 0)).slice(0, budget);
  let n = 0;
  for (const s of due) {
    const artist = primaryArtist(s.a), title = baseTitle(s.t), me = nk(artist);
    try {
      const d = await itunes(`search?media=music&entity=song&country=${COUNTRY}&limit=50&term=${encodeURIComponent(title + ' karaoke')}`);
      const acts = new Set();
      for (const r of d.results || []) {
        const text = (r.trackName || '') + ' ' + (r.collectionName || '');
        if (byArtist(r.artistName, artist) || !nk(r.trackName).startsWith(nk(title)) || !KARAOKE.test(text)) continue;
        const style = /in the style of ([^\])]+)/i.exec(text) || /(?:originally performed|made famous) by ([^\])]+)/i.exec(text);
        if (style && !nk(style[1]).includes(me) && !me.includes(nk(style[1]))) continue; // a different song with this title
        acts.add(nk(r.artistName));
      }
      s.kv = acts.size; n++;
    } catch (e) {
      if (e.status === 403 || e.status === 429) break;
    }
    crawl.kvd[lib.key(s)] = TODAY;
  }
  console.log(`karaoke counts: ${n} songs`);
}

/* ---------- 5. perennial scores ---------- */
// Latin hits: the first Latin chip, the Latin songs with the most Last.fm listeners whatever their style. Last.fm leans
// global, so it is mostly global hits, with the biggest Mexican ones (Peso Pluma, Fuerza Regida) making it too.
// Worked out again each run, so a song that falls out loses it.
function latinHits(lib, songs) {
  for (const s of lib.byId.values()) if (s.st?.includes('latin-hits')) {
    s.st = s.st.filter((k) => k !== 'latin-hits');
    if (!s.st.length) delete s.st;
  }
  songs.filter((s) => s.g === 'lat' && s.ls > 0).sort((a, b) => b.ls - a.ls).slice(0, LATIN_HITS)
    .forEach((s) => { s.st = [...(s.st || []), 'latin-hits']; });
}
// Evergreen: five or more years old and still pulling people back. Being on today's chart counts most, then days
// on the chart and comebacks, then how often the song has been reissued.
function scoreEvergreens(songs, hotSet) {
  for (const s of songs) {
    delete s.ev;
    if (!s.y || THIS_YEAR - s.y < 5) continue;
    const now = hotSet.has(s.id);
    if (!now && (s.cd || 0) < 7 && (s.vn || 0) < 4) continue;
    s.ev = (now ? 100 : 0) + 3 * (s.cd || 0) + 20 * (s.ce || 0) + 4 * Math.min(s.vn || 0, 10);
  }
}

/* ---------- build ---------- */
const readJSON = async (name, fallback) => {
  try { return unpackSongs(JSON.parse(await readFile(new URL(name, DATA), 'utf8'))); } catch { return fallback; }
};

/* The song files list one song per line, in the overall order, so a git diff shows only the songs that were added,
   moved or changed. A song's place in the overall order (o) is kept out of its line, because most of those numbers
   shift whenever the hot chart moves: `order` holds them, one line, with order[i] the place of songs[i].
   Files from before this change carry o on each song instead, and have no `order`. js/api.js reads both the same way. */
const packSongs = (list) => ({ order: list.map((s) => s.o), songs: list.map(({ o, ...s }) => s) });
export function unpackSongs(d) {
  if (d && Array.isArray(d.order) && Array.isArray(d.songs)) { d.songs.forEach((s, i) => { s.o = d.order[i]; }); delete d.order; }
  return d;
}

/* JSON with one entry per line: each top-level field, each key of a top-level object, and each item of a top-level
   list of objects (the songs). Anything deeper stays on its entry's line. It parses to the same data as JSON.stringify. */
export function jsonLines(d) {
  const one = (v) => JSON.stringify(v) ?? 'null';
  const keep = (o) => Object.entries(o).filter(([, v]) => v !== undefined && typeof v !== 'function');
  const field = (v) => {
    if (Array.isArray(v) && v.some((x) => x && typeof x === 'object')) return '[\n' + v.map((x) => '  ' + one(x)).join(',\n') + '\n ]';
    if (v && typeof v === 'object' && !Array.isArray(v) && keep(v).length) return '{\n' + keep(v).map(([k, x]) => '  ' + JSON.stringify(k) + ':' + one(x)).join(',\n') + '\n }';
    return one(v);
  };
  return '{\n' + keep(d).map(([k, v]) => ' ' + JSON.stringify(k) + ':' + field(v)).join(',\n') + '\n}\n';
}

// The library is split by genre into library/<genre>.json and library/deep-<genre>.json (see split); charts.json holds only
// what the app shows first (see CORE_LIST). readJSON has put o, each song's place in the overall order, back on every song.
// Older data kept every song in charts.json, and had no deep files.
async function readLibrary(prev) {
  const parts = await Promise.all(GENRES.flatMap((g) => [`library/${g}.json`, `library/deep-${g}.json`]).map((f) => readJSON(f, null)));
  const songs = parts.flatMap((p) => p?.songs || []).sort((a, b) => (a.o ?? 1e9) - (b.o ?? 1e9));
  // A missing part falls back to whatever charts.json has, so a partial checkout never drops songs it can still see.
  return [...songs, ...(prev.songs || [])].map(({ o, ...s }) => s);
}

export async function build() {
  const prev = await readJSON('charts.json', {});
  const crawl = Object.assign({ seeds: {}, lfm: {}, miss: {}, hist: {}, tg: {}, art: {}, kvd: {}, found: {}, cc: {}, disc: {}, sim: {}, ye: {}, oa: {}, rk: {}, q: {}, cat: {} },
    await readJSON('crawl.json', {}));
  const lib = new Library(await readLibrary(prev));
  console.log(`library: ${lib.byId.size} songs from the last run`);

  let hot, hotFresh = true;
  try { hot = await hotChart(lib); console.log(`hot chart: ${hot.length} songs`); } catch (e) {
    console.warn('Hot chart failed, keeping the previous one:', e.message);
    hot = (prev.all || []).map((id) => lib.id(id)).filter(Boolean);
    hotFresh = false;
  }
  await backfillYears(lib).catch((e) => console.warn('Year backfill failed:', e.message));

  // Find artists the hand-picked seeds miss, then crawl the best of them alongside the seeds.
  for (const id of hot) { const s = lib.byId.get(id); if (s) discover(crawl, s.a, 'hot', W.hot, s.g); }
  await yearEnd(lib, crawl); // perennial hits first, while the iTunes budget is fresh
  if (LASTFM_KEY) await lastfmDiscover(crawl);
  await listenbrainzDiscover(crawl);
  await foreignCharts(lib, crawl);
  pruneFound(crawl);

  // With Last.fm: rank every artist's songs and add the queue, most listeners first. Artists Last.fm doesn't know, and
  // every artist when there is no key, get Apple's top songs instead, searched again after RECRAWL_DAYS.
  let ranked = 0, fromQueue = 0;
  if (LASTFM_KEY) {
    ranked = await rankArtists(lib, crawl);
    fromQueue = await addQueued(lib, crawl);
  }
  const due = LASTFM_KEY ? pickDue(crawl, (s) => crawl.rk[s.id]?.t === 0) : pickDue(crawl);
  let crawled = 0;
  for (const seed of due) {
    try {
      const n = await crawlArtist(lib, seed);
      crawl.seeds[seed.id] = TODAY; crawled++;
      console.log(`  ${seed.dec ? seed.dec + ' ' + seed.g : 'found (' + seed.score + ')'} ${seed.artist}: +${n}`);
    } catch (e) {
      console.warn(`  ${seed.artist} failed:`, e.message);
      if (e.status === 403 || e.status === 429) { console.warn('iTunes rate limit hit, stopping the crawl for this run'); break; }
    }
  }
  if (LASTFM_KEY) {
    await crawlLastfmTags(lib, crawl);
    await tagSongs(lib, hot, crawl);
  } else console.warn('LASTFM_KEY not set: no styles, moods, listeners or Last.fm tag charts this run.');
  await countKaraoke(lib, crawl, KV_BUDGET);
  if (crawl.oaRule !== ART_RULE) {
    crawl.oa = Object.fromEntries([...lib.byId.values()].filter((s) => s.oa).map((s) => [s.id, 0])); // the others' albums are checked first
    crawl.oaNew = {};
    crawl.oaRule = ART_RULE;
  }
  await originalArt(lib, crawl).catch((e) => console.warn('Original artwork stopped:', e.message));

  for (const [k, day] of Object.entries(crawl.miss)) if (TODAY - day >= RECRAWL_DAYS) delete crawl.miss[k];
  for (const [k, day] of Object.entries(crawl.kvd)) if (TODAY - day >= RECRAWL_DAYS * 2) delete crawl.kvd[k];

  hot = [...new Set(hot.map((id) => lib.id(id)).filter(Boolean))];
  if (hotFresh) logChart(lib, hot, crawl);
  const hotSet = new Set(hot);
  // Song order: hot chart first, then by Last.fm listeners. Songs with no count yet keep their place from the last run,
  // behind the ones that have one (the sort is stable, and the library was read in the last run's order).
  const rest = [...lib.byId.values()].filter((s) => !hotSet.has(s.id)).sort((a, b) => (b.ls || 0) - (a.ls || 0));
  const songs = [...hot.map((id) => lib.byId.get(id)), ...rest].slice(0, MAX_SONGS);
  scoreEvergreens(songs, hotSet);
  latinHits(lib, songs);

  const byGenre = {};
  for (const g of GENRES) {
    const lfm = (crawl.lfm[TAGS[g]]?.ids || []).map((id) => lib.id(id)).filter(Boolean);
    let ids = lfm.length >= 5 ? lfm : hot.filter((id) => lib.byId.get(id).g === g);
    ids = ids.slice(0, PER_GENRE);
    for (const s of songs) { // top up thin genres with recent library songs
      if (ids.length >= PER_GENRE) break;
      if (s.g === g && s.y >= THIS_YEAR - 2 && !ids.includes(s.id)) ids.push(s.id);
    }
    byGenre[g] = ids;
  }
  const decades = DECS.filter((d) => songs.some((s) => s.dec === d));

  console.log(`crawled ${crawled} artists, ${lib.added} new songs`);
  // For the admin page: how far through the artist list the crawl is, and whether Last.fm ran.
  const { seeds: sq, found: fq } = crawlQueue(crawl), done = (s) => !isDue(crawl)(s);
  const src = {};
  for (const f of Object.values(crawl.found)) for (const k of Object.keys(f.s)) { const g = k.split(':')[0]; src[g] = (src[g] || 0) + 1; }
  const status = {
    artists: sq.length + fq.length,
    artistsDone: sq.filter(done).length + fq.filter(done).length,
    seeds: sq.length, found: fq.length, foundDone: fq.filter(done).length, sources: src,
    countries: Object.keys(crawl.cc).length, years: Object.keys(crawl.ye).length,
    crawled, added: lib.added, lastfm: !!LASTFM_KEY, hotFresh,
    // the popularity crawl: artists ranked this run, ranked in the last two days and ever, songs waiting and added
    rank: {
      run: ranked, fresh: Object.values(crawl.rk).filter((r) => r.d >= TODAY - 1).length, ever: Object.keys(crawl.rk).length,
      queue: Object.keys(crawl.q).length, added: fromQueue, floor: LISTENER_FLOOR,
    },
  };
  return {
    data: { updated: new Date().toISOString(), country: COUNTRY, eraCutoff: ERA_CUTOFF, status, decades, vocab: appVocab(), songs, all: hot, byGenre },
    crawl,
  };
}

// The top of each Charts list, so every list opens before the library arrives. Same rules as LISTS in js/app.js.
const CORE_LIST = 100;
const RANKS = {
  alltime: [(s) => s.ls > 0, (s) => s.ls],
  ever: [(s) => s.ev > 0, (s) => s.ev],
  repeat: [(s) => s.ls >= 50000 && s.rp > 0, (s) => s.rp],
  sing: [(s) => s.kv >= 3, (s) => s.kv],
};
// charts.json: the hot chart, hot by genre and the top of each list, plus counts for the admin page.
// library/<genre>.json: that genre's core, which the app loads after its first screen: songs among the first CORE_SONGS
//   in the overall order, or among the first CORE_CELL of their genre and decade, so every Charts filter opens full.
// library/deep-<genre>.json: the rest of that genre, which the app loads when a view needs all of it (search, a tag, an
//   artist, a filtered chart). Every song is in exactly one of the two.
const CORE_SONGS = 30000;
const CORE_CELL = 300;
export function split(data) {
  const songs = data.songs.map((s, o) => ({ ...s, o }));
  const top = {};
  for (const [k, [has, by]] of Object.entries(RANKS)) top[k] = songs.filter(has).sort((a, b) => by(b) - by(a)).slice(0, CORE_LIST).map((s) => s.id);
  const want = new Set([...data.all, ...Object.values(data.byGenre).flat(), ...Object.values(top).flat()]);
  const count = (f) => songs.filter(f).length, tally = (f) => songs.reduce((m, s) => (m[f(s)] = (m[f(s)] || 0) + 1, m), {});
  const stats = {
    songs: songs.length, explicit: count((s) => s.e), byGenre: tally((s) => s.g), byDecade: tally((s) => s.dec),
    tagged: { style: count((s) => s.st), mood: count((s) => s.md), ls: count((s) => s.ls), ev: count((s) => s.ev) },
  };
  const parts = {}, deep = {}, cell = {};
  for (const g of GENRES) { parts[g] = []; deep[g] = []; }
  songs.forEach((s, i) => {
    const c = s.g + '|' + (s.dec || '');
    cell[c] = (cell[c] || 0) + 1;
    const g = parts[s.g] ? s.g : 'pop'; // a genre outside the list still gets saved
    (i < CORE_SONGS || cell[c] <= CORE_CELL || want.has(s.id) ? parts : deep)[g].push(s);
  });
  const counts = (o) => Object.fromEntries(GENRES.map((g) => [g, o[g].length]));
  const files = (o) => Object.fromEntries(GENRES.map((g) => [g, { updated: data.updated, g, ...packSongs(o[g]) }]));
  const { songs: _, ...rest } = data; // songs go last, so the short fields sit at the top of the file
  return {
    core: { ...rest, v: 3, stats, top, parts: counts(parts), deep: counts(deep), ...packSongs(songs.filter((s) => want.has(s.id))) },
    parts: files(parts),
    deep: files(deep),
  };
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const { data, crawl } = await build();
  if (data.songs.length < 10) throw new Error('Too few songs, keeping the previous charts.json');
  const { core, parts, deep } = split(data);
  await mkdir(new URL('library/', DATA), { recursive: true });
  for (const [g, p] of Object.entries(parts)) await writeFile(new URL(`library/${g}.json`, DATA), jsonLines(p));
  for (const [g, p] of Object.entries(deep)) await writeFile(new URL(`library/deep-${g}.json`, DATA), jsonLines(p));
  await writeFile(new URL('charts.json', DATA), jsonLines(core));
  await writeFile(new URL('crawl.json', DATA), jsonLines(crawl));
  console.log(`split: charts.json ${core.songs.length} songs, library ` + GENRES.map((g) => `${g} ${parts[g].songs.length}+${deep[g].songs.length}`).join(', ') + ' (core+deep)');
  const S = data.songs, c = (f) => S.filter(f).length;
  console.log(`charts.json: ${S.length} songs, ${data.all.length} in the hot chart, ${c((s) => s.e)} explicit`);
  console.log('by decade: ' + data.decades.map((d) => `${d} ${c((s) => s.dec === d)}`).join(', '));
  console.log(`tagged: ${c((s) => s.st)} with a style, ${c((s) => s.md)} with a mood, ${c((s) => s.ls)} with listeners, ` +
    `${c((s) => s.kv)} with karaoke versions, ${c((s) => s.ev)} evergreens`);
}
