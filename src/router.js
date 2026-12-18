/* Preview router: every page of the site lives in pages/*.json and is shown by its #name */
(function () {
  var main = document.getElementById('main'), index = null, cache = {}, current = null;
  function getJSON(u) { return fetch(u).then(function (r) { return r.json(); }); }
  function idx() { return index ? Promise.resolve(index) : getJSON('pages/index.json').then(function (d) { return index = d; }); }
  function load(name) {
    return idx().then(function (ix) {
      var key = ix[name];
      if (!key) return null;
      return (cache[key] ? Promise.resolve(cache[key]) : getJSON('pages/' + key + '.json').then(function (d) { return cache[key] = d; })).then(function (d) { return d[name]; });
    });
  }
  function show() {
    var name = decodeURIComponent(location.hash.slice(1)) || 'home';
    if (name === current) return;
    idx().then(function (ix) {
      if (!ix[name]) { var el = document.getElementById(name); if (el) el.scrollIntoView(); if (current) return; name = 'home'; }
      return load(name).then(function (pg) {
        if (!pg) return;
        var first = current === null; current = name;
        var nav = document.getElementById('nav');
        if (nav && nav.classList.contains('open')) { var c = nav.querySelector('.nav-close'); if (c) c.click(); }
        main.style.opacity = 0;
        setTimeout(function () {
          main.innerHTML = pg.h;
          document.title = pg.t;
          document.body.classList.toggle('is-home', !!pg.home);
          var bar = document.querySelector('.progress');
          if (pg.progress && !bar) { bar = document.createElement('div'); bar.className = 'progress'; document.body.appendChild(bar); }
          if (!pg.progress && bar) bar.remove();
          if (window.__lenis) window.__lenis.scrollTo(0, { immediate: true }); else window.scrollTo(0, 0);
          var go = function () { if (window.__rmReinit) window.__rmReinit(); main.style.transition = 'opacity .35s'; main.style.opacity = 1; };
          window.__rmReinit ? go() : addEventListener('load', go);
        }, first ? 0 : 180);
      });
    });
  }
  addEventListener('hashchange', show);
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', show); else show();
})();
