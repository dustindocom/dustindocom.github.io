/* DUSTIN DO: SITE SCRIPT
   Small on purpose. You do not need to edit this file; all text, colors and
   images live in the HTML and CSS, and the header, nav and footer live in shell.js, which also loads this
   file. Four jobs:
   1. Lets folder links like "works/one/" work when you open the site offline from your computer.
   2. Runs the "Works" nav dropdown.
   3. Runs the case study pages: popups, section dots, carousel, clickable prototypes, hero waveform.
   4. Runs the binder-divider accordion (scroll-driven; hover and tap also work). */
(function () {
  'use strict';

  /* 1. Offline folder links.
     On a web server, "works/one/" opens works/one/index.html automatically.
     Opened straight from a folder (file://), browsers don't, so add index.html. */
  if (location.protocol === 'file:') {
    var links = document.querySelectorAll('a[href]');
    for (var i = 0; i < links.length; i++) {
      var href = links[i].getAttribute('href');
      if (/^[a-z][a-z0-9+.\-]*:/i.test(href) || href.charAt(0) === '#') continue; // skip http:, mailto:, #top
      var cut = href.search(/[?#]/);
      var path = cut < 0 ? href : href.slice(0, cut);
      var rest = cut < 0 ? '' : href.slice(cut);
      if (path.slice(-1) === '/') links[i].setAttribute('href', path + 'index.html' + rest);
    }
  }

  /* 2. The "Works" nav dropdown. Hover and keyboard focus show it already (style.css);
     this lets the chevron button toggle it open on tap, and closes it on an outside
     click or Escape. Runs on every page, not just the ones with the binder dividers below.
     On a touch screen (no real hover to reveal it first) the "Works" link itself joins in:
     a first tap just opens the dropdown instead of navigating, since the chevron alone is a
     small target; once it is open, a second tap on "Works" goes to the page as normal. */
  var isTouch = !window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  var dropdowns = Array.prototype.slice.call(document.querySelectorAll('.nav-dropdown'));
  dropdowns.forEach(function (dd) {
    var toggle = dd.querySelector('.nav-dropdown__toggle');
    var trigger = dd.querySelector('a[data-nav]');
    if (!toggle) return;
    function open() { dd.classList.add('is-open'); toggle.setAttribute('aria-expanded', 'true'); }
    function close() { dd.classList.remove('is-open'); toggle.setAttribute('aria-expanded', 'false'); }
    toggle.addEventListener('click', function () {
      dd.classList.contains('is-open') ? close() : open();
    });
    if (isTouch && trigger) {
      trigger.addEventListener('click', function (e) {
        if (!dd.classList.contains('is-open')) { e.preventDefault(); open(); }
      });
    }
    dd.addEventListener('keydown', function (e) {
      if (e.key !== 'Escape') return;
      close();
      toggle.focus();
    });
  });
  document.addEventListener('click', function (e) {
    dropdowns.forEach(function (dd) {
      if (!dd.classList.contains('is-open') || dd.contains(e.target)) return;
      dd.classList.remove('is-open');
      var toggle = dd.querySelector('.nav-dropdown__toggle');
      if (toggle) toggle.setAttribute('aria-expanded', 'false');
    });
  });

  /* 3. Case study pages (works/va/). Does nothing on pages without these parts. */
  (function () {
    var calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    function all(sel, el) { return Array.prototype.slice.call((el || document).querySelectorAll(sel)); }

    /* popups: a link with data-popup="id" opens <dialog id="id">. Without this script the link still works as a normal email link.
       The Close button, Escape and a click outside the box all close it. */
    all('[data-popup]').forEach(function (link) {
      var box = document.getElementById(link.getAttribute('data-popup'));
      if (!box || !box.showModal) return;
      link.addEventListener('click', function (e) { e.preventDefault(); box.showModal(); });
    });
    all('dialog.popup').forEach(function (box) {
      box.querySelector('.popup__close').addEventListener('click', function () { box.close(); });
      box.addEventListener('click', function (e) {
        if (e.target !== box) return;
        var r = box.getBoundingClientRect();
        if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) box.close();
      });
    });

    /* section dots: mark the one on screen */
    var dots = all('.cs-rail a');
    if (dots.length && window.IntersectionObserver) {
      var seen = new IntersectionObserver(function (entries) {
        entries.forEach(function (e) {
          if (!e.isIntersecting) return;
          dots[0].parentNode.classList.toggle('cs-rail--dark', e.target.classList.contains('cs--dark'));   // white name on a dark section
          dots.forEach(function (d) {
            if (d.getAttribute('href') === '#' + e.target.id) d.setAttribute('aria-current', 'true'); else d.removeAttribute('aria-current');
          });
        });
      }, { rootMargin: '-50% 0px -50% 0px' });
      all('.cs[id]').forEach(function (s) { seen.observe(s); });

      /* the section's name shows while scrolling, then fades out (style.css) 4 seconds after the last movement */
      var rail = dots[0].parentNode, rest = null;
      window.addEventListener('scroll', function () {
        rail.classList.add('is-scrolling');
        clearTimeout(rest);
        rest = setTimeout(function () { rail.classList.remove('is-scrolling'); }, 4000);
      }, { passive: true });
    }

    /* carousel: scrolls natively (swipe, trackpad, arrow keys); the buttons just move it */
    all('.cs-car').forEach(function (car) {
      var track = car.querySelector('.cs-car__track'), slides = all('li', track);
      var stages = all('[data-go]', car), steps = all('[data-step]', car), now = 0;
      function left(i) { return Math.min(slides[i].offsetLeft - slides[0].offsetLeft, track.scrollWidth - track.clientWidth); }
      function go(i) { track.scrollTo({ left: left(Math.max(0, Math.min(slides.length - 1, i))), behavior: calm ? 'auto' : 'smooth' }); }
      function sync() {
        var x = track.scrollLeft, end = x >= track.scrollWidth - track.clientWidth - 4;
        now = 0;
        slides.forEach(function (s, i) { if (left(i) <= x + 8) now = i; });
        if (end) now = slides.length - 1;
        stages.forEach(function (b) { b.setAttribute('aria-current', b.getAttribute('data-go') === slides[now].getAttribute('data-stage')); });
        steps[0].disabled = x < 4; steps[1].disabled = end;
      }
      stages.forEach(function (b) {
        b.addEventListener('click', function () {
          for (var i = 0; i < slides.length; i++) if (slides[i].getAttribute('data-stage') === b.getAttribute('data-go')) return go(i);
        });
      });
      steps.forEach(function (b) {
        b.addEventListener('click', function () {
          var i = now, d = +b.getAttribute('data-step');
          if (d < 0) { i = slides.length - 1; while (i > 0 && left(i) >= track.scrollLeft - 4) i--; } else i++;   // back: the nearest slide that really moves it
          go(i);
        });
      });
      track.addEventListener('scroll', sync, { passive: true });
      window.addEventListener('resize', sync);
      sync();
    });

    /* clickable prototypes: title card first, then one screen per tap */
    all('.cs-proto').forEach(function (p) {
      var screen = p.querySelector('.cs-proto__screen'), shots = Array.prototype.slice.call(screen.children), i = 0;
      p.insertAdjacentHTML('beforeend', '<p class="cs-proto__say" aria-live="polite"></p><div class="cs-proto__nav"><button type="button">Back</button><button type="button">Start</button></div>');
      var say = p.querySelector('.cs-proto__say'), btn = all('button', p);
      function show(n) {
        i = n;
        shots.forEach(function (s, k) { s.classList.toggle('is-on', k === i); });
        say.textContent = shots[i].getAttribute('data-say');
        btn[0].disabled = i === 0;
        btn[1].textContent = i === 0 ? 'Start' : i === shots.length - 1 ? 'Start over' : 'Next';
      }
      function next() { show((i + 1) % shots.length); }
      btn[0].addEventListener('click', function () { if (i) show(i - 1); });
      btn[1].addEventListener('click', next);
      screen.addEventListener('click', next);
      show(0);
    });

    /* hero waveform, after the app's own loading animation: flat, then a smooth wave, then jagged, then it bends into
       the V^ of the logo and stops there. Runs once, for about 7 seconds. */
    var line = document.querySelector('.cs-wave path');
    if (line) {
      var LENGTH = 7000, PEAKS = 84;
      var ease = function (x) { x = Math.max(0, Math.min(1, x)); return x * x * (3 - 2 * x); };
      var noise = function (a, b) { var n = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return n - Math.floor(n); };
      var cup = function (x) { return x < .27 ? x / .27 : x < .73 ? (.5 - x) / .23 : (x - 1) / .27; };
      var draw = function (t) {
        var p = t / LENGTH, on = ease(p / .15), jag = ease((p - .2) / .3), bend = ease((p - .6) / .35), k = Math.floor(t / 130), f = t / 130 - k, d = '';
        for (var j = 0; j <= PEAKS * 2; j++) {
          var x = j / (PEAKS * 2), taper = Math.min(1, x * 8, (1 - x) * 8);
          var tall = (j % 4 - 1) % 2 * (.12 + .88 * (noise(j, k) * (1 - f) + noise(j, k + 1) * f));   // up, middle, down, middle
          var y = (.5 * Math.sin(x * Math.PI * 6 - t * .004) * (1 - jag) + tall * jag * (1 - .55 * bend)) * taper + .85 * cup(x) * bend;
          d += (j ? 'L' : 'M') + (x * 60).toFixed(2) + ' ' + (16 + 9 * on * y).toFixed(2);
        }
        line.setAttribute('d', d);
      };
      if (calm) draw(LENGTH);
      else {
        var start = 0;
        requestAnimationFrame(function tick(ms) {
          start = start || ms;
          draw(Math.min(LENGTH, ms - start));
          if (ms - start < LENGTH) requestAnimationFrame(tick);
        });
      }
    }
  })();

  /* 4. Binder dividers, driven by scrolling.
     Think of the dividers as one long page that scrolls normally: each divider is a
     colored edge with its tab, followed by its content. Two rules make it a binder:
       - a divider that would still be below the window stays tucked at the bottom
       - a divider that would scroll off the top docks under the nav and stays there,
         content fixed to its tab, while the next divider slides up over it
     One pixel of scroll moves everything one pixel, so there is no dead scrolling.
     Clicking or tapping a tab (or resting the mouse on it) scrolls to that divider. */
  var runway = document.querySelector('.runway');
  var stage = document.querySelector('.stage');
  if (!runway || !stage || !document.documentElement.classList.contains('js')) return;

  var hero = runway.querySelector('.hero');
  var sheets = Array.prototype.slice.call(runway.querySelectorAll('.sheet'));
  var tabs = Array.prototype.slice.call(runway.querySelectorAll('.sheet__tab'));
  var N = sheets.length;
  var H = [], C = [];                 // H: content height of each divider. C: running total of H.
  var slope = [];                     // height of each divider's tilted edge under the middle of its tab, relative to the edge's centre
  var total = 0, vh = 0, runTop = 0, edge = 13, tabH = 40, dock = 120, s = 0;
  var h = sheets.map(function () { return 0; });   // visible content height of each divider right now
  var ticking = false, lastScroll = 0;

  function clamp(v, lo, hi) { return Math.min(hi, Math.max(lo, v)); }
  function px(name, fallback) {
    var v = parseFloat(getComputedStyle(document.documentElement).getPropertyValue(name));
    return isNaN(v) ? fallback : v;
  }

  function measure() {
    vh = stage.offsetHeight;
    tabH = px('--tab-h', 40);
    edge = px('--lip', 12) + 1;                          // height of one divider's colored edge
    dock = px('--header-h', 74) + 10 + px('--tab-overhang', 16) + tabH;   // top of the first docked edge; the gaps leave room for the tilt and for stickers hanging above the tabs
    total = 0;
    for (var i = 0; i < N; i++) {
      H[i] = sheets[i].querySelector('.sheet__inner').offsetHeight;   // the content's own height
      total += H[i];
      C[i] = total;
    }
    var rail = runway.querySelector('.tabrail').getBoundingClientRect().left, w = stage.clientWidth;
    for (i = 0; i < N; i++) {                            // tilted edges: find the edge's height under the middle of each tab
      var tilt = parseFloat(getComputedStyle(tabs[i]).getPropertyValue('--tilt')) || 0;
      var mid = rail + tabs[i].offsetLeft + tabs[i].offsetWidth / 2 - w / 2;
      slope[i] = mid * Math.tan(tilt * Math.PI / 180);
    }
    runway.style.height = (vh + total) + 'px';           // exactly as much scrolling as the content needs
    runTop = runway.getBoundingClientRect().top + window.pageYOffset;
  }

  function put(el, name, v) {                            // only touch what moved: every write makes the browser recheck styles
    v = v.toFixed(1) + 'px';
    if (el.style.getPropertyValue(name) !== v) el.style.setProperty(name, v);
  }
  function update() {
    ticking = false;
    s = clamp(window.pageYOffset - runTop, 0, total);
    var natural = [], top = [], acc = 0, i;
    for (i = 0; i < N; i++) {
      natural[i] = (vh - N * edge) - s + acc;            // where this edge would be if the page just scrolled
      acc += edge + H[i];
      // tucked at the bottom at most, docked under the nav at least
      top[i] = Math.min(vh - (N - i) * edge, Math.max(dock + i * edge, natural[i]));
    }
    put(hero, '--hy', -s * 0.5);
    for (i = 0; i < N; i++) {
      var bottom = i < N - 1 ? top[i + 1] : vh;
      h[i] = Math.max(0, bottom - top[i] - edge);        // how much of this divider's content shows above the next one
      put(sheets[i], '--y', top[i]);
      sheets[i].classList.toggle('is-closed', h[i] < 1);
      put(tabs[i], '--ty', top[i] + slope[i] - tabH);
      var open = h[i] > H[i] / 2 ? 'true' : 'false';
      if (tabs[i].getAttribute('aria-expanded') !== open) tabs[i].setAttribute('aria-expanded', open);
    }
  }
  function request() { if (!ticking) { ticking = true; requestAnimationFrame(update); } }

  window.addEventListener('scroll', function () { lastScroll = Date.now(); cancelHover(); request(); }, { passive: true });
  var wide = 0;
  window.addEventListener('resize', function () {
    if (window.innerWidth === wide && stage.offsetHeight === vh) return;   // a phone's address bar sliding away mid-scroll: nothing here changes size
    wide = window.innerWidth; measure(); request();
  });
  window.addEventListener('load', function () { measure(); request(); });
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { measure(); request(); });
  measure(); update();

  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  function goTo(pos) { window.scrollTo({ top: runTop + pos, behavior: reduce ? 'auto' : 'smooth' }); }
  function openTarget(i) { return C[i]; }                      // divider i fully shown
  function closeTarget(i) { return i === 0 ? 0 : C[i - 1]; }   // back to the divider before it
  function isCurrent(i) { return Math.abs(s - C[i]) < 3; }
  function toggle(i) { goTo(isCurrent(i) ? closeTarget(i) : openTarget(i)); }

  /* hover: only on devices with a real mouse, only for a deliberate pause,
     and never because the page scrolled under a resting pointer. */
  var canHover = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  var hoverTimer = null;
  function cancelHover() { if (hoverTimer) { clearTimeout(hoverTimer); hoverTimer = null; } }

  tabs.forEach(function (tab, i) {
    tab.addEventListener('click', function (e) {
      var fromMouse = e.detail > 0;
      if (canHover && fromMouse && isCurrent(i)) return;   // already open from hovering; a click never closes it
      toggle(i);
    });
    if (canHover) {
      tab.addEventListener('mousemove', function (e) {
        if (!(e.movementX || e.movementY)) return;         // pointer did not really move
        if (Date.now() - lastScroll < 400 || hoverTimer || isCurrent(i)) return;
        hoverTimer = setTimeout(function () { hoverTimer = null; goTo(openTarget(i)); }, 220);
      });
      tab.addEventListener('mouseleave', cancelHover);
    }
  });
})();
