(function () {
  var d = document, root = d.documentElement;
  root.classList.remove('no-js');
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // header state
  var header = d.querySelector('.site-header');
  function onScroll() { if (header) header.classList.toggle('scrolled', window.scrollY > 40); }
  onScroll(); window.addEventListener('scroll', onScroll, { passive: true });

  // mobile menu
  var mb = d.querySelector('.menu-btn'), nav = d.querySelector('.nav');
  if (mb && nav) {
    mb.addEventListener('click', function () {
      var open = nav.classList.toggle('open');
      mb.setAttribute('aria-expanded', open ? 'true' : 'false');
    });
    nav.addEventListener('click', function (e) {
      if (e.target.tagName === 'A') { nav.classList.remove('open'); mb.setAttribute('aria-expanded', 'false'); }
    });
  }

  // count up
  function countUp(el) {
    var end = parseFloat(el.getAttribute('data-count'));
    var pre = el.getAttribute('data-pre') || '', suf = el.getAttribute('data-suf') || '';
    var dec = (el.getAttribute('data-count').split('.')[1] || '').length;
    if (reduce) { el.textContent = pre + end.toFixed(dec) + suf; return; }
    var dur = 1300, t0 = null;
    function step(t) {
      if (!t0) t0 = t;
      var p = Math.min(1, (t - t0) / dur);
      var e = 1 - Math.pow(1 - p, 4);
      el.textContent = pre + (end * e).toFixed(dec) + suf;
      if (p < 1) requestAnimationFrame(step);
    }
    requestAnimationFrame(step);
  }

  // reveals, shine, counters
  var items = d.querySelectorAll('.rv, .rv-mask, [data-count], .foil[data-shine]');
  if ('IntersectionObserver' in window && !reduce) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (!en.isIntersecting) return;
        var el = en.target;
        el.classList.add('in');
        if (el.hasAttribute('data-count')) countUp(el);
        if (el.hasAttribute('data-shine')) el.classList.add('shine');
        io.unobserve(el);
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.12 });
    items.forEach(function (el) { io.observe(el); });
  } else {
    items.forEach(function (el) {
      el.classList.add('in');
      if (el.hasAttribute('data-count')) countUp(el);
    });
  }

  // "What happened?" picker
  var picker = d.querySelector('[data-picker]');
  if (picker) {
    var chips = picker.querySelectorAll('.chip');
    var sms = picker.querySelector('[data-sms]'), form = picker.querySelector('[data-form]'), label = picker.querySelector('[data-chosen]');
    var base = picker.getAttribute('data-contact') || 'contact/';
    function choose(chip) {
      chips.forEach(function (c) { c.setAttribute('aria-pressed', c === chip ? 'true' : 'false'); });
      var name = chip.getAttribute('data-name'), slug = chip.getAttribute('data-topic');
      label.textContent = name;
      var body = 'Hello Roberts Markland. I need help with: ' + name + '.';
      sms.setAttribute('href', 'sms:+17138437021?&body=' + encodeURIComponent(body));
      form.setAttribute('href', base + '?topic=' + encodeURIComponent(slug) + '#form');
    }
    chips.forEach(function (c) { c.addEventListener('click', function () { choose(c); }); });
  }

  // contact form: preselect topic, preview confirmation
  var f = d.querySelector('form[data-preview]');
  if (f) {
    var q = new URLSearchParams(location.search).get('topic');
    var sel = f.querySelector('select[name="topic"]');
    if (q && sel) {
      for (var i = 0; i < sel.options.length; i++) {
        if (sel.options[i].value === q) { sel.selectedIndex = i; break; }
      }
    }
    f.addEventListener('submit', function (e) {
      e.preventDefault();
      if (!f.reportValidity()) return;
      var c = d.getElementById('confirm');
      c.classList.add('show');
      c.focus();
    });
  }

  var y = d.querySelectorAll('[data-year]');
  y.forEach(function (el) { el.textContent = new Date().getFullYear(); });
})();
