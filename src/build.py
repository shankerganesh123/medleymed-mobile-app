"""Join src/ into one offline file: python3 build.py"""
import base64, json, pathlib
here = pathlib.Path(__file__).resolve().parent
read = lambda n: (here / n).read_text(encoding="utf8")
font = lambda n, r: ("@font-face{font-family:'Plus Jakarta Sans';font-weight:200 800;font-display:swap;src:url(data:font/woff2;base64,%s) format('woff2');unicode-range:%s}"
    % (base64.b64encode((here / "assets" / n).read_bytes()).decode(), r))
css = font("pjs-latin.woff2", "U+0000-00FF,U+2000-206F,U+2122,U+2191,U+2193,U+2212") + font("pjs-latin-ext.woff2", "U+0100-02BA,U+20A0-20C4")
css += "".join(read(f) for f in ("tokens.css", "components.css", "motion.css", "night.css", "shell.css"))
art = {p.stem: "data:image/webp;base64," + base64.b64encode(p.read_bytes()).decode() for p in sorted((here / "assets/art").glob("*.webp"))}
logos = {n: "data:image/svg+xml;base64," + base64.b64encode((here / f"assets/logo/{n}.svg").read_bytes()).decode() for n in ("logo", "mark")}
js = "const LOGO=" + json.dumps(logos) + ";\nconst ART=" + json.dumps(art) + ";\n" + "\n".join(read(f) for f in ("icons.js", "state.js", "components.js", "screens.js", "shell.js"))
touch = base64.b64encode((here / "assets/logo/touch.png").read_bytes()).decode()
html = f"""<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover"><title>MedleyMed PharmaOS field agent app</title><meta name="theme-color" content="#2D3690"><meta name="mobile-web-app-capable" content="yes"><meta name="apple-mobile-web-app-capable" content="yes"><meta name="apple-mobile-web-app-title" content="PharmaOS"><link rel="apple-touch-icon" href="data:image/png;base64,{touch}"><link rel="icon" href="{logos['mark']}"><style>{css}</style></head><body>
<header class="bar-top"><div id="brand"></div><div class="views"><button data-act="view:prototype">Prototype</button><button data-act="view:board">All screens</button><button data-act="view:system">Design system</button></div><button class="link" id="lookbtn" data-act="theme:toggle">Dark mode</button><button class="link" data-act="reset">Restart demo</button></header>
<div id="prototype" class="work"><aside class="side"><h2>Screens</h2><p>Opening one loads its sample data.</p><div id="nav"></div></aside><div class="stage"></div><aside class="side right" id="spec"></aside></div>
<div id="board" class="board hide"></div><div id="system" class="ds hide"></div>
<button class="menu-btn" data-act="menu">Screens</button><div id="sheet" class="hide"></div>
<script>{js}
document.getElementById('brand').innerHTML=logo(30);</script></body></html>"""
out = here.parent / "PharmaOS_Redesign.html"
out.write_text(html, encoding="utf8")
print(out, len(html) // 1024, "KB")
