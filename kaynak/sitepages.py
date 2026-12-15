# -*- coding: utf-8 -*-
"""Blog and CV pages for both languages. Usage: python3 sitepages.py OUT_DIR"""
import json, os, sys, html
import markdown

HERE = os.path.dirname(os.path.abspath(__file__))
GH = "https://github.com/ayhanblt/"

L = {
 "tr": dict(lang="tr", pre="", other="en/", other_label="EN", home="Ana sayfa", blog="Blog", cv="CV",
            blog_title="Blog", blog_kicker="Yazılar",
            blog_lead="Yazılım, tasarım ve AI kodlama ajanları üzerine denemeler ve notlar. Şu an çoğu yazı AI Günlükleri serisinden.",
            read="Yazıyı oku →", soon="Yakında", series_name="AI Günlükleri",
            series_lead="Bir coding-agent harness'ı veya çalışma yöntemi hangi görevde, hangi koşulda, neye mal olarak daha iyi kullanılabilir? Her bölüm bir deney, bir yazı.",
            series="<b>9 bölüm</b> · 01–04 yayında · 05 yakında", other_posts="Diğer yazılar", series_label="Seri",
            report="Tablolar, ham veriler ve yöntem için tam rapor:", report_file="RAPOR.md",
            repo="Depo", all_posts="← Tüm yazılar", prev="← Önceki", next="Sonraki →", part="Bölüm"),
 "en": dict(lang="en", pre="en/", other="", other_label="TR", home="Home", blog="Blog", cv="CV",
            blog_title="Blog", blog_kicker="Writing",
            blog_lead="Essays and notes on software, design and AI coding agents. Most posts right now come from the AI Diaries series.",
            read="Read the post →", soon="Coming soon", series_name="AI Diaries",
            series_lead="Which coding-agent harness or way of working fits which task, under which conditions, at what cost? One experiment and one write-up per part.",
            series="<b>9 parts</b> · 01–04 published · 05 coming soon", other_posts="Other posts", series_label="Series",
            report="Full report with tables, raw data and method:", report_file="REPORT.md",
            repo="Repo", all_posts="← All posts", prev="← Previous", next="Next →", part="Part"),
}

def page(lg, depth, title, desc, body, current, other_path, banner=None, wide=False):
    up = "../" * depth
    root = up  # path back to this language's root
    lang_root = up + ("../" if lg["lang"] == "en" else "")  # site root
    other = lang_root + lg["other"] + other_path
    cur = lambda k: ' aria-current="page"' if current == k else ""
    ban = '<div class="banner"><img src="%simg/%s" alt=""></div>' % (lang_root, banner) if banner else ""
    return f'''<!DOCTYPE html>
<html lang="{lg["lang"]}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>{html.escape(title)}</title>
<meta name="description" content="{html.escape(desc)}">
<link rel="stylesheet" href="{lang_root}assets/site.css">
</head>
<body>
<nav class="nav">
<a class="logo" href="{root or './'}">ayhan<span>.</span></a>
<span class="links">
<a href="{root}blog/"{cur("blog")}>{lg["blog"]}</a>
<a href="{root}cv/"{cur("cv")}>{lg["cv"]}</a>
<a class="lang" href="{other}">{lg["other_label"]}</a>
</span>
</nav>
{ban}
<main class="wrap{' wide' if wide else ''}">
{body}
</main>
</body>
</html>
'''

def blog(out, lgk, posts):
    lg = L[lgk]
    base = os.path.join(out, lg["pre"], "blog")
    def card(p):
        t = p[lgk]
        if p["status"] == "done":
            return f'<li><a class="post" href="{p["slug"]}/"><span class="no">{p["no"]}</span><h2>{t["title"]}</h2><p>{t["summary"]}</p><span class="more">{lg["read"]}</span></a></li>'
        return f'<li><div class="post soon"><span class="no">{p["no"]}</span><h2>{t["title"]}</h2><p>{t["summary"]}</p><span class="more">{lg["soon"]}</span></div></li>'
    ser = [p for p in posts if p.get("series") == "ai"]
    oth = [p for p in posts if p.get("series") != "ai"]
    body = f'''<header class="head"><div class="kicker">{lg["blog_kicker"]}</div><h1>{lg["blog_title"]}</h1><p class="lead">{lg["blog_lead"]}</p></header>
<section class="serie"><div class="serie-head"><span class="tag">{lg["series_label"]}</span><h2>{lg["series_name"]}</h2><p>{lg["series_lead"]}</p><p class="series">{lg["series"]}</p></div>
<ul class="list">
{"".join(card(p) for p in ser)}
</ul></section>'''
    if oth:
        body += f'''<section class="serie"><div class="serie-head"><h2>{lg["other_posts"]}</h2></div><ul class="list">{"".join(card(p) for p in oth)}</ul></section>'''
    os.makedirs(base, exist_ok=True)
    open(os.path.join(base, "index.html"), "w").write(page(lg, 1, "Blog · Ayhan Bulut", lg["blog_lead"], body, "blog", "blog/", banner="6-kutuphane.svg"))
    done = [p for p in posts if p["status"] == "done"]
    for i, p in enumerate(done):
        t = p[lgk]
        md = open(os.path.join(HERE, "posts", lgk, p["slug"] + ".md")).read()
        art = markdown.markdown(md, extensions=["extra"])
        prev = f'<a href="../{done[i-1]["slug"]}/">{lg["prev"]}</a>' if i > 0 else f'<a href="../">{lg["all_posts"]}</a>'
        nxt = f'<a href="../{done[i+1]["slug"]}/">{lg["next"]}</a>' if i < len(done) - 1 else f'<a href="../">{lg["all_posts"]}</a>'
        rep = f'{GH}{p["repo"]}/blob/{p.get("branch", "main")}/{lg["report_file"]}'
        body = f'''<header class="head" style="margin-top:28px"><div class="kicker">{(lg["series_name"] + " · " + lg["part"] + " " + p["no"]) if p.get("series") == "ai" else lg["blog_kicker"]}</div><h1>{t["title"]}</h1>
<div class="meta"><a class="chip" href="../">{lg["all_posts"]}</a><a class="chip" href="{GH}{p["repo"]}">{lg["repo"]}: {p["repo"]}</a></div></header>
<article class="paper article">
{art}
<p class="report">{lg["report"]} <a href="{rep}">{p["repo"]} · {lg["report_file"]}</a></p>
</article>
<div class="foot">{prev}{nxt}</div>'''
        d = os.path.join(base, p["slug"])
        os.makedirs(d, exist_ok=True)
        open(os.path.join(d, "index.html"), "w").write(page(lg, 2, t["title"] + " · Ayhan Bulut", t["summary"], body, "blog", "blog/" + p["slug"] + "/"))

from cvdata import CV, LI, MAIL, GHL

def cv(out, lgk):
    lg, c = L[lgk], CV[lgk]
    side = "".join("<h2>%s</h2>%s" % (h, x) for h, x in c["side"])
    main = "".join("<h2>%s</h2>%s" % (h, x) for h, x in c["sections"])
    body = f'''<header class="head" style="margin-top:28px"><div class="kicker">{c["kicker"]}</div><h1>{c["h1"]}</h1><p class="lead">{c["lead"]}</p>
<div class="contact noprint"><a class="btn" href="{LI}">LinkedIn</a><a class="btn alt" href="{GHL}">GitHub</a><a class="btn alt" href="{MAIL}">{c["mail"]}</a><button class="btn alt" type="button" onclick="print()">{c["print"]}</button></div></header>
<section class="paper cv"><div class="cvgrid"><aside>{side}</aside><div>{main}</div></div></section>'''
    d = os.path.join(out, lg["pre"], "cv")
    os.makedirs(d, exist_ok=True)
    open(os.path.join(d, "index.html"), "w").write(page(lg, 1, c["title"], c["lead"], body, "cv", "cv/", wide=True))

if __name__ == "__main__":
    out = sys.argv[1]
    posts = json.load(open(os.path.join(HERE, "posts", "posts.json")))
    for k in ("tr", "en"):
        blog(out, k, posts)
        cv(out, k)
    os.makedirs(os.path.join(out, "assets"), exist_ok=True)
    open(os.path.join(out, "assets", "site.css"), "w").write(open(os.path.join(HERE, "site.css")).read())
    print("pages ok")
