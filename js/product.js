/* ============================================================
   VALYRIA SCENTS — product detail
   ============================================================ */
(function () {
  "use strict";

  var MC = window.MC;
  if (!MC) return;

  var PRODUCTS = MC.PRODUCTS;
  var FLAVOR_KEYS = ["acidity", "body", "sweetness", "bitterness", "aroma"];
  var FLAVOR_LABELS = { acidity: "Acidity", body: "Body", sweetness: "Sweetness", bitterness: "Bitterness", aroma: "Aroma" };
  var METHOD_IDS = {
    "Fresh": "pour",
    "Clean": "pour",
    "Green": "pour",
    "Woody": "french",
    "Floral": "aeropress",
    "Sweet": "aeropress",
    "Oriental": "moka",
    "Gourmand": "moka",
    "Citrus": "cold"
  };

  var product = resolveProduct();
  if (!product) { showMissing(); return; }

  var mode = document.documentElement.getAttribute("data-weather") || "sunny";
  var buy = { grind: MC.GRINDS[0], sub: false, qty: 1 };
  var brewIds = brewMethodsFor(product);
  var activeBrew = brewIds[0];
  var reviewRating = 0;
  var page = document.getElementById("product-page");
  var sticky = document.getElementById("sticky-buy");

  /* ------------------------------------------------------------
     Helpers
     ------------------------------------------------------------ */
  function $(sel, root) { return (root || document).querySelector(sel); }
  function $$(sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); }

  function cap(value) {
    value = String(value || "");
    return value.charAt(0).toUpperCase() + value.slice(1);
  }

  function resolveProduct() {
    var id = null;
    try { id = new URLSearchParams(window.location.search).get("id"); } catch (e) { /* very old browser */ }
    if (id) return MC.productById(id);
    var w = MC.WEATHERS[modeOf()] || MC.WEATHERS.sunny;
    return MC.productById(w.rec) || PRODUCTS[0];
  }

  function modeOf() {
    return document.documentElement.getAttribute("data-weather") || "sunny";
  }

  function showMissing() {
    var host = document.getElementById("product-page");
    if (host) host.hidden = true;
    var missing = document.getElementById("product-missing");
    if (missing) missing.hidden = false;
    var glyph = document.getElementById("missing-glyph");
    if (glyph) glyph.innerHTML = MC.glyph("cloud");
    var crumb = document.getElementById("breadcrumb");
    if (crumb) crumb.innerHTML = '<a href="index.html">Home</a><span class="sep">/</span><a href="shop.html">The shelf</a><span class="sep">/</span><span class="current">Not found</span>';
    document.title = "Blend not found — Valyria Scents";
  }

  function weatherInfo(p) {
    var id = p.weather[0];
    var label = MC.WEATHERS[id] ? MC.WEATHERS[id].label : cap(id || "any weather");
    var glyph = id === "sunny" ? "sun" : id === "rainy" ? "rain" : id === "midnight" ? "moon" : id === "slow" ? "sunrise" : id === "cloudy" ? "cloud" : "mountain";
    return { id: id, label: label, glyph: glyph };
  }

  function stars(rating, cls) {
    var out = '<span class="stars ' + (cls || "") + '" aria-label="' + rating + ' out of 5">';
    for (var i = 0; i < 5; i++) {
      out += '<svg class="ico' + (i < Math.round(rating) ? "" : " is-empty") + '" viewBox="0 0 24 24" fill="currentColor"><path d="m12 3 2.7 5.6 6.1.9-4.4 4.3 1 6.1-5.4-2.9-5.4 2.9 1-6.1L3.2 9.5l6.1-.9L12 3Z"/></svg>';
    }
    return out + "</span>";
  }

  function prettyTime(sec) {
    sec = Math.round(sec);
    var h = Math.floor(sec / 3600);
    var m = Math.round((sec % 3600) / 60);
    if (h > 0) return h + " hr" + (m ? " " + m + " min" : "");
    return MC.formatDuration(sec);
  }

  function brewMethodsFor(p) {
    var ids = [];
    p.methods.forEach(function (name) {
      var id = METHOD_IDS[name];
      if (id && ids.indexOf(id) === -1) ids.push(id);
    });
    return ids.length ? ids : ["pour"];
  }

  function unitPrice() {
    return buy.sub ? Math.round(product.price * (1 - MC.SUB_DISCOUNT)) : product.price;
  }

  function relatedFor(p) {
    return PRODUCTS.filter(function (x) { return x.id !== p.id; }).map(function (x) {
      var score = 0;
      x.families.forEach(function (f) { if (p.families.indexOf(f) !== -1) score += 2; });
      x.weather.forEach(function (w) { if (p.weather.indexOf(w) !== -1) score += 1; });
      if (x.roastLevel === p.roastLevel) score += 1;
      return { p: x, score: score };
    }).sort(function (a, b) {
      return b.score - a.score || b.p.rating - a.p.rating;
    }).slice(0, 3).map(function (x) { return x.p; });
  }

  /* ------------------------------------------------------------
     Sections
     ------------------------------------------------------------ */
  function heroHTML() {
    var w = weatherInfo(product);
    var perCup = Math.round(product.price / 16);
    var daysAgo = product.bottledDaysAgo != null ? product.bottledDaysAgo : (product.roastedDaysAgo || 2);
    var roasted = MC.formatDate(MC.relativeDate(daysAgo));
    var nextRoast = MC.formatDate(MC.nextRoastDate());

    return '<section class="product-hero" data-reveal>' +
      '<div class="product-visual">' +
        '<div class="pv-stage" style="--pv-stage:' + product.palette.stage + ';--pv-accent:' + product.palette.accent + '">' +
          '<div class="pv-weather-glyph">' + MC.glyph(w.glyph) + "</div>" +
          '<div class="pv-notes">' + product.notes.map(function (n) { return '<span class="pv-note">' + MC.esc(n) + "</span>"; }).join("") + "</div>" +
          MC.bagHTML(product, { steam: true }) +
        "</div>" +
        '<div class="pv-caption"><span>' + MC.esc(product.weight) + " · " + MC.esc(product.roast) + "</span><span class=\"weather-tag\">" + MC.glyph(w.glyph) + " " + MC.esc(w.label) + "</span></div>" +
      "</div>" +

      '<div class="product-info">' +
        '<div class="product-badge-row">' +
          '<span class="product-badge">' + MC.esc(product.badge || product.roast) + "</span>" +
          (product.limited ? '<span class="chip">Small lot</span>' : "") +
          (product.caffeine === "Decaf" ? '<span class="chip">Decaf</span>' : "") +
          '<span class="chip">' + product.stock + " bottles left</span>" +
        "</div>" +
        '<h1 class="product-title">' + MC.esc(product.name) + "</h1>" +
        '<p class="product-tagline">' + MC.esc(product.tagline) + "</p>" +
        '<div class="product-origin-line">' + MC.esc(product.origin.region) + ", " + MC.esc(product.origin.state) + '<span class="dot"></span>' + product.origin.altitude.toLocaleString("en-IN") + ' m<span class="dot"></span>' + MC.esc(product.origin.process) + "</div>" +
        '<div class="product-rating-row">' + stars(product.rating) +
          '<span class="rating">' + product.rating.toFixed(1) + " <em>(" + product.reviewCount + " reviews)</em></span>" +
          '<a class="review-link" href="#reviews">Read the scent notes</a>' +
        "</div>" +
        '<div class="product-price-row">' +
          '<span class="product-price" data-price aria-live="polite">' + MC.money(unitPrice()) + "</span>" +
          '<span class="product-price-was" data-price-was hidden>' + MC.money(product.price) + "</span>" +
          '<span class="product-per-cup" data-per-cup>' + MC.money(perCup) + " per spray · " + MC.esc(product.weight) + "</span>" +
        "</div>" +
        '<p class="product-desc">' + MC.esc(product.description) + "</p>" +

        '<div class="product-buy">' +
          '<div><div class="option-label"><span class="micro">Application</span><span class="option-value" data-grind-label>' + buy.grind + "</span></div>" +
            '<div class="option-pills" data-grinds>' + MC.GRINDS.map(function (g, i) {
              return '<button type="button" data-grind="' + MC.esc(g) + '" class="' + (i === 0 ? "is-active" : "") + '">' + MC.esc(g) + "</button>";
            }).join("") + "</div></div>" +

          '<label class="sub-card"><input type="checkbox" data-sub>' +
            '<span class="sub-card-text"><b>Subscribe &amp; save 15%</b><span>Every 4 weeks · pause, skip, or cancel anytime</span></span>' +
            '<span class="save-badge">−15%</span></label>' +

          '<div class="product-actions">' +
            '<div class="buy-qty">' +
              '<button type="button" data-qty="-1" aria-label="Decrease quantity">' + MC.icon("minus") + "</button>" +
              '<span data-qty>1</span>' +
              '<button type="button" data-qty="1" aria-label="Increase quantity">' + MC.icon("plus") + "</button>" +
            "</div>" +
            '<button class="btn btn--accent" type="button" data-add>' + MC.icon("bag") + " Add to bag</button>" +
            '<button class="icon-btn' + (MC.isSaved(product.id) ? " is-saved" : "") + '" type="button" data-wish="' + product.id + '" data-wish-label="' + MC.esc(product.name) + '" aria-label="' + (MC.isSaved(product.id) ? "Remove " : "Save ") + MC.esc(product.name) + '" aria-pressed="' + MC.isSaved(product.id) + '">' + MC.icon("heart") + "</button>" +
          "</div>" +

          '<div class="delivery-notes">' +
            '<div class="delivery-note">' + MC.icon("bean") + "<span><b>Bottled " + roasted + ".</b> Next bottle " + nextRoast + ". We ship within 24 hours.</span></div>" +
            '<div class="delivery-note">' + MC.icon("truck") + "<span><b>Free shipping over ₹999.</b> Otherwise ₹79. Bengaluru orders usually arrive next day.</span></div>" +
            '<div class="delivery-note">' + MC.icon("reset") + "<span><b>Subscribe &amp; save 15%.</b> Skip, pause, or cancel from any email. No phone calls.</span></div>" +
          "</div>" +
        "</div>" +

        '<div class="product-accordions">' +
          '<details open><summary>House &amp; process ' + MC.icon("chevron") + '</summary><div class="acc-body">' +
            "<p>Blended by <b>" + MC.esc(product.origin.producer) + "</b> in " + MC.esc(product.origin.region) + ", " + MC.esc(product.origin.state) + ", at " + product.origin.altitude.toLocaleString("en-IN") + " metres. Varietal: " + MC.esc(product.origin.varietal) + ". Process: " + MC.esc(product.origin.process) + ".</p>" +
            "<p>" + MC.esc(product.story) + "</p>" +
          "</div></details>" +
          '<details><summary>Pairs well with ' + MC.icon("chevron") + '</summary><div class="acc-body"><div class="qv-notes">' +
            product.pairings.map(function (x) { return '<span class="chip">' + MC.esc(x) + "</span>"; }).join("") +
          "</div></div></details>" +
          '<details><summary>Shipping, freshness &amp; subscription ' + MC.icon("chevron") + '</summary><div class="acc-body">' +
            "<p>Every bottle is blended to order on Tuesday and shipped within 24 hours. Keep it cool, dry, and away from the light. A scent stays at its best for about twelve months.</p>" +
            "<p>Subscriptions ship every 4 weeks and save 15%. You can skip a delivery, change the application, or cancel from any email — no phone calls, no retention maze.</p>" +
          "</div></details>" +
        "</div>" +
      "</div>" +
    "</section>";
  }

  function storyHTML() {
    var daysAgo = product.bottledDaysAgo != null ? product.bottledDaysAgo : (product.roastedDaysAgo || 2);
    var freshPct = MC.clamp(100 - daysAgo * 7, 35, 100);
    var roasted = MC.formatDate(MC.relativeDate(daysAgo));
    var peak = MC.formatDate(MC.relativeDate(Math.max(0, daysAgo - 12)));
    return '<section class="product-story" data-reveal>' +
      "<div>" +
        '<p class="eyebrow">The house</p>' +
        "<h2>" + MC.esc(product.origin.region) + ",<br>on the skin.</h2>" +
        '<p class="story-signature">— Blended in Bengaluru</p>' +
      "</div>" +
      '<div class="product-story-copy">' +
        "<p>" + MC.esc(product.story) + "</p>" +
        "<p>We bottle this lot direct from " + MC.esc(product.origin.producer) + " and publish what we pay. No middlemen, no anonymous formulas. Just one house, one harvest, and a blend built around it.</p>" +
        '<div class="freshness">' +
          '<div class="freshness-head"><b>Freshness</b><span>Bottled ' + roasted + "</span></div>" +
          '<div class="freshness-bar"><span style="width:' + freshPct + '%"></span></div>' +
          '<div class="freshness-labels"><span>Bottle day</span><span>Peak ' + peak + "</span><span>12 months</span></div>" +
        "</div>" +
      "</div>" +
    "</section>";
  }

  function flavorHTML() {
    var quiz = MC.getQuiz();
    var compare = quiz && quiz.profile ? quiz.profile : null;
    var dominant = FLAVOR_KEYS.slice().sort(function (a, b) { return product.flavor[b] - product.flavor[a]; })[0];
    var bars = FLAVOR_KEYS.map(function (k) {
      return '<div class="flavor-bar"><span>' + FLAVOR_LABELS[k] + '</span><div class="bar"><i style="width:' + (product.flavor[k] / 5 * 100) + '%"></i></div><b>' + product.flavor[k] + "/5</b></div>";
    }).join("");

    return '<section class="section" id="flavour" data-reveal><div class="flavor-section">' +
      '<div class="flavor-copy">' +
        '<p class="eyebrow">Scent profile</p>' +
        "<h2>The shape of the scent.</h2>" +
        "<p>" + MC.esc(product.name) + " leads with <b>" + FLAVOR_LABELS[dominant].toLowerCase() + "</b>, then opens into " + product.notes.map(function (n) { return MC.esc(n).toLowerCase(); }).join(", ") + ". This is the fingerprint we blend toward.</p>" +
        '<div class="flavor-bars">' + bars + "</div>" +
        (compare ? '<p class="form-note" style="margin-top:12px">The dashed line is your Scent DNA. <a class="link-btn" href="lab.html#quiz">Retake the quiz</a></p>' : '<p class="form-note" style="margin-top:12px">Want to compare this to your palate? <a class="link-btn" href="lab.html#quiz">Take the Scent DNA quiz</a></p>') +
      "</div>" +
      '<div class="flavor-visual">' +
        MC.radarSVG(product.flavor, { compare: compare, label: product.name + " flavour profile" }) +
        '<span class="micro">' + (compare ? "Solid: this blend · Dashed: you" : "Acidity · body · sweetness · bitterness · aroma") + "</span>" +
      "</div>" +
    "</div></section>";
  }

  function brewTabsHTML() {
    return brewIds.map(function (id) {
      var m = MC.BREW_METHODS[id];
      var on = id === activeBrew;
      return '<button type="button" role="tab" data-brew-tab="' + id + '" aria-selected="' + on + '" class="' + (on ? "is-active" : "") + '">' + MC.icon(m.icon) + MC.esc(m.name) + "</button>";
    }).join("");
  }

  function brewCardHTML(id) {
    var m = MC.BREW_METHODS[id];
    if (!m) return "";
    var steps = m.steps.map(function (s, i) {
      return '<div class="brew-step">' +
        '<span class="brew-step-num">0' + (i + 1) + "</span>" +
        '<div class="brew-step-body"><div class="brew-step-top"><b>' + MC.esc(s.label) + "</b><span>" + prettyTime(s.sec) + "</span></div>" +
        "<p>" + MC.esc(s.note) + "</p></div>" +
      "</div>";
    }).join("");

    return '<div class="brew-card">' +
      '<div class="brew-card-left">' +
        '<p class="micro">Scent guide · ' + MC.esc(m.short) + "</p>" +
        "<h3>" + MC.esc(m.name) + "</h3>" +
        '<p class="brew-blurb">' + MC.esc(m.blurb) + "</p>" +
        '<div class="brew-stats">' +
          '<div class="brew-stat"><b>1:' + m.ratio + '</b><span>oil : alcohol</span></div>' +
          '<div class="brew-stat"><b>' + m.temp + '°</b><span>maceration temp</span></div>' +
          '<div class="brew-stat"><b>' + MC.esc(m.grind) + '</b><span>application</span></div>' +
          '<div class="brew-stat"><b>' + prettyTime(m.time) + '</b><span>total time</span></div>' +
        "</div>" +
        '<div class="brew-card-actions">' +
          '<a class="btn btn--accent" href="lab.html?method=' + id + '#timer">' + MC.icon("timer") + " Dry-down timer</a>" +
          '<button class="btn btn--ghost" type="button" data-copy-recipe="' + id + '">' + MC.icon("copy") + " Copy formula</button>" +
        "</div>" +
      "</div>" +
      '<div class="brew-steps">' + steps + "</div>" +
    "</div>";
  }

  function brewHTML() {
    return '<section class="brew-section" id="brew-guide" data-reveal>' +
      '<div class="section-head"><div><p class="eyebrow">Wear it properly</p>' +
        "<h2>One scent.<br><em>" + brewIds.length + " ways to wear.</em></h2>" +
        '<p class="lead">The same scent smells different on every skin. Pick a family and we will give you the application, dry-down, and a timer that talks you through it.</p></div>' +
        '<a class="head-link" href="lab.html">Open the Scent Lab ' + MC.icon("arrow") + "</a></div>" +
      '<div class="brew-tabs" id="brew-tabs" role="tablist" aria-label="Brew methods">' + brewTabsHTML() + "</div>" +
      '<div id="brew-card-host">' + brewCardHTML(activeBrew) + "</div>" +
    "</section>";
  }

  function distribution() {
    if (product.rating >= 4.8) return [84, 11, 3, 1, 1];
    if (product.rating >= 4.6) return [72, 20, 6, 1, 1];
    if (product.rating >= 4.4) return [60, 26, 10, 3, 1];
    return [50, 28, 14, 5, 3];
  }

  function reviewItemHTML(r, index) {
    var w = MC.WEATHERS[r.weather];
    var helpful = 8 + (index + 1) * 7;
    return '<article class="review-item">' +
      '<div class="review-item-head"><div><b>' + MC.esc(r.name) + "</b><span>" + MC.esc(r.city) + " · " + MC.esc(r.product) + "</span></div><span class=\"review-tag\">Verified wear</span></div>" +
      stars(r.rating) +
      "<p>" + MC.esc(r.text) + "</p>" +
      '<div class="review-item-foot"><button class="review-helpful" type="button" data-helpful><span data-helpful-count>' + helpful + "</span> found this helpful</button>" +
      (w ? '<span class="review-tag">' + MC.glyph(r.weather === "sunny" ? "sun" : r.weather === "rainy" ? "rain" : r.weather === "midnight" ? "moon" : "sunrise") + " " + MC.esc(w.label) + "</span>" : "") +
      "</div>" +
    "</article>";
  }

  function reviewsForProduct() {
    var mine = MC.REVIEWS.filter(function (r) { return r.product === product.name; });
    if (mine.length >= 2) return mine;
    var extras = MC.REVIEWS.filter(function (r) { return mine.indexOf(r) === -1; }).slice(0, 2);
    return mine.concat(extras);
  }

  function reviewsHTML() {
    var dist = distribution();
    var reviews = reviewsForProduct();
    var rows = dist.map(function (pct, i) {
      var starCount = 5 - i;
      var count = Math.round(product.reviewCount * pct / 100);
      return '<div class="review-dist-row"><span>' + starCount + "★</span><div class=\"bar\"><i style=\"width:" + pct + '%"></i></div><b>' + count + "</b></div>";
    }).join("");

    return '<section class="reviews-section" id="reviews" data-reveal>' +
      '<div class="section-head"><div><p class="eyebrow">Scent notes</p><h2>What people<br><em>actually smell.</em></h2></div>' +
        '<span class="head-link">' + product.reviewCount + " verified sprays " + MC.icon("cup") + "</span></div>" +
      '<div class="reviews-layout">' +
        '<aside class="review-summary">' +
          '<p class="micro">Average rating</p>' +
          '<div class="review-score-big"><b>' + product.rating.toFixed(1) + "</b><span>/ 5</span></div>" +
          stars(product.rating) +
          "<p>Based on " + product.reviewCount + " reviews from the club.</p>" +
          '<div class="review-distribution">' + rows + "</div>" +
        "</aside>" +
        "<div>" +
          '<div class="review-list" id="review-list">' + reviews.map(reviewItemHTML).join("") + "</div>" +
          '<div class="review-form-card">' +
            "<h3>Add your scent note</h3>" +
            "<p>Tell the house what you smelled. Demo only — nothing is published.</p>" +
            '<form class="review-form" id="review-form" novalidate>' +
              '<div class="review-form-row">' +
                '<label class="field"><span>Name</span><input type="text" name="name" autocomplete="name" placeholder="Your name"><span class="field-error" data-error="name"></span></label>' +
                '<label class="field"><span>City</span><input type="text" name="city" autocomplete="address-level2" placeholder="Bengaluru"><span class="field-error" data-error="city"></span></label>' +
              "</div>" +
              '<div class="field"><span>Your rating</span><div class="rating-input" data-rating-input>' +
                [1, 2, 3, 4, 5].map(function (n) { return '<button type="button" data-rating="' + n + '" aria-label="' + n + ' star' + (n > 1 ? "s" : "") + '">' + MC.icon("star") + "</button>"; }).join("") +
                '</div><span class="field-error" data-error="rating"></span></div>' +
              '<label class="field"><span>Your note</span><textarea name="text" rows="3" placeholder="Wet earth, cocoa, and a rainy balcony…"></textarea><span class="field-error" data-error="text"></span></label>' +
              '<div><button class="btn btn--ink" type="submit">Post your note ' + MC.icon("arrow") + "</button></div>" +
            "</form>" +
          "</div>" +
        "</div>" +
      "</div>" +
    "</section>";
  }

  function relatedHTML() {
    var related = relatedFor(product);
    return '<section class="related" data-reveal>' +
      '<div class="section-head"><div><p class="eyebrow">Keep spraying</p><h2>Next on<br><em>the shelf.</em></h2></div><a class="head-link" href="shop.html">All scents ' + MC.icon("arrow") + "</a></div>" +
      '<div class="related-grid">' + related.map(function (p) { return MC.productCard(p); }).join("") + "</div>" +
    "</section>";
  }

  function stickyHTML() {
    return MC.bagHTML(product, { mini: true }) +
      '<div class="sticky-buy-info"><b>' + MC.esc(product.name) + '</b><span data-sticky-meta>' + MC.money(unitPrice()) + " · " + buy.grind + "</span></div>" +
      '<button class="btn btn--accent" type="button" data-add>' + MC.icon("plus") + " Add</button>";
  }

  /* ------------------------------------------------------------
     Buy controls
     ------------------------------------------------------------ */
  function syncBuyUI() {
    var price = unitPrice();
    $$("[data-price]").forEach(function (el) { el.textContent = MC.money(price); });
    $$("[data-price-was]").forEach(function (el) { el.hidden = !buy.sub; });
    $$("[data-per-cup]").forEach(function (el) {
      el.textContent = MC.money(Math.round(price / 16)) + " per spray · " + product.weight;
    });
    $$("[data-grind-label]").forEach(function (el) { el.textContent = buy.grind; });
    $$("[data-qty]").forEach(function (el) { if (el.tagName !== "BUTTON") el.textContent = buy.qty; });
    var stickyMeta = $("[data-sticky-meta]");
    if (stickyMeta) stickyMeta.textContent = MC.money(price) + " · " + buy.grind;
  }

  function setGrind(grind) {
    buy.grind = grind;
    $$("[data-grind]").forEach(function (b) {
      b.classList.toggle("is-active", b.getAttribute("data-grind") === grind);
    });
    syncBuyUI();
  }

  function addCurrent(btn) {
    MC.addToCart(product.id, { grind: buy.grind, sub: buy.sub, qty: buy.qty });
    if (!btn) return;
    var original = btn.innerHTML;
    btn.classList.add("added");
    btn.innerHTML = MC.icon("check") + " Added";
    setTimeout(function () {
      btn.classList.remove("added");
      btn.innerHTML = original;
    }, 1400);
  }

  function copyRecipe(id) {
    var m = MC.BREW_METHODS[id];
    if (!m) return;
    var lines = [
      product.name + " — " + m.name + " recipe",
      "Ratio 1:" + m.ratio + " · " + m.temp + "°C · " + m.grind + " grind · " + prettyTime(m.time),
      ""
    ].concat(m.steps.map(function (s, i) { return (i + 1) + ". " + s.label + " (" + prettyTime(s.sec) + ") — " + s.note; }));
    MC.copyText(lines.join("\n")).then(function (ok) {
      MC.toast(ok ? "Recipe copied — go brew." : "Could not copy. Your browser said no.", { icon: ok ? "copy" : "close" });
    });
  }

  /* ------------------------------------------------------------
     Reviews
     ------------------------------------------------------------ */
  function setRating(value) {
    reviewRating = value;
    $$("[data-rating-input] [data-rating]").forEach(function (b) {
      b.classList.toggle("is-on", Number(b.getAttribute("data-rating")) <= value);
    });
    var err = $('[data-error="rating"]');
    if (err) err.textContent = "";
  }

  function bindReviewForm() {
    var form = document.getElementById("review-form");
    if (!form) return;

    form.addEventListener("click", function (e) {
      var star = e.target.closest("[data-rating]");
      if (star) setRating(Number(star.getAttribute("data-rating")));
    });

    form.addEventListener("submit", function (e) {
      e.preventDefault();
      var name = form.querySelector('[name="name"]').value.trim();
      var city = form.querySelector('[name="city"]').value.trim() || "Somewhere in India";
      var text = form.querySelector('[name="text"]').value.trim();
      var valid = true;

      [["name", name ? "" : "Tell us who is wearing."], ["rating", reviewRating ? "" : "Pick a star rating."], ["text", text.length >= 12 ? "" : "A few more words, please."]].forEach(function (pair) {
        var err = form.querySelector('[data-error="' + pair[0] + '"]');
        if (err) err.textContent = pair[1];
        if (pair[1]) valid = false;
      });
      if (!valid) return;

      var review = {
        name: name,
        city: city,
        product: product.name,
        weather: modeOf(),
        rating: reviewRating,
        text: text
      };
      var list = document.getElementById("review-list");
      if (list) list.insertAdjacentHTML("afterbegin", reviewItemHTML(review, 0));
      MC.toast("Scent note added. Thank you, " + name.split(" ")[0] + ".", { icon: "spark" });
      form.reset();
      setRating(0);
    });

    document.addEventListener("click", function (e) {
      var help = e.target.closest("[data-helpful]");
      if (!help) return;
      var count = help.querySelector("[data-helpful-count]");
      if (!count) return;
      count.textContent = Number(count.textContent) + 1;
      help.disabled = true;
      help.style.opacity = "0.65";
    });
  }

  /* ------------------------------------------------------------
     Bind
     ------------------------------------------------------------ */
  function bind() {
    page.addEventListener("click", function (e) {
      var grind = e.target.closest("[data-grind]");
      if (grind) { setGrind(grind.getAttribute("data-grind")); return; }

      var qtyBtn = e.target.closest("[data-qty]");
      if (qtyBtn && qtyBtn.tagName === "BUTTON") {
        buy.qty = MC.clamp(buy.qty + Number(qtyBtn.getAttribute("data-qty")), 1, 12);
        syncBuyUI();
        return;
      }

      var add = e.target.closest("[data-add]");
      if (add) { addCurrent(add); return; }

      var tab = e.target.closest("[data-brew-tab]");
      if (tab) {
        activeBrew = tab.getAttribute("data-brew-tab");
        $$("[data-brew-tab]").forEach(function (b) {
          var on = b === tab;
          b.classList.toggle("is-active", on);
          b.setAttribute("aria-selected", on ? "true" : "false");
        });
        var host = document.getElementById("brew-card-host");
        if (host) host.innerHTML = brewCardHTML(activeBrew);
        return;
      }

      var copy = e.target.closest("[data-copy-recipe]");
      if (copy) { copyRecipe(copy.getAttribute("data-copy-recipe")); return; }
    });

    page.addEventListener("change", function (e) {
      if (e.target.matches("[data-sub]")) {
        buy.sub = e.target.checked;
        syncBuyUI();
      }
    });

    if (sticky) {
      sticky.addEventListener("click", function (e) {
        var add = e.target.closest("[data-add]");
        if (add) addCurrent(add);
      });
    }

    document.addEventListener("mc:weather", function () {
      // The theme changes; the product stays. Refresh the weather tag copy.
      var tag = $(".pv-caption .weather-tag");
      if (!tag) return;
      var w = weatherInfo(product);
      tag.innerHTML = MC.glyph(w.glyph) + " " + MC.esc(w.label);
    });
  }

  function initSticky() {
    if (!sticky) return;
    var buyBlock = $(".product-buy");
    if (!buyBlock) return;

    function setSticky(on) {
      sticky.classList.toggle("is-on", on);
      sticky.setAttribute("aria-hidden", on ? "false" : "true");
    }

    if (!("IntersectionObserver" in window)) {
      window.addEventListener("scroll", function () {
        setSticky(window.scrollY > 720);
      }, { passive: true });
      return;
    }
    var io = new IntersectionObserver(function (entries) {
      var entry = entries[0];
      setSticky(!entry.isIntersecting && entry.boundingClientRect.top < 0);
    }, { threshold: 0 });
    io.observe(buyBlock);
  }

  function injectStructuredData() {
    var ld = document.createElement("script");
    ld.type = "application/ld+json";
    ld.textContent = JSON.stringify({
      "@context": "https://schema.org",
      "@type": "Product",
      name: product.name,
      description: product.description,
      brand: { "@type": "Brand", name: "Valyria Scents" },
      offers: {
        "@type": "Offer",
        priceCurrency: "INR",
        price: product.price,
        availability: product.stock > 0 ? "https://schema.org/InStock" : "https://schema.org/OutOfStock"
      },
      aggregateRating: {
        "@type": "AggregateRating",
        ratingValue: product.rating,
        reviewCount: product.reviewCount
      }
    });
    document.head.appendChild(ld);
  }

  /* ------------------------------------------------------------
     Init
     ------------------------------------------------------------ */
  function init() {
    document.title = product.name + " — Valyria Scents";
    var desc = document.querySelector('meta[name="description"]');
    if (desc) desc.setAttribute("content", product.tagline + " " + product.description);

    var crumb = document.getElementById("breadcrumb");
    if (crumb) {
      crumb.innerHTML = '<a href="index.html">Home</a><span class="sep">/</span><a href="shop.html">The shelf</a><span class="sep">/</span><span class="current">' + MC.esc(product.name) + "</span>";
    }

    if (page) {
      page.innerHTML = heroHTML() + storyHTML() + flavorHTML() + brewHTML() + reviewsHTML() + relatedHTML();
      page.querySelectorAll("[data-reveal]").forEach(function (el) { MC.reveal(el); });
    }
    if (sticky) sticky.innerHTML = stickyHTML();

    MC.initTilt(page);
    MC.addRecent(product.id);
    syncBuyUI();
    bind();
    bindReviewForm();
    initSticky();
    injectStructuredData();
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();
})();
