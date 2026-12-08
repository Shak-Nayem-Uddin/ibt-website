"""Pre-render key pages as static HTML for search engines and link previews.

Usage (from the repo root):  python tools/prerender.py
Needs: pip install playwright && playwright install chromium   (or set CHROME=/path/to/chrome)
Writes <route>/index.html for each route in ROUTES, plus sitemap.xml and robots.txt.
Each static page shows the real content immediately, then the normal site takes over
(the address changes to /#route). Re-run after content changes that matter for search.
"""
import base64, hashlib
import asyncio, functools, http.server, json, os, re, threading
from datetime import date
from pathlib import Path
from playwright.async_api import async_playwright

ROOT = Path(__file__).resolve().parent.parent
SITE = "https://shak-nayem-uddin.github.io/ibt-website/"
BASE_PATH = "/ibt-website/"
ROUTES = ["about", "mission", "history", "governance", "chairman", "sister-concerns", "programs", "documentaries", "activity-welfare", "welfare-winter", "welfare-iftar", "welfare-relief", "welfare-qurbani", "welfare-medical", "welfare-july", "welfare-scholarship", "welfare-trees", "activities", "projects", "project-ibjmc", "tour", "future",
          "institutions", "inst-kulliyatul-quran", "funds", "donate", "transparency", "publications", "news", "register",
          "reg-get-together-2026", "ask", "quran", "prayer", "media", "contact", "privacy", "terms"]
PORT = 8790
# every page the site has (detail pages included), minus addresses that only forward elsewhere
ROUTEJS = """() => { var C = IBT.getContent(), skip = ['home','project','inst','init','newsItem','reg','fund','notfound','admin','live','initiatives','welfare','projects-old'];
  var r = Object.keys(IBT.P).filter(k => skip.indexOf(k) < 0);
  (C.institutions||[]).forEach(i => r.push('inst-'+i.id)); (C.projects||[]).forEach(i => r.push('project-'+i.id)); (C.initiatives||[]).forEach(i => r.push('init-'+i.id));
  (C.funds||[]).forEach(i => r.push('fund-'+i.id)); (C.registrations||[]).forEach(i => r.push('reg-'+i.id)); (C.news||[]).forEach(i => r.push('news-'+i.id));
  var fwd = ['init-welfare','init-community','init-research','init-dawah'];
  return r.filter((x, i) => r.indexOf(x) === i && fwd.indexOf(x) < 0); }"""

def pathlinks(html):
    """search engines do not follow #hash links; in the static copy each page link becomes a real address"""
    return re.sub(r'href="#([a-z0-9-]+)"', lambda m: 'href="' + (m.group(1) + "/" if m.group(1) in ROUTES else ("./" if m.group(1) == "home" else "#" + m.group(1))) + '"', html)

def lazyimgs(html):
    """images below the first screen load only when the reader gets near them"""
    k = [0]
    def f(m):
        k[0] += 1; t = m.group(0)
        if k[0] <= 2 or "loading=" in t: return t
        return t[:-1].rstrip("/") + ' loading="lazy" decoding="async">'
    return re.sub(r"<img\b[^>]*>", f, html)

def serve():
    h = functools.partial(http.server.SimpleHTTPRequestHandler, directory=str(ROOT))
    http.server.SimpleHTTPRequestHandler.log_message = lambda *a: None
    http.server.ThreadingHTTPServer(("127.0.0.1", PORT), h).serve_forever()

async def main():
    threading.Thread(target=serve, daemon=True).start()
    tpl = (ROOT / "index.html").read_text(encoding="utf-8")
    async with async_playwright() as p:
        kw = {"executable_path": os.environ["CHROME"]} if os.environ.get("CHROME") else {}
        b = await p.chromium.launch(**kw)
        ctx = await b.new_context(viewport={"width": 1366, "height": 900})
        async def block(r):
            if r.request.url.startswith("http://127.0.0.1"): return await r.continue_()
            return await r.fulfill(status=204, body="")
        await ctx.route("**/*", block)
        pg = await ctx.new_page()
        await pg.goto(f"http://127.0.0.1:{PORT}/index.html")
        await pg.evaluate("localStorage.setItem('ibt_lang','bn');localStorage.setItem('ibt_theme','light')")
        global ROUTES
        await pg.reload(); await pg.wait_for_timeout(2000)
        ROUTES = await pg.evaluate(ROUTEJS)
        print(len(ROUTES), "routes")
        for route in ROUTES:
            await pg.goto(f"http://127.0.0.1:{PORT}/index.html#{route}"); await pg.reload(); await pg.wait_for_timeout(2200)
            data = await pg.evaluate("""() => { document.querySelectorAll('#main .rv').forEach(e => e.classList.add('in'));
                document.querySelectorAll('#main [data-cd],#main [data-pt-next],#main #ptNext [data-n],#main #ptNext [data-loc],#main #ptNext [data-hijri]').forEach(e => e.textContent = '—'); document.querySelectorAll('#main #ptList,#main #ptWeek,#main [data-pt-times],#main #ptSet,#main .countdown').forEach(e => e.innerHTML = '');
                const m = n => (document.querySelector(n) || {}).content || '';
                return { title: document.title, desc: m('meta[name="description"]'), img: m('meta[property="og:image"]'), main: document.querySelector('#main').innerHTML }; }""")
            url = SITE + route + "/"
            img = data["img"] if data["img"].startswith("https://") else SITE + "img/og-cover.jpg"
            html = tpl
            html = html.replace("<head>", f'<head>\n<base href="{BASE_PATH}">', 1)
            html = re.sub(r"<title>.*?</title>", "<title>" + data["title"].replace("&", "&amp;").replace("<", "&lt;") + "</title>", html, 1, re.S)
            esc = lambda s: s.replace("&", "&amp;").replace('"', "&quot;").replace("<", "&lt;")
            html = re.sub(r'<meta name="description" content="[^"]*">', f'<meta name="description" content="{esc(data["desc"])}">', html, 1)
            html = re.sub(r'<meta property="og:title" content="[^"]*">', f'<meta property="og:title" content="{esc(data["title"])}">', html, 1)
            html = re.sub(r'<meta property="og:description" content="[^"]*">', f'<meta property="og:description" content="{esc(data["desc"])}">', html, 1)
            html = re.sub(r'<meta property="og:url" content="[^"]*">', f'<meta property="og:url" content="{url}">', html, 1)
            html = re.sub(r'<meta property="og:image" content="[^"]*">', f'<meta property="og:image" content="{esc(img)}">', html, 1)
            html = re.sub(r'<link rel="canonical" href="[^"]*">', f'<link rel="canonical" href="{url}">', html, 1)
            html = html.replace('<main id="main" tabindex="-1">', '<script>if(!location.hash)history.replaceState(null,"",document.baseURI+"#' + route + '");</script>\n<main id="main" tabindex="-1">', 1)
            # the hero image is only used on the home page; never ship the build server's address
            html = html.replace('<link rel="preload" href="img/design-night-1.webp" as="image" fetchpriority="high">\n', '')
            # allow exactly this small inline script in the page's Content-Security-Policy
            _js = 'if(!location.hash)history.replaceState(null,"",document.baseURI+"#' + route + '");'
            _h = base64.b64encode(hashlib.sha256(_js.encode()).digest()).decode()
            html = html.replace("script-src 'self' ", "script-src 'self' 'sha256-" + _h + "' ", 1)
            html = re.sub(r'(<main id="main" tabindex="-1">).*?(</main>)', lambda m: m.group(1) + lazyimgs(pathlinks(data["main"])) + m.group(2), html, 1, re.S)
            html = re.sub(r"https?://(127\.0\.0\.1|localhost):\d+/index\.html", SITE, html)
            html = re.sub(r"https?://(127\.0\.0\.1|localhost):\d+/", "/ibt-website/", html)
            out = ROOT / route / "index.html"; out.parent.mkdir(exist_ok=True); out.write_text(html, encoding="utf-8")
            print("ok", route, len(html) // 1024, "KB")
        # home: the root page carries the rendered home content too, so the first paint needs no script
        await pg.goto(f"http://127.0.0.1:{PORT}/index.html#home"); await pg.reload(); await pg.wait_for_timeout(2500)
        main = await pg.evaluate("() => { document.querySelectorAll('#main .rv').forEach(e => e.classList.add('in')); document.querySelectorAll('#main [data-cd],#main [data-pt-next],#main #ptNext [data-n],#main #ptNext [data-loc],#main #ptNext [data-hijri]').forEach(e => e.textContent = '—'); document.querySelectorAll('#main #ptList,#main #ptWeek,#main [data-pt-times],#main #ptSet,#main .countdown').forEach(e => e.innerHTML = ''); return document.querySelector('#main').innerHTML; }")
        root = (ROOT / "index.html").read_text(encoding="utf-8")
        root = re.sub(r"(<main id=\"main\" tabindex=\"-1\">).*?(</main>)", lambda m: m.group(1) + lazyimgs(pathlinks(main)) + m.group(2), root, 1, re.S)
        root = re.sub(r"https?://(127\.0\.0\.1|localhost):\d+/index\.html", SITE, root)
        root = re.sub(r"https?://(127\.0\.0\.1|localhost):\d+/", "/ibt-website/", root)
        (ROOT / "index.html").write_text(root, encoding="utf-8"); print("ok home (index.html)", len(root) // 1024, "KB")
        await b.close()
    today = date.today().isoformat()
    urls = [SITE] + [SITE + r + "/" for r in ROUTES]
    (ROOT / "sitemap.xml").write_text('<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' +
        "".join(f"  <url><loc>{u}</loc><lastmod>{today}</lastmod></url>\n" for u in urls) + "</urlset>\n", encoding="utf-8")
    (ROOT / "robots.txt").write_text(f"User-agent: *\nAllow: /\nDisallow: /harvest/\nDisallow: /apps-script/\n\nSitemap: {SITE}sitemap.xml\n", encoding="utf-8")
    print("sitemap", len(urls), "urls")

asyncio.run(main())
