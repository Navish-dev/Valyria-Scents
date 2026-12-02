/* ============================================================
   VALYRIA SCENTS — checkout
   Three-step form, live summary, and a proper confirmation.
   ============================================================ */
(function () {
  "use strict";

  var MC = window.MC;
  if (!MC) return;

  var $ = function (sel, root) { return (root || document).querySelector(sel); };
  var $$ = function (sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); };

  var ADDRESS_KEY = "mc_checkout";
  var ORDER_KEY = "mc_last_order";
  var COD_FEE = 29;
  var EXPRESS_FEE = 129;
  var reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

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

  var PAY_LABELS = { upi: "UPI", stripe: "Card (Stripe)", cash: "Cash on delivery" };
  var DELIVERY_LABELS = { standard: "Standard", express: "Express" };

  var view = {
    step: 1,
    delivery: "standard",
    payment: "upi",
    placing: false,
    finished: false,
    stripeMounted: false,
    stripeComplete: false,
    stripeError: ""
  };

  var formValues = { save: true };

  var page = document.getElementById("checkout-page");
  var flow = document.getElementById("checkout-flow");
  var empty = document.getElementById("checkout-empty");
  var confirmation = document.getElementById("confirmation");
  var summary = document.getElementById("checkout-summary");
  var stepOneForm = document.getElementById("step-1-form");
  var deliveryHost = document.getElementById("delivery-options");
  var paymentHost = document.getElementById("payment-options");

  if (!page) return;

  /* ------------------------------------------------------------
     Storage helpers
     ------------------------------------------------------------ */
  function readKey(key, fallback) {
    try {
      var raw = localStorage.getItem(key);
      return raw == null ? fallback : JSON.parse(raw);
    } catch (e) {
      return fallback;
    }
  }

  function writeKey(key, value) {
    try { localStorage.setItem(key, JSON.stringify(value)); } catch (e) { /* ignore */ }
  }

  function removeKey(key) {
    try { localStorage.removeItem(key); } catch (e) { /* ignore */ }
  }

  function readOrder() {
    var order = readKey(ORDER_KEY, null);
    return order && order.id ? order : null;
  }

  /* ------------------------------------------------------------
     Small utilities
     ------------------------------------------------------------ */
  function addDays(date, days) {
    var d = new Date(date.getTime());
    d.setDate(d.getDate() + days);
    return d;
  }

  function prettyTime(sec) {
    sec = Math.round(sec);
    var h = Math.floor(sec / 3600);
    var m = Math.round((sec % 3600) / 60);
    if (h > 0) return h + " hr" + (m ? " " + m + " min" : "");
    return MC.formatDuration(sec);
  }

  function cart() {
    return MC.getState().cart || [];
  }

  function totals() {
    if (!cart().length) return MC.cartTotals();
    var base = MC.cartTotals();
    var shipping = view.delivery === "express" ? EXPRESS_FEE : base.shipping;
    return MC.cartTotals({
      shipping: shipping,
      codFee: view.payment === "cash" ? COD_FEE : 0
    });
  }

  function paymentLabel() {
    return PAY_LABELS[view.payment] || "UPI";
  }

  function deliveryLabel() {
    return DELIVERY_LABELS[view.delivery] || "Standard";
  }

  function nextRoast() {
    return MC.nextRoastDate();
  }

  function shipDate() {
    return addDays(nextRoast(), 1);
  }

  function etaDates() {
    var ship = shipDate();
    var min = addDays(ship, view.delivery === "express" ? 1 : 3);
    var max = addDays(ship, view.delivery === "express" ? 2 : 5);
    return { min: min, max: max };
  }

  function etaLabel() {
    var eta = etaDates();
    return MC.formatDate(eta.min) + " – " + MC.formatDate(eta.max);
  }

  function methodFor(product) {
    if (!product) return "pour";
    for (var i = 0; i < product.methods.length; i++) {
      var id = METHOD_IDS[product.methods[i]];
      if (id) return id;
    }
    return "pour";
  }

  function orderId() {
    var stamp = Date.now().toString(36).slice(-4).toUpperCase();
    var rand = Math.random().toString(36).slice(2, 5).toUpperCase();
    return "MC-" + stamp + "-" + rand;
  }

  /* ------------------------------------------------------------
     Form state
     ------------------------------------------------------------ */
  function readSavedCheckout() {
    var saved = readKey(ADDRESS_KEY, null);
    if (!saved || typeof saved !== "object") return null;
    return saved;
  }

  function collectForm() {
    var data = {};
    ["email", "phone", "first", "last", "address", "landmark", "city", "state", "pin"].forEach(function (name) {
      var field = stepOneForm.elements[name];
      data[name] = field ? String(field.value || "").trim() : "";
    });
    data.save = !!(stepOneForm.elements.save && stepOneForm.elements.save.checked);
    return data;
  }

  function fillForm() {
    var saved = readSavedCheckout();
    if (!saved) {
      formValues = { save: true };
      return;
    }
    formValues = Object.assign({ save: true }, saved.form || {});
    view.delivery = saved.delivery === "express" ? "express" : "standard";

    ["email", "phone", "first", "last", "address", "landmark", "city", "pin"].forEach(function (name) {
      var field = stepOneForm.elements[name];
      if (field && formValues[name]) field.value = formValues[name];
    });

    var stateField = stepOneForm.elements.state;
    if (stateField && formValues.state) {
      var found = $$("option", stateField).some(function (opt) { return opt.value === formValues.state; });
      if (found) stateField.value = formValues.state;
    }

    if (stepOneForm.elements.save) stepOneForm.elements.save.checked = formValues.save !== false;
    var gift = document.getElementById("gift-note");
    if (gift && saved.gift) gift.value = saved.gift;
  }

  function persistCheckout() {
    formValues = collectForm();
    if (!formValues.save) {
      removeKey(ADDRESS_KEY);
      return;
    }
    writeKey(ADDRESS_KEY, {
      form: formValues,
      delivery: view.delivery,
      gift: (document.getElementById("gift-note") || {}).value || "",
      at: Date.now()
    });
  }

  function setError(name, message) {
    var el = page.querySelector('[data-error="' + name + '"]');
    if (el) el.textContent = message || "";
    var field = page.querySelector('[name="' + name + '"]');
    if (field) field.classList.toggle("is-error", !!message);
  }

  function clearErrors() {
    $$("[data-error]", page).forEach(function (el) { el.textContent = ""; });
    $$(".is-error", page).forEach(function (el) { el.classList.remove("is-error"); });
  }

  function focusField(name) {
    var field = page.querySelector('[name="' + name + '"]');
    if (field && field.focus) field.focus({ preventScroll: false });
  }

  function validateStepOne() {
    var data = collectForm();
    var errors = {};

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(data.email)) errors.email = "We need an email for the receipt.";
    var digits = data.phone.replace(/\D/g, "");
    if (digits.length < 10 || digits.length > 13) errors.phone = "A 10-digit Indian number, please.";
    if (data.first.length < 2) errors.first = "First name, please.";
    if (data.last.length < 2) errors.last = "Last name, please.";
    if (data.address.length < 6) errors.address = "A little more address detail.";
    if (data.city.length < 2) errors.city = "Which city?";
    if (!/^\d{6}$/.test(data.pin)) errors.pin = "PIN codes are six digits.";

    clearErrors();
    Object.keys(errors).forEach(function (name) { setError(name, errors[name]); });

    if (Object.keys(errors).length) {
      var first = Object.keys(errors)[0];
      focusField(first);
      return false;
    }

    formValues = data;
    persistCheckout();
    return true;
  }

  function validatePayment() {
    var errors = {};
    clearErrors();

    if (view.payment === "upi") {
      var upi = (page.querySelector('[name="upi"]') || {}).value || "";
      if (!/^[\w.\-]{2,}@[a-zA-Z]{2,}$/.test(upi.trim())) {
        errors.upi = "That does not look like a UPI ID. Try name@bank.";
      }
    } else if (view.payment === "stripe") {
      if (view.stripeMounted && window.stripe && window.cardElement) {
        if (view.stripeError) errors.stripe = view.stripeError;
        else if (!view.stripeComplete) errors.stripe = "Enter your complete card details via Stripe.";
      } else {
        var cardNum = page.querySelector('[name="card"]');
        var expField = page.querySelector('[name="expiry"]');
        var cvvField = page.querySelector('[name="cvv"]');
        if (cardNum) {
          var digits = cardNum.value.replace(/\D/g, "");
          if (digits.length < 13) errors.card = "Enter a valid card number (e.g. 4242 4242 4242 4242).";
        }
        if (expField && !/^\d{2}\/\d{2}$/.test(expField.value.trim())) {
          errors.expiry = "Enter MM/YY.";
        }
        if (cvvField && cvvField.value.replace(/\D/g, "").length < 3) {
          errors.cvv = "Enter 3–4 digit CVC.";
        }
      }
    }

    Object.keys(errors).forEach(function (name) { setError(name, errors[name]); });
    if (Object.keys(errors).length) {
      focusField(Object.keys(errors)[0]);
      return false;
    }
    return true;
  }

  /* ------------------------------------------------------------
     Delivery + payment
     ------------------------------------------------------------ */
  function renderDeliveryOptions() {
    if (!deliveryHost) return;
    var base = MC.cartTotals();
    var standardPrice = base.shipping === 0 ? "Free" : MC.money(base.shipping);

    deliveryHost.innerHTML =
      '<label class="delivery-option">' +
        '<input type="radio" name="delivery" value="standard"' + (view.delivery === "standard" ? " checked" : "") + ">" +
        '<span class="delivery-option-info"><b>Standard · 3–5 days</b><span>Bottled Tuesday, shipped within 24 hours. Free over ₹999.</span></span>' +
        '<span class="delivery-option-price" data-delivery-price="standard">' + standardPrice + "</span>" +
      "</label>" +
      '<label class="delivery-option">' +
        '<input type="radio" name="delivery" value="express"' + (view.delivery === "express" ? " checked" : "") + ">" +
        '<span class="delivery-option-info"><b>Express · 1–2 days</b><span>Priority dispatch after the Tuesday bottle. Someone must be in.</span></span>' +
        '<span class="delivery-option-price" data-delivery-price="express">' + MC.money(EXPRESS_FEE) + "</span>" +
      "</label>";
  }

  function updateDeliveryPrices() {
    var base = MC.cartTotals();
    $$("[data-delivery-price]").forEach(function (el) {
      if (el.getAttribute("data-delivery-price") === "standard") {
        el.textContent = base.shipping === 0 ? "Free" : MC.money(base.shipping);
      } else {
        el.textContent = MC.money(EXPRESS_FEE);
      }
    });
  }

  function renderDeliveryNote() {
    var host = document.getElementById("delivery-note");
    if (!host) return;
    var base = MC.cartTotals();
    var copy;
    if (view.delivery === "express") {
      copy = "<b>Express delivery.</b> ₹129, dispatched within 24 hours of the Tuesday bottle and delivered in 1–2 days.";
    } else if (base.shipping === 0) {
      copy = "<b>Free standard shipping.</b> Your bag is over ₹999. Bottled Tuesday, shipped within 24 hours.";
    } else {
      copy = "<b>" + MC.money(base.shipping) + " standard shipping.</b> Free over ₹999 — you are " + MC.money(base.remainingForFree) + " away.";
    }
    host.innerHTML = MC.icon("truck") + "<span>" + copy + "</span>";
  }

  function togglePaymentFields() {
    $$("[data-payment-fields]", page).forEach(function (el) {
      el.classList.toggle("is-on", el.getAttribute("data-payment-fields") === view.payment);
    });
    var note = document.getElementById("payment-demo-note");
    if (note) {
      if (view.payment === "stripe") {
        note.innerHTML = MC.icon("lock") + "<span><b>Stripe test gateway.</b> Card details are tokenized directly by Stripe.js (no real charge in test mode).</span>";
      } else {
        note.innerHTML = MC.icon("lock") + "<span><b>Demo checkout.</b> No payment is taken and nothing leaves your browser. Do not enter real details.</span>";
      }
    }
  }

  /* ------------------------------------------------------------
     Summary
     ------------------------------------------------------------ */
  function summaryLinesHTML() {
    return cart().map(function (line) {
      var p = MC.productById(line.id);
      if (!p) return "";
      var unit = MC.unitPrice(line);
      return '<div class="summary-line">' +
        '<a href="product.html?id=' + encodeURIComponent(p.id) + '" aria-label="View ' + MC.esc(p.name) + '">' + MC.bagHTML(p, { mini: true }) + "</a>" +
        '<div class="summary-line-info"><b>' + MC.esc(p.name) + "</b>" +
          "<span>" + MC.esc(line.grind) + " · Qty " + line.qty + "</span>" +
          (line.sub ? "<em>Subscription · save 15%</em>" : "") +
        "</div>" +
        '<div class="summary-line-price">' + MC.money(unit * line.qty) + "<span>" + MC.money(unit) + " each</span></div>" +
      "</div>";
    }).join("");
  }

  function summaryTotalsHTML(t, opts) {
    opts = opts || {};
    var shippingLabel = t.shipping === 0 ? "Free" : MC.money(t.shipping);
    var html = '<div class="summary-totals">' +
      "<div><span>Subtotal</span><span>" + MC.money(t.subtotal) + "</span></div>";
    if (t.discount > 0) {
      html += '<div class="discount-row"><span>Promo discount</span><span>−' + MC.money(t.discount) + "</span></div>";
    }
    html += "<div><span>Shipping</span><span>" + shippingLabel + "</span></div>";
    if (t.codFee > 0) {
      html += "<div><span>Cash on delivery</span><span>" + MC.money(t.codFee) + "</span></div>";
    }
    html += '<div class="grand-total"><span>Total</span><span>' + MC.money(t.total) + "</span></div></div>";
    if (!opts.hideTrust) {
      html += '<p class="summary-ship-note">' + MC.icon("truck") + " " +
        (t.shipping === 0 ? "Standard shipping is on us." : "Free standard shipping over ₹999.") +
        "</p>" +
        '<div class="summary-trust">' +
          "<div>" + MC.icon("lock") + " Demo checkout · no real payment</div>" +
          "<div>" + MC.icon("bean") + " Blended to order in Bengaluru</div>" +
          "<div>" + MC.icon("reset") + " 7-day freshness promise</div>" +
        "</div>";
    }
    return html;
  }

  function renderSummary() {
    if (!summary) return;
    if (!cart().length) {
      if (!view.finished) showEmpty();
      return;
    }

    var t = totals();
    var promo = MC.getState().promo;
    var promoHTML = promo
      ? '<div class="summary-promo-applied"><span>' + MC.esc(promo.code) + " · " + MC.esc(promo.label) + '</span><button class="link-btn" type="button" data-summary-remove-promo>Remove</button></div>'
      : '<form class="summary-promo" data-summary-promo novalidate>' +
          '<label class="sr-only" for="summary-promo-code">Promo code</label>' +
          '<input id="summary-promo-code" type="text" name="code" placeholder="Promo code" autocomplete="off">' +
          '<button class="btn btn--ghost" type="submit">Apply</button>' +
        "</form>" +
        '<p class="form-note" style="margin:-4px 0 0;font-size:9.5px">Try <button class="link-btn" type="button" data-fill-promo="VALYRIA10">VALYRIA10</button> for 10% off.</p>';

    summary.innerHTML =
      '<div class="summary-head"><h2>Your bag</h2><span>' + cart().reduce(function (n, l) { return n + l.qty; }, 0) + " items</span></div>" +
      '<div class="summary-items">' + summaryLinesHTML() + "</div>" +
      promoHTML +
      summaryTotalsHTML(t) +
      '<div class="demo-note" style="margin-top:14px">' + MC.icon("spark") + "<span><b>Bottle-day shipping.</b> Orders placed before Tuesday noon go out in that week's bottle. Everything else joins the next one.</span></div>";

    $$("[data-order-total]").forEach(function (el) { el.textContent = MC.money(t.total); });
    updateDeliveryPrices();
    renderDeliveryNote();
  }

  /* ------------------------------------------------------------
     Steps
     ------------------------------------------------------------ */
  function goStep(n) {
    view.step = n;
    $$("[data-panel]", page).forEach(function (panel) {
      panel.classList.toggle("is-on", Number(panel.getAttribute("data-panel")) === n);
    });
    $$("[data-step-indicator]", page).forEach(function (indicator) {
      var step = Number(indicator.getAttribute("data-step-indicator"));
      indicator.classList.toggle("is-active", step === n);
      indicator.classList.toggle("is-done", step < n);
    });

    window.scrollTo({ top: 0, behavior: reduced ? "auto" : "smooth" });
    var panel = page.querySelector('[data-panel="' + n + '"]');
    var focusable = panel && panel.querySelector("input:not([type=hidden]):not([tabindex='-1']), select, textarea");
    if (focusable) setTimeout(function () { focusable.focus({ preventScroll: true }); }, reduced ? 0 : 260);
  }

  function showEmpty() {
    if (flow) flow.hidden = true;
    if (confirmation) confirmation.classList.remove("is-on");
    if (empty) {
      empty.hidden = false;
      var glyph = document.getElementById("empty-glyph");
      if (glyph) glyph.innerHTML = MC.glyph("cloud");
      var link = document.getElementById("last-order-link");
      var last = readOrder();
      if (link) {
        link.innerHTML = last
          ? '<button class="link-btn" type="button" data-view-last-order>View your last order · ' + MC.esc(last.id) + " " + MC.icon("arrow") + "</button>"
          : "";
      }
    }
  }

  function showFlow() {
    if (empty) empty.hidden = true;
    if (flow) flow.hidden = false;
    if (confirmation) confirmation.classList.remove("is-on");
  }

  /* ------------------------------------------------------------
     Confirmation
     ------------------------------------------------------------ */
  function confirmationHTML(order) {
    var first = order.items.length ? MC.productById(order.items[0].id) : null;
    var methodId = methodFor(first);
    var method = MC.BREW_METHODS[methodId] || MC.BREW_METHODS.pour;
    var roast = new Date(order.roast);
    var ship = new Date(order.ship);
    var etaMin = new Date(order.etaMin);
    var etaMax = new Date(order.etaMax);

    var timeline =
      '<div class="confirm-timeline">' +
        '<div class="confirm-timeline-step is-done"><span class="confirm-timeline-dot"></span><div class="confirm-timeline-body"><b>Order placed</b><span>' + MC.formatDate(new Date(order.at)) + " · " + MC.esc(order.payment) + "</span></div></div>" +
        '<div class="confirm-timeline-step is-active"><span class="confirm-timeline-dot"></span><div class="confirm-timeline-body"><b>Blending</b><span>' + MC.formatDate(roast) + " · small batch, to order</span></div></div>" +
        '<div class="confirm-timeline-step"><span class="confirm-timeline-dot"></span><div class="confirm-timeline-body"><b>Packed &amp; shipped</b><span>' + MC.formatDate(ship) + " · within 24 hours of blend</span></div></div>" +
        '<div class="confirm-timeline-step"><span class="confirm-timeline-dot"></span><div class="confirm-timeline-body"><b>At your door</b><span>' + MC.formatDate(etaMin) + " – " + MC.formatDate(etaMax) + " · " + MC.esc(order.delivery) + " delivery</span></div></div>" +
      "</div>";

    var lines = order.items.map(function (line) {
      var p = MC.productById(line.id);
      var bag = p ? MC.bagHTML(p, { mini: true }) : "";
      return '<div class="summary-line">' +
        '<div class="summary-line-art">' + bag + "</div>" +
        '<div class="summary-line-info"><b>' + MC.esc(line.name) + "</b>" +
          "<span>" + MC.esc(line.grind) + " · Qty " + line.qty + "</span>" +
          (line.sub ? "<em>Subscription · save 15%</em>" : "") +
        "</div>" +
        '<div class="summary-line-price">' + MC.money(line.total) + "<span>" + MC.money(line.unit) + " each</span></div>" +
      "</div>";
    }).join("");

    var recipe = first
      ? '<div class="confirm-card confirm-recipe">' +
          '<p class="micro">Your first spray</p>' +
          "<h2>How to wear it.</h2>" +
          '<div class="recipe-mini">' + MC.bagHTML(first, { mini: true }) +
            "<div><b>" + MC.esc(first.name) + "</b><span>" + (first.family || first.mood || "Niche fragrance") + " · " + MC.esc(order.items[0].grind || "30 ml") + "</span></div>" +
          "</div>" +
          '<div class="confirm-recipe-stats">' +
            "<div><b>2–3</b><span>sprays to start</span></div>" +
            "<div><b>" + (first.projection || "medium") + "</b><span>projection</span></div>" +
            "<div><b>" + (first.longevity || "6–8 hr") + "</b><span>longevity</span></div>" +
            "<div><b>" + (first.season || "all season") + "</b><span>best season</span></div>" +
          "</div>" +
          '<a class="btn btn--ghost btn--full" style="margin-top:12px" href="lab.html">' + MC.icon("spark") + " Explore the Scent Lab</a>" +
        "</div>"
      : "";

    return '<div class="confirm-hero">' +
        '<div class="confirm-check">' + MC.icon("check") + "</div>" +
        '<p class="eyebrow" style="justify-content:center">Order confirmed</p>' +
        "<h1>Good scent<br><em>is on its way.</em></h1>" +
        "<p>We sent a receipt to <b>" + MC.esc(order.form.email) + "</b>. Your bottles blend on " + MC.formatDate(roast) + " and should reach you by " + MC.formatDate(etaMax) + ". The still is already on.</p>" +
        '<div class="confirm-order-id"><span>Order ' + MC.esc(order.id) + '</span><button type="button" data-copy-order-id aria-label="Copy order ID" title="Copy order ID">' + MC.icon("copy") + "</button></div>" +
      "</div>" +
      '<div class="confirm-grid">' +
        '<div class="confirm-card">' +
          '<p class="micro">The journey</p>' +
          "<h2>From perfumer to doorstep.</h2>" +
          timeline +
          '<div class="demo-note" style="margin-top:14px">' + MC.icon("mail") + "<span><b>Demo order.</b> No payment was taken and no email was actually sent. This receipt lives only in your browser.</span></div>" +
        "</div>" +
        recipe +
        '<div class="confirm-card confirm-card--full">' +
          '<p class="micro">In the bag</p>' +
          "<h2>Order summary</h2>" +
          '<div class="summary-items confirm-order-lines">' + lines + "</div>" +
          summaryTotalsHTML(order.totals, { hideTrust: true }) +
          '<div class="summary-trust">' +
            "<div>" + MC.icon("truck") + " " + MC.esc(order.delivery) + " delivery · " + MC.esc(order.etaLabel) + "</div>" +
            "<div>" + MC.icon("lock") + " Payment · " + MC.esc(order.payment) + " (demo)</div>" +
            "<div>" + MC.icon("location") + " " + MC.esc(order.form.city) + ", " + MC.esc(order.form.state) + " · PIN " + MC.esc(order.form.pin) + "</div>" +
          "</div>" +
        "</div>" +
      "</div>" +
      '<div class="confirm-actions">' +
        '<a class="btn btn--accent" href="shop.html">Back to the counter ' + MC.icon("arrow") + "</a>" +
        '<a class="btn btn--ghost" href="lab.html">Open the Scent Lab</a>' +
        '<button class="link-btn" type="button" data-copy-order-details>' + MC.icon("copy") + " Copy order details</button>" +
      "</div>";
  }

  function showConfirmation(order) {
    if (!confirmation) return;
    view.finished = true;
    if (flow) flow.hidden = true;
    if (empty) empty.hidden = true;
    confirmation.innerHTML = confirmationHTML(order);
    confirmation.classList.add("is-on");
    document.title = "Order " + order.id + " — Valyria Scents";
    window.scrollTo({ top: 0, behavior: reduced ? "auto" : "smooth" });
    launchConfetti();
    MC.playChime();
  }

  function copyOrderDetails(order) {
    var lines = [
      "Valyria Scents · Order " + order.id,
      new Date(order.at).toLocaleString("en-IN"),
      "",
      "Items"
    ].concat(order.items.map(function (line) {
      return "· " + line.name + " — " + line.grind + " × " + line.qty + " — " + MC.money(line.total);
    })).concat([
      "",
      "Subtotal: " + MC.money(order.totals.subtotal),
      "Discount: " + MC.money(order.totals.discount),
      "Shipping: " + (order.totals.shipping === 0 ? "Free" : MC.money(order.totals.shipping)),
      order.totals.codFee ? "COD fee: " + MC.money(order.totals.codFee) : "",
      "Total: " + MC.money(order.totals.total),
      "",
      "Deliver to: " + order.form.first + " " + order.form.last + ", " + order.form.address + ", " + order.form.city + ", " + order.form.state + " " + order.form.pin,
      "Estimated arrival: " + order.etaLabel,
      "Demo order — no payment taken."
    ]).filter(function (line) { return line !== ""; });

    MC.copyText(lines.join("\n")).then(function (ok) {
      MC.toast(ok ? "Order details copied." : "Could not copy. Your browser said no.", { icon: ok ? "copy" : "close" });
    });
  }

  /* ------------------------------------------------------------
     Confetti
     ------------------------------------------------------------ */
  function launchConfetti() {
    if (reduced) return;
    var old = document.getElementById("confetti-canvas");
    if (old) old.remove();

    var canvas = document.createElement("canvas");
    canvas.id = "confetti-canvas";
    canvas.setAttribute("aria-hidden", "true");
    document.body.appendChild(canvas);

    var ctx = canvas.getContext("2d");
    var w = window.innerWidth;
    var h = window.innerHeight;
    canvas.width = w;
    canvas.height = h;

    var colors = ["#d97a2b", "#2f5d50", "#e8b04b", "#c2553f", "#f2d9b0"];
    var pieces = [];
    for (var i = 0; i < 130; i++) {
      pieces.push({
        x: w * 0.5 + (Math.random() - 0.5) * w * 0.7,
        y: h * 0.28 + Math.random() * 50,
        vx: (Math.random() - 0.5) * 10,
        vy: -Math.random() * 10 - 3,
        size: 4 + Math.random() * 7,
        rot: Math.random() * Math.PI,
        vr: (Math.random() - 0.5) * 0.35,
        color: colors[i % colors.length]
      });
    }

    var start = performance.now();

    function frame(now) {
      var t = (now - start) / 1000;
      ctx.clearRect(0, 0, w, h);
      pieces.forEach(function (p) {
        p.vy += 0.24;
        p.x += p.vx;
        p.y += p.vy;
        p.vx *= 0.992;
        p.rot += p.vr;
        if (p.y > h + 30) {
          p.y = -20;
          p.vy = -Math.random() * 7 - 3;
          p.vx = (Math.random() - 0.5) * 8;
        }
        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rot);
        ctx.globalAlpha = Math.max(0, 1 - Math.max(0, t - 2.6) / 1.6);
        ctx.fillStyle = p.color;
        ctx.fillRect(-p.size / 2, -p.size / 3, p.size, p.size * 0.66);
        ctx.restore();
      });
      if (t < 4.2) requestAnimationFrame(frame);
      else canvas.remove();
    }

    requestAnimationFrame(frame);
  }

  /* ------------------------------------------------------------
     Place order
     ------------------------------------------------------------ */
  function buildOrder() {
    var t = totals();
    var promo = MC.getState().promo;
    var items = cart().map(function (line) {
      var p = MC.productById(line.id);
      var unit = MC.unitPrice(line);
      return {
        id: line.id,
        name: p ? p.name : line.id,
        grind: line.grind,
        sub: !!line.sub,
        qty: line.qty,
        unit: unit,
        total: unit * line.qty
      };
    });

    var eta = etaDates();
    var form = collectForm();
    var gift = (document.getElementById("gift-note") || {}).value || "";

    // For Stripe integration, generate a payment intent ID
    // In a real app, this would be created on your server
    var stripePaymentIntentId = "pi_demo_" + orderId().toLowerCase().replace(/-/g, "");

    return {
      id: orderId(),
      at: Date.now(),
      items: items,
      totals: {
        subtotal: t.subtotal,
        discount: t.discount,
        shipping: t.shipping,
        codFee: t.codFee,
        total: t.total
      },
      promo: promo ? promo.code : null,
      form: form,
      gift: gift,
      delivery: deliveryLabel(),
      payment: paymentLabel(),
      etaLabel: etaLabel(),
      roast: nextRoast().toISOString(),
      ship: shipDate().toISOString(),
      etaMin: eta.min.toISOString(),
      etaMax: eta.max.toISOString(),
      // Stripe-specific fields
      stripePaymentIntentId: stripePaymentIntentId
    };
  }

  function finalizeOrder(order, button, original) {
    view.finished = true;
    view.placing = false;
    writeKey(ORDER_KEY, order);
    MC.clearCart(true);
    MC.removePromo();
    if (button) {
      button.disabled = false;
      button.innerHTML = original;
    }
    showConfirmation(order);
    MC.toast("Order placed. The still is on.", { icon: "spark" });
  }

  function failOrder(message, button, original) {
    view.placing = false;
    if (button) {
      button.disabled = false;
      button.innerHTML = original;
    }
    MC.toast(message || "Payment failed. Please check your card details.", { icon: "close" });
  }

  function placeOrder() {
    if (view.placing) return;
    if (!validatePayment()) {
      MC.toast("Check the payment fields.", { icon: "close" });
      return;
    }

    view.placing = true;
    var button = document.getElementById("place-order");
    var original = button ? button.innerHTML : "";
    if (button) {
      button.disabled = true;
      button.innerHTML = view.payment === "stripe" ? "Authorizing with Stripe…" : "Placing order…";
    }

    var order = buildOrder();

    if (view.payment === "stripe" && view.stripeMounted && window.stripe && window.cardElement) {
      var billing = {
        name: (order.form.first + " " + order.form.last).trim(),
        email: order.form.email,
        phone: order.form.phone,
        address: {
          line1: order.form.address,
          city: order.form.city,
          state: order.form.state,
          postal_code: order.form.pin,
          country: "IN"
        }
      };

      window.stripe.createPaymentMethod({
        type: "card",
        card: window.cardElement,
        billing_details: billing
      }).then(function (pmResult) {
        if (pmResult.error) {
          setError("stripe", pmResult.error.message);
          failOrder(pmResult.error.message, button, original);
          return null;
        }
        var pm = pmResult.paymentMethod;
        order.stripePaymentMethodId = pm.id;
        if (pm.card) {
          order.payment = "Card (Stripe · " + pm.card.brand.toUpperCase() + " •••• " + pm.card.last4 + ")";
        }

        // If a backend endpoint is configured on window.VALYRIA_STRIPE_ENDPOINT, confirm PaymentIntent there
        if (window.VALYRIA_STRIPE_ENDPOINT) {
          return fetch(window.VALYRIA_STRIPE_ENDPOINT, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              amount: order.totals.total * 100,
              currency: "inr",
              paymentMethodId: pm.id,
              orderId: order.id
            })
          }).then(function (res) { return res.json(); }).then(function (data) {
            if (data.error) {
              failOrder(data.error, button, original);
              return;
            }
            if (data.clientSecret) {
              return window.stripe.confirmCardPayment(data.clientSecret, { payment_method: pm.id }).then(function (conf) {
                if (conf.error) {
                  setError("stripe", conf.error.message);
                  failOrder(conf.error.message, button, original);
                } else {
                  order.stripePaymentIntentId = conf.paymentIntent.id;
                  finalizeOrder(order, button, original);
                }
              });
            }
            finalizeOrder(order, button, original);
          }).catch(function () {
            failOrder("Could not reach Stripe payment server.", button, original);
          });
        }

        finalizeOrder(order, button, original);
        return null;
      }).catch(function () {
        failOrder("Stripe authorization failed. Please try again.", button, original);
      });
      return;
    }

    setTimeout(function () {
      if (view.payment === "stripe") {
        var cardVal = (page.querySelector('[name="card"]') || {}).value || "";
        var last4 = cardVal.replace(/\D/g, "").slice(-4) || "4242";
        order.payment = "Card (Stripe test · •••• " + last4 + ")";
      }
      finalizeOrder(order, button, original);
    }, reduced ? 200 : 850);
  }

  /* ------------------------------------------------------------
     Bind
     ------------------------------------------------------------ */
  function bind() {
    if (stepOneForm) {
      stepOneForm.addEventListener("submit", function (e) {
        e.preventDefault();
        if (validateStepOne()) goStep(2);
      });
    }

    if (deliveryHost) {
      deliveryHost.addEventListener("change", function (e) {
        if (!e.target.matches('[name="delivery"]')) return;
        view.delivery = e.target.value === "express" ? "express" : "standard";
        renderSummary();
      });
    }

    if (paymentHost) {
      paymentHost.addEventListener("change", function (e) {
        if (!e.target.matches('[name="payment"]')) return;
        view.payment = e.target.value;
        togglePaymentFields();
        renderSummary();
      });
    }

    page.addEventListener("click", function (e) {
      var stepBtn = e.target.closest("[data-step-indicator]");
      if (stepBtn) {
        var targetStep = Number(stepBtn.getAttribute("data-step-indicator"));
        if (targetStep && targetStep < view.step) goStep(targetStep);
        return;
      }

      var back = e.target.closest("[data-back]");
      if (back) { goStep(Number(back.getAttribute("data-back"))); return; }

      var next = e.target.closest("[data-next]");
      if (next) {
        goStep(Number(next.getAttribute("data-next")));
        return;
      }

      if (e.target.closest("#place-order")) {
        placeOrder();
        return;
      }

      var lastOrder = e.target.closest("[data-view-last-order]");
      if (lastOrder) {
        var order = readOrder();
        if (order) showConfirmation(order);
        return;
      }

      var copyId = e.target.closest("[data-copy-order-id]");
      if (copyId) {
        var current = readOrder();
        if (current) {
          MC.copyText(current.id).then(function (ok) {
            MC.toast(ok ? "Order ID copied." : "Could not copy.", { icon: ok ? "copy" : "close" });
          });
        }
        return;
      }

      var copyDetails = e.target.closest("[data-copy-order-details]");
      if (copyDetails) {
        var saved = readOrder();
        if (saved) copyOrderDetails(saved);
      }
    });

    if (summary) {
      summary.addEventListener("submit", function (e) {
        var promoForm = e.target.closest("[data-summary-promo]");
        if (!promoForm) return;
        e.preventDefault();
        var input = promoForm.querySelector('input[name="code"]');
        var result = MC.applyPromo(input ? input.value : "");
        MC.toast(result.message, { icon: result.ok ? "check" : "close" });
        if (result.ok) renderSummary();
      });

      summary.addEventListener("click", function (e) {
        if (e.target.closest("[data-summary-remove-promo]")) {
          MC.removePromo();
          renderSummary();
          MC.toast("Promo removed.", { icon: "close" });
          return;
        }
        var fill = e.target.closest("[data-fill-promo]");
        if (fill) {
          var input = summary.querySelector('input[name="code"]');
          if (input) {
            input.value = fill.getAttribute("data-fill-promo");
            input.focus();
          }
        }
      });
    }

    page.addEventListener("input", function (e) {
      var field = e.target;
      var name = field.getAttribute("name");
      if (name) setError(name, "");
      if (name === "phone" || name === "pin") {
        var digits = field.value.replace(/\D/g, "");
        field.value = name === "pin" ? digits.slice(0, 6) : digits.slice(0, 13);
      }
      if (name === "card") {
        var cardDigits = field.value.replace(/\D/g, "").slice(0, 16);
        field.value = cardDigits.replace(/(\d{4})(?=\d)/g, "$1 ");
      }
      if (name === "expiry") {
        var exp = field.value.replace(/\D/g, "").slice(0, 4);
        field.value = exp.length > 2 ? exp.slice(0, 2) + "/" + exp.slice(2) : exp;
      }
      if (name === "cvv") field.value = field.value.replace(/\D/g, "").slice(0, 4);
    });

    document.addEventListener("mc:cart", function () {
      if (view.finished) return;
      if (!cart().length) {
        showEmpty();
        return;
      }
      if (flow && flow.hidden) {
        showFlow();
        goStep(1);
      }
      renderSummary();
    });
  }

  /* ------------------------------------------------------------
     Init
     ------------------------------------------------------------ */
  function init() {
    document.title = "Checkout — Valyria Scents";
    bind();

    var secure = document.getElementById("secure-note");
    if (secure) secure.innerHTML = MC.icon("lock") + " Secure · demo checkout";

    $$("[data-pay-icon]").forEach(function (el) { el.innerHTML = MC.icon(el.getAttribute("data-pay-icon")); });
    $$("[data-cash-icon]").forEach(function (el) { el.innerHTML = MC.icon("cash"); });

    // Stripe Elements setup (with offline/sandbox fallback)
    function mountStripeFallback() {
      var cardBox = document.getElementById("stripe-card-element");
      var fallback = document.getElementById("stripe-fallback-fields");
      if (cardBox) cardBox.hidden = true;
      if (fallback) {
        fallback.hidden = false;
        fallback.innerHTML =
          '<div class="form-grid">' +
            '<label class="field span-2"><span>Card number</span><input type="text" name="card" inputmode="numeric" placeholder="4242 4242 4242 4242"><span class="field-error" data-error="card"></span></label>' +
            '<label class="field"><span>Expiry</span><input type="text" name="expiry" inputmode="numeric" placeholder="12/28"><span class="field-error" data-error="expiry"></span></label>' +
            '<label class="field"><span>CVC</span><input type="text" name="cvv" inputmode="numeric" placeholder="424"><span class="field-error" data-error="cvv"></span></label>' +
          '</div>';
      }
    }

    if (typeof window.Stripe === "function") {
      try {
        var stripeKey = window.VALYRIA_STRIPE_KEY || "pk_test_Tm4dNaKAzQeBlBb3oqcqWs5u00AJc3iwUe";
        var stripe = window.Stripe(stripeKey);
        var elements = stripe.elements({ locale: "en-IN" });
        var cardElement = elements.create("card", {
          hidePostalCode: true,
          style: {
            base: {
              color: "#000000",
              fontSize: "14px",
              fontFamily: "JetBrains Mono, ui-monospace, SFMono-Regular, monospace",
              fontSmoothing: "antialiased",
              "::placeholder": { color: "#666666" }
            },
            invalid: {
              color: "#ff003c",
              iconColor: "#ff003c"
            }
          }
        });
        var mountEl = document.getElementById("stripe-card-element");
        if (mountEl) {
          cardElement.mount(mountEl);
          cardElement.on("ready", function () {
            view.stripeMounted = true;
          });
          cardElement.on("change", function (event) {
            view.stripeComplete = !!event.complete;
            view.stripeError = event.error ? event.error.message : "";
            setError("stripe", view.stripeError);
          });
          window.stripe = stripe;
          window.cardElement = cardElement;
        } else {
          mountStripeFallback();
        }
      } catch (err) {
        mountStripeFallback();
      }
    } else {
      mountStripeFallback();
    }

    var orderParam = null;
    try { orderParam = new URLSearchParams(window.location.search).get("order"); } catch (e) { /* ignore */ }

    var last = readOrder();

    if (orderParam) {
      if (last && last.id === orderParam) {
        fillForm();
        renderDeliveryOptions();
        togglePaymentFields();
        showConfirmation(last);
        return;
      }
      showEmpty();
      MC.toast("That order is not stored in this browser.", { icon: "close" });
      return;
    }

    if (!cart().length) {
      showEmpty();
      return;
    }

    fillForm();
    renderDeliveryOptions();
    togglePaymentFields();
    renderSummary();
    showFlow();
    goStep(1);
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();
})();
