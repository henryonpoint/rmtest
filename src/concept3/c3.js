/* Roberts Markland, concept 3 interface script. */
(function () {
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var RM = window.RM || { base: '', lang: 'en' };
  var reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var root = document.documentElement;

  // header state
  var hd = $('.hd');
  function onScroll() { if (hd) hd.classList.toggle('on', scrollY > 8); }
  addEventListener('scroll', onScroll, { passive: true }); onScroll();

  // generic overlay open/close with focus handling
  var openEl = null, lastFocus = null;
  function open(el, focusSel) {
    if (openEl) close(openEl, true);
    lastFocus = document.activeElement; openEl = el;
    el.hidden = false; root.classList.add('lock');
    requestAnimationFrame(function () { el.classList.add('on'); });
    setTimeout(function () { var f = focusSel ? $(focusSel, el) : $('button, a, input', el); if (f) f.focus(); }, 50);
  }
  function close(el, quick) {
    if (!el || el.hidden) return;
    el.classList.remove('on'); root.classList.remove('lock');
    var done = function () { el.hidden = true; };
    if (quick || reduce) done(); else setTimeout(done, 300);
    if (el.id === 'video') { var f = $('.vb-f', el); setTimeout(function () { f.innerHTML = ''; }, 300); }
    if (el.id === 'menu') $$('[data-menu]').forEach(function (b) { b.setAttribute('aria-expanded', 'false'); });
    openEl = null;
    if (!quick && lastFocus) lastFocus.focus();
  }
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && openEl) close(openEl);
    if (e.key === 'Tab' && openEl) {
      var f = $$('a[href], button, input, textarea, summary', openEl).filter(function (x) { return x.offsetParent !== null; });
      if (!f.length) return;
      if (e.shiftKey && document.activeElement === f[0]) { e.preventDefault(); f[f.length - 1].focus(); }
      else if (!e.shiftKey && document.activeElement === f[f.length - 1]) { e.preventDefault(); f[0].focus(); }
    }
    var t = e.target, typing = t && (t.tagName === 'INPUT' || t.tagName === 'TEXTAREA');
    if ((e.key === 'k' && (e.metaKey || e.ctrlKey)) || (e.key === '/' && !typing && !openEl)) { e.preventDefault(); openSearch(); }
  });
  [ '#menu', '#review', '#search', '#video' ].forEach(function (id) {
    var el = $(id); if (!el) return;
    el.addEventListener('click', function (e) { if (e.target === el) close(el); });
  });

  document.addEventListener('click', function (e) {
    var t = e.target.closest ? e.target.closest('[data-menu],[data-menu-close],[data-review],[data-review-close],[data-search],[data-search-close],[data-video],.vb-x') : null;
    if (!t) return;
    if (t.hasAttribute('data-menu')) { e.preventDefault(); open($('#menu')); t.setAttribute('aria-expanded', 'true'); }
    else if (t.hasAttribute('data-menu-close')) close($('#menu'));
    else if (t.hasAttribute('data-review')) { e.preventDefault(); open($('#review'), '.dr-x'); }
    else if (t.hasAttribute('data-review-close')) close($('#review'));
    else if (t.hasAttribute('data-search')) { e.preventDefault(); openSearch(); }
    else if (t.hasAttribute('data-search-close')) close($('#search'));
    else if (t.classList.contains('vb-x')) close($('#video'));
    else if (t.hasAttribute('data-video') && t.getAttribute('data-video')) {
      e.preventDefault();
      var v = $('#video'), src = t.getAttribute('data-video');
      var fr = document.createElement('iframe');
      fr.src = src + (src.indexOf('?') > -1 ? '&' : '?') + 'autoplay=1&rel=0';
      fr.allow = 'autoplay; encrypted-media; picture-in-picture; fullscreen'; fr.allowFullscreen = true;
      fr.title = t.getAttribute('aria-label') || 'Video';
      $('.vb-f', v).innerHTML = ''; $('.vb-f', v).appendChild(fr);
      open(v, '.vb-x');
    }
  });

  // demo forms
  $$('form[data-contact]').forEach(function (f) {
    f.addEventListener('submit', function (e) {
      e.preventDefault();
      var s = $('.form-status', f);
      if (s) s.textContent = RM.lang === 'es' ? 'Gracias. Esta demostración no envía mensajes.' : 'Thank you. This preview does not send messages yet.';
    });
  });

  // search
  var idx = null, sel = -1;
  function openSearch() {
    var sr = $('#search'); if (!sr) return;
    open(sr, 'input');
    if (!idx) fetch(RM.base + 'assets/search-' + RM.lang + '.json').then(function (r) { return r.json(); }).then(function (d) { idx = d; render(); }).catch(function () { idx = []; });
    else render();
  }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function norm(s) { return String(s).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, ''); }
  function render() {
    var sr = $('#search'); if (!sr || !idx) return;
    var q = norm($('input', sr).value.trim()), list = $('.sr-list', sr), out = [];
    if (!q) {
      out = idx.filter(function (i) { return /attorneys\/[^/]+\/$|practice-areas\/$|results\/$|contact-us\/$|testimonials\/$/.test(i.u); }).slice(0, 8);
    } else {
      var words = q.split(/\s+/);
      out = idx.map(function (i) {
        var t = norm(i.t), d = norm(i.d), sc = 0;
        for (var w = 0; w < words.length; w++) {
          if (t.indexOf(words[w]) > -1) sc += 3; else if (d.indexOf(words[w]) > -1) sc += 1; else return null;
        }
        if (t.indexOf(q) === 0) sc += 4;
        return { i: i, s: sc };
      }).filter(Boolean).sort(function (a, b) { return b.s - a.s; }).slice(0, 12).map(function (x) { return x.i; });
    }
    sel = -1;
    list.innerHTML = out.length ? out.map(function (i) {
      return '<li><a href="' + RM.base + i.u + '"><strong>' + esc(i.t) + '</strong>' + (i.d ? '<span>' + esc(i.d) + '</span>' : '') + '</a></li>';
    }).join('') : '<li class="sr-empty">' + (RM.lang === 'es' ? 'Sin resultados.' : 'No matches. Try another word, or call 713-630-0900.') + '</li>';
  }
  var si = $('#search input');
  if (si) {
    si.addEventListener('input', render);
    si.addEventListener('keydown', function (e) {
      var a = $$('#search .sr-list a'); if (!a.length) return;
      if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
        e.preventDefault(); sel = (sel + (e.key === 'ArrowDown' ? 1 : -1) + a.length) % a.length;
        a.forEach(function (x, i) { x.classList.toggle('on', i === sel); }); a[sel].scrollIntoView({ block: 'nearest' });
      } else if (e.key === 'Enter') { e.preventDefault(); location.href = a[Math.max(0, sel)].href; }
    });
  }

  // results showcase
  var rd = $('#rs-data'), feat = $('.rs-feat');
  if (rd && feat) {
    var data = JSON.parse(rd.textContent);
    $$('[data-res]').forEach(function (b) {
      function show() {
        var d = data[+b.getAttribute('data-res')];
        $$('[data-res]').forEach(function (x) { x.setAttribute('aria-pressed', x === b ? 'true' : 'false'); });
        $('.rs-fk', feat).textContent = d.k; $('.rs-fa', feat).textContent = d.a; $('.rs-fd', feat).innerHTML = d.d;
        feat.classList.remove('sw'); void feat.offsetWidth; feat.classList.add('sw');
      }
      b.addEventListener('click', show);
      b.addEventListener('mouseenter', function () { if (matchMedia('(hover: hover)').matches) show(); });
    });
  }

  // article navigator and reading bar
  var prose = $('article.prose'), aside = $('.aside-sticky');
  if (prose) {
    var bar = document.createElement('div'); bar.className = 'bar'; document.body.appendChild(bar);
    var tk = false;
    addEventListener('scroll', function () {
      if (tk) return; tk = true;
      requestAnimationFrame(function () {
        var r = prose.getBoundingClientRect(), h = Math.max(1, r.height - innerHeight * .6);
        bar.style.transform = 'scaleX(' + Math.min(1, Math.max(0, -r.top / h)) + ')'; tk = false;
      });
    }, { passive: true });
    var hs = $$(':scope > h2', prose);
    if (aside && hs.length >= 3) {
      var nav = document.createElement('nav'); nav.className = 'toc';
      nav.setAttribute('aria-label', RM.lang === 'es' ? 'En esta página' : 'On this page');
      nav.innerHTML = '<p>' + (RM.lang === 'es' ? 'En esta página' : 'On this page') + '</p>';
      hs.forEach(function (h, i) {
        if (!h.id) h.id = 's' + (i + 1);
        var a = document.createElement('a'); a.href = '#' + h.id; a.textContent = h.textContent.trim(); nav.appendChild(a);
      });
      var c = $('.consult', aside); aside.insertBefore(nav, c ? c.nextSibling : aside.firstChild);
      if ('IntersectionObserver' in window) {
        var links = $$('a', nav);
        var io = new IntersectionObserver(function (en) {
          en.forEach(function (x) { if (x.isIntersecting) links.forEach(function (l) { l.classList.toggle('on', l.getAttribute('href') === '#' + x.target.id); }); });
        }, { rootMargin: '-100px 0px -65% 0px' });
        hs.forEach(function (h) { io.observe(h); });
      }
    }
  }

  // gentle entrance for home sections
  if (!reduce && 'IntersectionObserver' in window) {
    var targets = $$('.home .sh, .rs-grid, .in-grid, .pt, .tm-row, .st-grid, .rc-in, .pa-grid, .qs-in');
    targets.forEach(function (t) { t.setAttribute('data-rv', ''); });
    var ro = new IntersectionObserver(function (en) {
      en.forEach(function (x) { if (x.isIntersecting) { x.target.classList.add('in'); ro.unobserve(x.target); } });
    }, { rootMargin: '0px 0px -8% 0px' });
    targets.forEach(function (t) { ro.observe(t); });
  }
})();
