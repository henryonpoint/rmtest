/* Roberts Markland, concept 3. Vanilla motion: IntersectionObserver, requestAnimationFrame, CSS transforms. */
(function () {
  "use strict";
  var root = document.documentElement;
  var still = root.classList.contains("still");
  var COLORS = { ink: "#0a0c24", cobalt: "#2032d6", vermilion: "#ff4d2e", oxblood: "#6a0f24", ice: "#eceaff" };
  var vh = window.innerHeight;
  var vw = window.innerWidth;

  function clamp(v, a, b) { return Math.min(b, Math.max(a, v)); }
  function $all(sel, ctx) { return Array.prototype.slice.call((ctx || document).querySelectorAll(sel)); }

  /* ---------- split words for mask reveals ---------- */
  $all("[data-split]").forEach(function (el) {
    var i = 0;
    var walk = function (node) {
      Array.prototype.slice.call(node.childNodes).forEach(function (child) {
        if (child.nodeType === 3) {
          var parts = child.textContent.split(/(\s+)/);
          var frag = document.createDocumentFragment();
          parts.forEach(function (part) {
            if (!part) return;
            if (/^\s+$/.test(part)) { frag.appendChild(document.createTextNode(" ")); return; }
            var w = document.createElement("span"); w.className = "w";
            var wi = document.createElement("span"); wi.className = "wi"; wi.textContent = part;
            wi.style.setProperty("--i", i++);
            w.appendChild(wi); frag.appendChild(w);
          });
          child.parentNode.replaceChild(frag, child);
        } else if (child.nodeType === 1 && !child.classList.contains("sr")) {
          walk(child);
        }
      });
    };
    walk(el);
  });

  /* ---------- scroll-scrubbed words ---------- */
  $all("[data-scrub]").forEach(function (el) {
    var n = 0;
    var walk = function (node) {
      Array.prototype.slice.call(node.childNodes).forEach(function (child) {
        if (child.nodeType === 3) {
          var parts = child.textContent.split(/(\s+)/);
          var frag = document.createDocumentFragment();
          parts.forEach(function (part) {
            if (!part) return;
            if (/^\s+$/.test(part)) { frag.appendChild(document.createTextNode(part)); return; }
            var s = document.createElement("span"); s.className = "sw"; s.textContent = part;
            s.style.setProperty("--i", n++);
            frag.appendChild(s);
          });
          child.parentNode.replaceChild(frag, child);
        } else if (child.nodeType === 1) { walk(child); }
      });
    };
    walk(el);
    el.style.setProperty("--n", n);
    el.setAttribute("data-progress", el.getAttribute("data-progress") || "center");
  });

  /* ---------- reveal on enter ---------- */
  var revealEls = $all("[data-split], [data-rise], .reveal, [data-count]");
  if ("IntersectionObserver" in window && !still) {
    /* clipped elements report no intersection, so .reveal is watched through a proxy (its parent) */
    var proxyMap = new Map();
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) {
          var targets = proxyMap.get(e.target) || [e.target];
          targets.forEach(function (t) {
            t.classList.add("in");
            if (t.hasAttribute("data-count")) countUp(t);
          });
          io.unobserve(e.target);
        }
      });
    }, { rootMargin: "0px 0px -12% 0px", threshold: 0.01 });
    revealEls.forEach(function (el) {
      if (el.classList.contains("reveal")) {
        var host = el.parentElement;
        if (!proxyMap.has(host)) proxyMap.set(host, []);
        proxyMap.get(host).push(el);
        io.observe(host);
      } else { io.observe(el); }
    });
  } else {
    revealEls.forEach(function (el) { el.classList.add("in"); });
  }

  /* ---------- counters ---------- */
  $all("[data-count]").forEach(function (el) {
    el.setAttribute("data-final", el.textContent);
    if (!still) el.textContent = "0";
  });
  function countUp(el) {
    var target = parseFloat(el.getAttribute("data-count"));
    var dec = parseInt(el.getAttribute("data-dec") || "0", 10);
    var final = el.getAttribute("data-final");
    var dur = parseInt(el.getAttribute("data-dur") || "1800", 10);
    var t0 = null;
    function step(t) {
      if (!t0) t0 = t;
      var k = clamp((t - t0) / dur, 0, 1);
      var e = 1 - Math.pow(1 - k, 4);
      el.textContent = (target * e).toFixed(dec);
      if (k < 1) requestAnimationFrame(step); else el.textContent = final;
    }
    requestAnimationFrame(step);
  }

  /* ---------- marquees (scroll velocity reactive) ---------- */
  var marquees = $all("[data-marquee]").map(function (m) {
    var group = m.querySelector(".marquee-group");
    var clone = group.cloneNode(true);
    clone.setAttribute("aria-hidden", "true");
    $all("a, button", clone).forEach(function (a) { a.setAttribute("tabindex", "-1"); });
    m.appendChild(clone);
    return { el: m, group: group, x: 0, speed: parseFloat(m.getAttribute("data-speed") || "60"), dir: parseFloat(m.getAttribute("data-marquee") || "1"), visible: true };
  });
  if ("IntersectionObserver" in window) {
    var mio = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) { marquees.forEach(function (m) { if (m.el === e.target) m.visible = e.isIntersecting; }); });
    });
    marquees.forEach(function (m) { mio.observe(m.el); });
  }

  /* ---------- scroll engine ---------- */
  var pins = $all("[data-pin]");
  var progress = $all("[data-progress]");
  var parallax = $all("[data-parallax]");
  var stayTrack = document.querySelector(".stay-track");
  var stayPin = document.querySelector(".stay");
  var morph = $all("[data-bg]");
  var field = document.querySelector(".bgfield");
  var lastY = window.scrollY, velocity = 0, scrollDir = 1, currentBg = null;
  var ticking = false;

  function update() {
    ticking = false;
    var y = window.scrollY;
    var dy = y - lastY;
    if (dy !== 0) scrollDir = dy > 0 ? 1 : -1;
    velocity = velocity * 0.6 + dy * 0.4;
    lastY = y;

    if (y > 700 && dy > 4) root.classList.add("scrolled-down");
    else if (dy < -4 || y < 300) root.classList.remove("scrolled-down");

    if (still) return;

    pins.forEach(function (el) {
      var r = el.getBoundingClientRect();
      var p = clamp(-r.top / Math.max(1, r.height - vh), 0, 1);
      el.style.setProperty("--p", p.toFixed(4));
    });

    progress.forEach(function (el) {
      var r = el.getBoundingClientRect();
      var mode = el.getAttribute("data-progress");
      var p;
      if (mode === "leave") p = clamp(-r.top / Math.max(1, r.height * 0.8), 0, 1);
      else if (mode === "enter") p = clamp((vh - r.top) / (vh * 0.55), 0, 1);
      else { var c = r.top + r.height / 2; p = clamp((vh * 0.92 - c) / (vh * 0.5), 0, 1); }
      el.style.setProperty("--p", p.toFixed(4));
    });

    parallax.forEach(function (el) {
      var r = el.parentElement.getBoundingClientRect();
      var f = parseFloat(el.getAttribute("data-parallax"));
      var off = (r.top + r.height / 2 - vh / 2) * f;
      el.style.transform = "translate3d(0," + off.toFixed(1) + "px,0)";
    });

    if (stayTrack && stayPin) {
      var rr = stayPin.getBoundingClientRect();
      var p2 = clamp(-rr.top / Math.max(1, rr.height - vh), 0, 1);
      var q = clamp((p2 - 0.06) / 0.86, 0, 1);
      var dist = Math.max(0, stayTrack.scrollWidth - vw);
      stayTrack.style.transform = "translate3d(" + (-q * dist).toFixed(1) + "px,0,0)";
      stayPin.style.setProperty("--q", q.toFixed(4));
      var word = stayPin.querySelector(".stay-word");
      if (word) word.style.transform = "translate3d(" + (-q * vw * 0.25).toFixed(1) + "px,-50%,0)";
    }

    if (field && morph.length) {
      var mid = vh * 0.62, found = null;
      for (var i = 0; i < morph.length; i++) {
        var b = morph[i].getBoundingClientRect();
        if (b.top <= mid && b.bottom > mid) { found = morph[i]; break; }
      }
      if (found) {
        var c = found.getAttribute("data-bg");
        if (c !== currentBg) {
          currentBg = c; field.style.backgroundColor = COLORS[c] || c;
          document.body.setAttribute("data-theme", c);
        }
      }
    }
  }
  function onScroll() { if (!ticking) { ticking = true; requestAnimationFrame(update); } }
  window.addEventListener("scroll", onScroll, { passive: true });
  window.addEventListener("resize", function () { vh = window.innerHeight; vw = window.innerWidth; setDock(); onScroll(); });
  update();

  var tPrev = null;
  function loop(t) {
    if (tPrev === null) tPrev = t;
    var dt = Math.min(0.05, (t - tPrev) / 1000); tPrev = t;
    velocity *= 0.92;
    marquees.forEach(function (m) {
      if (!m.visible) return;
      var w = m.group.offsetWidth;
      if (!w) return;
      var boost = Math.min(10, Math.abs(velocity) * 0.25);
      m.x -= m.dir * scrollDir * m.speed * (1 + boost) * dt;
      if (m.x <= -w) m.x += w;
      if (m.x > 0) m.x -= w;
      m.el.style.transform = "translate3d(" + m.x.toFixed(2) + "px,0,0)";
    });
    requestAnimationFrame(loop);
  }
  if (!still && marquees.length) requestAnimationFrame(loop);

  /* ---------- dock height (keeps footer clear of the phone bar) ---------- */
  var dock = document.querySelector(".dock");
  function setDock() {
    if (!dock) return;
    var mobile = window.matchMedia("(max-width: 700px)").matches;
    root.style.setProperty("--dock-h", mobile ? dock.offsetHeight + "px" : "0px");
  }
  setDock();

  /* ---------- menu ---------- */
  var menuBtn = document.querySelector(".menu-btn");
  var nav = document.getElementById("site-nav");
  if (menuBtn && nav) {
    menuBtn.addEventListener("click", function () {
      var open = nav.classList.toggle("open");
      menuBtn.setAttribute("aria-expanded", open ? "true" : "false");
      menuBtn.querySelector(".lbl").textContent = open ? "Close" : "Menu";
    });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && nav.classList.contains("open")) { nav.classList.remove("open"); menuBtn.setAttribute("aria-expanded", "false"); menuBtn.querySelector(".lbl").textContent = "Menu"; menuBtn.focus(); }
    });
    $all("a", nav).forEach(function (a) { a.addEventListener("click", function () { nav.classList.remove("open"); menuBtn.setAttribute("aria-expanded", "false"); menuBtn.querySelector(".lbl").textContent = "Menu"; }); });
  }

  /* ---------- "What happened?" picker ---------- */
  var TOPICS = {
    car: { label: "a car, truck or motorcycle crash", sms: "Hi, I was in a crash and would like a free consultation." },
    work: { label: "an injury at work", sms: "Hi, I was hurt at work and would like a free consultation." },
    offshore: { label: "an offshore or maritime injury", sms: "Hi, I was hurt offshore and would like a free consultation." },
    death: { label: "the loss of a loved one", sms: "Hi, I lost a loved one and would like to talk with someone about what happened." },
    property: { label: "an injury on unsafe property", sms: "Hi, I was hurt on someone's property and would like a free consultation." },
    product: { label: "a defective product", sms: "Hi, I was hurt by a defective product and would like a free consultation." },
    other: { label: "something else", sms: "Hi, I need help with an injury case and would like a free consultation." }
  };
  var SMS = "7138437021";
  function smsHref(body) { return "sms:+1" + SMS + "?&body=" + encodeURIComponent(body); }
  var panel = document.querySelector(".pick-panel");
  $all(".pick").forEach(function (btn) {
    btn.addEventListener("pointermove", function (e) {
      var r = btn.getBoundingClientRect();
      btn.style.setProperty("--mx", ((e.clientX - r.left) / r.width * 100).toFixed(1) + "%");
      btn.style.setProperty("--my", ((e.clientY - r.top) / r.height * 100).toFixed(1) + "%");
    });
    btn.addEventListener("click", function () {
      var key = btn.getAttribute("data-topic");
      var t = TOPICS[key];
      $all(".pick").forEach(function (b) { b.setAttribute("aria-pressed", b === btn ? "true" : "false"); });
      if (!panel || !t) return;
      panel.querySelector(".pp-title").textContent = key === "death" ? "We are so sorry. Tell us about your loved one." : "Tell us about " + t.label + ".";
      var sms = panel.querySelector(".pp-sms");
      sms.href = smsHref(t.sms);
      var msg = panel.querySelector(".pp-msg");
      msg.href = msg.getAttribute("data-base") + "?topic=" + key + "#message";
      panel.classList.remove("flash"); void panel.offsetWidth; panel.classList.add("flash");
    });
  });

  /* ---------- contact form ---------- */
  var form = document.getElementById("contact-form");
  if (form) {
    var params = new URLSearchParams(window.location.search);
    var topic = params.get("topic");
    var sel = form.querySelector("#f-topic");
    if (topic && sel && sel.querySelector('option[value="' + topic.replace(/[^a-z]/g, "") + '"]')) {
      sel.value = topic;
      var hint = document.getElementById("topic-hint");
      if (hint) { hint.hidden = false; }
    }
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      var name = form.querySelector("#f-name");
      var phone = form.querySelector("#f-phone");
      var err = form.querySelector(".form-err");
      if (!name.value.trim() || !phone.value.trim()) {
        err.hidden = false;
        (name.value.trim() ? phone : name).focus();
        return;
      }
      err.hidden = true;
      var confirm = document.getElementById("confirm");
      var first = name.value.trim().split(/\s+/)[0];
      confirm.querySelector(".c-name").textContent = first;
      form.hidden = true;
      confirm.hidden = false;
      confirm.focus();
    });
    var again = document.getElementById("again");
    if (again) again.addEventListener("click", function () {
      document.getElementById("confirm").hidden = true; form.hidden = false; form.reset(); form.querySelector("#f-name").focus();
    });
  }

  /* ---------- magnetic buttons (fine pointers only) ---------- */
  if (!still && window.matchMedia("(pointer: fine)").matches) {
    $all("[data-magnet]").forEach(function (b) {
      b.addEventListener("pointermove", function (e) {
        var r = b.getBoundingClientRect();
        var x = (e.clientX - r.left - r.width / 2) * 0.18, y = (e.clientY - r.top - r.height / 2) * 0.28;
        b.style.transform = "translate3d(" + x.toFixed(1) + "px," + y.toFixed(1) + "px,0)";
      });
      b.addEventListener("pointerleave", function () { b.style.transform = ""; });
    });
  }

  /* ---------- results: show all ---------- */
  var more = document.getElementById("show-all");
  if (more) more.addEventListener("click", function () {
    var list = document.getElementById("more-results");
    var open = list.hidden;
    list.hidden = !open;
    more.setAttribute("aria-expanded", open ? "true" : "false");
    more.querySelector(".lbl").textContent = open ? "Show fewer results" : "Show all 28 results";
  });

  /* hero entrance */
  requestAnimationFrame(function () { $all(".hero [data-split]").forEach(function (el) { el.classList.add("in"); }); });
})();
