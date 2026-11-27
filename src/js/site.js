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
    function onScroll() {
      var y = window.scrollY;
      if (doc.classList.contains('menu-open')) { hdr.classList.remove('is-hidden'); last = y; return; }
      if (y > last + 6 && y > 160) hdr.classList.add('is-hidden');
      else if (y < last - 6 || y < 160) hdr.classList.remove('is-hidden');
      last = y;
    }
    on(window, 'scroll', onScroll, { passive: true });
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
      if (open && motionOK) g.fromTo($$('.menu-nav a span', m), { yPercent: 110, opacity: 0 }, { yPercent: 0, opacity: 1, duration: .7, ease: 'power4.out', stagger: .06, delay: .15 });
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
          span.textContent = text.split('').map(function (c, i) { return (i < f / 2 || c === ' ') ? text[i] : chars[Math.floor(Math.random() * chars.length)]; }).join('');
          f++;
          if (f / 2 >= text.length) { clearInterval(timer); span.textContent = text; }
        }, 28);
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
        var label = $('span', b), was = label ? label.textContent : '';
        var done = function () { if (label) { label.textContent = 'Copied'; setTimeout(function () { label.textContent = was; }, 1400); } };
        if (navigator.clipboard) navigator.clipboard.writeText(b.dataset.copy).then(done, function () {});
      });
    });
    on($('[data-to-top]'), 'click', function () { scrollToY(0, { duration: 1.6 }); });
  }

  /* ---------- work filters ---------- */
  function filters() {
    var scope = $('[data-filter-scope]'); if (!scope) return;
    var btns = $$('[data-filter]', scope), cards = $$('[data-cats]', scope), empty = $('[data-filter-empty]', scope);
    btns.forEach(function (b) {
      on(b, 'click', function () {
        var f = b.dataset.filter, shown = [];
        btns.forEach(function (x) { x.setAttribute('aria-pressed', String(x === b)); });
        cards.forEach(function (c) {
          var ok = f === 'all' || c.dataset.cats.split(' ').indexOf(f) > -1;
          c.hidden = !ok; if (ok) shown.push(c);
        });
        if (empty) empty.hidden = shown.length > 0;
        if (motionOK) { g.fromTo(shown, { y: 30, opacity: 0 }, { y: 0, opacity: 1, duration: .6, ease: 'power3.out', stagger: .06, clearProps: 'transform,opacity' }); ST.refresh(); }
      });
    });
  }

  /* ---------- cursor ---------- */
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
      c.classList.toggle('has-label', !!text);
      c.classList.toggle('is-link', !!t && !text);
      if (text) lab.textContent = text;
      doc.classList.toggle('on-blue-zone', !!(e.target.closest && e.target.closest('.ftr, .cc-blue, .menu')));
    });
    (function loop() {
      cx += (x - cx) * .2; cy += (y - cy) * .2;
      c.style.transform = 'translate3d(' + cx.toFixed(1) + 'px,' + cy.toFixed(1) + 'px,0)';
      requestAnimationFrame(loop);
    })();
  }

  /* ---------- page wipe between pages ---------- */
  function transitions() {
    var wipe = $('[data-wipe]'), label = $('[data-wipe-label]');
    on(window, 'pageshow', function (e) {
      if (e.persisted && wipe) { if (g) g.set(wipe, { y: 0, yPercent: 101, visibility: 'hidden' }); doc.classList.remove('wiping'); }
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
        if (t) { e.preventDefault(); if (window.__closeMenu) window.__closeMenu(); scrollToY(t, { offset: -10, duration: 1.4 }); history.replaceState(null, '', url.hash); }
        return;
      }
      if (samePath && !url.hash) { e.preventDefault(); scrollToY(0, { duration: 1.2 }); return; }
      if (!motionOK || !wipe) return;
      e.preventDefault();
      var name = titleFor(url.pathname);
      try { sessionStorage.setItem('z-wipe', name); } catch (err) {}
      if (label) label.textContent = name;
      g.fromTo(wipe, { y: 0, yPercent: 101, visibility: 'visible' }, { yPercent: 0, duration: .6, ease: 'power4.inOut', onComplete: function () { location.href = url.href; } });
    });
  }

  /* ---------- split text into words for colour-in paragraphs ---------- */
  function splitWords(el) {
    var walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT, null), nodes = [], n;
    while ((n = walker.nextNode())) if (n.nodeValue.trim()) nodes.push(n);
    var words = [];
    nodes.forEach(function (node) {
      var frag = document.createDocumentFragment();
      node.nodeValue.split(/(\s+)/).forEach(function (part) {
        if (!part) return;
        if (/^\s+$/.test(part)) { frag.appendChild(document.createTextNode(part)); return; }
        var s = document.createElement('span'); s.className = 'fill-word'; s.textContent = part; frag.appendChild(s); words.push(s);
      });
      node.parentNode.replaceChild(frag, node);
    });
    return words;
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

    // smooth scroll on fine pointers
    if (fine && window.Lenis) {
      lenis = new window.Lenis({ lerp: .1, wheelMultiplier: 1 });
      lenis.on('scroll', ST.update);
      g.ticker.add(function (t) { lenis.raf(t * 1000); });
      g.ticker.lagSmoothing(0);
    }

    // ---- first screen: build it paused so its start state is set before the covers lift ----
    var heroTl = g.timeline({ paused: true });
    var hero = $('[data-hero]');
    if (hero) {
      heroTl.from($$('.hero-title .ln-in', hero), { yPercent: 105, opacity: 0, rotation: 2, duration: 1.05, ease: 'power4.out', stagger: .09 }, 0)
        .from($$('[data-hero-item]', hero), { y: 26, opacity: 0, duration: .8, ease: 'power3.out', stagger: .08 }, .25)
        .from($$('.toss', hero), { scale: .2, opacity: 0, rotation: '-=25', duration: .8, ease: 'back.out(2.2)', stagger: .06 }, .4)
        .from($$('.hero-title .stk', hero), { scale: .5, rotation: '-=14', duration: .8, ease: 'back.out(2.6)', stagger: .1 }, .35)
        .from($$('.badge-rot, .hand-drag, .scroll-hint', hero), { opacity: 0, y: 20, duration: .8, ease: 'power3.out', stagger: .1 }, .7);
    } else {
      var first = $('main > section, main > article > header');
      if (first) {
        heroTl.from($$('.label, .back, [data-rise], .display, .lead, .cs-lead, .cs-meta, .btn-row, .monogram', first), { y: 40, opacity: 0, duration: .9, ease: 'power3.out', stagger: .07 }, 0)
          .from($$('.stk', first), { scale: .5, rotation: '-=14', duration: .8, ease: 'back.out(2.6)', stagger: .1 }, .3);
      }
    }
    var firstScreen = hero || $('main > section, main > article > header');
    if (hasDraw && firstScreen) {
      var heroPaths = $$('path[data-draw]', firstScreen);
      if (heroPaths.length) heroTl.fromTo(heroPaths, { drawSVG: '0%' }, { drawSVG: '100%', duration: 1.3, ease: 'power2.inOut', stagger: .12 }, .55);
    }
    doc.classList.add('ready');

    // ---- intro or arriving wipe, then the first screen plays ----
    var intro = $('[data-intro]'), wipe = $('[data-wipe]');
    if (doc.classList.contains('has-intro') && intro) {
      var words = $$('[data-intro-rail] span', intro), rail = $('[data-intro-rail]', intro);
      var name = $('[data-intro-name]', intro), sub = $('[data-intro-sub]', intro);
      if (lenis) lenis.stop();
      var itl = g.timeline({ onComplete: function () { doc.classList.remove('has-intro'); g.set(intro, { clearProps: 'all' }); if (lenis) lenis.start(); scrolly(); ST.refresh(); } });
      itl.from(rail, { yPercent: 40, opacity: 0, duration: .45, ease: 'power3.out' });
      for (var k = 1; k < words.length; k++) itl.to(words, { yPercent: -100 * k, duration: .4, ease: 'power3.inOut' }, '+=.08');
      itl.to(rail, { opacity: 0, yPercent: -40, duration: .3, ease: 'power2.in' }, '+=.25')
        .set(name, { opacity: 1 })
        .from($$('.ltr, .intro-dot', name), { yPercent: 120, duration: .65, ease: 'power4.out', stagger: .045 })
        .to(sub, { opacity: 1, duration: .35 }, '-=.35')
        .to(intro, { yPercent: -100, borderBottomLeftRadius: '50% 18vh', borderBottomRightRadius: '50% 18vh', duration: .85, ease: 'power4.inOut' }, '+=.25')
        .add(function () { heroTl.play(); }, '-=.45');
      on(intro, 'click', function () { itl.timeScale(4); });
    } else if (doc.classList.contains('wiping') && wipe) {
      g.set(wipe, { y: 0, yPercent: 0, visibility: 'visible' });
      doc.classList.remove('wiping');
      g.to(wipe, { yPercent: -101, duration: .75, ease: 'power4.inOut', delay: .12, onComplete: function () { g.set(wipe, { yPercent: 101, visibility: 'hidden' }); } });
      g.delayedCall(.45, function () { heroTl.play(); });
      scrolly();
    } else {
      finishCovers();
      heroTl.play();
      scrolly();
    }

    // Scroll-driven setup waits until any cover is gone, so trigger positions are measured on the real page.
    function scrolly() {
      // ---- doodles outside the first screen draw in as they arrive ----
      if (hasDraw) {
        $$('path[data-draw]').forEach(function (p) {
          if (firstScreen && firstScreen.contains(p)) return;
          if (p.closest('.menu')) return;
          g.fromTo(p, { drawSVG: '0%' }, { drawSVG: '100%', duration: 1.2, ease: 'power2.inOut', scrollTrigger: { trigger: p.closest('svg'), start: 'top 88%', once: true } });
        });
      }

      // ---- headings rise, stickers pop ----
      $$('[data-rise]').forEach(function (h) {
        if (firstScreen && firstScreen.contains(h)) return;
        var tl = g.timeline({ scrollTrigger: { trigger: h, start: 'top 88%', once: true } });
        tl.from(h, { yPercent: 25, opacity: 0, duration: .9, ease: 'power3.out' });
        var st = $$('.stk', h);
        if (st.length) tl.from(st, { scale: .5, rotation: '-=14', duration: .8, ease: 'back.out(2.6)' }, .2);
      });

      // ---- cards and rows fade up (only those below the fold) ----
      var reveal = $$('.wcard, .feat, .pr, .tb-group, .note, .svc, .more-list li, .chn, .cc, .team-list li, .cs-extra .shot').filter(function (el) {
        return el.getBoundingClientRect().top > window.innerHeight;
      });
      if (reveal.length) {
        g.set(reveal, { y: 50, opacity: 0 });
        ST.batch(reveal, { start: 'top 92%', once: true, onEnter: function (els) { g.to(els, { y: 0, opacity: 1, duration: .9, ease: 'power3.out', stagger: .08, clearProps: 'transform,opacity' }); } });
      }

      // ---- colour-in paragraphs ----
      $$('[data-fill]').forEach(function (el) {
        var words = splitWords(el); if (!words.length) return;
        el.classList.add('has-fill');
        var paint = function (p) { var k = Math.round(p * words.length); for (var i = 0; i < words.length; i++) words[i].classList.toggle('on', i < k); };
        var fst = ST.create({ trigger: el, start: 'top 82%', end: 'bottom 48%', onUpdate: function (s) { paint(s.progress); } });
        paint(fst.progress);
      });

      // ---- rotating badge speeds with scroll ----
      var badge = $('[data-badge]');
      if (badge) g.to(badge, { rotation: 540, ease: 'none', transformOrigin: '50% 50%', scrollTrigger: { trigger: document.body, start: 0, end: 'max', scrub: .6 } });

      var mm = g.matchMedia();

      // ---- selected work: a pinned horizontal run on wide screens ----
      var hs = $('[data-hs]');
      if (hs) {
        var track = $('[data-hs-track]', hs), vp = $('[data-hs-viewport]', hs), bar = $('[data-hs-bar]', hs), idx = $('[data-hs-idx]', hs);
        var cards = $$('.hs-card', hs), n = cards.length;
        var setIdx = function (p) { if (idx) idx.textContent = String(Math.min(n, Math.floor(p * n) + 1)).padStart(2, '0'); if (bar) bar.style.transform = 'scaleX(' + (.05 + .95 * p).toFixed(3) + ')'; };
        mm.add('(min-width: 901px)', function () {
          hs.classList.add('is-pinned'); vp.scrollLeft = 0;
          var dist = function () { return Math.max(0, track.scrollWidth - doc.clientWidth); };
          var tw = g.to(track, {
            x: function () { return -dist(); }, ease: 'none',
            scrollTrigger: {
              trigger: hs, start: function () { return hs.offsetHeight > window.innerHeight ? 'bottom bottom' : 'top top'; },
              end: function () { return '+=' + dist(); }, pin: true, scrub: .8, invalidateOnRefresh: true, anticipatePin: 1,
              onUpdate: function (s) { setIdx(s.progress); },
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

      // ---- draggable stickers and ID card (desktop pointers) ----
      if (fine && window.Draggable) {
        mm.add('(min-width: 901px)', function () {
          doc.classList.add('can-drag');
          var play = $('[data-play]');
          var dr = play ? window.Draggable.create($$('[data-toss]', play), {
            type: 'x,y', bounds: play, inertia: !!window.InertiaPlugin, edgeResistance: .7, zIndexBoost: true,
            onPress: function () { g.to(this.target, { scale: 1.1, duration: .2 }); },
            onRelease: function () { g.to(this.target, { scale: 1, duration: .35, ease: 'back.out(3)' }); },
          }) : [];
          var cardsDr = [];
          $$('[data-idcard]').forEach(function (card) {
            var base = g.getProperty(card, 'rotation');
            cardsDr = cardsDr.concat(window.Draggable.create(card, {
              type: 'x,y', bounds: { minX: -140, maxX: 140, minY: -40, maxY: 140 }, edgeResistance: .85,
              onDrag: function () { g.set(card, { rotation: base + this.x * .16 }); },
              onRelease: function () { g.to(card, { x: 0, y: 0, rotation: base, duration: 1.8, ease: 'elastic.out(1, .28)' }); },
            }));
          });
          return function () { doc.classList.remove('can-drag'); dr.concat(cardsDr).forEach(function (d) { d.kill(); }); };
        });
      }

      // ---- magnetic buttons ----
      if (fine) {
        $$('[data-magnet]').forEach(function (b) {
          on(b, 'mousemove', function (e) {
            var r = b.getBoundingClientRect();
            g.to(b, { x: (e.clientX - r.left - r.width / 2) * .22, y: (e.clientY - r.top - r.height / 2) * .32, duration: .4, ease: 'power3.out' });
          });
          on(b, 'mouseleave', function () { g.to(b, { x: 0, y: 0, duration: .9, ease: 'elastic.out(1, .4)' }); });
        });
      }

      // ---- footer wordmark rises letter by letter ----
      var word = $('[data-ftr-word]');
      if (word) g.from($$('.ltr', word), { yPercent: 100, rotation: 8, duration: 1, ease: 'power4.out', stagger: .06, scrollTrigger: { trigger: word, start: 'top 96%', once: true } });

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
    header(); menu(); scramble(); clocks(); utilities(); filters(); cursor(); transitions();
    try { motion(); } catch (e) { finishCovers(); if (window.console) console.error(e); }
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
