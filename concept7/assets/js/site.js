/* Roberts Markland, concept 7. Vanilla JS, no dependencies. */
(function () {
  var doc = document.documentElement;
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (reduce) doc.classList.add('reduced');

  /* ---------- opening sequence ---------- */
  var cues = Array.prototype.slice.call(document.querySelectorAll('[data-at]'));
  var timers = [];
  var finished = false;

  function finish(fast) {
    if (finished) return;
    finished = true;
    timers.forEach(clearTimeout);
    if (fast) doc.classList.add('skipped');
    cues.forEach(function (el) {
      if (el.hasAttribute('data-out')) { el.classList.add('out'); return; }
      el.classList.add('on');
    });
    var lit = document.querySelector('[data-lit]');
    if (lit) lit.classList.add('lit');
    removeSkip();
  }

  function onSkip(e) {
    if (e && e.type === 'keydown' && (e.metaKey || e.ctrlKey || e.altKey)) return;
    finish(true);
  }
  var skipEvents = ['wheel', 'touchstart', 'keydown', 'pointerdown'];
  function removeSkip() {
    skipEvents.forEach(function (t) { window.removeEventListener(t, onSkip, { passive: true }); });
    window.removeEventListener('scroll', onScrollSkip);
  }
  function onScrollSkip() { if (window.scrollY > 8) finish(true); }

  if (cues.length) {
    if (reduce || window.scrollY > 10 || location.hash) {
      finish(false);
    } else {
      skipEvents.forEach(function (t) { window.addEventListener(t, onSkip, { passive: true }); });
      window.addEventListener('scroll', onScrollSkip, { passive: true });
      var last = 0;
      cues.forEach(function (el) {
        var at = parseInt(el.getAttribute('data-at'), 10) || 0;
        last = Math.max(last, at);
        timers.push(setTimeout(function () {
          if (el.hasAttribute('data-out')) el.classList.add('out');
          else el.classList.add('on');
        }, at));
      });
      var lit = document.querySelector('[data-lit]');
      if (lit) timers.push(setTimeout(function () { lit.classList.add('lit'); }, 300));
      timers.push(setTimeout(function () { finished = true; removeSkip(); }, last + 50));
    }
  }

  /* ---------- header: solid once past the opening ---------- */
  var header = document.querySelector('.site-header');
  function headerState() {
    if (!header) return;
    header.classList.toggle('solid', window.scrollY > window.innerHeight * 0.6);
  }
  window.addEventListener('scroll', headerState, { passive: true });
  headerState();

  /* ---------- mobile menu ---------- */
  var menuBtn = document.querySelector('.menu-btn');
  var mnav = document.getElementById('mobile-nav');
  if (menuBtn && mnav) {
    menuBtn.addEventListener('click', function () {
      var open = menuBtn.getAttribute('aria-expanded') === 'true';
      menuBtn.setAttribute('aria-expanded', String(!open));
      menuBtn.textContent = open ? 'Menu' : 'Close';
      mnav.classList.toggle('open', !open);
      if (!open) { var f = mnav.querySelector('a'); if (f) f.focus(); }
    });
    mnav.addEventListener('click', function (e) {
      if (e.target.closest('a')) { menuBtn.click(); }
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && mnav.classList.contains('open')) { menuBtn.click(); menuBtn.focus(); }
    });
  }

  /* ---------- slow reveals ---------- */
  var reveals = document.querySelectorAll('.reveal, .still-img');
  if ('IntersectionObserver' in window && !reduce) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); }
      });
    }, { rootMargin: '0px 0px -12% 0px', threshold: 0.08 });
    reveals.forEach(function (el) { io.observe(el); });
  } else {
    reveals.forEach(function (el) { el.classList.add('in'); });
  }

  /* ---------- pinned sequences: one beat at a time ---------- */
  var seqs = Array.prototype.slice.call(document.querySelectorAll('[data-seq]'));
  function updateSeqs() {
    seqs.forEach(function (seq) {
      var items = seq._items, n = items.length;
      var r = seq.getBoundingClientRect();
      var span = r.height - window.innerHeight;
      var p = span > 0 ? Math.min(Math.max(-r.top / span, 0), 0.9999) : 0;
      var idx = Math.floor(p * n);
      if (idx !== seq._idx) {
        seq._idx = idx;
        items.forEach(function (it, i) {
          it.classList.toggle('active', i === idx);
          it.setAttribute('aria-hidden', i === idx ? 'false' : 'true');
        });
        (seq._ticks || []).forEach(function (t, i) { t.classList.toggle('active', i === idx); });
        if (seq._count) seq._count.textContent = String(idx + 1).padStart(2, '0') + ' / ' + String(n).padStart(2, '0');
      }
    });
  }
  if (seqs.length && !reduce) {
    seqs.forEach(function (seq) {
      seq._items = Array.prototype.slice.call(seq.querySelectorAll('[data-item]'));
      seq._ticks = Array.prototype.slice.call(seq.querySelectorAll('[data-tick]'));
      seq._count = seq.querySelector('[data-count]');
      seq._idx = -1;
      seq.style.setProperty('--n', seq._items.length);
    });
    var ticking = false;
    window.addEventListener('scroll', function () {
      if (!ticking) { ticking = true; requestAnimationFrame(function () { ticking = false; updateSeqs(); }); }
    }, { passive: true });
    window.addEventListener('resize', updateSeqs);
    updateSeqs();
  }

  /* ---------- "What happened?" picker ---------- */
  var picker = document.querySelector('[data-picker]');
  if (picker) {
    var chips = picker.querySelectorAll('.chip');
    var actions = picker.querySelector('.picker-actions');
    var chosen = picker.querySelector('[data-chosen]');
    var textLink = picker.querySelector('[data-text-link]');
    var formLink = picker.querySelector('[data-form-link]');
    var formBase = formLink.getAttribute('href').split('?')[0];
    chips.forEach(function (chip) {
      chip.addEventListener('click', function () {
        chips.forEach(function (c) { c.setAttribute('aria-pressed', 'false'); });
        chip.setAttribute('aria-pressed', 'true');
        var label = chip.getAttribute('data-label');
        var topic = chip.getAttribute('data-topic');
        var body = 'Hello, I would like a free consultation about ' + label.toLowerCase() + '. My name is ';
        textLink.setAttribute('href', 'sms:+17138437021?&body=' + encodeURIComponent(body));
        formLink.setAttribute('href', formBase + '?topic=' + encodeURIComponent(topic));
        chosen.textContent = label + '. We are ready to listen.';
        actions.hidden = false;
        actions.style.visibility = 'visible';
        actions.style.opacity = '1';
      });
    });
  }

  /* ---------- contact form ---------- */
  var form = document.querySelector('[data-contact-form]');
  if (form) {
    var params = new URLSearchParams(location.search);
    var topic = params.get('topic');
    var sel = form.querySelector('select[name="topic"]');
    if (topic && sel && sel.querySelector('option[value="' + topic.replace(/[^a-z-]/g, '') + '"]')) {
      sel.value = topic;
    }
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      if (!form.checkValidity()) { form.reportValidity(); return; }
      var wrap = form.closest('.form');
      wrap.classList.add('sent');
      var c = wrap.querySelector('.confirm');
      c.setAttribute('tabindex', '-1');
      c.focus();
    });
  }
})();
