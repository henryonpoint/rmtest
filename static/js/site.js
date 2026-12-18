/* Roberts Markland LLP · interactions and motion (GSAP + ScrollTrigger + SplitText + Lenis, three.js hero loaded lazily) */
(function () {
  var doc = document.documentElement;
  var reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var desktop = matchMedia('(min-width: 901px) and (hover: hover)').matches;
  var $ = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };

  /* ---------- Navigation ---------- */
  var nav = $('#nav'), scrim = $('.scrim'), openBtn = $('.header-cta .menu-btn'), header = $('.site-header');
  function setNav(o) {
    nav.classList.toggle('open', o); scrim.classList.toggle('show', o);
    openBtn.setAttribute('aria-expanded', o); document.body.style.overflow = o ? 'hidden' : '';
    if (window.__lenis) o ? window.__lenis.stop() : window.__lenis.start();
    if (o) nav.querySelector('a').focus();
  }
  if (openBtn) openBtn.addEventListener('click', function () { setNav(true); });
  $$('.nav-close,.scrim').forEach(function (b) { b.addEventListener('click', function () { setNav(false); openBtn.focus(); }); });
  document.addEventListener('keydown', function (e) {
    if (e.key !== 'Escape') return;
    if (nav.classList.contains('open')) { setNav(false); openBtn.focus(); }
    $$('.nav li.open').forEach(function (li) { li.classList.remove('open'); li.querySelector('.sub-toggle').setAttribute('aria-expanded', 'false'); });
  });
  $$('.sub-toggle').forEach(function (b) {
    b.addEventListener('click', function () {
      var li = b.closest('li'), o = !li.classList.contains('open');
      $$(':scope > li.open', li.parentElement).forEach(function (x) { x.classList.remove('open'); x.querySelector('.sub-toggle').setAttribute('aria-expanded', 'false'); });
      li.classList.toggle('open', o); b.setAttribute('aria-expanded', o);
    });
  });

  /* Header: solid after scrolling, hides on the way down, returns on the way up */
  var lastY = 0;
  function onScroll(y) {
    header.classList.toggle('scrolled', y > 40);
    if (!nav.classList.contains('open')) header.classList.toggle('hide', y > 400 && y > lastY + 4);
    if (y < lastY - 4) header.classList.remove('hide');
    lastY = y;
    var bar = $('.progress');
    if (bar) { var h = document.body.scrollHeight - innerHeight; bar.style.transform = 'scaleX(' + Math.min(1, y / Math.max(1, h)) + ')'; }
  }
  addEventListener('scroll', function () { onScroll(scrollY); }, { passive: true });
  onScroll(scrollY);

  function pageInit() {
  /* ---------- Lazy YouTube (privacy-enhanced, loads only on click) ---------- */
  $$('[data-video]').forEach(function (btn) {
    if (window.RM_PREVIEW) { btn.addEventListener('click', function () { var l = btn.parentElement.querySelector('.label') || document.createElement('span'); l.className = 'label'; l.textContent = 'Video plays on the live site'; btn.parentElement.appendChild(l); }); return; }
    btn.addEventListener('click', function () {
      var f = document.createElement('iframe');
      f.src = btn.dataset.video + (btn.dataset.video.indexOf('?') > -1 ? '&' : '?') + 'autoplay=1&rel=0';
      f.title = btn.getAttribute('aria-label') || 'Video';
      f.allow = 'autoplay; encrypted-media; picture-in-picture'; f.allowFullscreen = true;
      var w = btn.parentElement; w.innerHTML = ''; w.appendChild(f);
      track('video_play', { video: f.src });
    });
  });

  /* ---------- Testimonials rotator ---------- */
  var slides = $$('.t-slide'), dots = $$('.t-dots button'), ti = 0; clearTimeout(window.__rmTT);
  function showT(i) {
    slides.forEach(function (s, k) { s.classList.toggle('on', k === i); });
    dots.forEach(function (d, k) { d.setAttribute('aria-current', k === i ? 'true' : 'false'); });
    ti = i; clearTimeout(window.__rmTT); if (!reduce && slides.length > 1) window.__rmTT = setTimeout(function () { showT((ti + 1) % slides.length); }, 7000);
  }
  dots.forEach(function (d, k) { d.addEventListener('click', function () { showT(k); }); });
  if (slides.length) showT(0);

  /* ---------- Team row: drag to scroll on desktop ---------- */
  $$('.team-row').forEach(function (row) {
    var down = false, sx = 0, sl = 0, moved = false;
    row.addEventListener('pointerdown', function (e) { if (e.pointerType !== 'mouse') return; down = true; moved = false; sx = e.clientX; sl = row.scrollLeft; row.classList.add('drag'); });
    addEventListener('pointerup', function () { down = false; row.classList.remove('drag'); });
    row.addEventListener('pointermove', function (e) { if (!down) return; var dx = e.clientX - sx; if (Math.abs(dx) > 4) moved = true; row.scrollLeft = sl - dx; });
    row.addEventListener('click', function (e) { if (moved) { e.preventDefault(); moved = false; } }, true);
  });

  formsInit();
  }

  /* ---------- Ads and analytics: source capture + conversions ---------- */
  function track(name, params) {
    try {
      window.dataLayer = window.dataLayer || []; window.dataLayer.push(Object.assign({ event: name }, params || {}));
      if (window.gtag) {
        gtag('event', name, params || {});
        var A = window.RM_ADS || {};
        if (A.id && name === 'phone_click' && A.call) gtag('event', 'conversion', { send_to: A.id + '/' + A.call });
        if (A.id && name === 'generate_lead' && A.form) gtag('event', 'conversion', { send_to: A.id + '/' + A.form });
      }
    } catch (e) {}
  }
  var KEYS = ['gclid', 'gbraid', 'wbraid', 'fbclid', 'msclkid', 'utm_source', 'utm_medium', 'utm_campaign', 'utm_term', 'utm_content'];
  var src = {};
  try { src = JSON.parse(localStorage.getItem('rm_src') || '{}'); } catch (e) {}
  var qs = new URLSearchParams(location.search), got = false;
  KEYS.forEach(function (k) { if (qs.get(k)) { src[k] = qs.get(k).slice(0, 200); got = true; } });
  if (got) { src.landing = location.pathname; src.ts = Date.now(); try { localStorage.setItem('rm_src', JSON.stringify(src)); } catch (e) {} }
  if (!src.referrer && document.referrer && document.referrer.indexOf(location.host) < 0) src.referrer = document.referrer.slice(0, 200);
  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('a[href^="tel:"],a[href^="sms:"]');
    if (a) track(a.href.indexOf('sms:') === 0 ? 'sms_click' : 'phone_click', { number: a.href.replace(/^(tel|sms):/, ''), page: location.pathname });
  });
  function formsInit() {
  $$('form[data-contact]').forEach(function (form) {
    if (window.RM_PREVIEW) { form.addEventListener('submit', function (e) { e.preventDefault(); form.querySelector('.form-status').textContent = 'Design preview: the form is switched off here. On the live site this sends the request to the firm.'; }); return; }
    Object.keys(src).forEach(function (k) {
      var i = document.createElement('input'); i.type = 'hidden'; i.name = 'src_' + k; i.value = src[k]; form.appendChild(i);
    });
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var s = form.querySelector('.form-status'), btn = form.querySelector('button[type=submit]');
      btn.disabled = true; s.textContent = 'Sending…';
      fetch(form.action, { method: 'POST', body: new FormData(form) })
        .then(function (r) { return r.json().catch(function () { return { ok: r.ok }; }); })
        .then(function (d) {
          if (d.ok) { form.reset(); s.textContent = 'Thank you. Your message was received and a member of our team will contact you shortly.'; track('generate_lead', { page: location.pathname }); }
          else s.textContent = (d.error || 'Something went wrong.') + ' Please call us at 713-630-0900.';
        })
        .catch(function () { s.textContent = 'We could not send your message. Please call us at 713-630-0900.'; })
        .finally(function () { btn.disabled = false; s.focus(); });
    });
  });
  }

  /* ---------- Motion ---------- */
  function startMotion() {
    var g = window.gsap;
    if (!g || reduce) { doc.classList.remove('motion'); return; }
    g.registerPlugin(window.ScrollTrigger);
    if (window.SplitText) g.registerPlugin(window.SplitText);
    var ST = window.ScrollTrigger;

    /* Smooth scrolling (desktop) */
    if (window.Lenis && desktop) {
      var lenis = new Lenis({ lerp: 0.1, wheelMultiplier: 1 });
      window.__lenis = lenis;
      lenis.on('scroll', function (e) { ST.update(); onScroll(e.scroll); });
      g.ticker.add(function (t) { lenis.raf(t * 1000); });
      g.ticker.lagSmoothing(0);
      $$('a[href^="#"]').forEach(function (a) { a.addEventListener('click', function (e) { var t = $(a.getAttribute('href')); if (t) { e.preventDefault(); lenis.scrollTo(t, { offset: -90 }); } }); });
    }

    window.__rmMotionPage = function () {
    /* Split headings into lines that rise into place */
    function splitIn(el, delay) {
      if (!window.SplitText) { g.from(el, { y: 30, opacity: 0, duration: 1, ease: 'power3.out', delay: delay || 0, scrollTrigger: { trigger: el, start: 'top 88%' } }); return; }
      var sp = new SplitText(el, { type: 'lines', mask: 'lines', linesClass: 'split-line' });
      g.from(sp.lines, { yPercent: 110, duration: 1.1, ease: 'power4.out', stagger: 0.09, delay: delay || 0,
        scrollTrigger: delay !== undefined ? null : { trigger: el, start: 'top 88%' } });
    }
    document.fonts.ready.then(function () {
      $$('[data-split]').forEach(function (el) { splitIn(el); });
      var ph = $('.page-hero h1');
      if (ph) { splitIn(ph, 0.1); g.from('.page-hero .crumbs, .page-hero .eyebrow, .page-hero .lede, .page-hero .role', { y: 16, opacity: 0, duration: 0.9, ease: 'power3.out', stagger: 0.08, delay: 0.25 }); }
    });

    /* Reveal blocks in batches */
    ST.batch('.reveal', { start: 'top 90%', onEnter: function (els) { g.to(els, { opacity: 1, y: 0, duration: 1, ease: 'power3.out', stagger: 0.08, overwrite: true }); } });

    /* Count-up numbers */
    $$('[data-count]').forEach(function (el) {
      var end = +el.dataset.count, o = { v: 0 };
      g.to(o, { v: end, duration: 2, ease: 'power2.out', scrollTrigger: { trigger: el, start: 'top 95%' }, onUpdate: function () { el.textContent = Math.round(o.v); } });
    });

    /* Images inside articles and cards wipe in */
    $$('.prose img, .profile-head .photo, .video-frame').forEach(function (el) {
      g.fromTo(el, { clipPath: 'inset(12% 12% 12% 12% round 12px)', opacity: 0.2 }, { clipPath: 'inset(0% 0% 0% 0% round 10px)', opacity: 1, duration: 1.3, ease: 'power3.out', scrollTrigger: { trigger: el, start: 'top 90%' } });
    });
    $$('[data-parallax]').forEach(function (el) { g.to(el, { yPercent: -8, ease: 'none', scrollTrigger: { trigger: el, scrub: true } }); });

    /* Home hero: slogan writes on, "speak" gets struck, "fight" is written in */
    var slogan = $('.slogan');
    if (slogan) {
      g.set(slogan, { opacity: 1 });
      var tl = g.timeline({ delay: 0.15 });
      g.set('#cwR, #csR', { attr: { width: 0 } });
      g.set('#cfR', { attr: { x: 222, width: 0 } });
      g.set('.sl-fight', { transformOrigin: '300px 70px', scale: 1.08, rotate: -3 });
      tl.from('.hero-media img', { scale: 1.18, duration: 2.8, ease: 'power3.out' }, 0)
        .from('.hero-media', { opacity: 0, duration: 1.4, ease: 'power2.out' }, 0)
        .from('.site-header', { y: -30, opacity: 0, duration: 0.9, ease: 'power3.out' }, 0.2)
        .from('.hero .eyebrow', { y: 16, opacity: 0, duration: 0.8, ease: 'power3.out' }, 0.3)
        .to('#cwR', { attr: { width: 606 }, duration: 1.9, ease: 'power1.inOut' }, 0.45)
        .to('#csR', { attr: { width: 606 }, duration: 1.9, ease: 'power1.inOut' }, 0.62)
        .to('#cfR', { attr: { width: 384 }, duration: 0.75, ease: 'power2.out' }, 2.45)
        .to('.sl-fight', { scale: 1, rotate: 0, duration: 0.9, ease: 'back.out(2.2)' }, 2.45)
        .from('.hero-h1, .hero .lede, .hero-actions', { y: 24, opacity: 0, duration: 1, ease: 'power3.out', stagger: 0.12 }, 1.6)
        .from('.scroll-cue', { opacity: 0, duration: 1 }, 2.8);
      g.to('.hero-media img', { yPercent: 12, ease: 'none', scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true } });
      g.to('.hero-copy', { yPercent: -18, opacity: 0.2, ease: 'none', scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true } });

      /* three.js ember field, desktop only, after the page is idle */
      var canvas = $('.hero-fx');
      if (canvas && desktop && window.WebGLRenderingContext) {
        var go = function () { import(new URL('js/hero3d.js', document.baseURI === location.href && !window.RM_PREVIEW ? location.origin + '/' : document.baseURI).href).then(function (m) { m.start(canvas); }).catch(function () {}); };
        'requestIdleCallback' in window ? requestIdleCallback(go, { timeout: 2500 }) : setTimeout(go, 1200);
      }
    }

    /* Verdict reel: pinned horizontal scroll on desktop */
    var reelTrack = $('.reel-track');
    if (reelTrack && desktop) {
      var dist = function () { return Math.max(0, reelTrack.scrollWidth - innerWidth); };
      g.to(reelTrack, { x: function () { return -dist(); }, ease: 'none',
        scrollTrigger: { trigger: '.reel', start: 'top top', end: function () { return '+=' + dist(); }, pin: true, scrub: 0.8, invalidateOnRefresh: true, anticipatePin: 1 } });
      $$('.reel-card .amt').forEach(function (el) {
        g.from(el, { yPercent: 40, opacity: 0, duration: 1, ease: 'power3.out', scrollTrigger: { trigger: '.reel', start: 'top 70%' } });
      });
    }

    /* Practice list: image follows the cursor */
    var float = $('.pa-float');
    if (float && desktop) {
      var xTo = g.quickTo(float, 'x', { duration: 0.6, ease: 'power3' }), yTo = g.quickTo(float, 'y', { duration: 0.6, ease: 'power3' });
      var list = $('.pa-list');
      list.addEventListener('pointermove', function (e) { xTo(e.clientX + 190); yTo(e.clientY); });
      $$('.pa-list a').forEach(function (a) {
        a.addEventListener('pointerenter', function () {
          var src = a.dataset.img; if (!src) { g.to(float, { opacity: 0, scale: 0.8, duration: 0.3 }); return; }
          $$('img', float).forEach(function (i) { i.classList.toggle('on', i.dataset.for === src); });
          g.to(float, { opacity: 1, scale: 1, duration: 0.45, ease: 'power3.out' });
        });
      });
      list.addEventListener('pointerleave', function () { g.to(float, { opacity: 0, scale: 0.8, duration: 0.35 }); });
    }

    /* Cards lift in with a stagger */
    ST.batch('.grid > .card, .grid > .attorney, .result, .office', { start: 'top 92%', onEnter: function (els) { g.from(els, { y: 34, opacity: 0, duration: 0.9, ease: 'power3.out', stagger: 0.07 }); } });

    };
    window.__rmMotionPage();
    addEventListener('load', function () { ST.refresh(); });
  }
  function boot() { pageInit(); startMotion(); }
  window.__rmReinit = function () {
    if (window.ScrollTrigger) ScrollTrigger.getAll().forEach(function (t) { t.kill(); });
    if (window.gsap) gsap.killTweensOf('*');
    pageInit();
    if (window.__rmMotionPage && !reduce) { window.__rmMotionPage(); ScrollTrigger.refresh(); } else { $$('.reveal').forEach(function (e) { e.style.opacity = 1; e.style.transform = 'none'; }); }
  };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
})();
