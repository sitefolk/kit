/*!
 * Sitefolk Enquiry tracker v1.0.0
 * https://kit.sitefolk.com.au/v1/track.js
 *
 * Counts how people get in touch through a Sitefolk website: forms sent, chat messages sent, and taps on
 * phone and email links. Counts only: no names, messages, numbers, IDs or cookies.
 *
 * Every enquiry is counted. Where the visitor came from (Google, Instagram and so on) is only worked out, and only
 * kept, once they allow Analytics in Sitefolk Consent. It is held in this tab (sessionStorage "sf_source") and goes
 * when the tab closes. Without that permission the source is sent as "private" and nothing is read or stored.
 *
 * Install in the footer, after consent.js in the header:
 *   <script src="https://kit.sitefolk.com.au/v1/track.js" data-site="SITE-ID" defer></script>
 *
 * Tag links that can't be told apart otherwise: ?utm_source=google-listing, ?utm_source=instagram, ?utm_source=facebook
 * Leave our own browser out of the counts: open the site once with ?sf-test=on (and ?sf-test=off to undo)
 * Other Sitefolk tools report an enquiry with:
 *   document.dispatchEvent(new CustomEvent("sitefolk:enquiry", { detail: { kind: "chat" } }))   // or "form"
 */
(function () {
  "use strict";
  if (window.SitefolkTrack) return;

  // The Chatbox data web app: already takes anonymous counts by site and month.
  var LOG = "https://script.google.com/macros/s/AKfycbyxW7tOMJRxl7oLDORhTEMRfgGJ5Kj1tp7G5lpyOgJvQoqXw4XRlBFnFK0k4_bh476FWA/exec";
  var KINDS = ["form", "chat", "call", "mail"];
  var KEY = "sf_source", TEST = "sf_not_counted";
  var FORM_BLOCK = '.sqs-block-form,[data-sqsp-block="form"],[data-definition-name="website.components.form"]';
  var SENT_MARK = '.form-submission-text,[class*="react-form-contents--submitted"]';

  var me = document.currentScript;
  var preview = window.SitefolkTrackConfig && typeof window.SitefolkTrackConfig.onCount === "function" ? window.SitefolkTrackConfig : null;
  var SITE = String((me && me.getAttribute("data-site")) || "").toLowerCase().replace(/[^a-z0-9.-]/g, "");
  if (!SITE) return;

  /* ---------- who is left out ---------- */
  var query = new URLSearchParams(location.search);
  function ours() {
    try {
      var t = query.get("sf-test");
      if (t === "on") localStorage.setItem(TEST, "1");
      if (t === "off") localStorage.removeItem(TEST);
      return localStorage.getItem(TEST) === "1";
    } catch (e) { return false; }
  }
  var framed = true;
  try { framed = window.top !== window.self; } catch (e) {}
  // Our own browsers, the Squarespace editor (a frame) and automated visits are not counted.
  var quiet = ours() || (!preview && (framed || navigator.webdriver === true));

  /* ---------- where they came from (only with Analytics allowed) ---------- */
  function allowed() {
    try { return !!(window.SitefolkConsent && window.SitefolkConsent.has("analytics")); } catch (e) { return false; }
  }
  function bare(h) { return String(h || "").toLowerCase().replace(/^www\./, ""); }
  function on(host, domain) { return host === domain || host.slice(-(domain.length + 1)) === "." + domain; }
  function isGoogle(host) { return /^(?:[a-z0-9-]+\.)*google\.(?:com|com?\.[a-z]{2}|[a-z]{2})$/.test(host); }

  // The source of this page view, or "" when the visitor was already on the site.
  function arrival() {
    var utm = String(query.get("utm_source") || "").toLowerCase().replace(/[\s_]+/g, "-");
    if (utm) {
      if (/^(google-listing|google-business|google-business-profile|google-my-business|gbp|gmb)$/.test(utm)) return "listing";
      if (/^(ig|instagram)/.test(utm)) return "instagram";
      if (/^(fb|facebook)/.test(utm)) return "facebook";
      if (/^google/.test(utm)) return "google";
      return "other";
    }
    var ref = null;
    try { ref = document.referrer ? new URL(document.referrer) : null; } catch (e) {}
    if (ref) {
      var host = bare(ref.hostname);
      if (host === bare(location.hostname)) return "";
      if (ref.protocol === "android-app:") return /google/.test(host) ? "google" : "other";
      if (on(host, "instagram.com")) return "instagram";
      if (on(host, "facebook.com") || on(host, "fb.com") || on(host, "messenger.com")) return "facebook";
      if (isGoogle(host)) {
        if (/^(maps|business)\./.test(host)) return "listing";
        return /^(mail|docs|drive|calendar|accounts|sites)\./.test(host) ? "other" : "google";
      }
      return "other";
    }
    if (query.get("gclid")) return "google";
    if (query.get("fbclid")) return /Instagram/.test(navigator.userAgent) ? "instagram" : "facebook";
    return "direct";
  }

  function read() { try { return sessionStorage.getItem(KEY) || ""; } catch (e) { return ""; } }
  function source() {
    if (!allowed()) return "private";
    var now = arrival(), had = read();
    // A fresh arrival wins, but coming back by typing the address does not wipe a known source.
    var src = now && (now !== "direct" || !had) ? now : had;
    if (!src) return "private";           // allowed only after leaving the page they arrived on
    if (src !== had) { try { sessionStorage.setItem(KEY, src); } catch (e) {} }
    return src;
  }
  function forget() { try { sessionStorage.removeItem(KEY); } catch (e) {} }
  function settle() { if (allowed()) source(); else forget(); }
  settle();
  document.addEventListener("sitefolk:consent", settle);

  /* ---------- count ---------- */
  function count(kind) {
    if (KINDS.indexOf(kind) < 0 || quiet) return;
    var key = "enq:" + kind + ":" + source();
    if (preview) { preview.onCount(key); return; }
    var body = JSON.stringify({ site: SITE, host: location.hostname, events: [key] });
    try {
      if (navigator.sendBeacon && navigator.sendBeacon(LOG, new Blob([body], { type: "text/plain;charset=UTF-8" }))) return;
      fetch(LOG, { method: "POST", mode: "no-cors", body: body, headers: { "Content-Type": "text/plain;charset=UTF-8" }, keepalive: true });
    } catch (e) {}
  }

  /* ---------- phone and email links ---------- */
  var tapped = {};   // the same link counts once per page view, so a double tap is one
  function onTap(e) {
    if (e.type === "auxclick" && e.button !== 1) return;
    var path = e.composedPath ? e.composedPath() : [];   // sees inside the chat button too
    for (var i = 0; i < path.length; i++) {
      var el = path[i];
      if (!el || el.tagName !== "A") continue;
      var href = String(el.getAttribute("href") || "").trim();
      var kind = /^tel:\s*[^\s]/i.test(href) ? "call" : /^mailto:\s*[^\s]/i.test(href) ? "mail" : "";
      if (kind && !tapped[href]) { tapped[href] = 1; count(kind); }
      return;
    }
  }
  document.addEventListener("click", onTap, true);
  document.addEventListener("auxclick", onTap, true);

  /* ---------- Squarespace forms ----------
     Pressing Send is only an attempt. It counts once the form shows it was sent, or, for forms that go to another
     page, when the page leaves after the save went through. */
  var attempts = [];
  function saved(since) {
    var best = "";
    try {
      performance.getEntriesByType("resource").forEach(function (r) {
        if (r.startTime < since || !/\/api\/form\/SaveFormSubmission/i.test(r.name)) return;
        var st = r.responseStatus;
        if (st >= 200 && st < 300) best = "yes";
        else if (!st && best !== "yes") best = "maybe";   // the browser would not say
      });
    } catch (e) {}
    return best;
  }
  function finish(a) {
    clearInterval(a.timer);
    attempts = attempts.filter(function (x) { return x !== a; });
  }
  function sent(a) { finish(a); a.box.__sfCounted = 1; count("form"); }
  document.addEventListener("submit", function (e) {
    var form = e.target;
    if (!form || !form.closest) return;
    var box = form.closest(FORM_BLOCK) || (/react-form-contents/.test(form.className) ? form.parentNode : null);
    if (!box || box.__sfCounted || box.querySelector(SENT_MARK)) return;
    attempts.filter(function (a) { return a.box === box; }).forEach(finish);
    var a = { box: box, since: performance.now(), tries: 0 };
    a.timer = setInterval(function () {
      if (box.querySelector(SENT_MARK)) return sent(a);
      if (attempts.length === 1 && saved(a.since) === "yes") return sent(a);
      if (++a.tries > 400) finish(a);                     // two minutes
    }, 300);
    attempts.push(a);
  }, true);
  addEventListener("pagehide", function () {
    settle();
    if (attempts.length === 1 && saved(attempts[0].since)) sent(attempts[0]);
  });

  /* ---------- other Sitefolk tools ---------- */
  document.addEventListener("sitefolk:enquiry", function (e) {
    var kind = e.detail && e.detail.kind;
    if (kind === "chat" || kind === "form") count(kind);
  });

  window.SitefolkTrack = { version: "1.0.0", site: SITE, source: source, counting: !quiet };
})();
