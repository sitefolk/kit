# Sitefolk kit

Public web tools loaded by Sitefolk websites, served at **https://kit.sitefolk.com.au** (GitHub Pages from this repo).

Nothing private lives here: no client data, keys or passwords. Each site's settings file is written by the Sitefolk Consent dashboard (consent.sitefolk.com.au, private repo sitefolk/consent).

| Path | What it is |
|---|---|
| `v1/consent.js` | Sitefolk Consent banner, version 1.x |
| `v1/chat.js` | Sitefolk Chatbox: scripted chat button. Install: `<script src="https://kit.sitefolk.com.au/v1/chat.js" data-site="SITE-ID" defer></script>` in Code Injection Footer |
| `chat/<site-id>.json` | One chat settings file per site (look, buttons, hand-offs, hours). Published from chat.sitefolk.com.au, do not edit by hand. The client's message email is never in here |
| `r/<slug>/` | Review helper: a client's review link page (counts the visit, then opens their Google review page), its QR code and printable card. Made by `r/make.py`; the client's own `/review` address points here |
| `v1/track.js` | Sitefolk Enquiry tracker: anonymous counts of forms, chats, call taps and email taps. Install: `<script src="https://kit.sitefolk.com.au/v1/track.js" data-site="SITE-ID" defer></script>` in Code Injection Footer |
| `v1/year.js` | Keeps the footer copyright year current. Install: `<script src="https://kit.sitefolk.com.au/v1/year.js" defer></script>` in Code Injection Footer |
| `sites/<site-id>.json` | One settings file per site: look, wording, categories, tracker address. Published from the dashboard, do not edit by hand |
| `brand/site-by-sitefolk.svg` | The coral Sitefolk logo for client footer credits. One central file: replace it and every site updates |
| `brand/credit.css` | Styles for the footer credit, including the `match` switch |
| `index.html` | The kit's front page: lists the tools and links to each test page (noindex). Replaces the old redirect to the Sitefolk lock page |
| `test/footer-credit.html` | Test page for the footer credit (noindex) |
| `test/chat.html` | Test page for the chat button (noindex) |
| `test/track.html` | Test page for the enquiry tracker (noindex) |
| `test/year.html` | Test page for the copyright year (noindex) |
| `sitefolk-logo.png` | Older PNG wordmark, kept so nothing that points at it breaks. Use `brand/` for new work |

## Sitefolk Consent

A cookie consent banner for Sitefolk client sites. One script, no dependencies.

- **Opt-in for everyone.** Nothing optional runs until the visitor says yes (the strictest model: EU/UK GDPR, ePrivacy/PECR, LGPD), so one setup works wherever visitors come from.
- **Accept and Reject side by side**, same size and style, plus Customise. No pre-ticked boxes. Closing, scrolling or pressing Esc never counts as consent.
- **Four categories:** Strictly necessary (always on), Functional, Analytics, Marketing. Editable per site in the dashboard.
- **Global Privacy Control** honoured as an opt-out of marketing, and the banner says so.
- **Google Consent Mode v2:** all signals denied before Google tags load, updated on choice.
- **Blocks scripts and embeds** until their category is allowed, including embeds added after the page loads.
- **Change or withdraw any time** with the corner button or any `#cookie-settings` link. The corner button's side (same as the banner, left or right) and its distance from the side and bottom are set per site. If the button is turned off, the site must have a `#cookie-settings` link in the footer on every page. Withdrawing reloads the page.
- **Proof of consent:** each choice gets a consent ID and is sent to the Sitefolk tracker with the date, choices, page and browser type. No names, emails or IP addresses are stored.
- **Styles:** corner card (left or right), full-width bottom bar, or centred pop-up with a dimmed page behind it. Colours, corner roundness, button shape and every line of text are set per site. Fonts always follow the site. Policy links sit inside the message ("Read our privacy policy."), so visitors see them before choosing.

### Install (any site)

Paste this as the **first thing in the `<head>`**, before Google Analytics, Meta Pixel and so on. Replace `SITE-ID` with the site's id from the dashboard:

```html
<script src="https://kit.sitefolk.com.au/v1/consent.js" data-site="SITE-ID"></script>
```

That's all. The look and wording come from the dashboard. The first visit waits up to about a quarter of a second for the settings file; later visits start instantly from a saved copy and pick up new settings on the next page.

### Squarespace

1. **Pages > Custom Code > Code Injection > Header:** paste the line above. Needs a plan that allows custom code.
2. **Website Tools > Cookies & Visitor Data:** turn the Squarespace cookie banner **off** (so there aren't two), and turn **Disable Analytics Cookies on**. Squarespace has no consent API, so its own analytics cookies can't wait for consent.
3. Add a "Cookie settings" link to the footer pointing to `#cookie-settings`.
4. Wrap any third-party tags (below).

### Blocking scripts and embeds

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

### Settings file (`sites/<site-id>.json`)

```json
{
  "site": "sitefolk",
  "name": "Sitefolk",
  "updated": "2026-12-09T08:00:00Z",
  "log": "https://script.google.com/macros/s/.../exec",
  "config": {
    "policyUrl": "/privacy", "cookiePolicyUrl": "", "version": "1", "lifetimeDays": 180,
    "position": "bottom-left", "backdrop": true, "showFloatingButton": true,
    "theme": { "background": "#FFFFFF", "text": "#2B2A33", "muted": "#5E5866", "accent": "#FB5B5C", "accentText": "#FFFFFF",
               "border": "#E6DED6", "radius": "20px", "buttonRadius": "999px" },
    "text": { "title": "Your privacy, your choice" },
    "categories": { }
  }
}
```

`position`: `bottom-left`, `bottom-right`, `bottom` (full-width bar) or `center` (pop-up). Bumping `version` re-asks every visitor. Leaving `categories` empty uses the four standard ones.

An inline `window.SitefolkConsentConfig = { ... }` before the script still works, as a fallback if the settings file can't load.

JS API: `SitefolkConsent.open()`, `.acceptAll()`, `.rejectAll()`, `.get()`, `.has("analytics")`, `.reset()`, `.gpc`, `.site`.
Event: `document.addEventListener("sitefolk:consent", e => ...)`. A `sitefolk_consent_update` event is also pushed to the dataLayer for Tag Manager.

### Releasing a change

`v1/consent.js` is live on every site as soon as it is pushed to `main` (GitHub Pages caches for about 10 minutes). Test on the Sitefolk trial site before pushing. A breaking change goes in a new `v2/` folder, which no site picks up until its install line is changed.

### Each new site: checklist

- [ ] Add the site in the dashboard, set its look and wording, publish.
- [ ] List every cookie and third-party tool the site uses, and put each in a category.
- [ ] Wrap every non-essential script and embed with `data-consent`.
- [ ] Privacy policy (and cookie policy) pages exist and name those tools.
- [ ] Squarespace: native banner off, Disable Analytics Cookies on.
- [ ] Footer has a `#cookie-settings` link.
- [ ] Test in a private window: no optional cookies before choosing, Reject leaves them off, Accept turns them on, the corner button reopens preferences, a record appears in the dashboard.
- [ ] Ads or US targeting: add a "Do Not Sell or Share My Personal Information" footer link pointing to `#cookie-settings`.

### Limits

- The banner controls what you wrap. Platform cookies it can't see (Squarespace analytics, embedded forms from other services) must be switched off or wrapped.
- This follows the main published rules (EDPB/CNIL guidance, CCPA regulations, Google's requirements), but it isn't legal advice. Clients with large EU audiences, ad spend or sensitive data should have their privacy policy checked by a lawyer.

## Sitefolk Enquiry tracker

Counts go to the Chatbox data Sheet (Counts tab) as `enq:<kind>:<source>`, by site and month. The site needs a row in the Chatbox Sites tab with the same id and its domains, even if it has no chat.

- **Kinds:** `form`, `chat`, `call`, `mail`. **Sources:** `google`, `listing`, `instagram`, `facebook`, `other`, `direct`, `private`.
- **Consent:** every enquiry is counted. The source is only read and kept once Analytics is allowed, in `sessionStorage` (`sf_source`), until the tab closes. Before that it is sent as `private`.
- **Forms** count when Squarespace shows the form was sent, not when Send is pressed.
- **Tag links** on the Google listing and social profiles: `?utm_source=google-listing`, `?utm_source=instagram`, `?utm_source=facebook`.
- **Our own visits:** open the site once with `?sf-test=on` to leave that browser out, `?sf-test=off` to undo. The Squarespace editor and automated browsers are left out already.
- **Before turning it on for a site:** update the privacy and cookie policies and the consent wording, and raise the policy version.
- **Test page:** `test/track.html`. Nothing there is sent.

## Footer credit logo

`sitefolk-logo.png` (240 x 59, coral on transparent) for the "Made by Sitefolk" credit in client site footers:

```html
<a href="https://au.linkedin.com/company/thesitefolk" target="_blank" rel="noopener" aria-label="Website made by Sitefolk" style="display:inline-flex;align-items:center;gap:8px">Made by <img src="https://kit.sitefolk.com.au/sitefolk-logo.png" alt="Sitefolk" width="62" height="15" style="display:block;width:62px;height:auto"></a>
```

On sites using the corner cookie button, give the footer extra bottom padding on phones (about 96px) so the button doesn't cover the credit.

## Footer credit

The Sitefolk logo at the bottom of client websites, linked to sitefolk.com.au. Logo only, coral by default, 100px wide. Screen readers hear "Site by Sitefolk".

Paste into a code block in the site footer (once, not on every page). No script, so it works on any plan:

```html
<link rel="stylesheet" href="https://kit.sitefolk.com.au/brand/credit.css">
<a class="sitefolk-credit" href="https://sitefolk.com.au"><img src="https://kit.sitefolk.com.au/brand/site-by-sitefolk.svg" alt="Site by Sitefolk" width="100" height="24"></a>
```

For a red, coral or pink footer, use `class="sitefolk-credit match"`: the logo then takes the footer's text colour. Browsers that can't do this show the coral logo.

To change the logo everywhere, replace `brand/site-by-sitefolk.svg` (keep the same name and an 850 by 200 shape). Sites pick it up within about 10 minutes, or when their visitors' browsers refresh it. Ask the client first if they would rather not have the credit.
