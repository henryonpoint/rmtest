/* Roberts Markland LLP · interactions and lightweight CSS-driven motion */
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
  var ticking = false;
  addEventListener('scroll', function () { if (!ticking) { ticking = true; requestAnimationFrame(function () { onScroll(scrollY); ticking = false; }); } }, { passive: true });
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
    if (window.RM_PREVIEW) { form.addEventListener('submit', function (e) { e.preventDefault(); form.querySelector('.form-status').textContent = 'Thanks. This demo does not send messages.'; }); return; }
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

  /* ---------- Motion: lightweight, CSS driven ---------- */
  var io = null;

  function heroFx() {
    var hero = $('.hero'); if (!hero) return;
    var items = $$('.hc-item', hero), i = 0;
    if (items.length > 1 && !reduce) setInterval(function () {
      if (document.hidden) return;
      var cur = items[i]; i = (i + 1) % items.length;
      cur.classList.remove('on'); cur.classList.add('off');
      items[i].classList.remove('off'); items[i].classList.add('on');
      setTimeout(function () { cur.classList.remove('off'); }, 700);
    }, 4200);
    var par = $('.hero-par', hero);
    if (reduce || !par || !matchMedia('(pointer:fine)').matches) return;
    var tx = 0, ty = 0, x = 0, y = 0, raf = 0;
    function tick() {
      x += (tx - x) * 0.08; y += (ty - y) * 0.08;
      par.style.setProperty('--px', x.toFixed(2) + 'px'); par.style.setProperty('--py', y.toFixed(2) + 'px');
      raf = (Math.abs(tx - x) > .05 || Math.abs(ty - y) > .05) ? requestAnimationFrame(tick) : 0;
    }
    hero.addEventListener('pointermove', function (e) {
      var r = hero.getBoundingClientRect();
      tx = -((e.clientX - r.left) / r.width - .5) * 18; ty = -((e.clientY - r.top) / r.height - .5) * 12;
      if (!raf) raf = requestAnimationFrame(tick);
    });
    hero.addEventListener('pointerleave', function () { tx = ty = 0; if (!raf) raf = requestAnimationFrame(tick); });
  }
  function motionPage() {
    if (reduce || !('IntersectionObserver' in window)) { doc.classList.remove('motion'); return; }
    // headings and cards marked for animation get the reveal class
    $$('[data-split], .grid > .card, .result, .office, .pa-list li, .post, .gallery figure, .badges li, .media-card, .quote').forEach(function (el) { el.classList.add('reveal'); });
    if (io) io.disconnect();
    io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (!e.isIntersecting) return;
        var el = e.target, sibs = el.parentElement ? Array.prototype.filter.call(el.parentElement.children, function (c) { return c.classList.contains('reveal'); }) : [];
        el.style.transitionDelay = Math.min(sibs.indexOf(el), 6) * 70 + 'ms';
        el.classList.add('in'); io.unobserve(el);
        if (el.hasAttribute('data-count-wrap')) countUp(el);
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.05 });
    $$('.reveal').forEach(function (el) { io.observe(el); });
    // count-up numbers
    var co = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) { if (e.isIntersecting) { countUp(e.target); co.unobserve(e.target); } });
    }, { threshold: 0.4 });
    $$('[data-count]').forEach(function (el) { co.observe(el); });
    // results carousel arrows
    var track = $('.reel-track');
    $$('[data-reel]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var card = track && track.querySelector('.reel-card');
        if (card) track.scrollBy({ left: +btn.dataset.reel * (card.offsetWidth + 24) * 2, behavior: 'smooth' });
      });
    });
    // practice list: photo follows the cursor (transform only, one frame at a time)
    var float = $('.pa-float'), list = $('.pa-list');
    if (float && list && desktop) {
      var tx = 0, ty = 0, cx = 0, cy = 0, on = false, raf = 0;
      var tick = function () { cx += (tx - cx) * 0.18; cy += (ty - cy) * 0.18; float.style.transform = 'translate3d(' + cx + 'px,' + cy + 'px,0) translate(-50%,-50%) scale(' + (on ? 1 : 0.85) + ')'; raf = (Math.abs(tx - cx) > 0.5 || Math.abs(ty - cy) > 0.5) ? requestAnimationFrame(tick) : 0; };
      list.addEventListener('pointermove', function (e) { tx = e.clientX + 190; ty = e.clientY; if (!raf) raf = requestAnimationFrame(tick); });
      $$('.pa-list a').forEach(function (a) {
        a.addEventListener('pointerenter', function () {
          var src = a.dataset.img; on = !!src;
          $$('img', float).forEach(function (i) { i.classList.toggle('on', i.dataset.for === src); });
          float.style.opacity = on ? 1 : 0;
        });
      });
      list.addEventListener('pointerleave', function () { on = false; float.style.opacity = 0; });
    }
  }
  function countUp(el) {
    var end = +el.dataset.count, t0 = performance.now(), dur = 1400;
    var step = function (now) { var p = Math.min(1, (now - t0) / dur); el.textContent = Math.round(end * (1 - Math.pow(1 - p, 3))); if (p < 1) requestAnimationFrame(step); };
    requestAnimationFrame(step);
  }
  window.__rmMotionPage = motionPage;

  function boot() { pageInit(); motionPage(); heroFx(); }
  window.__rmReinit = function () {
    pageInit(); motionPage();
  };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
})();
