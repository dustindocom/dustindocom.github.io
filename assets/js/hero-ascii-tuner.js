/* DUSTIN DO: SLIDER PANEL FOR THE HOMEPAGE ASCII BACKGROUND
   Only loads when the address ends in ?tune, so visitors never see it. It changes the live picture; nothing is saved
   to the site. Copy the settings it prints and put them in SETTINGS at the top of hero-ascii.js.
   Safe to delete once the look is final (along with section 5 of hero-ascii.js). */
(function () {
  'use strict';
  var A = window.HeroAscii;
  if (!A) return;

  // [setting, label, min, max, step]   or   [setting, label, 'color' / 'select' / 'text']
  var GROUPS = [
    ['Overall', [
      ['opacity', 'Transparency', 0, 1, 0.01], ['size', 'Character size', 4, 18, 0.5], ['leading', 'Row spacing', 1, 2.6, 0.05], ['weight', 'Boldness', 0, 2, 0.05]]],
    ['Portrait movement', [
      ['look', 'Look around', 0, 2, 0.01], ['lookEvery', 'Seconds between glances', 1, 20, 0.5], ['lookMouse', 'Drawn to the pointer', 0, 1, 0.01], ['breathe', 'Breathing', 0, 2, 0.01]]],
    ['Character randomizer', [
      ['shuffle', 'Amount', 0, 1, 0.01], ['shuffleSpeed', 'Speed (changes per second)', 0.2, 15, 0.1], ['shuffleRange', 'Wildness', 0, 1, 0.01],
      ['shuffleStyle', 'Pattern', 'select'], ['shuffleWhere', 'Where', 'select']]],
    ['Sky', [
      ['scene', 'Layer 1', 'select'], ['scene2', 'Layer 2', 'select'], ['sceneInk', 'Strength', 0, 1.5, 0.01], ['sceneSize', 'Scale', 0.4, 2.5, 0.05],
      ['loop', 'Loop length (seconds)', 8, 180, 1], ['phrase', 'Typewriter phrase', 'text'], ['skyFill', 'Sky fill', 0, 1, 0.01]]],
    ['Birds', [
      ['birdWait', 'Wait for first group (seconds; below 0 = already flying)', -5, 20, 0.5],
      ['birdEvery', 'Group frequency (every … seconds)', 1, 60, 0.5], ['birdEveryVary', 'Frequency variance', 0, 1, 0.01], ['birdGroup', 'Birds per group', 1, 16, 1], ['birdGroupVary', 'Group size variance', 0, 10, 0.1], ['birdShapeVary', 'Group shape variance', 0, 1, 0.01], ['birdScatter', 'Group scatter', 0, 1, 0.01], ['birdSpacing', 'Spacing in group', 0.4, 3, 0.05],
      ['birdDistance', 'Distance from camera', 0.3, 6, 0.05], ['birdDistanceVary', 'Distance variance', 0, 1, 0.01], ['birdSize', 'Bird size', 0.3, 4, 0.05], ['birdSizeVary', 'Bird size variance', 0, 0.9, 0.01],
      ['birdHeading', 'Direction (0 right, 90 up, 180 left)', 0, 360, 1], ['birdSpeed', 'Flight speed', 0.2, 4, 0.05], ['birdFlap', 'Wingbeat speed', 0.3, 2.5, 0.05],
      ['birdCamera', 'Camera: below to above', -90, 90, 1], ['birdLens', 'Perspective strength', 0, 0.5, 0.01],
      ['birdX', 'Rotate X (roll)', -180, 180, 1], ['birdY', 'Rotate Y (pitch)', -180, 180, 1], ['birdZ', 'Rotate Z (turn)', -180, 180, 1],
      ['birdLight', 'Sunlit color', 'color'], ['birdShade', 'Shadow color', 'color']]],
    ['Vignette', [
      ['vignette', 'Amount', 0, 1, 0.01], ['vignetteSoft', 'Softness', 0, 1, 0.01], ['vignetteFocus', 'Center: window to face', 0, 1, 0.01], ['clearText', 'Clear behind headline', 0, 1, 0.01]]],
    ['Characters', [
      ['charset', 'Set', 'select'], ['words', 'Phrase (words set)', 'text'], ['depth', 'Lighter type in light areas', 0, 1, 0.01]]],
    ['Tone', [
      ['density', 'Ink overall', 0.2, 2, 0.01], ['contrast', 'Contrast', 0.4, 2.5, 0.01], ['portrait', 'Portrait', 0, 2, 0.01],
      ['leaves', 'Trees', 0, 2.5, 0.01]]],
    ['Color', [
      ['color', 'Color: ink only to full', 0, 1, 0.01], ['ink', 'Ink', 'color'], ['leafA', 'Leaves', 'color'], ['leafB', 'Sunlit leaves', 'color'],
      ['leafC', 'Shaded leaves', 'color'], ['sky', 'Sky and glasses', 'color']]],
    ['Motion', [
      ['wind', 'Wind', 0, 40, 0.5], ['windSpeed', 'Wind speed', 0, 3, 0.05], ['shimmer', 'Light in the leaves', 0, 1, 0.01], ['falling', 'Falling leaves', 0, 60, 1],
      ['glint', 'Glasses glint', 0, 1.5, 0.01],
      ['mouse', 'Pointer push', -80, 80, 1], ['fps', 'Frames per second', 4, 30, 1]]],
    ['Framing', [
      ['zoom', 'Zoom', 0.6, 2, 0.01], ['phoneZoom', 'Size on upright phones', 0.4, 1.2, 0.01], ['phoneShiftX', 'Right shift on upright phones', 0, 50, 0.5], ['shiftX', 'Left / right', -60, 40, 0.5], ['shiftY', 'Up / down', -40, 40, 0.5]]]
  ];
  var PRESETS = {
    'Default': {},
    'Typewriter': { color: 0, charset: 'letters', depth: 0, shuffle: 0.08, weight: 0.3, falling: 0, scene: 'typewriter', scene2: 'none', loop: 20 },
    'Whisper': { opacity: 0.35, vignette: 0.6, vignetteSoft: 0.9, vignetteFocus: 0.8, wind: 6, depth: 0.6 },
    'My name': { charset: 'words', words: 'DUSTIN DO ', size: 8, weight: 0.8, density: 1 },
    'Halftone': { charset: 'dots', size: 6, leading: 1.2, weight: 1, depth: 0, color: 0.6, shuffle: 0 },
    'Pixels': { charset: 'blocks', size: 8, leading: 1, depth: 0.2, shuffle: 0 },
    'Blustery': { wind: 26, windSpeed: 1.8, falling: 45, shimmer: 0.7, scene: 'clouds', scene2: 'wind', loop: 24 },
    'Decoding': { shuffle: 0.6, shuffleSpeed: 11, shuffleRange: 0.6, shuffleStyle: 'cascade', falling: 0 },
    'Map lines': { scene: 'contours', scene2: 'none', color: 0.8, falling: 0, vignette: 0.5 },
    'Night': { scene: 'stars', scene2: 'none', falling: 0, portrait: 1.15, leafA: '#5d7186', leafB: '#7d97b3', leafC: '#3d4c5c', sky: '#4a6382', ink: '#1d2733' },
    'Blue sky': { skyFill: 0.6, sceneInk: 1.2, sky: '#5b8fc7', vignette: 0.5, vignetteSoft: 0.8 }
  };
  var STORE = 'hero-ascii-tuner';
  var fields = {}, history = [];

  function el(tag, props, kids) {
    var n = document.createElement(tag);
    for (var p in props) { if (p in n) n[p] = props[p]; else n.setAttribute(p, props[p]); }
    (kids || []).forEach(function (c) { n.append(c); });
    return n;
  }
  function copyOf(o) { return Object.assign({}, o); }
  function changed() {
    var out = {};
    for (var n in A.defaults) if (A.settings[n] !== A.defaults[n]) out[n] = A.settings[n];
    return out;
  }
  // Transparency reads the everyday way round (100% = invisible), though the setting itself is opacity.
  function flip(name, v) { return name === 'opacity' ? +(1 - v).toFixed(2) : v; }
  function show(name, v) { return name === 'opacity' ? Math.round((1 - v) * 100) + '%' : /^bird(Heading|Camera|X|Y|Z)$/.test(name) ? v + '\u00b0' : String(v); }

  function sync() {
    for (var n in fields) {
      var v = A.settings[n], f = fields[n];
      if (document.activeElement !== f.input || f.input.type === 'range') f.input.value = flip(n, v);
      if (f.out) f.out.textContent = show(n, v);
      f.row.classList.toggle('is-changed', v !== A.defaults[n]);
    }
    if (document.activeElement !== output) output.value = text();
    output.classList.remove('is-bad');
    try { localStorage.setItem(STORE, JSON.stringify(changed())); } catch (e) { /* private window: just don't remember */ }
  }
  function text() { return JSON.stringify(changed(), null, 2); }

  var queued = null;
  function set(changes) {                              // at most one redraw per screen refresh while dragging
    if (touring) endTour();
    if (!queued) { queued = {}; requestAnimationFrame(function () { var q = queued; queued = null; A.set(q); sync(); }); }
    Object.assign(queued, changes);
  }
  function remember() { history.push(copyOf(A.settings)); if (history.length > 50) history.shift(); undo.disabled = false; }
  function replaceAll(changes) { remember(); set(Object.assign(copyOf(A.defaults), changes)); }

  function field(spec) {
    var name = spec[0], kind = typeof spec[2] === 'number' ? 'range' : spec[2], id = 'tune-' + name, input, out;
    if (kind === 'select') input = el('select', { id: id }, (name === 'charset' ? A.charsets : A.options[name] || A.scenes).map(function (c) { return el('option', { value: c, textContent: c }); }));
    else input = el('input', { id: id, type: kind });
    if (kind === 'range') { input.min = spec[2]; input.max = spec[3]; input.step = spec[4]; out = el('output', { htmlFor: id }); }
    var label = el('label', { htmlFor: id, textContent: spec[1], title: 'Double-click to reset' });
    var row = el('div', { className: 'tune__row tune__row--' + kind }, out ? [label, out, input] : [label, input]);
    input.addEventListener('pointerdown', remember);
    input.addEventListener('keydown', function (e) { if (kind === 'range' && !e.repeat && /^(Arrow|Page|Home|End)/.test(e.key)) remember(); });
    input.addEventListener('input', function () {
      var c = {}; c[name] = kind === 'range' ? flip(name, parseFloat(input.value)) : input.value;
      if (name === 'words') c.charset = 'words';       // typing a phrase switches to it
      if (name === 'phrase' && A.settings.scene !== 'typewriter' && A.settings.scene2 !== 'typewriter') c.scene2 = 'typewriter';
      if (/^bird/.test(name) && A.settings.scene !== 'birds' && A.settings.scene2 !== 'birds') c.scene2 = 'birds';
      set(c);
      if (input.value === 'typewriter' || name === 'birdWait') requestAnimationFrame(A.restartSky);   // start from the top, not partway through
    });
    label.addEventListener('dblclick', function (e) { e.preventDefault(); remember(); var c = {}; c[name] = A.defaults[name]; set(c); });
    fields[name] = { input: input, out: out, row: row };
    return row;
  }
  function button(label, fn, cls) { var b = el('button', { type: 'button', textContent: label, className: cls || '' }); b.addEventListener('click', fn); return b; }

  function surprise() {
    function r(a, b, step) { return +(Math.round((a + Math.random() * (b - a)) / step) * step).toFixed(2); }
    var sets = A.charsets, c = sets[Math.floor(Math.random() * sets.length)];
    function one(list) { return list[Math.floor(Math.random() * list.length)]; }
    function any() { return one(A.scenes); }
    var tight = c === 'blocks' || c === 'dots';
    replaceAll({
      charset: c, size: r(5, 11, 0.5), leading: tight ? r(1, 1.3, 0.05) : r(1.4, 1.9, 0.05), weight: r(0, 1.2, 0.05), depth: r(0, 0.8, 0.05),
      opacity: r(0.45, 1, 0.05), color: Math.random() < 0.25 ? 0 : r(0.5, 1, 0.05), contrast: r(1.3, 2, 0.05), density: r(0.7, 1, 0.05),
      leaves: r(0.7, 1.7, 0.05), scene: any(), scene2: any(), sceneInk: r(0.5, 1.1, 0.05), sceneSize: r(0.7, 1.6, 0.1), loop: r(20, 90, 5), skyFill: Math.random() < 0.6 ? 0 : r(0.2, 0.8, 0.05),
      vignette: r(0.1, 0.7, 0.05), vignetteSoft: r(0.4, 1, 0.05), vignetteFocus: r(0, 1, 0.05),
      wind: r(3, 24, 1), windSpeed: r(0.5, 1.8, 0.1), shimmer: r(0, 0.8, 0.05), falling: r(0, 35, 1), birdEvery: r(3, 15, 1), birdEveryVary: r(0, 1, 0.05), birdGroup: r(1, 8, 1), birdGroupVary: r(0, 3, 0.1), birdShapeVary: r(0, 1, 0.05), birdScatter: r(0, 1, 0.05), birdDistance: r(0.6, 2.5, 0.05), birdDistanceVary: r(0, 0.8, 0.05), birdSize: r(0.6, 1.6, 0.05), birdHeading: one([180, 180, 0, 160, 200, 20]), birdCamera: r(-60, 10, 5), shuffle: r(0, 0.8, 0.05), shuffleSpeed: r(1, 10, 0.5), shuffleRange: Math.random() < 0.7 ? r(0, 0.3, 0.05) : r(0.3, 1, 0.05),
      shuffleStyle: one(A.options.shuffleStyle), shuffleWhere: one(A.options.shuffleWhere), look: r(0.3, 1.2, 0.05), breathe: r(0.3, 1.2, 0.05)
    });
  }

  /* plays each sky idea on its own for a few seconds, then puts your settings back */
  var touring = null;
  var tour = button('Tour the sky ideas', function () {
    if (touring) return endTour();
    var before = copyOf(A.settings), list = A.scenes.slice(1), n = 0;
    touring = { before: before };
    (function next() {
      if (n >= list.length) return endTour();
      A.set({ scene: list[n], scene2: 'none', sceneInk: 1, loop: 14 }); A.restartSky();
      tour.textContent = 'Stop tour: ' + list[n]; n++;
      touring.timer = setTimeout(next, 6500);
    })();
  });
  function endTour() { clearTimeout(touring.timer); A.set(touring.before); touring = null; tour.textContent = 'Tour the sky ideas'; sync(); }

  /* ---- build the panel ---- */
  var output = el('textarea', { id: 'tune-output', rows: 6, spellcheck: false });
  var undo = button('Undo', function () { if (history.length) set(history.pop()); undo.disabled = !history.length; });
  undo.disabled = true;
  var preset = el('select', { 'aria-label': 'Presets' });
  preset.addEventListener('change', function () {
    var v = preset.value, yours = v.slice(0, 2) === 'y:', name = v.slice(2);
    if (v) replaceAll(yours ? mine()[name] : PRESETS[name]);
    if (yours) naming.value = name;                     // so Save updates the one you just loaded
    preset.value = ''; naming.dispatchEvent(new Event('input'));
  });

  // Your own presets: named, kept in this browser only. Copy settings to put one in the file for good.
  var MINE = 'hero-ascii-tuner-presets';
  function mine() { try { return JSON.parse(localStorage.getItem(MINE) || '{}'); } catch (e) { return {}; } }
  function keep(own) { try { localStorage.setItem(MINE, JSON.stringify(own)); return true; } catch (e) { return false; } }
  function has(own, name) { return Object.prototype.hasOwnProperty.call(own, name); }
  function fillPresets() {
    var own = mine(), names = Object.keys(own);
    preset.replaceChildren(el('option', { value: '', textContent: 'Presets…' }),
      el('optgroup', { label: 'Built in' }, Object.keys(PRESETS).map(function (p) { return el('option', { value: 'b:' + p, textContent: p }); })));
    if (names.length) preset.append(el('optgroup', { label: 'Yours' }, names.map(function (p) { return el('option', { value: 'y:' + p, textContent: p }); })));
  }
  var naming = el('input', { type: 'text', placeholder: 'Name this look', maxLength: 40, 'aria-label': 'Preset name' });
  var save = button('Save', function () {
    var name = naming.value.trim(), own = mine();
    if (!name) { naming.focus(); return; }
    own[name] = changed();
    if (!keep(own)) { save.textContent = 'Can’t save here'; return; }
    fillPresets(); save.textContent = 'Saved'; setTimeout(function () { naming.dispatchEvent(new Event('input')); }, 1400);
  });
  var drop = button('Delete', function () {
    var name = naming.value.trim(), own = mine();
    if (!has(own, name) || !confirm('Delete your preset “' + name + '”?')) return;
    delete own[name]; keep(own); fillPresets(); naming.value = ''; naming.dispatchEvent(new Event('input'));
  });
  naming.addEventListener('input', function () {
    var name = naming.value.trim(), there = has(mine(), name);
    save.textContent = there ? 'Update' : 'Save'; save.disabled = !name; drop.hidden = !there;
  });
  naming.addEventListener('keydown', function (e) { if (e.key === 'Enter') save.click(); });
  fillPresets(); naming.dispatchEvent(new Event('input'));
  output.addEventListener('input', function () {       // pasting settings in loads them
    var v = null;
    try { v = JSON.parse(output.value); } catch (e) { /* still typing */ }
    if (v && 'twinkle' in v) { v.shuffle = v.twinkle; delete v.twinkle; }      // settings copied before the randomizer existed
    if (v && 'birds' in v) { v.birdGroup = v.birds; delete v.birds; }
    var ok = v && typeof v === 'object' && Object.keys(v).every(function (n) {
      return n in A.defaults && typeof v[n] === typeof A.defaults[n] && (A.defaults[n][0] !== '#' || /^#[0-9a-f]{6}$/i.test(v[n]));
    });
    if (ok) replaceAll(v); else output.classList.add('is-bad');
  });
  var copy = button('Copy settings', function () {
    var value = text(), done = function () { copy.textContent = 'Copied'; setTimeout(function () { copy.textContent = 'Copy settings'; }, 1400); };
    function old() { output.value = value; output.focus(); output.select(); if (document.execCommand('copy')) done(); }
    if (navigator.clipboard && window.isSecureContext) navigator.clipboard.writeText(value).then(done, old); else old();
  }, 'tune__main');

  var body = el('div', { className: 'tune__body' }, GROUPS.map(function (g, i) {
    return el('details', { open: i < 3 }, [el('summary', { textContent: g[0] })].concat(g[0] === 'Sky' ? [tour] : [], g[1].map(field)));
  }));
  if (A.still.matches) body.prepend(el('p', { className: 'tune__note', textContent: 'Your device is set to reduce motion, so the picture stays still here. Turn animation effects on in your system settings to see it move.' }));
  var meter = el('p', { className: 'tune__meter', title: 'Measured on this computer. A slow laptop may need three to five times as long per frame.' });
  setInterval(function () {
    var ms = A.load().ms;
    meter.textContent = 'Load: ' + (!ms ? 'measuring…' : (ms < 8 ? 'light' : ms < 14 ? 'medium' : 'heavy') + ' (' + ms.toFixed(1) + ' ms per frame)');
    meter.classList.toggle('is-heavy', ms >= 14);
  }, 700);
  var toggle = button('Hide', function () {
    var shut = panel.classList.toggle('is-shut');
    toggle.textContent = shut ? 'Show sliders' : 'Hide'; toggle.setAttribute('aria-expanded', String(!shut));
  });
  toggle.setAttribute('aria-expanded', 'true');
  var panel = el('section', { className: 'tune', 'aria-label': 'Background sliders' }, [
    el('header', {}, [el('strong', { textContent: 'ASCII background' }), toggle]),
    el('div', { className: 'tune__bar tune__top' }, [preset, button('Surprise me', surprise), undo]),
    el('div', { className: 'tune__bar' }, [naming, save, drop]),
    body,
    el('footer', {}, [
      meter, el('label', { htmlFor: 'tune-output', textContent: 'Your settings (only what you changed)' }), output,
      el('div', { className: 'tune__bar' }, [copy, button('Replay intro', A.replay), button('Reset all', function () { replaceAll({}); })])])
  ]);

  document.head.append(el('style', { textContent: `
.tune { position: fixed; z-index: 150; left: 12px; top: calc(var(--header-h) + 12px); width: 300px; max-height: calc(100dvh - var(--header-h) - 24px);
  display: flex; flex-direction: column; background: #fffdfb; color: #30221a; border: 1px solid #d9c7b8; border-radius: 12px; box-shadow: 0 12px 34px rgba(43,29,20,.24);
  font: 500 13px/1.35 "Libre Franklin", system-ui, sans-serif; overflow: hidden; }
.tune header { display: flex; justify-content: space-between; align-items: center; gap: 12px; padding: 8px 8px 8px 14px; }
.tune__bar { display: flex; gap: 6px; } .tune > .tune__bar { padding: 0 12px 10px; border-bottom: 1px solid #eadfd5; }
.tune button, .tune select, .tune input[type=text] { font: inherit; color: inherit; background: #f5ece4; border: 1px solid #d9c7b8; border-radius: 7px; padding: 6px 9px; min-width: 0; }
.tune button { cursor: pointer; white-space: nowrap; } .tune button:hover { background: #ecdccd; } .tune button:disabled { opacity: .45; cursor: default; }
.tune .tune__main { background: #30221a; color: #fff; border-color: #30221a; } .tune .tune__main:hover { background: #46301f; }
.tune > .tune__bar select, .tune > .tune__bar input[type=text] { flex: 1; } .tune > .tune__top { padding-bottom: 6px; border-bottom: 0; }
.tune__body { overflow-y: auto; overscroll-behavior: contain; flex: 1 1 auto; min-height: 60px; padding: 0 14px; }
.tune__note { margin: 10px 0; padding: 8px 10px; background: #f9edd3; border-radius: 7px; }
.tune details { border-bottom: 1px solid #eadfd5; padding: 9px 0; } .tune details:last-child { border: 0; }
.tune summary { cursor: pointer; font-weight: 700; } .tune details[open] summary { margin-bottom: 6px; }
.tune__row { display: grid; grid-template-columns: 1fr auto; align-items: center; gap: 2px 10px; padding: 4px 0; }
.tune__row--range input { grid-column: 1 / -1; width: 100%; margin: 0; height: 20px; accent-color: #8a5a36; }
.tune__row output { font-variant-numeric: tabular-nums; color: #5d4838; } .tune__row.is-changed output, .tune__row.is-changed label { font-weight: 700; color: #8a4a1c; }
.tune__row--text input { width: 132px; } .tune__row--color input { width: 46px; height: 26px; padding: 0; border: 1px solid #d9c7b8; border-radius: 6px; background: none; }
.tune footer { padding: 10px 12px 12px; border-top: 1px solid #d9c7b8; background: #faf4ee; } .tune footer label { display: block; margin-bottom: 5px; }
.tune__meter { margin: 0 0 8px; font-weight: 700; } .tune__meter.is-heavy { color: #b3261e; }
.tune textarea { display: block; width: 100%; resize: none; margin-bottom: 8px; padding: 7px 9px; font: 12px/1.4 "Courier Prime", monospace; color: inherit; background: #fff; border: 1px solid #d9c7b8; border-radius: 7px; }
.tune textarea.is-bad { border-color: #b3261e; }
.tune.is-shut { width: auto; } .tune.is-shut > :not(header) { display: none; }
@media (max-width: 600px) { .tune { top: auto; bottom: 8px; left: 8px; right: 8px; width: auto; max-height: 52dvh; } .tune textarea { height: 52px; } .tune.is-shut { right: auto; } }
@media (max-height: 700px) { .tune textarea { height: 52px; } }` }));
  document.body.append(panel);

  try { var saved = JSON.parse(localStorage.getItem(STORE) || '{}'); if (Object.keys(saved).length) A.set(saved); } catch (e) { /* nothing saved */ }
  sync();
})();
