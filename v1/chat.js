/*!
 * Sitefolk Chatbox v1.9.2
 * https://kit.sitefolk.com.au/v1/chat.js
 *
 * A small scripted chat for Sitefolk websites: quick answer buttons, then a way to reach the business
 * (call, email, contact page, or leave a message). No AI, no cookies, no tracking IDs.
 * The look, buttons and answers come from kit.sitefolk.com.au/chat/<site-id>.json, written by the
 * chatbox dashboard (chat.sitefolk.com.au). Install, as the last thing before </body> or in the footer:
 *   <script src="https://kit.sitefolk.com.au/v1/chat.js" data-site="SITE-ID" defer></script>
 */
(function () {
  "use strict";
  if (window.__sfChat) return;
  window.__sfChat = 1;

  var KIT = "https://kit.sitefolk.com.au";
  var me = document.currentScript;
  var SITE = String((me && me.getAttribute("data-site")) || "").toLowerCase().replace(/[^a-z0-9.-]/g, "");
  if (!SITE) return;
  var CACHE_KEY = "sf-chat-" + SITE;
  var LOGO = "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAPAAAAA7BAMAAAC3VBrWAAAAMFBMVEX9YWL+X2D+HBz6Wlv6Wlv/////AP9/f3+/Pz+qVVV/AAD4MHP/fwD//wAAAAD7W1zQGFsbAAAAEHRSTlMQ8wJjoAEBAgQDAgQCAQD97p4kxwAACkNJREFUeNqlWN9vW/UV//ja/BiYb3Nv7CCRtv7WCUiDcEmcPEyjuHbaoYlSp2TwNGq2infQ9g+gaY/TtE3aK9Ky8TIJVmXwsAmQVWAvBC/cJUVba3OwUyQa95D7jVVpauPvHr73+rfTprsv92t/7znne358z/mcE2Hc5dPMNQh49UppcEut/IrMKmOtjSCP3K1g5ZKSACvRv5NBGepHD+6UzOrFB9ZpCH3sruV6z1Z8gcTNxNqg2Be3vXPr59fLcBa2vTMSdyY4Q3dgBdd7rQIrEhVXb8oehcpwFraVAPAmnIVURYxgMCjYYZx/87YKe6+tMw4xjrWWvR7PH11IVQRDQSXz2mFA3aFgxQ5Y0u0UniNCwnu17InPXdmJLwXtBPaqH/8M+5huQLB7Q+PU5dspfOlpgnog3ci4O5Ta6GxYWT8U9sz+h7f6WW5eB8ovydsofIYAHJsBpyFi1c5GXOyGpGzJgwhOzwiAN739Fd5kAGKdlFcGtt0uCe9eS4cffXkgjeMZAGikc/sR/W6GADhvkPsUANX9bTxRDlaisLMfj1h/tKYAQB0PiSavDiF6PwMA0eWm4wMQK90SKBJG5mpsvxjt1zhqzDYW3q1hcpurHwarjwQATHUzabX1t04cwNR9P89zsjmEyJxOW8iatNuz+UFbzdIBTN2KdltnYW3Cbg3StAKiVoGNkVtDWbeiBxBs7ZnAKAVyr08NoSl8tbO/v+7k6aOJu4sA4Cgycodm2sAoFZQcAIDG/y8YTkkC6ksCMmvJ4XIh21f1IwkAldZdCO5PmRdbP3WAPdD3y0kWt6M+TgBUsUR3K7h51JItJgDx3HvFfx2+4Kp/JIUAAAkIAtA8mkar1gCQkIcMbe5+zhFBfouFYGvoMxZEREICaJW7BWeYATQzZQDvni4BICSFyfZBzk+8zACQKQMNnAxLL9QJRzz1jvkifhu9GwMaO9x05oHLlGgA8BINJB/cDOTu/QB48EJzpqGSs8BnnGjIx/RRQ3oCY5/+/re33lFTs8BnrHoT1dk+ubl7AACXgyIaAzKczPpy9gJONNCUcUYyz+cigX95cR3PYIYmTrOrCEsNCdjrZs8G1OnTSGZZzq7rU59+IQm45+YIhWl+HUDdLYUaq/IEu1N7b49PYpm4oZJZlth5PLjAyf8AyHgnr7vC/uf4JJY9gcDUt/4MIFOeYFc8+fYLKH/9nJfbJ1k5dYZKP9K2CotpX/uLNXBeJ1yK5n1baz8rSWuttU4AAM/ZWu/ydzivU1nXSs9prbXekWlZEzFf612SpLXfFMR81RD6hSLVU2blMjMzF/P++JvEwRNT3pzAVHmGnUPYPvYau8a5wp03lYAE5MQkQ535uPHwA6DmdRGWgZJAblMIqDMfN+RUWaivHwGNTDjNC1FrcrEQ2sRyjwngSotQ25QKF0VI+fBOp1Q+RMDUn2ZweVMi3l321WpRAPJnM9j4q4TYy+yDmXKb0cnVtlxYaoygigWgdZzAbvu7b9qAxn1KALiSLZlCV7vVYbY4XQVgZUpoHSdAfP7oSLij1oqPb3TkwtoSALYAWCWJxB8GKW4piwBVZKD1AQHTlzqFufoMAajkAMGLAMhK7I2CaRN/WZnpij3rCQLEFQLibhpxdxDy3NgSALAlgfsAYNtt+7G1VQWginEAzR0AIlYdgZky3s7RQncAxDLdTQCctwbgijtHAMQVCdwEANW5M25kp11DZ6oAUDnzcbC3PtZj6PIL2utJ/VYVgJqVADxHDoMrFzwASP47FCcudgCKZUC8BLC6KQGI1aNDFS5MvLtS6C2LBADeBgBoptZgBkib3NlJSNS2yc8N5PJKACxTlae7GHTcnVl96MduabAei2gVgBARWRq8iDHZLvam7k512gYE2AtAa49MBAyLaPGKWHGGAYFGMQFglUsYDMoj6BT7qOzGdnGmzlaAKNTsMEPfIJrus2XQZ7zXyAAiM4RIiI4NrEifF8zrPgCIF4xKY7khcPgIYTvde8Ut83l8uewA5a6N1/u493mtC31L436aNaFXGsiV8VeqgHq+z4NBiftykTPl/cq4BIBDPfCyuW4cONMdFzTQuMQvTQIQK71OsGrGAvTtS+Xz+wlmZuZeX7RMvM92nWxosnx6IN4BxJ6YD04qH708tNcx9oyeBIAPHUCMQrOjerTIMQDAdrQHG1nOH4OjUmvZyw2A55Bfq1qtVqsSgHoydyA4KVbfWQQGnBy7+FwYPSyLp0aSpytdBe5g86Fzf7sfg06OxdV74dSCkisjsUvkyMMATvWiReOa9RBTjZL834okANNrvSizLG+EQ7LKuW/aG+ttU5mL9MXzpX6NRbrPKyNsHfQ4HScvxEuwcvCuOY7xs/jki85dUbL7BDwzir3wml1wVg1JmeKI6nGys7YqYZWkyGyrYBjVeKz99Yf1wFDmUKaADY9jk8J/aSDLbHrwQ4OWwnSt2HE9WHID5YVtL/jvh51w10GuCqrgxhCNq11FQ7XINLhnB9tyk2mCm9wsPJu6t9i05mck1jKnzZSoq9YG1YbS5i0i3pDhjwSAiNU1JnDUbwYPWDJZyqTr7I0KVS49bq3XHKD892tOX5wI0ymLoGNGVQ7eolvUMXVQQCwalm3NsM04mY8wRGXRyk6XANybWR1wTbn3XQinIZ3Cas607eYARPcAQO0tDmmW48IoseIBarMKQLxlXTTzsYun03150tuUANS0YwwqPilJAGg63J4JNcsAoKZ/AuC7LgEQrdetrksYPhvm8NNWLiznx6xgPhZv7gBQxWBg0gTwPgHA4dphE/LVImUcJzHDTjC7jKJqVoffaI8JEt5ZE2TwmuHoCgQyh6+8TCgcMUgFtt6RzMzWIa21tsJ+RzCLQ1prvVMzb63t7zEz08IY21prrcdrLOZME8VckymttV/4NUkddFY1w0uPudz+k9gNuCGvE8TMLOe01uP0VUqHvKjua63Ha0S+6cP8k8D8UkogOAix4Z2ocbgit7ZlOCQo5LVLXAtaQC3SbiQQbGs/6zJfE3mt/YJRQevENjO7kZTWNlwRMRx8W2vbHqOAtZ912T2R0loLwTKitU5l0xzaR4uQl01ujQyJ3q3BUCewlNJjtCzdekr7uxSezM+6zERLKe1nLaKlgE5rnRDihG4brkb5lPafhXTzWvtj5NZgBxxybV4Ft62xzgXN6zjqdqopmGlJ203hRkIJu8TMgpZSepctUbeD/307S/WQiS+KLOp2SieY6yltj7uC5VbIIdHmNU6BNK21Ldy81tovQNSX7HFgyU4lRPu4WmtLMNcE5X07xzVRX7JtrX3bn6W2LbU/ZjEVp5ZsO4e8nTopiFnk2xz89iJrtY/j71LM1n4CIJcWUn7KPzXLdJY6VFmXmUlsR0/5szVims+ntH9SsDlx29ZMTAt5rf1Ts0wut53Z/fiFX9Q7f2fFQqqZrYGpyBIQzDXBXflOMDMzucxAjaVgBgTX0sx9CFAaMmbLZeahxbOXsWSIq+7/AFnW1R6LyiQyAAAAAElFTkSuQmCC";
  var cfg = null, root, shadow, panel, bubble, bodyEl, actionsEl, headSub;
  var isOpen = false, queue = [], openedAt = 0, view = "home", lastFocus = null, preview = false;
  var reduce = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------- helpers ---------- */
  function h(tag, attrs, kids) {
    var el = document.createElement(tag);
    for (var k in (attrs || {})) {
      if (k === "text") el.textContent = attrs[k];
      else if (k === "class") el.className = attrs[k];
      else if (k.indexOf("on") === 0) el.addEventListener(k.slice(2), attrs[k]);
      else if (attrs[k] !== null && attrs[k] !== undefined && attrs[k] !== false) el.setAttribute(k, attrs[k] === true ? "" : attrs[k]);
    }
    (kids || []).forEach(function (c) { if (c) el.appendChild(typeof c === "string" ? document.createTextNode(c) : c); });
    return el;
  }
  function svg(path, size) {
    var s = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    s.setAttribute("viewBox", "0 0 24 24"); s.setAttribute("width", size || 20); s.setAttribute("height", size || 20);
    s.setAttribute("fill", "none"); s.setAttribute("stroke", "currentColor"); s.setAttribute("stroke-width", "1.7");
    s.setAttribute("stroke-linecap", "round"); s.setAttribute("stroke-linejoin", "round"); s.setAttribute("aria-hidden", "true");
    var p = document.createElementNS("http://www.w3.org/2000/svg", "path"); p.setAttribute("d", path); s.appendChild(p);
    return s;
  }
  var ICON = {
    chat: "M5 5h14a2 2 0 012 2v8a2 2 0 01-2 2H11l-5 4v-4H5a2 2 0 01-2-2V7a2 2 0 012-2z",
    close: "M6 6l12 12M18 6L6 18",
    call: "M5 4h4l2 5-2.5 1.5a11 11 0 005 5L15 13l5 2v4a2 2 0 01-2 2A16 16 0 013 6a2 2 0 012-2z",
    mail: "M5 5h14a2 2 0 012 2v10a2 2 0 01-2 2H5a2 2 0 01-2-2V7a2 2 0 012-2zM3 7l9 6 9-6",
    form: "M5 3h10l4 4v14H5zM9 12h6M9 16h6",
    down: "M6 9l6 6 6-6",
    ask: "M12 21a9 9 0 1 0-8.1-5.1L3 21l5.1-.9A9 9 0 0 0 12 21zM9.6 9.4a2.5 2.5 0 1 1 3.6 2.2c-.8.4-1.2.9-1.2 1.7M12 16.4h.01"
  };
  function color(v, d) { return /^#[0-9a-fA-F]{6}$/.test(String(v || "")) ? v : d; }
  function num(v, d, lo, hi) { v = Number(v); return isFinite(v) ? Math.min(hi, Math.max(lo, v)) : d; }
  function str(v, max) { return String(v == null ? "" : v).slice(0, max || 400); }
  function safeUrl(u) { u = String(u || ""); return /^(https?:\/\/|\/|#)/.test(u) ? u : ""; }

  /* ---------- counts (no visitor details) ---------- */
  function count(key) { if (queue.length < 40) queue.push(key); if (queue.length >= 8) flush(); }
  function flush() {
    if (preview || !queue.length || !cfg || !cfg.log) return;
    var body = JSON.stringify({ site: SITE, host: location.hostname, events: queue.splice(0, 40) });
    try {
      if (navigator.sendBeacon && navigator.sendBeacon(cfg.log, new Blob([body], { type: "text/plain;charset=UTF-8" }))) return;
      fetch(cfg.log, { method: "POST", mode: "no-cors", body: body, headers: { "Content-Type": "text/plain;charset=UTF-8" }, keepalive: true });
    } catch (e) {}
  }
  addEventListener("pagehide", flush);
  document.addEventListener("visibilitychange", function () { if (document.visibilityState === "hidden") flush(); });

  /* ---------- opening hours ---------- */
  function inHours() {
    var s = cfg.hours;
    if (!s || !s.on) return null;
    try {
      var parts = new Intl.DateTimeFormat("en-AU", { timeZone: s.tz || "Australia/Sydney", weekday: "short", hour: "2-digit", minute: "2-digit", hourCycle: "h23" }).formatToParts(new Date());
      var get = function (t) { return (parts.filter(function (p) { return p.type === t; })[0] || {}).value; };
      var dow = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].indexOf(get("weekday"));
      var mins = Number(get("hour")) * 60 + Number(get("minute"));
      var from = String(s.from || "08:00").split(":"), to = String(s.to || "18:00").split(":");
      var days = (s.days || [1, 2, 3, 4, 5]);
      return days.indexOf(dow) >= 0 && mins >= Number(from[0]) * 60 + Number(from[1]) && mins < Number(to[0]) * 60 + Number(to[1]);
    } catch (e) { return null; }
  }

  /* ---------- styles ---------- */
  function css() {
    var a = color(cfg.color, "#FB5B5C"), dark = color(cfg.header, "#14261C"), ban = color(cfg.banner, "#F4F1EA");
    // Readable text on the banner: ink on light colours, off-white on dark ones.
    var bl = (function (x) { var n = parseInt(x.slice(1), 16), r = n >> 16, g = (n >> 8) & 255, b = n & 255; return (r * 299 + g * 587 + b * 114) / 1000; })(ban);
    var banText = bl > 150 ? "#14211A" : "#F4F1EA", banMuted = bl > 150 ? "#4A564E" : "#C9D3C4";
    // Same as the cookie banner: use the website's own font.
    var pf = "";
    try { pf = getComputedStyle(document.body).fontFamily.replace(/[;{}<>]/g, ""); } catch (e) {}
    var font = (pf ? pf + "," : "") + "-apple-system,BlinkMacSystemFont,\"Segoe UI\",Roboto,\"Helvetica Neue\",Arial,sans-serif";
    var side = cfg.position === "left" ? "left" : "right";
    var ox = num(cfg.offsetX, 16, 0, 200), oy = num(cfg.offsetY, 16, 0, 200);
    var bar = cfg.position === "bar";
    return [
      ":host{all:initial}",
      "*{box-sizing:border-box}",
      ".w{position:fixed;z-index:2147483645;font-family:" + font + ";-webkit-font-smoothing:antialiased;color:#14211A;font-size:15px;line-height:1.5;" + (bar ? "left:50%;transform:translateX(-50%);bottom:calc(" + oy + "px + var(--sf-lift,0px))" : side + ":" + ox + "px;bottom:calc(" + oy + "px + var(--sf-lift,0px))") + ";transition:bottom .3s ease}",
      "button,a{font-family:inherit;font-size:14px;font-weight:600;cursor:pointer}",
      ":focus-visible{outline:3px solid #FB5B5C;outline-offset:3px}",
      ".bub{height:48px;min-width:48px;border-radius:999px;border:1px solid #D0D4C5;background:" + a + ";color:#111512;display:flex;align-items:center;justify-content:center;gap:8px;padding:0 " + (cfg.label === "chat" || bar ? "22px" : "0") + ";box-shadow:0 6px 18px rgba(20,16,30,.16);transition:transform .2s}",
      ".bub:hover{transform:" + (cfg.label === "chat" || bar ? "translateY(-1px)" : "scale(1.06) rotate(-8deg)") + "}",   // same size, shadow and hover as the cookie button
      ".pan{position:absolute;" + (bar ? "left:50%;transform:translateX(-50%);bottom:64px;" : side + ":" + (12 - ox) + "px;bottom:" + (12 - oy) + "px;") + "width:380px;max-width:calc(100vw - 24px);max-height:min(640px,calc(100vh - 110px));display:none;flex-direction:column;background:#fff;border:1px solid #D0D4C5;border-radius:24px;box-shadow:0 18px 50px rgba(20,16,30,.18),0 2px 6px rgba(20,16,30,.08);overflow:hidden}",
      ".open .pan{display:flex}" + (bar ? "" : ".open .bub{visibility:hidden}"),
      ".hd{background:" + ban + ";color:" + banText + ";padding:18px 22px;border-bottom:1px solid #D0D4C5;display:flex;align-items:center;gap:12px}",
      ".hd .lg{width:40px;height:40px;border-radius:10px;background:#fff;border:1px solid #D0D4C5;object-fit:contain;padding:3px;flex:none}",
      ".hd .t{flex:1;min-width:0}.hd b{display:block;font-size:19px;line-height:1.25;font-weight:700}.hd span{display:block;font-size:14px;color:" + banMuted + "}",
      ".x{width:36px;height:36px;border-radius:8px;border:0;background:transparent;color:" + banMuted + ";display:flex;align-items:center;justify-content:center;padding:0;flex:none;margin:0 -8px 0 0}.x:hover{color:" + banText + "}",
      ".bd{padding:16px 22px 16px;display:flex;flex-direction:column;gap:10px;overflow:auto;flex:1;min-height:80px}",
      ".m{max-width:86%;padding:10px 14px;border-radius:16px;background:#E6E9DD;align-self:flex-start;white-space:pre-line}",
      ".m.me{align-self:flex-end;background:" + dark + ";color:#F4F1EA}",
      ".ac{border-top:1px solid #D0D4C5;padding:14px 22px 18px;display:flex;flex-direction:column;gap:8px}",
      ".ac:empty{display:none}",
      ".qs{display:flex;flex-wrap:wrap;gap:8px;padding:2px;margin:-2px;overflow:auto;overscroll-behavior:contain}.qs::-webkit-scrollbar{width:0;height:0}.pl{display:block;margin-top:8px;font-size:12.5px;color:#4A564E}.pl a{color:inherit}.qs.fade{-webkit-mask-image:linear-gradient(#000 70%,transparent);mask-image:linear-gradient(#000 70%,transparent)}.q[hidden]{display:none}.q.more{background:#F4F1EA;padding:0 12px 0 16px}",
      ".q{min-height:40px;padding:0 16px;border-radius:999px;border:2px solid #D0D4C5;background:#fff;color:#14211A;font-weight:700;font-size:14px}",
      ".q:hover{border-color:#14211A}",
      ".q{display:inline-flex;align-items:center;gap:8px;padding:0 16px 0 12px}.q .qi{display:flex;color:" + a + "}",
      ".typing{display:flex;gap:5px;align-items:center;padding:14px 16px}.typing i{width:7px;height:7px;border-radius:50%;background:#4A564E;opacity:.35;animation:dot 1s infinite ease-in-out}.typing i:nth-child(2){animation-delay:.15s}.typing i:nth-child(3){animation-delay:.3s}",
      "@keyframes dot{0%,80%,100%{opacity:.35;transform:none}40%{opacity:1;transform:translateY(-3px)}}",
      "@media (prefers-reduced-motion:reduce){.typing i{animation:none;opacity:.6}}",
      ".lb{font-size:12.5px;font-weight:700;letter-spacing:.12em;text-transform:uppercase;color:#4A564E;margin-top:6px}",
      ".row{display:flex;gap:8px}",
      ".h{flex:1;min-height:46px;border-radius:999px;background:transparent;color:#14211A;border:2px solid #D0D4C5;display:flex;align-items:center;justify-content:center;gap:6px;text-decoration:none;padding:0 8px;font-weight:700;font-size:14.5px}",
      ".h:hover{border-color:#14211A}",
      ".main{min-height:46px;border-radius:999px;background:" + a + ";color:#111512;border:2px solid " + a + ";display:flex;align-items:center;justify-content:center;text-decoration:none;font-weight:700;font-size:14.5px;transition:transform .15s ease,filter .15s ease}",
      ".main:hover{filter:brightness(1.07);transform:translateY(-1px)}",
      ".sec{min-height:46px;border-radius:999px;background:transparent;color:#14211A;border:2px solid #D0D4C5;display:flex;align-items:center;justify-content:center;font-weight:700;font-size:14.5px}",
      ".ft{border-top:1px dashed #D0D4C5;padding:12px 22px 14px;font-size:12.5px;color:#4A564E;display:flex;justify-content:space-between;gap:8px}",
      ".ft .cr{display:inline-flex;align-items:center;gap:6px;color:#4A564E;font-size:13px;font-weight:400;text-decoration:none}.ft .cr img{display:block;height:15px;width:auto}.ft .pp{margin-left:auto}.ft[hidden]{display:none}",
      ".m a{color:inherit;text-decoration:underline;text-decoration-color:" + a + ";text-underline-offset:3px;font-weight:600}.ft a{color:#14211A;text-decoration:underline;text-decoration-color:#FB5B5C;text-underline-offset:3px;font-weight:400;font-size:13px}",
      "label{display:block;font-size:14px;font-weight:600;margin-bottom:4px}",
      "input,textarea{width:100%;border:1.5px solid #D0D4C5;border-radius:12px;padding:0 14px;font:inherit;font-size:16px;color:#14211A;background:#fff}",
      "input{height:40px}textarea{padding:10px 14px;height:104px;resize:vertical}",
      ".f{display:flex;flex-direction:column;gap:12px}",
      ".hp{position:absolute;left:-9999px;width:1px;height:1px;opacity:0}",
      ".help{font-size:14px;color:#4A564E}",
      ".ts:empty{display:none}.ts{min-height:65px}",
      ".err{font-size:14px;color:#14211A;border-bottom:2px solid #FB5B5C;padding-bottom:2px}",
      "@media (max-width:520px){.w{left:0!important;right:0!important;transform:none!important;bottom:0!important}.bub{position:fixed;" + side + ":" + Math.min(ox, 24) + "px;bottom:calc(" + Math.min(oy, 24) + "px + var(--sf-lift,0px));transition:bottom .3s ease,transform .2s}.pan{position:fixed;left:8px;right:8px;bottom:8px;width:auto;max-width:none;max-height:calc(100vh - 16px);max-height:calc(100dvh - 16px);border-radius:24px;border-width:1px}.hd{padding:14px}.bd{padding:12px 14px}.ac{padding:12px 14px 14px}.ft{padding:10px 14px 10px}.q,.h,.main,.sec{min-height:46px}.qs.open{max-height:156px}.open .bub{display:none}input{min-height:44px;height:44px}}",
      "@media (prefers-reduced-motion:no-preference){.open .pan{animation:up .18s ease-out}@keyframes up{from{opacity:0;transform:translateY(8px)}to{opacity:1;transform:none}}}"
    ].join("");
  }

  /* ---------- build ---------- */
  function build() {
    root = h("div", { id: "sf-chat-host" });
    shadow = root.attachShadow ? root.attachShadow({ mode: "open" }) : root;
    shadow.appendChild(h("style", { text: css() }));
    var wrap = h("div", { class: "w" });
    bodyEl = h("div", { class: "bd", "aria-live": "polite" });
    actionsEl = h("div", { class: "ac" });
    headSub = h("span", {});
    var close = h("button", { class: "x", "aria-label": "Close chat", type: "button", onclick: closePanel }, [svg(ICON.close)]);
    var head = h("div", { class: "hd" }, [h("div", { class: "t" }, [h("b", { text: str(cfg.name, 60) || "Chat" }), headSub]), close]);
    var lu = SITE === "preview" && /^data:image\/png;base64,[A-Za-z0-9+\/=]+$/.test(String(cfg.logoPreview || "")) ? String(cfg.logoPreview) : str(cfg.logo, 200);
    if (lu.indexOf("data:") === 0 || /^https:\/\/kit\.sitefolk\.com\.au\/chat\/logos\/[a-z0-9-]+\.png\?v=\d+$/.test(lu)) {
      var li = document.createElement("img"); li.className = "lg"; li.src = lu; li.alt = ""; li.width = 40; li.height = 40;
      head.insertBefore(li, head.firstChild);
    }
    var foot = h("div", { class: "ft" }, []);
    if (cfg.credit !== false) {
      var cr = h("a", { class: "cr", href: "https://www.sitefolk.com.au/website-chat?utm_source=website-chat&utm_medium=chat-widget&utm_campaign=chat-credit&utm_content=" + encodeURIComponent(SITE), target: "_blank", rel: "noopener", "aria-label": "Chat by Sitefolk" }, [h("span", { text: "Chat by" })]);
      var lg = document.createElement("img"); lg.src = LOGO; lg.alt = ""; lg.width = 62; lg.height = 15; cr.appendChild(lg);
      foot.appendChild(cr);
    }
    if (!foot.firstChild) foot.hidden = true;
    panel = h("div", { class: "pan", role: "dialog", "aria-label": (str(cfg.name, 60) || "Site") + " chat" }, [head, bodyEl, actionsEl, foot]);
    bubble = h("button", { class: "bub", type: "button", "aria-label": "Open chat", "aria-expanded": "false", onclick: togglePanel }, [svg(ICON.chat, 24)]);
    if (cfg.label === "chat" || cfg.position === "bar") bubble.appendChild(document.createTextNode(str(cfg.bubbleText, 14) || "Chat"));
    wrap.appendChild(panel); wrap.appendChild(bubble);
    wrap.addEventListener("keydown", function (e) { if (e.key === "Escape" && isOpen) { closePanel(); } });
    shadow.appendChild(wrap);
    root.__wrap = wrap;
    document.body.appendChild(root);
    watchLift();
    // The cookie banner and the chat are never open together: opening the chat hides the
    // cookie card until the chat closes, and opening the cookie card closes the chat.
    if (window.MutationObserver) new MutationObserver(function (ms) {
      if (!isOpen) return;
      for (var i = 0; i < ms.length; i++) {
        var t = ms[i].target;
        if (t.classList && t.classList.contains("sfc-card") && !t.hidden) { closePanel(); return; }
      }
    }).observe(document.body, { attributes: true, attributeFilter: ["hidden"], subtree: true });
    if (!document.getElementById("sf-chat-page-css")) {
      var pc = document.createElement("style"); pc.id = "sf-chat-page-css";
      pc.textContent = "@media (max-width:520px){html.sf-chat-open #sfc .sfc-fab{visibility:hidden!important}}html.sf-chat-open #sfc .sfc-card,html.sf-chat-open #sfc .sfc-veil{visibility:hidden!important}";
      document.head.appendChild(pc);
    }
  }

  // Bars fixed to the bottom of the page (like a "your brief so far" bar) would cover the
  // chat button, so the button moves up above them, the same as the cookie button.
  var lift = 0, liftQ = false;
  function fixedBox(el) {
    for (var n = el, i = 0; n && n !== document.body && n !== document.documentElement && i < 8; n = n.parentElement, i++) {
      if (n === root || n.id === "sfc") return null;
      var ps = getComputedStyle(n).position;
      if (ps === "fixed" || ps === "sticky") return n;
    }
    return null;
  }
  function checkLift() {
    liftQ = false;
    if (!root || !bubble || isOpen || !document.elementsFromPoint) return;
    var r = bubble.getBoundingClientRect(); if (!r.width) return;
    var oy0 = num(cfg.offsetY, 16, 0, 200); if (window.matchMedia && matchMedia("(max-width:520px)").matches) oy0 = Math.min(oy0, 24);
    var vh = window.innerHeight, base = vh - oy0, x = r.left + r.width / 2, top = vh, hit = false;
    [base - r.height / 2, base - 4].forEach(function (y) {
      if (y < 0 || y > vh) return;
      document.elementsFromPoint(x, y).forEach(function (el) {
        if (el === root) return;
        var f = fixedBox(el); if (!f) return;
        var b = f.getBoundingClientRect();
        if (b.height > vh * 0.4 || b.bottom < base - r.height) return;
        hit = true; if (b.top < top) top = b.top;
      });
    });
    var nl = hit ? Math.max(0, Math.round(base - top + 12)) : 0;
    if (nl !== lift) { lift = nl; root.style.setProperty("--sf-lift", lift + "px"); }
  }
  function queueLift() { if (!liftQ) { liftQ = true; (window.requestAnimationFrame || setTimeout)(checkLift); } }
  function watchLift() {
    window.addEventListener("scroll", queueLift, { passive: true });
    window.addEventListener("resize", queueLift);
    document.addEventListener("transitionend", queueLift, true);
    setInterval(queueLift, 600);
    queueLift();
  }

  // A short "typing" pause before an answer, so it reads like a reply.
  var typing = false;
  function reply(text) {
    typing = true;
    var dots = h("div", { class: "m typing", "aria-label": "Typing" }, [h("i"), h("i"), h("i")]);
    bodyEl.appendChild(dots); bodyEl.scrollTop = bodyEl.scrollHeight;
    var v0 = view;
    setTimeout(function () { var here = !!dots.parentNode; if (here) dots.parentNode.removeChild(dots); typing = false; if (here && view === v0) say(text); }, Math.min(1500, 550 + text.length * 6));
  }
  // Web addresses in answers become links. The site's own pages open in the same tab (the chat carries on there).
  var URL_RE = /(https?:\/\/[^\s<>"]+|www\.[^\s<>"]+|\b[a-z0-9-]+(?:\.[a-z0-9-]+)*\.(?:com\.au|net\.au|org\.au|com|net|org|au|io|co)(?:\/[^\s<>"]*)?)/gi;
  function linked(text) {
    var out = [], last = 0, m;
    URL_RE.lastIndex = 0;
    while ((m = URL_RE.exec(text))) {
      var raw = m[0].replace(/[.,!?;:)]+$/, ""), at = m.index;
      if (/@/.test(text.slice(Math.max(0, at - 1), at))) continue;   // part of an email address
      if (at > last) out.push(document.createTextNode(text.slice(last, at)));
      var href = /^https?:/i.test(raw) ? raw : "https://" + raw, host = "";
      try { host = new URL(href).hostname.replace(/^www\./, ""); } catch (e) {}
      var own = host && host === location.hostname.replace(/^www\./, "");
      if (own) { try { var u = new URL(href); href = location.protocol + "//" + location.host + u.pathname + u.search + u.hash; } catch (e) {} }
      var a = h("a", { href: href, text: raw }); if (!own) { a.target = "_blank"; a.rel = "noopener"; }
      out.push(a); last = at + raw.length; URL_RE.lastIndex = last;
    }
    if (last < text.length) out.push(document.createTextNode(text.slice(last)));
    return out;
  }
  var log = [], SS = "sf-chat-s-" + SITE;
  function saveS() { if (preview) return; try { sessionStorage.setItem(SS, JSON.stringify({ open: isOpen, log: log.slice(-30) })); } catch (e) {} }
  function loadS() { try { return JSON.parse(sessionStorage.getItem(SS) || "null"); } catch (e) { return null; } }
  function say(text, mine) {
    var el = h("div", { class: "m" + (mine ? " me" : "") });
    if (mine) el.textContent = text; else linked(text).forEach(function (n) { el.appendChild(n); });
    bodyEl.appendChild(el); bodyEl.scrollTop = bodyEl.scrollHeight;
    log.push([text, mine ? 1 : 0]); saveS();
  }

  function status() {
    var open = inHours(), s = cfg.hours || {};
    if (open === true) return str(s.openText, 80) || "We're in now";
    if (open === false) return str(s.closedText, 80) || "We're out right now";
    return str(s.text, 80);
  }

  function homeView(restore) {
    view = "home";
    bodyEl.textContent = ""; actionsEl.textContent = "";
    headSub.textContent = status();
    log = [];
    if (restore && restore.length) restore.forEach(function (m) { say(str(m[0], 500), !!m[1]); });
    else {
      say(str(cfg.greeting, 200) || "G'day. What can we help with?");
      if (inHours() === false && cfg.hours && cfg.hours.afterText) say(str(cfg.hours.afterText, 240));
    }
    var first = bodyEl.querySelector(".m:not(.me)"), pu = safeUrl(cfg.privacyUrl);
    if (first && pu && !first.querySelector(".pl")) first.appendChild(h("span", { class: "pl" }, ["How we look after your details: ", h("a", { href: pu, target: "_blank", rel: "noopener", text: "privacy policy" }), "."]));
    var qs = h("div", { class: "qs" });
    (cfg.buttons || []).slice(0, 8).forEach(function (b) {
      qs.appendChild(h("button", { class: "q", type: "button", onclick: function () {
        if (typing) return;
        count("btn:" + str(b.id, 30)); say(str(b.label, 40), true); reply(str(b.answer, 500));
      } }, [h("span", { class: "qi" }, [svg(ICON.ask, 18)]), h("span", { text: str(b.label, 40) })]));
    });
    if ((cfg.buttons || []).length) {
      // Show three questions, then fade the rest so it is clear the list scrolls.
      var fade = function () { qs.classList.toggle("fade", qs.scrollHeight - qs.scrollTop - qs.clientHeight > 4); };
      var fit = function () {
        var all = qs.children; if (all.length <= 3) { qs.style.maxHeight = ""; fade(); return; }
        var top = qs.getBoundingClientRect().top, b3 = all[2].getBoundingClientRect().bottom;
        if (b3 > top) qs.style.maxHeight = Math.round(b3 - top + 26) + "px"; fade();
      };
      qs.addEventListener("scroll", fade);
      setTimeout(fit, 0); setTimeout(fit, 120);
      actionsEl.appendChild(qs);
    }
    var ho = cfg.handoffs || {}, row = h("div", { class: "row" }), any = false;
    if (ho.call && ho.call.on && ho.call.number) { any = true; row.appendChild(h("a", { class: "h", href: "tel:" + str(ho.call.number, 30).replace(/[^0-9+]/g, ""), onclick: function () { count("call"); } }, [svg(ICON.call, 18), "Call"])); }
    if (ho.email && ho.email.on && ho.email.address) { any = true; row.appendChild(h("a", { class: "h", href: "mailto:" + str(ho.email.address, 120), onclick: function () { count("email"); } }, [svg(ICON.mail, 18), "Email"])); }
    if (ho.form && ho.form.on && safeUrl(ho.form.url)) { any = true; row.appendChild(h("a", { class: "h", href: safeUrl(ho.form.url), onclick: function () { count("form"); } }, [svg(ICON.form, 18), "Form"])); }
    var msg = ho.message && ho.message.on;
    if (any) actionsEl.appendChild(row);
    if (msg) actionsEl.appendChild(h("button", { class: "main", type: "button", text: "Need something else?", onclick: function () { count("msgopen"); formView(); } }));
  }

  function formView() {
    var before = log.slice();
    view = "form";
    bodyEl.textContent = ""; actionsEl.textContent = "";
    headSub.textContent = "We reply " + (str((cfg.hours || {}).text, 60) || "as soon as we can");
    var ho = cfg.handoffs.message || {};
    var name = h("input", { id: "n", autocomplete: "name", maxlength: "80", required: true });
    var contact = h("input", { id: "c", type: "email", autocomplete: "email", maxlength: "120", required: true });
    var phone = h("input", { id: "p", type: "tel", autocomplete: "tel", maxlength: "30" });
    var text = h("textarea", { id: "m", maxlength: "1000", required: true });
    var hp = h("input", { class: "hp", tabindex: "-1", autocomplete: "off", "aria-hidden": "true", name: "website" });
    var err = h("div", { class: "err", role: "alert", style: "display:none" });
    var send = h("button", { class: "main", type: "submit", text: "Send message" });
    var back = h("button", { class: "sec", type: "button", text: "Back to questions", onclick: function () { homeView(before); } });
    var note = h("div", { class: "ts" }), tsTok = "";
    if (cfg.tsKey && !preview) {
      var tsGo = function () { try { window.turnstile.render(note, { sitekey: str(cfg.tsKey, 80), size: "flexible", callback: function (t) { tsTok = t; }, "expired-callback": function () { tsTok = ""; } }); } catch (e) {} };
      if (window.turnstile) tsGo(); else { var tsS = document.createElement("script"); tsS.src = "https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit"; tsS.async = true; tsS.onload = tsGo; document.head.appendChild(tsS); }
    }
    var started = Date.now();
    var form = h("form", { class: "f", novalidate: true, onsubmit: function (e) {
      e.preventDefault();
      err.style.display = "none";
      var n = name.value.trim(), c = contact.value.trim(), ph = phone.value.trim(), m = text.value.trim();
      var ok = /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(c), okP = !ph || ph.replace(/[^0-9]/g, "").length >= 8;
      if (!n || !m || !ok || !okP) { err.textContent = !n || !m ? "Please fill in your name and message." : !ok ? "Please add your email so we can reply." : "That phone number does not look right."; err.style.display = "block"; return; }
      send.disabled = true; send.textContent = "Sending...";
      if (preview) { doneView(ho, before); return; }
      var payload = JSON.stringify({ site: SITE, host: location.hostname, type: "message", name: n, email: c, phone: ph, contact: c, ts: tsTok, message: m, page: location.pathname.slice(0, 200), hp: hp.value, ms: Date.now() - started });
      fetch(cfg.log, { method: "POST", body: payload, headers: { "Content-Type": "text/plain;charset=UTF-8" } })
        .then(function (r) { return r.json(); })
        .then(function (j) {
          if (!j || !j.ok) throw new Error((j && j.error) || "fail");
          count("sent"); flush(); doneView(ho, before);
          document.dispatchEvent(new CustomEvent("sitefolk:enquiry", { detail: { kind: "chat" } }));   // for the Enquiry tracker (track.js), if the site has it
        })
        .catch(function () {
          send.disabled = false; send.textContent = "Send message";
          err.textContent = "That didn't send. Please try again, or call or email us instead."; err.style.display = "block";
        });
    } }, [
      h("div", { class: "help", text: "Leave your details and what you need, and we'll get back to you." }),
      h("div", {}, [h("label", { for: "n", text: "Your name" }), name]),
      h("div", {}, [h("label", { for: "c", text: "Your email" }), contact]),
      h("div", {}, [h("label", { for: "p", text: "Your phone (optional)" }), phone]),
      h("div", {}, [h("label", { for: "m", text: "Your message" }), text]),
      hp, err, note, send, back
    ]);
    bodyEl.appendChild(form);
    setTimeout(function () { name.focus(); }, 30);
  }

  function doneView(ho, before) {
    homeView((before || []).concat([[str(ho.thanks, 240) || "Thanks. We got your message and will be in touch.", 0]]));
  }


  function openPanel(restore) {
    if (isOpen) return;
    isOpen = true; lastFocus = document.activeElement;
    try { document.documentElement.classList.add("sf-chat-open"); } catch (e) {}
    root.__wrap.classList.add("open"); bubble.setAttribute("aria-expanded", "true");
    if (!openedAt) { openedAt = Date.now(); }
    if (!restore) count("opened");
    if (!bodyEl.firstChild) homeView(restore);
    saveS();
    if (!restore) setTimeout(function () { var x = shadow.querySelector(".x"); if (x) x.focus(); }, 30);
  }
  function closePanel() {
    if (!isOpen) return;
    isOpen = false; root.__wrap.classList.remove("open"); bubble.setAttribute("aria-expanded", "false");
    try { document.documentElement.classList.remove("sf-chat-open"); } catch (e) {}
    saveS();
    flush(); try { bubble.focus(); } catch (e) {}
    if (pending) { var p = pending; pending = null; restart(p); }
  }
  function togglePanel() { isOpen ? closePanel() : openPanel(); }
  // Any link to #chat or element with data-chat-open opens the panel
  document.addEventListener("click", function (e) {
    var t = e.target && e.target.closest && e.target.closest('a[href="#chat"],[data-chat-open]');
    if (t && cfg) { e.preventDefault(); openPanel(); }
  });

  /* ---------- load settings ---------- */
  function start(c) {
    if (!c || c.enabled === false || cfg) return;
    cfg = c; cfg.handoffs = cfg.handoffs || {};
    var go = function () {
      build();
      if (preview) { openPanel(); return; }
      var s = loadS();   // carry on where the visitor left off on the last page (this tab only)
      if (s && s.open) openPanel(s.log || []);
    };
    if (document.body) go(); else document.addEventListener("DOMContentLoaded", go);
  }
  // Newer settings arrived after the saved copy was shown: swap them in (straight away, or when the visitor closes the chat).
  var pending = null;
  function restart(j) {
    if (root && root.parentNode) root.parentNode.removeChild(root);
    root = null; cfg = null; isOpen = false;
    try { document.documentElement.classList.remove("sf-chat-open"); } catch (e) {}
    start(j);
  }
  function cached() { try { var s = localStorage.getItem(CACHE_KEY); return s ? JSON.parse(s) : null; } catch (e) { return null; } }
  // The dashboard preview hands over draft settings directly: nothing is fetched, counted or sent.
  if (window.SitefolkChatConfig && typeof window.SitefolkChatConfig === "object") { preview = true; start(window.SitefolkChatConfig); return; }
  var c0 = cached();
  if (c0) start(c0);
  fetch(KIT + "/chat/" + encodeURIComponent(SITE) + ".json", { credentials: "omit", cache: "no-cache" })
    .then(function (r) { return r.ok ? r.json() : null; })
    .then(function (j) {
      if (!j) return;
      try { localStorage.setItem(CACHE_KEY, JSON.stringify(j)); } catch (e) {}
      if (!cfg) { if (!root) start(j); return; }
      if (j.updated === cfg.updated) return;
      if (isOpen) pending = j; else restart(j);
    }).catch(function () {});
})();
