# Sitefolk Consent

A reusable cookie consent banner for Sitefolk client sites. One script, no dependencies, about 22 KB minified (the Sitefolk logo is built in). Version 1.0.0, December 2026.

## What it does

- **Opt-in for everyone.** Nothing optional runs until the visitor says yes. This is the strictest model (EU/UK GDPR and ePrivacy/PECR, Brazil LGPD and similar), so one setup works wherever visitors come from, with no location detection needed.
- **Accept and Reject side by side** on the first screen, same size and same style, plus Customise. No pre-ticked boxes. Closing, scrolling or pressing Esc never counts as consent.
- **Four categories:** Strictly necessary (always on), Functional, Analytics, Marketing. You can rename them or add your own.
- **Global Privacy Control:** if the visitor's browser sends a GPC signal, marketing stays off (opting them out of sale/sharing for US state laws) and the banner says the signal was honoured.
- **Google Consent Mode v2:** sets all four required signals (ad_storage, ad_user_data, ad_personalization, analytics_storage) to denied before Google tags load, then updates them on choice.
- **Blocks scripts and embeds** until their category is allowed, then runs them straight away without a reload.
- **Change or withdraw any time:** a small cookie button stays in the corner, and any `#cookie-settings` link reopens preferences. Withdrawing reloads the page so already-running scripts stop.
- **Proof of consent:** each choice is stored with a consent ID, timestamp, policy version, method and GPC status. The ID is shown in the preferences panel. Optional server logging (`logEndpoint`).
- **Re-asks** after `lifetimeDays` (default 180) or when you bump `version`.
- **Accessible:** real buttons and labelled switches, keyboard friendly, focus handled, reduced motion respected.
- **"Made by Sitefolk"** with the logo at the bottom of both panels, linking to the Sitefolk LinkedIn page.

## Install (any site)

Paste this as the **first thing in the `<head>`**, before Google Analytics, Meta Pixel and so on:

```html
<script>
  window.SitefolkConsentConfig = {
    siteName: "Client Name",
    policyUrl: "/privacy",
    cookiePolicyUrl: "/cookies",
    version: "1",
    theme: { accent: "#2F6FB3", background: "#FFFFFF", font: "inherit", headingFont: "inherit" }
  };
</script>
<script src="https://cdn.jsdelivr.net/gh/sitefolk/consent@1/sitefolk-consent.min.js"></script>
```

Hosting: the script lives in this repo (github.com/sitefolk/consent) and is served free by jsDelivr, which minifies it automatically. Sites load `@1`, which always serves the newest 1.x release, so every site updates itself when a new release is published. jsDelivr refreshes within about 12 hours (purge the cache to make it immediate), and a visitor's browser may keep its copy for up to 7 days. A breaking change should be released as 2.0.0, which no site picks up until its address is changed to `@2`.

To release a change: edit `sitefolk-consent.js`, bump the version in the file header and `api.version`, test it, create a new GitHub release tagged with the new version (for example `v1.1.0`), then purge the cache by opening https://purge.jsdelivr.net/gh/sitefolk/consent@1/sitefolk-consent.min.js

### Squarespace

1. **Pages > Custom Code > Code Injection > Header:** paste the snippet above.
2. **Website Tools > Cookies & Visitor Data:** turn the Squarespace cookie banner **off** (so there aren't two), and turn **Disable Analytics Cookies on**. Squarespace has no consent API, so its own analytics cookies can't wait for consent: they have to stay off. Use Google Analytics through this banner if the client needs analytics.
3. Add a "Cookie settings" link to the footer pointing to `#cookie-settings`.
4. Wrap any third-party tags (see below).

## Blocking scripts and embeds

Change `type` to `text/plain` and add the category:

```html
<!-- Google Analytics -->
<script type="text/plain" data-consent="analytics" async src="https://www.googletagmanager.com/gtag/js?id=G-XXXX"></script>
<script type="text/plain" data-consent="analytics">
  window.dataLayer = window.dataLayer || [];
  function gtag(){dataLayer.push(arguments);}
  gtag('js', new Date()); gtag('config', 'G-XXXX');
</script>

<!-- Meta Pixel -->
<script type="text/plain" data-consent="marketing"> ...pixel code... </script>

<!-- YouTube / Maps embed -->
<iframe data-consent="functional" data-src="https://www.youtube-nocookie.com/embed/VIDEO_ID" width="560" height="315"></iframe>
```

With Google Consent Mode v2 you *can* load gtag normally (not blocked), since Google respects the denied default. Blocking it is stricter and is the safer default.

## Config reference

| Option | Default | Notes |
|---|---|---|
| `siteName` | page title | |
| `policyUrl` | `/privacy` | Shown on both panels |
| `cookiePolicyUrl` | none | Optional second link |
| `version` | `"1"` | Bump to re-ask everyone after changing the policy or categories |
| `lifetimeDays` | `180` | Re-ask after this long. Keep under 13 months |
| `categories` | 4 standard | `{ key: { label, description, required } }` |
| `position` | `bottom-left` | `bottom-right` or `bottom` (full-width bar) |
| `showFloatingButton` | `true` | Corner button to reopen preferences |
| `googleConsentMode` | `true` | |
| `logEndpoint` | none | URL that receives a JSON POST of each consent record |
| `cookieDomain` | current host | e.g. `.example.com` to share across subdomains |
| `madeBy` / `madeByUrl` | on / Sitefolk LinkedIn (au.linkedin.com/company/thesitefolk) | |
| `theme` | | `background, text, muted, accent, accentText, border, radius, font, headingFont` |
| `text` | English | Override any label or paragraph, or translate |

JS API: `SitefolkConsent.open()`, `.acceptAll()`, `.rejectAll()`, `.get()`, `.has("analytics")`, `.reset()`, `.gpc`.
Event: `document.addEventListener("sitefolk:consent", e => ...)`. A `sitefolk_consent_update` event is also pushed to the dataLayer for Tag Manager.

## Each new site: checklist

- [ ] List every cookie and third-party tool the site uses, and put each in a category.
- [ ] Wrap every non-essential script and embed with `data-consent`.
- [ ] Privacy policy (and cookie policy) pages exist and name those tools, and the links in the config point to them.
- [ ] Squarespace: native banner off, Disable Analytics Cookies on.
- [ ] Footer has a `#cookie-settings` link.
- [ ] Test in a private window: no optional cookies before choosing (DevTools > Application > Cookies), Reject leaves them off, Accept turns them on, the corner button reopens preferences.
- [ ] Google tags: check Consent Mode in Tag Assistant.
- [ ] Ads or US targeting: add a "Do Not Sell or Share My Personal Information" footer link pointing to `#cookie-settings`.

## Limits

- The banner controls what you wrap. Platform cookies it can't see (Squarespace analytics, embedded forms from other services) must be switched off or wrapped.
- Records are stored in the visitor's browser. For a central audit log, set `logEndpoint` to something that stores them (a simple serverless function or form endpoint).
- This follows the main published rules (EDPB/CNIL guidance, CCPA 2026 regulations, Google's requirements), but it isn't legal advice. Clients with large EU audiences, ad spend or sensitive data should have their privacy policy checked by a lawyer.

## Footer credit logo

A shared copy of the Sitefolk wordmark lives in this repo as `sitefolk-logo.png` (240 x 59, coral on transparent). Use it for the "Made by Sitefolk" credit in client site footers so every site points at one file:

```html
<a href="https://au.linkedin.com/company/thesitefolk" target="_blank" rel="noopener" aria-label="Website made by Sitefolk" style="display:inline-flex;align-items:center;gap:8px">Made by <img src="https://cdn.jsdelivr.net/gh/sitefolk/consent@main/sitefolk-logo.png" alt="Sitefolk" width="62" height="15" style="display:block;width:62px;height:auto"></a>
```

The address uses `@main`, so replacing the file here updates every site (jsDelivr refreshes within about 12 hours; purge https://purge.jsdelivr.net/gh/sitefolk/consent@main/sitefolk-logo.png to make it immediate). On sites using the corner cookie button, give the footer extra bottom padding on phones (about 96px) so the button doesn't cover the credit.
