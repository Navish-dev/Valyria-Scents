/* ============================================================
   VALYRIA SCENTS — shop
   ============================================================ */
(function () {
  "use strict";

  var MC = window.MC;
  if (!MC) return;

  var PRODUCTS = MC.PRODUCTS;
  var PRICE_MIN = 550;
  var PRICE_MAX = 900;

  var state = {
    roast: [],
    method: [],
    caffeine: [],
    family: [],
    weather: null,
    maxPrice: PRICE_MAX,
    query: "",
    smart: null,
    sort: "featured",
    filtersOpen: false
  };

  var FILTERS = [
    { key: "roast", title: "Concentration", values: ["Eau de Parfum", "Eau de Toilette", "Extrait de Parfum"] },
    { key: "method", title: "Scent family", values: ["Fresh", "Woody", "Floral", "Oriental", "Citrus", "Clean", "Green", "Gourmand", "Sweet"] },
    { key: "caffeine", title: "Base", values: ["Regular", "Alcohol-free"] },
    { key: "family", title: "Scent notes", values: ["Earthy", "Floral", "Citrus", "Fresh", "Woody", "Oriental", "Powdery", "Clean", "Green", "Fruity", "Gourmand", "Sweet"] }
  ];

  function el(id) { return document.getElementById(id); }

  function starsHTML(rating, cls) {
    var out = '<span class="stars ' + (cls || "") + '" aria-label="' + rating + ' out of 5">';
    for (var i = 0; i < 5; i++) {
      out += '<svg class="ico' + (i < Math.round(rating) ? "" : " is-empty") + '" viewBox="0 0 24 24" fill="currentColor"><path d="m12 3 2.7 5.6 6.1.9-4.4 4.3 1 6.1-5.4-2.9-5.4 2.9 1-6.1L3.2 9.5l6.1-.9L12 3Z"/></svg>';
    }
    return out + "</span>";
  }

  function hasFilters() {
    return !!(state.roast.length || state.method.length || state.caffeine.length || state.family.length || state.weather || state.maxPrice < PRICE_MAX);
  }

  /* ------------------------------------------------------------
     Filter UI
     ------------------------------------------------------------ */
  function renderFilters() {
    var host = el("filter-groups");
    if (!host) return;
    var html = FILTERS.map(function (group) {
      return '<div class="filter-group">' +
        '<div class="filter-title"><span>' + group.title + '</span><span class="filter-count">' + state[group.key].length + "</span></div>" +
        '<div class="filter-chips">' +
          group.values.map(function (value) {
            var stored = group.key === "family" ? value.toLowerCase() : value;
            var on = state[group.key].indexOf(stored) !== -1;
            return '<button class="chip' + (on ? " is-active" : "") + '" type="button" data-filter="' + group.key + '" data-value="' + stored + '" aria-pressed="' + on + '">' + value + "</button>";
          }).join("") +
        "</div>" +
      "</div>";
    }).join("");

    html += '<div class="filter-group">' +
      '<div class="filter-title"><span>Max price</span><span class="filter-count" id="price-output">' + (state.maxPrice >= PRICE_MAX ? "Any" : MC.money(state.maxPrice)) + "</span></div>" +
      '<div class="price-filter">' +
        '<label class="sr-only" for="price-range">Maximum price</label>' +
        '<input id="price-range" type="range" min="' + PRICE_MIN + '" max="' + PRICE_MAX + '" step="10" value="' + state.maxPrice + '">' +
        '<div class="price-filter-row"><span>₹550</span><span>₹900</span></div>' +
      "</div>" +
    "</div>";

    if (state.weather) {
      html += '<div class="filter-group">' +
        '<div class="filter-title"><span>Weather</span><span class="filter-count">1</span></div>' +
        '<div class="filter-chips"><button class="chip is-active" type="button" data-filter="weather" data-value="' + state.weather + '" aria-pressed="true">' + (MC.WEATHERS[state.weather] ? MC.WEATHERS[state.weather].label : state.weather) + "</button></div>" +
      "</div>";
    }

    host.innerHTML = html;
  }

  /* ------------------------------------------------------------
     Filtering + sorting
     ------------------------------------------------------------ */
  function passesFilters(p) {
    if (state.roast.length && state.roast.indexOf(p.roast) === -1) return false;
    if (state.method.length && !state.method.some(function (m) { return p.methods.indexOf(m) !== -1; })) return false;
    if (state.caffeine.length) {
      var mapped = p.caffeine === "Decaf" ? "Alcohol-free" : p.caffeine;
      if (state.caffeine.indexOf(mapped) === -1 && state.caffeine.indexOf(p.caffeine) === -1) return false;
    }
    if (state.family.length && !state.family.some(function (f) { return p.families.indexOf(f) !== -1; })) return false;
    if (state.weather && p.weather.indexOf(state.weather) === -1) return false;
    if (p.price > state.maxPrice) return false;
    return true;
  }

  function baseList() {
    if (!state.query) return PRODUCTS.slice();
    var smart = state.smart || MC.smartSearch(state.query);
    if (smart.recognized && smart.recognized.length) return smart.results.slice();
    return MC.searchProducts(state.query);
  }

  function sortList(list) {
    var out = list.slice();
    if (state.sort === "rating") out.sort(function (a, b) { return b.rating - a.rating || b.reviewCount - a.reviewCount; });
    else if (state.sort === "low") out.sort(function (a, b) { return a.price - b.price; });
    else if (state.sort === "high") out.sort(function (a, b) { return b.price - a.price; });
    else if (state.sort === "name") out.sort(function (a, b) { return a.name.localeCompare(b.name); });
    return out;
  }

  /* ------------------------------------------------------------
     Render results
     ------------------------------------------------------------ */
  function render() {
    var list = sortList(baseList().filter(passesFilters));
    var grid = el("shop-grid");
    var empty = el("shop-empty");
    var count = el("shop-count");

    if (grid) {
      grid.innerHTML = list.map(function (p) { return MC.productCard(p); }).join("");
      MC.initTilt(grid);
    }

    if (empty) empty.hidden = list.length > 0;

    if (count) {
      var total = PRODUCTS.length;
      if (list.length === 0) count.innerHTML = "<b>0</b> blends match";
      else if (state.query) count.innerHTML = "<b>" + list.length + "</b> " + (list.length === 1 ? "blend" : "blends") + " match your ask";
      else if (hasFilters()) count.innerHTML = "<b>" + list.length + "</b> of " + total + " blends";
      else count.innerHTML = "Showing all <b>" + total + "</b> blends";
    }

    renderActiveFilters();
    renderSmartRead(list);
    renderPersonalPick();
    syncURL();
  }

  function renderActiveFilters() {
    var host = el("active-filters");
    if (!host) return;
    var chips = [];

    if (state.query) {
      chips.push('<span class="active-chip">“' + MC.esc(state.query) + '” <button type="button" data-clear-query aria-label="Clear search">' + MC.icon("close") + "</button></span>");
    }
    FILTERS.forEach(function (group) {
      state[group.key].forEach(function (value) {
        var label = group.key === "family" ? value.charAt(0).toUpperCase() + value.slice(1) : value;
        chips.push('<span class="active-chip">' + MC.esc(label) + ' <button type="button" data-remove-filter="' + group.key + '" data-value="' + MC.esc(value) + '" aria-label="Remove ' + MC.esc(label) + ' filter">' + MC.icon("close") + "</button></span>");
      });
    });
    if (state.weather) {
      chips.push('<span class="active-chip">' + MC.esc(MC.WEATHERS[state.weather] ? MC.WEATHERS[state.weather].label : state.weather) + ' <button type="button" data-remove-filter="weather" data-value="' + state.weather + '" aria-label="Remove weather filter">' + MC.icon("close") + "</button></span>");
    }
    if (state.maxPrice < PRICE_MAX) {
      chips.push('<span class="active-chip">Under ' + MC.money(state.maxPrice) + ' <button type="button" data-remove-price aria-label="Remove price filter">' + MC.icon("close") + "</button></span>");
    }
    host.innerHTML = chips.join("");
  }

  function renderSmartRead(list) {
    var host = el("smart-read");
    if (!host) return;
    if (!state.query) { host.hidden = true; host.innerHTML = ""; return; }
    host.hidden = false;
    var smart = state.smart || MC.smartSearch(state.query);
    var recognized = smart.recognized || [];
    var html = '<span class="micro">We heard</span>';
    if (recognized.length) {
      html += recognized.map(function (r) { return '<span class="chip">' + MC.esc(r.label) + "</span>"; }).join("");
    } else {
      html += '<span class="chip">“' + MC.esc(state.query) + '”</span>';
    }
    html += '<button class="link-btn smart-clear" type="button" data-clear-query>Clear ask ' + MC.icon("close") + "</button>";
    if (!list.length) {
      html += '<span class="micro" style="margin-left:auto">No exact match — try removing a word</span>';
    }
    host.innerHTML = html;
  }

  function renderPersonalPick() {
    var host = el("personal-pick");
    if (!host) return;
    if (state.query || hasFilters()) { host.innerHTML = ""; return; }

    var quiz = MC.getQuiz();
    var p = null;
    var reason = "";

    if (quiz && quiz.top && quiz.top.length) {
      p = MC.productById(quiz.top[0]);
      reason = "Because you're <b>" + MC.esc(quiz.archetype ? quiz.archetype.name : "a flavour person") + "</b>.";
    }
    if (!p) {
      var mode = document.documentElement.getAttribute("data-weather") || "sunny";
      var meta = MC.WEATHERS[mode];
      if (meta) {
        p = MC.productById(meta.rec);
        reason = "Because it's <b>" + MC.esc(meta.label) + "</b> outside.";
      }
    }
    if (!p) { host.innerHTML = ""; return; }

    host.innerHTML = '<div class="personal-pick">' +
      MC.bagHTML(p, { mini: true }) +
      '<div class="personal-pick-info"><p class="micro">Picked for you</p><p>' + reason + " Try <b>" + MC.esc(p.name) + "</b> — " + p.notes.map(MC.esc).join(" · ") + ".</p></div>" +
      '<a class="btn btn--ghost btn--sm" href="product.html?id=' + p.id + '">See it ' + MC.icon("arrow") + "</a>" +
    "</div>";
  }

  /* ------------------------------------------------------------
     Quick view
     ------------------------------------------------------------ */
  function openQuickView(id) {
    var p = MC.productById(id);
    if (!p) return;
    var grind = MC.GRINDS[0];
    var sub = false;
    var qty = 1;

    var html = '<div class="quickview" style="--qv-stage:' + p.palette.stage + ';--qv-accent:' + p.palette.accent + '">' +
      '<button class="icon-btn qv-close" type="button" data-close-layer aria-label="Close quick view">' + MC.icon("close") + "</button>" +
      '<div class="qv-grid">' +
        '<div class="qv-visual">' + MC.bagHTML(p, { steam: true }) + "</div>" +
        '<div class="qv-info">' +
          '<p class="micro">' + MC.esc(p.badge || p.roast) + "</p>" +
          "<h2>" + MC.esc(p.name) + "</h2>" +
          '<p class="qv-origin">' + MC.esc(p.origin.region) + ", " + MC.esc(p.origin.state) + " · " + p.origin.altitude.toLocaleString("en-IN") + " m</p>" +
          '<div class="qv-rating">' + starsHTML(p.rating) + '<span class="rating">' + p.rating.toFixed(1) + ' <em>(' + p.reviewCount + " reviews)</em></span></div>" +
          '<div class="qv-price"><b data-qv-price>' + MC.money(p.price) + "</b><span>" + MC.esc(p.weight) + " · " + MC.esc(p.roast) + "</span></div>" +
          '<p class="qv-desc">' + MC.esc(p.description) + "</p>" +
          '<div class="qv-notes">' + p.notes.map(function (n) { return '<span class="chip">' + MC.esc(n) + "</span>"; }).join("") + "</div>" +
          '<div class="qv-radar">' + MC.radarSVG(p.flavor, { label: p.name + " flavour profile" }) +
            '<div class="qv-radar-legend">' +
              Object.keys(p.flavor).map(function (k) { return "<div><span>" + k.charAt(0).toUpperCase() + k.slice(1) + "</span><b>" + p.flavor[k] + "/5</b></div>"; }).join("") +
            "</div>" +
          "</div>" +
          '<div class="qv-buy">' +
            '<div><div class="option-label"><span class="micro">Application</span><span class="option-value" data-qv-grind-label>' + grind + "</span></div>" +
              '<div class="option-pills" data-qv-grinds>' + MC.GRINDS.map(function (g, i) {
                return '<button type="button" data-qv-grind="' + g + '" class="' + (i === 0 ? "is-active" : "") + '">' + g + "</button>";
              }).join("") + "</div></div>" +
            '<label class="sub-card"><input type="checkbox" data-qv-sub><span class="sub-card-text"><b>Subscribe &amp; save 15%</b><span>Every 4 weeks · pause or cancel anytime</span></span><span class="save-badge">−15%</span></label>' +
            '<div class="qv-buy-row">' +
              '<div class="buy-qty"><button type="button" data-qv-qty="-1" aria-label="Decrease quantity">' + MC.icon("minus") + '</button><span data-qv-qty>1</span><button type="button" data-qv-qty="1" aria-label="Increase quantity">' + MC.icon("plus") + "</button></div>" +
              '<button class="btn btn--accent" type="button" data-qv-add>Add to bag ' + MC.icon("bag") + "</button>" +
              '<button class="icon-btn' + (MC.isSaved(p.id) ? " is-saved" : "") + '" type="button" data-wish="' + p.id + '" data-wish-label="' + MC.esc(p.name) + '" aria-label="Save ' + MC.esc(p.name) + '" aria-pressed="' + MC.isSaved(p.id) + '">' + MC.icon("heart") + "</button>" +
            "</div>" +
            '<a class="link-btn qv-link" href="product.html?id=' + p.id + '">View full page, origin story &amp; scent guide ' + MC.icon("arrow") + "</a>" +
          "</div>" +
        "</div>" +
      "</div>" +
    "</div>";

    var modal = MC.openModal(html, { label: p.name + " quick view" });
    if (!modal) return;

    var priceEl = modal.querySelector("[data-qv-price]");
    var grindLabel = modal.querySelector("[data-qv-grind-label]");
    var qtyEl = modal.querySelector("[data-qv-qty]");

    function syncPrice() {
      var price = sub ? Math.round(p.price * (1 - MC.SUB_DISCOUNT)) : p.price;
      if (priceEl) priceEl.textContent = MC.money(price) + (sub ? " " : "");
      if (grindLabel) grindLabel.textContent = grind;
      if (qtyEl) qtyEl.textContent = qty;
    }

    modal.addEventListener("click", function (e) {
      var g = e.target.closest("[data-qv-grind]");
      if (g) {
        grind = g.getAttribute("data-qv-grind");
        modal.querySelectorAll("[data-qv-grind]").forEach(function (b) { b.classList.toggle("is-active", b === g); });
        syncPrice();
        return;
      }
      var q = e.target.closest("[data-qv-qty]");
      if (q) {
        qty = MC.clamp(qty + Number(q.getAttribute("data-qv-qty")), 1, 12);
        syncPrice();
        return;
      }
      var add = e.target.closest("[data-qv-add]");
      if (add) {
        MC.addToCart(p.id, { grind: grind, sub: sub, qty: qty });
        return;
      }
    });

    modal.addEventListener("change", function (e) {
      if (e.target.matches("[data-qv-sub]")) {
        sub = e.target.checked;
        syncPrice();
      }
    });

    syncPrice();
  }

  /* ------------------------------------------------------------
     URL state
     ------------------------------------------------------------ */
  function readURL() {
    var params = new URLSearchParams(window.location.search);
    if (params.get("q")) {
      state.query = params.get("q");
      state.smart = MC.smartSearch(state.query);
      var input = el("search-input");
      if (input) input.value = state.query;
    }
    if (params.get("weather")) state.weather = params.get("weather");
    FILTERS.forEach(function (group) {
      var value = params.get(group.key);
      if (!value) return;
      var values = value.split(",");
      values.forEach(function (v) {
        var stored = group.key === "family" ? v.toLowerCase() : v;
        if (group.values.indexOf(stored) !== -1 && state[group.key].indexOf(stored) === -1) state[group.key].push(stored);
      });
    });
    if (params.get("max")) state.maxPrice = MC.clamp(Number(params.get("max")) || PRICE_MAX, PRICE_MIN, PRICE_MAX);
    if (params.get("sort")) state.sort = params.get("sort");
  }

  function syncURL() {
    try {
      var params = new URLSearchParams();
      if (state.query) params.set("q", state.query);
      if (state.weather) params.set("weather", state.weather);
      FILTERS.forEach(function (group) {
        if (state[group.key].length) params.set(group.key, state[group.key].join(","));
      });
      if (state.maxPrice < PRICE_MAX) params.set("max", state.maxPrice);
      if (state.sort !== "featured") params.set("sort", state.sort);
      var qs = params.toString();
      history.replaceState(null, "", window.location.pathname + (qs ? "?" + qs : ""));
    } catch (e) { /* file:// can be strict */ }
  }

  /* ------------------------------------------------------------
     Bindings
     ------------------------------------------------------------ */
  function resetAll() {
    state.roast = [];
    state.method = [];
    state.caffeine = [];
    state.family = [];
    state.weather = null;
    state.maxPrice = PRICE_MAX;
    state.query = "";
    state.smart = null;
    state.sort = "featured";
    var input = el("search-input");
    if (input) input.value = "";
    var sort = el("sort");
    if (sort) sort.value = "featured";
    renderFilters();
    render();
  }

  function bind() {
    var filters = el("filters");
    if (filters) {
      filters.addEventListener("click", function (e) {
        var chip = e.target.closest("[data-filter]");
        if (!chip) return;
        var key = chip.getAttribute("data-filter");
        var value = chip.getAttribute("data-value");
        if (key === "weather") {
          state.weather = null;
        } else {
          var list = state[key];
          var i = list.indexOf(value);
          if (i === -1) list.push(value); else list.splice(i, 1);
        }
        renderFilters();
        render();
      });

      filters.addEventListener("input", function (e) {
        if (e.target.id !== "price-range") return;
        state.maxPrice = Number(e.target.value);
        var out = el("price-output");
        if (out) out.textContent = state.maxPrice >= PRICE_MAX ? "Any" : MC.money(state.maxPrice);
        render();
      });
    }

    document.addEventListener("click", function (e) {
      if (e.target.closest("[data-reset-filters]")) { resetAll(); return; }
      if (e.target.closest("[data-clear-query]")) {
        state.query = "";
        state.smart = null;
        var input = el("search-input");
        if (input) input.value = "";
        render();
        return;
      }
      var remove = e.target.closest("[data-remove-filter]");
      if (remove) {
        var key = remove.getAttribute("data-remove-filter");
        var value = remove.getAttribute("data-value");
        if (key === "weather") state.weather = null;
        else state[key] = state[key].filter(function (v) { return v !== value; });
        renderFilters();
        render();
        return;
      }
      if (e.target.closest("[data-remove-price]")) {
        state.maxPrice = PRICE_MAX;
        renderFilters();
        render();
        return;
      }
      if (e.target.closest("[data-toggle-filters]")) {
        state.filtersOpen = !state.filtersOpen;
        var panel = el("filters");
        if (panel) panel.classList.toggle("is-open", state.filtersOpen);
        var btn = document.querySelector("[data-toggle-filters]");
        if (btn) {
          btn.setAttribute("aria-expanded", state.filtersOpen ? "true" : "false");
          btn.textContent = state.filtersOpen ? "Hide filters" : "Filters";
        }
        return;
      }
    });

    var form = el("smart-search");
    if (form) {
      form.addEventListener("submit", function (e) {
        e.preventDefault();
        var input = el("search-input");
        state.query = input ? input.value.trim() : "";
        state.smart = state.query ? MC.smartSearch(state.query) : null;
        render();
      });
    }

    document.querySelectorAll("[data-example]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        var input = el("search-input");
        if (input) input.value = btn.getAttribute("data-example");
        state.query = btn.getAttribute("data-example");
        state.smart = MC.smartSearch(state.query);
        render();
        var grid = el("shop-grid");
        if (grid) grid.scrollIntoView({ behavior: "smooth", block: "start" });
      });
    });

    var searchInput = el("search-input");
    if (searchInput) {
      searchInput.addEventListener("keydown", function (e) {
        if (e.key === "Escape") {
          searchInput.value = "";
          state.query = "";
          state.smart = null;
          render();
        }
      });
    }

    var sort = el("sort");
    if (sort) {
      sort.addEventListener("change", function () {
        state.sort = sort.value;
        render();
      });
    }

    var grid = el("shop-grid");
    if (grid) {
      grid.addEventListener("click", function (e) {
        var art = e.target.closest(".pc-art");
        if (!art || e.metaKey || e.ctrlKey || e.shiftKey) return;
        var card = art.closest("[data-id]");
        if (!card) return;
        e.preventDefault();
        openQuickView(card.getAttribute("data-id"));
      });
    }

    document.addEventListener("mc:weather", function () {
      renderPersonalPick();
    });
  }

  /* ------------------------------------------------------------
     Init
     ------------------------------------------------------------ */
  function init() {
    readURL();
    renderFilters();
    var sort = el("sort");
    if (sort) sort.value = state.sort;
    render();
    bind();
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();
})();
