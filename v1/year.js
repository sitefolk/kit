/*!
 * Sitefolk Year v1.0.0 (sitefolk.com.au)
 * Keeps the copyright year in a site's footer current, with no edits to the site's text.
 * - Any element with data-sf-year gets the current year.
 * - In the footer, "(c) 2024", "Copyright 2024" or "(c) 2019-2024" become this year
 *   (a range keeps its start year: 2019-2026).
 * Install: <script src="https://kit.sitefolk.com.au/v1/year.js" defer></script>
 */
(function () {
  "use strict";
  var Y = String(new Date().getFullYear());
  var RE = /((?:©|&copy;|\(c\)|copyright)\s*)(\d{4})(\s*[-–—]\s*\d{4})?/gi;
  function fix(t) {
    return t.replace(RE, function (m, pre, a, range) {
      if (range) return a === Y ? pre + Y : pre + a + range.replace(/\d{4}/, Y);
      return pre + (Number(a) < Number(Y) ? Y : a);
    });
  }
  function go() {
    var tags = document.querySelectorAll("[data-sf-year]");
    for (var i = 0; i < tags.length; i++) tags[i].textContent = Y;
    var roots = document.querySelectorAll("footer, #footer-sections, .Footer");
    for (var r = 0; r < roots.length; r++) {
      var w = document.createTreeWalker(roots[r], NodeFilter.SHOW_TEXT, null), n;
      while ((n = w.nextNode())) {
        if (!/\d{4}/.test(n.nodeValue)) continue;
        var v = fix(n.nodeValue);
        if (v !== n.nodeValue) n.nodeValue = v;
      }
    }
  }
  if (document.readyState !== "loading") go(); else document.addEventListener("DOMContentLoaded", go);
})();
