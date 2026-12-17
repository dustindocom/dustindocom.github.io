/* DUSTIN DO: HOMEPAGE ASCII BACKGROUND
   Redraws a photo as moving type behind the homepage hero. Loaded by index.html only.

   TO CHANGE THE LOOK: open the homepage with ?tune on the end of the address (index.html?tune). A panel of sliders
   appears. When you like what you see, copy the settings from the panel and put the changed values in SETTINGS below.

   The photo itself is the long line of text at the very bottom of this file: a tiny 360 x 252 map (how dark each
   spot is, what it is, and how much the wind moves it). Keeping it in here lets the page work offline. */
(function () {
  'use strict';

  var SETTINGS = {
    /* overall */
    opacity: 0.88,        // 0 = invisible, 1 = solid
    size: 6,              // character width in px on a 1440 px wide window (scales with the window)
    leading: 1.55,        // row height, as a multiple of the character width
    weight: 0.7,          // extra thickness added to each character, in px
    /* characters */
    charset: 'mixed',     // mixed, letters, symbols, dots, binary, blocks, or words
    words: 'DUSTIN DO ',  // the phrase repeated across the picture when charset is words
    depth: 1,             // 0 = every character is the same strength, 1 = light areas also print lighter
    /* character randomizer: characters keep changing while the picture stays the same */
    shuffle: 0.25,        // how many are changing: 0 = none, 1 = all of them
    shuffleSpeed: 2.5,    // changes per second
    shuffleRange: 0.15,   // 0 = only swaps for characters just as dark, 1 = anything goes
    shuffleStyle: 'ripple', // how the changes spread: scatter, ripple, sweep, patches, cascade
    shuffleWhere: 'everywhere', // everywhere, portrait, or background
    /* tone */
    density: 0.82,        // how much ink overall
    contrast: 1.75,
    portrait: 1.15,       // ink in each part of the picture, 0 and up
    leaves: 1.35,
    skyFill: 0,           // an even layer of light type across the sky, heavier toward the top
    /* the sky: two layers, each one of  none, clouds, birds, wind, contours, rain, stars, typewriter */
    scene: 'clouds',
    scene2: 'birds',
    sceneInk: 0.9,        // how strongly the sky layers print
    sceneSize: 1,
    loop: 60,             // seconds until the sky repeats; every layer loops without a seam
    phrase: "Don't think!", // what the typewriter layer types
    /* birds (when one of the sky layers is birds) */
    birdWait: 4,          // seconds after the page opens before the first group flies in, -5 to 20; below 0 it is already that many seconds into its flight
    birdEvery: 5,         // seconds between one group arriving and the next (at least one group per sky loop)
    birdEveryVary: 0.81,  // 0 = like clockwork, 1 = bunched up and spread out at random
    birdGroup: 7,         // birds in a group
    birdGroupVary: 0.7,   // how much that number differs between groups: 0 = all the same, 1 = from a lone bird up to double, 10 = up to eleven times
    birdShapeVary: 1,     // formations: 0 = every group flies in a V, 1 = wide, narrow, one-sided, single file, crescents, clusters
    birdScatter: 0.5,     // how far some groups break formation: 0 = every group holds its shape, 1 = some groups are a loose, random scatter
    birdSpacing: 2.85,    // room between birds in a group
    birdDistance: 2.85,   // how far away they are: 0.3 = close, 6 = far off (smaller, paler, slower across the sky)
    birdDistanceVary: 0.94, // how much distance differs between groups: 0 = all the same, 1 = from four times closer to four times farther
    birdSize: 1,
    birdSizeVary: 0.5,    // how much smaller the far birds are
    birdHeading: 180,     // direction of flight in degrees: 0 = right, 90 = up, 180 = left, 270 = down
    birdSpeed: 1.5,       // flying speed
    birdFlap: 0.55,       // wingbeat speed
    birdCamera: -30,      // where we watch from: -90 = straight below, 0 = level with them, 90 = straight above
    birdLens: 0.15,       // perspective: how much bigger the parts nearest to us look
    birdX: 1,             // turn every bird, in degrees: X rolls (beak to tail), Y pitches (wing to wing), Z spins (top to bottom)
    birdY: 7,
    birdZ: 5,
    birdLight: '#b98248', // where the sun catches them
    birdShade: '#2f3d4c', // undersides and wingtips; the in-between color is mixed from these two
    /* color */
    color: 1,             // 0 = everything in the ink color, 1 = full color
    ink: '#30221a',
    leafA: '#8fa58f',
    leafB: '#d3a84f',
    leafC: '#5f7560',
    sky: '#7d97b3',
    /* portrait movement */
    look: 0.6,            // how far the head turns and tilts; 0 = holds still
    lookEvery: 5,         // seconds between glances, roughly
    lookMouse: 0.5,       // how much the pointer draws the eye: 0 = ignores it, 1 = follows it
    breathe: 1.72,        // rise and fall of the shoulders
    /* motion */
    wind: 9,              // how far leaves sway
    windSpeed: 1,
    shimmer: 0.3,         // light moving through the leaves
    glint: 0.12,          // light sweeping over the glasses
    falling: 2,           // how many loose leaves are in the air
    mouse: 0,             // how hard the pointer pushes characters aside
    fps: 12,
    /* framing */
    zoom: 1,
    phoneZoom: 0.9,       // size of the portrait on a phone held upright; smaller leaves more open space on its left
    phoneShiftX: 15,      // on a phone held upright, how far right the portrait sits, in % of the window; more leaves more room in front of the face
    shiftX: 0,            // % of the window; minus is left
    shiftY: 0,            // % of the window; minus is up
    clearText: 0.85,      // how much the picture fades out behind the headline
    vignette: 0.2,        // the picture thins out toward the edges: 0 = not at all, 1 = only a small pool is left
    vignetteSoft: 0.5,    // 0 = crisp edge, 1 = very gradual
    vignetteFocus: 1      // what it closes in on: 0 = middle of the window, 1 = the portrait
  };

  var CHARSETS = {
    mixed: '.,:;-~=+*icoaeszxvnuTLJIDUSNOdkbpqmwAHRBMW#%&@80',
    letters: 'iltcrsjvxzaeonudkbpqgmwITLJCYVFDUSNOZXPAKEHRBGQMW',
    symbols: '.,:;-~=+*^!/|\\()<>?$#%&@',
    dots: '.\u00b7:\u2022oO0@',
    binary: '01'
  };

  var MW = 360, MH = 252, PW = 1427, PH = 1000;        // size of the map, and of the photo it came from
  var PERSON = 4, LENS = 5, BIRD = 6;                            // kinds: 0 sky, 1-3 leaves, 4 person, 5 glasses lens
  var LEVELS = 32, ALPHAS = 16, TAU = Math.PI * 2;

  var hero = document.querySelector('.hero');
  var text = hero && hero.querySelector('.hero__text');
  var nav = document.querySelector('.site-header');
  if (!hero || !window.HTMLCanvasElement) return;

  var canvas = document.createElement('canvas');
  canvas.className = 'hero__ascii';
  canvas.setAttribute('aria-hidden', 'true');
  hero.insertBefore(canvas, hero.firstChild);
  var ctx = canvas.getContext('2d');

  var S = {}, k;
  for (k in SETTINGS) S[k] = SETTINGS[k];

  var behind;                                          // for each spot on the portrait, the bit of sky or tree to show when the head moves off it
  var tone, kind, sway;                                // the photo map
  var W = 0, H = 0, dpr = 1, cols = 0, rows = 0, cw = 8, ch = 14;       // cw, ch: cell size in device pixels
  var scale = 1, ox = 0, oy = 0;                       // photo px to window px
  var atlas, glyphs = [], ramp = [];                   // pre-drawn characters, and which ones suit each darkness
  var calm, glow, frameNo = 0;                          // per cell: remembered cloud and leaf-light values, refreshed a third at a time
  var shown, level, keep, seed;                        // per cell: what is drawn, its darkness, the fade mask, a fixed random number
  var loose = [];                                      // falling leaves
  var still = window.matchMedia('(prefers-reduced-motion: reduce)');
  var tired = false, load = 0, strain = 0, ease = 1;                  // ms of work per frame, frames that ran long, and how much bigger characters print to compensate
  var tuning = /[?&]tune\b/.test(location.search);
  var scrolled = -999;                                 // when the page last scrolled
  var clock = 0, born = 0, last = 0, frame = 0, fade = 1;
  var mouse = { x: 0, y: 0, tx: 0, ty: 0, power: 0, at: -99 };
  var pose = { yaw: 0, nod: 0, vy: 0, vn: 0, toYaw: 0, toNod: 0, next: 3, lift: 0 };

  function clamp(v, lo, hi) { return v < lo ? lo : v > hi ? hi : v; }
  function smooth(a, b, v) { v = clamp((v - a) / (b - a), 0, 1); return v * v * (3 - 2 * v); }
  function hash(x, y) {
    var n = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    n = Math.imul(n ^ (n >>> 13), 1274126177);
    return ((n ^ (n >>> 16)) >>> 0) / 4294967296;
  }
  function noise(x, y) {
    var ix = Math.floor(x), iy = Math.floor(y), fx = x - ix, fy = y - iy;
    fx = fx * fx * (3 - 2 * fx); fy = fy * fy * (3 - 2 * fy);
    var a = hash(ix, iy), b = hash(ix + 1, iy), c = hash(ix, iy + 1), d = hash(ix + 1, iy + 1);
    return a + (b - a) * fx + (c - a) * fy + (a - b - c + d) * fx * fy;
  }
  function rgb(hex) { if (hex[0] !== '#') return hex.match(/\d+/g).map(Number); var n = parseInt(hex.slice(1), 16); return [n >> 16, n >> 8 & 255, n & 255]; }
  function mix(a, b, t) {
    a = rgb(a); b = rgb(b);
    return 'rgb(' + a.map(function (v, i) { return Math.round(v + (b[i] - v) * t); }).join(',') + ')';
  }

  /* ---- 1. characters: draw each one once per color, and measure how dark it prints ---- */
  function buildAtlas() {
    var words = S.charset === 'words', blocks = S.charset === 'blocks', i, g;
    glyphs = blocks ? [1, 2, 3, 4, 5, 6, 7, 8] : Array.from(words ? (S.words || ' ') : CHARSETS[S.charset] || CHARSETS.mixed);
    var colors = [S.sky, S.leafA, S.leafB, S.leafC, S.ink, S.sky, S.birdLight, mix(S.birdLight, S.birdShade, 0.55), S.birdShade].map(function (c) { return mix(S.ink, c, S.color); });
    atlas = document.createElement('canvas');
    atlas.width = cw * glyphs.length; atlas.height = ch * colors.length;
    var a = atlas.getContext('2d', { willReadFrequently: true });
    a.font = (cw / 0.6).toFixed(2) + 'px "Courier Prime", "Courier New", monospace';
    a.textAlign = 'center'; a.textBaseline = 'alphabetic'; a.lineJoin = 'round';
    a.lineWidth = Math.max(0.01, S.weight * dpr);
    colors.forEach(function (color, row) {
      a.fillStyle = a.strokeStyle = color;
      for (i = 0; i < glyphs.length; i++) {
        g = glyphs[i];
        a.save();
        a.beginPath(); a.rect(i * cw, row * ch, cw, ch); a.clip();
        if (blocks) {
          var f = Math.sqrt(g / 8), bw = cw * f, bh = ch * f;
          a.fillRect(i * cw + (cw - bw) / 2, row * ch + (ch - bh) / 2, bw, bh);
        } else {
          var bx = (i + 0.5) * cw, by = row * ch + ch / 2 + cw * 0.5;
          a.fillText(g, bx, by);
          if (S.weight > 0) a.strokeText(g, bx, by);
        }
        a.restore();
      }
    });
    ramp = [];
    if (words) return;
    var data = a.getImageData(0, PERSON * ch, atlas.width, ch).data, ink = glyphs.map(function () { return 0; }), top = 0;
    for (var p = 0; p < data.length; p += 4) ink[Math.floor((p / 4 % atlas.width) / cw)] += data[p + 3];
    ink.forEach(function (v) { top = Math.max(top, v); });
    for (var l = 0; l < LEVELS; l++) {                 // for each darkness, the few characters that print closest to it
      var want = l / (LEVELS - 1);
      ramp[l] = glyphs.map(function (_, n) { return { n: n, d: Math.abs(ink[n] / top - want) }; })
        .sort(function (x, y) { return x.d - y.d; })
        .filter(function (o, n, all) { return n < 4 && o.d < all[0].d + 0.035; })
        .map(function (o) { return o.n; });
      if (S.charset === 'binary') ramp[l] = [0, 1];
    }
  }

  /* ---- 2. layout: fit the photo to the window ---- */
  function layout() {
    W = hero.clientWidth; H = hero.clientHeight;
    if (!W || !H || !tone) return;
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    cw = Math.max(3, Math.round(S.size * ease * clamp(W / 1440, 0.66, 1.3) * dpr));
    ch = Math.max(4, Math.round(cw * S.leading));
    canvas.width = Math.ceil(W * dpr); canvas.height = Math.ceil(H * dpr);
    cols = Math.ceil(canvas.width / cw); rows = Math.ceil(canvas.height / ch);

    // Wide windows show the whole photo; tall ones (phones) close in on the portrait. The head always clears the nav.
    scale = Math.min(Math.max(W / PW, Math.min(W / 620, H / PH)), H * 1.35 / PH);
    var phone = W < 700 && H > W;
    if (phone) scale *= S.phoneZoom;
    oy = Math.min(0, Math.max(H - PH * scale, 100 - 258 * scale));
    // Short windows (a phone on its side): if the tabs or the headline would cover the chin, move the head up, then shrink it, until it fits.
    var box = text && text.offsetParent, roof = nav ? nav.offsetHeight + 4 : 80, chin = 770;
    if (box) {
      var floor = H - (box.clientHeight - text.offsetTop - text.offsetHeight) + 26;                            // top of the tabs
      if (W - (PW - 880) * scale < text.offsetLeft + text.offsetWidth) floor = Math.min(floor, text.offsetTop - 12);   // the headline sits under the face
      if (oy + chin * scale > floor) {
        scale = Math.min(scale, Math.max(0.2, (floor - roof) / (chin - 258)));
        oy = Math.min(0, floor - chin * scale);
      }
    }
    scale *= S.zoom;
    ox = W - PW * scale + ((phone ? S.phoneShiftX : 0) + S.shiftX) / 100 * W;
    oy += S.shiftY / 100 * H;

    var n = cols * rows, bottom = oy + PH * scale, short = bottom < H - 4;
    calm = new Float32Array(n).fill(-1); glow = new Float32Array(n).fill(-1);
    shown = new Int32Array(n).fill(-1); level = new Float32Array(n); keep = new Float32Array(n); seed = new Float32Array(n);
    var vx = W / 2 + (clamp(ox + 1090 * scale, 0, W) - W / 2) * S.vignetteFocus, vy = H / 2 + (clamp(oy + 520 * scale, 0, H) - H / 2) * S.vignetteFocus;
    var vOut = 1.45 - 1.1 * S.vignette, vIn = vOut * (1 - Math.max(0.02, S.vignetteSoft));
    var t = text && text.getBoundingClientRect(), o = hero.getBoundingClientRect();
    for (var r = 0; r < rows; r++) for (var c = 0; c < cols; c++) {
      var i = r * cols + c, x = (c + 0.5) * cw / dpr, y = (r + 0.5) * ch / dpr, v = 1;
      if (short) v *= 1 - smooth(bottom - 190 * scale, bottom - 10, y);
      if (S.vignette > 0) {
        var ex = (x - vx) / Math.max(x < vx ? vx : W - vx, W * 0.2), ey = (y - vy) / Math.max(y < vy ? vy : H - vy, H * 0.2);
        v *= 1 - smooth(vIn, vOut, Math.sqrt(ex * ex + ey * ey));
      }
      if (t) {
        var dx = Math.max(t.left - o.left - x, 0, x - (t.right - o.left)), dy = Math.max(t.top - o.top - y, 0, y - (t.bottom - o.top));
        v *= 1 - S.clearText * (1 - smooth(8, 130, Math.sqrt(dx * dx + dy * dy)));
      }
      keep[i] = v; seed[i] = hash(c + 11, r + 7);
    }
    buildAtlas(); setType();
    ctx.clearRect(0, 0, canvas.width, canvas.height);
  }

  /* ---- 3. the sky. Each scene answers "how dark is this spot?" for a place (photo px) and p, the point in the loop (0 to 1).
     Everything moves a whole number of times per loop, so the end always meets the beginning. ---- */
  function times(perSecond) { return Math.max(1, Math.round(S.loop * perSecond)); }
  function ring(x, y, n) {                             // noise that repeats every n steps sideways
    var ix = Math.floor(x), iy = Math.floor(y), fx = x - ix, fy = y - iy, x0 = ((ix % n) + n) % n, x1 = (x0 + 1) % n;
    fx = fx * fx * (3 - 2 * fx); fy = fy * fy * (3 - 2 * fy);
    var a = hash(x0, iy), b = hash(x1, iy), c = hash(x0, iy + 1), d = hash(x1, iy + 1);
    return a + (b - a) * fx + (c - a) * fy + (a - b - c + d) * fx * fy;
  }
  function puff(x, y, p) {
    return ring(x / 170 + p * 12, y / 88, 12) * 0.56 + ring(x / 74 + p * 27 + 5, y / 42 + 9, 27) * 0.28 + ring(x / 31 + p * 96, y / 21 + 4, 48) * 0.16;
  }
  function frac(v) { return v - Math.floor(v); }
  var typed = null, cellX = 6, cellY = 10;
  var SCENES = {
    clouds: function (x, y, p) {
      var d = puff(x, y, p), body = d - 0.5 - 0.05 * smooth(420, 800, y);
      if (body <= 0) return 0;
      var under = puff(x, y - 26, p) - d;              // cloud overhead means this spot is in shade
      return smooth(0, 0.05, body) * (0.16 + clamp(under * 1.9 + body * 1.1, -0.06, 0.6));
    },
    contours: function (x, y, p) {
      var a = p * TAU, h = noise(x / 230 + Math.cos(a) * 0.7, y / 170 + Math.sin(a) * 0.7) * 0.75 + noise(x / 95 - Math.sin(a) * 0.5 + 40, y / 80 + Math.cos(a) * 0.5) * 0.25;
      var f = frac(h * 9 - p * times(0.12)), line = 1 - Math.abs(f - 0.5) / 0.15;
      return line > 0 ? 0.12 + line * 0.4 : 0;
    },
    wind: function (x, y, p) {
      var bent = y + 26 * Math.sin(x / 210 + p * TAU * 2) + 11 * Math.sin(x / 83 - p * TAU * 3);
      var lane = Math.floor(bent / 15), h = hash(lane, 5);
      if (h < 0.35) return 0;
      var f = frac(x / 1100 + hash(lane, 9) + p * times(0.07 + h * 0.12)), len = 0.12 + hash(lane, 2) * 0.3;
      return f < len ? 0.5 * Math.sin(f / len * Math.PI) : 0;
    },
    rain: function (x, y, p) {
      var lane = Math.floor((x + y * 0.22) / 11), h = hash(lane, 21);
      if (h < 0.45) return 0;
      var f = frac(hash(lane, 3) + p * times(0.35 + h * 0.4) - y / 900);
      return f < 0.1 ? 0.55 * (1 - f / 0.1) : 0;
    },
    stars: function (x, y, p) {
      var gx = Math.floor(x / 34), gy = Math.floor(y / 38), h = hash(gx, gy + 70);
      if (h > 0.5) return 0;
      var cx = (gx + 0.15 + 0.7 * hash(gx, gy + 900)) * 34, cy = (gy + 0.15 + 0.7 * hash(gx + 900, gy)) * 38;
      if (Math.abs(x - cx) > cellX / 2 || Math.abs(y - cy) > cellY / 2) return 0;      // one character each
      var s = 0.5 + 0.5 * Math.sin(TAU * (p * times(0.1 + h * 0.5) + h * 40));
      return (0.1 + 0.65 * s * s) * (h < 0.1 ? 1.3 : 0.8);
    }
  };
  /* Birds are drawn as solid shapes on a tiny hidden canvas with one pixel per character, then read back as type.
     Each is a simple model (x forward, y toward its side, z up) that can be seen from any angle. Gray stands for shade: 0 = sunlit, 1 = shadow. */
  var opened = 0, sky = null, flock = null, SUN = [0, 0.3, 0.95], RAD = Math.PI / 180;
  function birds(p) {
    if (!sky) { sky = document.createElement('canvas').getContext('2d', { willReadFrequently: true }); }
    if (sky.canvas.width !== cols || sky.canvas.height !== rows) { sky.canvas.width = cols; sky.canvas.height = rows; }
    sky.setTransform(1, 0, 0, 1, 0, 0); sky.clearRect(0, 0, cols, rows);
    sky.setTransform(dpr / cw, 0, 0, dpr / ch, 0, 0);
    var groups = Math.max(1, Math.round(S.loop / S.birdEvery)), room = clamp(W / 1440, 0.6, 1.3), list = [];
    var hx = Math.cos(S.birdHeading * RAD), hy = -Math.sin(S.birdHeading * RAD), right = hx > 0.001;      // which way they fly, in the window
    var climb = Math.asin(clamp(-hy, -1, 1));
    for (var g = 0; g < groups; g++) {
      var h = hash(g, 31), h2 = hash(g, 57), near = 1 - S.birdSizeVary * hash(g, 13);
      var luck = hash(g, 77) * 2 - 1;                  // below 0: a smaller group than usual, above 0: a bigger one
      var count = Math.round(clamp(S.birdGroup * (1 + luck * (luck < 0 ? Math.min(1, S.birdGroupVary) : S.birdGroupVary)), 1, 90));
      var far = clamp(S.birdDistance * Math.pow(4, (hash(g, 43) * 2 - 1) * S.birdDistanceVary), 0.25, 10);       // this group's distance
      var size = 68 * Math.max(near, 0.12) * S.birdSize * S.sceneSize * room / far, gap = size * S.birdSpacing;
      // This group's formation. Big flocks always bunch up; small ones fly in a V unless shape variance gives them something else.
      var odd = S.birdShapeVary, form = hash(g, 61), cloud = count > 11 || form < odd * 0.3, file = !cloud && form > 1 - odd * 0.25;
      var width = Math.pow(2.4, (hash(g, 62) * 2 - 1) * odd), slant = (hash(g, 63) * 2 - 1) * odd, bend = hash(g, 64) * odd, ragged = 1 + hash(g, 65) * odd * 1.6;
      var loose = S.birdScatter * smooth(0.3, 1, hash(g, 66)) * 1.4;                                          // scatter: some groups stay tidy, others break up
      var half = (cloud ? Math.sqrt(count) * 1.2 / Math.sqrt(width) : file ? count * 0.65 : count / 4 * 1.5) * gap;      // half the group's length
      var length = Math.abs(W * hx) + Math.abs(H * hy) + 2 * (half * 2 + gap * (1 + loose * 3)) + size * 5;                      // out of sight at both ends
      var takes = length / (W * (0.09 + 0.056 * near) * S.birdSpeed / Math.sqrt(far));              // seconds to cross
      var early = (0.5 - (Math.abs(W * hx) + Math.abs(H * hy)) / 2 / length - half / length) * takes;      // time spent reaching the edge of the window
      var due = (g + (g ? S.birdEveryVary * (hash(g, 91) - 0.5) * 1.8 : 0)) / groups;                          // the first group is always on time
      var since = frac(p - due + (early - S.birdWait) / S.loop) * S.loop;                                      // seconds since this group set off
      for (; since < takes; since += S.loop) {         // (a slow group can still be crossing when the sky loop starts over)
        if (clock - since < opened + S.birdWait - early - 0.01) break;                                         // nobody flies before the wait is up
        var go = since / takes;
        var wave = TAU * (go * 2 + h), sway = H * 0.045, along = (go - 0.5) * length;
        var across = (0.5 - h2) * (0.4 * H * Math.abs(hx) + 0.7 * W * Math.abs(hy)) + Math.sin(wave) * sway;
        var lean = Math.atan(Math.cos(wave) * sway * 2 * TAU / length) * (right ? -1 : 1);
        for (var n = 0; n < count; n++) {                // a ragged V behind the leader
          var arm = Math.ceil(n / 2) * (n % 2 ? 1 : -1), a = hash(n, g + 101), b = hash(n, g + 202);
          var back, side, breath = 1 + 0.25 * odd * Math.sin(wave + g);                                       // formations loosen and tighten on the way
          if (cloud) {
            var k = n / count, wide = Math.sqrt(1 - (1 - 2 * k) * (1 - 2 * k)), off = (frac(n * 0.618) * 2 - 1) * wide;
            back = half * (1 - 2 * k) - (a * 0.5 + bend * off * off) * gap * (1 + bend * Math.sqrt(count) * 0.5);
            side = off * Math.sqrt(count) * 0.78 * width * gap * breath + (b - 0.5) * gap * 0.6 * ragged;
          } else if (file) {
            back = half - (n * 1.3 + a * 0.4) * gap;
            side = (Math.sin(n * 0.9 + wave) * 0.5 + (b - 0.5) * 0.5 * ragged) * gap;
          } else {
            back = half - (Math.abs(arm) * 1.5 + a * 0.7 * ragged) * gap;
            side = (arm * 1.15 * width * breath + (b - 0.5) * 0.8 * ragged) * gap;
          }
          side += (half - back) * slant * 0.8;                                                                 // trailing off to one side
          if (loose) {                                                                                         // out of formation, each bird drifting on its own
            back += ((hash(n, g + 303) - 0.5) * 3 + Math.sin(wave * 0.7 + a * TAU) * 0.6) * loose * gap;
            side += ((hash(n, g + 404) - 0.5) * 3 + Math.cos(wave * 0.9 + b * TAU) * 0.6) * loose * gap;
          }
          back += along; side += across;
          list.push({
            x: W / 2 + hx * back - hy * side, y: H * 0.37 + hy * back + hx * side, near: near, far: far,
            size: size * (1 + (b - 0.5) * 0.5 * S.birdSizeVary), tilt: climb + lean + Math.atan(Math.tan(0.4 + a * 0.3) * Math.sin(S.birdCamera * RAD)), right: right, turn: 0.4 + a * 0.3,
            beat: TAU * (p * times((1.9 + 0.5 * a + 0.6 * (1 - near)) * S.birdFlap) + a),
            rhythm: 0.3 + 0.7 * smooth(-0.35, 0.25, Math.sin(TAU * (p * times(0.22) + b)))                       // flap for a while, then glide
          });
        }
      }
    }
    list.sort(function (a, b) { return a.size - b.size; }).forEach(bird);                                      // far ones first
    flock = sky.getImageData(0, 0, cols, rows).data;
  }
  function bird(o) {
    var size = o.size, pale = Math.round(255 * (0.75 + 0.25 * clamp(o.near, 0, 1)) * clamp(1.08 - 0.08 * o.far, 0.6, 1));
    if (o.x < -size * 3 || o.y < -size * 3 || o.x > W + size * 3 || o.y > H + size * 3) return;
    var flap = Math.sin(o.beat) * o.rhythm, bob = -0.07 * flap, ct = Math.cos(o.tilt), st = Math.sin(o.tilt), flip = o.right ? -1 : 1;
    var cx = Math.cos(S.birdX * RAD), sx = Math.sin(S.birdX * RAD), cy = Math.cos(S.birdY * RAD), sy = Math.sin(S.birdY * RAD);
    var ca = Math.cos(o.turn + S.birdZ * RAD), sa = Math.sin(o.turn + S.birdZ * RAD), ce = Math.cos(S.birdCamera * RAD), se = Math.sin(S.birdCamera * RAD);
    function spin(x, y, z) {                           // the X and Y turns
      var y1 = y * cx - z * sx, z1 = y * sx + z * cx;
      return [x * cy - z1 * sy, y1, x * sy + z1 * cy];
    }
    function view(v) {                                 // to what the camera sees: across, down, and toward us
      var d = v[0] * sa + v[1] * ca;
      return [-v[0] * ca + v[1] * sa, d * se - v[2] * ce, d * ce + v[2] * se];
    }
    function at(x, y, z) {                             // model to window; the third number is how near to us it is
      var v = spin(x, y, z); v[2] += bob; v = view(v);
      var k = size / Math.max(0.25, 1 - v[2] * S.birdLens / o.far);
      return [o.x + (v[0] * ct - v[1] * st) * k * flip, o.y + (v[0] * st + v[1] * ct) * k, v[2], k];
    }
    function shadeOf(nx, ny, nz) {                     // a flat panel: find the face turned to us, then how squarely the sun hits it
      var n = spin(nx, ny, nz), d = n[0] * SUN[0] + n[1] * SUN[1] + n[2] * SUN[2];
      if (view(n)[2] < 0) d = -d;
      return d > 0 ? 0.5 - 0.44 * d : 0.5 - 0.06 * d;
    }
    function tint(s) { return 'rgb(' + Math.round(clamp(s, 0, 1) * 255) + ',' + pale + ',0)'; }
    function shape(points, from, to, s1, s2) {
      var g = sky.createLinearGradient(from[0], from[1], to[0] + 0.01, to[1]);
      g.addColorStop(0, tint(s1)); g.addColorStop(1, tint(s2));
      sky.fillStyle = g; sky.beginPath();
      points.forEach(function (q, i) { if (i) sky.lineTo(q[0], q[1]); else sky.moveTo(q[0], q[1]); });
      sky.closePath(); sky.fill();
    }
    var up = 0.16 + 0.72 * flap, tipUp = 0.04 + 0.95 * Math.sin(o.beat - 0.85) * o.rhythm;                     // the tip trails the arm
    var y1 = 0.11 + 0.48 * Math.cos(up), z1 = 0.07 + 0.48 * Math.sin(up), y2 = y1 + 0.78 * Math.cos(tipUp), z2 = z1 + 0.78 * Math.sin(tipUp);
    function wing(side) {
      function out(k, x) { return at(x, side * (y1 + (y2 - y1) * k), z1 + (z2 - z1) * k); }
      function arm(k, x) { return at(x, side * (0.09 + (y1 - 0.09) * k), 0.07 + (z1 - 0.07) * k); }
      var inner = shadeOf(0, -Math.sin(up) * side, Math.cos(up)), outer = shadeOf(0, -Math.sin(tipUp) * side, Math.cos(tipUp));
      shape([out(0, 0.27), out(0.45, 0.2), out(0.8, 0.04), out(1, -0.2), out(0.86, -0.16), out(0.74, -0.26), out(0.6, -0.2), out(0.46, -0.31), out(0.3, -0.23), out(0.14, -0.3), out(0, -0.22)],
        out(0.1, 0.1), out(1, -0.15), outer, Math.max(outer + 0.3, 0.86));                                      // feathered edge, dark tip
      shape([arm(0, 0.2), arm(0.6, 0.3), out(0, 0.27), out(0, -0.22), arm(0.5, -0.26), arm(0, -0.2)], arm(0.5, 0.28), arm(0.5, -0.26), inner, inner + 0.3);
    }
    function body() {
      var tail = shadeOf(0, 0, 1);
      shape([at(-0.38, 0.05, 0.02), at(-0.82, 0.17, 0), at(-0.76, 0.06, 0), at(-0.84, 0, 0), at(-0.76, -0.06, 0), at(-0.82, -0.17, 0), at(-0.38, -0.05, 0.02)], at(-0.4, 0, 0), at(-0.84, 0, 0), tail, 0.95);
      // rounded: a string of balls from head to tail, joined up, with the sunny side found from where the sun sits in our view
      var s = view(SUN), across = Math.sqrt(s[0] * s[0] + s[1] * s[1]) || 0.001, ux = (s[0] * ct - s[1] * st) / across * flip, uy = (s[0] * st + s[1] * ct) / across;
      var mid = at(0.1, 0, 0), reach = 0.16 * mid[3], g = sky.createLinearGradient(mid[0] + ux * reach, mid[1] + uy * reach, mid[0] - ux * reach, mid[1] - uy * reach);
      g.addColorStop(0, tint(0.5 - 0.42 * across)); g.addColorStop(0.5, tint(0.5 - 0.42 * s[2])); g.addColorStop(1, tint(0.5 + 0.4 * across));
      sky.fillStyle = g;
      var last = null;
      [[0.59, 0.06, 0.03], [0.5, 0.06, 0.09], [0.36, 0.02, 0.115], [0.15, -0.01, 0.15], [-0.1, -0.015, 0.135], [-0.32, 0, 0.085], [-0.5, 0.015, 0.035]].forEach(function (q) {
        var c = at(q[0], 0, q[1]), r = q[2] * c[3];
        sky.beginPath(); sky.arc(c[0], c[1], r, 0, TAU); sky.fill();
        if (last) {
          var dx = c[0] - last[0], dy = c[1] - last[1], d = Math.sqrt(dx * dx + dy * dy) || 1, nx = -dy / d, ny = dx / d;
          sky.beginPath(); sky.moveTo(last[0] + nx * last[2], last[1] + ny * last[2]); sky.lineTo(c[0] + nx * r, c[1] + ny * r);
          sky.lineTo(c[0] - nx * r, c[1] - ny * r); sky.lineTo(last[0] - nx * last[2], last[1] - ny * last[2]); sky.closePath(); sky.fill();
        }
        last = [c[0], c[1], r];
      });
    }
    function beak() { shape([at(0.57, 0.035, 0.07), at(0.57, 0, 0.1), at(0.78, 0, 0.03), at(0.57, 0, 0.02), at(0.57, -0.035, 0.07)], at(0.57, 0, 0.05), at(0.78, 0, 0.03), 0.8, 1); }
    function depth(side) { return at(0, side * (0.09 + y1) / 2, (0.07 + z1) / 2)[2]; }
    var middle = at(0, 0, 0)[2], nose = at(0.6, 0, 0.05)[2] > middle;
    [{ d: depth(1), f: function () { wing(1); } }, { d: depth(-1), f: function () { wing(-1); } },
      { d: middle, f: function () { if (!nose) beak(); body(); if (nose) beak(); } }]
      .sort(function (a, b) { return a.d - b.d; }).forEach(function (part) { part.f(); });                    // farthest part first
  }
  function setType() {                                 // typewriter: lay the phrase out big, once, and note which letter covers each cell
    typed = null;
    if ((S.scene !== 'typewriter' && S.scene2 !== 'typewriter') || !S.phrase.trim()) return;
    var c = document.createElement('canvas'); c.width = cols; c.height = rows;
    var a = c.getContext('2d', { willReadFrequently: true }), face = ox + 800 * scale, left = text ? text.offsetLeft : 24;
    if (text) left = text.getBoundingClientRect().left - hero.getBoundingClientRect().left;
    var room = Math.max(face - left - 30, W * 0.45), font = function (px) { a.font = px + 'px "Courier Prime", monospace'; };
    var words = S.phrase.trim().split(/\s+/), longest = words.reduce(function (m, w) { return Math.max(m, w.length); }, 1);
    var size = clamp(room / 0.6 / Math.max(longest, Math.min(S.phrase.trim().length, 9)), 26, 190) * S.sceneSize, adv = size * 0.6;
    var fit = Math.max(longest, Math.floor(room / adv)), lines = [''];
    words.forEach(function (w) { var l = lines[lines.length - 1]; if (l && l.length + 1 + w.length > fit) lines.push(w); else lines[lines.length - 1] = l ? l + ' ' + w : w; });
    var list = [], map = new Int16Array(cols * rows).fill(-1), ink = new Uint8Array(cols * rows);
    lines.forEach(function (l, r) { Array.from(l).forEach(function (g, n) { list.push({ g: g, x: left + n * adv, y: H * 0.15 + size * (0.8 + r * 1.02) }); }); });
    a.setTransform(dpr / cw, 0, 0, dpr / ch, 0, 0); font(size); a.lineWidth = size * 0.045; a.lineJoin = 'round';
    list.forEach(function (o, n) {
      a.save(); a.setTransform(1, 0, 0, 1, 0, 0); a.clearRect(0, 0, cols, rows); a.restore();
      a.fillText(o.g, o.x, o.y); a.strokeText(o.g, o.x, o.y);
      var d = a.getImageData(0, 0, cols, rows).data;
      for (var i = 0; i < ink.length; i++) if (d[i * 4 + 3] > ink[i]) { ink[i] = d[i * 4 + 3]; map[i] = n; }
    });
    typed = { map: map, ink: ink, count: list.length, list: list, adv: adv, size: size };
  }
  function typing(i, px, py, p) {
    var t = p * S.loop, rate = Math.min(0.22, S.loop * 0.4 / typed.count), n = Math.floor((t - 0.8) / rate), off = smooth(S.loop - 2.6, S.loop - 0.3, t);
    if (typed.map[i] >= 0 && typed.map[i] <= n && seed[i] >= off) return typed.ink[i] / 255 * 0.8;
    var last = typed.list[clamp(n, -1, typed.count - 1)], at = last ? last.x + typed.adv : typed.list[0].x, base = (last || typed.list[0]).y;
    return off === 0 && frac(t / 1.1) < 0.55 && px > at + 4 && px < at + typed.adv * 0.8 && py < base + typed.size * 0.06 && py > base - typed.size * 0.03 ? 0.8 : 0;
  }

  /* ---- the portrait: a slow spring eases the head toward wherever it is looking ---- */
  function movePose(dt) {
    if (clock > pose.next) {                           // pick somewhere new to look; about a third of the time, back to rest
      var rest = Math.random() < 0.35;
      pose.toYaw = rest ? 0 : Math.random() * 2 - 1;
      pose.toNod = rest ? 0 : Math.random() * 1.6 - 0.7;
      pose.next = clock + S.lookEvery * (0.6 + Math.random() * 0.8);
    }
    var pull = S.lookMouse * (1 - smooth(1.5, 4, clock - mouse.at));      // the pointer loses its hold once it rests
    var yaw = pose.toYaw + (clamp((ox + 1060 * scale - mouse.tx) / (W * 0.45), -1, 1) - pose.toYaw) * pull;
    var nod = pose.toNod + (clamp((oy + 480 * scale - mouse.ty) / (H * 0.45), -1, 1) - pose.toNod) * pull;
    yaw += 0.07 * Math.sin(clock * 0.8); nod += 0.06 * Math.sin(clock * 0.57 + 1);                       // nobody holds perfectly still
    pose.vy += ((yaw - pose.yaw) * 7 - pose.vy * 5.2) * dt; pose.yaw += pose.vy * dt;
    pose.vn += ((nod - pose.nod) * 7 - pose.vn * 5.2) * dt; pose.nod += pose.vn * dt;
    pose.lift = Math.sin(clock * 1.45) * 0.5 + 0.5;
  }
  function portraitAt(x, y, cos, sin) {                // where in the photo to read, so the head appears turned; -1 if the portrait isn't here
    var base = 880 - (x - 1050) * 0.64, head = 1 - smooth(base - 190, base - 10, y);      // 1 on the head, easing to 0 through the neck
    var rise = S.breathe * 7 * pose.lift * (1 - head * 0.5), bx = x, by = y + rise;
    if (head > 0 && S.look > 0) {
      var u = (x - 1105) / 235, w = (y - 500) / 275, round = Math.max(0, 1 - u * u - w * w);
      bx += S.look * pose.yaw * (10 + 26 * round) * head;                                 // the middle of the face travels farther than its outline
      var rx = bx - 1170, ry = by - 740;                                                  // nodding pivots on the neck
      bx += (rx * cos + ry * sin - rx) * head; by += (ry * cos - rx * sin - ry) * head;
    }
    var m = lookup(bx, Math.min(by, PH - 1));
    if (m < 0 || kind[m] < PERSON) return -1;
    var gx = bx / PW * MW - 0.5, gy = Math.min(by, PH - 1) / PH * MH - 0.5, x0 = Math.floor(gx), y0 = Math.floor(gy), fx = gx - x0, fy = gy - y0;
    if (x0 < 0 || y0 < 0 || x0 > MW - 2 || y0 > MH - 2) { bodyTone = tone[m]; return m; }
    var j = y0 * MW + x0, a = tone[j], b = tone[j + 1], c = tone[j + MW], d = tone[j + MW + 1];
    var same = kind[j] === kind[m] && kind[j + 1] === kind[m] && kind[j + MW] === kind[m] && kind[j + MW + 1] === kind[m];
    bodyTone = same ? a + (b - a) * fx + (c - a) * fy + (a - b - c + d) * fx * fy : tone[m];             // blended, so slow moves stay smooth
    return m;
  }
  var bodyTone = 0;
  function findBehind() {                              // spread inward from the portrait's outline, then mirror the scenery across it
    var n = MW * MH, near = new Int32Array(n).fill(-1), queue = [], i;
    for (i = 0; i < n; i++) if (kind[i] < PERSON) { near[i] = i; queue.push(i); }
    for (var q = 0; q < queue.length; q++) {
      i = queue[q]; var x = i % MW;
      [x > 0 ? i - 1 : -1, x < MW - 1 ? i + 1 : -1, i - MW, i + MW].forEach(function (j) { if (j >= 0 && j < n && near[j] < 0) { near[j] = near[i]; queue.push(j); } });
    }
    behind = near.map(function (o, k) {
      var mx = 2 * (o % MW) - k % MW, my = 2 * (o / MW | 0) - (k / MW | 0), j = my * MW + mx;
      return mx >= 0 && my >= 0 && mx < MW && my < MH && kind[j] < PERSON ? j : o;
    });
  }

  /* ---- the randomizer: how likely a character at this spot is to be changing right now (0 to 1) ---- */
  function shuffleAt(px, py, c, t) {
    var much = Math.min(1, S.shuffle * 2), pace = 0.3 + S.shuffleSpeed * 0.12, f;
    switch (S.shuffleStyle) {
      case 'ripple':                                   // rings spreading from the portrait
        var dx = px - (ox + 1090 * scale), dy = py - (oy + 500 * scale);
        f = 0.5 + 0.5 * Math.sin(Math.sqrt(dx * dx + dy * dy) / 42 - t * pace * 3.2); return much * f * f * f;
      case 'sweep':                                    // a slanted band crossing the window
        f = 1 - Math.abs(frac(px / W * 0.7 + py / H * 0.25 - t * pace * 0.16) - 0.5) / 0.13; return f > 0 ? much * f : 0;
      case 'patches':                                  // areas that stir and settle
        return much * smooth(0.5, 0.72, noise(px / 95 + t * pace * 0.25, py / 80 - t * pace * 0.18));
      case 'cascade':                                  // falling down the columns
        f = frac(hash(c, 3) + t * pace * (0.18 + hash(c, 8) * 0.22) - py / H * 0.8); return f < 0.22 ? much * (1 - f / 0.22) : 0;
    }
    return S.shuffle;
  }

  /* ---- 4. draw one frame ---- */
  function newLeaf(anywhere) {
    return { x: 500 + Math.random() * 1000, y: anywhere ? Math.random() * 800 : -20 - Math.random() * 200,
      v: 26 + Math.random() * 26, p: Math.random() * TAU, c: Math.random() < 0.6 ? 2 : 1 };
  }
  function draw() {
    if (!atlas || !cols) return;
    var t = clock, wt = t * S.windSpeed, i, c, r;
    var reveal = still.matches ? 9 : (t - born) / 1.5;
    var sxStep = cw / dpr / scale, syStep = ch / dpr / scale;
    var words = S.charset === 'words', flat = S.charset === 'binary', gn = glyphs.length;
    var sweep = (t * 0.16 % 1) * 900 + 620;            // where the light is on the glasses
    var air = {};
    for (i = 0; i < loose.length; i++) {
      var f = loose[i], lc = Math.floor((f.x * scale + ox) * dpr / cw), lr = Math.floor((f.y * scale + oy) * dpr / ch);
      if (lc >= 0 && lr >= 0 && lc < cols && lr < rows) air[lr * cols + lc] = f.c;
    }
    var push = S.mouse * mouse.power, reach = 120;
    var p = frac(t / S.loop), layers = [S.scene, S.scene2], quick = { wind: 1, rain: 1 };
    var fields = layers.filter(function (n) { return SCENES[n] && quick[n]; }).map(function (n) { return SCENES[n]; });
    var slow = layers.filter(function (n) { return SCENES[n] && !quick[n]; }).map(function (n) { return SCENES[n]; });
    frameNo++;
    var hasType = typed && layers.indexOf('typewriter') >= 0;
    cellX = sxStep / S.sceneSize; cellY = syStep / S.sceneSize;
    flock = null; if (layers.indexOf('birds') >= 0) birds(p);

    var alive = !still.matches && (S.look > 0 || S.breathe > 0), angle = S.look * pose.nod * 0.075, cos = Math.cos(angle), sin = Math.sin(angle);
    var mixAll = S.shuffleWhere === 'everywhere', mixBody = S.shuffleWhere === 'portrait';
    sweep -= S.look * pose.yaw * 90;                   // the reflection slides as the glasses turn

    for (r = 0; r < rows; r++) {
      var py = (r + 0.5) * ch / dpr, sy = (py - oy) / scale;
      var lean = Math.sin(wt * 0.9 + sy * 0.011) , my = sy / PH * MH | 0;
      for (c = 0; c < cols; c++) {
        i = r * cols + c;
        var px = (c + 0.5) * cw / dpr, sx = (px - ox) / scale, v = 0, kd = 0, x = sx, y = sy, solid = false;
        if (push > 0.3) {
          var ddx = px - mouse.x, ddy = py - mouse.y, d2 = ddx * ddx + ddy * ddy;
          if (d2 < reach * reach) {
            var d = Math.sqrt(d2) || 1, q = 1 - d / reach; q = q * q * push / scale;
            x -= ddx / d * q; y -= ddy / d * q;
          }
        }
        var m = lookup(x, y), body = -1;
        if (alive && m >= 0 && x > 780 && x < PW && y > 200) {
          body = portraitAt(x, y, cos, sin);
          if (body < 0 && kind[m] >= PERSON) m = behind[m];
        }
        if (body >= 0) { kd = kind[body]; v = bodyTone / 255; }
        else if (m >= 0) {
          var sw = sway[m] / 255;
          if (sw > 0.02 && S.wind > 0) {               // leaves: read the photo from a spot the wind has moved
            var gust = 0.55 + 0.45 * Math.sin(wt * 0.37 + sx * 0.003);
            var bend = S.wind * sw * gust * (lean + 0.6 * Math.sin(wt * 1.9 + sx * 0.024 + sy * 0.017));
            var m2 = lookup(x + bend, y + bend * 0.35 * Math.cos(wt * 1.3 + sx * 0.02));
            if (m2 >= 0 && kind[m2] < PERSON) m = m2;
          }
          kd = kind[m]; v = tone[m] / 255;
        }
        if (v > 0.02) {
          v = clamp((v - 0.5) * S.contrast + 0.5, 0, 1);
          if (kd === PERSON) v *= S.portrait;
          else if (kd === LENS) {
            var g = 1 - Math.abs(sx + sy * 0.6 - sweep - 260) / 34;
            v = v * S.portrait * 0.8 + (g > 0 ? g * S.glint * 0.8 : 0);
          } else {
            v *= S.leaves * 0.8;
            if (S.shimmer) {
              if (glow[i] < 0 || (i + frameNo) % 3 === 0) glow[i] = noise(sx / 46 + wt * 0.7, sy / 40 - wt * 0.2);
              v *= 1 + S.shimmer * 2.4 * (glow[i] - 0.5);
            }
          }
          v *= S.density;
        } else if (kd === 0) {                         // open sky
          v = S.skyFill * (0.42 - 0.3 * clamp(sy / 760, 0, 1));
          if (slow.length) {
            if (calm[i] < 0 || (i + frameNo) % 3 === 0) { calm[i] = 0; for (var q3 = 0; q3 < slow.length; q3++) calm[i] = Math.max(calm[i], slow[q3](x / S.sceneSize, y / S.sceneSize, p)); }
            v = Math.max(v, calm[i] * S.sceneInk);
          }
          for (var q2 = 0; q2 < fields.length; q2++) v = Math.max(v, fields[q2](x / S.sceneSize, y / S.sceneSize, p) * S.sceneInk);
          if (flock && flock[i * 4 + 3] > 34) {        // a bird: darker type and a darker color where it is in shadow
            var shade = flock[i * 4] / 255;
            v = (0.58 + 0.42 * shade) * Math.min(1, flock[i * 4 + 3] / 190) * flock[i * 4 + 1] / 255 * Math.min(1.1, S.sceneInk * 1.12);
            kd = BIRD + (shade < 0.36 ? 0 : shade < 0.68 ? 1 : 2);
          }
          var type = hasType ? typing(i, px, py, p) : 0;
          if (type > 0.08) { v = type * Math.min(1, S.sceneInk * 1.2); kd = PERSON; solid = true; }
          if (air[i]) { v = 0.62; kd = air[i]; }
        }
        v = clamp(v * (solid ? Math.max(keep[i], 0.9) : keep[i]), 0, 1);      // the typed phrase ignores the vignette
        if (reveal < 2 && seed[i] * 0.7 + (1 - c / cols) * 0.5 > reveal) v = 0;      // opening: type arrives from the right

        // choose a character, sticking with the last one unless the darkness really changed (stops flicker)
        var key = -1;
        if (Math.abs(v - level[i]) > 0.028 || v === 0) level[i] = v; else v = level[i];
        if (v > 0.035) {
          var pick = seed[i], gi, al, stray = 0, swap = false;
          if (S.shuffle > 0 && (mixAll || mixBody === (body >= 0 || (m >= 0 && kind[m] >= PERSON)))) {
            var beat = Math.floor(t * S.shuffleSpeed + pick * 9);
            swap = hash(i, beat) < shuffleAt(px, py, c, t);
            if (swap) { pick = hash(beat, i + 5); stray = (hash(beat + 77, i) - 0.5) * 2 * S.shuffleRange; }
          }
          if (words) { gi = swap ? Math.floor(pick * gn) : (c + r * 3) % gn; al = v; }
          else {
            var set = ramp[Math.round(clamp(v + stray, Math.min(v, 0.12), 1) * (LEVELS - 1))];
            gi = set[Math.floor(pick * set.length)];
            al = flat ? v : 1 - S.depth * (1 - v);
          }
          key = (gi * 16 + kd) * ALPHAS + Math.round(clamp(al, 0, 1) * (ALPHAS - 1));
        }
        if (key === shown[i]) continue;                // only touch what changed
        shown[i] = key;
        ctx.clearRect(c * cw, r * ch, cw, ch);
        if (key < 0) continue;
        ctx.globalAlpha = (key % ALPHAS) / (ALPHAS - 1);
        ctx.drawImage(atlas, gi * cw, kd * ch, cw, ch, c * cw, r * ch, cw, ch);
      }
    }
  }
  function lookup(x, y) {                              // photo px to map index; past the left or right edge the photo mirrors
    if (y < 0 || y >= PH) return -1;
    x = Math.abs(x); x = x % (PW * 2); if (x >= PW) x = PW * 2 - x - 0.01;
    return (y / PH * MH | 0) * MW + (x / PW * MW | 0);
  }

  /* ---- 5. run: only while the hero can be seen ---- */
  function step(dt) {
    clock += dt;
    var want = still.matches ? 0 : Math.round(S.falling);
    while (loose.length < want) loose.push(newLeaf(true));
    loose.length = want;
    for (var i = 0; i < want; i++) {
      var f = loose[i];
      f.x -= (14 + S.wind * 2.2 + 26 * Math.sin(clock * 1.3 + f.p)) * dt * S.windSpeed;
      f.y += f.v * (0.75 + 0.5 * Math.sin(clock * 2.1 + f.p)) * dt * S.windSpeed;
      if (f.y > PH || f.x < -(W / scale - PW) - 40) loose[i] = newLeaf(false);
    }
    movePose(dt);
    mouse.x += (mouse.tx - mouse.x) * Math.min(1, dt * 9);
    mouse.y += (mouse.ty - mouse.y) * Math.min(1, dt * 9);
    mouse.power *= Math.exp(-dt * 1.5);
  }
  function tick(now) {
    frame = 0;
    if (still.matches || fade <= 0 || document.hidden || !tone || tired) return;
    if (now - scrolled < 160) { frame = requestAnimationFrame(tick); return; }      // the picture holds still while the page scrolls, so the dividers get all the speed
    var gap = now - last;
    // Never use more than about a fifth of one processor core: if frames take long, draw fewer of them (8 a second at the least).
    if (gap >= Math.max(1000 / S.fps - 3, Math.min(load * 5, 125))) {
      last = now;
      var from = performance.now();
      step(Math.min(gap, 140) / 1000); draw();
      var took = performance.now() - from;
      load = load ? load + (took - load) * 0.1 : took;
      strain = took > 13 ? strain + 1 : Math.max(0, strain - 1);
      // a slow computer: print fewer, slightly larger characters
      if (strain > 20 && ease < 1.7 && !tuning) { ease *= 1.2; strain = 0; load = 0; refresh(); }
      else if (strain > 20 && load > 30 && !tuning) tired = true;                                              // far too slow even so: hold a still picture
    }
    frame = requestAnimationFrame(tick);
  }
  function wake() {
    if (!tone) return;
    if (still.matches) { draw(); return; }
    if (!frame) frame = requestAnimationFrame(tick);
  }
  function onScroll() {                                // fades away as the first divider rises over it
    fade = clamp(1 - window.pageYOffset / (Math.max(H, 1) * 0.75), 0, 1);
    canvas.style.opacity = (S.opacity * fade).toFixed(3);
    if (fade > 0) wake();
  }
  function refresh() { layout(); draw(); onScroll(); }

  window.addEventListener('scroll', function () { scrolled = performance.now(); onScroll(); }, { passive: true });
  document.addEventListener('visibilitychange', wake);
  if (still.addEventListener) still.addEventListener('change', refresh);
  window.addEventListener('pointermove', function (e) {
    if (e.pointerType !== 'mouse') return;
    var o = hero.getBoundingClientRect();
    mouse.tx = e.clientX - o.left; mouse.ty = e.clientY - o.top;
    mouse.at = clock;
    if (mouse.power < 0.05) { mouse.x = mouse.tx; mouse.y = mouse.ty; }
    mouse.power = Math.min(1, mouse.power + 0.12);
  }, { passive: true });

  function start() {
    if (window.ResizeObserver) new ResizeObserver(function () { if (hero.clientWidth !== W || hero.clientHeight !== H) refresh(); }).observe(hero);
    else window.addEventListener('resize', refresh);
    born = clock;
    refresh();
  }
  var img = new Image();
  img.onload = function () {
    var c = document.createElement('canvas'); c.width = MW; c.height = MH;
    var x = c.getContext('2d'); x.drawImage(img, 0, 0);
    var d = x.getImageData(0, 0, MW, MH).data, n = MW * MH, odd = 0;
    var T = new Uint8Array(n), K = new Uint8Array(n), B = new Uint8Array(n);
    for (var i = 0; i < n; i++) {
      T[i] = d[i * 4]; B[i] = d[i * 4 + 2];
      var kk = Math.round(d[i * 4 + 1] / 40); K[i] = Math.min(kk, LENS);
      if (Math.abs(d[i * 4 + 1] - kk * 40) > 6) odd++;
    }
    if (odd > n * 0.05) { canvas.remove(); return; }   // some privacy browsers scramble canvas pixels; show the plain hero instead
    tone = T; kind = K; sway = B; findBehind();
    var font = document.fonts && document.fonts.load ? document.fonts.load('16px "Courier Prime"') : Promise.resolve();
    font.then(start, start);
  };
  img.src = PHOTO();

  /* ---- 6. the slider panel: only with ?tune in the address ---- */
  if (tuning) {
    window.HeroAscii = {
      defaults: SETTINGS, settings: S, charsets: Object.keys(CHARSETS).concat('blocks', 'words'), still: still,
      options: { shuffleStyle: ['scatter', 'ripple', 'sweep', 'patches', 'cascade'], shuffleWhere: ['everywhere', 'portrait', 'background'] },
      scenes: ['none', 'clouds', 'birds', 'wind', 'contours', 'rain', 'stars', 'typewriter'],
      set: function (changes) { if ('twinkle' in changes) changes.shuffle = changes.twinkle; if ('birds' in changes) changes.birdGroup = changes.birds; for (var n in changes) if (n in SETTINGS) S[n] = changes[n]; if (tone) refresh(); },
      load: function () { return { ms: load, share: load * Math.min(S.fps, load > 0 ? 200 / load : S.fps) / 10 }; },
      restartSky: function () { clock = opened = Math.ceil(clock / S.loop) * S.loop; },
      replay: function () { born = clock; wake(); }
    };
    var panel = document.createElement('script');
    panel.src = 'assets/js/hero-ascii-tuner.js';
    document.body.appendChild(panel);
  }

  /* ---- the photo map (made from the portrait; do not edit) ---- */
  function PHOTO() { return 'data:image/png;base64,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'; }
})();
