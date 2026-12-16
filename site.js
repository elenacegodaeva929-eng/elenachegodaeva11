(function () {
  "use strict";

  /* ---- mobile nav ---- */
  var head = document.querySelector(".site-head");
  var toggle = document.querySelector(".navtoggle");
  if (head && toggle) {
    toggle.addEventListener("click", function () {
      var open = head.getAttribute("data-open") === "true";
      head.setAttribute("data-open", open ? "false" : "true");
      toggle.setAttribute("aria-expanded", open ? "false" : "true");
      toggle.textContent = open ? "Menu" : "Close";
    });
  }

  /* ---- dropdowns ---- */
  var drops = Array.prototype.slice.call(document.querySelectorAll(".drop"));
  drops.forEach(function (d) {
    var btn = d.querySelector(".drop__btn");
    if (!btn) return;
    btn.addEventListener("click", function (e) {
      e.stopPropagation();
      var open = d.getAttribute("data-open") === "true";
      drops.forEach(function (o) { o.setAttribute("data-open", "false"); });
      d.setAttribute("data-open", open ? "false" : "true");
      btn.setAttribute("aria-expanded", open ? "false" : "true");
    });
  });
  document.addEventListener("click", function () {
    drops.forEach(function (o) {
      o.setAttribute("data-open", "false");
      var b = o.querySelector(".drop__btn");
      if (b) b.setAttribute("aria-expanded", "false");
    });
  });
  document.addEventListener("keydown", function (e) {
    if (e.key !== "Escape") return;
    drops.forEach(function (o) { o.setAttribute("data-open", "false"); });
    if (head && head.getAttribute("data-open") === "true") {
      head.setAttribute("data-open", "false");
      if (toggle) { toggle.textContent = "Menu"; toggle.setAttribute("aria-expanded", "false"); }
    }
  });

  /* ---- carousels ---- */
  function pad(n) { return (n < 10 ? "0" : "") + n; }

  Array.prototype.slice.call(document.querySelectorAll("[data-carousel]")).forEach(function (root) {
    var track = root.querySelector(".track");
    var prev = root.querySelector("[data-prev]");
    var next = root.querySelector("[data-next]");
    var count = root.querySelector("[data-count]");
    if (!track) return;
    var items = Array.prototype.slice.call(track.children);
    if (!items.length) return;

    function current() {
      var x = track.scrollLeft;
      var best = 0, bestD = Infinity;
      items.forEach(function (el, i) {
        var d = Math.abs(el.offsetLeft - track.offsetLeft - x);
        if (d < bestD) { bestD = d; best = i; }
      });
      return best;
    }

    function sync() {
      var i = current();
      if (count) count.innerHTML = '<span class="accent">' + pad(i + 1) + "</span> / " + pad(items.length);
      var atStart = track.scrollLeft <= 2;
      var atEnd = track.scrollLeft + track.clientWidth >= track.scrollWidth - 2;
      if (prev) prev.disabled = atStart;
      if (next) next.disabled = atEnd;
    }

    function go(dir) {
      var i = Math.min(items.length - 1, Math.max(0, current() + dir));
      track.scrollTo({ left: items[i].offsetLeft - track.offsetLeft, behavior: "smooth" });
    }

    if (prev) prev.addEventListener("click", function () { go(-1); });
    if (next) next.addEventListener("click", function () { go(1); });
    track.addEventListener("scroll", function () {
      window.clearTimeout(track._t);
      track._t = window.setTimeout(sync, 90);
    });
    track.setAttribute("tabindex", "0");
    track.addEventListener("keydown", function (e) {
      if (e.key === "ArrowRight") { e.preventDefault(); go(1); }
      if (e.key === "ArrowLeft") { e.preventDefault(); go(-1); }
    });
    sync();
  });

  /* ---- close the mobile panel after an anchor click ---- */
  if (head) {
    head.addEventListener("click", function (e) {
      var a = e.target.closest ? e.target.closest("a[href^='#']") : null;
      if (!a) return;
      head.setAttribute("data-open", "false");
      if (toggle) { toggle.textContent = "Menu"; toggle.setAttribute("aria-expanded", "false"); }
      drops.forEach(function (o) { o.setAttribute("data-open", "false"); });
    });
  }

  /* ---- progress bar + scroll spy ---- */
  var prog = document.getElementById("prog");
  var spies = Array.prototype.slice.call(document.querySelectorAll("[data-spy]"));
  var sections = spies.map(function (a) { return document.getElementById(a.getAttribute("data-spy")); });

  function onScroll() {
    var doc = document.documentElement;
    var max = doc.scrollHeight - doc.clientHeight;
    if (prog) prog.style.width = (max > 0 ? (doc.scrollTop / max) * 100 : 0) + "%";

    var y = doc.scrollTop + 110, active = -1;
    sections.forEach(function (s, i) { if (s && s.offsetTop <= y) active = i; });
    spies.forEach(function (a, i) {
      var on = i === active;
      a.setAttribute("data-active", on ? "true" : "false");
      var parent = a.closest ? a.closest(".drop") : null;
      if (parent) {
        var btn = parent.querySelector(".drop__btn");
        if (btn && on) btn.setAttribute("data-active", "true");
      }
    });
    Array.prototype.slice.call(document.querySelectorAll(".drop")).forEach(function (d) {
      var any = d.querySelector('[data-spy][data-active="true"]');
      var btn = d.querySelector(".drop__btn");
      if (btn) btn.setAttribute("data-active", any ? "true" : "false");
    });
  }
  window.addEventListener("scroll", onScroll, { passive: true });
  window.addEventListener("resize", onScroll);
  onScroll();

  /* ---- image frames: reveal the picture once the file actually loads ---- */
  Array.prototype.slice.call(document.querySelectorAll(".shot")).forEach(function (fig) {
    var im = fig.querySelector("img");
    if (!im) return;
    function ok() { fig.classList.add("is-loaded"); }
    if (im.complete && im.naturalWidth > 0) ok();
    else im.addEventListener("load", ok);
  });

  /* ---- ticker: duplicate once so the loop is seamless ---- */
  var tt = document.querySelector(".ticker__track");
  if (tt && !tt.hasAttribute("data-doubled")) {
    tt.setAttribute("data-doubled", "true");
    tt.innerHTML = tt.innerHTML + tt.innerHTML;
  }
})();
