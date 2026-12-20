(function () {
  "use strict";
  var doc = document.documentElement;
  doc.classList.remove("no-js");
  doc.classList.add("js");

  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var SMS = "+17138437021";

  var TOPICS = {
    crash: "Car or truck crash",
    work: "Hurt at work",
    offshore: "Offshore or maritime injury",
    loss: "Lost a loved one",
    property: "Unsafe property",
    product: "Defective product",
    other: "Something else"
  };

  function smsHref(topic) {
    var body = "Hi, I would like a free consultation.";
    if (topic && TOPICS[topic]) body += " What happened: " + TOPICS[topic] + ".";
    return "sms:" + SMS + "?&body=" + encodeURIComponent(body);
  }

  function clamp(v, a, b) { return Math.min(b, Math.max(a, v)); }
  function range(p, a, b) { return clamp((p - a) / (b - a), 0, 1); }
  function ease(t) { return 1 - Math.pow(1 - t, 3); }

  /* Page load: hero lines */
  requestAnimationFrame(function () {
    requestAnimationFrame(function () { document.body.classList.add("is-loaded"); });
  });

  /* Header shadow + dock visibility */
  var header = document.querySelector(".site-header");
  var dock = document.querySelector(".dock");
  var heroEl = document.querySelector(".hero, .page-hero");

  /* Mobile menu */
  var menuBtn = document.querySelector(".menu-btn");
  var mnav = document.getElementById("mobile-nav");
  if (menuBtn && mnav) {
    menuBtn.addEventListener("click", function () {
      var open = menuBtn.getAttribute("aria-expanded") === "true";
      menuBtn.setAttribute("aria-expanded", String(!open));
      mnav.classList.toggle("is-open", !open);
      mnav.setAttribute("aria-hidden", String(open));
      if (!open) { mnav.removeAttribute("inert"); } else { mnav.setAttribute("inert", ""); }
      document.body.style.overflow = open ? "" : "hidden";
    });
    mnav.addEventListener("click", function (e) {
      if (e.target.closest("a")) { menuBtn.click(); }
    });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && menuBtn.getAttribute("aria-expanded") === "true") { menuBtn.click(); menuBtn.focus(); }
    });
  }

  /* Reveal on view */
  var revealables = document.querySelectorAll("[data-reveal], .reveal-img");
  if ("IntersectionObserver" in window && !reduce) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { en.target.classList.add("is-in"); io.unobserve(en.target); }
      });
    }, { rootMargin: "0px 0px -10% 0px", threshold: 0.08 });
    revealables.forEach(function (el) { io.observe(el); });
  } else {
    revealables.forEach(function (el) { el.classList.add("is-in"); });
  }

  /* Count up */
  var counters = document.querySelectorAll("[data-count]");
  function runCount(el) {
    var target = parseFloat(el.getAttribute("data-count"));
    var dec = (el.getAttribute("data-count").split(".")[1] || "").length;
    var dur = 1800, start = null;
    function step(ts) {
      if (!start) start = ts;
      var t = clamp((ts - start) / dur, 0, 1);
      el.textContent = (target * ease(t)).toFixed(dec);
      if (t < 1) requestAnimationFrame(step);
    }
    requestAnimationFrame(step);
  }
  if ("IntersectionObserver" in window && !reduce) {
    var cio = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { runCount(en.target); cio.unobserve(en.target); }
      });
    }, { threshold: 0.4 });
    counters.forEach(function (el) { el.textContent = "0"; cio.observe(el); });
  }

  /* What happened picker */
  var picker = document.querySelector("[data-picker]");
  if (picker) {
    var chips = picker.querySelectorAll(".chip");
    var msg = picker.querySelector(".picker-msg");
    var textBtn = picker.querySelector("[data-pick-text]");
    var formBtn = picker.querySelector("[data-pick-form]");
    var formBase = formBtn.getAttribute("href").split(/[?#]/)[0];
    chips.forEach(function (c) {
      c.addEventListener("click", function () {
        var key = c.getAttribute("data-topic");
        chips.forEach(function (o) { o.setAttribute("aria-pressed", String(o === c)); });
        msg.innerHTML = "<strong>" + TOPICS[key] + ".</strong> We are sorry this happened. Text us now and your message is started for you, or send a few details through the form.";
        textBtn.setAttribute("href", smsHref(key));
        textBtn.querySelector("span").textContent = "Text us about this";
        formBtn.setAttribute("href", formBase + "?topic=" + key + "#message");
      });
    });
  }

  /* All generic text links get a starter message */
  document.querySelectorAll("[data-sms]").forEach(function (a) { a.setAttribute("href", smsHref(a.getAttribute("data-sms"))); });

  /* Contact form: preselect topic + preview confirmation */
  var form = document.querySelector("form.cform");
  if (form) {
    var params = new URLSearchParams(location.search);
    var t = params.get("topic");
    var sel = form.querySelector("#topic");
    if (t && TOPICS[t] && sel) { sel.value = t; }
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      if (!form.checkValidity()) { form.reportValidity(); return; }
      var name = (form.querySelector("#name").value || "").trim().split(" ")[0];
      var box = document.getElementById("confirm");
      box.querySelector("[data-name]").textContent = name ? ", " + name : "";
      form.hidden = true;
      box.classList.add("is-shown");
      box.setAttribute("tabindex", "-1");
      box.focus();
    });
  }

  /* Scroll-driven scenes */
  var heroImg = document.querySelector(".hero-frame, .bio-portrait");
  var promise = document.querySelector(".promise");
  var journey = document.querySelector(".journey");
  var closingBg = document.querySelector(".closing-bg img");
  var stages = journey ? journey.querySelectorAll(".stage") : [];
  var stops = journey ? journey.querySelectorAll(".track li") : [];
  var marker = journey ? journey.querySelector(".with-you") : null;
  var track = journey ? journey.querySelector(".track") : null;
  var pinMQ = window.matchMedia("(min-width: 960px) and (min-height: 620px)");
  var lastStage = -1;

  function setStage(i) {
    if (i === lastStage) return;
    lastStage = i;
    stages.forEach(function (s, k) {
      s.classList.toggle("is-active", k === i);
      s.classList.toggle("is-past", k < i);
    });
    stops.forEach(function (s, k) {
      s.classList.toggle("is-done", k <= i);
      s.classList.toggle("is-active", k === i);
    });
  }

  function frame() {
    var y = window.scrollY, vh = window.innerHeight;
    if (header) header.classList.toggle("is-scrolled", y > 8);
    if (dock && heroEl) dock.classList.toggle("is-shown", y > heroEl.offsetHeight * 0.6);

    if (reduce) return;

    if (heroImg) {
      var r = heroImg.getBoundingClientRect();
      var p = clamp(1 - (r.bottom / (vh + r.height)), 0, 1);
      heroImg.style.setProperty("--hs", (1.12 - 0.12 * ease(clamp(y / (vh * 0.9), 0, 1))).toFixed(4));
      if (heroImg.classList.contains("hero-frame")) heroImg.style.setProperty("--hy", (-p * 40).toFixed(1) + "px");
    }

    if (promise) {
      var pr = promise.getBoundingClientRect();
      var total = promise.offsetHeight - vh;
      var pp = clamp(-pr.top / total, 0, 1);
      var g = ease(range(pp, 0, 0.62));
      var st = promise.querySelector(".promise-sticky");
      st.style.setProperty("--ps", (0.56 + 0.44 * g).toFixed(4));
      st.style.setProperty("--pty", ((1 - g) * 9).toFixed(2) + "%");
      st.style.setProperty("--pis", (1.15 - 0.15 * g).toFixed(4));
      var io2 = range(pp, 0, 0.3);
      st.style.setProperty("--pi", (1 - io2).toFixed(3));
      st.style.setProperty("--piy", (-io2 * 30).toFixed(1) + "px");
      var o = ease(range(pp, 0.5, 0.82));
      st.style.setProperty("--po", o.toFixed(3));
      st.style.setProperty("--poy", ((1 - o) * 30).toFixed(1) + "px");
    }

    if (journey && pinMQ.matches) {
      var jr = journey.getBoundingClientRect();
      var jt = journey.offsetHeight - vh;
      var jp = clamp(-jr.top / jt, 0, 1);
      var n = stages.length;
      var idx = Math.min(n - 1, Math.floor(jp * n * 0.999));
      setStage(idx);
      journey.style.setProperty("--jp", jp.toFixed(4));
      if (marker && track && stops.length) {
        var first = stops[0], last = stops[stops.length - 1];
        var a = first.offsetTop + first.offsetHeight / 2;
        var b = last.offsetTop + last.offsetHeight / 2;
        var cur = stops[idx];
        var target = cur.offsetTop + cur.offsetHeight / 2;
        var smooth = a + (b - a) * jp;
        var pos = target * 0.65 + smooth * 0.35;
        marker.style.setProperty("--my", (track.offsetTop + pos - 22).toFixed(1) + "px");
      }
    }

    if (closingBg) {
      var cr = closingBg.parentElement.parentElement.getBoundingClientRect();
      var cp = clamp((vh - cr.top) / (vh + cr.height), 0, 1);
      closingBg.style.setProperty("--cy", ((cp - 0.5) * -60).toFixed(1) + "px");
    }
  }

  var ticking = false;
  function onScroll() {
    if (!ticking) { ticking = true; requestAnimationFrame(function () { ticking = false; frame(); }); }
  }
  window.addEventListener("scroll", onScroll, { passive: true });
  window.addEventListener("resize", onScroll);
  if (journey) {
    if (pinMQ.matches && !reduce) setStage(0);
    else stages.forEach(function (s) { s.classList.add("is-active"); });
    pinMQ.addEventListener && pinMQ.addEventListener("change", function () {
      lastStage = -1;
      if (pinMQ.matches && !reduce) { frame(); }
      else stages.forEach(function (s) { s.classList.add("is-active"); s.classList.remove("is-past"); });
    });
  }
  frame();
})();
