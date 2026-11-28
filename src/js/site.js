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
  var lenis = null, going = false;
  var store = {
    get: function (k) { try { return localStorage.getItem(k); } catch (e) { return null; } },
    set: function (k, v) { try { localStorage.setItem(k, v); } catch (e) {} },
  };

  /* ---------- helpers ---------- */
  function finishCovers() { doc.classList.remove('has-intro', 'wiping'); doc.classList.add('ready'); }
  function titleFor(path) {
    var map = {};
    try { map = JSON.parse(($('[data-titles]') || {}).textContent || '{}'); } catch (e) {}
    path = path.replace(/\/+$/, '') || '/';
    if (map[path]) return map[path];
    var last = path.split('/').filter(Boolean).pop() || 'Home';
    return last.replace(/-/g, ' ');
  }
  function scrollToY(target, opts) {
    if (lenis) lenis.scrollTo(target, opts || {});
    else if (typeof target === 'number') window.scrollTo({ top: target, behavior: reduce ? 'auto' : 'smooth' });
    else if (target && target.scrollIntoView) target.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth' });
  }

  /* ---------- dark mode ---------- */
  function theme() {
    var isDark = function () { return doc.getAttribute('data-theme') === 'dark'; };
    function label() {
      var d = isDark();
      $$('[data-mode-label]').forEach(function (l) { l.textContent = d ? 'Light mode' : 'Dark mode'; });
      $$('[data-mode-toggle]').forEach(function (b) { b.setAttribute('aria-pressed', String(d)); });
    }
    label();
    $$('[data-mode-toggle]').forEach(function (b) {
      on(b, 'click', function () {
        var next = isDark() ? 'light' : 'dark';
        doc.setAttribute('data-theme', next); store.set('z-theme', next); label();
      });
    });
  }

  /* ---------- monospace labels scramble on hover ---------- */
  function scramble() {
    if (reduce) return;
    var chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
    $$('[data-scramble]').forEach(function (el) {
      var timer = null;
      on(el, 'mouseenter', function () {
        var t = $('[data-mode-label], [data-menu-label]', el) || el;
        if (t.children.length) return;
        var text = t.dataset.text || t.textContent; t.dataset.text = text;
        var f = 0; clearInterval(timer);
        timer = setInterval(function () {
          t.textContent = text.split('').map(function (c, i) { return (i < f / 2 || c === ' ') ? text[i] : chars[(Math.random() * chars.length) | 0]; }).join('');
          if (++f / 2 >= text.length) { clearInterval(timer); t.textContent = text; delete t.dataset.text; }
        }, 32);
      });
    });
  }

  /* ---------- clocks (some with seconds) ---------- */
  function clocks() {
    var els = $$('[data-clock]'); if (!els.length) return;
    function tick() {
      var now = new Date();
      els.forEach(function (el) {
        var o = { hour: '2-digit', minute: '2-digit', hour12: false, timeZone: el.dataset.tz };
        if (el.hasAttribute('data-seconds')) o.second = '2-digit';
        try { el.textContent = new Intl.DateTimeFormat('en-GB', o).format(now); } catch (e) {}
      });
    }
    tick(); setInterval(tick, 1000);
  }

  /* ---------- top bar: hide on the way down, invert over blue sections; progress line ---------- */
  function chrome() {
    var bar = $('[data-bar]'), prog = $('[data-progress]'), last = window.scrollY;
    var brands = function () { return $$('[data-tone="brand"]'); };
    function over(y) { return brands().some(function (s) { var r = s.getBoundingClientRect(); return r.top <= y && r.bottom >= y; }); }
    function upd() {
      var y = window.scrollY, max = doc.scrollHeight - window.innerHeight;
      if (prog) prog.style.setProperty('--p', max > 0 ? (y / max).toFixed(4) : 0);
      if (bar && !doc.classList.contains('menu-open')) {
        if (y > last + 6 && y > 200) bar.classList.add('is-hidden');
        else if (y < last - 6 || y < 200) bar.classList.remove('is-hidden');
      }
      last = y;
      if (bar) { bar.classList.toggle('on-brand', over(32)); bar.classList.toggle('is-scrolled', y > 40); }
    }
    on(window, 'scroll', upd, { passive: true }); on(window, 'resize', upd); upd();
    window.__chrome = upd;
  }

  /* ---------- full-screen menu ---------- */
  function menu() {
    var btn = $('[data-menu-btn]'), m = $('[data-menu]'); if (!btn || !m) return;
    var lab = $('[data-menu-label]', btn), peek = $('[data-menu-peek]', m), imgs = peek ? $$('img', peek) : [];
    function set(open) {
      doc.classList.toggle('menu-open', open);
      btn.setAttribute('aria-expanded', String(open));
      if (lab) lab.textContent = open ? 'Close' : 'Menu';
      if (open) { m.removeAttribute('inert'); if (lenis) lenis.stop(); }
      else { m.setAttribute('inert', ''); if (lenis) lenis.start(); }
      if (open && motionOK) g.fromTo($$('.menu-nav .h-xl', m), { yPercent: 110 }, { yPercent: 0, duration: 1.1, ease: 'power4.out', stagger: .07, delay: .25 });
    }
    on(btn, 'click', function () { set(!doc.classList.contains('menu-open')); });
    on(document, 'keydown', function (e) { if (e.key === 'Escape' && doc.classList.contains('menu-open')) { set(false); btn.focus(); } });
    $$('a', m).forEach(function (a) {
      on(a, 'click', function () { set(false); });
      on(a, 'mouseenter', function () {
        if (!peek || !a.dataset.peekSrc) return;
        imgs.forEach(function (im) { im.classList.toggle('on', im.dataset.src === a.dataset.peekSrc); });
        peek.classList.add('on');
      });
      on(a, 'mouseleave', function () { if (peek) peek.classList.remove('on'); });
    });
    window.__closeMenu = function () { if (doc.classList.contains('menu-open')) set(false); };
  }

  /* ---------- cursor dot with a label ---------- */
  function cursor() {
    var c = $('[data-cursor-el]'), lab = $('[data-cursor-label]');
    if (!c || !fine || reduce) return;
    doc.classList.add('has-cursor');
    var x = -100, y = -100, cx = x, cy = y;
    on(window, 'mousemove', function (e) { x = e.clientX; y = e.clientY; c.classList.add('on'); }, { passive: true });
    on(document, 'mouseleave', function () { c.classList.remove('on'); });
    on(document, 'mouseover', function (e) {
      var t = e.target.closest ? e.target.closest('[data-cursor]') : null;
      c.classList.toggle('big', !!t);
      if (t) lab.textContent = t.getAttribute('data-cursor');
    });
    (function loop() {
      cx += (x - cx) * .2; cy += (y - cy) * .2;
      c.style.transform = 'translate3d(' + cx.toFixed(1) + 'px,' + cy.toFixed(1) + 'px,0)';
      requestAnimationFrame(loop);
    })();
  }

  /* ---------- copy buttons, back to top ---------- */
  function utilities() {
    $$('[data-copy]').forEach(function (b) {
      on(b, 'click', function () {
        var label = $('[data-copy-label]', b), was = label ? label.textContent : '';
        var done = function () { if (label) { label.textContent = 'Copied'; setTimeout(function () { label.textContent = was; }, 1400); } };
        if (navigator.clipboard) navigator.clipboard.writeText(b.dataset.copy).then(done, function () {});
      });
    });
    $$('[data-to-top]').forEach(function (b) { on(b, 'click', function () { scrollToY(0, { duration: 2 }); }); });
  }

  /* ---------- the inline image in "Let's work together" cycles through projects ---------- */
  function cycler() {
    $$('[data-cycle]').forEach(function (box) {
      var imgs = $$('img', box), i = 0; if (imgs.length < 2 || reduce) return;
      setInterval(function () { imgs[i].classList.remove('on'); i = (i + 1) % imgs.length; imgs[i].classList.add('on'); }, 1500);
    });
  }

  /* ---------- work page: filters, list/grid, floating preview ---------- */
  function workPage() {
    var scope = $('[data-filter-scope]'); if (!scope) return;
    var btns = $$('[data-filter]', scope), items = $$('[data-cats]', scope), empty = $('[data-filter-empty]', scope);
    var list = $('[data-wlist]', scope), grid = $('[data-wgrid]', scope), vbtns = $$('[data-view]', scope);
    function animateIn(els) { if (motionOK && els.length) g.fromTo(els, { y: 40, opacity: 0 }, { y: 0, opacity: 1, duration: 1, ease: 'power3.out', stagger: .07, clearProps: 'transform,opacity' }); }
    btns.forEach(function (b) {
      on(b, 'click', function () {
        var f = b.dataset.filter, shown = 0;
        btns.forEach(function (x) { x.setAttribute('aria-pressed', String(x === b)); });
        items.forEach(function (c) { var ok = f === 'all' || c.dataset.cats.split(' ').indexOf(f) > -1; c.hidden = !ok; if (ok) shown++; });
        if (empty) empty.hidden = shown > 0;
        animateIn(items.filter(function (c) { return !c.hidden && c.offsetParent !== null; }));
        if (ST) ST.refresh();
      });
    });
    function setView(v, animate) {
      if (!list || !grid) return;
      list.hidden = v !== 'list'; grid.hidden = v !== 'grid';
      vbtns.forEach(function (x) { x.setAttribute('aria-pressed', String(x.dataset.view === v)); });
      store.set('z-view', v);
      if (animate) animateIn(v === 'list' ? $$('li:not([hidden])', list) : $$('.pcard:not([hidden])', grid));
      if (ST) ST.refresh();
    }
    vbtns.forEach(function (x) { on(x, 'click', function () { setView(x.dataset.view, true); }); });
    setView(store.get('z-view') || 'grid', false);

    var peek = $('[data-peek]', scope);
    if (peek && fine) {
      var imgs = $$('img', peek), px = 0, py = 0, qx = 0, qy = 0, rot = 0, lx = 0;
      on(window, 'mousemove', function (e) { qx = e.clientX; qy = e.clientY; }, { passive: true });
      $$('.row', scope).forEach(function (row) {
        on(row, 'mouseenter', function () { imgs.forEach(function (im) { im.classList.toggle('on', im.dataset.src === row.dataset.preview); }); peek.classList.add('on'); });
      });
      on(list, 'mouseleave', function () { peek.classList.remove('on'); });
      (function move() {
        px += (qx - px) * .12; py += (qy - py) * .12;
        var v = Math.max(-10, Math.min(10, (qx - lx) * .3)); rot += (v - rot) * .1; lx += (qx - lx) * .2;
        peek.style.transform = 'translate3d(' + (px - peek.offsetWidth / 2).toFixed(1) + 'px,' + (py - peek.offsetHeight / 2).toFixed(1) + 'px,0) rotate(' + (reduce ? 0 : rot).toFixed(2) + 'deg)';
        requestAnimationFrame(move);
      })();
    }
  }

  /* ---------- page transitions: a blue sheet with the destination's name ---------- */
  function go(href, name) {
    var pt = $('[data-pt]'), label = $('[data-pt-label]');
    if (!motionOK || !pt || going) { location.href = href; return; }
    going = true;
    try { sessionStorage.setItem('z-wipe', name); } catch (err) {}
    if (label) label.textContent = name;
    g.timeline({ onComplete: function () { location.href = href; } })
      .fromTo(pt, { y: 0, yPercent: 100, visibility: 'visible' }, { yPercent: 0, duration: .85, ease: 'power4.inOut' })
      .from(label, { yPercent: 60, opacity: 0, duration: .6, ease: 'power3.out' }, .45)
      .to({}, { duration: .1 });
  }
  function transitions() {
    on(window, 'pageshow', function (e) {
      if (!e.persisted) return;
      going = false; doc.classList.remove('wiping');
      var pt = $('[data-pt]'); if (g && pt) g.set(pt, { y: 0, yPercent: 100, visibility: 'hidden' });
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
        if (t) { e.preventDefault(); if (window.__closeMenu) window.__closeMenu(); scrollToY(t, { duration: 1.6 }); history.replaceState(null, '', url.hash); }
        return;
      }
      if (samePath && !url.hash) { e.preventDefault(); if (window.__closeMenu) window.__closeMenu(); scrollToY(0, { duration: 1.6 }); return; }
      if (!motionOK) return;
      e.preventDefault();
      go(url.href, titleFor(url.pathname));
    });
  }

  /* ---------- split words for scroll reveals ---------- */
  function splitWords(el) {
    var walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT, null), nodes = [], n, words = [];
    while ((n = walker.nextNode())) if (n.nodeValue.trim()) nodes.push(n);
    nodes.forEach(function (node) {
      var frag = document.createDocumentFragment();
      node.nodeValue.split(/(\s+)/).forEach(function (part) {
        if (!part) return;
        if (/^\s+$/.test(part)) { frag.appendChild(document.createTextNode(part)); return; }
        var s = document.createElement('span'); s.className = 'st-word'; s.textContent = part; frag.appendChild(s); words.push(s);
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
    doc.classList.add('motion');

    if (fine && window.Lenis) {
      lenis = new window.Lenis({ lerp: .085, wheelMultiplier: .95 });
      lenis.on('scroll', ST.update);
      g.ticker.add(function (t) { lenis.raf(t * 1000); });
      g.ticker.lagSmoothing(0);
    }

    // ---- first screen, built paused so its start state is set before any cover lifts ----
    var hero = $('[data-hero]'), heroTl = g.timeline({ paused: true });
    var first = hero || $('main > section, main > article > header');
    if (hero) {
      heroTl.from($$('.ln-in', hero), { yPercent: 112, duration: 1.4, ease: 'power4.out', stagger: .12 }, 0)
        .from($$('.cloud-card', hero), { opacity: 0, scale: .7, y: 60, duration: 1.6, ease: 'power3.out', stagger: { each: .07, from: 'random' } }, .2)
        .from($$('.hero-sub', hero), { opacity: 0, y: 16, duration: 1, ease: 'power3.out' }, .7);
    } else if (first) {
      heroTl.from($$('[data-rise] .ln-in', first), { yPercent: 112, duration: 1.3, ease: 'power4.out', stagger: .1 }, 0)
        .from($$('.phead-meta, .phead-row, .lead, .chips', first), { opacity: 0, y: 30, duration: 1.1, ease: 'power3.out', stagger: .08 }, .3);
      var firstImg = $('main figure [data-reveal-img]');
      if (firstImg) heroTl.fromTo(firstImg, { clipPath: 'inset(100% 0 0 0)' }, { clipPath: 'inset(0% 0 0 0)', duration: 1.5, ease: 'power4.inOut' }, .35);
    }
    doc.classList.add('ready');

    var intro = $('[data-intro]'), pt = $('[data-pt]');
    if (doc.classList.contains('has-intro') && intro) {
      if (lenis) lenis.stop();
      var count = $('[data-intro-count]', intro), cnt = { v: 0 };
      var itl = g.timeline({ onComplete: function () { doc.classList.remove('has-intro'); g.set(intro, { clearProps: 'all' }); if (lenis) lenis.start(); scrolly(); ST.refresh(); } });
      itl
        .from($$('[data-intro-word] span', intro), { yPercent: 115, duration: 1.1, ease: 'power4.out', stagger: .06 }, 0)
        .to(cnt, { v: 100, duration: 1.8, ease: 'power2.inOut', onUpdate: function () { count.textContent = String(Math.round(cnt.v)).padStart(3, '0'); } }, 0)
        .to($$('[data-intro-word] span', intro), { yPercent: -115, duration: .8, ease: 'power3.in', stagger: .04 }, 1.9)
        .to(intro, { yPercent: -100, duration: 1.1, ease: 'power4.inOut' }, 2.4)
        .add(function () { heroTl.play(); }, 2.85);
      on(intro, 'click', function () { itl.timeScale(4); });
    } else if (doc.classList.contains('wiping') && pt) {
      g.set(pt, { y: 0, yPercent: 0, visibility: 'visible' });
      doc.classList.remove('wiping');
      g.to(pt, { yPercent: -100, duration: .95, ease: 'power4.inOut', delay: .15, onComplete: function () { g.set(pt, { yPercent: 100, visibility: 'hidden' }); } });
      g.delayedCall(.55, function () { heroTl.play(); });
      scrolly();
    } else {
      finishCovers(); heroTl.play(); scrolly();
    }

    function scrolly() {
      var mm = g.matchMedia();

      // headings rise line by line
      $$('[data-rise]').forEach(function (h) {
        if (first && first.contains(h)) return;
        g.from($$('.ln-in', h), { yPercent: 112, duration: 1.3, ease: 'power4.out', stagger: .1, scrollTrigger: { trigger: h, start: 'top 88%', once: true } });
      });

      // images open from the bottom as they arrive, then drift inside their frame
      $$('[data-reveal-img]').forEach(function (box) {
        if (box.getBoundingClientRect().top > window.innerHeight) {
          g.fromTo(box, { clipPath: 'inset(100% 0 0 0)' }, { clipPath: 'inset(0% 0 0 0)', duration: 1.5, ease: 'power4.inOut', scrollTrigger: { trigger: box, start: 'top 90%', once: true } });
        }
        var img = $('[data-parallax]', box);
        if (img) g.fromTo(img, { yPercent: -5 }, { yPercent: 5, ease: 'none', scrollTrigger: { trigger: box, start: 'top bottom', end: 'bottom top', scrub: true } });
      });

      // smaller items fade up (only those below the fold)
      var fades = $$('.pcard-info, .step, .svc-line, .tools > div, .chan, .cbox, .more-row, .notes li, .sw, .st-stack, .ftr-copy, .ftr-thumbs a').filter(function (el) { return el.getBoundingClientRect().top > window.innerHeight; });
      if (fades.length) {
        g.set(fades, { y: 40, opacity: 0 });
        ST.batch(fades, { start: 'top 92%', once: true, onEnter: function (els) { g.to(els, { y: 0, opacity: 1, duration: 1.2, ease: 'power3.out', stagger: .08, clearProps: 'transform,opacity' }); } });
      }

      // statement text lights up word by word; on wide screens the blue band holds still while it does
      $$('[data-reveal]').forEach(function (el) {
        var words = splitWords(el); if (!words.length) return;
        el.classList.add('has-reveal');
        var paint = function (p) { var k = Math.round(p * words.length * 1.08); for (var i = 0; i < words.length; i++) words[i].classList.toggle('on', i < k); };
        var band = el.closest('.statement');
        if (band) {
          mm.add('(min-width: 861px)', function () {
            var s = ST.create({ trigger: band, start: 'top top', end: '+=110%', pin: true, scrub: true, onUpdate: function (st) { paint(st.progress); } });
            paint(s.progress);
            return function () { s.kill(); };
          });
          mm.add('(max-width: 860px)', function () {
            var s = ST.create({ trigger: el, start: 'top 80%', end: 'bottom 45%', onUpdate: function (st) { paint(st.progress); } });
            paint(s.progress);
            return function () { s.kill(); };
          });
        } else {
          var s2 = ST.create({ trigger: el, start: 'top 85%', end: 'bottom 55%', onUpdate: function (st) { paint(st.progress); } });
          paint(s2.progress);
        }
      });

      // hero: floating project images follow the pointer by depth and drift apart as you scroll
      if (hero) {
        var cloud = $('[data-cloud]', hero), cards = $$('.cloud-card', hero);
        cards.forEach(function (c) {
          var d = parseFloat(c.dataset.depth) || 1;
          c.style.setProperty('--d', d);
          g.to(c, { yPercent: -170 * d, ease: 'none', scrollTrigger: { trigger: hero, start: 'top top', end: 'bottom top', scrub: true } });
        });
        g.to($('.hero-title', hero), { yPercent: 30, opacity: .2, ease: 'none', scrollTrigger: { trigger: hero, start: 'top top', end: 'bottom top', scrub: true } });
        if (fine && cloud) {
          var mx = 0, my = 0, tx = 0, ty = 0;
          on(hero, 'mousemove', function (e) { var r = hero.getBoundingClientRect(); tx = ((e.clientX - r.left) / r.width - .5) * 2; ty = ((e.clientY - r.top) / r.height - .5) * 2; });
          on(hero, 'mouseleave', function () { tx = 0; ty = 0; });
          g.ticker.add(function (time) {
            mx += (tx - mx) * .06; my += (ty - my) * .06;
            cloud.style.setProperty('--mx', (mx * -26 + Math.sin(time * .6) * 4).toFixed(2));
            cloud.style.setProperty('--my', (my * -20 + Math.cos(time * .5) * 4).toFixed(2));
          });
        }
      }

      // case study: keep scrolling past the end to open the next project
      var next = $('[data-next]');
      if (next) {
        mm.add('(min-width: 861px)', function () {
          var link = $('[data-next-link]', next), fired = false;
          next.classList.add('is-armed');
          var s = ST.create({
            trigger: next, start: 'top top', end: '+=80%', pin: true,
            onUpdate: function (st) {
              next.style.setProperty('--np', st.progress.toFixed(3));
              if (st.progress < .9) fired = false;
              if (st.progress > .995 && !fired && !going && link) { fired = true; go(link.href, titleFor(new URL(link.href).pathname)); }
            },
          });
          return function () { next.classList.remove('is-armed'); next.style.removeProperty('--np'); s.kill(); };
        });
      }

      // magnetic pills
      if (fine) {
        $$('[data-magnet]').forEach(function (b) {
          on(b, 'mousemove', function (e) { var r = b.getBoundingClientRect(); g.to(b, { x: (e.clientX - r.left - r.width / 2) * .25, y: (e.clientY - r.top - r.height / 2) * .35, duration: .5, ease: 'power3.out' }); });
          on(b, 'mouseleave', function () { g.to(b, { x: 0, y: 0, duration: 1.1, ease: 'elastic.out(1, .4)' }); });
        });
      }

      if (location.hash) {
        var target = document.getElementById(decodeURIComponent(location.hash.slice(1)));
        if (target) setTimeout(function () { ST.refresh(); scrollToY(target, { immediate: true }); }, 150);
      }
      if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { ST.refresh(); });
      on(window, 'load', function () { ST.refresh(); });
      ST.addEventListener('refresh', function () { if (window.__chrome) window.__chrome(); });
    }
  }

  function init() {
    theme(); scramble(); clocks(); chrome(); menu(); cursor(); utilities(); cycler(); workPage(); transitions();
    try { motion(); } catch (e) { finishCovers(); if (window.console) console.error(e); }
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
