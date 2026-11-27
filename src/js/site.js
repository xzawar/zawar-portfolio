/* Zawar portfolio — interactions.
   Content is complete without this file. Everything here is progressive:
   if a library is missing or the visitor prefers reduced motion, the page stays put. */
(function () {
  'use strict';

  var doc = document.documentElement;
  var reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var fine = matchMedia('(pointer: fine)').matches && matchMedia('(hover: hover)').matches;
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var on = function (el, ev, fn, opt) { if (el) el.addEventListener(ev, fn, opt); };
  var g = window.gsap, ST = window.ScrollTrigger;
  var motionOK = !reduce && !!g && !!ST;
  var lenis = null;
  var store = { get: function (k) { try { return localStorage.getItem(k); } catch (e) { return null; } }, set: function (k, v) { try { localStorage.setItem(k, v); } catch (e) {} } };

  // Hand-drawn shapes for click-to-doodle (same family as the site's doodles).
  var SHAPES = [
    ['0 0 100 100', 'M50 6c3 28 14 40 44 44-30 4-41 16-44 44-3-28-14-40-44-44 30-4 41-16 44-44Z'],
    ['0 0 120 110', 'M60 100C22 74 6 50 20 28 34 8 56 14 60 34c4-20 26-26 40-6 14 22-2 46-40 72Z'],
    ['0 0 120 120', 'M62 60c0-6 8-6 8 0 0 10-16 12-18 0-2-16 24-20 28-2 4 22-30 28-38 4-8-26 28-38 48-22'],
    ['0 0 300 40', 'M4 20c20-24 30 24 50 0s30 24 50 0 30 24 50 0 30 24 50 0 30 24 50 0'],
    ['0 0 320 140', 'M8 110C50 108 70 30 120 34c50 4 48 78 8 78-36 0-32-60 22-72 64-14 102 58 162 18'],
    ['0 0 100 100', 'M50 8a42 42 0 1 0 .1 0M35 40v5M65 40v5M30 60c10 15 30 15 40 0'],
    ['0 0 80 120', 'M48 6 14 68h26l-8 46 36-64H42Z'],
    ['0 0 140 90', 'M34 76c-20 0-26-24-6-30-4-22 24-32 36-16 8-18 40-16 42 8 22-2 30 32 4 38Z'],
    ['0 0 60 60', 'M30 18a12 12 0 1 0 .1 0M30 2v8M30 50v8M2 30h8M50 30h8M10 10l6 6M44 44l6 6M10 50l6-6M44 16l6-6'],
    ['0 0 100 100', 'M36 8c2 18 8 24 26 26-18 2-24 8-26 26-2-18-8-24-26-26 18-2 24-8 26-26ZM76 54c1 10 5 14 15 15-10 1-14 5-15 15-1-10-5-14-15-15 10-1 14-5 15-15Z'],
  ];
  var INK = ['#2F5BFF', '#0B1230', '#6FB2FF'];

  // Curved sheet used for page transitions (viewBox 0 0 100 100, stretched to the screen).
  var P = {
    hidden: 'M 0 100 V 100 Q 50 100 100 100 V 100 z',
    rising: 'M 0 100 V 58 Q 50 4 100 58 V 100 z',
    full: 'M 0 100 V 0 Q 50 0 100 0 V 100 z',
    fullTop: 'M 0 0 V 100 Q 50 100 100 100 V 0 z',
    lifting: 'M 0 0 V 46 Q 50 2 100 46 V 0 z',
    gone: 'M 0 0 V 0 Q 50 0 100 0 V 0 z',
  };

  /* ---------- small helpers ---------- */
  function finishCovers() { doc.classList.remove('has-intro', 'wiping'); doc.classList.add('ready'); }
  function titleFor(path) {
    var map = {};
    try { map = JSON.parse(($('[data-titles]') || {}).textContent || '{}'); } catch (e) {}
    path = path.replace(/\/+$/, '') || '/';
    if (map[path]) return map[path];
    var last = path.split('/').filter(Boolean).pop() || 'Home';
    return last.replace(/-/g, ' ').replace(/\b\w/g, function (c) { return c.toUpperCase(); });
  }
  function scrollToY(target, opts) {
    if (lenis) lenis.scrollTo(target, opts || {});
    else if (typeof target === 'number') window.scrollTo({ top: target, behavior: reduce ? 'auto' : 'smooth' });
    else if (target && target.scrollIntoView) target.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth' });
  }

  /* ---------- header: hide on the way down, show on the way up ---------- */
  function header() {
    var hdr = $('[data-hdr]'); if (!hdr) return;
    var last = window.scrollY;
    on(window, 'scroll', function () {
      var y = window.scrollY;
      if (doc.classList.contains('menu-open')) { hdr.classList.remove('is-hidden'); last = y; return; }
      if (y > last + 6 && y > 160) hdr.classList.add('is-hidden');
      else if (y < last - 6 || y < 160) hdr.classList.remove('is-hidden');
      last = y;
    }, { passive: true });
  }

  /* ---------- scroll progress (stands in for the hidden scrollbar) ---------- */
  function progress() {
    var bar = $('.sprog'), pct = $('[data-sprog-pct]'); if (!bar) return;
    function upd() {
      var max = doc.scrollHeight - window.innerHeight, p = max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0;
      bar.style.setProperty('--p', p.toFixed(4));
      if (pct) pct.textContent = Math.round(p * 100) + '%';
    }
    on(window, 'scroll', upd, { passive: true }); on(window, 'resize', upd); upd();
  }

  /* ---------- mobile menu ---------- */
  function menu() {
    var btn = $('[data-menu-btn]'), m = $('[data-menu]'); if (!btn || !m) return;
    var txt = $('.menu-btn-txt', btn);
    function set(open) {
      doc.classList.toggle('menu-open', open);
      btn.setAttribute('aria-expanded', String(open));
      if (txt) txt.textContent = open ? 'Close' : 'Menu';
      if (open) { m.removeAttribute('inert'); if (lenis) lenis.stop(); document.body.style.overflow = 'hidden'; }
      else { m.setAttribute('inert', ''); if (lenis) lenis.start(); document.body.style.overflow = ''; }
      if (open && motionOK) g.fromTo($$('.menu-nav a span', m), { yPercent: 110, opacity: 0 }, { yPercent: 0, opacity: 1, duration: 1, ease: 'power4.out', stagger: .08, delay: .2 });
    }
    on(btn, 'click', function () { set(!doc.classList.contains('menu-open')); });
    on(document, 'keydown', function (e) { if (e.key === 'Escape' && doc.classList.contains('menu-open')) { set(false); btn.focus(); } });
    $$('a', m).forEach(function (a) { on(a, 'click', function () { set(false); }); });
    window.__closeMenu = function () { if (doc.classList.contains('menu-open')) set(false); };
  }

  /* ---------- nav text scramble (width stays fixed) ---------- */
  function scramble() {
    if (reduce) return;
    var chars = 'abcdefghijklmnopqrstuvwxyz';
    $$('[data-scramble]').forEach(function (a) {
      var span = $('span', a); if (!span) return;
      var text = span.textContent, timer = null;
      on(a, 'mouseenter', function () {
        span.style.display = 'inline-block'; span.style.minWidth = span.offsetWidth + 'px';
        var f = 0; clearInterval(timer);
        timer = setInterval(function () {
          span.textContent = text.split('').map(function (c, i) { return (i < f / 3 || c === ' ') ? text[i] : chars[Math.floor(Math.random() * chars.length)]; }).join('');
          f++;
          if (f / 3 >= text.length) { clearInterval(timer); span.textContent = text; }
        }, 34);
      });
    });
  }

  /* ---------- local clock ---------- */
  function clocks() {
    var els = $$('[data-clock]'); if (!els.length) return;
    function tick() {
      els.forEach(function (el) {
        try { el.textContent = new Intl.DateTimeFormat('en-US', { hour: 'numeric', minute: '2-digit', timeZone: el.dataset.tz }).format(new Date()); } catch (e) {}
      });
    }
    tick(); setInterval(tick, 30000);
  }

  /* ---------- copy buttons, back to top ---------- */
  function utilities() {
    $$('[data-copy]').forEach(function (b) {
      on(b, 'click', function () {
        var label = $('[data-copy-label]', b) || $('span', b), was = label ? label.textContent : '';
        var done = function () { if (label) { label.textContent = 'Copied'; setTimeout(function () { label.textContent = was; }, 1400); } };
        if (navigator.clipboard) navigator.clipboard.writeText(b.dataset.copy).then(done, function () {});
      });
    });
    on($('[data-to-top]'), 'click', function () { scrollToY(0, { duration: 2.2 }); });
  }

  /* ---------- work page: filters and list / grid views ---------- */
  function workPage() {
    var scope = $('[data-filter-scope]'); if (!scope) return;
    var btns = $$('[data-filter]', scope), items = $$('[data-cats]', scope), empty = $('[data-filter-empty]', scope);
    var list = $('[data-wlist]', scope), grid = $('[data-wgrid]', scope), vbtns = $$('[data-view]', scope);
    function animateIn(els) { if (motionOK && els.length) g.fromTo(els, { y: 40, opacity: 0 }, { y: 0, opacity: 1, duration: .9, ease: 'power3.out', stagger: .08, clearProps: 'transform,opacity' }); }
    btns.forEach(function (b) {
      on(b, 'click', function () {
        var f = b.dataset.filter, shown = [];
        btns.forEach(function (x) { x.setAttribute('aria-pressed', String(x === b)); });
        items.forEach(function (c) {
          var ok = f === 'all' || c.dataset.cats.split(' ').indexOf(f) > -1;
          c.hidden = !ok; if (ok && c.offsetParent !== null) shown.push(c);
        });
        if (empty) empty.hidden = shown.length > 0;
        animateIn(shown.filter(function (el) { return !el.hidden; }));
        if (ST) ST.refresh();
      });
    });
    function setView(v, animate) {
      if (!list || !grid) return;
      list.hidden = v !== 'list'; grid.hidden = v !== 'grid';
      vbtns.forEach(function (x) { x.setAttribute('aria-pressed', String(x.dataset.view === v)); });
      store.set('z-view', v);
      if (animate) animateIn(v === 'list' ? $$('li:not([hidden])', list) : $$('.wcard:not([hidden])', grid));
      if (ST) ST.refresh();
    }
    vbtns.forEach(function (x) { on(x, 'click', function () { setView(x.dataset.view, true); }); });
    setView(store.get('z-view') || (fine ? 'list' : 'grid'), false);
  }

  /* ---------- buttons fill from where the pointer comes in ---------- */
  function buttonFills() {
    $$('.btn').forEach(function (b) {
      var f = document.createElement('span'); f.className = 'btn-fill'; f.setAttribute('aria-hidden', 'true');
      b.insertBefore(f, b.firstChild);
      var at = function (e) { var r = b.getBoundingClientRect(); b.style.setProperty('--fx', (e.clientX - r.left) + 'px'); b.style.setProperty('--fy', (e.clientY - r.top) + 'px'); };
      on(b, 'mouseenter', at); on(b, 'mouseleave', at);
    });
  }

  /* ---------- cursor dot with labels ---------- */
  function cursor() {
    var c = $('[data-cursor]'), lab = $('[data-cursor-label]');
    if (!c || !fine || reduce) return;
    doc.classList.add('has-dot');
    var x = -100, y = -100, cx = x, cy = y;
    on(window, 'mousemove', function (e) { x = e.clientX; y = e.clientY; c.classList.add('is-on'); }, { passive: true });
    on(document, 'mouseleave', function () { c.classList.remove('is-on'); });
    on(document, 'mouseover', function (e) {
      var t = e.target.closest ? e.target.closest('[data-cursor-text], [data-toss], [data-idcard], a, button') : null;
      var text = t && (t.dataset.cursorText || (t.hasAttribute('data-toss') || t.hasAttribute('data-idcard') ? 'Drag' : ''));
      if (!t && e.target.closest && e.target.closest('[data-doodle-zone]')) text = 'Doodle';
      c.classList.toggle('has-label', !!text);
      c.classList.toggle('is-link', !!t && !text);
      if (text) lab.textContent = text;
      doc.classList.toggle('on-blue-zone', !!(e.target.closest && e.target.closest('.ftr, .cc-blue, .menu')));
    });
    (function loop() {
      cx += (x - cx) * .16; cy += (y - cy) * .16;
      c.style.transform = 'translate3d(' + cx.toFixed(1) + 'px,' + cy.toFixed(1) + 'px,0)';
      requestAnimationFrame(loop);
    })();
  }

  /* ---------- ink trail: the pointer leaves a fading blue stroke on the paper ---------- */
  function inkTrail() {
    var cv = $('[data-ink]'); if (!cv || !fine || reduce || !cv.getContext) return;
    var ctx = cv.getContext('2d'), dpr = Math.min(2, window.devicePixelRatio || 1), pts = [], running = false, LIFE = 750;
    function size() { cv.width = innerWidth * dpr; cv.height = innerHeight * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0); }
    size(); on(window, 'resize', size);
    on(window, 'mousemove', function (e) {
      pts.push({ x: e.clientX, y: e.clientY, t: performance.now() });
      if (pts.length > 60) pts.shift();
      if (!running) { running = true; requestAnimationFrame(draw); }
    }, { passive: true });
    function draw() {
      var now = performance.now();
      while (pts.length && now - pts[0].t > LIFE) pts.shift();
      ctx.clearRect(0, 0, innerWidth, innerHeight);
      if (pts.length < 3) { running = pts.length > 0; if (running) requestAnimationFrame(draw); return; }
      ctx.lineCap = 'round'; ctx.lineJoin = 'round';
      for (var i = 1; i < pts.length - 1; i++) {
        var a = pts[i - 1], b = pts[i], c = pts[i + 1], life = 1 - (now - b.t) / LIFE;
        ctx.beginPath();
        ctx.moveTo((a.x + b.x) / 2, (a.y + b.y) / 2);
        ctx.quadraticCurveTo(b.x, b.y, (b.x + c.x) / 2, (b.y + c.y) / 2);
        ctx.strokeStyle = 'rgba(47, 91, 255,' + (life * .42).toFixed(3) + ')';
        ctx.lineWidth = 1.5 + life * 9;
        ctx.stroke();
      }
      requestAnimationFrame(draw);
    }
  }

  /* ---------- page transition: a curved sheet rises, shows the destination, then lifts ---------- */
  var going = false;
  function go(href, name) {
    var pt = $('[data-pt]'), path = $('[data-pt-path]'), label = $('[data-pt-label]'), rule = $('[data-pt-rule]');
    if (!motionOK || !pt || !path || going) { location.href = href; return; }
    going = true;
    try { sessionStorage.setItem('z-wipe', name); } catch (err) {}
    if (label) label.textContent = name;
    var stage = $('.pt-stage', pt);
    g.set(pt, { visibility: 'visible', backgroundColor: 'transparent' });
    g.set(stage, { opacity: 0, y: 0 }); g.set(rule, { scaleX: 0 });
    g.timeline({ onComplete: function () { location.href = href; } })
      .fromTo(path, { attr: { d: P.hidden } }, { attr: { d: P.rising }, duration: .55, ease: 'power2.in' })
      .to(path, { attr: { d: P.full }, duration: .45, ease: 'power2.out' })
      .to(stage, { opacity: 1, duration: .3 }, .6)
      .from(label, { yPercent: 70, opacity: 0, duration: .7, ease: 'power3.out' }, .6)
      .to(rule, { scaleX: 1, duration: .7, ease: 'power3.inOut' }, .7)
      .to({}, { duration: .12 });
  }
  function transitions() {
    on(window, 'pageshow', function (e) {
      if (!e.persisted) return;
      going = false; doc.classList.remove('wiping');
      var pt = $('[data-pt]'), path = $('[data-pt-path]');
      if (g && pt) { g.set(pt, { visibility: 'hidden' }); g.set(path, { attr: { d: P.hidden } }); }
    });
    on(document, 'click', function (e) {
      var a = e.target.closest ? e.target.closest('a[href]') : null;
      if (!a || e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      if (a.target === '_blank' || a.hasAttribute('download')) return;
      var url; try { url = new URL(a.href, location.href); } catch (err) { return; }
      if (url.origin !== location.origin) return;
      var samePath = url.pathname.replace(/\/+$/, '') === location.pathname.replace(/\/+$/, '');
      if (samePath && url.hash) {
        var t = document.getElementById(decodeURIComponent(url.hash.slice(1)));
        if (t) { e.preventDefault(); if (window.__closeMenu) window.__closeMenu(); scrollToY(t, { offset: -10, duration: 1.8 }); history.replaceState(null, '', url.hash); }
        return;
      }
      if (samePath && !url.hash) { e.preventDefault(); scrollToY(0, { duration: 1.6 }); return; }
      if (!motionOK) return;
      e.preventDefault();
      go(url.href, titleFor(url.pathname));
    });
  }

  /* ---------- text splitting ---------- */
  function textNodes(el) {
    var walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT, null), nodes = [], n;
    while ((n = walker.nextNode())) if (n.nodeValue.trim() && !(n.parentNode.closest && n.parentNode.closest('.stk, svg'))) nodes.push(n);
    return nodes;
  }
  function splitWords(el, cls) {
    var words = [];
    textNodes(el).forEach(function (node) {
      var frag = document.createDocumentFragment();
      node.nodeValue.split(/(\s+)/).forEach(function (part) {
        if (!part) return;
        if (/^\s+$/.test(part)) { frag.appendChild(document.createTextNode(part)); return; }
        var s = document.createElement('span'); s.className = cls; s.textContent = part; frag.appendChild(s); words.push(s);
      });
      node.parentNode.replaceChild(frag, node);
    });
    return words;
  }
  // Wrap each word in a clipping mask so it can rise into view.
  function splitRise(el) {
    if (el.__rise) return el.__rise;
    var inner = splitWords(el, 'rw-in').map(function (w) {
      var m = document.createElement('span'); m.className = 'rw'; w.parentNode.insertBefore(m, w); m.appendChild(w); return w;
    });
    el.__rise = inner.concat($$('.stk', el));
    return el.__rise;
  }

  /* ---------- motion (GSAP) ---------- */
  function motion() {
    if (!motionOK) { finishCovers(); return; }
    if (window.__safety) clearTimeout(window.__safety);
    g.registerPlugin(ST);
    if (window.DrawSVGPlugin) g.registerPlugin(window.DrawSVGPlugin);
    if (window.Draggable) g.registerPlugin(window.Draggable);
    if (window.InertiaPlugin) g.registerPlugin(window.InertiaPlugin);
    var hasDraw = !!window.DrawSVGPlugin;
    doc.classList.add('motion');

    // smooth, slightly slower scrolling on fine pointers
    if (fine && window.Lenis) {
      lenis = new window.Lenis({ lerp: .075, wheelMultiplier: .9 });
      lenis.on('scroll', ST.update);
      g.ticker.add(function (t) { lenis.raf(t * 1000); });
      g.ticker.lagSmoothing(0);
    }

    // ---- first screen: build it paused so its start state is set before the covers lift ----
    var heroTl = g.timeline({ paused: true });
    var hero = $('[data-hero]');
    var firstScreen = hero || $('main > section, main > article > header');
    if (hero) {
      heroTl.from($$('.hero-title .ln-in', hero), { yPercent: 108, opacity: 0, rotation: 3, duration: 1.5, ease: 'power4.out', stagger: .13 }, 0)
        .from($$('[data-hero-item]', hero), { y: 30, opacity: 0, duration: 1.2, ease: 'power3.out', stagger: .12 }, .35)
        .from($$('.toss', hero), { scale: .2, opacity: 0, rotation: '-=30', duration: 1.1, ease: 'back.out(2)', stagger: .09 }, .6)
        .from($$('.hero-title .stk', hero), { scale: .4, rotation: '-=16', duration: 1.1, ease: 'back.out(2.4)', stagger: .14 }, .5)
        .from($$('.badge-rot, .hand-drag, .scroll-hint', hero), { opacity: 0, y: 24, duration: 1.1, ease: 'power3.out', stagger: .14 }, 1);
    } else if (firstScreen) {
      var riseH = $$('[data-rise]', firstScreen);
      riseH.forEach(function (h) { heroTl.from(splitRise(h), { yPercent: 110, opacity: 0, duration: 1.3, ease: 'power4.out', stagger: .08 }, 0); });
      heroTl.from($$('.label, .back, .lead, .cs-lead, .cs-meta, .btn-row, .monogram', firstScreen), { y: 40, opacity: 0, duration: 1.2, ease: 'power3.out', stagger: .1 }, .25);
    }
    if (hasDraw && firstScreen) {
      var heroPaths = $$('path[data-draw]', firstScreen);
      if (heroPaths.length) heroTl.fromTo(heroPaths, { drawSVG: '0%' }, { drawSVG: '100%', duration: 1.8, ease: 'power2.inOut', stagger: .16 }, .8);
    }
    doc.classList.add('ready');

    // ---- intro, arriving transition, or straight in ----
    var intro = $('[data-intro]'), pt = $('[data-pt]'), ptPath = $('[data-pt-path]');
    if (doc.classList.contains('has-intro') && intro) {
      var words = $$('[data-intro-rail] span', intro), rail = $('[data-intro-rail]', intro);
      var idEl = $('[data-intro-id]', intro), name = $('[data-intro-name]', intro), sub = $('[data-intro-sub]', intro);
      var count = $('[data-intro-count]', intro), ibar = $('[data-intro-bar]', intro), rule = $('[data-intro-rule]', intro);
      var cnt = { v: 0 };
      if (lenis) lenis.stop();
      var itl = g.timeline({ onComplete: function () { doc.classList.remove('has-intro'); g.set(intro, { clearProps: 'all' }); if (lenis) lenis.start(); scrolly(); ST.refresh(); } });
      itl.to(cnt, { v: 100, duration: 3.3, ease: 'power2.inOut', onUpdate: function () { count.textContent = String(Math.round(cnt.v)).padStart(3, '0'); ibar.style.transform = 'scaleX(' + (cnt.v / 100).toFixed(3) + ')'; } }, 0)
        .from(rail, { yPercent: 30, opacity: 0, duration: .7, ease: 'power3.out' }, 0);
      for (var k = 1; k < words.length; k++) itl.to(words, { yPercent: -100 * k, duration: .6, ease: 'power3.inOut' }, .5 + (k - 1) * .65);
      itl.to(rail, { yPercent: -50, opacity: 0, duration: .45, ease: 'power2.in' }, 2.55)
        .set(idEl, { opacity: 1 }, 2.85)
        .from($$('.ltr, .intro-dot', name), { yPercent: 120, duration: 1, ease: 'power4.out', stagger: .07 }, 2.85)
        .to(rule, { scaleX: 1, duration: 1, ease: 'power3.inOut' }, 3.1)
        .to(sub, { opacity: 1, duration: .6 }, 3.35)
        .to([count, ibar], { opacity: 0, duration: .4 }, 3.6)
        .to(intro, { yPercent: -100, borderBottomLeftRadius: '50% 22vh', borderBottomRightRadius: '50% 22vh', duration: 1.2, ease: 'power4.inOut' }, 3.95)
        .add(function () { heroTl.play(); }, 4.5);
      on(intro, 'click', function () { itl.timeScale(4); });
    } else if (doc.classList.contains('wiping') && pt && ptPath) {
      var stage = $('.pt-stage', pt);
      g.set(pt, { visibility: 'visible', backgroundColor: 'transparent' });
      g.set(ptPath, { attr: { d: P.fullTop } }); g.set(stage, { opacity: 1 });
      doc.classList.remove('wiping');
      g.timeline({ onComplete: function () { g.set(pt, { visibility: 'hidden' }); g.set(ptPath, { attr: { d: P.hidden } }); g.set(stage, { clearProps: 'all' }); } })
        .to(stage, { opacity: 0, y: -40, duration: .6, ease: 'power2.in' }, .25)
        .to(ptPath, { attr: { d: P.lifting }, duration: .6, ease: 'power2.in' }, .5)
        .to(ptPath, { attr: { d: P.gone }, duration: .55, ease: 'power2.out' })
        .add(function () { heroTl.play(); }, .85);
      scrolly();
    } else {
      finishCovers();
      heroTl.play();
      scrolly();
    }

    // Scroll-driven setup waits until any cover is gone, so trigger positions are measured on the real page.
    function scrolly() {
      var mm = g.matchMedia();

      // ---- doodles outside the first screen draw in as they arrive ----
      if (hasDraw) {
        $$('path[data-draw]').forEach(function (p) {
          if (firstScreen && firstScreen.contains(p)) return;
          if (p.closest('.menu')) return;
          g.fromTo(p, { drawSVG: '0%' }, { drawSVG: '100%', duration: 1.7, ease: 'power2.inOut', scrollTrigger: { trigger: p.closest('svg'), start: 'top 88%', once: true } });
        });
      }

      // ---- headings: words rise out of a mask, stickers pop ----
      $$('[data-rise]').forEach(function (h) {
        if (firstScreen && firstScreen.contains(h)) return;
        var parts = splitRise(h);
        g.from(parts, { yPercent: 110, opacity: 0, duration: 1.3, ease: 'power4.out', stagger: .08, scrollTrigger: { trigger: h, start: 'top 88%', once: true } });
      });

      // ---- cards and rows fade up (only those below the fold) ----
      var reveal = $$('.wcard, .feat, .pr, .tb-group, .note, .svc, .more-list li, .chn, .cc, .team-list li, .cs-extra .shot, .wlist li, .swatch, .pal-bar').filter(function (el) {
        return el.getBoundingClientRect().top > window.innerHeight;
      });
      if (reveal.length) {
        g.set(reveal, { y: 60, opacity: 0 });
        ST.batch(reveal, { start: 'top 92%', once: true, onEnter: function (els) { g.to(els, { y: 0, opacity: 1, duration: 1.25, ease: 'power3.out', stagger: .12, clearProps: 'transform,opacity' }); } });
      }

      // ---- colour-in paragraphs ----
      $$('[data-fill]').forEach(function (el) {
        var words = splitWords(el, 'fill-word'); if (!words.length) return;
        el.classList.add('has-fill');
        var paint = function (p) { var k = Math.round(p * words.length); for (var i = 0; i < words.length; i++) words[i].classList.toggle('on', i < k); };
        var fst = ST.create({ trigger: el, start: 'top 85%', end: 'bottom 40%', onUpdate: function (s) { paint(s.progress); } });
        paint(fst.progress);
      });

      // ---- rotating badge turns with the scroll ----
      var badge = $('[data-badge]');
      if (badge) g.to(badge, { rotation: 540, ease: 'none', transformOrigin: '50% 50%', scrollTrigger: { trigger: document.body, start: 0, end: 'max', scrub: 1 } });

      // ---- ribbons: speed up with scroll speed and flip direction when you scroll back up ----
      var tracks = $$('.ribbon-track');
      if (tracks.length) {
        doc.classList.add('js-ribbons');
        var vel = 0, dirSign = 1, state = tracks.map(function (t, i) { return { el: t, x: i ? -25 : 0, dir: t.classList.contains('rev') ? 1 : -1 }; });
        ST.create({ trigger: document.body, start: 0, end: 'max', onUpdate: function (s) { vel = s.getVelocity(); if (Math.abs(vel) > 30) dirSign = vel < 0 ? -1 : 1; } });
        g.ticker.add(function (time, dt) {
          vel *= .9;
          var boost = 1 + Math.min(Math.abs(vel) / 500, 7);
          state.forEach(function (s) {
            s.x += s.dir * dirSign * .011 * (dt / 16.67) * boost;
            if (s.x <= -50) s.x += 50; if (s.x > 0) s.x -= 50;
            g.set(s.el, { xPercent: s.x });
          });
        });
      }

      // ---- selected work: a pinned sideways run on wide screens, cards lean with your speed ----
      var hs = $('[data-hs]');
      if (hs) {
        var track = $('[data-hs-track]', hs), vp = $('[data-hs-viewport]', hs), bar = $('[data-hs-bar]', hs), idx = $('[data-hs-idx]', hs);
        var cards = $$('.hs-card', hs), n = cards.length;
        var setIdx = function (p) { if (idx) idx.textContent = String(Math.min(n, Math.floor(p * n) + 1)).padStart(2, '0'); if (bar) bar.style.transform = 'scaleX(' + (.05 + .95 * p).toFixed(3) + ')'; };
        mm.add('(min-width: 901px)', function () {
          hs.classList.add('is-pinned'); vp.scrollLeft = 0;
          var dist = function () { return Math.max(0, track.scrollWidth - doc.clientWidth); };
          var skewTo = g.quickTo(track, 'skewX', { duration: .8, ease: 'power3.out' });
          var settle = g.delayedCall(.18, function () { skewTo(0); }).pause();
          var tw = g.to(track, {
            x: function () { return -dist(); }, ease: 'none',
            scrollTrigger: {
              trigger: hs, start: function () { return hs.offsetHeight > window.innerHeight ? 'bottom bottom' : 'top top'; },
              end: function () { return '+=' + Math.round(dist() * 1.25); }, pin: true, scrub: 1.2, invalidateOnRefresh: true, anticipatePin: 1,
              onUpdate: function (s) { setIdx(s.progress); skewTo(g.utils.clamp(-6, 6, s.getVelocity() / -320)); settle.restart(true); },
            },
          });
          cards.forEach(function (c) {
            var art = $('.art', c);
            if (art) g.fromTo(art, { rotation: 2.5 }, { rotation: -2.5, ease: 'none', scrollTrigger: { trigger: c, containerAnimation: tw, start: 'left right', end: 'right left', scrub: true } });
          });
          return function () { hs.classList.remove('is-pinned'); g.set(track, { clearProps: 'transform' }); };
        });
        mm.add('(max-width: 900px)', function () {
          var onS = function () { var max = vp.scrollWidth - vp.clientWidth; setIdx(max > 0 ? vp.scrollLeft / max : 0); };
          vp.addEventListener('scroll', onS, { passive: true });
          return function () { vp.removeEventListener('scroll', onS); };
        });
      }

      // ---- case study: keep scrolling past the end to open the next project ----
      var next = $('[data-next]');
      if (next) {
        mm.add('(min-width: 901px)', function () {
          var link = $('[data-next-link]', next), fired = false;
          next.classList.add('is-armed');
          var st = ST.create({
            trigger: next, start: 'top top', end: function () { return '+=' + Math.round(window.innerHeight * .9); }, pin: true, invalidateOnRefresh: true,
            onUpdate: function (s) {
              next.style.setProperty('--np', s.progress.toFixed(3));
              next.classList.toggle('is-full', s.progress > .55);
              if (s.progress < .9) fired = false;
              if (s.progress > .995 && !fired && !going && link) { fired = true; go(link.href, titleFor(new URL(link.href).pathname)); }
            },
          });
          return function () { next.classList.remove('is-armed', 'is-full'); next.style.removeProperty('--np'); st.kill(); };
        });
      }

      // ---- draggable things (desktop pointers): tool stickers, the ID card, the card pile ----
      if (fine && window.Draggable) {
        mm.add('(min-width: 901px)', function () {
          doc.classList.add('can-drag');
          var made = [];
          var play = $('[data-play]');
          if (play) made = made.concat(window.Draggable.create($$('[data-toss]', play), {
            type: 'x,y', bounds: play, inertia: !!window.InertiaPlugin, edgeResistance: .7, zIndexBoost: true,
            onPress: function () { g.to(this.target, { scale: 1.12, duration: .3 }); },
            onRelease: function () { g.to(this.target, { scale: 1, duration: .6, ease: 'back.out(3)' }); },
          }));
          $$('[data-idcard]').forEach(function (card) {
            var base = g.getProperty(card, 'rotation');
            made = made.concat(window.Draggable.create(card, {
              type: 'x,y', bounds: { minX: -140, maxX: 140, minY: -40, maxY: 140 }, edgeResistance: .85,
              onDrag: function () { g.set(card, { rotation: base + this.x * .16 }); },
              onRelease: function () { g.to(card, { x: 0, y: 0, rotation: base, duration: 2.2, ease: 'elastic.out(1, .28)' }); },
            }));
          });
          var pile = $('[data-pile]');
          if (pile) made = made.concat(window.Draggable.create($$('[data-pile-card]', pile), {
            type: 'x,y', bounds: pile, inertia: !!window.InertiaPlugin, edgeResistance: .6, zIndexBoost: true, dragClickables: true, minimumMovement: 6,
            onPress: function () { g.to(this.target, { scale: 1.05, duration: .35, ease: 'power3.out' }); },
            onRelease: function () { g.to(this.target, { scale: 1, duration: .6, ease: 'back.out(2.4)' }); },
            onDrag: function () { g.to(this.target, { rotation: g.utils.clamp(-14, 14, this.deltaX * .8), duration: .5 }); },
          }));
          return function () { doc.classList.remove('can-drag'); made.forEach(function (d) { d.kill(); }); };
        });
      }

      // ---- 3D tilt on project art ----
      if (fine) {
        $$('.hs-card, .wcard').forEach(function (card) {
          var art = $('.art', card); if (!art) return;
          var rx = g.quickTo(art, 'rotationX', { duration: .9, ease: 'power3.out' }), ry = g.quickTo(art, 'rotationY', { duration: .9, ease: 'power3.out' });
          on(card, 'mousemove', function (e) {
            var r = art.getBoundingClientRect();
            ry(((e.clientX - r.left) / r.width - .5) * 12); rx(-((e.clientY - r.top) / r.height - .5) * 9);
          });
          on(card, 'mouseleave', function () { rx(0); ry(0); });
        });
      }

      // ---- work list: a preview that floats after the pointer and leans with its speed ----
      var wprev = $('[data-wprev]');
      if (wprev && fine) {
        var imgs = $$('[data-wprev-img]', wprev), lastX = 0, shown = false;
        g.set(wprev, { xPercent: -50, yPercent: -50, scale: .6 });
        var xTo = g.quickTo(wprev, 'x', { duration: .8, ease: 'power3.out' }), yTo = g.quickTo(wprev, 'y', { duration: .8, ease: 'power3.out' }), rTo = g.quickTo(wprev, 'rotation', { duration: 1, ease: 'power3.out' });
        on(window, 'mousemove', function (e) { xTo(e.clientX); yTo(e.clientY); rTo(g.utils.clamp(-14, 14, (e.clientX - lastX) * .7)); lastX = e.clientX; }, { passive: true });
        $$('.wrow').forEach(function (row) {
          on(row, 'mouseenter', function () {
            imgs.forEach(function (im) { im.classList.toggle('on', im.dataset.wprevImg === row.dataset.preview); });
            if (!shown) { shown = true; g.to(wprev, { opacity: 1, scale: 1, duration: .7, ease: 'power3.out', overwrite: 'auto' }); }
          });
        });
        on($('[data-wlist]'), 'mouseleave', function () { shown = false; g.to(wprev, { opacity: 0, scale: .6, duration: .6, ease: 'power3.out', overwrite: 'auto' }); });
      }

      // ---- hero: click (or tap) to leave a doodle ----
      var zone = $('[data-doodle-zone]');
      if (zone && hasDraw) {
        var stamps = [];
        on(zone, 'click', function (e) {
          if (e.target.closest('a, button, [data-toss], .badge-rot')) return;
          var r = zone.getBoundingClientRect(), sh = SHAPES[Math.floor(Math.random() * SHAPES.length)];
          var w = 50 + Math.random() * 70, svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg'), path = document.createElementNS('http://www.w3.org/2000/svg', 'path');
          svg.setAttribute('viewBox', sh[0]); svg.setAttribute('class', 'stamp'); svg.setAttribute('aria-hidden', 'true');
          svg.style.width = w + 'px'; svg.style.left = (e.clientX - r.left - w / 2) + 'px'; svg.style.top = (e.clientY - r.top - w / 2) + 'px';
          path.setAttribute('d', sh[1]); path.style.stroke = INK[Math.floor(Math.random() * INK.length)];
          svg.appendChild(path); zone.appendChild(svg); stamps.push(svg);
          if (stamps.length > 14) { var old = stamps.shift(); if (old.parentNode) old.parentNode.removeChild(old); }
          g.set(svg, { rotation: Math.random() * 50 - 25 });
          g.fromTo(path, { drawSVG: '0%' }, { drawSVG: '100%', duration: 1.1, ease: 'power2.inOut' });
          g.to(svg, { opacity: 0, scale: .8, duration: .9, delay: 3.2, ease: 'power2.in', onComplete: function () { if (svg.parentNode) svg.parentNode.removeChild(svg); stamps = stamps.filter(function (x) { return x !== svg; }); } });
        });
      }

      // ---- magnetic buttons ----
      if (fine) {
        $$('[data-magnet]').forEach(function (b) {
          on(b, 'mousemove', function (e) {
            var r = b.getBoundingClientRect();
            g.to(b, { x: (e.clientX - r.left - r.width / 2) * .22, y: (e.clientY - r.top - r.height / 2) * .32, duration: .6, ease: 'power3.out' });
          });
          on(b, 'mouseleave', function () { g.to(b, { x: 0, y: 0, duration: 1.2, ease: 'elastic.out(1, .4)' }); });
        });
      }

      // ---- footer wordmark rises letter by letter ----
      var word = $('[data-ftr-word]');
      if (word) g.from($$('.ltr', word), { yPercent: 100, rotation: 8, duration: 1.4, ease: 'power4.out', stagger: .09, scrollTrigger: { trigger: word, start: 'top 96%', once: true } });

      // ---- jump to a hash after load (Lenis owns scrolling) ----
      if (location.hash) {
        var target = document.getElementById(decodeURIComponent(location.hash.slice(1)));
        if (target) setTimeout(function () { ST.refresh(); scrollToY(target, { immediate: true, offset: -10 }); }, 120);
      }
      if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { ST.refresh(); });
      on(window, 'load', function () { ST.refresh(); });
    }
  }

  function init() {
    header(); progress(); menu(); scramble(); clocks(); utilities(); workPage(); buttonFills(); cursor(); inkTrail(); transitions();
    try { motion(); } catch (e) { finishCovers(); if (window.console) console.error(e); }
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
