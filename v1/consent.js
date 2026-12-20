/*!
 * Sitefolk Consent v1.4.3
 * A small, reusable cookie consent manager by Sitefolk (sitefolk.com.au).
 *
 * Built to the strictest common standard so one setup works everywhere:
 *  - Prior opt-in: nothing non-essential runs until the visitor says yes (EU/UK GDPR + ePrivacy/PECR, Brazil LGPD, etc.)
 *  - "Reject all" sits beside "Accept all" on the first layer, same size and style
 *  - No pre-ticked boxes, no consent by scrolling, closing or continuing to browse
 *  - Granular categories, and a way to change or withdraw consent at any time
 *  - Honours Global Privacy Control (GPC) as an opt-out of marketing/sale/sharing, and says so on screen
 *  - Google Consent Mode v2 defaults to denied and updates on choice
 *  - Consent record with an ID, timestamp, policy version and choices (proof of consent), sent to the Sitefolk tracker
 *  - Re-asks when the policy version changes, or after the configured lifetime
 *
 * Install (FIRST thing in the <head>, before any analytics or marketing tags):
 *   <script src="https://kit.sitefolk.com.au/v1/consent.js" data-site="SITE-ID"></script>
 *
 * The site's look, wording and categories come from the Sitefolk Consent dashboard, published to
 * https://kit.sitefolk.com.au/sites/SITE-ID.json. An inline window.SitefolkConsentConfig still works as a fallback.
 *
 * Block a script until its category is allowed:
 *   <script type="text/plain" data-consent="analytics" src="https://example.com/tag.js"></script>
 * Block an embed (YouTube, maps, etc.):
 *   <iframe data-consent="functional" data-src="https://www.youtube-nocookie.com/embed/..."></iframe>
 * Reopen preferences from any link (needed on every page if the corner button is turned off):
 *   <a href="#cookie-settings">Cookie settings</a>   or   <button data-consent-open>Cookie settings</button>
 *
 * JS API: SitefolkConsent.open(), .acceptAll(), .rejectAll(), .get(), .has("analytics"), .reset()
 * Event:  document.addEventListener("sitefolk:consent", e => console.log(e.detail))
 */
(function (window, document) {
  "use strict";
  if (window.SitefolkConsent) return;

  var VERSION = "1.4.2";
  var me = document.currentScript;
  var inline = window.SitefolkConsentConfig || {};
  var PREVIEW = !!inline.preview;
  var SITE = String(inline.site || (me && me.getAttribute("data-site")) || location.hostname.replace(/^www\./, "")).toLowerCase().replace(/[^a-z0-9.-]/g, "");
  var BASE = inline.kitBase || ((me && me.src) ? me.src.replace(/\/v\d+\/[^\/]*$/, "") : "https://kit.sitefolk.com.au");
  var CACHE_KEY = "sf_consent_cfg_" + SITE;

  // ---------------------------------------------------------------------------
  // Config: defaults < inline snippet < dashboard settings
  // ---------------------------------------------------------------------------
  var DEFAULT_CATEGORIES = {
    necessary: {
      label: "Strictly necessary",
      description: "Needed for the site to work, keep it secure and remember your privacy choices. These can't be switched off.",
      required: true
    },
    functional: {
      label: "Functional",
      description: "Remember preferences and load embedded content such as videos and maps."
    },
    analytics: {
      label: "Analytics",
      description: "Help us understand how the site is used so we can improve it. Reports are aggregated."
    },
    marketing: {
      label: "Marketing",
      description: "Used by advertising partners to measure campaigns and show relevant ads. Turning this off also opts you out of the sale or sharing of personal information for advertising."
    }
  };
  var DEFAULT_THEME = {
    background: "#FFFFFF",
    text: "#2B2A33",
    muted: "#5E5866",
    accent: "#2F6FB3",
    accentText: "#FFFFFF",
    border: "#E6DED6",
    radius: "20px",
    buttonRadius: "999px"
  };
  var DEFAULT_TEXT = {
    title: "Your privacy, your choice",
    bodyShort: "We use cookies to run this site, plus optional ones if you say OK.",
    acceptAll: "Accept all",
    rejectAll: "Reject all",
    customise: "Customise",
    save: "Save my choices",
    prefsTitle: "Cookie preferences",
    prefsBody: "Choose which optional cookies you're happy for us to use. Strictly necessary cookies are always on.",
    policyLead: "Read our",
    policyLink: "privacy policy",
    policyAnd: "and",
    cookiePolicyLink: "cookie policy",
    floatingLabel: "Cookie settings",
    gpcNotice: "We've detected a Global Privacy Control signal from your browser, so marketing cookies and the sale or sharing of your personal information are switched off.",
    consentId: "Your consent ID",
    alwaysOn: "Always on",
    back: "Back",
    madeBy: "Made by"
  };

  var cfg, CATS, OPTIONAL, LOG_URL = "";

  // Policy links: allow https://, http://, a path on the same site (/privacy) or a relative page. Anything else (javascript:, data:) becomes no link.
  function safeLink(u) {
    u = String(u).trim();
    if (!u || u.indexOf("\\") > -1) return "";
    if (/^https?:\/\//i.test(u)) return u;
    if (/^\/(?!\/)/.test(u)) return u;
    if (/^[a-z][a-z0-9+.\-]*:/i.test(u) || u.indexOf("//") === 0 || u.indexOf("\\") > -1) return "";
    return u;
  }
  function pick(a, b) { return (b !== undefined && b !== null && b !== "") ? b : a; }
  function resolve(layers) {
    var c = {
      siteName: document.title || "this website",
      policyUrl: "/privacy",
      cookiePolicyUrl: "",
      version: "1",            // bump to re-ask everyone after changing the policy or categories
      lifetimeDays: 180,       // re-ask after this many days (keep under 13 months)
      cookieName: "sf_consent",
      cookieDomain: "",
      categories: DEFAULT_CATEGORIES,
      showFloatingButton: true,
      floatingPosition: "auto", // auto (same side as the banner) | bottom-left | bottom-right
      floatingOffsetX: 16,      // px from the side of the screen
      floatingOffsetY: 16,      // px from the bottom of the screen
      position: "bottom-left", // bottom-left | bottom-right | bottom (full-width bar) | center (pop-up)
      backdrop: true,          // dim the page behind the centred pop-up
      googleConsentMode: true,
      gcmWaitForUpdate: 500,
      logEndpoint: "",
      madeBy: true,
      madeByUrl: "https://sitefolk.com.au/cookie-consent",
      theme: Object.assign({}, DEFAULT_THEME),
      text: Object.assign({}, DEFAULT_TEXT)
    };
    layers.forEach(function (l) {
      if (!l) return;
      Object.keys(l).forEach(function (k) {
        if (k === "theme" || k === "text") {
          Object.keys(l[k] || {}).forEach(function (t) { c[k][t] = pick(c[k][t], l[k][t]); });
        } else if (k === "categories") {
          if (l.categories && Object.keys(l.categories).length) c.categories = l.categories;
        } else if (k === "policyUrl" || k === "cookiePolicyUrl") {
          if (typeof l[k] === "string") c[k] = safeLink(l[k]);   // empty means "no link"; only http, https and same-site addresses are kept
        } else if (k === "floatingOffsetX" || k === "floatingOffsetY") {
          var n = Number(l[k]);
          if (l[k] !== "" && l[k] !== null && isFinite(n)) c[k] = Math.max(0, Math.min(200, Math.round(n)));
        } else if (k === "showFloatingButton" || k === "googleConsentMode" || k === "madeBy" || k === "backdrop" || k === "enabled" || k === "dim") {
          if (typeof l[k] === "boolean") c[k] = l[k];
        } else {
          c[k] = pick(c[k], l[k]);
        }
      });
    });
    c.version = String(c.version);
    c.lifetimeDays = Number(c.lifetimeDays) || 180;
    return c;
  }
  function apply(remote) {
    var rc = remote && remote.config;
    cfg = resolve([inline, rc]);
    LOG_URL = cfg.logEndpoint || (remote && remote.log) || "";
    CATS = Object.keys(cfg.categories);
    OPTIONAL = CATS.filter(function (k) { return !cfg.categories[k].required; });
  }

  function readCache() {
    if (PREVIEW) return null;
    try { var s = window.localStorage.getItem(CACHE_KEY); return s ? JSON.parse(s) : null; } catch (e) { return null; }
  }
  function writeCache(remote) {
    try { window.localStorage.setItem(CACHE_KEY, JSON.stringify(remote)); } catch (e) {}
  }
  function fetchRemote(done) {
    var finished = false;
    function finish(r) { if (!finished) { finished = true; done(r); } }
    if (!window.fetch || !SITE) return finish(null);
    var t = setTimeout(function () { finish(null); }, 2500);
    var url = BASE + "/sites/" + SITE + ".json?t=" + Math.floor(Date.now() / 120000);
    fetch(url, { credentials: "omit" })
      .then(function (r) { return r.ok ? r.json() : null; })
      .then(function (j) { clearTimeout(t); finish(j && j.config ? j : null); })
      .catch(function () { clearTimeout(t); finish(null); });
  }

  var cached = readCache();
  apply(cached);

  var GPC = navigator.globalPrivacyControl === true || navigator.globalPrivacyControl === "1";
  var LOGO = "data:image/png;base64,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";

  // ---------------------------------------------------------------------------
  // Storage (first-party cookie, mirrored to localStorage)
  // ---------------------------------------------------------------------------
  function readCookie() {
    if (PREVIEW) return null;
    var m = null;
    try { m = document.cookie.match(new RegExp("(?:^|; )" + cfg.cookieName + "=([^;]*)")); } catch (e) {}
    if (!m) {
      try { var ls = window.localStorage.getItem(cfg.cookieName); if (ls) return JSON.parse(ls); } catch (e) {}
      return null;
    }
    try { return JSON.parse(decodeURIComponent(m[1])); } catch (e) { return null; }
  }
  function writeCookie(rec) {
    if (PREVIEW) return;
    var v = encodeURIComponent(JSON.stringify(rec));
    var exp = new Date(Date.now() + cfg.lifetimeDays * 864e5).toUTCString();
    var c = cfg.cookieName + "=" + v + "; expires=" + exp + "; path=/; SameSite=Lax";
    if (cfg.cookieDomain) c += "; domain=" + cfg.cookieDomain;
    if (location.protocol === "https:") c += "; Secure";
    try { document.cookie = c; } catch (e) {}
    try { window.localStorage.setItem(cfg.cookieName, JSON.stringify(rec)); } catch (e) {}
  }
  function clearCookie() {
    try { document.cookie = cfg.cookieName + "=; expires=Thu, 01 Jan 1970 00:00:00 GMT; path=/" + (cfg.cookieDomain ? "; domain=" + cfg.cookieDomain : ""); } catch (e) {}
    try { window.localStorage.removeItem(cfg.cookieName); } catch (e) {}
  }
  function uid() {
    if (window.crypto && crypto.randomUUID) return crypto.randomUUID();
    return "xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx".replace(/[xy]/g, function (c) {
      var r = Math.random() * 16 | 0; return (c === "x" ? r : (r & 3 | 8)).toString(16);
    });
  }
  function valid(rec) {
    if (!rec || rec.v !== cfg.version || !rec.choices) return false;
    if (Date.now() - new Date(rec.ts).getTime() > cfg.lifetimeDays * 864e5) return false;
    for (var i = 0; i < OPTIONAL.length; i++) if (!(OPTIONAL[i] in rec.choices)) return false; // new category added
    return true;
  }
  function browserType() {
    var ua = navigator.userAgent || "";
    var device = /iPad|Tablet/i.test(ua) ? "Tablet" : /Mobi|Android|iPhone/i.test(ua) ? "Phone" : "Desktop";
    var b = /Edg\//.test(ua) ? "Edge" : /SamsungBrowser/.test(ua) ? "Samsung Internet" : /Firefox|FxiOS/.test(ua) ? "Firefox" :
      /OPR\//.test(ua) ? "Opera" : /Chrome|CriOS/.test(ua) ? "Chrome" : /Safari/.test(ua) ? "Safari" : "Other";
    return b + " on " + device;
  }

  // Keep one consent ID per browser, even when the visitor is asked again
  // (policy version change or the ask-again date), so its history stays together.
  function keepId(rec) { return rec && typeof rec.id === "string" && /^[a-zA-Z0-9-]{16,40}$/.test(rec.id) ? rec.id : ""; }
  var stored = readCookie();
  var knownId = keepId(stored);
  var record = valid(stored) ? stored : null;

  // ---------------------------------------------------------------------------
  // Google Consent Mode v2: default denied, set before any Google tag runs
  // ---------------------------------------------------------------------------
  window.dataLayer = window.dataLayer || [];
  function gtag() { window.dataLayer.push(arguments); }
  function gcmState(choices) {
    var a = choices.analytics ? "granted" : "denied";
    var m = choices.marketing ? "granted" : "denied";
    var f = choices.functional ? "granted" : "denied";
    return {
      analytics_storage: a,
      ad_storage: m,
      ad_user_data: m,
      ad_personalization: m,
      functionality_storage: f,
      personalization_storage: f,
      security_storage: "granted"
    };
  }
  if (!PREVIEW && cfg.googleConsentMode) {
    var def = gcmState({});
    def.wait_for_update = cfg.gcmWaitForUpdate;
    gtag("consent", "default", def);
    gtag("set", "ads_data_redaction", true);
    gtag("set", "url_passthrough", false);
    if (record) gtag("consent", "update", gcmState(record.choices));
  }

  // ---------------------------------------------------------------------------
  // Unblock scripts / iframes for allowed categories
  // ---------------------------------------------------------------------------
  var BLOCKED = "script[type='text/plain'][data-consent], iframe[data-consent][data-src], img[data-consent][data-src]";
  function allowedList(choices) {
    return CATS.filter(function (k) { return cfg.categories[k].required || choices[k]; });
  }
  function activate(choices) {
    if (PREVIEW) return;
    var allowed = allowedList(choices);
    var nodes = document.querySelectorAll(BLOCKED);
    Array.prototype.forEach.call(nodes, function (el) {
      var needs = (el.getAttribute("data-consent") || "").split(/[\s,]+/).filter(Boolean);
      var ok = needs.every(function (n) { return allowed.indexOf(n) > -1; });
      if (!ok || el.getAttribute("data-consent-done")) return;
      el.setAttribute("data-consent-done", "1");
      if (el.tagName === "SCRIPT") {
        var s = document.createElement("script");
        for (var i = 0; i < el.attributes.length; i++) {
          var at = el.attributes[i];
          if (at.name !== "type" && at.name.indexOf("data-consent") !== 0) s.setAttribute(at.name, at.value);
        }
        if (!el.src) s.text = el.text;
        el.parentNode.replaceChild(s, el);
      } else {
        el.setAttribute("src", el.getAttribute("data-src"));
        el.removeAttribute("data-src");
      }
    });
  }
  // Embeds added after the page loads (galleries, lazy sections, pop-ups) get unblocked too.
  var watching = false;
  function watch() {
    if (watching || PREVIEW || !window.MutationObserver) return;
    watching = true;
    var queued = false;
    new MutationObserver(function (muts) {
      if (queued || !record) return;
      for (var i = 0; i < muts.length; i++) {
        var added = muts[i].addedNodes;
        for (var j = 0; j < added.length; j++) {
          var n = added[j];
          if (n.nodeType === 1 && (n.matches && n.matches(BLOCKED) || n.querySelector && n.querySelector(BLOCKED))) {
            queued = true;
            setTimeout(function () { queued = false; if (record) activate(record.choices); }, 50);
            return;
          }
        }
      }
    }).observe(document.documentElement, { childList: true, subtree: true });
  }

  // ---------------------------------------------------------------------------
  // Save a choice
  // ---------------------------------------------------------------------------
  function send(rec) {
    if (PREVIEW || !LOG_URL) return;
    try {
      var body = JSON.stringify({
        site: SITE,
        host: location.hostname,
        id: rec.id, ts: rec.ts, v: rec.v, method: rec.method, gpc: rec.gpc,
        choices: rec.choices, page: location.pathname, browser: browserType(), kit: VERSION
      });
      // text/plain keeps this a simple request (no preflight), which the Google script accepts
      if (navigator.sendBeacon && navigator.sendBeacon(LOG_URL, new Blob([body], { type: "text/plain;charset=UTF-8" }))) return;
      fetch(LOG_URL, { method: "POST", mode: "no-cors", body: body, headers: { "Content-Type": "text/plain;charset=UTF-8" }, keepalive: true });
    } catch (e) {}
  }
  function save(choices, method) {
    var clean = {};
    OPTIONAL.forEach(function (k) { clean[k] = !!choices[k]; });
    if (GPC && "marketing" in clean) clean.marketing = false;
    var prev = record;
    if (PREVIEW) { hideAll(); return; }
    record = {
      v: cfg.version,
      id: (prev && prev.id) || knownId || uid(),
      ts: new Date().toISOString(),
      choices: clean,
      method: method,             // accept_all | reject_all | custom
      gpc: GPC
    };
    writeCookie(record);
    if (cfg.googleConsentMode) gtag("consent", "update", gcmState(clean));
    window.dataLayer.push({ event: "sitefolk_consent_update", sitefolk_consent: clean });
    activate(clean);
    watch();
    send(record);
    // If something was previously allowed and is now withdrawn, scripts already running can't be unloaded: reload.
    var withdrawn = prev && OPTIONAL.some(function (k) { return prev.choices[k] && !clean[k]; });
    try { document.dispatchEvent(new CustomEvent("sitefolk:consent", { detail: { choices: clean, record: record } })); } catch (e) {}
    hideAll();
    if (withdrawn) setTimeout(function () { location.reload(); }, 150);
  }

  // ---------------------------------------------------------------------------
  // UI
  // ---------------------------------------------------------------------------
  var root, styleEl, banner, prefs, fab, veil, lastFocus;
  function esc(s) { return String(s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  function cssVal(s) { return String(s).replace(/[;{}<>]/g, ""); }
  // Optional heading banner (like the website chat's top banner). Off unless set to a colour other than the background.
  function bannerColour() {
    var b = String(cfg.theme.banner || ""), bg = String(cfg.theme.background || "").toLowerCase();
    return /^#[0-9a-f]{6}$/i.test(b) && b.toLowerCase() !== bg ? b : "";
  }
  function readableOn(hex) {
    var n = parseInt(hex.slice(1), 16), l = ((n >> 16) * 299 + ((n >> 8) & 255) * 587 + (n & 255) * 114) / 1000;
    return l > 150 ? "#14211A" : "#F4F1EA";
  }

  function css() {
    var t = {};
    Object.keys(cfg.theme).forEach(function (k) { t[k] = cssVal(cfg.theme[k]); });
    var ban = bannerColour();
    var banCss = !ban ? "" :
      "#sfc .sfc-band{margin:-22px -22px 14px;padding:16px 22px;background:" + ban + ";color:" + readableOn(ban) + ";border-bottom:1px solid var(--sfc-border);border-radius:calc(var(--sfc-radius) - 1px) calc(var(--sfc-radius) - 1px) 0 0}" +
      "#sfc .sfc-band h2{margin:0;color:inherit}#sfc .sfc-band .sfc-x{color:inherit;opacity:.8}#sfc .sfc-band .sfc-x:hover{opacity:1}" +
      "@media (max-width:520px){#sfc .sfc-card .sfc-band{margin:-18px -18px 12px;padding:14px 18px}#sfc #sfc-banner:not(.sfc-pos-center) .sfc-band{margin:-14px -14px 10px;padding:12px 14px}}";
    return banCss +
      "#sfc{--sfc-bg:" + t.background + ";--sfc-text:" + t.text + ";--sfc-muted:" + t.muted + ";--sfc-accent:" + t.accent + ";--sfc-accent-text:" + t.accentText + ";--sfc-border:" + t.border + ";--sfc-radius:" + t.radius + ";--sfc-btn-radius:" + t.buttonRadius + ";font-family:inherit;color:var(--sfc-text);font-size:15px;line-height:1.5;-webkit-font-smoothing:antialiased}" +
      "#sfc *{box-sizing:border-box}" +
      "#sfc [hidden]{display:none!important}" +
      "#sfc .sfc-card{position:fixed;z-index:2147483646;background:var(--sfc-bg);border:1px solid var(--sfc-border);border-radius:var(--sfc-radius);box-shadow:0 18px 50px rgba(20,16,30,.18),0 2px 6px rgba(20,16,30,.08);padding:22px;width:min(420px,calc(100vw - 24px));bottom:12px;max-height:calc(100vh - 24px);overflow:auto;animation:sfc-in .28s ease-out}" +
      "#sfc .sfc-pos-bottom-left{left:12px}#sfc .sfc-pos-bottom-right{right:12px}" +
      "#sfc .sfc-pos-bottom{left:12px;right:12px;width:auto;max-width:1100px;margin:0 auto}" +
      "#sfc .sfc-card.sfc-pos-center{top:50%;left:50%;bottom:auto;width:min(480px,calc(100vw - 24px));transform:translate(-50%,-50%);animation:sfc-pop .28s ease-out}" +
      "#sfc .sfc-veil{position:fixed;inset:0;z-index:2147483645;background:rgba(20,16,30,.45);animation:sfc-fade .28s ease-out}" +
      "#sfc h2{margin:0 0 8px;font-family:inherit;font-size:19px;line-height:1.25;font-weight:700;color:var(--sfc-text);letter-spacing:0;text-transform:none}" +
      "#sfc p{margin:0 0 12px;color:var(--sfc-muted);font-size:14.5px}" +
      "#sfc #sfc-d{margin-bottom:16px}" +
      "#sfc a{color:var(--sfc-accent);font-weight:600;text-underline-offset:2px}" +
      "#sfc .sfc-links{display:flex;flex-wrap:wrap;justify-content:center;gap:4px 16px;margin:14px 0 0;font-size:13px}" +
      "#sfc .sfc-links a{color:var(--sfc-muted);font-weight:500;text-decoration:underline;text-underline-offset:2px}" +
      "#sfc .sfc-links a:hover{color:var(--sfc-text)}" +
      "#sfc .sfc-pos-bottom .sfc-links{justify-content:flex-end}" +
      "#sfc .sfc-btns{display:grid;grid-template-columns:1fr 1fr;gap:10px}" +
      "#sfc .sfc-btns .sfc-wide{grid-column:1/-1}" +
      "#sfc .sfc-pos-bottom .sfc-btns{grid-template-columns:repeat(3,minmax(0,180px));justify-content:end}" +
      "#sfc .sfc-pos-bottom .sfc-btns .sfc-wide{grid-column:auto}" +
      "@media (min-width:821px){#sfc #sfc-banner.sfc-pos-bottom{display:grid;grid-template-columns:minmax(0,1fr) auto;column-gap:28px;align-items:center}#sfc #sfc-banner.sfc-pos-bottom>*{grid-column:1/-1}#sfc #sfc-banner.sfc-pos-bottom>#sfc-d{grid-column:1;grid-row:2;margin:0}#sfc #sfc-banner.sfc-pos-bottom>.sfc-btns{grid-column:2;grid-row:2;grid-template-columns:repeat(3,160px)}}" +
      "@media (min-width:521px) and (max-width:820px){#sfc #sfc-banner.sfc-pos-bottom .sfc-btns{grid-template-columns:repeat(3,minmax(0,1fr));justify-content:stretch}}" +
      "#sfc #sfc-banner.sfc-pos-bottom-left .sfc-btns,#sfc #sfc-banner.sfc-pos-bottom-right .sfc-btns{grid-template-columns:repeat(3,minmax(0,1fr));gap:8px}" +
      "#sfc #sfc-banner.sfc-pos-bottom-left .sfc-wide,#sfc #sfc-banner.sfc-pos-bottom-right .sfc-wide{grid-column:auto}" +
      "#sfc #sfc-banner.sfc-pos-bottom-left button.sfc-b,#sfc #sfc-banner.sfc-pos-bottom-right button.sfc-b{padding:0 10px}" +
      "#sfc #sfc-banner.sfc-pos-bottom-left #sfc-d,#sfc #sfc-banner.sfc-pos-bottom-right #sfc-d{margin-bottom:14px}" +
      "#sfc button.sfc-b{font:inherit;font-weight:700;font-size:14.5px;min-height:46px;padding:0 16px;border-radius:var(--sfc-btn-radius);cursor:pointer;border:2px solid var(--sfc-accent);background:var(--sfc-accent);color:var(--sfc-accent-text);transition:transform .15s ease,filter .15s ease;letter-spacing:0;text-transform:none;line-height:1.2}" +
      "#sfc button.sfc-b:hover{filter:brightness(1.07);transform:translateY(-1px)}" +
      "#sfc button.sfc-b.sfc-ghost{background:transparent;color:var(--sfc-text);border-color:var(--sfc-border)}" +
      "#sfc button:focus-visible,#sfc a:focus-visible,#sfc input:focus-visible+.sfc-sw{outline:3px solid var(--sfc-accent);outline-offset:2px}" +
      "#sfc .sfc-gpc{background:rgba(0,0,0,.05);background:color-mix(in srgb,var(--sfc-accent) 10%,transparent);border-radius:12px;padding:10px 12px;font-size:13.5px;color:var(--sfc-text);margin:0 0 14px}" +
      "#sfc .sfc-cat{border-top:1px solid var(--sfc-border);padding:14px 0}" +
      "#sfc #sfc-prefs{display:flex;flex-direction:column;overflow:hidden;max-height:calc(100vh - 24px);max-height:calc(100dvh - 24px)}" +
      "#sfc .sfc-scroll{flex:1 1 auto;min-height:0;overflow-y:auto;-webkit-overflow-scrolling:touch;overscroll-behavior:contain;margin:0 -22px;padding:0 22px 8px}" +
      "#sfc .sfc-foot{flex:none;border-top:1px solid var(--sfc-border);padding-top:16px}" +
      "html.sfc-lock,html.sfc-lock body{overflow:hidden!important;overscroll-behavior:none}" +
      "#sfc .sfc-row{display:flex;align-items:center;justify-content:space-between;gap:14px}" +
      "#sfc .sfc-cat h3{margin:0;font-size:15px;font-weight:700;color:var(--sfc-text);font-family:inherit;letter-spacing:0;text-transform:none}" +
      "#sfc .sfc-cat p{margin:6px 0 0;font-size:13.5px}" +
      "#sfc .sfc-always{font-size:12.5px;font-weight:700;color:var(--sfc-muted);white-space:nowrap}" +
      "#sfc label.sfc-tg{position:relative;display:inline-flex;flex:none;cursor:pointer}" +
      "#sfc label.sfc-tg input{position:absolute;opacity:0;width:100%;height:100%;margin:0;cursor:pointer}" +
      "#sfc .sfc-sw{width:46px;height:26px;border-radius:999px;background:#CFC8D3;position:relative;transition:background .2s}" +
      "#sfc .sfc-sw:after{content:'';position:absolute;top:3px;left:3px;width:20px;height:20px;border-radius:50%;background:#fff;box-shadow:0 1px 3px rgba(0,0,0,.25);transition:transform .2s}" +
      "#sfc input:checked+.sfc-sw{background:var(--sfc-accent)}" +
      "#sfc input:checked+.sfc-sw:after{transform:translateX(20px)}" +
      "#sfc input:disabled+.sfc-sw{opacity:.45;cursor:not-allowed}" +
      "#sfc .sfc-id{font-size:12px;color:var(--sfc-muted);margin:12px 0 0;word-break:break-all}" +
      "#sfc .sfc-made{display:flex;align-items:center;justify-content:center;gap:7px;margin:14px -22px -8px;padding-top:12px;border-top:1px dashed var(--sfc-border);font-size:11.5px;color:var(--sfc-muted);text-decoration:none!important;font-weight:500}" +
      "#sfc .sfc-made img{height:15px;width:auto;display:block;transform:translateY(1px)}" +
      "#sfc .sfc-made:hover img{transform:translateY(0) scale(1.04)}" +
      "#sfc .sfc-head{display:flex;justify-content:space-between;align-items:flex-start;gap:12px}" +
      "#sfc .sfc-x{font:inherit;background:none;border:0;cursor:pointer;color:var(--sfc-muted);font-size:22px;line-height:1;padding:4px 6px;border-radius:8px}" +
      "#sfc .sfc-fab{position:fixed;z-index:2147483645;bottom:16px;width:48px;height:48px;border-radius:50%;border:1px solid var(--sfc-border);background:var(--sfc-bg);color:var(--sfc-accent);box-shadow:0 6px 18px rgba(20,16,30,.16);cursor:pointer;display:flex;align-items:center;justify-content:center;padding:0;transition:transform .2s}" +
      "#sfc .sfc-fab:hover{transform:scale(1.06) rotate(-8deg)}" +
      "#sfc .sfc-sr{position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0);white-space:nowrap}" +
      "@keyframes sfc-in{from{opacity:0;transform:translateY(14px)}to{opacity:1;transform:none}}" +
      "@keyframes sfc-pop{from{opacity:0;transform:translate(-50%,-46%)}to{opacity:1;transform:translate(-50%,-50%)}}" +
      "@keyframes sfc-pop-m{from{opacity:0;transform:translateY(-46%)}to{opacity:1;transform:translateY(-50%)}}" +
      "@keyframes sfc-fade{from{opacity:0}to{opacity:1}}" +
      "@media (max-width:520px){#sfc .sfc-card{left:8px!important;right:8px!important;width:auto;bottom:8px;padding:18px}" +
      "#sfc .sfc-card.sfc-pos-center{bottom:auto;transform:translateY(-50%);animation:sfc-pop-m .28s ease-out}" +
      "#sfc #sfc-prefs{max-height:calc(100vh - 16px);max-height:calc(100dvh - 16px)}#sfc .sfc-scroll{margin:0 -18px;padding:0 18px 8px}#sfc .sfc-made{margin:14px -18px -6px}#sfc .sfc-pos-bottom .sfc-btns{grid-template-columns:1fr 1fr}#sfc .sfc-pos-bottom .sfc-btns .sfc-wide{grid-column:1/-1}" +
      "#sfc #sfc-banner:not(.sfc-pos-center){padding:14px 14px 8px}" +
      "#sfc #sfc-banner:not(.sfc-pos-center) h2{font-size:16px;margin:0 0 4px}" +
      "#sfc #sfc-banner:not(.sfc-pos-center) p{font-size:13.5px;line-height:1.4}" +
      "#sfc #sfc-banner:not(.sfc-pos-center) #sfc-d{margin-bottom:10px}" +
      "#sfc #sfc-banner:not(.sfc-pos-center) .sfc-btns{grid-template-columns:repeat(3,minmax(0,1fr));gap:6px}" +
      "#sfc #sfc-banner:not(.sfc-pos-center) .sfc-wide{grid-column:auto}" +
      "#sfc #sfc-banner:not(.sfc-pos-center) button.sfc-b{min-height:44px;padding:0 6px;font-size:13.5px}" +
      "#sfc #sfc-banner:not(.sfc-pos-center) .sfc-made{margin:8px -14px 0;padding-top:7px}}" +
      "@media (prefers-reduced-motion:reduce){#sfc *{animation:none!important;transition:none!important}}" +
      "@media print{#sfc{display:none!important}}";
  }

  function madeBy() {
    if (!cfg.madeBy) return "";
    var u = String(cfg.madeByUrl || "https://www.sitefolk.com.au/cookie-consent");
    // Tag Sitefolk links so the website's analytics shows which site the visitor came from
    if (/^https:\/\/(www\.)?sitefolk\.com\.au(\/|$)/.test(u) && u.indexOf("?") < 0) {
      u += "?utm_source=cookie-banner&utm_medium=referral&utm_content=" + encodeURIComponent(SITE);
    }
    return '<a class="sfc-made" href="' + esc(u) + '" target="_blank" rel="noopener">' + esc(cfg.text.madeBy) +
      ' <img src="' + LOGO + '" alt="Sitefolk" width="62" height="15"></a>';
  }
  // Policy links sit inside the message, so visitors see them before they choose
  function links() {
    if (!cfg.policyUrl && !cfg.cookiePolicyUrl) return "";
    var parts = [];
    if (cfg.policyUrl) parts.push('<a href="' + esc(cfg.policyUrl) + '">' + esc(DEFAULT_TEXT.policyLink) + "</a>");
    if (cfg.cookiePolicyUrl) parts.push('<a href="' + esc(cfg.cookiePolicyUrl) + '">' + esc(DEFAULT_TEXT.cookiePolicyLink) + "</a>");
    return " " + esc(DEFAULT_TEXT.policyLead) + " " + parts.join(" " + esc(DEFAULT_TEXT.policyAnd) + " ") + ".";
  }
  function gpcNote() { return GPC ? '<p class="sfc-gpc" role="note">' + esc(cfg.text.gpcNotice) + "</p>" : ""; }
  function isCenter() { return cfg.position === "center"; }
  function fabStyle() {
    var side = cfg.floatingPosition === "bottom-right" || (cfg.floatingPosition !== "bottom-left" && cfg.position === "bottom-right") ? "right" : "left";
    return side + ":" + cfg.floatingOffsetX + "px;bottom:" + cfg.floatingOffsetY + "px";
  }

  function build() {
    if (root) return;
    styleEl = document.createElement("style");
    styleEl.id = "sfc-style";
    styleEl.textContent = css();
    document.head.appendChild(styleEl);

    root = document.createElement("div");
    root.id = "sfc";
    var pos = "sfc-pos-" + (["bottom-left", "bottom-right", "bottom", "center"].indexOf(cfg.position) > -1 ? cfg.position : "bottom-left");
    var modal = isCenter() ? "true" : "false";

    // "dim" dims the page behind any style; older settings only dimmed behind the centred pop-up.
    var dim = typeof cfg.dim === "boolean" ? cfg.dim : (isCenter() && cfg.backdrop);
    var v = dim ? '<div class="sfc-veil" hidden></div>' : "";

    // First layer
    var b = '<section class="sfc-card ' + pos + '" id="sfc-banner" role="dialog" aria-modal="' + modal + '" aria-labelledby="sfc-t" aria-describedby="sfc-d" hidden>' +
      (bannerColour() ? '<div class="sfc-band"><h2 id="sfc-t">' + esc(cfg.text.title) + "</h2></div>" : '<h2 id="sfc-t">' + esc(cfg.text.title) + "</h2>") +
      '<p id="sfc-d">' + esc(cfg.text.bodyShort || DEFAULT_TEXT.bodyShort) + links() + "</p>" + gpcNote() +
      '<div class="sfc-btns">' +
      '<button type="button" class="sfc-b" data-sfc="reject">' + esc(cfg.text.rejectAll) + "</button>" +
      '<button type="button" class="sfc-b" data-sfc="accept">' + esc(cfg.text.acceptAll) + "</button>" +
      '<button type="button" class="sfc-b sfc-ghost sfc-wide" data-sfc="customise">' + esc(cfg.text.customise) + "</button>" +
      "</div>" + madeBy() + "</section>";

    // Preferences
    var cats = CATS.map(function (k) {
      var c = cfg.categories[k];
      var lock = c.required;
      var gpcLock = GPC && k === "marketing";
      var ctl = lock
        ? '<span class="sfc-always">' + esc(cfg.text.alwaysOn) + "</span>"
        : '<label class="sfc-tg"><input type="checkbox" data-cat="' + esc(k) + '"' + (gpcLock ? " disabled" : "") + ' aria-describedby="sfc-c-' + esc(k) + '"><span class="sfc-sw" aria-hidden="true"></span><span class="sfc-sr">' + esc(c.label) + "</span></label>";
      return '<div class="sfc-cat"><div class="sfc-row"><h3>' + esc(c.label) + "</h3>" + ctl + '</div><p id="sfc-c-' + esc(k) + '">' + esc(c.description || "") + "</p></div>";
    }).join("");

    var p = '<section class="sfc-card ' + pos + '" id="sfc-prefs" role="dialog" aria-modal="' + modal + '" aria-labelledby="sfc-pt" hidden>' +
      '<div class="sfc-head' + (bannerColour() ? " sfc-band" : "") + '"><h2 id="sfc-pt">' + esc(cfg.text.prefsTitle) + '</h2><button type="button" class="sfc-x" data-sfc="back" aria-label="' + esc(cfg.text.back) + '">&times;</button></div>' +
      '<div class="sfc-scroll"><p>' + esc(cfg.text.prefsBody) + links() + "</p>" + gpcNote() + cats +
      '<p class="sfc-id" id="sfc-id"></p>' + madeBy() + "</div>" +
      '<div class="sfc-foot"><div class="sfc-btns">' +
      '<button type="button" class="sfc-b" data-sfc="reject">' + esc(cfg.text.rejectAll) + "</button>" +
      '<button type="button" class="sfc-b" data-sfc="accept">' + esc(cfg.text.acceptAll) + "</button>" +
      '<button type="button" class="sfc-b sfc-ghost sfc-wide" data-sfc="save">' + esc(cfg.text.save) + "</button>" +
      "</div></div></section>";

    var f = cfg.showFloatingButton
      ? '<button type="button" class="sfc-fab" style="' + fabStyle() + '" data-sfc="open" aria-label="' + esc(cfg.text.floatingLabel) + '" title="' + esc(cfg.text.floatingLabel) + '" hidden>' +
        '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M12 3a9 9 0 1 0 9 9 3 3 0 0 1-3-3 3 3 0 0 1-3-3 3 3 0 0 1-3-3z" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/><circle cx="8.5" cy="11" r="1.2" fill="currentColor"/><circle cx="12" cy="15.5" r="1.2" fill="currentColor"/><circle cx="15.5" cy="13" r="1" fill="currentColor"/><circle cx="9" cy="16" r=".9" fill="currentColor"/></svg></button>'
      : "";

    root.innerHTML = v + b + p + f;
    document.body.appendChild(root);
    banner = root.querySelector("#sfc-banner");
    prefs = root.querySelector("#sfc-prefs");
    fab = root.querySelector(".sfc-fab");
    veil = root.querySelector(".sfc-veil");

    root.addEventListener("click", function (e) {
      var t = e.target.closest("[data-sfc]");
      if (!t) return;
      var a = t.getAttribute("data-sfc");
      if (a === "accept") api.acceptAll();
      else if (a === "reject") api.rejectAll();
      else if (a === "customise" || a === "open") showPrefs();
      else if (a === "back") { if (record) hideAll(); else showBanner(); }
      else if (a === "save") {
        var ch = {};
        Array.prototype.forEach.call(prefs.querySelectorAll("input[data-cat]"), function (i) { ch[i.getAttribute("data-cat")] = i.checked; });
        save(ch, "custom");
      }
    });
    root.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && !prefs.hidden && record) hideAll(); // Esc never counts as consent
    });
  }
  function teardown() {
    if (root && root.parentNode) root.parentNode.removeChild(root);
    if (styleEl && styleEl.parentNode) styleEl.parentNode.removeChild(styleEl);
    lock(false);
    root = styleEl = banner = prefs = fab = veil = null;
  }

  function focusFirst(el) {
    if (PREVIEW) return;
    var f = el.querySelector("button.sfc-b") || el.querySelector("button, a, input:not([disabled])");
    if (f) setTimeout(function () { try { f.focus({ preventScroll: true }); } catch (e) { f.focus(); } }, 30);
  }
  function showBanner() {
    build();
    prefs.hidden = true; banner.hidden = false;
    lock(false);
    if (veil) veil.hidden = false;
    if (fab) fab.hidden = true;
    focusFirst(banner);
  }
  function showPrefs() {
    build();
    lastFocus = document.activeElement;
    var cur = record ? record.choices : {};
    Array.prototype.forEach.call(prefs.querySelectorAll("input[data-cat]"), function (i) {
      var k = i.getAttribute("data-cat");
      i.checked = !!cur[k] && !(GPC && k === "marketing");
    });
    var idEl = prefs.querySelector("#sfc-id");
    idEl.textContent = record ? cfg.text.consentId + ": " + record.id + " · " + new Date(record.ts).toLocaleString() : "";
    banner.hidden = true; prefs.hidden = false;
    lock(true);
    var sc = prefs.querySelector(".sfc-scroll"); if (sc) sc.scrollTop = 0;
    if (veil) veil.hidden = false;
    if (fab) fab.hidden = true;
    focusFirst(prefs);
  }
  // Stop the page behind scrolling while the settings panel is open (iPhone Safari)
  function lock(on) {
    if (PREVIEW) return;
    document.documentElement.classList[on ? "add" : "remove"]("sfc-lock");
  }
  function hideAll() {
    if (!root) return;
    banner.hidden = true; prefs.hidden = true;
    lock(false);
    if (veil) veil.hidden = true;
    if (fab) fab.hidden = PREVIEW ? false : !record;
    if (lastFocus && lastFocus.focus) { try { lastFocus.focus({ preventScroll: true }); } catch (e) {} lastFocus = null; }
  }

  // Links anywhere on the page that reopen preferences
  document.addEventListener("click", function (e) {
    var a = e.target.closest && e.target.closest('[data-consent-open], a[href="#cookie-settings"], a[href$="#cookie-settings"]');
    if (!a) return;
    e.preventDefault();
    showPrefs();
  });

  // ---------------------------------------------------------------------------
  // Public API
  // ---------------------------------------------------------------------------
  var api = {
    version: VERSION,
    site: SITE,
    open: showPrefs,
    acceptAll: function () { var c = {}; OPTIONAL.forEach(function (k) { c[k] = true; }); save(c, "accept_all"); },
    rejectAll: function () { save({}, "reject_all"); },
    get: function () { return record ? JSON.parse(JSON.stringify(record)) : null; },
    has: function (cat) { return !!(cfg.categories[cat] && (cfg.categories[cat].required || (record && record.choices[cat]))); },
    reset: function () { clearCookie(); record = null; knownId = ""; showBanner(); },
    gpc: GPC
  };
  window.SitefolkConsent = api;

  // ---------------------------------------------------------------------------
  // Preview mode (used by the Sitefolk Consent dashboard): nothing is stored or sent
  // ---------------------------------------------------------------------------
  function previewShow(view) {
    teardown();
    if (view === "prefs") showPrefs();
    else if (view === "button") { build(); hideAll(); }
    else showBanner();
  }
  if (PREVIEW) {
    window.addEventListener("message", function (e) {
      var d = e.data;
      if (!d || d.type !== "sfc-preview") return;
      inline = Object.assign({}, d.config || {}, { preview: true });
      apply(null);
      previewShow(d.view);
    });
  }

  // ---------------------------------------------------------------------------
  // Start
  // ---------------------------------------------------------------------------
  function start() {
    if (PREVIEW) { previewShow(inline.previewView); return; }
    // Switched off in the Consent tool: no banner and no cookie button. Anything waiting for consent stays off.
    if (cfg.enabled === false) return;
    if (record) {
      activate(record.choices);
      watch();
      build();
      hideAll();
    } else {
      showBanner();
    }
  }
  function startWhenReady() {
    if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start);
    else start();
  }
  function refreshWith(remote) {
    apply(remote);
    var r = readCookie();
    var was = record;
    knownId = keepId(r) || knownId;
    record = valid(r) ? r : null;
    // Settings changed the rules (new policy version or category): withdraw any consent given under the old ones
    if (was && !record && cfg.googleConsentMode) gtag("consent", "update", gcmState({}));
  }

  if (PREVIEW) {
    startWhenReady();
  } else if (cached) {
    // Settings already known on this browser: start straight away, refresh for the next page in the background
    startWhenReady();
    fetchRemote(function (r) { if (r) writeCache(r); });
  } else {
    fetchRemote(function (r) {
      if (r) { writeCache(r); refreshWith(r); }
      startWhenReady();
    });
  }
})(window, document);
