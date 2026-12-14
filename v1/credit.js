/*!
 * Sitefolk footer credit v1.0.0
 * https://kit.sitefolk.com.au/v1/credit.js
 * Reads the background behind each .sitefolk-credit logo. On coral, pink or red
 * footers it adds the class "sf-ink" (ink logo, see brand/credit.css); on every
 * other footer the logo stays coral. A logo with the "match" class is left alone.
 */
(function () {
  "use strict";
  function rgba(str) {
    var m = String(str).match(/rgba?\(\s*([\d.]+)[ ,]+([\d.]+)[ ,]+([\d.]+)(?:\s*[,\/]\s*([\d.]+%?))?/);
    if (!m) return null;
    var a = m[4] === undefined ? 1 : (m[4].slice(-1) === "%" ? parseFloat(m[4]) / 100 : parseFloat(m[4]));
    return { r: +m[1], g: +m[2], b: +m[3], a: a };
  }
  function behind(el) {
    for (var n = el.parentElement; n; n = n.parentElement) {
      var c = rgba(getComputedStyle(n).backgroundColor);
      if (c && c.a >= 0.5) return c;
    }
    return { r: 255, g: 255, b: 255, a: 1 };
  }
  // Coral, pink or red: a warm red hue with real colour in it
  function reddish(c) {
    var r = c.r / 255, g = c.g / 255, b = c.b / 255;
    var max = Math.max(r, g, b), min = Math.min(r, g, b), l = (max + min) / 2, d = max - min;
    if (d === 0) return false;
    var s = d / (1 - Math.abs(2 * l - 1));
    var h = max === r ? ((g - b) / d + 6) % 6 : max === g ? (b - r) / d + 2 : (r - g) / d + 4;
    h *= 60;
    return (h <= 25 || h >= 330) && s >= 0.4 && l >= 0.25 && l <= 0.95;
  }
  function run() {
    var list = document.querySelectorAll(".sitefolk-credit:not(.match)");
    for (var i = 0; i < list.length; i++) list[i].classList.toggle("sf-ink", reddish(behind(list[i])));
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", run); else run();
  window.addEventListener("load", run);
  window.SitefolkCredit = { version: "1.0.0", refresh: run };
})();
