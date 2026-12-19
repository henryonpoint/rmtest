/* Roberts Markland, concept 3 script. */
(function () {
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

  // header and quick bar
  var hd = $('.hd'), bar = $('.bar'), hero = $('.hero, .bio-hero, .ct');
  function onScroll() {
    var y = scrollY;
    if (hd) hd.classList.toggle('on', y > 10);
    if (bar) {
      var limit = hero ? hero.offsetTop + hero.offsetHeight * 0.6 : 400;
      var nearEnd = $('.close') && $('.close').getBoundingClientRect().top < innerHeight * 0.9;
      bar.classList.toggle('show', y > limit && !nearEnd);
    }
  }
  addEventListener('scroll', onScroll, { passive: true }); onScroll();

  // mobile menu
  var mb = $('.hd-menu'), menu = $('#menu');
  if (mb && menu) mb.addEventListener('click', function () {
    var open = menu.hidden; menu.hidden = !open; mb.setAttribute('aria-expanded', String(open));
    if (open) hd.classList.add('on');
  });

  // strike-through story rows
  var rows = $$('.sk');
  if (rows.length) {
    if (reduce || !('IntersectionObserver' in window)) rows.forEach(function (r) { r.classList.add('in'); });
    else {
      var io = new IntersectionObserver(function (en) {
        en.forEach(function (x) { if (x.isIntersecting) { x.target.classList.add('in'); io.unobserve(x.target); } });
      }, { rootMargin: '0px 0px -30% 0px' });
      rows.forEach(function (r) { io.observe(r); });
    }
  }

  // count up the featured result
  var big = $('[data-count]');
  if (big && !reduce && 'IntersectionObserver' in window) {
    var n = +big.getAttribute('data-count'), small = big.querySelector('small').outerHTML;
    var io2 = new IntersectionObserver(function (en) {
      if (!en[0].isIntersecting) return; io2.disconnect();
      var t0 = performance.now();
      (function tick(t) {
        var p = Math.min(1, (t - t0) / 1400), v = Math.round(n * (1 - Math.pow(1 - p, 3)));
        big.innerHTML = '$' + v + small; if (p < 1) requestAnimationFrame(tick);
      })(t0);
    }, { threshold: .5 });
    io2.observe(big);
  }

  // client quotes
  var qs = $$('.q'), dots = $$('.q-dots button'), qi = 0, qt;
  function showQ(i) {
    qi = i; qs.forEach(function (q, k) { q.classList.toggle('on', k === i); });
    dots.forEach(function (d, k) { if (k === i) d.setAttribute('aria-current', 'true'); else d.removeAttribute('aria-current'); });
    clearTimeout(qt); if (!reduce && qs.length > 1) qt = setTimeout(function () { showQ((qi + 1) % qs.length); }, 8000);
  }
  dots.forEach(function (d, k) { d.addEventListener('click', function () { showQ(k); }); });
  if (qs.length) showQ(0);

  // contact flow
  var flow = $('.flow');
  if (flow) {
    var steps = $$('.step', flow), cur = 1, total = 4;
    var back = $('.flow-back', flow), count = $('.flow-count b', flow), fill = $('.flow-bar span', flow);
    function go(n) {
      cur = n;
      steps.forEach(function (s) { s.classList.toggle('on', +s.getAttribute('data-step') === n); });
      back.hidden = n === 1 || n > total;
      if (n <= total) { count.textContent = n; fill.style.width = (n / total * 100) + '%'; }
      else { $('.flow-count', flow).style.visibility = 'hidden'; fill.style.width = '100%'; }
      var s = $('.step.on', flow); var f = s && s.querySelector('legend, h2');
      if (s && n > 1) { var top = flow.getBoundingClientRect().top + scrollY - 100; if (scrollY > top) scrollTo({ top: top, behavior: reduce ? 'auto' : 'smooth' }); }
      var first = s && s.querySelector('input:not([type=radio]), textarea'); if (first && n > 2) setTimeout(function () { first.focus({ preventScroll: true }); }, 300);
    }
    $$('.step[data-step="1"] input, .step[data-step="2"] input', flow).forEach(function (i) {
      i.addEventListener('change', function () { setTimeout(function () { go(cur + 1); }, 260); });
    });
    $('.step-next', flow).addEventListener('click', function () { go(4); });
    back.addEventListener('click', function () { go(Math.max(1, cur - 1)); });
    flow.addEventListener('submit', function (e) {
      e.preventDefault();
      var name = flow.querySelector('[name=name]'), phone = flow.querySelector('[name=phone]');
      if (!name.value.trim()) { name.focus(); name.setCustomValidity('Please add your name'); name.reportValidity(); name.setCustomValidity(''); return; }
      if (!phone.value.trim()) { phone.focus(); phone.setCustomValidity('Please add a phone number'); phone.reportValidity(); phone.setCustomValidity(''); return; }
      $('.done-name', flow).textContent = ', ' + name.value.trim().split(' ')[0];
      go(5); $('.step-done', flow).focus();
    });
    var type = new URLSearchParams(location.search).get('type');
    if (type) { var r = flow.querySelector('input[name=case_type][value="' + type + '"]'); if (r) { r.checked = true; go(2); } }
  }
})();
