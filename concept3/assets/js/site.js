/* Roberts Markland LLP, concept 3 (v4). Vanilla JS. Motion uses transform and opacity only. */
(function () {
  "use strict";
  var root = document.documentElement;
  var still = root.classList.contains("still");
  var vh = window.innerHeight, vw = window.innerWidth;

  function clamp(v, a, b) { return Math.min(b, Math.max(a, v)); }
  function ease(t) { return 1 - Math.pow(1 - t, 3); }
  function $all(sel, ctx) { return Array.prototype.slice.call((ctx || document).querySelectorAll(sel)); }

  /* ---------- word splitting ---------- */
  function splitWords(el, cls, keepSpaces) {
    var n = 0;
    (function walk(node) {
      Array.prototype.slice.call(node.childNodes).forEach(function (child) {
        if (child.nodeType === 3) {
          var parts = child.textContent.split(/(\s+)/);
          var frag = document.createDocumentFragment();
          parts.forEach(function (part) {
            if (!part) return;
            if (/^\s+$/.test(part)) { frag.appendChild(document.createTextNode(keepSpaces ? part : " ")); return; }
            if (cls === "w") {
              var w = document.createElement("span"); w.className = "w";
              var wi = document.createElement("span"); wi.className = "wi"; wi.textContent = part;
              wi.style.setProperty("--i", n++);
              w.appendChild(wi); frag.appendChild(w);
            } else {
              var s = document.createElement("span"); s.className = "sw"; s.textContent = part;
              s.style.setProperty("--i", n++); frag.appendChild(s);
            }
          });
          child.parentNode.replaceChild(frag, child);
        } else if (child.nodeType === 1 && !child.classList.contains("sr-only")) { walk(child); }
      });
    })(el);
    return n;
  }
  if (!still) {
    $all("[data-split]").forEach(function (el) {
      if (!el.hasAttribute("aria-label")) el.setAttribute("aria-label", el.textContent.replace(/\s+/g, " ").trim());
      splitWords(el, "w");
      $all(".w", el).forEach(function (w) { w.setAttribute("aria-hidden", "true"); });
    });
    $all("[data-scrub]").forEach(function (el) {
      var n = splitWords(el, "sw", true);
      el.style.setProperty("--n", n);
    });
  }

  /* ---------- reveal on enter ---------- */
  var revealEls = $all("[data-split], [data-rise], .reveal, [data-count]");
  if ("IntersectionObserver" in window && !still) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (!e.isIntersecting) return;
        e.target.classList.add("in");
        if (e.target.hasAttribute("data-count")) countUp(e.target);
        io.unobserve(e.target);
      });
    }, { rootMargin: "0px 0px -10% 0px", threshold: 0.01 });
    revealEls.forEach(function (el) { io.observe(el); });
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
    var final = el.getAttribute("data-final");
    var dur = 1700, t0 = null;
    function step(t) {
      if (!t0) t0 = t;
      var k = clamp((t - t0) / dur, 0, 1);
      el.textContent = Math.round(target * (1 - Math.pow(1 - k, 4)));
      if (k < 1) requestAnimationFrame(step); else el.textContent = final;
    }
    requestAnimationFrame(step);
  }

  /* ---------- marquees: steady drift, eased boost and reversal with scroll ---------- */
  var marquees = $all("[data-marquee]").map(function (m) {
    var group = m.querySelector(".marquee-group");
    var clone = group.cloneNode(true);
    clone.setAttribute("aria-hidden", "true");
    m.appendChild(clone);
    if (!still) { var c2 = group.cloneNode(true); c2.setAttribute("aria-hidden", "true"); m.appendChild(c2); }
    return { el: m, group: group, x: 0, dir: 1, speed: parseFloat(m.getAttribute("data-speed") || "40"), base: parseFloat(m.getAttribute("data-marquee") || "1"), visible: true };
  });
  if ("IntersectionObserver" in window) {
    var mio = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) { marquees.forEach(function (m) { if (m.el === e.target) m.visible = e.isIntersecting; }); });
    });
    marquees.forEach(function (m) { mio.observe(m.el); });
  }

  /* ---------- scroll engine ---------- */
  var hero = document.querySelector(".hero");
  var heroTags = $all(".hero-tag");
  var journey = document.querySelector(".journey");
  var jTrack = journey && journey.querySelector(".journey-track");
  var jCount = journey && journey.querySelector(".meter-count b");
  var jCards = jTrack ? $all(".j-card", jTrack) : [];
  var progress = $all("[data-progress]");
  var parallax = $all("[data-parallax]");
  var tones = $all("[data-tone]");
  var field = document.querySelector(".bgfield");
  var fieldLayers = {};
  if (field) $all("i", field).forEach(function (i) { fieldLayers[i.getAttribute("data-c")] = i; });
  var currentTone = null;
  var lastY = window.scrollY, velocity = 0, scrollDir = 1, ticking = false;

  function setTone(t) {
    if (t === currentTone || !fieldLayers[t]) return;
    if (currentTone && fieldLayers[currentTone]) fieldLayers[currentTone].classList.remove("on");
    fieldLayers[t].classList.add("on");
    currentTone = t;
  }

  function update() {
    ticking = false;
    var y = window.scrollY;
    var dy = y - lastY;
    if (dy !== 0) scrollDir = dy > 0 ? 1 : -1;
    velocity = velocity * 0.7 + dy * 0.3;
    lastY = y;

    root.classList.toggle("solid", y > 40);
    if (!root.classList.contains("menu-open")) {
      if (y > 600 && dy > 6) root.classList.add("scrolled-down");
      else if (dy < -6 || y < 300) root.classList.remove("scrolled-down");
    }

    if (hero) {
      var hr = hero.getBoundingClientRect();
      root.classList.toggle("hero-visible", hr.bottom > vh * 0.9);
    }
    if (still) return;

    /* hero: photo grows behind the headline, tags drift away, headline settles */
    if (hero) {
      var p = clamp(-hr.top / Math.max(1, hr.height - vh), 0, 1);
      var g = ease(clamp(p / 0.8, 0, 1));
      var mobile = vw <= 760;
      var s0 = mobile ? 0.62 : 0.5;
      hero.style.setProperty("--hp", p.toFixed(4));
      hero.style.setProperty("--ph-s", (s0 + (1 - s0) * g).toFixed(4));
      hero.style.setProperty("--ph-y", ((mobile ? -9 : -5) * (1 - g)).toFixed(2) + "%");
      hero.style.setProperty("--shade", clamp((g - 0.25) / 0.6, 0, 1).toFixed(3));
      hero.style.setProperty("--ht-s", (1 - (mobile ? 0.12 : 0.16) * g).toFixed(4));
      hero.style.setProperty("--ht-y", (g * (mobile ? 6 : 14)).toFixed(1) + "px");
      var tp = ease(clamp(p / 0.45, 0, 1));
      heroTags.forEach(function (t) {
        t.style.setProperty("--tp", tp.toFixed(4));
        t.style.setProperty("--tag-o", (1 - clamp((p - 0.12) / 0.3, 0, 1)).toFixed(3));
      });
    }

    /* journey: pinned, cards slide sideways */
    if (journey && jTrack) {
      var jr = journey.getBoundingClientRect();
      var jp = clamp(-jr.top / Math.max(1, jr.height - vh), 0, 1);
      var q = clamp((jp - 0.04) / 0.9, 0, 1);
      var dist = Math.max(0, jTrack.scrollWidth - vw);
      jTrack.style.transform = "translate3d(" + (-q * dist).toFixed(1) + "px,0,0)";
      journey.style.setProperty("--q", q.toFixed(4));
      if (jCount) jCount.textContent = "0" + Math.min(jCards.length, 1 + Math.floor(q * jCards.length * 0.999));
    }

    progress.forEach(function (el) {
      var r = el.getBoundingClientRect();
      var mode = el.getAttribute("data-progress");
      var v;
      if (mode === "leave") v = clamp(-r.top / Math.max(1, r.height * 0.9), 0, 1);
      else if (mode === "enter") v = ease(clamp((vh - r.top) / (vh * 0.7), 0, 1));
      else { var c = r.top + r.height / 2; v = clamp((vh * 0.9 - c) / (vh * 0.5), 0, 1); }
      el.style.setProperty("--p", v.toFixed(4));
    });

    parallax.forEach(function (el) {
      var r = el.getBoundingClientRect();
      var f = parseFloat(el.getAttribute("data-parallax"));
      el.style.setProperty("--py", ((r.top + r.height / 2 - vh / 2) * f).toFixed(1) + "px");
    });

    /* color field: crossfade to the tone of the section under the reading line */
    if (field && tones.length) {
      var line = vh * 0.7;
      for (var i = tones.length - 1; i >= 0; i--) {
        var b = tones[i].getBoundingClientRect();
        if (b.top <= line && b.bottom > 0) { setTone(tones[i].getAttribute("data-tone")); break; }
      }
    }
  }
  function onScroll() { if (!ticking) { ticking = true; requestAnimationFrame(update); } }
  window.addEventListener("scroll", onScroll, { passive: true });
  window.addEventListener("resize", function () { vh = window.innerHeight; vw = window.innerWidth; setDock(); onScroll(); });

  var tPrev = null;
  function loop(t) {
    if (tPrev === null) tPrev = t;
    var dt = Math.min(0.05, (t - tPrev) / 1000); tPrev = t;
    velocity *= 0.9;
    var boost = Math.min(2.2, Math.abs(velocity) * 0.05);
    marquees.forEach(function (m) {
      m.dir += (scrollDir - m.dir) * Math.min(1, dt * 2.5);
      if (!m.visible) return;
      var w = m.group.offsetWidth;
      if (!w) return;
      m.x -= m.base * m.dir * m.speed * (1 + boost) * dt;
      if (m.x <= -w) m.x += w;
      if (m.x > 0) m.x -= w;
      m.el.style.transform = "translate3d(" + m.x.toFixed(2) + "px,0,0)";
    });
    requestAnimationFrame(loop);
  }
  if (!still && marquees.length) requestAnimationFrame(loop);

  /* ---------- dock height keeps content clear of the phone bar ---------- */
  var dock = document.querySelector(".dock");
  function setDock() {
    if (!dock) return;
    root.style.setProperty("--dock-h", window.matchMedia("(max-width: 760px)").matches ? dock.offsetHeight + "px" : "0px");
  }
  setDock();
  update();

  /* ---------- menu ---------- */
  var menuBtn = document.querySelector(".menu-btn");
  var menu = document.getElementById("menu");
  function setMenu(open) {
    root.classList.toggle("menu-open", open);
    menuBtn.setAttribute("aria-expanded", open ? "true" : "false");
    menuBtn.querySelector(".lbl").textContent = open ? "Close" : "Menu";
    if (open) { menu.removeAttribute("inert"); menu.setAttribute("aria-hidden", "false"); var f = menu.querySelector("a"); if (f) f.focus(); }
    else { menu.setAttribute("inert", ""); menu.setAttribute("aria-hidden", "true"); }
  }
  if (menuBtn && menu) {
    menuBtn.addEventListener("click", function () { setMenu(!root.classList.contains("menu-open")); });
    document.addEventListener("keydown", function (e) { if (e.key === "Escape" && root.classList.contains("menu-open")) { setMenu(false); menuBtn.focus(); } });
    $all("a", menu).forEach(function (a) { a.addEventListener("click", function () { setMenu(false); }); });
    window.addEventListener("resize", function () { if (vw > 1180 && root.classList.contains("menu-open")) setMenu(false); });
  }

  /* ---------- "What happened?" picker ---------- */
  var TOPICS = {
    car: { label: "your crash", sms: "Hi, I was in a crash and would like a free consultation." },
    work: { label: "your injury at work", sms: "Hi, I was hurt at work and would like a free consultation." },
    offshore: { label: "your offshore or maritime injury", sms: "Hi, I was hurt offshore and would like a free consultation." },
    death: { label: "your loved one", sms: "Hi, I lost a loved one and would like to talk with someone about what happened." },
    property: { label: "your injury on unsafe property", sms: "Hi, I was hurt on someone's property and would like a free consultation." },
    product: { label: "the defective product", sms: "Hi, I was hurt by a defective product and would like a free consultation." },
    other: { label: "what happened", sms: "Hi, I need help with an injury case and would like a free consultation." }
  };
  function smsHref(body) { return "sms:+17138437021?&body=" + encodeURIComponent(body); }
  var panel = document.querySelector(".pick-panel");
  $all(".pick[data-topic]").forEach(function (btn) {
    btn.addEventListener("click", function () {
      var key = btn.getAttribute("data-topic"), t = TOPICS[key];
      $all(".pick[data-topic]").forEach(function (b) { b.setAttribute("aria-pressed", b === btn ? "true" : "false"); });
      if (!panel || !t) return;
      panel.querySelector(".pp-title").textContent = key === "death" ? "We are so sorry. Tell us about your loved one." : "Tell us about " + t.label + ".";
      panel.querySelector(".pp-sub").textContent = "Start a text and we will add your topic, or send a short message with it already chosen.";
      panel.querySelector(".pp-sms").href = smsHref(t.sms);
      var msg = panel.querySelector(".pp-msg");
      msg.href = msg.getAttribute("data-base") + "?topic=" + key + "#message";
      panel.classList.remove("flash"); void panel.offsetWidth; panel.classList.add("flash");
    });
  });

  /* ---------- contact form ---------- */
  var form = document.getElementById("contact-form");
  if (form) {
    var topic = new URLSearchParams(window.location.search).get("topic");
    var sel = form.querySelector("#f-topic");
    if (topic && sel) {
      topic = topic.replace(/[^a-z]/g, "");
      if (sel.querySelector('option[value="' + topic + '"]')) {
        sel.value = topic;
        var hint = document.getElementById("topic-hint");
        if (hint) hint.hidden = false;
      }
    }
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      var name = form.querySelector("#f-name"), phone = form.querySelector("#f-phone");
      var err = form.querySelector(".form-err");
      if (!name.value.trim() || !phone.value.trim()) { err.hidden = false; (name.value.trim() ? phone : name).focus(); return; }
      err.hidden = true;
      var confirm = document.getElementById("confirm");
      confirm.querySelector(".c-name").textContent = name.value.trim().split(/\s+/)[0];
      form.hidden = true; confirm.hidden = false; confirm.focus();
    });
    var again = document.getElementById("again");
    if (again) again.addEventListener("click", function () {
      document.getElementById("confirm").hidden = true; form.hidden = false; form.reset(); form.querySelector("#f-name").focus();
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
  requestAnimationFrame(function () { $all(".hero [data-split], .bio-hero [data-split], .page-hero [data-split]").forEach(function (el) { el.classList.add("in"); }); });
})();
