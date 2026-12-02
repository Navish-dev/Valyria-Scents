/* ============================================================
   VALYRIA SCENTS — homepage
   ============================================================ */
(function () {
  "use strict";

  var MC = window.MC;
  if (!MC) return;

  var WEATHERS = MC.WEATHERS;
  var PRODUCTS = MC.PRODUCTS;
  var ORIGINS = MC.ORIGINS;
  var REVIEWS = MC.REVIEWS;

  var FEATURED_COPY = {
    sunny: { title: "sun on the balcony.", sub: "Picked for a sunlit morning. The counter changes with your mood." },
    rainy: { title: "rain on a tin roof.", sub: "Picked for a rainy afternoon. The counter changes with your mood." },
    midnight: { title: "the hours after midnight.", sub: "Picked for the quiet hours. The counter changes with your mood." },
    slow: { title: "nowhere to be.", sub: "Picked for an unhurried morning. The counter changes with your mood." }
  };

  var ARCHETYPE_PREVIEWS = {
    bright: {
      desc: "Bright Romantic: You wear scent the way some people open windows — bright bergamot, neroli lift, and a crisp floral trail.",
      notes: ["Bergamot", "Neroli", "White Tea"],
      points: "110,42 170,90 142,164 78,150 58,96"
    },
    midnight: {
      desc: "Midnight Alchemist: Lights low and bottle heavy. Velvet oud, black cherry, and warm woodsmoke built for the after-hours.",
      notes: ["Oud", "Black Cherry", "Smoke"],
      points: "110,36 178,86 156,174 86,144 42,88"
    },
    slow: {
      desc: "Slow Ritualist: Unhurried mornings and skin-close comfort. Mimosa, toasted almond, and warm milk musk.",
      notes: ["Mimosa", "Almond", "Milk Musk"],
      points: "110,56 156,94 148,162 66,166 64,98"
    },
    cloud: {
      desc: "Cloud Chaser: Delicate aroma and thin mountain air. Green tea, bamboo, lily of the valley, and clean cotton.",
      notes: ["Green Tea", "Bamboo", "Aldehyde"],
      points: "110,32 182,84 136,154 74,158 68,94"
    }
  };

  function glyphFor(mode) {
    return mode === "sunny" ? "sun" : mode === "rainy" ? "rain" : mode === "midnight" ? "moon" : "sunrise";
  }

  /* ------------------------------------------------------------
     Weather window
     ------------------------------------------------------------ */
  function buildDial() {
    var dial = document.getElementById("ww-dial");
    if (!dial) return;
    dial.innerHTML = ["sunny", "rainy", "midnight", "slow"].map(function (mode) {
      var w = WEATHERS[mode];
      return '<button type="button" data-weather-set="' + mode + '" aria-pressed="false" aria-label="' + MC.esc(w.label) + '">' +
        MC.glyph(glyphFor(mode)) + "<span>" + MC.esc(w.label) + "</span></button>";
    }).join("");
  }

  function syncDial(mode) {
    MC.$$("#ww-dial [data-weather-set]").forEach(function (btn) {
      var on = btn.getAttribute("data-weather-set") === mode;
      btn.classList.toggle("is-active", on);
      btn.setAttribute("aria-pressed", on ? "true" : "false");
    });
  }

  function renderWeather(mode) {
    var meta = WEATHERS[mode] || WEATHERS.sunny;
    var rec = MC.productById(meta.rec) || PRODUCTS[0];
    syncDial(mode);

    var card = document.getElementById("ww-card");
    if (card && rec) {
      card.innerHTML =
        '<a class="ww-card-art" href="product.html?id=' + rec.id + '" aria-label="View ' + MC.esc(rec.name) + '">' + MC.bagHTML(rec, { mini: true }) + "</a>" +
        '<div class="ww-card-body">' +
          '<p class="micro">' + MC.esc(meta.scene) + "</p>" +
          "<h3>" + MC.esc(rec.name) + "</h3>" +
          "<p>" + rec.notes.map(MC.esc).join(" · ") + " · " + MC.money(rec.price) + "</p>" +
        "</div>" +
        '<div class="ww-card-price">' +
          "<b>" + MC.money(rec.price) + "</b>" +
          '<button class="btn btn--accent" type="button" data-quick-add="' + rec.id + '">' + MC.icon("plus") + "<span>Add</span></button>" +
        "</div>";
    }

    var notes = document.getElementById("ww-notes");
    if (notes && rec) {
      notes.innerHTML = rec.notes.map(function (n) {
        return '<span class="ww-note">' + MC.esc(n) + "</span>";
      }).join("");
    }

    renderFeatured(mode);
    renderReviews(mode);
  }

  /* ------------------------------------------------------------
     Featured shelf
     ------------------------------------------------------------ */
  function featuredFor(mode) {
    return PRODUCTS.slice().sort(function (a, b) {
      var aMatch = a.weather.indexOf(mode) !== -1 ? 1 : 0;
      var bMatch = b.weather.indexOf(mode) !== -1 ? 1 : 0;
      if (aMatch !== bMatch) return bMatch - aMatch;
      return b.rating - a.rating;
    }).slice(0, 4);
  }

  function renderFeatured(mode) {
    var grid = document.getElementById("featured-grid");
    if (!grid) return;
    var copy = FEATURED_COPY[mode] || FEATURED_COPY.sunny;
    var title = document.getElementById("featured-title");
    var sub = document.getElementById("featured-sub");
    if (title) title.textContent = copy.title;
    if (sub) sub.textContent = copy.sub;

    grid.innerHTML = featuredFor(mode).map(function (p) {
      return MC.productCard(p);
    }).join("");
    MC.initTilt(grid);
  }

  /* ------------------------------------------------------------
     Altitude trail
     ------------------------------------------------------------ */
  var trailActive = null;

  function renderTrailPins() {
    var host = document.getElementById("trail-pins");
    if (!host) return;
    host.innerHTML = ORIGINS.map(function (o, i) {
      return '<button class="trail-pin' + (trailActive === o.id ? " is-active" : "") + '" type="button" data-origin="' + o.id + '" data-label="' + MC.esc(o.region) + '" style="left:' + o.x + "%;top:" + o.y + '%" aria-label="' + MC.esc(o.region + ", " + o.altitude + " metres") + '">' + (i + 1) + "</button>";
    }).join("");
  }

  function renderTrailDetail(id) {
    var host = document.getElementById("trail-detail");
    if (!host) return;
    var o = ORIGINS.find(function (x) { return x.id === id; }) || ORIGINS[0];
    if (!o) return;
    var p = MC.productById(o.product);
    trailActive = o.id;
    renderTrailPins();

    host.innerHTML =
      '<p class="micro">Origin ' + String(ORIGINS.indexOf(o) + 1).padStart(2, "0") + "</p>" +
      "<h3>" + MC.esc(o.region) + "</h3>" +
      '<p class="trail-state">' + MC.esc(o.state) + " · India</p>" +
      '<div class="trail-altitude"><b>' + o.altitude.toLocaleString("en-IN") + "</b><span>metres above sea level</span></div>" +
      '<div class="trail-rows">' +
        '<div class="trail-row"><span>Producer</span><span>' + MC.esc(o.producer) + "</span></div>" +
        '<div class="trail-row"><span>Process</span><span>' + MC.esc(o.process) + "</span></div>" +
        '<div class="trail-row"><span>Varietal</span><span>' + MC.esc(o.varietal) + "</span></div>" +
      "</div>" +
      '<p class="trail-note">' + MC.esc(o.note) + "</p>" +
      (p ? '<a class="trail-product" href="product.html?id=' + p.id + '">' +
        MC.bagHTML(p, { mini: true }) +
        '<span class="trail-product-info"><b>' + MC.esc(p.name) + "</b><span>" + MC.esc(p.roast) + " · " + MC.money(p.price) + "</span></span>" +
        MC.icon("arrowUpRight") +
      "</a>" : "");
  }

  function bindTrail() {
    var pins = document.getElementById("trail-pins");
    if (!pins) return;
    pins.addEventListener("click", function (e) {
      var btn = e.target.closest("[data-origin]");
      if (!btn) return;
      renderTrailDetail(btn.getAttribute("data-origin"));
    });
    var initial = ORIGINS[0];
    var mode = document.documentElement.getAttribute("data-weather");
    var meta = WEATHERS[mode];
    if (meta) {
      var recOrigin = ORIGINS.find(function (o) { return o.product === meta.rec; });
      if (recOrigin) initial = recOrigin;
    }
    renderTrailDetail(initial.id);
  }

  /* ------------------------------------------------------------
     Mini scent calculator
     ------------------------------------------------------------ */
  var miniMethods = ["pour", "french", "moka", "cold"];

  function renderMiniMethods() {
    var host = document.getElementById("brew-mini-methods");
    if (!host) return;
    host.innerHTML = miniMethods.map(function (id) {
      var m = MC.BREW_METHODS[id];
      return '<button type="button" data-mini-method="' + id + '"' + (id === "pour" ? ' class="is-active"' : "") + ">" + MC.esc(m.short) + "</button>";
    }).join("");
    host.addEventListener("click", function (e) {
      var btn = e.target.closest("[data-mini-method]");
      if (!btn) return;
      updateMini(btn.getAttribute("data-mini-method"));
    });
    updateMini("pour");
  }

  function updateMini(id) {
    var m = MC.BREW_METHODS[id];
    if (!m) return;
    MC.$$("#brew-mini-methods [data-mini-method]").forEach(function (b) {
      b.classList.toggle("is-active", b.getAttribute("data-mini-method") === id);
    });
    var water = 400;
    var oil = Math.round(water / m.ratio);
    var label = document.getElementById("brew-mini-method-label");
    if (label) label.textContent = m.name;
    var ratio = document.getElementById("brew-mini-ratio");
    var coffeeEl = document.getElementById("brew-mini-oil");
    var temp = document.getElementById("brew-mini-temp");
    var time = document.getElementById("brew-mini-time");
    var grind = document.getElementById("brew-mini-grind");
    if (ratio) ratio.textContent = "1:" + m.ratio;
    if (coffeeEl) coffeeEl.textContent = oil + " ml";
    if (temp) temp.textContent = m.temp + "°";
    if (time) time.textContent = MC.formatDuration(m.time);
    if (grind) grind.textContent = m.grind + " · 2 sprays";
  }

  /* ------------------------------------------------------------
     Reviews
     ------------------------------------------------------------ */
  function renderReviews(mode) {
    var host = document.getElementById("review-grid");
    if (!host) return;
    var sorted = REVIEWS.slice().sort(function (a, b) {
      return (b.weather === mode ? 1 : 0) - (a.weather === mode ? 1 : 0);
    }).slice(0, 3);

    host.innerHTML = sorted.map(function (r) {
      var stars = "";
      for (var i = 0; i < 5; i++) {
        stars += '<svg class="ico' + (i < r.rating ? "" : " is-empty") + '" viewBox="0 0 24 24" fill="currentColor"><path d="m12 3 2.7 5.6 6.1.9-4.4 4.3 1 6.1-5.4-2.9-5.4 2.9 1-6.1L3.2 9.5l6.1-.9L12 3Z"/></svg>';
      }
      var glyph = glyphFor(r.weather);
      return '<article class="review-card">' +
        '<span class="stars" aria-label="' + r.rating + ' out of 5">' + stars + "</span>" +
        '<p class="review-quote">“' + MC.esc(r.text) + '”</p>' +
        '<div class="review-author">' +
          "<div><b>" + MC.esc(r.name) + "</b><span>" + MC.esc(r.city) + " · " + MC.esc(r.product) + "</span></div>" +
          '<span class="review-weather">' + MC.glyph(glyph) + MC.esc(WEATHERS[r.weather] ? WEATHERS[r.weather].label : r.weather) + "</span>" +
        "</div>" +
      "</article>";
    }).join("");
  }

  /* ------------------------------------------------------------
     Hero parallax
     ------------------------------------------------------------ */
  function bindParallax() {
    var win = document.getElementById("weather-window");
    if (!win) return;
    if (!window.matchMedia("(hover: hover) and (pointer: fine)").matches) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    var frame = null;
    win.addEventListener("pointermove", function (e) {
      if (frame) return;
      frame = requestAnimationFrame(function () {
        frame = null;
        var r = win.getBoundingClientRect();
        var x = (e.clientX - r.left) / r.width - 0.5;
        var y = (e.clientY - r.top) / r.height - 0.5;
        win.style.setProperty("--mx", (x * 18).toFixed(1) + "px");
        win.style.setProperty("--my", (y * 12).toFixed(1) + "px");
      });
    });
    win.addEventListener("pointerleave", function () {
      win.style.setProperty("--mx", "0px");
      win.style.setProperty("--my", "0px");
    });
  }

  /* ------------------------------------------------------------
     Marquee duplicate
     ------------------------------------------------------------ */
  function duplicateMarquee() {
    var track = document.getElementById("marquee-track");
    if (!track) return;
    track.innerHTML = track.innerHTML + track.innerHTML;
  }

  /* ------------------------------------------------------------
     Scent DNA interactive teaser chips
     ------------------------------------------------------------ */
  function bindArchetypePreview() {
    var chips = MC.$$("[data-archetype-preview]");
    if (!chips.length) return;
    var shape = document.querySelector(".quiz-compass .compass-shape");
    var dots = MC.$$(".quiz-compass .compass-dot");
    var floats = MC.$$(".quiz-visual .quiz-float");
    var desc = document.getElementById("quiz-teaser-desc");

    function applyPreview(key) {
      var data = ARCHETYPE_PREVIEWS[key];
      if (!data) return;
      chips.forEach(function (btn) {
        var on = btn.getAttribute("data-archetype-preview") === key;
        btn.classList.toggle("is-active", on);
        btn.setAttribute("aria-pressed", on ? "true" : "false");
      });
      if (desc) desc.textContent = data.desc;
      if (shape) shape.setAttribute("points", data.points);
      var coords = data.points.split(" ").map(function (pt) { return pt.split(","); });
      dots.forEach(function (dot, i) {
        if (coords[i]) {
          dot.setAttribute("cx", coords[i][0]);
          dot.setAttribute("cy", coords[i][1]);
        }
      });
      floats.forEach(function (fl, i) {
        if (data.notes[i]) fl.textContent = data.notes[i];
      });
    }

    chips.forEach(function (btn) {
      btn.addEventListener("click", function () {
        applyPreview(btn.getAttribute("data-archetype-preview"));
      });
    });
  }

  /* ------------------------------------------------------------
     Init
     ------------------------------------------------------------ */
  function init() {
    var mode = document.documentElement.getAttribute("data-weather") || "sunny";
    buildDial();
    renderWeather(mode);
    bindTrail();
    renderMiniMethods();
    bindArchetypePreview();
    duplicateMarquee();
    bindParallax();

    document.addEventListener("mc:weather", function (e) {
      renderWeather(e.detail.mode);
    });
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
