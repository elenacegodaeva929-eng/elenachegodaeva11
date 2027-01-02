(function () {
  "use strict";

  document.documentElement.classList.add("js");

  /* ---- reveal on first view; everything stays visible if this never runs ---- */
  var reveals = Array.prototype.slice.call(document.querySelectorAll("[data-reveal]"));
  if (reveals.length) {
    var showAll = function () { reveals.forEach(function (el) { el.classList.add("is-in"); }); };
    if (!("IntersectionObserver" in window)) { showAll(); }
    else {
      var io = new IntersectionObserver(function (entries) {
        entries.forEach(function (e, i) {
          if (!e.isIntersecting) return;
          var el = e.target;
          el.style.transitionDelay = (Math.min(i, 5) * 70) + "ms";
          el.classList.add("is-in");
          io.unobserve(el);
        });
      }, { rootMargin: "0px 0px -8% 0px", threshold: 0.12 });
      reveals.forEach(function (el) { io.observe(el); });
      window.setTimeout(showAll, 3500);
    }
  }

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

  /* ---- header turns solid once the opening photograph is past ---- */
  var hero = document.getElementById("top");
  function headState() {
    if (!head || !hero) return;
    var past = window.scrollY > hero.offsetHeight - 70;
    head.classList.toggle("is-over", !past);
  }
  window.addEventListener("scroll", headState, { passive: true });
  window.addEventListener("resize", headState);
  headState();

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

  /* ---- hero name: scale to the width of its longest line, whatever the face does ---- */
  var heroName = document.querySelector(".hero__name");
  function fitName() {
    if (!heroName) return;
    var lines = Array.prototype.slice.call(heroName.querySelectorAll(".ln > span"));
    if (!lines.length) return;
    var avail = heroName.clientWidth;
    if (!avail) return;
    heroName.style.fontSize = "120px";
    var widest = 0;
    lines.forEach(function (s) { widest = Math.max(widest, s.offsetWidth); });
    if (!widest) { heroName.style.fontSize = ""; return; }
    heroName.style.fontSize = Math.max(44, Math.min(300, (avail / widest) * 120 * 0.99)) + "px";
  }
  fitName();
  window.addEventListener("resize", fitName);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(fitName);
  window.setTimeout(fitName, 600);
  window.setTimeout(fitName, 1800);

  /* ---- folded 3D gallery: each frame turns away from the middle of the stage ---- */
  Array.prototype.slice.call(document.querySelectorAll("[data-gal]")).forEach(function (root) {
    var stage = root.querySelector(".gal__stage");
    var originals = stage ? Array.prototype.slice.call(stage.children) : [];
    var prev = root.querySelector("[data-prev]");
    var next = root.querySelector("[data-next]");
    var count = root.querySelector("[data-count]");
    if (!originals.length) return;

    var N = originals.length;
    var flat = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    /* the loop needs enough frames either side that the edge never shows */
    var loop = root.hasAttribute("data-loop") && N >= 3;
    var frame = null, setW = 0, items = originals, adjusting = false;

    if (loop) {
      var head = document.createDocumentFragment();
      var tail = document.createDocumentFragment();
      originals.forEach(function (el) {
        var a = el.cloneNode(true), b = el.cloneNode(true);
        a.setAttribute("aria-hidden", "true");
        b.setAttribute("aria-hidden", "true");
        head.appendChild(a);
        tail.appendChild(b);
      });
      stage.insertBefore(head, stage.firstChild);
      stage.appendChild(tail);
      items = Array.prototype.slice.call(stage.children);
    }

    function centreOf(el) { return el.offsetLeft + el.offsetWidth / 2; }
    function centreAt(el) { return centreOf(el) - stage.clientWidth / 2; }

    function measure() {
      if (!loop) return;
      setW = items[N].offsetLeft - items[0].offsetLeft;
    }

    /* keep the viewport inside the middle copy, so there is always more to scroll */
    var settle = null;
    function shift() {
      var now = stage.scrollLeft;
      adjusting = true;
      stage.scrollLeft = now < setW ? now + setW : now - setW;
      adjusting = false;
    }
    function rebase() {
      if (!loop || adjusting) return;
      if (!setW) measure();          /* measured before the pictures loaded */
      if (!setW) return;
      var x = stage.scrollLeft;
      if (x > setW * 0.35 && x < setW * 1.65) {
        window.clearTimeout(settle);
        return;
      }
      /* the hard end of the track is in sight: jump now, even mid-swipe, or the
         strip runs out of room and stops dead under the finger */
      if (x < setW * 0.08 || x > setW * 1.92) { shift(); return; }
      /* otherwise wait for the scroll to rest, so the jump goes unnoticed */
      window.clearTimeout(settle);
      settle = window.setTimeout(function () {
        var now = stage.scrollLeft;
        if (now > setW * 0.35 && now < setW * 1.65) return;
        shift();
      }, 110);
    }

    function render() {
      frame = null;
      rebase();
      var mid = stage.scrollLeft + stage.clientWidth / 2;
      var span = stage.clientWidth * 0.62 || 1;
      var narrow = stage.clientWidth < 680;
      var deg = narrow ? 26 : 46;
      var depth = narrow ? 56 : 110;
      var best = 0, bestD = Infinity;
      items.forEach(function (el, i) {
        var d = (centreOf(el) - mid) / span;
        var ad = Math.abs(d);
        if (ad < bestD) { bestD = ad; best = i; }
        if (flat) return;
        var clamped = Math.max(-1.6, Math.min(1.6, d));
        el.style.transform =
          "rotateY(" + (-clamped * deg) + "deg) translateZ(" + (-Math.abs(clamped) * depth) +
          "px) scale(" + (1 - Math.min(0.18, Math.abs(clamped) * 0.12)) + ")";
        el.style.opacity = String(1 - Math.min(narrow ? 0.3 : 0.45, Math.abs(clamped) * 0.3));
      });
      if (count) {
        var shown = loop ? ((best - N) % N + N) % N : best;
        count.innerHTML = '<span class="accent">' + ("0" + (shown + 1)).slice(-2) +
          "</span> / " + ("0" + N).slice(-2);
      }
      if (!loop) {
        if (prev) prev.disabled = stage.scrollLeft <= 2;
        if (next) next.disabled = stage.scrollLeft + stage.clientWidth >= stage.scrollWidth - 2;
      }
    }

    function schedule() { if (!frame) frame = window.requestAnimationFrame(render); }

    function nearest() {
      var mid = stage.scrollLeft + stage.clientWidth / 2;
      var best = 0, bestD = Infinity;
      items.forEach(function (el, i) {
        var d = Math.abs(centreOf(el) - mid);
        if (d < bestD) { bestD = d; best = i; }
      });
      return best;
    }

    function go(dir) {
      var i = nearest() + dir;
      if (loop) i = Math.min(items.length - 1, Math.max(0, i));
      else i = Math.min(items.length - 1, Math.max(0, i));
      stage.scrollTo({ left: centreAt(items[i]), behavior: "smooth" });
    }

    function start() {
      measure();
      if (loop) stage.scrollLeft = centreAt(items[N]);
      render();
    }

    if (prev) prev.addEventListener("click", function () { go(-1); });
    if (next) next.addEventListener("click", function () { go(1); });
    stage.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", function () { start(); });
    stage.addEventListener("keydown", function (e) {
      if (e.key === "ArrowRight") { e.preventDefault(); go(1); }
      if (e.key === "ArrowLeft") { e.preventDefault(); go(-1); }
    });
    /* re-measure once the pictures have sized themselves, but never yank the strip
       back to the first frame if the reader has already started swiping */
    var touched = false;
    ["pointerdown", "touchstart", "wheel", "keydown"].forEach(function (ev) {
      stage.addEventListener(ev, function () { touched = true; }, { passive: true });
    });
    if ("onscrollend" in window) stage.addEventListener("scrollend", rebase);
    function refresh() { if (touched) { measure(); render(); } else { start(); } }
    start();
    window.setTimeout(refresh, 400);
    window.setTimeout(refresh, 1400);
  });

  /* ---- a card's thumbnails swap into its large frame ---- */
  Array.prototype.slice.call(document.querySelectorAll("[data-shotset]")).forEach(function (set) {
    var main = set.querySelector(".shotset__main img");
    var thumbs = Array.prototype.slice.call(set.querySelectorAll(".shotset__t"));
    if (!main || !thumbs.length) return;

    /* the big frame is landscape. Cropping a portrait photo into it cuts the picture
       in half whichever edge you favour, so show those whole and centred instead. */
    function frame() {
      if (!main.naturalWidth) return;
      var tall = main.naturalHeight > main.naturalWidth * 1.05;
      main.style.objectFit = tall ? "contain" : "";
      main.style.objectPosition = "";
      main.closest(".shot").classList.toggle("shot--whole", tall);
    }
    main.addEventListener("load", frame);
    frame();
    /* the opening frame is last in the strip, so do not assume it is thumbs[0] */
    if (!set.querySelector('.shotset__t[aria-current="true"]')) {
      thumbs[0].setAttribute("aria-current", "true");
    }
    thumbs.forEach(function (btn) {
      var im = btn.querySelector("img");
      if (!im) return;
      im.addEventListener("error", function () { im.classList.add("is-missing"); });
      if (im.complete && im.naturalWidth === 0) im.classList.add("is-missing");
    });
    thumbs.forEach(function (btn) {
      btn.addEventListener("click", function () {
        var src = btn.getAttribute("data-src");
        if (!src) return;
        main.src = src;
        main.closest(".shot").classList.add("is-loaded");
        frame();
        thumbs.forEach(function (o) { o.removeAttribute("aria-current"); });
        btn.setAttribute("aria-current", "true");
      });
    });
  });

  /* ---- one overlay, used for both clips and screenshots ---- */
  (function () {
    var lb = document.createElement("div");
    lb.className = "lb";
    lb.setAttribute("role", "dialog");
    lb.setAttribute("aria-modal", "true");
    lb.innerHTML = '<div class="lb__box">' +
      '<button class="lb__close" type="button" aria-label="Close">&times;</button>' +
      '<div class="lb__body"></div><p class="lb__cap"></p></div>';
    document.body.appendChild(lb);
    var body = lb.querySelector(".lb__body");
    var cap = lb.querySelector(".lb__cap");
    var opener = null;

    function open(html, caption, from) {
      body.innerHTML = html;
      cap.textContent = caption || "";
      cap.style.display = caption ? "" : "none";
      lb.classList.add("is-open");
      document.documentElement.classList.add("lb-open");
      document.body.classList.add("lb-open");
      opener = from || null;
      lb.querySelector(".lb__close").focus();
    }

    function close() {
      lb.classList.remove("is-open");
      document.documentElement.classList.remove("lb-open");
      document.body.classList.remove("lb-open");
      body.innerHTML = "";          /* stops the player */
      if (opener && opener.focus) opener.focus();
      opener = null;
    }

    lb.addEventListener("click", function (e) {
      if (e.target === lb || e.target.closest(".lb__close")) close();
    });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && lb.classList.contains("is-open")) close();
    });

    /* a clip opens as the YouTube player */
    Array.prototype.slice.call(document.querySelectorAll("[data-yt]")).forEach(function (btn) {
      btn.addEventListener("click", function () {
        var id = btn.getAttribute("data-yt");
        var title = btn.getAttribute("data-yt-title") || "Video";
        open('<div class="lb__frame"><iframe src="https://www.youtube.com/embed/' + id +
             '?autoplay=1&rel=0&modestbranding=1&playsinline=1" title="' + title +
             '" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; ' +
             'picture-in-picture; web-share" allowfullscreen></iframe></div>' +
             '<a class="lb__fallback" href="https://youtu.be/' + id + '" target="_blank" ' +
             'rel="noopener noreferrer">Open on YouTube &#8599;</a>', title, btn);
      });
    });

    /* a screenshot opens full size */
    Array.prototype.slice.call(document.querySelectorAll("[data-zoom]")).forEach(function (btn) {
      btn.addEventListener("click", function () {
        /* an empty slot has nothing to open */
        var fig = btn.querySelector(".shot");
        if (fig && !fig.classList.contains("is-loaded")) return;
        var src = btn.getAttribute("data-zoom");
        open('<img src="' + src + '" alt="">', btn.getAttribute("aria-label") || "", btn);
      });
    });
  })();

  /* ---- clips: press the frame to play, and only one plays at a time ---- */
  var vshots = Array.prototype.slice.call(document.querySelectorAll(".vshot"));
  vshots.forEach(function (fig) {
    var v = fig.querySelector("video");
    if (!v) return;
    fig.addEventListener("click", function (e) {
      /* once the bar is there, let it handle its own clicks */
      if (v.hasAttribute("controls") && e.offsetY > fig.clientHeight - 48) return;
      if (v.paused) v.play(); else v.pause();
    });
    v.addEventListener("play", function () {
      v.setAttribute("controls", "");
      fig.classList.add("is-playing");
      vshots.forEach(function (other) {
        if (other === fig) return;
        var ov = other.querySelector("video");
        if (ov && !ov.paused) ov.pause();
      });
    });
    v.addEventListener("pause", function () { fig.classList.remove("is-playing"); });
    v.addEventListener("ended", function () { fig.classList.remove("is-playing"); });
  });

  /* ---- figures count up the first time they come into view ---- */
  (function () {
    var nums = Array.prototype.slice.call(document.querySelectorAll("[data-num]"));
    if (!nums.length) return;
    var still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    function run(el) {
      var raw = el.getAttribute("data-num") || "";
      var m = raw.match(/^([^0-9]*)([0-9][0-9.,]*)(.*)$/);
      if (!m || still) { el.textContent = raw; return; }
      var pre = m[1], body = m[2], suf = m[3];
      var grouped = body.indexOf(",") > -1;
      var target = parseFloat(body.replace(/,/g, ""));
      if (!isFinite(target)) { el.textContent = raw; return; }
      /* a year is a label, not a quantity: counting it up from zero reads as a bug */
      if (!grouped && !pre && !suf && /^(19|20)\d\d$/.test(body)) { el.textContent = raw; return; }

      /* keep the decimals the figure was written with: rounding turned 2.5M into 3M */
      var dec = (body.split(".")[1] || "").length;

      function show(v) {
        var t = dec ? v.toFixed(dec) : Math.round(v).toString();
        if (grouped) {
          var parts = t.split(".");
          parts[0] = parts[0].replace(/\B(?=(\d{3})+(?!\d))/g, ",");
          t = parts.join(".");
        }
        el.textContent = pre + t + suf;
      }
      var t0 = null, dur = 1200;
      function step(now) {
        if (t0 === null) t0 = now;
        var k = Math.min(1, (now - t0) / dur);
        show(target * (1 - Math.pow(1 - k, 3)));
        if (k < 1) window.requestAnimationFrame(step);
      }
      show(0);
      window.requestAnimationFrame(step);
    }

    if (!("IntersectionObserver" in window)) { nums.forEach(run); return; }
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (!en.isIntersecting) return;
        io.unobserve(en.target);
        run(en.target);
      });
    }, { threshold: 0.6 });
    nums.forEach(function (el) { io.observe(el); });
  })();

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

/* ---- back to the top: shows once the opener is well out of sight ---- */
(function () {
  var btn = document.querySelector(".totop");
  if (!btn) return;
  var on = false;
  function sync() {
    var want = window.pageYOffset > window.innerHeight * 1.2;
    if (want !== on) { on = want; btn.classList.toggle("is-on", on); }
  }
  var tick = false;
  window.addEventListener("scroll", function () {
    if (tick) return;
    tick = true;
    requestAnimationFrame(function () { tick = false; sync(); });
  }, { passive: true });
  btn.addEventListener("click", function () {
    var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    window.scrollTo({ top: 0, behavior: reduce ? "auto" : "smooth" });
  });
  sync();
})();

/* ---- images inside a sideways strip ----
   Lazy loading measures against the viewport, so a frame scrolled off to the
   side of a carousel is never fetched and keeps showing its filename. Once the
   strip itself comes into view, load everything in it. */
(function () {
  var strips = document.querySelectorAll(".track, .rail, .gal, .carousel, .thumbs");
  if (!strips.length) return;
  function wake(strip) {
    strip.querySelectorAll('img[loading="lazy"]').forEach(function (im) {
      im.loading = "eager";
      if (!im.complete && im.dataset.src) im.src = im.dataset.src;
    });
  }
  if (!("IntersectionObserver" in window)) {
    strips.forEach(wake);
    return;
  }
  var io = new IntersectionObserver(function (entries) {
    entries.forEach(function (en) {
      if (!en.isIntersecting) return;
      wake(en.target);
      io.unobserve(en.target);
    });
  }, { rootMargin: "300px 0px" });
  strips.forEach(function (s) { io.observe(s); });
})();
