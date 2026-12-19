/* Concept 3 interface: case review drawer, keyboard search, mobile dock, on-this-page navigator. */
(function () {
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Search: Cmd/Ctrl+K or "/" opens the site search
  document.addEventListener('keydown', function (e) {
    var t = e.target, typing = t && (t.tagName === 'INPUT' || t.tagName === 'TEXTAREA' || t.isContentEditable);
    if ((e.key === 'k' && (e.metaKey || e.ctrlKey)) || (e.key === '/' && !typing)) {
      var b = $('.c3-search') || $('.search-btn');
      if (b) { e.preventDefault(); b.click(); }
    }
  });
  if (!/Mac|iPhone|iPad/.test(navigator.platform)) $$('.c3-search kbd').forEach(function (k) { k.textContent = 'Ctrl K'; });

  // Dock menu opens the main menu drawer
  $$('[data-dock-menu]').forEach(function (b) {
    b.addEventListener('click', function () { var m = $('.c3-menu'); if (m) m.click(); });
  });

  // Case review drawer
  var rv = $('#review'), last = null;
  function openReview(kind) {
    if (!rv) return;
    last = document.activeElement;
    var nav = $('#nav.open'); if (nav) { var c = $('.nav-close', nav); if (c) c.click(); }
    rv.hidden = false;
    requestAnimationFrame(function () { rv.classList.add('on'); });
    document.documentElement.classList.add('vbox-open');
    if (kind) $$('input[name=case_type]', rv).forEach(function (i) { i.checked = i.value === kind; });
    setTimeout(function () { var f = $('.c3-review-close', rv); if (f) f.focus(); }, 60);
  }
  function closeReview() {
    if (!rv || rv.hidden) return;
    rv.classList.remove('on');
    document.documentElement.classList.remove('vbox-open');
    setTimeout(function () { rv.hidden = true; }, reduce ? 0 : 300);
    if (last) last.focus();
  }
  document.addEventListener('click', function (e) {
    var t = e.target.closest && e.target.closest('[data-review], a[href="#review"]');
    if (t) { e.preventDefault(); openReview(t.getAttribute('data-kind')); }
  });
  if (rv) {
    $('.c3-review-close', rv).addEventListener('click', closeReview);
    rv.addEventListener('click', function (e) { if (e.target === rv) closeReview(); });
    document.addEventListener('keydown', function (e) {
      if (rv.hidden) return;
      if (e.key === 'Escape') closeReview();
      if (e.key === 'Tab') {
        var f = $$('button, input, textarea, a[href]', rv).filter(function (x) { return x.offsetParent !== null && x.tabIndex !== -1; });
        if (!f.length) return;
        if (e.shiftKey && document.activeElement === f[0]) { e.preventDefault(); f[f.length - 1].focus(); }
        else if (!e.shiftKey && document.activeElement === f[f.length - 1]) { e.preventDefault(); f[0].focus(); }
      }
    });
  }

  // Reading progress + on-this-page navigator for long articles
  var prose = $('article.prose'), aside = $('.aside-sticky');
  if (prose) {
    var bar = document.createElement('div'); bar.className = 'c3-progress'; document.body.appendChild(bar);
    var tick = false;
    addEventListener('scroll', function () {
      if (tick) return; tick = true;
      requestAnimationFrame(function () {
        var r = prose.getBoundingClientRect(), h = Math.max(1, r.height - innerHeight * 0.6);
        bar.style.transform = 'scaleX(' + Math.min(1, Math.max(0, -r.top / h)) + ')';
        tick = false;
      });
    }, { passive: true });
  }
  if (prose && aside) {
    var hs = $$(':scope > h2', prose);
    if (hs.length >= 3) {
      var es = document.documentElement.lang === 'es';
      var box = document.createElement('nav'); box.className = 'c3-toc'; box.setAttribute('aria-label', es ? 'En esta página' : 'On this page');
      var ol = document.createElement('ol');
      hs.forEach(function (h, i) {
        if (!h.id) h.id = 's-' + (i + 1) + '-' + h.textContent.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 40);
        var li = document.createElement('li'), a = document.createElement('a');
        a.href = '#' + h.id; a.textContent = h.textContent.trim();
        li.appendChild(a); ol.appendChild(li);
      });
      box.innerHTML = '<h2>' + (es ? 'En esta página' : 'On this page') + '</h2>';
      box.appendChild(ol);
      var consult = $('.consult', aside);
      if (consult && consult.nextSibling) aside.insertBefore(box, consult.nextSibling); else aside.appendChild(box);
      var links = $$('a', box);
      if ('IntersectionObserver' in window) {
        var io = new IntersectionObserver(function (en) {
          en.forEach(function (x) {
            if (x.isIntersecting) {
              links.forEach(function (l) { l.classList.toggle('on', l.getAttribute('href') === '#' + x.target.id); });
            }
          });
        }, { rootMargin: '-90px 0px -65% 0px' });
        hs.forEach(function (h) { io.observe(h); });
      }
    }
  }
})();
