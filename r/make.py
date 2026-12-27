#!/usr/bin/env python3
"""Builds each client's review link page and QR code. Run: pip install segno && python3 r/make.py
Add a client to CLIENTS, run it, and commit the r/ folder.
slug     the kit folder, also the slug in the ReviewLinks tab of "Client dashboard data"
address  the short address on the client's own website (a URL mapping there sends it to /r/<slug>/)
google   the review link from the client's Google Business Profile (Ask for reviews)"""
import html, json, pathlib, segno

API = 'https://script.google.com/macros/s/AKfycbwaBwG3bnQPT46T_uwIY_l6dx1XrWKfWHzh712x5tTmcVTkCJ-MBiTQAXbH0VgNcD7iPQ/exec'
CLIENTS = [
    {'slug': 'lush-lawns-gardens', 'name': 'Lush Lawns & Gardens', 'address': 'https://www.lushlawns.com.au/review',
     'google': 'https://g.page/r/Ca5Rr9h-mWo_EBM/review', 'bg': '#0A2513', 'button': '#8CE600', 'ink': '#0A2513'},
    # Not in our Google account: this is Google's public review link for the listing (its place ID)
    {'slug': 'wm-crane-hire', 'name': 'WM Crane Hire', 'address': 'https://www.wmcranehire.com.au/review',
     'google': 'https://search.google.com/local/writereview?placeid=ChIJyaDnE68QE2sR0frxMAjbdCg', 'bg': '#0B0B0C', 'button': '#FFC20E', 'ink': '#0B0B0C'},
    # The older Sitefolk listing that already has the reviews, not the newer unverified one in the accounts@ login
    {'slug': 'sitefolk', 'name': 'Sitefolk', 'address': 'https://www.sitefolk.com.au/review',
     'google': 'https://search.google.com/local/writereview?placeid=ChIJbXCz9VSxEmsRbs9DUfM81AI', 'bg': '#14261C', 'button': '#FB5B5C', 'ink': '#14211A'},
]
PAGE = '''<!doctype html>
<html lang="en-AU">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex, nofollow">
<title>Review {name}</title>
<script>
/* Counts the visit (no personal details), then goes straight to Google. */
(function () {{
  try {{ navigator.sendBeacon({api}, JSON.stringify({{action: 'reviewOpen', slug: {slug}}})); }} catch (e) {{}}
  location.replace({google});
}})();
</script>
<noscript><meta http-equiv="refresh" content="0;url={ghtml}"></noscript>
<style>
body{{margin:0;min-height:100vh;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:20px;padding:24px;box-sizing:border-box;background:{bg};color:#fff;font:18px/1.5 system-ui,sans-serif;text-align:center}}
a{{background:{button};color:{ink};font-weight:600;text-decoration:none;border-radius:999px;padding:14px 26px}}
</style>
</head>
<body>
<p>Opening Google to review {name}.</p>
<a href="{ghtml}">Open Google</a>
</body>
</html>
'''
here = pathlib.Path(__file__).parent
for c in CLIENTS:
    d = here / c['slug']; d.mkdir(exist_ok=True)
    (d / 'index.html').write_text(PAGE.format(name=html.escape(c['name']), api=json.dumps(API), slug=json.dumps(c['slug']),
        google=json.dumps(c['google']), ghtml=html.escape(c['google']), bg=c['bg'], button=c['button'], ink=c['ink']))
    segno.make(c['address'], error='q').save(str(d / 'qr.svg'), scale=10, border=4, dark='#000000', light='#ffffff')
    print('made', d)
