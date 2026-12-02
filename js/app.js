/* ============================================================
   VALYRIA SCENTS — shared application layer
   Classic script. Exposes window.MC.
   ============================================================ */
(function () {
  "use strict";

  var PRODUCTS = window.PRODUCTS || [];
  var WEATHERS = window.WEATHERS || {};
  var BREW_METHODS = window.BREW_METHODS || {};
  var ORIGINS = window.ORIGINS || [];
  var REVIEWS = window.REVIEWS || [];

  var STORE_PREFIX = "mc_";
  var GRINDS = ["Spray", "Dab", "Rollerball", "Oil", "Mist"];
  var FREE_SHIPPING = 999;
  var SHIPPING_FEE = 79;
  var SUB_DISCOUNT = 0.15;

  var PRODUCT_MAP = {};
  PRODUCTS.forEach(function (p, i) {
    p.no = String(i + 1).padStart(2, "0");
    PRODUCT_MAP[p.id] = p;
  });

  /* ------------------------------------------------------------
     Small utilities
     ------------------------------------------------------------ */
  function $(sel, root) { return (root || document).querySelector(sel); }
  function $$(sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); }

  function esc(value) {
    return String(value == null ? "" : value)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function money(n) {
    return new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
      maximumFractionDigits: 0
    }).format(Math.round(n));
  }

  function clamp(n, min, max) { return Math.min(max, Math.max(min, n)); }

  function read(key, fallback) {
    try {
      var raw = localStorage.getItem(STORE_PREFIX + key);
      return raw == null ? fallback : JSON.parse(raw);
    } catch (e) {
      return fallback;
    }
  }

  function write(key, value) {
    try { localStorage.setItem(STORE_PREFIX + key, JSON.stringify(value)); } catch (e) { /* ignore */ }
  }

  function productById(id) { return PRODUCT_MAP[id] || null; }

  function pad(n) { return n < 10 ? "0" + n : String(n); }

  function formatDuration(totalSeconds) {
    totalSeconds = Math.max(0, Math.round(totalSeconds));
    var h = Math.floor(totalSeconds / 3600);
    var m = Math.floor((totalSeconds % 3600) / 60);
    var s = totalSeconds % 60;
    if (h > 0) return h + ":" + pad(m) + ":" + pad(s);
    return m + ":" + pad(s);
  }

  function relativeDate(daysAgo) {
    var d = new Date();
    d.setDate(d.getDate() - daysAgo);
    return d;
  }

  function formatDate(date) {
    return date.toLocaleDateString("en-IN", { day: "numeric", month: "short" });
  }

  function nextRoastDate() {
    var d = new Date();
    var day = d.getDay();
    var diff = (2 - day + 7) % 7; // Tuesday = 2
    if (diff === 0 && d.getHours() > 12) diff = 7;
    d.setDate(d.getDate() + diff);
    return d;
  }

  function debounce(fn, wait) {
    var t;
    return function () {
      var args = arguments, ctx = this;
      clearTimeout(t);
      t = setTimeout(function () { fn.apply(ctx, args); }, wait);
    };
  }

  /* ------------------------------------------------------------
     Icons + product glyphs
     ------------------------------------------------------------ */
  var ICONS = {
    search: '<circle cx="11" cy="11" r="6.5"/><path d="m16 16 4.5 4.5"/>',
    bag: '<path d="M6 8h12l1 12H5L6 8Z"/><path d="M9 8V6a3 3 0 0 1 6 0v2"/>',
    heart: '<path d="M12 20s-7-4.3-7-9.2A4.1 4.1 0 0 1 12 8a4.1 4.1 0 0 1 7 2.8C19 15.7 12 20 12 20Z"/>',
    close: '<path d="m6 6 12 12M18 6 6 18"/>',
    arrow: '<path d="M4 12h15M13 6l6 6-6 6"/>',
    arrowUpRight: '<path d="M7 17 17 7M8 7h9v9"/>',
    arrowLeft: '<path d="M20 12H5M11 6l-6 6 6 6"/>',
    plus: '<path d="M12 5v14M5 12h14"/>',
    minus: '<path d="M5 12h14"/>',
    star: '<path d="m12 3 2.7 5.6 6.1.9-4.4 4.3 1 6.1-5.4-2.9-5.4 2.9 1-6.1L3.2 9.5l6.1-.9L12 3Z"/>',
    check: '<path d="m4 12 5 5L20 6"/>',
    trash: '<path d="M4 7h16M9 7V5h6v2M7 7l1 13h8l1-13"/>',
    menu: '<path d="M4 8h16M4 16h16"/>',
    spark: '<path d="M12 3v4M12 17v4M3 12h4M17 12h4M5.6 5.6l2.8 2.8M15.6 15.6l2.8 2.8M18.4 5.6l-2.8 2.8M8.4 15.6l-2.8 2.8"/>',
    leaf: '<path d="M20 4C12 4 5 8 5 15c0 2 1 4 3 5 0-7 5-10 10-11-4 3-7 6-8 11 8 0 10-6 10-16Z"/>',
    truck: '<path d="M3 7h10v9H3zM13 10h4l3 3v3h-7z"/><circle cx="7" cy="18" r="1.6"/><circle cx="17" cy="18" r="1.6"/>',
    gift: '<path d="M4 10h16v10H4zM3 7h18v3H3zM12 7v13M12 7c-3 0-4-1-4-2.5S9 3 10 4s2 3 2 3Zm0 0c3 0 4-1 4-2.5S15 3 14 4s-2 3-2 3Z"/>',
    lock: '<rect x="5" y="10" width="14" height="10" rx="2"/><path d="M8 10V7a4 4 0 0 1 8 0v3"/>',
    card: '<rect x="3" y="6" width="18" height="12" rx="2"/><path d="M3 10h18"/>',
    upi: '<path d="M4 12h16M7 8l-3 4 3 4M17 8l3 4-3 4"/>',
    cash: '<rect x="3" y="6" width="18" height="12" rx="2"/><circle cx="12" cy="12" r="3"/>',
    command: '<path d="M9 6a3 3 0 1 0-3 3h12a3 3 0 1 0-3-3v12a3 3 0 1 0 3-3H6a3 3 0 1 0 3 3V6Z"/>',
    filter: '<path d="M4 6h16M7 12h10M10 18h4"/>',
    chevron: '<path d="m6 9 6 6 6-6"/>',
    copy: '<rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 8V4H4v12h4"/>',
    play: '<path d="m8 5 11 7-11 7V5Z"/>',
    pause: '<path d="M8 5v14M16 5v14"/>',
    reset: '<path d="M4 12a8 8 0 1 0 2.3-5.7L4 8.6M4 4v4.6h4.6"/>',
    volume: '<path d="M4 10v4h4l5 4V6L8 10H4ZM16 9a4 4 0 0 1 0 6M18.5 6.5a8 8 0 0 1 0 11"/>',
    mute: '<path d="M4 10v4h4l5 4V6L8 10H4ZM17 10l4 4M21 10l-4 4"/>',
    clock: '<circle cx="12" cy="12" r="8"/><path d="M12 8v4l3 2"/>',
    cup: '<path d="M5 8h12v6a5 5 0 0 1-5 5h-2a5 5 0 0 1-5-5V8ZM17 9h2a2.5 2.5 0 0 1 0 5h-2M4 22h14"/>',
    bean: '<path d="M18.5 5.5c3 3-1 8.5-4 11.5s-8.5 7-11.5 4 1-8.5 4-11.5 8.5-7 11.5-4Z"/><path d="M7.5 16.5c1.5-2 2-3.5 3-5.5s2.5-3.5 4.5-4"/>',
    location: '<path d="M12 21s7-6.3 7-11a7 7 0 1 0-14 0c0 4.7 7 11 7 11Z"/><circle cx="12" cy="10" r="2.5"/>',
    thermometer: '<path d="M10 13V5a2 2 0 1 1 4 0v8a4 4 0 1 1-4 0Z"/><path d="M12 9v5"/>',
    scale: '<path d="M5 20h14M7 20V9h10v11M9 9V5h6v4"/>',
    timer: '<circle cx="12" cy="13" r="8"/><path d="M12 9v4l2.5 2M9 2h6"/>',
    water: '<path d="M12 3s6 6.5 6 11a6 6 0 0 1-12 0c0-4.5 6-11 6-11Z"/>',
    mail: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 7 9 6 9-6"/>',
    instagram: '<rect x="4" y="4" width="16" height="16" rx="4"/><circle cx="12" cy="12" r="4"/><circle cx="17" cy="7" r=".8" fill="currentColor"/>',
    soundcloud: '<path d="M4 14v4M7 11v7M10 8v10M13 6v12M16 10v8M19 12v6"/>',
    spotify: '<circle cx="12" cy="12" r="9"/><path d="M7.5 9.5c3-1 6.5-.7 9 1M8 12.5c2.4-.8 5-.5 7 .8M8.5 15.4c1.8-.6 3.6-.4 5.2.5"/>',
    pour: '<path d="M6 5h12l-3.5 8h-5L6 5Z"/><path d="M12 13v5M8 21h8"/>',
    press: '<rect x="7" y="5" width="10" height="15" rx="2"/><path d="M12 2v7M9 18h6M5 8h2M17 8h2"/>',
    aero: '<rect x="7" y="7" width="10" height="13" rx="2"/><path d="M9 7V4h6v3M12 10v7"/>',
    moka: '<path d="M6 20h12l-1.5-8h-9L6 20ZM9 12l1-4h4l1 4"/><path d="M12 3v2M15 21h-6"/>',
    cold: '<path d="M7 4h10l-1.2 16H8.2L7 4Z"/><path d="M7.4 9h9.2M10 6l4 10M15 6l-4 10"/>'
  };

  function icon(name, cls) {
    var body = ICONS[name] || ICONS.spark;
    return '<svg class="ico ' + (cls || "") + '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + body + "</svg>";
  }

  var GLYPHS = {
    rain: '<path d="M20 33h22a8 8 0 0 0 1-15.9A13 13 0 0 0 18 20a7 7 0 0 0 2 13Z"/><path d="M22 41v7M32 41v9M42 41v6"/>',
    sun: '<circle cx="32" cy="32" r="10"/><path d="M32 12v5M32 47v5M12 32h5M47 32h5M18 18l3.5 3.5M42.5 42.5 46 46M46 18l-3.5 3.5M21.5 42.5 18 46"/>',
    moon: '<path d="M42 42a17 17 0 1 1-9-30 14 14 0 0 0 9 30Z"/><path d="M46 16v4M44 18h4"/>',
    sunrise: '<path d="M15 40a17 17 0 0 1 34 0"/><path d="M8 40h48M16 48h32M32 12v6M18 22l4 4M46 22l-4 4"/>',
    cloud: '<path d="M20 42h24a9 9 0 0 0 1-17.9A14 14 0 0 0 17 28a8 8 0 0 0 3 14Z"/>',
    mountain: '<path d="m8 48 16-28 9 15 6-9 17 22H8Z"/><path d="m20 29 4 7 4-7M39 35l3-5"/>',
    dusk: '<path d="M13 38a19 19 0 0 1 38 0"/><path d="M7 38h50M14 46h36"/><path d="M44 14v5M42 16.5h5"/>',
    amber: '<circle cx="32" cy="34" r="11"/><path d="M32 14v5M15 20l3.5 3.5M49 20l-3.5 3.5M8 34h5M51 34h5M10 48h44"/>',
    spark: '<path d="M32 7v11M32 46v11M7 32h11M46 32h11M14 14l8 8M42 42l8 8M50 14l-8 8M22 42l-8 8"/>',
    flame: '<path d="M32 7c2 9 9 13 9 23a9 9 0 0 1-18 0c0-6 4-10 6-15 1 5 4 7 4 11 2-5 2-12-1-19Z"/><path d="M32 33c-2.5 0-4.5 2-4.5 4.5a4.5 4.5 0 0 0 9 0c0-2.5-2-4.5-4.5-4.5Z" fill="currentColor" stroke="none" opacity=".35"/>'
  };

  function glyph(name, cls) {
    var body = GLYPHS[name] || GLYPHS.spark || GLYPHS.sun;
    return '<svg class="glyph ' + (cls || "") + '" viewBox="0 0 64 64" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + body + "</svg>";
  }

  /* ------------------------------------------------------------
     Weather world
     ------------------------------------------------------------ */
  var state = {
    weather: document.documentElement.getAttribute("data-weather") || "sunny",
    cart: normalizeCart(read("cart", [])),
    wishlist: (function () {
      var saved = read("wishlist", []);
      if (!Array.isArray(saved)) return [];
      return saved.filter(function (id, i) { return !!productById(id) && saved.indexOf(id) === i; });
    })(),
    promo: read("promo", null),
    quiz: read("quiz", null),
    recent: read("recent", []),
    sound: read("sound", true)
  };

  var THEME_COLORS = { sunny: "#fbf1dd", rainy: "#e9eeea", midnight: "#15171b", slow: "#f6e9df" };

  function weatherMeta() {
    return WEATHERS[state.weather] || WEATHERS.sunny || { label: "Sunlit", rec: PRODUCTS[0] && PRODUCTS[0].id };
  }

  function setWeather(mode, opts) {
    opts = opts || {};
    if (!WEATHERS[mode]) return;
    var changed = state.weather !== mode;
    state.weather = mode;
    write("weather", mode);
    document.documentElement.setAttribute("data-weather", mode);

    var meta = weatherMeta();
    applyWeatherUI();
    var themeMeta = document.querySelector('meta[name="theme-color"]');
    if (themeMeta) themeMeta.setAttribute("content", THEME_COLORS[mode] || "#fbf1dd");

    document.dispatchEvent(new CustomEvent("mc:weather", { detail: { mode: mode, meta: meta } }));

    if (changed && !opts.silent) {
      toast("Mood set to " + meta.label + ". We'll scent accordingly.", { icon: mode === "midnight" ? "moon" : mode === "rainy" ? "rain" : "sun" });
    }
  }

  function applyWeatherUI() {
    var meta = weatherMeta();
    $$("[data-weather-label]").forEach(function (el) { el.textContent = meta.label; });
    $$("[data-weather-copy]").forEach(function (el) { el.textContent = meta.copy || ""; });
    $$("[data-weather-scene]").forEach(function (el) { el.textContent = meta.scene || ""; });
    $$("[data-weather-word]").forEach(function (el) { el.textContent = meta.word || ""; });
    $$("[data-weather-temp]").forEach(function (el) { el.textContent = meta.temp || ""; });
    $$("[data-weather-time]").forEach(function (el) { el.textContent = meta.time || ""; });
    $$("[data-weather-glyph]").forEach(function (el) {
      el.innerHTML = glyph(state.weather === "sunny" ? "sun" : state.weather === "rainy" ? "rain" : state.weather === "midnight" ? "moon" : "sunrise");
    });
    $$("[data-weather-set]").forEach(function (btn) {
      var on = btn.getAttribute("data-weather-set") === state.weather;
      btn.setAttribute("aria-pressed", on ? "true" : "false");
      btn.classList.toggle("is-active", on);
    });
  }

  /* ------------------------------------------------------------
     Cart
     ------------------------------------------------------------ */
  function normalizeCart(raw) {
    if (!Array.isArray(raw)) return [];
    return raw.map(function (line) {
      var p = productById(line.id);
      if (!p) return null;
      var grind = GRINDS.indexOf(line.grind) !== -1 ? line.grind : GRINDS[0];
      return {
        id: p.id,
        grind: grind,
        sub: !!line.sub,
        qty: clamp(Number(line.qty) || 1, 1, 12)
      };
    }).filter(Boolean);
  }

  function lineKey(line) {
    return line.id + "__" + line.grind.replace(/\s+/g, "-") + "__" + (line.sub ? "sub" : "one");
  }

  function unitPrice(line) {
    var p = productById(line.id);
    if (!p) return 0;
    return line.sub ? Math.round(p.price * (1 - SUB_DISCOUNT)) : p.price;
  }

  function cartCount() {
    return state.cart.reduce(function (n, line) { return n + line.qty; }, 0);
  }

  function cartSubtotal() {
    return state.cart.reduce(function (n, line) { return n + unitPrice(line) * line.qty; }, 0);
  }

  function promoDiscount(subtotal) {
    if (!state.promo || !state.promo.percent) return 0;
    return Math.round(subtotal * state.promo.percent / 100);
  }

  function cartTotals(extra) {
    extra = extra || {};
    var subtotal = cartSubtotal();
    var discount = promoDiscount(subtotal);
    var afterDiscount = subtotal - discount;
    var shipping = typeof extra.shipping === "number"
      ? extra.shipping
      : (subtotal === 0 ? 0 : afterDiscount >= FREE_SHIPPING ? 0 : SHIPPING_FEE);
    var codFee = extra.codFee || 0;
    return {
      subtotal: subtotal,
      discount: discount,
      shipping: shipping,
      codFee: codFee,
      total: Math.max(0, afterDiscount + shipping + codFee),
      remainingForFree: Math.max(0, FREE_SHIPPING - afterDiscount)
    };
  }

  function saveCart() {
    write("cart", state.cart);
    syncCounts();
    renderCart();
    document.dispatchEvent(new CustomEvent("mc:cart", { detail: { cart: state.cart } }));
  }

  function addToCart(id, opts) {
    opts = opts || {};
    var p = productById(id);
    if (!p) return false;
    var grind = GRINDS.indexOf(opts.grind) !== -1 ? opts.grind : GRINDS[0];
    var sub = !!opts.sub;
    var qty = clamp(Number(opts.qty) || 1, 1, 12);
    var existing = state.cart.find(function (line) {
      return line.id === id && line.grind === grind && line.sub === sub;
    });
    if (existing) existing.qty = clamp(existing.qty + qty, 1, 12);
    else state.cart.push({ id: id, grind: grind, sub: sub, qty: qty });
    saveCart();
    if (opts.open !== false) openLayer("cart-drawer");
    toast(p.name + " added to your bag", { icon: "bag", action: { label: "View bag", fn: function () { openLayer("cart-drawer"); } } });
    return true;
  }

  function updateLine(key, patch) {
    var index = state.cart.findIndex(function (line) { return lineKey(line) === key; });
    if (index === -1) return;
    var line = state.cart[index];
    var next = {
      id: line.id,
      grind: patch.grind || line.grind,
      sub: typeof patch.sub === "boolean" ? patch.sub : line.sub,
      qty: typeof patch.qty === "number" ? clamp(patch.qty, 1, 12) : line.qty
    };
    if (patch.qty === 0) {
      state.cart.splice(index, 1);
    } else {
      var newKey = lineKey(next);
      var clash = state.cart.findIndex(function (l, i) { return i !== index && lineKey(l) === newKey; });
      if (clash !== -1) {
        state.cart[clash].qty = clamp(state.cart[clash].qty + next.qty, 1, 12);
        state.cart.splice(index, 1);
      } else {
        state.cart[index] = next;
      }
    }
    saveCart();
  }

  function removeLine(key) {
    var line = state.cart.find(function (l) { return lineKey(l) === key; });
    state.cart = state.cart.filter(function (l) { return lineKey(l) !== key; });
    saveCart();
    if (line) {
      var p = productById(line.id);
      toast((p ? p.name : "Item") + " removed", { icon: "trash" });
    }
  }

  function clearCart(silent) {
    state.cart = [];
    saveCart();
    if (!silent) toast("Your bag is empty again", { icon: "bag" });
  }

  function applyPromo(code) {
    var clean = String(code || "").trim().toUpperCase();
    if (!clean) return { ok: false, message: "Enter a code first." };
    var codes = {
      VALYRIA10: { code: "VALYRIA10", percent: 10, label: "10% off, by order of the house" },
      CLUB15: { code: "CLUB15", percent: 15, label: "15% off for house members" }
    };
    if (!codes[clean]) return { ok: false, message: "That code doesn't exist. Try VALYRIA10." };
    state.promo = codes[clean];
    write("promo", state.promo);
    saveCart();
    return { ok: true, message: codes[clean].label };
  }

  function removePromo() {
    state.promo = null;
    write("promo", null);
    saveCart();
  }

  /* ------------------------------------------------------------
     Wishlist
     ------------------------------------------------------------ */
  function saveWishlist() {
    write("wishlist", state.wishlist);
    syncCounts();
    renderSaved();
    syncWishButtons();
    document.dispatchEvent(new CustomEvent("mc:wishlist", { detail: { wishlist: state.wishlist } }));
  }

  function toggleWish(id, opts) {
    opts = opts || {};
    var p = productById(id);
    if (!p) return;
    var i = state.wishlist.indexOf(id);
    if (i === -1) {
      state.wishlist.push(id);
      if (!opts.silent) toast(p.name + " saved to your shelf", { icon: "heart" });
    } else {
      state.wishlist.splice(i, 1);
      if (!opts.silent) toast(p.name + " removed from saved", { icon: "heart" });
    }
    saveWishlist();
  }

  function syncWishButtons() {
    $$("[data-wish]").forEach(function (btn) {
      var on = state.wishlist.indexOf(btn.getAttribute("data-wish")) !== -1;
      btn.classList.toggle("is-saved", on);
      btn.setAttribute("aria-pressed", on ? "true" : "false");
      var label = btn.getAttribute("data-wish-label") || "item";
      btn.setAttribute("aria-label", (on ? "Remove " : "Save ") + label);
    });
  }

  /* ------------------------------------------------------------
     Counts / header
     ------------------------------------------------------------ */
  function syncCounts() {
    var count = cartCount();
    $$("[data-cart-count]").forEach(function (el) {
      var prev = Number(el.textContent) || 0;
      el.textContent = count;
      if (prev !== count) {
        el.classList.remove("bump");
        void el.offsetWidth;
        el.classList.add("bump");
      }
      el.classList.toggle("is-zero", count === 0);
    });
    $$("[data-saved-count]").forEach(function (el) {
      el.textContent = state.wishlist.length;
      el.classList.toggle("is-zero", state.wishlist.length === 0);
    });
  }

  /* ------------------------------------------------------------
     Generative packaging
     ------------------------------------------------------------ */
  function bagHTML(p, opts) {
    opts = opts || {};
    var number = p.no || (PRODUCTS.indexOf(p) + 1);
    var style = "--bottle:" + p.palette.bottle + ";--bottle-label:" + p.palette.label +
      ";--bottle-ink:" + p.palette.ink + ";--bottle-accent:" + p.palette.accent + ";";
    return '<div class="bottle' + (opts.mini ? " bottle--mini" : "") + '" style="' + style + '" aria-hidden="true">' +
      (opts.steam ? '<span class="bottle-mist"><i></i><i></i><i></i></span>' : "") +
      '<span class="bottle-cap"></span>' +
      '<span class="bottle-body">' +
        '<span class="bottle-shoulder bottle-shoulder--l"></span>' +
        '<span class="bottle-shoulder bottle-shoulder--r"></span>' +
        '<span class="bottle-label">' +
          '<span class="bottle-brand">VALYRIA SCENTS</span>' +
          '<span class="bottle-glyph">' + glyph(p.glyph) + '</span>' +
          '<span class="bottle-name">' + esc(p.name) + '</span>' +
          '<span class="bottle-notes">' + p.notes.map(esc).join(" · ") + '</span>' +
          '<span class="bottle-meta"><span>No. ' + number + '</span><span>' + esc(p.roast) + '</span><span>' + esc(p.weight) + '</span></span>' +
        '</span>' +
        '<span class="bottle-stamp">BLENDED<br>IN BLR</span>' +
      '</span>' +
    '</div>';
  }

  function productCard(p, opts) {
    opts = opts || {};
    var saved = state.wishlist.indexOf(p.id) !== -1;
    var href = "product.html?id=" + encodeURIComponent(p.id);
    return '<article class="product-card" data-product-card data-id="' + p.id + '"' + (opts.reveal ? ' data-reveal style="--delay:' + ((opts.index || 0) * 0.06) + 's"' : '') + '>' +
      '<div class="pc-stage" style="--stage:' + p.palette.stage + ';--bag-accent:' + p.palette.accent + '" data-tilt>' +
        '<div class="tilt-inner">' +
          (p.badge ? '<span class="pc-badge">' + esc(p.badge) + '</span>' : '') +
          '<button class="icon-btn pc-save' + (saved ? " is-saved" : "") + '" type="button" data-wish="' + p.id + '" data-wish-label="' + esc(p.name) + '" aria-label="' + (saved ? "Remove " : "Save ") + esc(p.name) + '" aria-pressed="' + saved + '">' + icon("heart") + '</button>' +
          '<a class="pc-art" href="' + href + '" aria-label="View ' + esc(p.name) + '">' + bagHTML(p) + '</a>' +
          '<span class="pc-weather">' + glyph(p.glyph) + '<span>' + esc(p.weather[0]) + '</span></span>' +
          '<button class="pc-quick" type="button" data-quick-add="' + p.id + '">' + icon("plus") + '<span>Quick add</span></button>' +
        '</div>' +
      '</div>' +
      '<div class="pc-info">' +
        '<div class="pc-title-row"><h3><a href="' + href + '">' + esc(p.name) + '</a></h3><span class="pc-price">' + money(p.price) + '</span></div>' +
        '<p class="pc-notes">' + p.notes.map(esc).join(" · ") + '</p>' +
        '<div class="pc-meta"><span class="pc-rating">' + icon("star") + p.rating.toFixed(1) + ' <em>(' + p.reviewCount + ')</em></span><span>' + esc(p.roast) + '</span></div>' +
      '</div>' +
    '</article>';
  }

  /* ------------------------------------------------------------
     Flavor radar
     ------------------------------------------------------------ */
  var RADAR_KEYS = ["acidity", "aroma", "sweetness", "body", "bitterness"];
  var RADAR_LABELS = { acidity: "Acidity", aroma: "Aroma", sweetness: "Sweet", body: "Body", bitterness: "Bitter" };

  function radarSVG(values, opts) {
    opts = opts || {};
    var cx = 110, cy = 110, R = 76;
    function angle(i) { return (-90 + i * 72) * Math.PI / 180; }
    function point(i, r) { return [cx + Math.cos(angle(i)) * r, cy + Math.sin(angle(i)) * r]; }
    function pointsFor(vals) {
      return RADAR_KEYS.map(function (k, i) {
        return point(i, R * clamp(Number(vals[k]) || 0, 0, 5) / 5).map(function (n) { return n.toFixed(1); }).join(",");
      }).join(" ");
    }
    var grid = [0.2, 0.4, 0.6, 0.8, 1].map(function (f) {
      var pts = RADAR_KEYS.map(function (_, i) { return point(i, R * f).map(function (n) { return n.toFixed(1); }).join(","); }).join(" ");
      return '<polygon class="radar-grid" points="' + pts + '"/>';
    }).join("");
    var axes = RADAR_KEYS.map(function (_, i) {
      var p = point(i, R);
      return '<line class="radar-axis" x1="' + cx + '" y1="' + cy + '" x2="' + p[0].toFixed(1) + '" y2="' + p[1].toFixed(1) + '"/>';
    }).join("");
    var shape = '<polygon class="radar-shape" points="' + pointsFor(values) + '"/>';
    var compare = "";
    if (opts.compare) {
      compare = '<polygon class="radar-shape radar-shape--you" points="' + pointsFor(opts.compare) + '"/>';
      compare += RADAR_KEYS.map(function (k, i) {
        var p = point(i, R * clamp(Number(opts.compare[k]) || 0, 0, 5) / 5);
        return '<circle class="radar-dot radar-dot--you" cx="' + p[0].toFixed(1) + '" cy="' + p[1].toFixed(1) + '" r="2"/>';
      }).join("");
    }
    var dots = RADAR_KEYS.map(function (k, i) {
      var p = point(i, R * clamp(Number(values[k]) || 0, 0, 5) / 5);
      return '<circle class="radar-dot" cx="' + p[0].toFixed(1) + '" cy="' + p[1].toFixed(1) + '" r="2.4"/>';
    }).join("");
    var labels = RADAR_KEYS.map(function (k, i) {
      var p = point(i, R + 19);
      var anchor = p[0] < cx - 6 ? "end" : p[0] > cx + 6 ? "start" : "middle";
      return '<text x="' + p[0].toFixed(1) + '" y="' + (p[1] + 3).toFixed(1) + '" text-anchor="' + anchor + '">' + RADAR_LABELS[k] + "</text>";
    }).join("");
    return '<svg class="radar" viewBox="0 0 220 220" role="img" aria-label="' + esc(opts.label || "Flavour profile radar chart") + '">' + grid + axes + shape + compare + dots + labels + "</svg>";
  }

  /* ------------------------------------------------------------
     Smart natural-language search
     ------------------------------------------------------------ */
  var FAMILY_WORDS = {
    earthy: ["earthy", "earth", "petrichor", "stone", "mineral", "rain", "grounding", "moss", "wet"],
    floral: ["floral", "flower", "flowers", "jasmine", "rose", "neroli", "violet", "mimosa", "lily", "orange blossom", "perfume"],
    citrus: ["citrus", "bergamot", "orange", "lemon", "zesty", "bright", "sunny", "tangy"],
    fresh: ["fresh", "clean", "crisp", "air", "dew", "tea", "bamboo", "mist", "breeze", "light"],
    oriental: ["oriental", "oud", "amber", "resin", "smoke", "smoky", "spice", "spiced", "incense", "intense"],
    woody: ["woody", "wood", "oud", "cedar", "sandalwood", "oak", "smoke", "smoky", "forest"],
    powdery: ["powdery", "powder", "almond", "milk", "soft", "musk", "cosy"],
    clean: ["clean", "cotton", "soapy", "aldehyde", "laundered", "crisp"],
    green: ["green", "tea", "sencha", "bamboo", "leaf", "herbal"],
    gourmand: ["gourmand", "cocoa", "chocolate", "marshmallow", "honey", "almond", "vanilla", "dessert"],
    fruity: ["fruity", "fruit", "juicy", "berry", "cherry", "plum", "peach", "apricot"],
    sweet: ["sweet", "honey", "honeyed", "amber", "plum", "marshmallow", "warm"]
  };

  var METHOD_WORDS = {
    Fresh: ["fresh", "mist", "spray", "clean", "airy", "day"],
    Floral: ["floral", "flower", "petal", "bloom"],
    Woody: ["woody", "wood", "oud", "resinous", "forest"],
    Oriental: ["oriental", "spicy", "amber", "oud", "evening", "night"],
    Citrus: ["citrus", "zesty", "bergamot", "sunny", "summer"],
    Clean: ["clean", "cotton", "soapy"],
    Green: ["green", "tea", "bamboo"],
    Gourmand: ["gourmand", "cocoa", "plum", "sweet"],
    Sweet: ["sweet", "honey"]
  };

  function smartSearch(query) {
    var q = String(query || "").toLowerCase().trim();
    var intent = {
      query: q,
      families: [],
      methods: [],
      roast: null,
      caffeine: null,
      weather: null,
      maxPrice: null,
      strong: null,
      morning: false,
      night: false,
      gift: false,
      tokens: []
    };
    if (!q) return { intent: intent, results: PRODUCTS.slice(), recognized: [] };

    Object.keys(FAMILY_WORDS).forEach(function (family) {
      if (FAMILY_WORDS[family].some(function (w) { return q.indexOf(w) !== -1; })) intent.families.push(family);
    });

    Object.keys(METHOD_WORDS).forEach(function (method) {
      if (METHOD_WORDS[method].some(function (w) { return q.indexOf(w) !== -1; })) intent.methods.push(method);
    });

    if (/\bextrait\b/.test(q)) intent.roast = "Extrait";
    else if (/\btoilette\b|\blight\b|\bdelicate\b/.test(q)) intent.roast = "Toilette";
    else if (/\bparfum\b|\bedp\b/.test(q)) intent.roast = "Parfum";

    if (/\bdecaf\b|\balcohol[- ]?free\b|\bnon[- ]?alcoholic\b|\bno alcohol\b|\bsleep\b/.test(q)) intent.caffeine = "Decaf";
    else if (/\balcoholic\b|\bregular\b/.test(q)) intent.caffeine = "Regular";

    if (/\brain|\brainy|\bmonsoon|\bwet\b|\bpetrichor\b/.test(q)) intent.weather = "rainy";
    else if (/\bsun|\bsunny|\bbright day\b|\bsummer\b/.test(q)) intent.weather = "sunny";
    else if (/\bmidnight|\bnight|\blate\b|\bevening|\bdark\b/.test(q)) intent.weather = "midnight";
    else if (/\bslow|\bcalm|\bmorning\b|\bcold\b/.test(q)) intent.weather = "slow";

    if (/\bstrong|\bbold|\bheavy|\bintense|\bwake me\b/.test(q)) intent.strong = "strong";
    else if (/\bsmooth|\bmellow|\bmild|\bgentle|\bdelicate\b/.test(q)) intent.strong = "smooth";

    if (/\bmorning\b|\bbreakfast\b/.test(q)) intent.morning = true;
    if (/\bnight\b|\blate\b|\bmidnight\b|\bevening\b/.test(q)) intent.night = true;
    if (/\bgift|\bpresent|\bsurprise\b/.test(q)) intent.gift = true;

    var priceMatch = q.match(/(?:under|below|less than|upto|up to|max|budget of|around)\s*(?:rs\.?|₹|inr)?\s*(\d{3,5})/);
    if (!priceMatch) priceMatch = q.match(/(?:rs\.?|₹|inr)\s*(\d{3,5})/);
    if (!priceMatch) priceMatch = q.match(/(\d{3,5})\s*(?:rupees|rs|inr)/);
    if (priceMatch) intent.maxPrice = Number(priceMatch[1]);

    var stop = ["something", "scent", "perfume", "fragrance", "a", "an", "the", "for", "with", "and", "under", "below", "less", "than", "upto", "up", "to", "rs", "inr", "rupees", "i", "want", "need", "would", "like", "please", "that", "is", "of", "in", "on", "my", "days"];
    intent.tokens = q.replace(/[₹]/g, " ").replace(/[^a-z0-9\s]/g, " ").split(/\s+/).filter(function (t) {
      return t.length > 2 && stop.indexOf(t) === -1 && !/^\d+$/.test(t);
    });

    var scored = PRODUCTS.map(function (p) {
      var score = 0;
      var reasons = [];
      intent.families.forEach(function (f) {
        if (p.families.indexOf(f) !== -1) { score += 3; reasons.push(f); }
      });
      intent.methods.forEach(function (m) {
        if (p.methods.indexOf(m) !== -1) { score += 4; reasons.push(m); }
      });
      if (intent.roast) {
        if (p.roast.indexOf(intent.roast) !== -1) { score += 3; reasons.push(p.roast); }
        else score -= 1;
      }
      if (intent.caffeine && p.caffeine === intent.caffeine) { score += 5; reasons.push(intent.caffeine === "Decaf" ? "Alcohol-free" : "Regular"); }
      if (intent.weather && p.weather.indexOf(intent.weather) !== -1) { score += 2; }
      if (intent.strong === "strong" && (p.flavor.body >= 4 || p.flavor.bitterness >= 3)) { score += 2; reasons.push("strong sillage"); }
      if (intent.strong === "smooth" && p.flavor.bitterness <= 2) { score += 2; reasons.push("soft dry-down"); }
      if (intent.morning && p.weather.indexOf("slow") !== -1) { score += 1; }
      if (intent.night && p.weather.indexOf("midnight") !== -1) { score += 1; }
      if (intent.gift) score += p.rating / 2;
      var haystack = (p.name + " " + p.tagline + " " + p.notes.join(" ") + " " + p.origin.region + " " + p.roast + " " + p.badge + " " + p.families.join(" ") + " " + p.methods.join(" ")).toLowerCase();
      intent.tokens.forEach(function (t) {
        if (haystack.indexOf(t) !== -1) { score += 1.5; }
      });
      if (intent.maxPrice && p.price > intent.maxPrice) score -= 100;
      score += p.rating * 0.2;
      return { product: p, score: score, reasons: reasons };
    }).filter(function (r) { return r.score > -50; });

    scored.sort(function (a, b) { return b.score - a.score || b.product.rating - a.product.rating; });

    var recognized = [];
    intent.families.forEach(function (f) { recognized.push({ label: f, type: "family" }); });
    intent.methods.forEach(function (m) { recognized.push({ label: m, type: "method" }); });
    if (intent.roast) recognized.push({ label: intent.roast, type: "roast" });
    if (intent.caffeine) recognized.push({ label: intent.caffeine === "Decaf" ? "Alcohol-free" : intent.caffeine, type: "caffeine" });
    if (intent.weather) recognized.push({ label: WEATHERS[intent.weather] ? WEATHERS[intent.weather].label : intent.weather, type: "weather" });
    if (intent.maxPrice) recognized.push({ label: "under " + money(intent.maxPrice), type: "price" });
    if (intent.strong) recognized.push({ label: intent.strong, type: "strength" });
    if (intent.morning) recognized.push({ label: "morning", type: "time" });
    if (intent.night) recognized.push({ label: "late night", type: "time" });

    return { intent: intent, results: scored.map(function (r) { return r.product; }), scored: scored, recognized: recognized };
  }

  function searchProducts(q) {
    var query = String(q || "").toLowerCase().trim();
    if (!query) return PRODUCTS.slice(0, 4);
    return PRODUCTS.map(function (p) {
      var hay = (p.name + " " + p.notes.join(" ") + " " + p.origin.region + " " + p.roast + " " + p.families.join(" ") + " " + p.methods.join(" ")).toLowerCase();
      var score = hay.indexOf(query) !== -1 ? 3 : 0;
      query.split(/\s+/).forEach(function (t) { if (t && hay.indexOf(t) !== -1) score += 1; });
      return { p: p, score: score };
    }).filter(function (r) { return r.score > 0; })
      .sort(function (a, b) { return b.score - a.score || b.p.rating - a.p.rating; })
      .map(function (r) { return r.p; });
  }

  /* ------------------------------------------------------------
     Toasts
     ------------------------------------------------------------ */
  function toast(message, opts) {
    opts = opts || {};
    var root = $("#toast-root");
    if (!root) return;
    var el = document.createElement("div");
    el.className = "toast";
    el.setAttribute("role", "status");
    var glyphHTML = opts.icon
      ? (ICONS[opts.icon] ? icon(opts.icon, "toast-glyph") : (GLYPHS[opts.icon] ? glyph(opts.icon, "toast-glyph") : icon("check", "toast-glyph")))
      : icon("check", "toast-glyph");
    el.innerHTML = '<span class="toast-icon">' + glyphHTML + '</span><span class="toast-text">' + esc(message) + '</span>' +
      (opts.action ? '<button class="toast-action" type="button">' + esc(opts.action.label) + '</button>' : '');
    root.appendChild(el);
    requestAnimationFrame(function () { el.classList.add("is-on"); });
    if (opts.action) {
      el.querySelector(".toast-action").addEventListener("click", function () {
        opts.action.fn();
        dismiss();
      });
    }
    var timer = setTimeout(dismiss, opts.duration || 3600);
    function dismiss() {
      clearTimeout(timer);
      el.classList.remove("is-on");
      setTimeout(function () { el.remove(); }, 300);
    }
    while (root.children.length > 3) root.firstElementChild.remove();
  }

  /* ------------------------------------------------------------
     Layers / focus management
     ------------------------------------------------------------ */
  var activeLayer = null;
  var lastFocus = null;
  var trapHandler = null;

  function focusables(el) {
    return $$('a[href],button:not([disabled]),input:not([disabled]),select:not([disabled]),textarea:not([disabled]),[tabindex]:not([tabindex="-1"])', el)
      .filter(function (n) { return n.offsetParent !== null || n === document.activeElement; });
  }

  function trapFocus(el) {
    trapHandler = function (e) {
      if (e.key !== "Tab") return;
      var f = focusables(el);
      if (!f.length) return;
      var first = f[0], last = f[f.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    };
    document.addEventListener("keydown", trapHandler);
  }

  function releaseTrap() {
    if (trapHandler) document.removeEventListener("keydown", trapHandler);
    trapHandler = null;
  }

  function openLayer(target) {
    var el = typeof target === "string" ? document.getElementById(target) : target;
    if (!el) return;
    if (activeLayer && activeLayer !== el) closeLayer({ restore: false });
    lastFocus = document.activeElement;
    activeLayer = el;
    el.hidden = false;
    el.setAttribute("aria-hidden", "false");
    document.body.classList.add("layer-open");
    var scrim = $("#scrim");
    if (scrim) { scrim.hidden = false; requestAnimationFrame(function () { scrim.classList.add("is-on"); }); }
    requestAnimationFrame(function () { el.classList.add("is-open"); });
    trapFocus(el);
    setTimeout(function () {
      var targetEl = el.querySelector("[data-autofocus]") || focusables(el)[0];
      if (targetEl) targetEl.focus({ preventScroll: true });
    }, 80);
  }

  function closeLayer(opts) {
    opts = opts || {};
    if (!activeLayer) return;
    var el = activeLayer;
    activeLayer = null;
    releaseTrap();
    el.classList.remove("is-open");
    el.setAttribute("aria-hidden", "true");
    var scrim = $("#scrim");
    if (scrim) { scrim.classList.remove("is-on"); setTimeout(function () { if (!activeLayer) scrim.hidden = true; }, 280); }
    document.body.classList.remove("layer-open");
    setTimeout(function () { if (!activeLayer) el.hidden = true; }, 300);
    if (opts.restore !== false && lastFocus && document.contains(lastFocus)) {
      setTimeout(function () { lastFocus.focus({ preventScroll: true }); }, 120);
    }
  }

  function openModal(html, opts) {
    opts = opts || {};
    var root = $("#modal-root");
    if (!root) return null;
    root.innerHTML = '<div class="layer layer--modal" id="modal-layer" role="dialog" aria-modal="true" aria-label="' + esc(opts.label || "Details") + '">' +
      '<div class="layer-panel modal-panel">' + html + '</div></div>';
    var el = $("#modal-layer");
    openLayer(el);
    return el;
  }

  function closeModal() { closeLayer(); }

  /* ------------------------------------------------------------
     Chrome: announcement, header, footer
     ------------------------------------------------------------ */
  function currentPage() {
    var file = window.location.pathname.split("/").pop();
    return !file || file === "/" ? "index.html" : file;
  }

  function navLinks() {
    return [
      { href: "shop.html", label: "Shop", page: "shop.html" },
      { href: "lab.html", label: "Scent Lab", page: "lab.html" },
      { href: "lab.html#quiz", label: "Scent DNA", page: "lab.html" },
      { href: "index.html#trail", label: "The Trail", page: "index.html" }
    ];
  }

  function weatherOptions() {
    return ["sunny", "rainy", "midnight", "slow"].map(function (id) {
      var w = WEATHERS[id];
      return '<button type="button" class="weather-option" data-weather-set="' + id + '" aria-pressed="false">' +
        '<span class="wo-glyph">' + glyph(id === "sunny" ? "sun" : id === "rainy" ? "rain" : id === "midnight" ? "moon" : "sunrise") + '</span>' +
        '<span><b>' + esc(w.label) + '</b><em>' + esc(w.word) + '</em></span>' +
        '</button>';
    }).join("");
  }

  function buildChrome() {
    var page = currentPage();
    var headerHost = document.getElementById("site-header");
    if (headerHost) {
      headerHost.innerHTML =
        '<div class="announce">' +
          '<div class="announce-inner">' +
            '<span class="announce-msg" data-announce-msg>Free shipping over ₹999 · bottled every Tuesday</span>' +
            '<span class="announce-right">House Valyria <span class="announce-sep">·</span> Fire and fragrance <span class="announce-sep">·</span> <span data-weather-label>Sunlit</span></span>' +
          '</div>' +
        '</div>' +
        '<header class="site-head" data-site-head>' +
          '<div class="head-inner wrap">' +
            '<a class="brand" href="index.html" aria-label="Valyria Scents home">' +
              '<span class="brand-mark" aria-hidden="true">' + glyph("flame") + '</span>' +
              '<span class="brand-name">valyria<em>scents</em></span>' +
            '</a>' +
            '<nav class="main-nav" aria-label="Main">' +
              navLinks().map(function (l) {
                var active = l.page === page && l.href.indexOf("#") === -1;
                return '<a href="' + l.href + '"' + (active ? ' class="is-active" aria-current="page"' : '') + '>' + l.label + '</a>';
              }).join("") +
            '</nav>' +
            '<div class="head-actions">' +
              '<div class="weather-chip-wrap">' +
                '<button class="weather-chip" type="button" data-toggle-weather aria-haspopup="true" aria-expanded="false" aria-label="Change the weather">' +
                  '<span class="weather-chip-glyph" data-weather-glyph>' + glyph("sun") + '</span>' +
                  '<span class="weather-chip-label" data-weather-label>Sunlit</span>' +
                  icon("chevron", "chev") +
                '</button>' +
                '<div class="weather-pop" data-weather-pop hidden>' +
                  '<p class="micro">Set the mood</p>' +
                  weatherOptions() +
                  '<p class="weather-pop-note">The whole store changes with you.</p>' +
                '</div>' +
              '</div>' +
              '<button class="icon-btn head-icon" type="button" data-open-search aria-label="Search and commands">' + icon("search") + '<span class="kbd-hint">' + (/Mac|iPhone|iPad/.test(navigator.platform) ? "⌘K" : "Ctrl K") + '</span></button>' +
              '<button class="icon-btn head-icon head-saved" type="button" data-open-saved aria-label="Open saved items">' + icon("heart") + '<span class="count-bubble is-zero" data-saved-count>0</span></button>' +
              '<button class="icon-btn head-icon head-bag" type="button" data-open-cart aria-label="Open bag">' + icon("bag") + '<span class="count-bubble is-zero" data-cart-count>0</span></button>' +
              '<button class="menu-btn" type="button" data-open-menu aria-label="Open menu" aria-expanded="false"><span></span><span></span></button>' +
              '<button class="theme-toggle" type="button" aria-label="Toggle dark mode" data-theme-toggle>' +
                '<span class="theme-icon sun" aria-hidden="true">' + icon("sun") + '</span>' +
                '<span class="theme-icon moon" aria-hidden="true">' + icon("moon") + '</span>' +
              '</button>' +
            '</div>' +
          '</div>' +
        '</header>';
    }

    var footerHost = document.getElementById("site-footer");
    if (footerHost) {
      footerHost.innerHTML =
        '<footer class="site-footer">' +
          '<div class="footer-cta wrap" data-reveal>' +
            '<div>' +
              '<p class="eyebrow">The house</p>' +
              '<h2 class="display footer-display">Find your<br><em>weather.</em></h2>' +
            '</div>' +
            '<div class="footer-cta-side">' +
              '<p>One letter a week: a new formula, a fresh bottle, and a small reason to slow down. No noise.</p>' +
              '<form class="newsletter" data-newsletter novalidate>' +
                '<label class="sr-only" for="footer-email">Email address</label>' +
                '<input id="footer-email" type="email" name="email" placeholder="you@somewhere.in" autocomplete="email" required>' +
                '<button class="btn btn--ink" type="submit">Join the house ' + icon("arrowUpRight") + '</button>' +
              '</form>' +
              '<p class="form-note">By joining you agree to receive very good emails. Unsubscribe anytime.</p>' +
            '</div>' +
          '</div>' +
          '<div class="footer-grid wrap">' +
            '<div class="footer-col footer-brand">' +
              '<a class="brand brand--footer" href="index.html"><span class="brand-mark">' + glyph("flame") + '</span><span class="brand-name">valyria<em>scents</em></span></a>' +
              '<p>A niche perfume house blended in Bengaluru. Fire and fragrance, built for the mood inside and out.</p>' +
              '<p class="footer-words">House words · Fire and fragrance</p>' +
              '<div class="footer-social">' +
                '<a href="#" aria-label="Instagram">' + icon("instagram") + '</a>' +
                '<a href="#" aria-label="Spotify">' + icon("spotify") + '</a>' +
                '<a href="#" aria-label="SoundCloud">' + icon("soundcloud") + '</a>' +
              '</div>' +
            '</div>' +
            '<div class="footer-col"><p class="footer-title">Shop</p><a href="shop.html">All scents</a><a href="shop.html?weather=rainy">Petrichor picks</a><a href="shop.html?weather=sunny">Sunlit picks</a><a href="shop.html?weather=midnight">Nocturne picks</a></div>' +
            '<div class="footer-col"><p class="footer-title">Learn</p><a href="lab.html">Scent Lab</a><a href="lab.html#quiz">Scent DNA</a><a href="index.html#trail">The origin trail</a><a href="index.html#club">The house</a></div>' +
            '<div class="footer-col"><p class="footer-title">Help</p><a href="checkout.html">Checkout</a><a href="#">Shipping & returns</a><a href="#">Contact</a><a href="#">FAQ</a></div>' +
          '</div>' +
          '<div class="footer-word" aria-hidden="true">VALYRIA SCENTS</div>' +
          '<div class="footer-bottom wrap">' +
            '<span>© <span data-year></span> Valyria Scents. A frontend demo — no real payments are taken.</span>' +
            '<span>Blended in India · 12.9716° N, 77.5946° E</span>' +
            '<button class="link-btn" type="button" data-back-top>Back to top ' + icon("arrowUpRight") + '</button>' +
          '</div>' +
        '</footer>';
    }

    var body = document.body;
    body.insertAdjacentHTML("beforeend",
      '<div class="scrim" id="scrim" hidden></div>' +

      '<aside class="layer drawer" id="cart-drawer" aria-label="Your bag" aria-hidden="true" hidden>' +
        '<div class="layer-panel drawer-panel">' +
          '<div class="drawer-head">' +
            '<div><p class="micro">Your bag</p><h2 class="drawer-title"><span data-cart-count>0</span> <span data-drawer-count-label>items</span></h2></div>' +
            '<button class="icon-btn" type="button" data-close-layer data-autofocus aria-label="Close bag">' + icon("close") + '</button>' +
          '</div>' +
          '<div id="cart-drawer-body" class="drawer-body"></div>' +
        '</div>' +
      '</aside>' +

      '<aside class="layer drawer" id="saved-drawer" aria-label="Saved items" aria-hidden="true" hidden>' +
        '<div class="layer-panel drawer-panel">' +
          '<div class="drawer-head">' +
            '<div><p class="micro">Your shelf</p><h2 class="drawer-title">Saved <span data-saved-count>0</span></h2></div>' +
            '<button class="icon-btn" type="button" data-close-layer data-autofocus aria-label="Close saved items">' + icon("close") + '</button>' +
          '</div>' +
          '<div id="saved-drawer-body" class="drawer-body"></div>' +
        '</div>' +
      '</aside>' +

      '<div class="mobile-menu" id="mobile-menu" aria-label="Menu" aria-hidden="true">' +
        '<div class="mm-head wrap">' +
          '<a class="brand" href="index.html"><span class="brand-mark">' + glyph("flame") + '</span><span class="brand-name">valyria<em>scents</em></span></a>' +
          '<button class="icon-btn" type="button" data-close-menu aria-label="Close menu">' + icon("close") + '</button>' +
        '</div>' +
        '<nav class="mm-nav wrap" aria-label="Mobile">' +
          navLinks().map(function (l, i) {
            return '<a href="' + l.href + '"><span class="mm-index">0' + (i + 1) + '</span><span>' + l.label + '</span>' + icon("arrowUpRight") + '</a>';
          }).join("") +
        '</nav>' +
        '<div class="mm-weather wrap">' +
          '<p class="micro">Set the mood</p>' +
          '<div class="mm-weather-grid">' + weatherOptions() + '</div>' +
        '</div>' +
        '<div class="mm-foot wrap"><span>Small batch · Bengaluru</span><span data-weather-label>Sunlit</span></div>' +
      '</div>' +

      '<div class="cmdk-layer" id="cmdk" role="dialog" aria-modal="true" aria-label="Search and commands" hidden>' +
        '<div class="cmdk-panel">' +
          '<div class="cmdk-search">' + icon("search") +
            '<input id="cmdk-input" type="text" placeholder="Search scents, pages, or ask for a mood…" autocomplete="off" spellcheck="false" aria-label="Search scents and commands">' +
            '<kbd>esc</kbd>' +
          '</div>' +
          '<div class="cmdk-results" id="cmdk-results"></div>' +
          '<div class="cmdk-foot"><span><kbd>↑</kbd><kbd>↓</kbd> navigate</span><span><kbd>↵</kbd> open</span><span><kbd>esc</kbd> close</span><span class="cmdk-hint">Try “something woody for evenings”</span></div>' +
        '</div>' +
      '</div>' +

      '<div id="modal-root"></div>' +
      '<div class="toast-root" id="toast-root" aria-live="polite" aria-atomic="false"></div>'
    );

    $$("[data-year]").forEach(function (el) { el.textContent = new Date().getFullYear(); });
  }

  /* ------------------------------------------------------------
     Cart drawer render
     ------------------------------------------------------------ */
  function renderCart() {
    var body = $("#cart-drawer-body");
    if (!body) return;
    var count = cartCount();
    $$("[data-drawer-count-label]").forEach(function (el) { el.textContent = count === 1 ? "item" : "items"; });

    if (!state.cart.length) {
      body.innerHTML = '<div class="drawer-empty">' +
        '<div class="empty-glyph">' + glyph("rain") + '</div>' +
        '<h3>Your bag is light.</h3>' +
        '<p>Pick a mood, find a scent, and we will bottle it on Tuesday.</p>' +
        '<a class="btn btn--accent" href="shop.html">Shop the shelf ' + icon("arrow") + '</a>' +
        '<button class="link-btn" type="button" data-open-search>Or ask for a recommendation ' + icon("spark") + '</button>' +
      '</div>';
      return;
    }

    var totals = cartTotals();
    var meter = clamp((totals.subtotal - totals.discount) / FREE_SHIPPING * 100, 0, 100);
    var items = state.cart.map(function (line) {
      var p = productById(line.id);
      if (!p) return "";
      var key = lineKey(line);
      var price = unitPrice(line);
      return '<article class="cart-line" data-line-key="' + key + '">' +
        '<a class="cart-art" href="product.html?id=' + p.id + '" aria-label="View ' + esc(p.name) + '">' + bagHTML(p, { mini: true }) + '</a>' +
        '<div class="cart-info">' +
          '<div class="cart-top"><a href="product.html?id=' + p.id + '">' + esc(p.name) + '</a><button class="cart-remove" type="button" data-cart-action="remove" data-key="' + key + '" aria-label="Remove ' + esc(p.name) + '">' + icon("trash") + '</button></div>' +
          '<p class="cart-sub">' + esc(p.roast) + ' · ' + esc(p.weight) + '</p>' +
          '<div class="cart-options">' +
            '<label class="sr-only" for="grind-' + key + '">Grind</label>' +
            '<select class="mini-select" id="grind-' + key + '" data-line-grind="' + key + '">' +
              GRINDS.map(function (g) { return '<option value="' + g + '"' + (g === line.grind ? " selected" : "") + '>' + g + '</option>'; }).join("") +
            '</select>' +
            '<label class="sub-toggle"><input type="checkbox" data-line-sub="' + key + '"' + (line.sub ? " checked" : "") + '><span>Subscribe · −15%</span></label>' +
          '</div>' +
          '<div class="cart-bottom">' +
            '<div class="qty" role="group" aria-label="Quantity">' +
              '<button type="button" data-cart-action="dec" data-key="' + key + '" aria-label="Decrease quantity">' + icon("minus") + '</button>' +
              '<span>' + line.qty + '</span>' +
              '<button type="button" data-cart-action="inc" data-key="' + key + '" aria-label="Increase quantity">' + icon("plus") + '</button>' +
            '</div>' +
            '<div class="cart-price">' + (line.sub ? '<s>' + money(p.price * line.qty) + '</s>' : '') + '<b>' + money(price * line.qty) + '</b></div>' +
          '</div>' +
        '</div>' +
      '</article>';
    }).join("");

    body.innerHTML =
      '<div class="ship-meter">' +
        '<div class="ship-meter-top"><span>' + (totals.remainingForFree > 0 ? 'You are <b>' + money(totals.remainingForFree) + '</b> from free shipping' : 'Free shipping unlocked ' + icon("check")) + '</span><span class="micro">₹999</span></div>' +
        '<div class="meter"><span style="width:' + meter + '%"></span></div>' +
      '</div>' +
      '<div class="cart-lines">' + items + '</div>' +
      '<div class="cart-extras">' +
        '<form class="promo-form" data-promo-form>' +
          '<label class="sr-only" for="promo-code">Promo code</label>' +
          '<input id="promo-code" type="text" name="code" placeholder="Promo code" value="' + (state.promo ? esc(state.promo.code) : "") + '" autocomplete="off">' +
          '<button class="btn btn--ghost btn--sm" type="submit">' + (state.promo ? "Replace" : "Apply") + '</button>' +
        '</form>' +
        (state.promo ? '<p class="promo-applied">' + icon("check") + ' ' + esc(state.promo.code) + ' — ' + esc(state.promo.label) + ' <button type="button" class="link-btn" data-remove-promo>Remove</button></p>' : '<p class="promo-hint">Try <button type="button" class="code-chip" data-fill-promo="VALYRIA10">VALYRIA10</button> for 10% off.</p>') +
        '<div class="cart-totals">' +
          '<div><span>Subtotal</span><span>' + money(totals.subtotal) + '</span></div>' +
          (totals.discount ? '<div class="discount-row"><span>Discount</span><span>−' + money(totals.discount) + '</span></div>' : '') +
          '<div><span>Shipping</span><span>' + (totals.shipping === 0 ? "Free" : money(totals.shipping)) + '</span></div>' +
          '<div class="grand-total"><span>Total</span><span>' + money(totals.total) + '</span></div>' +
        '</div>' +
        '<a class="btn btn--accent btn--full" href="checkout.html">Checkout ' + icon("arrow") + '</a>' +
        '<button class="link-btn drawer-continue" type="button" data-close-layer>Continue shopping</button>' +
        '<p class="cart-fineprint">' + icon("lock") + ' Demo checkout · no real payment is taken</p>' +
      '</div>';
  }

  function renderSaved() {
    var body = $("#saved-drawer-body");
    if (!body) return;
    if (!state.wishlist.length) {
      body.innerHTML = '<div class="drawer-empty">' +
        '<div class="empty-glyph">' + glyph("sunrise") + '</div>' +
        '<h3>Nothing saved yet.</h3>' +
        '<p>Tap the heart on any scent and it will wait for you here.</p>' +
        '<a class="btn btn--accent" href="shop.html">Find something ' + icon("arrow") + '</a>' +
      '</div>';
      return;
    }
    var items = state.wishlist.map(function (id) {
      var p = productById(id);
      if (!p) return "";
      return '<article class="saved-line">' +
        '<a class="saved-art" href="product.html?id=' + p.id + '">' + bagHTML(p, { mini: true }) + '</a>' +
        '<div class="saved-info"><a href="product.html?id=' + p.id + '">' + esc(p.name) + '</a><p>' + p.notes.map(esc).join(" · ") + '</p><span>' + money(p.price) + '</span></div>' +
        '<div class="saved-actions">' +
          '<button class="btn btn--ghost btn--sm" type="button" data-quick-add="' + p.id + '">Add</button>' +
          '<button class="icon-btn" type="button" data-wish="' + p.id + '" data-wish-label="' + esc(p.name) + '" aria-label="Remove ' + esc(p.name) + '">' + icon("close") + '</button>' +
        '</div>' +
      '</article>';
    }).join("");
    body.innerHTML = '<div class="saved-lines">' + items + '</div>' +
      '<div class="saved-foot"><a class="btn btn--accent btn--full" href="shop.html">Keep exploring ' + icon("arrow") + '</a></div>';
  }

  /* ------------------------------------------------------------
     Command palette
     ------------------------------------------------------------ */
  var cmdItems = [];
  var cmdActive = 0;
  var cmdLastFocus = null;

  function cmdOpen() {
    var el = $("#cmdk");
    if (!el) return;
    if (el.hidden) cmdLastFocus = document.activeElement;
    closeLayer({ restore: false });
    el.hidden = false;
    el.setAttribute("aria-hidden", "false");
    document.body.classList.add("layer-open");
    requestAnimationFrame(function () { el.classList.add("is-open"); });
    var input = $("#cmdk-input");
    input.value = "";
    renderCmd("");
    setTimeout(function () { input.focus(); }, 40);
    trapFocus(el);
  }

  function cmdClose() {
    var el = $("#cmdk");
    if (!el) return;
    releaseTrap();
    el.classList.remove("is-open");
    el.setAttribute("aria-hidden", "true");
    document.body.classList.remove("layer-open");
    setTimeout(function () { el.hidden = true; }, 220);
    if (cmdLastFocus && document.contains(cmdLastFocus)) {
      var restoreTo = cmdLastFocus;
      cmdLastFocus = null;
      setTimeout(function () { restoreTo.focus({ preventScroll: true }); }, 120);
    }
  }

  function buildCmdItems(query) {
    var q = query.toLowerCase().trim();
    var items = [];

    if (!q) {
      items.push(
        { group: "Start here", label: "Take the Taste DNA quiz", sub: "60 seconds · find your flavour archetype", icon: "spark", run: function () { location.href = "lab.html#quiz"; } },
        { group: "Start here", label: "Open the Scent Lab", sub: "Profile calculator + dry-down timer", icon: "cup", run: function () { location.href = "lab.html"; } },
        { group: "Start here", label: "Shop the shelf", sub: "All eight small-batch scents", icon: "bag", run: function () { location.href = "shop.html"; } }
      );
      ["sunny", "rainy", "midnight", "slow"].forEach(function (mode) {
        items.push({
          group: "Weather",
          label: "Set weather: " + WEATHERS[mode].label,
          sub: WEATHERS[mode].copy,
          icon: mode === "midnight" ? "moon" : mode === "rainy" ? "rain" : mode === "sunny" ? "sun" : "sunrise",
          run: function () { setWeather(mode); cmdClose(); }
        });
      });
      PRODUCTS.slice(0, 4).forEach(function (p) {
        items.push(productCmd(p));
      });
    } else {
      var pages = [
        { label: "Shop the shelf", sub: "shop.html", icon: "bag", href: "shop.html" },
        { label: "Scent Lab", sub: "lab.html", icon: "cup", href: "lab.html" },
        { label: "Taste DNA quiz", sub: "lab.html#quiz", icon: "spark", href: "lab.html#quiz" },
        { label: "Our story", sub: "index.html#trail", icon: "leaf", href: "index.html#trail" },
        { label: "Checkout", sub: "checkout.html", icon: "lock", href: "checkout.html" }
      ];
      pages.forEach(function (pg) {
        if ((pg.label + " " + pg.sub).toLowerCase().indexOf(q) !== -1) {
          items.push({ group: "Pages", label: pg.label, sub: pg.sub, icon: pg.icon, run: function () { location.href = pg.href; } });
        }
      });
      searchProducts(q).forEach(function (p) { items.push(productCmd(p)); });
      if (state.cart.length) {
        items.push({ group: "Actions", label: "Open your bag", sub: cartCount() + " items · " + money(cartSubtotal()), icon: "bag", run: function () { cmdClose(); openLayer("cart-drawer"); } });
      }
      if (state.wishlist.length) {
        items.push({ group: "Actions", label: "Open saved items", sub: state.wishlist.length + " saved", icon: "heart", run: function () { cmdClose(); openLayer("saved-drawer"); } });
      }
      ["sunny", "rainy", "midnight", "slow"].forEach(function (mode) {
        if (("set weather " + WEATHERS[mode].label + " " + WEATHERS[mode].word).toLowerCase().indexOf(q) !== -1) {
          items.push({ group: "Weather", label: "Set weather: " + WEATHERS[mode].label, sub: WEATHERS[mode].copy, icon: "sun", run: function () { setWeather(mode); cmdClose(); } });
        }
      });
    }

    return items;
  }

  function productCmd(p) {
    return {
      group: "Blends",
      label: p.name,
      sub: p.roast + " · " + p.notes.join(" · ") + " · " + money(p.price),
      icon: "bean",
      run: function () { location.href = "product.html?id=" + p.id; }
    };
  }

  function renderCmd(query) {
    cmdItems = buildCmdItems(query);
    cmdActive = 0;
    var results = $("#cmdk-results");
    if (!results) return;
    if (!cmdItems.length) {
      results.innerHTML = '<div class="cmdk-empty"><span>' + glyph("cloud") + '</span><p>No matches for “' + esc(query) + '”.</p><small>Try “woody”, “citrus”, or “rainy”.</small></div>';
      return;
    }
    var html = "";
    var lastGroup = "";
    cmdItems.forEach(function (item, i) {
      if (item.group !== lastGroup) {
        html += '<p class="cmdk-group">' + esc(item.group) + '</p>';
        lastGroup = item.group;
      }
      html += '<button type="button" class="cmdk-item' + (i === 0 ? " is-active" : "") + '" data-cmd-index="' + i + '">' +
        '<span class="cmdk-icon">' + icon(item.icon) + '</span>' +
        '<span class="cmdk-text"><b>' + esc(item.label) + '</b><small>' + esc(item.sub) + '</small></span>' +
        '<span class="cmdk-enter">↵</span>' +
      '</button>';
    });
    results.innerHTML = html;
  }

  function cmdSetActive(i) {
    if (!cmdItems.length) return;
    cmdActive = (i + cmdItems.length) % cmdItems.length;
    $$(".cmdk-item", $("#cmdk-results")).forEach(function (el, idx) {
      el.classList.toggle("is-active", idx === cmdActive);
    });
    var active = $('.cmdk-item[data-cmd-index="' + cmdActive + '"]', $("#cmdk-results"));
    if (active) active.scrollIntoView({ block: "nearest" });
  }

  /* ------------------------------------------------------------
     Announcement rotation
     ------------------------------------------------------------ */
  var announceMessages = [
    "Free shipping over ₹999 · bottled every Tuesday",
    "New harvest: Highland Mist · only 120 bottles",
    "Subscribe & save 15% · pause anytime",
    "Blended in India · shipped across India"
  ];

  function initAnnounce() {
    var el = $("[data-announce-msg]");
    if (!el || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    var i = 0;
    setInterval(function () {
      if (document.hidden) return;
      el.classList.add("is-out");
      setTimeout(function () {
        i = (i + 1) % announceMessages.length;
        el.textContent = announceMessages[i];
        el.classList.remove("is-out");
      }, 320);
    }, 4800);
  }

  /* ------------------------------------------------------------
     Reveal + tilt
     ------------------------------------------------------------ */
  var revealObserver = null;

  function initReveal() {
    if (!("IntersectionObserver" in window)) {
      $$("[data-reveal]").forEach(function (el) { el.classList.add("is-in"); });
      return;
    }
    revealObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-in");
          revealObserver.unobserve(entry.target);
        }
      });
    }, { threshold: 0.05, rootMargin: "0px 0px -20px 0px" });
    reveal("[data-reveal]");
    // Immediately reveal elements already visible on screen
    $$("[data-reveal]").forEach(function (el) {
      var rect = el.getBoundingClientRect();
      if (rect.top < window.innerHeight && rect.bottom > 0) {
        el.classList.add("is-in");
        if (revealObserver) revealObserver.unobserve(el);
      }
    });
  }

  function reveal(target) {
    var els = typeof target === "string" ? $$(target) : target instanceof Element ? [target] : Array.prototype.slice.call(target || []);
    els.forEach(function (el) {
      if (el.classList.contains("is-in")) return;
      if (revealObserver) revealObserver.observe(el);
      else el.classList.add("is-in");
    });
  }

  var finePointer = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
  var reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  function initTilt(root) {
    if (!finePointer || reducedMotion) return;
    $$("[data-tilt]", root || document).forEach(function (stage) {
      if (stage.dataset.tiltBound) return;
      stage.dataset.tiltBound = "1";
      var inner = stage.querySelector(".tilt-inner") || stage;
      stage.addEventListener("pointermove", function (e) {
        var r = stage.getBoundingClientRect();
        var x = (e.clientX - r.left) / r.width - 0.5;
        var y = (e.clientY - r.top) / r.height - 0.5;
        inner.style.setProperty("--ry", (x * 9).toFixed(2) + "deg");
        inner.style.setProperty("--rx", (-y * 9).toFixed(2) + "deg");
        stage.style.setProperty("--mx", (x * 20).toFixed(1) + "px");
        stage.style.setProperty("--my", (y * 20).toFixed(1) + "px");
      });
      stage.addEventListener("pointerleave", function () {
        inner.style.setProperty("--ry", "0deg");
        inner.style.setProperty("--rx", "0deg");
        stage.style.setProperty("--mx", "0px");
        stage.style.setProperty("--my", "0px");
      });
    });
  }

  /* ------------------------------------------------------------
     Newsletter
     ------------------------------------------------------------ */
  function bindNewsletter() {
    document.addEventListener("submit", function (e) {
      var form = e.target.closest("[data-newsletter]");
      if (!form) return;
      e.preventDefault();
      var input = form.querySelector('input[type="email"]');
      var email = input ? input.value.trim() : "";
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) {
        if (input) { input.classList.add("is-error"); input.focus(); }
        toast("That email looks a little under-extracted.", { icon: "mail" });
        return;
      }
      write("newsletter", email);
      form.innerHTML = '<div class="newsletter-success">' + icon("check") + '<span>You’re in. The next letter leaves with the Tuesday bottle.</span></div>';
      toast("Welcome to the house.", { icon: "spark" });
    });
    document.addEventListener("input", function (e) {
      if (e.target.matches('input[type="email"]')) e.target.classList.remove("is-error");
    });
  }

  /* ------------------------------------------------------------
     Global bindings
     ------------------------------------------------------------ */
  function bindGlobal() {
    // Layer closers
    document.addEventListener("click", function (e) {
      var close = e.target.closest("[data-close-layer]");
      if (close) { closeLayer(); return; }
      if (e.target.closest("[data-open-cart]")) { openLayer("cart-drawer"); return; }
      if (e.target.closest("[data-open-saved]")) { openLayer("saved-drawer"); return; }
      if (e.target.closest("[data-open-search]")) { cmdOpen(); return; }
      if (e.target.closest("[data-close-menu]")) { closeMobileMenu(); return; }
      if (e.target.closest("[data-open-menu]")) { openMobileMenu(); return; }
      if (e.target.closest("[data-back-top]")) { window.scrollTo({ top: 0, behavior: reducedMotion ? "auto" : "smooth" }); return; }

      var hrefBtn = e.target.closest("[data-href]");
      if (hrefBtn) {
        e.preventDefault();
        closeLayer({ restore: false });
        window.location.href = hrefBtn.getAttribute("data-href");
        return;
      }

      var scrollBtn = e.target.closest("[data-scroll]");
      if (scrollBtn) {
        e.preventDefault();
        var target = document.querySelector(scrollBtn.getAttribute("data-scroll"));
        if (target) target.scrollIntoView({ behavior: reducedMotion ? "auto" : "smooth", block: "start" });
        return;
      }

      if (e.target.closest("[data-cycle-mood]")) {
        var modes = ["sunny", "rainy", "midnight", "slow"];
        var nextMode = modes[(modes.indexOf(state.weather) + 1) % modes.length];
        setWeather(nextMode);
        return;
      }

      var wBtn = e.target.closest("[data-weather-set]");
      if (wBtn) {
        setWeather(wBtn.getAttribute("data-weather-set"));
        closeWeatherPop();
        return;
      }

      var wish = e.target.closest("[data-wish]");
      if (wish) {
        e.preventDefault();
        toggleWish(wish.getAttribute("data-wish"));
        return;
      }

      var quick = e.target.closest("[data-quick-add]");
      if (quick) {
        e.preventDefault();
        addToCart(quick.getAttribute("data-quick-add"), { grind: "Spray", sub: false, qty: 1 });
        return;
      }

      // weather popover
      var toggleWeather = e.target.closest("[data-toggle-weather]");
      if (toggleWeather) { toggleWeatherPop(); return; }
      if (!e.target.closest("[data-weather-pop]") && !e.target.closest("[data-toggle-weather]")) closeWeatherPop();

      // theme toggle
      var themeToggle = e.target.closest("[data-theme-toggle]");
      if (themeToggle) {
        var html = document.documentElement;
        var current = html.getAttribute("data-theme");
        var isDark = current === "dark";
        if (isDark) {
          html.removeAttribute("data-theme");
          localStorage.removeItem("valyria_theme");
          themeToggle.setAttribute("aria-pressed", "false");
        } else {
          html.setAttribute("data-theme", "dark");
          localStorage.setItem("valyria_theme", "dark");
          themeToggle.setAttribute("aria-pressed", "true");
        }
        toast(isDark ? "Light mode on." : "Dark mode on.", { icon: isDark ? "sun" : "moon" });
        return;
      }

      // mobile menu links
      if (e.target.closest("#mobile-menu a")) closeMobileMenu();

      // cart actions
      var cartBtn = e.target.closest("[data-cart-action]");
      if (cartBtn) {
        var key = cartBtn.getAttribute("data-key");
        var action = cartBtn.getAttribute("data-cart-action");
        var line = state.cart.find(function (l) { return lineKey(l) === key; });
        if (!line) return;
        if (action === "inc") updateLine(key, { qty: line.qty + 1 });
        else if (action === "dec") updateLine(key, { qty: line.qty - 1 });
        else if (action === "remove") removeLine(key);
        return;
      }

      if (e.target.closest("[data-remove-promo]")) { removePromo(); toast("Promo removed", { icon: "close" }); return; }

      var fillPromo = e.target.closest("[data-fill-promo]");
      if (fillPromo) {
        var promoInput = $("#promo-code");
        if (promoInput) { promoInput.value = fillPromo.getAttribute("data-fill-promo"); promoInput.focus(); }
        return;
      }

      // command palette items
      var cmdItem = e.target.closest("[data-cmd-index]");
      if (cmdItem) {
        var idx = Number(cmdItem.getAttribute("data-cmd-index"));
        if (cmdItems[idx]) cmdItems[idx].run();
        return;
      }

      // close command palette by clicking outside panel
      if (e.target.id === "cmdk") cmdClose();
    });

    // Cart line options
    document.addEventListener("change", function (e) {
      var grind = e.target.closest("[data-line-grind]");
      if (grind) {
        updateLine(grind.getAttribute("data-line-grind"), { grind: grind.value });
        return;
      }
      var sub = e.target.closest("[data-line-sub]");
      if (sub) {
        updateLine(sub.getAttribute("data-line-sub"), { sub: sub.checked });
      }
    });

    // Promo form
    document.addEventListener("submit", function (e) {
      var form = e.target.closest("[data-promo-form]");
      if (!form) return;
      e.preventDefault();
      var input = form.querySelector("input");
      var res = applyPromo(input.value);
      if (res.ok) toast(res.message, { icon: "spark" });
      else toast(res.message, { icon: "close" });
    });

    // Scrim
    var scrim = $("#scrim");
    if (scrim) scrim.addEventListener("click", function () { closeLayer(); });

    // Escape
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape") {
        if (activeLayer) { closeLayer(); return; }
        if ($("#cmdk") && !$("#cmdk").hidden) { cmdClose(); return; }
        if (document.body.classList.contains("menu-open")) { closeMobileMenu(); return; }
        closeWeatherPop();
      }
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        if ($("#cmdk") && !$("#cmdk").hidden) cmdClose(); else cmdOpen();
      }
    });

    // Command input
    var cmdInput = $("#cmdk-input");
    if (cmdInput) {
      cmdInput.addEventListener("input", function () { renderCmd(cmdInput.value); });
      cmdInput.addEventListener("keydown", function (e) {
        if (e.key === "ArrowDown") { e.preventDefault(); cmdSetActive(cmdActive + 1); }
        else if (e.key === "ArrowUp") { e.preventDefault(); cmdSetActive(cmdActive - 1); }
        else if (e.key === "Enter") { e.preventDefault(); if (cmdItems[cmdActive]) cmdItems[cmdActive].run(); }
        else if (e.key === "Escape") { e.preventDefault(); cmdClose(); }
      });
    }
    var cmdResults = $("#cmdk-results");
    if (cmdResults) {
      cmdResults.addEventListener("pointermove", function (e) {
        var item = e.target.closest("[data-cmd-index]");
        if (item) cmdSetActive(Number(item.getAttribute("data-cmd-index")));
      });
    }

    // Header scroll
    var head = $("[data-site-head]");
    if (head) {
      var onScroll = function () { head.classList.toggle("is-scrolled", window.scrollY > 10); };
      window.addEventListener("scroll", onScroll, { passive: true });
      onScroll();
    }

    // Mobile menu
    var menu = $("#mobile-menu");
    if (menu) {
      menu.addEventListener("click", function (e) {
        if (e.target === menu) closeMobileMenu();
      });
    }

    bindNewsletter();
  }

  function toggleWeatherPop() {
    var pop = $("[data-weather-pop]");
    var btn = $("[data-toggle-weather]");
    if (!pop) return;
    var willOpen = pop.hidden;
    pop.hidden = !willOpen;
    if (btn) btn.setAttribute("aria-expanded", willOpen ? "true" : "false");
  }

  function closeWeatherPop() {
    var pop = $("[data-weather-pop]");
    var btn = $("[data-toggle-weather]");
    if (!pop) return;
    pop.hidden = true;
    if (btn) btn.setAttribute("aria-expanded", "false");
  }

  function openMobileMenu() {
    var menu = $("#mobile-menu");
    if (!menu) return;
    menu.hidden = false;
    menu.setAttribute("aria-hidden", "false");
    document.body.classList.add("menu-open");
    var btn = $("[data-open-menu]");
    if (btn) btn.setAttribute("aria-expanded", "true");
    requestAnimationFrame(function () { menu.classList.add("is-open"); });
    trapFocus(menu);
    setTimeout(function () {
      var first = focusables(menu)[0];
      if (first) first.focus({ preventScroll: true });
    }, 80);
  }

  function closeMobileMenu() {
    var menu = $("#mobile-menu");
    if (!menu) return;
    menu.classList.remove("is-open");
    menu.setAttribute("aria-hidden", "true");
    document.body.classList.remove("menu-open");
    var btn = $("[data-open-menu]");
    if (btn) btn.setAttribute("aria-expanded", "false");
    releaseTrap();
    setTimeout(function () { menu.hidden = true; }, 320);
  }

  /* ------------------------------------------------------------
     Init
     ------------------------------------------------------------ */
  function init() {
    buildChrome();
    bindGlobal();
    syncCounts();

    // restore saved theme
    var html = document.documentElement;
    var savedTheme = localStorage.getItem("valyria_theme");
    var themeToggle = document.querySelector("[data-theme-toggle]");
    if (savedTheme === "dark") {
      html.setAttribute("data-theme", "dark");
      if (themeToggle) themeToggle.setAttribute("aria-pressed", "true");
    } else {
      html.removeAttribute("data-theme");
      if (savedTheme === "null") localStorage.removeItem("valyria_theme");
      if (themeToggle) themeToggle.setAttribute("aria-pressed", "false");
    }
    syncWishButtons();
    renderCart();
    renderSaved();
    applyWeatherUI();
    initAnnounce();
    initReveal();
    initTilt();
    var themeMeta = document.querySelector('meta[name="theme-color"]');
    if (themeMeta) themeMeta.setAttribute("content", THEME_COLORS[state.weather] || "#fbf1dd");
  }

  window.MC = {
    PRODUCTS: PRODUCTS,
    WEATHERS: WEATHERS,
    BREW_METHODS: BREW_METHODS,
    ORIGINS: ORIGINS,
    REVIEWS: REVIEWS,
    GRINDS: GRINDS,
    FREE_SHIPPING: FREE_SHIPPING,
    SUB_DISCOUNT: SUB_DISCOUNT,
    $: $, $$: $$, esc: esc, money: money, clamp: clamp, icon: icon, glyph: glyph,
    productById: productById, bagHTML: bagHTML, productCard: productCard,
    radarSVG: radarSVG,
    formatDuration: formatDuration, relativeDate: relativeDate, formatDate: formatDate, nextRoastDate: nextRoastDate,
    toast: toast, openLayer: openLayer, closeLayer: closeLayer, openModal: openModal, closeModal: closeModal,
    openCart: function () { openLayer("cart-drawer"); },
    addToCart: addToCart, updateLine: updateLine, removeLine: removeLine, clearCart: clearCart,
    lineKey: lineKey, unitPrice: unitPrice, cartCount: cartCount, cartSubtotal: cartSubtotal, cartTotals: cartTotals,
    applyPromo: applyPromo, removePromo: removePromo,
    toggleWish: toggleWish, isSaved: function (id) { return state.wishlist.indexOf(id) !== -1; },
    setWeather: setWeather, weatherMeta: weatherMeta,
    smartSearch: smartSearch, searchProducts: searchProducts,
    reveal: reveal, initTilt: initTilt,
    saveQuiz: function (quiz) { state.quiz = quiz; write("quiz", quiz); },
    getQuiz: function () { return state.quiz; },
    addRecent: function (id) {
      state.recent = [id].concat(state.recent.filter(function (x) { return x !== id; })).slice(0, 6);
      write("recent", state.recent);
    },
    getRecent: function () { return state.recent; },
    getState: function () { return state; },
    playChime: playChime,
    copyText: copyText
  };

  /* ------------------------------------------------------------
     Tiny shared audio + clipboard
     ------------------------------------------------------------ */
  var audioCtx = null;

  function playChime() {
    if (!state.sound) return;
    try {
      audioCtx = audioCtx || new (window.AudioContext || window.webkitAudioContext)();
      if (audioCtx.state === "suspended") audioCtx.resume();
      var now = audioCtx.currentTime;
      [523.25, 659.25, 783.99].forEach(function (freq, i) {
        var osc = audioCtx.createOscillator();
        var gain = audioCtx.createGain();
        osc.type = "sine";
        osc.frequency.value = freq;
        gain.gain.setValueAtTime(0, now + i * 0.12);
        gain.gain.linearRampToValueAtTime(0.12, now + i * 0.12 + 0.02);
        gain.gain.exponentialRampToValueAtTime(0.001, now + i * 0.12 + 0.9);
        osc.connect(gain).connect(audioCtx.destination);
        osc.start(now + i * 0.12);
        osc.stop(now + i * 0.12 + 1);
      });
    } catch (e) { /* audio is a bonus */ }
  }

  function copyText(text) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      return navigator.clipboard.writeText(text).then(function () { return true; }).catch(function () { return false; });
    }
    try {
      var ta = document.createElement("textarea");
      ta.value = text;
      ta.style.position = "fixed";
      ta.style.opacity = "0";
      document.body.appendChild(ta);
      ta.select();
      document.execCommand("copy");
      ta.remove();
      return Promise.resolve(true);
    } catch (e) { return Promise.resolve(false); }
  }

  init();
})();
