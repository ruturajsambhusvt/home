(function () {
  "use strict";
  var root = document.documentElement;

  // Light/dark switch. Follows the system until clicked; the choice is kept
  // under the same "theme" key the project pages use.
  var themeBtn = document.querySelector(".theme");
  function isDark() {
    var t = root.dataset.theme;
    if (t) return t === "dark";
    return window.matchMedia && matchMedia("(prefers-color-scheme: dark)").matches;
  }
  if (themeBtn) themeBtn.addEventListener("click", function () {
    var next = isDark() ? "light" : "dark";
    root.dataset.theme = next;
    try { localStorage.setItem("theme", next); } catch (e) {}
  });

  // Copy the email address (kept out of the HTML as one string).
  var mail = document.querySelector(".mail");
  if (mail) mail.addEventListener("click", function () {
    var addr = mail.dataset.u + "@" + mail.dataset.d;
    var label = mail.querySelector("span");
    var done = function (text) {
      label.textContent = text;
      mail.classList.add("copied");
      setTimeout(function () { label.textContent = addr; mail.classList.remove("copied"); }, 2200);
    };
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(addr).then(function () { done("Copied: " + addr); }, function () { done(addr); });
    } else { done(addr); }
  });

  // BibTeX toggles and copy buttons.
  document.querySelectorAll(".bibbtn").forEach(function (btn) {
    btn.addEventListener("click", function () {
      var box = btn.closest(".pub").querySelector(".bib");
      box.hidden = !box.hidden;
      btn.setAttribute("aria-expanded", String(!box.hidden));
    });
  });
  document.querySelectorAll(".bib .copy").forEach(function (btn) {
    btn.addEventListener("click", function () {
      var text = btn.parentNode.querySelector("pre").textContent;
      var ok = function () { btn.textContent = "Copied"; setTimeout(function () { btn.textContent = "Copy"; }, 1800); };
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(text).then(ok, function () { selectPre(btn); });
      } else { selectPre(btn); }
    });
  });
  function selectPre(btn) {
    var r = document.createRange();
    r.selectNodeContents(btn.parentNode.querySelector("pre"));
    var s = getSelection(); s.removeAllRanges(); s.addRange(r);
  }

  // Publication filter.
  var filters = document.querySelectorAll(".filters button");
  filters.forEach(function (b) {
    b.addEventListener("click", function () {
      var f = b.dataset.f;
      filters.forEach(function (o) { o.setAttribute("aria-pressed", String(o === b)); });
      document.querySelectorAll(".pubgroup").forEach(function (g) {
        g.hidden = !(f === "all" || g.dataset.kind === f);
      });
    });
  });

  // Research clips play only while on screen, and not at all with reduced motion.
  var still = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
  var clips = document.querySelectorAll(".thread video, .feature video");
  if ("IntersectionObserver" in window && !still) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        var v = e.target;
        if (e.isIntersecting) { v.preload = "auto"; var p = v.play(); if (p && p.catch) p.catch(function () {}); }
        else v.pause();
      });
    }, { threshold: 0.35 });
    clips.forEach(function (v) { io.observe(v); });
  } else {
    clips.forEach(function (v) { v.controls = true; });
  }

  // Mark the section in view in the nav.
  var links = Array.prototype.slice.call(document.querySelectorAll(".links a[href^='#']"));
  var targets = links.map(function (a) { return document.querySelector(a.getAttribute("href")); });
  if ("IntersectionObserver" in window) {
    var seen = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (!e.isIntersecting) return;
        links.forEach(function (a, i) { a.classList.toggle("on", targets[i] === e.target); });
      });
    }, { rootMargin: "-45% 0px -50% 0px" });
    targets.forEach(function (t) { if (t) seen.observe(t); });
  }
})();

// News: show the latest items, older ones on request.
(function () {
  var list = document.querySelector(".news"), btn = document.querySelector(".morebtn");
  if (!list || !btn) return;
  if (!list.querySelector(".later")) { btn.hidden = true; return; }
  list.classList.add("short");
  btn.addEventListener("click", function () {
    var open = list.classList.toggle("short") === false;
    btn.setAttribute("aria-expanded", String(open));
    btn.textContent = open ? "Show fewer" : "Show older news";
  });
})();

// YouTube: load the player only when the visitor clicks.
document.querySelectorAll(".yt").forEach(function (btn) {
  btn.addEventListener("click", function () {
    var f = document.createElement("iframe");
    f.src = "https://www.youtube-nocookie.com/embed/" + btn.dataset.yt + "?autoplay=1&rel=0";
    f.title = btn.getAttribute("aria-label") || "YouTube video";
    f.allow = "autoplay; encrypted-media; picture-in-picture; fullscreen";
    f.allowFullscreen = true;
    btn.replaceWith(f);
  });
});
