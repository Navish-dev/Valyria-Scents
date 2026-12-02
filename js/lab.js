/* ============================================================
   VALYRIA SCENTS — Scent Lab
   Calculator + guided timer + Taste DNA quiz
   ============================================================ */
(function () {
  "use strict";

  var MC = window.MC;
  if (!MC) return;

  var PRODUCTS = MC.PRODUCTS;
  var FLAVOR_KEYS = ["acidity", "aroma", "sweetness", "body", "bitterness"];
  var FLAVOR_LABELS = { acidity: "Acidity", aroma: "Aroma", sweetness: "Sweetness", body: "Body", bitterness: "Bitterness" };
  var METHOD_ORDER = ["pour", "french", "aeropress", "moka", "cold"];
  var CUP_ML = { pour: 250, french: 220, aeropress: 200, moka: 60, cold: 150 };
  var SPRAY_ML = { pour: 250, french: 220, aeropress: 200, moka: 60, cold: 150 };
  var STRENGTHS = {
    light: { label: "Light", delta: 2, note: "More water, more clarity. Good for delicate, floral lots." },
    balanced: { label: "Balanced", delta: 0, note: "The starting point. Adjust one variable at a time." },
    strong: { label: "Strong", delta: -2, note: "Less water, more body. Built for milk, ice, or a long morning." }
  };
  var GRIND_FOR_METHOD = { pour: "Spray", french: "Dab", aeropress: "Mist", moka: "Dab", cold: "Dab" };
  var reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  var state = { method: "pour", cups: 2, strength: "balanced" };

  function $(sel, root) { return (root || document).querySelector(sel); }
  function $$(sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); }
  function byId(id) { return document.getElementById(id); }

  function prettyTime(sec) {
    sec = Math.round(sec);
    var h = Math.floor(sec / 3600);
    var m = Math.round((sec % 3600) / 60);
    if (h > 0) return h + " hr" + (m ? " " + m + " min" : "");
    return MC.formatDuration(sec);
  }

  function grams(n) {
    return (Math.round(n * 10) / 10).toFixed(n % 1 === 0 ? 0 : 1);
  }

  /* ------------------------------------------------------------
     Recipe maths
     ------------------------------------------------------------ */
  function calcRecipe() {
    var m = MC.BREW_METHODS[state.method];
    var strength = STRENGTHS[state.strength];
    var ratio = MC.clamp(m.ratio + strength.delta, 6, 20);
    var water = CUP_ML[state.method] * state.cups;
    var coffee = Math.round(water / ratio * 2) / 2;
    return {
      method: m,
      strength: strength,
      ratio: ratio,
      water: water,
      coffee: coffee,
      temp: m.temp,
      time: m.time,
      fill: MC.clamp(water / 1000 * 100, 16, 94)
    };
  }

  function renderMethodGrid() {
    var host = byId("method-grid");
    if (!host) return;
    host.innerHTML = METHOD_ORDER.map(function (id) {
      var m = MC.BREW_METHODS[id];
      var on = id === state.method;
      return '<button type="button" class="method-btn' + (on ? " is-active" : "") + '" data-method="' + id + '" aria-pressed="' + on + '">' +
        MC.icon(m.icon) + "<span>" + MC.esc(m.short) + "</span></button>";
    }).join("");
  }

  function renderRecipe() {
    var host = byId("recipe-card");
    if (!host) return;
    var r = calcRecipe();
    var m = r.method;

    var label = byId("calc-method-name");
    if (label) label.textContent = m.name;
    var cupsLabel = byId("calc-cups-label");
    if (cupsLabel) cupsLabel.textContent = state.cups + (state.cups === 1 ? " spray" : " sprays");
    var strengthLabel = byId("calc-strength-label");
    if (strengthLabel) strengthLabel.textContent = r.strength.label;

    var hintText = byId("calc-hint-text");
    if (hintText) hintText.textContent = r.strength.note;
    var hintIcon = byId("calc-hint-icon");
    if (hintIcon) hintIcon.innerHTML = MC.icon("spark");

    $$("[data-timer-ratio]").forEach(function (el) { el.textContent = "1:" + r.ratio; });

    host.innerHTML =
      '<div class="recipe-head">' +
        "<div><p class=\"micro\">Your profile</p><h2>" + MC.esc(m.name) + ",<br><em>" + r.strength.label.toLowerCase() + ".</em></h2></div>" +
        '<span class="recipe-badge">' + state.cups + (state.cups === 1 ? " spray" : " sprays") + "</span>" +
      "</div>" +
      '<div class="recipe-visual">' +
        '<div class="carafe" aria-hidden="true">' +
          '<div class="carafe-handle"></div>' +
          '<div class="carafe-water" style="--fill:' + r.fill + '%"></div>' +
          '<div class="carafe-grounds"></div>' +
          '<div class="carafe-ticks"><i></i><i></i><i></i><i></i><i></i></div>' +
        "</div>" +
        '<div class="recipe-side">' +
          '<span class="pill">Ratio <b>1:' + r.ratio + "</b></span>" +
          '<span class="pill">Application <b>' + MC.esc(m.grind) + "</b></span>" +
          '<span class="pill">Temp <b>' + m.temp + "°C</b></span>" +
        "</div>" +
      "</div>" +
      '<div class="recipe-stats">' +
        '<div class="recipe-stat"><b>' + grams(r.coffee) + ' ml</b><span>oil</span></div>' +
        '<div class="recipe-stat"><b>' + r.water + ' ml</b><span>alcohol</span></div>' +
        '<div class="recipe-stat"><b>' + m.temp + '°C</b><span>maceration</span></div>' +
        '<div class="recipe-stat"><b>' + prettyTime(m.time) + '</b><span>total time</span></div>' +
      "</div>" +
      '<div class="recipe-actions">' +
        '<button class="btn btn--accent" type="button" data-start-timer>' + MC.icon("timer") + " Start dry-down</button>" +
        '<button class="btn btn--ghost" type="button" data-copy-recipe>' + MC.icon("copy") + " Copy formula</button>" +
        '<button class="icon-btn" type="button" data-add-coffee aria-label="Add a scent that suits this family" title="Add a scent that suits this family">' + MC.icon("plus") + "</button>" +
      "</div>";
  }

  function setMethod(id) {
    if (!MC.BREW_METHODS[id]) return;
    state.method = id;
    renderMethodGrid();
    renderRecipe();
    setupTimer();
  }

  function setCups(value) {
    state.cups = MC.clamp(value, 1, 8);
    renderRecipe();
  }

  function setStrength(id) {
    if (!STRENGTHS[id]) return;
    state.strength = id;
    $$("[data-strength]").forEach(function (b) {
      b.classList.toggle("is-active", b.getAttribute("data-strength") === id);
    });
    renderRecipe();
  }

  function copyRecipe() {
    var r = calcRecipe();
    var m = r.method;
    var lines = [
      "Valyria Scents — " + m.name + " formula",
      r.coffee + " ml oil · " + r.water + " ml alcohol · 1:" + r.ratio,
      m.temp + "°C · " + m.grind + " · " + prettyTime(m.time),
      ""
    ].concat(m.steps.map(function (s, i) { return (i + 1) + ". " + s.label + " (" + prettyTime(s.sec) + ") — " + s.note; }));
    MC.copyText(lines.join("\n")).then(function (ok) {
      MC.toast(ok ? "Formula copied. Go wear something good." : "Could not copy. Your browser said no.", { icon: ok ? "copy" : "close" });
    });
  }

  function addMatchingCoffee() {
    var r = calcRecipe();
    var mode = document.documentElement.getAttribute("data-weather") || "sunny";
    var candidates = PRODUCTS.filter(function (p) { return p.methods.indexOf(r.method.name) !== -1; });
    var pick = candidates.find(function (p) { return p.weather.indexOf(mode) !== -1; }) || candidates[0] || PRODUCTS[0];
    MC.addToCart(pick.id, { grind: GRIND_FOR_METHOD[state.method] || "Spray", sub: false, qty: 1 });
  }

  /* ------------------------------------------------------------
     Guided timer
     ------------------------------------------------------------ */
  var timer = { total: 0, elapsed: 0, running: false, interval: null, last: 0, speed: 1, stepIndex: -1, steps: [] };
  var CIRCUMFERENCE = 879.6;

  function stopTimer() {
    if (timer.interval) clearInterval(timer.interval);
    timer.interval = null;
    timer.running = false;
  }

  function setupTimer() {
    stopTimer();
    var m = MC.BREW_METHODS[state.method];
    timer.steps = m.steps.map(function (s) { return { label: s.label, sec: s.sec, note: s.note }; });
    timer.total = timer.steps.reduce(function (n, s) { return n + s.sec; }, 0);
    timer.elapsed = 0;
    timer.stepIndex = -1;
    timer.speed = 1;

    $$("[data-timer-method]").forEach(function (el) { el.textContent = m.name; });

    var speedBtn = byId("timer-speed");
    if (speedBtn) {
      speedBtn.hidden = timer.total <= 900;
      speedBtn.textContent = "Demo ×60";
    }

    renderTimerSteps();
    updateTimerUI();
  }

  function renderTimerSteps() {
    var host = byId("timer-steps");
    if (!host) return;
    host.innerHTML = timer.steps.map(function (s, i) {
      return '<div class="timer-step" data-timer-step="' + i + '">' +
        '<span class="timer-step-dot"></span>' +
        '<div class="timer-step-body"><div class="timer-step-top"><b>' + MC.esc(s.label) + "</b><span>" + prettyTime(s.sec) + "</span></div>" +
        "<p>" + MC.esc(s.note) + "</p></div>" +
      "</div>";
    }).join("");
  }

  function currentStepIndex() {
    if (!timer.steps.length) return -1;
    var acc = 0;
    for (var i = 0; i < timer.steps.length; i++) {
      acc += timer.steps[i].sec;
      if (timer.elapsed < acc) return i;
    }
    return timer.steps.length - 1;
  }

  function updateTimerUI() {
    var remaining = Math.max(0, timer.total - timer.elapsed);
    var timeEl = byId("timer-time");
    if (timeEl) timeEl.textContent = MC.formatDuration(Math.ceil(remaining));

    var progress = timer.total ? MC.clamp(timer.elapsed / timer.total, 0, 1) : 0;
    var ring = byId("timer-progress");
    if (ring) ring.style.strokeDashoffset = String(CIRCUMFERENCE * (1 - progress));

    var stateLabel = byId("timer-state-label");
    var done = timer.elapsed >= timer.total;
    if (stateLabel) stateLabel.textContent = done ? "Done" : timer.running ? "Drying down" : timer.elapsed > 0 ? "Paused" : "Ready";

    var stepLabel = byId("timer-step-label");
    var idx = currentStepIndex();
    if (stepLabel) {
      if (done) stepLabel.textContent = "Pour, cool, taste";
      else if (timer.elapsed === 0) stepLabel.textContent = "Press start";
      else stepLabel.textContent = timer.steps[idx] ? timer.steps[idx].label : "Brewing";
    }

    var toggleLabel = $("[data-timer-toggle-label]");
    var toggleIcon = $("[data-timer-toggle-icon]");
    if (toggleLabel) toggleLabel.textContent = timer.running ? "Pause" : timer.elapsed > 0 && !done ? "Resume" : "Start";
    if (toggleIcon) toggleIcon.innerHTML = MC.icon(timer.running ? "pause" : "play");

    $$("[data-timer-step]").forEach(function (el, i) {
      var start = 0;
      for (var j = 0; j < i; j++) start += timer.steps[j].sec;
      var end = start + timer.steps[i].sec;
      el.classList.toggle("is-active", timer.elapsed >= start && timer.elapsed < end && timer.elapsed > 0);
      el.classList.toggle("is-done", timer.elapsed >= end);
    });

    var doneEl = byId("timer-done");
    if (doneEl) doneEl.classList.toggle("is-on", done);
  }

  function tick() {
    if (!timer.running) return;
    var now = performance.now();
    var delta = (now - timer.last) / 1000;
    timer.last = now;
    timer.elapsed = Math.min(timer.total, timer.elapsed + delta * timer.speed);

    var idx = currentStepIndex();
    if (idx !== timer.stepIndex) {
      if (timer.stepIndex !== -1) MC.playChime();
      timer.stepIndex = idx;
    }
    updateTimerUI();

    if (timer.elapsed >= timer.total) {
      stopTimer();
      timer.elapsed = timer.total;
      updateTimerUI();
      MC.playChime();
      MC.toast("Timer done. Spray, wait, smell.", { icon: "cup" });
    }
  }

  function startPause() {
    if (timer.running) {
      stopTimer();
      updateTimerUI();
      return;
    }
    if (timer.elapsed >= timer.total) {
      timer.elapsed = 0;
      timer.stepIndex = -1;
    }
    timer.running = true;
    timer.last = performance.now();
    timer.interval = setInterval(tick, 200);
    updateTimerUI();
  }

  function resetTimer() {
    stopTimer();
    timer.elapsed = 0;
    timer.stepIndex = -1;
    updateTimerUI();
  }

  function startFromRecipe() {
    var section = byId("timer");
    if (section) section.scrollIntoView({ behavior: reduced ? "auto" : "smooth", block: "start" });
    setTimeout(function () {
      if (!timer.running) startPause();
    }, reduced ? 0 : 420);
  }

  function toggleSpeed() {
    stopTimer();
    timer.speed = timer.speed === 1 ? 60 : 1;
    timer.elapsed = 0;
    timer.stepIndex = -1;
    var btn = byId("timer-speed");
    if (btn) btn.textContent = timer.speed === 60 ? "Real time" : "Demo ×60";
    updateTimerUI();
    MC.toast(timer.speed === 60 ? "Demo speed: one minute per second. No waiting until tomorrow." : "Back to real time.", { icon: "timer" });
  }

  /* ------------------------------------------------------------
     Taste DNA quiz
     ------------------------------------------------------------ */
  var QUESTIONS = [
    {
      q: "It is 4 p.m. and the rain just started. What are you reaching for?",
      sub: "First instinct. No overthinking.",
      options: [
        { label: "Something dark and grounding", note: "Oud, smoke, a big body.", scores: { acidity: 1, aroma: 4, sweetness: 2, body: 5, bitterness: 4 } },
        { label: "Something bright to cut the grey", note: "Citrus, stone fruit, a clean finish.", scores: { acidity: 5, aroma: 4, sweetness: 3, body: 2, bitterness: 1 } },
        { label: "Something sweet and comforting", note: "Caramel, honey, a soft landing.", scores: { acidity: 2, aroma: 3, sweetness: 5, body: 3, bitterness: 1 } },
        { label: "Whatever is closest. It is raining.", note: "No strong feelings. Just scent.", scores: { acidity: 3, aroma: 3, sweetness: 3, body: 3, bitterness: 3 } }
      ]
    },
    {
      q: "Your ideal morning has…",
      sub: "Paint the scene. We are listening.",
      options: [
        { label: "Sunlight, a window seat, no notifications", note: "Bright and unhurried.", scores: { acidity: 4, aroma: 4, sweetness: 3, body: 2, bitterness: 1 } },
        { label: "A dark room, a notebook, a second spray", note: "Deep focus. Low light.", scores: { acidity: 1, aroma: 4, sweetness: 2, body: 5, bitterness: 4 } },
        { label: "A slow start and a warm scarf", note: "Nowhere to be.", scores: { acidity: 2, aroma: 3, sweetness: 5, body: 4, bitterness: 2 } },
        { label: "A jolt, a train, a spritz", note: "Efficiency is a fragrance.", scores: { acidity: 3, aroma: 3, sweetness: 3, body: 4, bitterness: 3 } }
      ]
    },
    {
      q: "Pick a scent note.",
      sub: "The one that makes you lean in.",
      options: [
        { label: "Jasmine and bergamot", note: "Perfume, tea, a long finish.", scores: { acidity: 4, aroma: 5, sweetness: 3, body: 2, bitterness: 1 } },
        { label: "Oud and black cherry", note: "Dark, plush, a little smoke.", scores: { acidity: 2, aroma: 4, sweetness: 3, body: 4, bitterness: 3 } },
        { label: "Caramel and almond", note: "Warm, nutty, comforting.", scores: { acidity: 2, aroma: 3, sweetness: 5, body: 3, bitterness: 2 } },
        { label: "Apricot and pineapple", note: "Juicy, bright, almost tropical.", scores: { acidity: 5, aroma: 4, sweetness: 4, body: 3, bitterness: 1 } }
      ]
    },
    {
      q: "How do you actually wear it?",
      sub: "Be honest. This is a safe space.",
      options: [
        { label: "On bare skin", note: "Let the scent speak.", scores: { acidity: 4, aroma: 4, sweetness: 2, body: 3, bitterness: 3 } },
        { label: "Over a scarf or collar", note: "Softer, rounder, cosier.", scores: { acidity: 2, aroma: 3, sweetness: 4, body: 4, bitterness: 2 } },
        { label: "A light mist, maybe layered", note: "Bright and fizzy.", scores: { acidity: 5, aroma: 4, sweetness: 4, body: 3, bitterness: 1 } },
        { label: "Alcohol-free, after dinner", note: "All the ritual, none of the sting.", scores: { acidity: 2, aroma: 3, sweetness: 4, body: 3, bitterness: 2 } }
      ]
    },
    {
      q: "Choose a mood to wear in.",
      sub: "The whole store changes with this one.",
      options: [
        { label: "Sun on the balcony", note: "Warm light, open windows.", scores: { acidity: 4, aroma: 3, sweetness: 4, body: 3, bitterness: 1 } },
        { label: "Rain on a tin roof", note: "Grey skies, wet verandas.", scores: { acidity: 2, aroma: 4, sweetness: 2, body: 5, bitterness: 4 } },
        { label: "Midnight, lights low", note: "A record, a book, a big bottle.", scores: { acidity: 2, aroma: 5, sweetness: 3, body: 4, bitterness: 3 } },
        { label: "A slow, foggy morning", note: "No plans, no shoes.", scores: { acidity: 2, aroma: 3, sweetness: 4, body: 4, bitterness: 2 } }
      ]
    }
  ];

  var ARCHETYPES = [
    {
      id: "bright",
      name: "Bright Romantic",
      first: "Bright",
      rest: "Romantic",
      desc: "You wear scent the way some people open windows. You want lift, perfume, and a finish that changes as the dries down. Light, citrusy bottles and a clean spray are your natural habitat.",
      tags: ["Fruity", "Floral", "High sillage", "Mist"],
      search: "fruity floral bright",
      target: { acidity: 4.6, aroma: 4.2, sweetness: 3.2, body: 2.2, bitterness: 1.4 }
    },
    {
      id: "midnight",
      name: "Midnight Alchemist",
      first: "Midnight",
      rest: "Alchemist",
      desc: "You like the lights low and the bottle heavy. Oud, dark fruit, a little smoke — scent as a mood rather than a morning utility. Give it body. Give it an oriental.",
      tags: ["Oriental", "Big body", "Low light", "Dab"],
      search: "strong oriental late night",
      target: { acidity: 1.8, aroma: 4.4, sweetness: 2.2, body: 4.8, bitterness: 4 }
    },
    {
      id: "slow",
      name: "Slow Ritualist",
      first: "Slow",
      rest: "Ritualist",
      desc: "You are here for the ritual, not the rush. Mimosa, almond, warm sweetness, and a bottle you can hold with both hands. The kind of scent that makes a slow morning feel intentional.",
      tags: ["Sweet", "Powdery", "Comfort", "Spray"],
      search: "sweet mimosa almond slow morning",
      target: { acidity: 2.2, aroma: 3.2, sweetness: 4.6, body: 3.8, bitterness: 2 }
    },
    {
      id: "cloud",
      name: "Cloud Chaser",
      first: "Cloud",
      rest: "Chaser",
      desc: "You chase aroma. Bergamot, jasmine, apricot, tea rose — delicate things that reward a gentle spritz and a quiet room. Your nose likes altitude and light.",
      tags: ["Floral", "Tea-like", "Delicate", "Mist"],
      search: "floral apricot mist",
      target: { acidity: 4.2, aroma: 4.8, sweetness: 3.2, body: 2, bitterness: 1.2 }
    },
    {
      id: "optimist",
      name: "Weather Optimist",
      first: "Weather",
      rest: "Optimist",
      desc: "You are flexible, balanced, and hard to pin down. You like a scent that works in any weather, with any method, and does not demand a spreadsheet. A good house scent is your superpower.",
      tags: ["Balanced", "Adaptable", "Easy going", "Any method"],
      search: "balanced smooth medium",
      target: { acidity: 3, aroma: 3, sweetness: 3, body: 3, bitterness: 3 }
    }
  ];

  var quizState = { index: 0, answers: [] };

  function averageProfile(answers) {
    var totals = { acidity: 0, aroma: 0, sweetness: 0, body: 0, bitterness: 0 };
    var count = Math.max(1, answers.length);
    answers.forEach(function (optIndex, qIndex) {
      var q = QUESTIONS[qIndex];
      if (!q || optIndex == null) return;
      var scores = q.options[optIndex].scores;
      FLAVOR_KEYS.forEach(function (k) { totals[k] += scores[k] == null ? 3 : scores[k]; });
    });
    FLAVOR_KEYS.forEach(function (k) { totals[k] = Math.round(totals[k] / count * 10) / 10; });
    return totals;
  }

  function pickArchetype(profile) {
    return ARCHETYPES.map(function (a) {
      var dist = FLAVOR_KEYS.reduce(function (n, k) { return n + Math.abs(profile[k] - a.target[k]); }, 0);
      return { a: a, dist: dist };
    }).sort(function (x, y) { return x.dist - y.dist; })[0].a;
  }

  function matchProducts(profile) {
    return PRODUCTS.map(function (p) {
      var dist = FLAVOR_KEYS.reduce(function (n, k) { return n + Math.abs(p.flavor[k] - profile[k]); }, 0);
      var pct = MC.clamp(Math.round(100 - (dist / 20) * 100), 40, 99);
      return { p: p, dist: dist, pct: pct };
    }).sort(function (a, b) { return a.dist - b.dist; }).slice(0, 3);
  }

  function quizProgress() {
    return Math.round((quizState.index) / QUESTIONS.length * 100);
  }

  function renderQuestion() {
    var stage = byId("quiz-stage");
    if (!stage) return;
    var q = QUESTIONS[quizState.index];
    var chosen = quizState.answers[quizState.index];
    var last = quizState.index === QUESTIONS.length - 1;

    stage.innerHTML =
      '<div class="quiz-progress"><div class="bar"><i style="width:' + quizProgress() + '%"></i></div><span>Question ' + (quizState.index + 1) + " of " + QUESTIONS.length + "</span></div>" +
      '<h2 class="quiz-q">' + MC.esc(q.q) + "</h2>" +
      '<p class="quiz-q-sub">' + MC.esc(q.sub) + "</p>" +
      '<div class="quiz-options">' + q.options.map(function (opt, i) {
        return '<button class="quiz-option' + (chosen === i ? " is-picked" : "") + '" type="button" data-quiz-option="' + i + '">' +
          '<span class="quiz-option-key">' + (i + 1) + "</span>" +
          '<span class="quiz-option-body"><b>' + MC.esc(opt.label) + "</b><span>" + MC.esc(opt.note) + "</span></span>" +
        "</button>";
      }).join("") + "</div>" +
      '<div class="quiz-nav">' +
        '<button class="quiz-back" type="button" data-quiz-back' + (quizState.index === 0 ? " hidden" : "") + ">Back</button>" +
        '<button class="btn btn--ink" type="button" data-quiz-next' + (chosen == null ? " disabled" : "") + ">" + (last ? "See my result" : "Next question") + " " + MC.icon("arrow") + "</button>" +
      "</div>";
  }

  function startQuiz() {
    quizState = { index: 0, answers: [] };
    var intro = byId("quiz-intro");
    var stage = byId("quiz-stage");
    var result = byId("quiz-result");
    if (intro) intro.hidden = true;
    if (result) { result.classList.remove("is-on"); result.innerHTML = ""; }
    if (stage) { stage.classList.add("is-on"); renderQuestion(); }
    var shell = byId("quiz");
    if (shell) shell.scrollIntoView({ behavior: reduced ? "auto" : "smooth", block: "start" });
  }

  function nextQuestion() {
    if (quizState.answers[quizState.index] == null) return;
    if (quizState.index === QUESTIONS.length - 1) {
      finishQuiz();
      return;
    }
    quizState.index += 1;
    renderQuestion();
  }

  function backQuestion() {
    if (quizState.index === 0) {
      var intro = byId("quiz-intro");
      var stage = byId("quiz-stage");
      if (stage) stage.classList.remove("is-on");
      if (intro) intro.hidden = false;
      return;
    }
    quizState.index -= 1;
    renderQuestion();
  }

  function finishQuiz() {
    var profile = averageProfile(quizState.answers);
    var archetype = pickArchetype(profile);
    var matches = matchProducts(profile);
    var data = {
      archetype: archetype,
      profile: profile,
      top: matches.map(function (x) { return x.p.id; }),
      answers: quizState.answers.slice(),
      at: Date.now()
    };
    MC.saveQuiz(data);
    showResult(data);
    MC.playChime();
  }

  function resultHTML(data) {
    var archetype = data.archetype || pickArchetype(data.profile);
    var profile = data.profile;
    var all = matchProducts(profile);
    var top = data.top && data.top.length ? data.top : all.map(function (x) { return x.p.id; });
    var matches = top.map(function (id) {
      var found = all.find(function (x) { return x.p.id === id; });
      if (found) return found;
      var p = MC.productById(id);
      return p ? { p: p, pct: 80 } : null;
    }).filter(Boolean);
    var avg = Math.round(matches.reduce(function (n, x) { return n + x.pct; }, 0) / Math.max(1, matches.length));

    var matchCards = matches.map(function (x) {
      return '<div class="match-card">' +
        '<a href="product.html?id=' + x.p.id + '" aria-label="View ' + MC.esc(x.p.name) + '">' + MC.bagHTML(x.p, { mini: true }) + "</a>" +
        '<div class="match-info"><b>' + MC.esc(x.p.name) + "</b><span>" + x.pct + '% match</span><em>' + x.p.notes.map(MC.esc).join(" · ") + "</em></div>" +
        '<button class="match-add" type="button" data-quick-add="' + x.p.id + '" aria-label="Add ' + MC.esc(x.p.name) + ' to bag">' + MC.icon("plus") + "</button>" +
      "</div>";
    }).join("");

    return '<div class="quiz-result-top">' +
        '<div class="archetype">' +
          '<p class="micro">Your Scent DNA · ' + MC.esc(archetype.id) + "</p>" +
          "<h2>" + MC.esc(archetype.first) + "<br><em>" + MC.esc(archetype.rest) + ".</em></h2>" +
          "<p>" + MC.esc(archetype.desc) + "</p>" +
          '<div class="archetype-tags">' + archetype.tags.map(function (t) { return '<span class="chip">' + MC.esc(t) + "</span>"; }).join("") + "</div>" +
        "</div>" +
        '<div class="quiz-result-radar">' + MC.radarSVG(profile, { label: "Your Taste DNA flavour fingerprint" }) +
          '<span class="micro">Acidity · aroma · sweetness · body · bitterness</span></div>' +
      "</div>" +
      '<div class="quiz-matches">' +
        '<div class="quiz-matches-head"><h3>Three bottles that fit.</h3><span class="micro">' + avg + "% average match</span></div>" +
        '<div class="match-grid">' + matchCards + "</div>" +
      "</div>" +
      '<div class="quiz-result-actions">' +
        '<a class="btn btn--accent" href="shop.html?q=' + encodeURIComponent(archetype.search) + '">Shop your matches ' + MC.icon("arrow") + "</a>" +
        '<button class="btn btn--ghost" type="button" data-quiz-retake>Retake the quiz</button>' +
        '<button class="link-btn" type="button" data-quiz-copy>Copy result</button>' +
      "</div>";
  }

  function showResult(data) {
    var intro = byId("quiz-intro");
    var stage = byId("quiz-stage");
    var result = byId("quiz-result");
    if (intro) intro.hidden = true;
    if (stage) stage.classList.remove("is-on");
    if (!result) return;
    result.innerHTML = resultHTML(data);
    result.classList.add("is-on");
    var shell = byId("quiz");
    if (shell) shell.scrollIntoView({ behavior: reduced ? "auto" : "smooth", block: "start" });
  }

  function copyResult() {
    var saved = MC.getQuiz();
    if (!saved || !saved.archetype) return;
    var names = (saved.top || []).map(function (id) {
      var p = MC.productById(id);
      return p ? p.name : id;
    }).join(", ");
    var text = "My Scent DNA: " + saved.archetype.name + "\n" +
      "Profile — " + FLAVOR_KEYS.map(function (k) { return FLAVOR_LABELS[k] + " " + saved.profile[k] + "/5"; }).join(" · ") + "\n" +
      "Matches: " + names + "\n" +
      "Find yours at Valyria Scents — lab.html#quiz";
    MC.copyText(text).then(function (ok) {
      MC.toast(ok ? "Taste DNA copied. Compare with a friend." : "Could not copy.", { icon: ok ? "copy" : "close" });
    });
  }

  function renderQuizIntro() {
    var resume = byId("quiz-resume");
    if (!resume) return;
    var saved = MC.getQuiz();
    if (saved && saved.archetype && saved.profile) {
      resume.innerHTML = '<button class="link-btn" type="button" data-quiz-resume>See my last result: <b>' + MC.esc(saved.archetype.name) + "</b> " + MC.icon("arrow") + "</button>";
    } else {
      resume.innerHTML = "";
    }
  }

  /* ------------------------------------------------------------
     Bind
     ------------------------------------------------------------ */
  function bindRecipe() {
    var grid = byId("method-grid");
    if (grid) {
      grid.addEventListener("click", function (e) {
        var btn = e.target.closest("[data-method]");
        if (btn) setMethod(btn.getAttribute("data-method"));
      });
    }

    var strength = byId("strength-row");
    if (strength) {
      strength.addEventListener("click", function (e) {
        var btn = e.target.closest("[data-strength]");
        if (btn) setStrength(btn.getAttribute("data-strength"));
      });
    }

    var panel = $(".calc-panel");
    if (panel) {
      panel.addEventListener("click", function (e) {
        var step = e.target.closest("[data-cups]");
        if (step) setCups(state.cups + Number(step.getAttribute("data-cups")));
      });
    }

    var recipe = byId("recipe-card");
    if (recipe) {
      recipe.addEventListener("click", function (e) {
        if (e.target.closest("[data-start-timer]")) { startFromRecipe(); return; }
        if (e.target.closest("[data-copy-recipe]")) { copyRecipe(); return; }
        if (e.target.closest("[data-add-coffee]")) { addMatchingCoffee(); return; }
      });
    }
  }

  function bindTimer() {
    var toggle = byId("timer-toggle");
    if (toggle) toggle.addEventListener("click", startPause);
    var reset = byId("timer-reset");
    if (reset) {
      reset.innerHTML = MC.icon("reset");
      reset.addEventListener("click", function () { resetTimer(); MC.toast("Timer reset.", { icon: "reset" }); });
    }
    var speed = byId("timer-speed");
    if (speed) speed.addEventListener("click", toggleSpeed);
    var done = byId("timer-done");
    if (done) done.innerHTML = MC.icon("check") + " Your scent is ready. Spray, wait, smell.";
  }

  function bindQuiz() {
    var shell = byId("quiz");
    if (!shell) return;

    shell.addEventListener("click", function (e) {
      if (e.target.closest("[data-quiz-start]")) { startQuiz(); return; }
      if (e.target.closest("[data-quiz-resume]")) {
        var saved = MC.getQuiz();
        if (saved) showResult(saved);
        return;
      }
      if (e.target.closest("[data-quiz-retake]")) { startQuiz(); return; }
      if (e.target.closest("[data-quiz-copy]")) { copyResult(); return; }
      if (e.target.closest("[data-quiz-back]")) { backQuestion(); return; }
      if (e.target.closest("[data-quiz-next]")) { nextQuestion(); return; }

      var opt = e.target.closest("[data-quiz-option]");
      if (opt) {
        quizState.answers[quizState.index] = Number(opt.getAttribute("data-quiz-option"));
        renderQuestion();
      }
    });

    document.addEventListener("keydown", function (e) {
      var stage = byId("quiz-stage");
      if (!stage || !stage.classList.contains("is-on")) return;
      var tag = (document.activeElement && document.activeElement.tagName) || "";
      if (/^(INPUT|TEXTAREA|SELECT|BUTTON)$/.test(tag)) return;
      if (/^[1-4]$/.test(e.key)) {
        var i = Number(e.key) - 1;
        if (QUESTIONS[quizState.index].options[i]) {
          quizState.answers[quizState.index] = i;
          renderQuestion();
        }
      } else if (e.key === "Enter") {
        e.preventDefault();
        nextQuestion();
      } else if (e.key === "Backspace") {
        e.preventDefault();
        backQuestion();
      }
    });
  }

  function bindNav() {
    var links = $$("[data-lab-link]");
    var ids = ["calculator", "timer", "quiz", "notes"];
    if (!links.length) return;
    var ticking = false;

    function sync() {
      ticking = false;
      var current = ids[0];
      ids.forEach(function (id) {
        var sec = byId(id);
        if (sec && sec.getBoundingClientRect().top <= 160) current = id;
      });
      links.forEach(function (a) {
        a.classList.toggle("is-active", a.getAttribute("data-lab-link") === current);
      });
    }

    window.addEventListener("scroll", function () {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(sync);
    }, { passive: true });
    sync();
  }

  /* ------------------------------------------------------------
     Init
     ------------------------------------------------------------ */
  function init() {
    var params = new URLSearchParams(window.location.search);
    var wanted = params.get("method");
    if (wanted && MC.BREW_METHODS[wanted]) state.method = wanted;

    $$("[data-meta-icon]").forEach(function (el) { el.innerHTML = MC.icon(el.getAttribute("data-meta-icon")); });
    $$("[data-note-icon]").forEach(function (el) { el.innerHTML = MC.icon(el.getAttribute("data-note-icon")); });

    renderMethodGrid();
    renderRecipe();
    setupTimer();
    renderQuizIntro();
    bindRecipe();
    bindTimer();
    bindQuiz();
    bindNav();

    $$("[data-reveal]").forEach(function (el) { MC.reveal(el); });

    if (window.location.hash === "#timer" && wanted) {
      setTimeout(function () {
        var section = byId("timer");
        if (section) section.scrollIntoView({ behavior: reduced ? "auto" : "smooth", block: "start" });
      }, 120);
    }
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();
})();
