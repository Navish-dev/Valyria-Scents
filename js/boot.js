/* ============================================================
   VALYRIA SCENTS — boot script (runs synchronously in <head>)
   Restores mood/weather and theme before first paint.
   ============================================================ */
(function () {
  "use strict";
  var root = document.documentElement;
  root.classList.add("js");

  var VALID_WEATHERS = { sunny: true, rainy: true, midnight: true, slow: true };

  try {
    var rawWeather = localStorage.getItem("mc_weather");
    if (rawWeather) {
      var parsed = JSON.parse(rawWeather);
      if (VALID_WEATHERS[parsed]) {
        root.setAttribute("data-weather", parsed);
      }
    }
  } catch (e) { /* ignore storage errors */ }

  try {
    var savedTheme = localStorage.getItem("valyria_theme");
    if (savedTheme === "dark") {
      root.setAttribute("data-theme", "dark");
    } else if (savedTheme === "null" || savedTheme === "light") {
      localStorage.removeItem("valyria_theme");
      root.removeAttribute("data-theme");
    }
  } catch (e) { /* ignore storage errors */ }
})();
