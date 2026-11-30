/* Umesha Jayakody · Portfolio interactions (no dependencies, no tracking) */
(function () {
  'use strict';
  var $ = function (s, el) { return (el || document).querySelector(s); };
  var $$ = function (s, el) { return Array.prototype.slice.call((el || document).querySelectorAll(s)); };
  var root = document.documentElement;
  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  var pad = function (n) { return (n < 10 ? '0' : '') + n; };
  var openProject = null; // assigned by the dialog block

  /* ---------- Footer year ---------- */
  var year = $('#year');
  if (year) year.textContent = String(new Date().getFullYear());

  /* ---------- Header state ---------- */
  var header = $('.site-header');
  var onScrollHeader = function () { if (header) header.classList.toggle('is-scrolled', window.scrollY > 40); };
  window.addEventListener('scroll', onScrollHeader, { passive: true });
  onScrollHeader();

  /* ---------- Scroll spy ---------- */
  var spyLinks = $$('.nav-links a[href^="#"]');
  var spyTargets = [];
  spyLinks.forEach(function (a) { var t = $(a.getAttribute('href')); if (t && spyTargets.indexOf(t) === -1) spyTargets.push(t); });
  var heroSection = $('#top');
  if (heroSection) spyTargets.unshift(heroSection);
  if ('IntersectionObserver' in window && spyTargets.length) {
    var spy = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (!en.isIntersecting) return;
        spyLinks.forEach(function (a) {
          var on = en.target !== heroSection && a.getAttribute('href') === '#' + en.target.id;
          a.classList.toggle('is-active', on);
          if (on) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current');
        });
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    spyTargets.forEach(function (s) { spy.observe(s); });
  }

  /* ---------- Hero name (Elias): letters rise in; first name from below, last name from above ---------- */
  $$('.name-stage .name').forEach(function (nameEl) {
    var isBase = nameEl.classList.contains('name-base');
    ['.name-first', '.name-last'].forEach(function (sel, line) {
      var el = $(sel, nameEl);
      if (!el) return;
      var text = el.textContent.trim();
      el.textContent = '';
      text.split('').forEach(function (c, i) {
        var ch = document.createElement('span');
        ch.className = 'ch';
        var inner = document.createElement('span');
        inner.className = 'ch-in';
        inner.textContent = c;
        if (isBase) {
          var order = line === 0 ? i : text.length - 1 - i;
          inner.style.setProperty('--delay', ((line === 0 ? 0.1 : 0.4) + order * 0.06).toFixed(2) + 's');
          inner.style.setProperty('--from', line === 0 ? '105%' : '-105%');
        }
        ch.appendChild(inner);
        el.appendChild(ch);
      });
    });
  });

  /* ---------- Words pull up: section headings, word by word ---------- */
  $$('.section-head h2, .contact h2').forEach(function (h) {
    var k = 0;
    Array.prototype.slice.call(h.childNodes).forEach(function (node) {
      if (node.nodeType !== 3 || !node.textContent.trim()) return;
      var frag = document.createDocumentFragment();
      node.textContent.split(/(\s+)/).forEach(function (part) {
        if (!part) return;
        if (/^\s+$/.test(part)) { frag.appendChild(document.createTextNode(part)); return; }
        var w = document.createElement('span');
        w.className = 'w';
        w.textContent = part;
        w.style.setProperty('--i', k++);
        frag.appendChild(w);
      });
      h.replaceChild(frag, node);
    });
    h.classList.add('pull');
  });

  /* ---------- Intro: the hero reveal ---------- */
  var introStarted = false;
  var introListeners = [];
  function onIntro(fn) { if (introStarted) fn(); else introListeners.push(fn); }
  function startIntro() {
    if (introStarted) return;
    introStarted = true;
    document.body.classList.add('intro-start');
    introListeners.forEach(function (fn) { fn(); });
  }

  /* ---------- Loading screen: let the logo finish drawing, then reveal the page and start the hero intro ---------- */
  var loader = $('.loader');
  if (!loader || window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    if (loader) loader.remove();
    requestAnimationFrame(function () { requestAnimationFrame(startIntro); });
  } else {
    var drawn = false, loaded = document.readyState === 'complete', left = false;
    var leave = function () {
      if (left) return;
      left = true;
      loader.classList.add('is-done');
      startIntro();
      setTimeout(function () { loader.remove(); }, 700);
    };
    setTimeout(function () { drawn = true; if (loaded) leave(); }, 2100);
    window.addEventListener('load', function () { loaded = true; if (drawn) leave(); });
    setTimeout(leave, 4500); /* never hold a slow connection behind the loader */
  }

  /* ---------- Hero video: loads only when motion and data use are fine; still image otherwise ---------- */
  var heroVideo = $('.hero-video');
  var videoBtn = $('.video-toggle');
  var saveData = !!(navigator.connection && navigator.connection.saveData);
  if (heroVideo && videoBtn && !saveData && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    var userPaused = false;
    var onScreen = true;
    var tryPlay = function () {
      if (userPaused || !onScreen || document.hidden) return;
      var p = heroVideo.play();
      if (p && p.catch) p.catch(function () {});
    };
    heroVideo.muted = true;
    heroVideo.addEventListener('playing', function () { heroVideo.classList.add('is-ready'); videoBtn.hidden = false; });
    videoBtn.addEventListener('click', function () {
      userPaused = !userPaused;
      videoBtn.setAttribute('aria-pressed', String(userPaused));
      videoBtn.setAttribute('aria-label', userPaused ? 'Play background video' : 'Pause background video');
      if (userPaused) heroVideo.pause(); else tryPlay();
    });
    document.addEventListener('visibilitychange', function () { if (document.hidden) heroVideo.pause(); else tryPlay(); });
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(function (en) { onScreen = en[0].isIntersecting; if (onScreen) tryPlay(); else heroVideo.pause(); }).observe(heroVideo);
    }
    heroVideo.src = heroVideo.getAttribute(window.innerWidth > 900 ? 'data-wide' : 'data-small');
    tryPlay();
  }

  /* ---------- React Bits Waves behind the glass contact card ---------- */
  if (typeof window.mountWaves === 'function') {
    var contactWaves = $('.contact-waves');
    if (contactWaves) window.mountWaves(contactWaves, { lineColor: '#78be00', spacing: 16, amplitude: 30, opacity: 0.34, fade: 0.4, rotation: -12, mouseRadius: 150, clickRipple: false });
  }

  /* ---------- Ink spotlight (Elias): an outlined twin of the name shows inside a circle around a fine pointer ---------- */
  var nameStage = $('.name-stage');
  var heroEl = $('.hero');
  if (nameStage && heroEl && finePointer && !reduceMotion) {
    nameStage.classList.add('spot-on');
    var spotReady = false, sr = 0, srTarget = 0, spotRaf = 0;
    onIntro(function () { setTimeout(function () { spotReady = true; }, 1600); });
    var spotLoop = function () {
      spotRaf = 0;
      sr += (srTarget - sr) * 0.16;
      if (Math.abs(srTarget - sr) < 0.5) sr = srTarget;
      nameStage.style.setProperty('--sr', sr.toFixed(1) + 'px');
      if (sr !== srTarget) spotRaf = requestAnimationFrame(spotLoop);
    };
    heroEl.addEventListener('pointermove', function (e) {
      var r = nameStage.getBoundingClientRect();
      nameStage.style.setProperty('--sx', (e.clientX - r.left).toFixed(1) + 'px');
      nameStage.style.setProperty('--sy', (e.clientY - r.top).toFixed(1) + 'px');
      srTarget = spotReady && e.clientY > r.top - 30 && e.clientY < r.bottom + 30 ? 140 : 0;
      if (!spotRaf) spotRaf = requestAnimationFrame(spotLoop);
    });
    heroEl.addEventListener('pointerleave', function () { srTarget = 0; if (!spotRaf) spotRaf = requestAnimationFrame(spotLoop); });
  }

  /* ---------- Reveal on scroll ---------- */
  var reveals = $$('.reveal');
  if (!reduceMotion && 'IntersectionObserver' in window) {
    var rv = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { en.target.classList.add('is-in'); rv.unobserve(en.target); }
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.06 });
    reveals.forEach(function (el) { rv.observe(el); });
  } else {
    reveals.forEach(function (el) { el.classList.add('is-in'); });
  }

  /* ---------- Project filters ---------- */
  var grid = $('.projects-grid');
  var cards = $$('.project');
  var emptyNote = $('.empty-note');
  $$('.filter').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var f = btn.getAttribute('data-filter');
      $$('.filter').forEach(function (b) {
        var on = b === btn;
        b.classList.toggle('is-active', on);
        b.setAttribute('aria-pressed', String(on));
      });
      var shown = 0;
      cards.forEach(function (c) {
        var cats = (c.getAttribute('data-cat') || '').split(/\s+/);
        var show = f === 'all' || cats.indexOf(f) !== -1;
        c.hidden = !show;
        if (show) { shown++; c.classList.add('is-in'); }
      });
      if (emptyNote) emptyNote.hidden = shown !== 0;
    });
  });

  /* ---------- Project dialog ---------- */
  var dlg = $('#project-dialog');
  if (dlg && typeof dlg.showModal === 'function') {
    var dTitle = $('#dlg-title', dlg);
    var dKind = $('#dlg-kind', dlg);
    var dLinks = $('.dlg-links', dlg);
    var dGallery = $('.dlg-gallery', dlg);
    var dStage = $('.dlg-stage img', dlg);
    var dThumbs = $('.dlg-thumbs', dlg);
    var dContent = $('.dlg-content', dlg);
    var lastTrigger = null;

    var selectShot = function (i, imgs) {
      var src = imgs[i];
      dStage.src = src.getAttribute('src');
      dStage.alt = src.getAttribute('alt') || '';
      dStage.width = +src.getAttribute('width') || 1440;
      dStage.height = +src.getAttribute('height') || 900;
      $$('button', dThumbs).forEach(function (b, j) { b.setAttribute('aria-selected', String(j === i)); });
    };

    openProject = function (card, trigger) {
      lastTrigger = trigger || null;
      var tpl = $('template.details', card);
      if (!tpl) return;
      var frag = tpl.content.cloneNode(true);
      dlg.classList.toggle('game-station-dialog', card.id === 'project-game-station');
      dTitle.textContent = $('h3', card).textContent;
      dKind.textContent = ($('.project-kind', card) || {}).textContent || '';
      dLinks.innerHTML = '';
      $$('.project-links .icon-link, .project-links .tag-private', card).forEach(function (n) { dLinks.appendChild(n.cloneNode(true)); });

      var imgs = $$('.d-gallery img', frag);
      dThumbs.innerHTML = '';
      if (imgs.length) {
        dGallery.hidden = false;
        imgs.forEach(function (im, i) {
          var b = document.createElement('button');
          b.type = 'button';
          b.setAttribute('role', 'tab');
          b.setAttribute('aria-label', 'Screenshot ' + (i + 1) + ': ' + (im.getAttribute('alt') || ''));
          var t = document.createElement('img');
          t.src = im.getAttribute('src');
          t.alt = '';
          t.loading = 'lazy';
          b.appendChild(t);
          b.addEventListener('click', function () { selectShot(i, imgs); });
          dThumbs.appendChild(b);
        });
        dThumbs.hidden = imgs.length < 2;
        var initialShot = trigger ? parseInt(trigger.getAttribute('data-shot'), 10) : 0;
        if (!Number.isFinite(initialShot)) initialShot = 0;
        selectShot(Math.max(0, Math.min(initialShot, imgs.length - 1)), imgs);
      } else {
        dGallery.hidden = true;
        dStage.removeAttribute('src');
      }
      dContent.innerHTML = '';
      dContent.appendChild(frag);
      dlg.scrollTop = 0;
      dlg.showModal();
      document.body.classList.add('dlg-open');
    };

    cards.forEach(function (card) {
      $$('[data-open]', card).forEach(function (btn) {
        btn.addEventListener('click', function () { openProject(card, btn); });
      });
    });
    $('[data-close]', dlg).addEventListener('click', function () { dlg.close(); });
    dlg.addEventListener('click', function (e) { if (e.target === dlg) dlg.close(); });
    dlg.addEventListener('close', function () {
      document.body.classList.remove('dlg-open');
      if (lastTrigger) lastTrigger.focus();
    });
    dlg.addEventListener('keydown', function (e) {
      if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
      var tabs = $$('button', dThumbs);
      if (tabs.length < 2) return;
      var cur = tabs.findIndex(function (b) { return b.getAttribute('aria-selected') === 'true'; });
      tabs[(cur + (e.key === 'ArrowRight' ? 1 : -1) + tabs.length) % tabs.length].click();
    });
  }

  /* ---------- Email: assembled on request (keeps it away from scrapers) ---------- */
  var reveal = $('#email-reveal');
  if (reveal) {
    var rev = function (s) { return s.split('').reverse().join(''); };
    var address = function () { return rev(reveal.getAttribute('data-u')) + '@' + rev(reveal.getAttribute('data-d')); };
    reveal.addEventListener('click', function () {
      var box = $('.email-revealed');
      var link = $('.email-link', box);
      var a = address();
      link.textContent = a;
      link.setAttribute('href', 'mailto:' + a);
      box.hidden = false;
      reveal.hidden = true;
      link.focus();
    });
    var copyBtn = $('#email-copy');
    if (copyBtn) copyBtn.addEventListener('click', function () {
      var done = function () {
        copyBtn.setAttribute('aria-label', 'Copied');
        setTimeout(function () { copyBtn.setAttribute('aria-label', 'Copy email address'); }, 1600);
      };
      if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(address()).then(done, function () {});
    });
  }
})();
