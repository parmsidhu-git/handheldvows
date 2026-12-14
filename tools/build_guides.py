"""Builds guides/<slug>/index.html, guides/index.html and sitemap.xml.
Run from the repo root:  python tools/build_guides.py
"""
import html, json, os, re, sys, datetime

sys.path.insert(0, os.path.dirname(__file__))
from guides_content import GUIDES

SITE = "https://handheldvows.com"
TODAY = datetime.date.today().isoformat()

CSS = """
:root{--ink:#141210;--paper:#fbf6ee;--soft:#5d564d;--mari:#ffb627;--rose:#f7a1bd;--line:#e4dacb;--sans:'Inter Tight',system-ui,sans-serif;--serif:'Instrument Serif',Georgia,serif}
*{box-sizing:border-box}
html,body{overflow-x:clip}
body{margin:0;background:var(--paper);color:var(--ink);font:18px/1.65 var(--sans)}
a{color:var(--ink)}
a:focus-visible{outline:3px solid var(--ink);outline-offset:3px}
.top{display:flex;align-items:center;justify-content:space-between;gap:16px;max-width:1100px;margin:0 auto;padding:18px 22px}
.logo{font-weight:700;font-size:20px;letter-spacing:-.02em;text-decoration:none}
.btn{display:inline-flex;align-items:center;min-height:48px;padding:0 22px;border-radius:999px;background:var(--ink);color:#fff;font-weight:700;text-decoration:none;font-size:16px}
.btn:hover{transform:translateY(-1px)}
main{max-width:70ch;margin:0 auto;padding:24px 22px 64px}
.crumbs{font-size:15px;color:var(--soft);margin-bottom:20px}
.crumbs a{color:var(--soft)}
h1{font-size:clamp(34px,5.5vw,52px);line-height:1.05;letter-spacing:-.035em;margin:0 0 18px;overflow-wrap:break-word}
.lede{font-size:21px;color:var(--soft);margin:0 0 28px}
h2{font-size:26px;letter-spacing:-.02em;line-height:1.15;margin:44px 0 10px}
li{margin:6px 0}
.cta{background:var(--mari);border-radius:24px;padding:28px;margin:48px 0 0}
.cta h2{margin:0 0 8px}
.cta p{margin:0 0 18px}
.more{margin-top:48px}
.more ul{padding-left:20px}
.cards{list-style:none;padding:0;display:grid;gap:16px}
.cards a{display:block;background:#fff;border:2px solid var(--line);border-radius:20px;padding:22px;text-decoration:none}
.cards a:hover{border-color:var(--ink)}
.cards b{display:block;font-size:22px;letter-spacing:-.02em;line-height:1.2;margin-bottom:6px}
.cards span{color:var(--soft);font-size:16px}
footer{border-top:2px solid var(--line);max-width:1100px;margin:0 auto;padding:28px 22px;font-size:15px;color:var(--soft);display:flex;flex-wrap:wrap;gap:8px 24px}
footer a{color:var(--soft)}
"""

HEAD = """<!DOCTYPE html>
<html lang="en-CA">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>{title}</title>
<meta name="description" content="{meta}">
<link rel="canonical" href="{url}">
<meta property="og:type" content="{ogtype}">
<meta property="og:url" content="{url}">
<meta property="og:title" content="{ogtitle}">
<meta property="og:description" content="{meta}">
<meta property="og:image" content="https://handheldvows.com/og-image.png">
<meta property="og:site_name" content="Handheld Vows">
<meta name="twitter:card" content="summary_large_image">
<meta name="theme-color" content="#ffb627">
<link rel="icon" href="/favicon.svg" type="image/svg+xml">
<link rel="icon" href="/favicon-32.png" sizes="32x32" type="image/png">
<link rel="apple-touch-icon" href="/apple-touch-icon.png">
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Inter+Tight:wght@400;600;700&display=swap" rel="stylesheet">
<script type="application/ld+json">{ld}</script>
<style>{css}</style>
<script src="/analytics.js" defer></script>
</head>
<body>
<header class="top"><a class="logo" href="/">Handheld Vows</a><a class="btn" href="/#book">Check your date</a></header>
"""

FOOT = """
<footer><a href="/">Home</a><a href="/guides/">Guides</a><a href="/#book">Packages</a><a href="/#faq">Questions</a><a href="/privacy.html">Privacy policy</a><a href="mailto:contact@handheldvows.com">contact@handheldvows.com</a></footer>
</body>
</html>
"""

CTA = """<section class="cta"><h2>Let your people film it</h2><p>We ship a 4K camcorder kit anywhere in Canada. Your guests pass it around, and our professional team makes your wedding film. From C$1,039, free shipping both ways.</p><a class="btn" href="/#book">Check your date</a></section>"""


def page(title, meta, url, ogtype, ogtitle, ld, body):
    e = html.escape
    return HEAD.format(title=e(title), meta=e(meta), url=url, ogtype=ogtype, ogtitle=e(ogtitle),
                       ld=json.dumps(ld, ensure_ascii=False), css=CSS) + body + FOOT


def crumbs_ld(items):
    return {"@type": "BreadcrumbList", "itemListElement": [
        {"@type": "ListItem", "position": i + 1, "name": n, "item": u} for i, (n, u) in enumerate(items)]}


def build():
    os.makedirs("guides", exist_ok=True)
    for g in GUIDES:
        url = f"{SITE}/guides/{g['slug']}/"
        words = len(re.sub(r"<[^>]+>", " ", g["body"]).split())
        ld = {"@context": "https://schema.org", "@graph": [
            {"@type": "Article", "headline": g["title"], "description": g["meta"], "mainEntityOfPage": url,
             "image": f"{SITE}/og-image.png", "datePublished": g.get("published", "2026-12-13"), "dateModified": TODAY,
             "wordCount": words, "inLanguage": "en-CA",
             "author": {"@type": "Organization", "name": "Handheld Vows", "url": SITE + "/"},
             "publisher": {"@type": "Organization", "name": "Handheld Vows", "logo": {"@type": "ImageObject", "url": f"{SITE}/icon-512.png"}}},
            crumbs_ld([("Home", SITE + "/"), ("Guides", SITE + "/guides/"), (g["title"], url)])]}
        others = [o for o in GUIDES if o is not g]
        more = "<nav class=\"more\" aria-label=\"More guides\"><h2>More wedding video guides</h2><ul>" + "".join(
            f'<li><a href="/guides/{o["slug"]}/">{html.escape(o["title"])}</a></li>' for o in others) + "</ul></nav>"
        body = (f'<main><nav class="crumbs" aria-label="Breadcrumb"><a href="/">Home</a> / <a href="/guides/">Guides</a></nav>'
                f'<article><h1>{html.escape(g["title"])}</h1><p class="lede">{html.escape(g["lede"])}</p>{g["body"]}</article>'
                f'{CTA}{more}</main>')
        os.makedirs(f"guides/{g['slug']}", exist_ok=True)
        with open(f"guides/{g['slug']}/index.html", "w", encoding="utf-8", newline="\n") as f:
            f.write(page(f"{g['title']} | Handheld Vows", g["meta"], url, "article", g["title"], ld, body))
        g["_words"] = words

    url = f"{SITE}/guides/"
    meta = "Practical guides to filming your own wedding: shot lists for guests, video guest book ideas and alternatives to hiring a videographer."
    ld = {"@context": "https://schema.org", "@graph": [
        {"@type": "CollectionPage", "name": "Wedding video guides", "url": url, "description": meta},
        crumbs_ld([("Home", SITE + "/"), ("Guides", url)])]}
    cards = "".join(f'<li><a href="/guides/{g["slug"]}/"><b>{html.escape(g["title"])}</b><span>{html.escape(g["meta"])}</span></a></li>' for g in GUIDES)
    body = (f'<main><nav class="crumbs" aria-label="Breadcrumb"><a href="/">Home</a></nav><h1>Wedding video guides</h1>'
            f'<p class="lede">How to get a wedding video you’ll rewatch, filmed by the people who love you.</p><ul class="cards">{cards}</ul>{CTA}</main>')
    with open("guides/index.html", "w", encoding="utf-8", newline="\n") as f:
        f.write(page("Wedding video guides | Handheld Vows", meta, url, "website", "Wedding video guides", ld, body))

    urls = [(SITE + "/", "1.0"), (SITE + "/guides/", "0.7")] + [(f"{SITE}/guides/{g['slug']}/", "0.8") for g in GUIDES] + [(SITE + "/privacy.html", "0.2")]
    sm = '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' + "".join(
        f"  <url><loc>{u}</loc><lastmod>{TODAY}</lastmod><priority>{p}</priority></url>\n" for u, p in urls) + "</urlset>\n"
    with open("sitemap.xml", "w", encoding="utf-8", newline="\n") as f:
        f.write(sm)
    for g in GUIDES:
        print(g["slug"], g["_words"], "words")


if __name__ == "__main__":
    build()
