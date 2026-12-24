import sys, os, re, json

src, out = sys.argv[1], sys.argv[2]
rd = lambda f: open(os.path.join(src, f), encoding="utf-8").read()

js = "const HANDOVER_TEXT = " + json.dumps(rd("handover.md"), ensure_ascii=False) + ";\n" + "\n".join(rd(f) for f in ["app/data.js", "app/bodymap.js", "app/coach.js", "app/brain.js", "app/core.js", "app/ui.js", "home/dash4data.js", "home/dash4.js", "home/dash4p.js", "home/dash4g.js", "home/dash5.js", "home/live.js", "workout/iw.data.js", "workout/iw.howto.js", "workout/iw.js", "home/dash6.js", "home/cards.js", "home/edit.js", "home/pause.js", "home/weather.js", "home/sun.js", "home/stack.js", "home/haptic.js"])
js = re.sub(r'^if \(typeof module !== "undefined"\).*$', "", js, flags=re.M)

import base64
FD = "/home/claude/fonts/node_modules/@fontsource/"
def ff(fam, path, w):
    p = path if os.path.isabs(path) or os.path.exists(path) else os.path.join(src, path)   # 15.22: a path that already exists is not joined again (the GitHub check broke on this)
    return "@font-face{font-family:'%s';font-weight:%d;font-style:normal;font-display:block;src:url(data:font/woff2;base64,%s) format('woff2')}" % (fam, w, base64.b64encode(open(p, "rb").read()).decode())
fonts_dir = os.path.join(src, "fonts")
def fpath(name, alt):
    p = os.path.join(fonts_dir, name)
    return p if os.path.exists(p) else alt
fonts = ff("NF Title", fpath("unbounded-800.woff2", FD + "unbounded/files/unbounded-latin-800-normal.woff2"), 800)
for w in (400, 500, 600, 700):
    fonts += ff("NF Sans", fpath("dmsans-%d.woff2" % w, FD + "dm-sans/files/dm-sans-latin-%d-normal.woff2" % w), w)
css = (rd("app/style.css") + "\n" + rd("home/dash4.css") + "\n" + rd("home/dash5.css") + "\n" + rd("workout/iw.css") + "\n" + rd("home/dash6.css") + "\n" + rd("home/cards.css") + "\n" + rd("home/edit.css")).replace("/*FONTS*/", fonts)
# 14.6: the page is tiny and paints the grey spinner at once; the app's style and code load right
# after it from their own files (names carry a hash, so a new version is always a new file)
import hashlib
hj = hashlib.sha1(js.encode()).hexdigest()[:10]; hc = hashlib.sha1(css.encode()).hexdigest()[:10]
loader = ('(function(){var d=document,l=d.createElement("link");l.rel="stylesheet";l.href="app.%s.css";'
          'var go=function(){var s=d.createElement("script");s.src="app.%s.js";d.body.appendChild(s)};'
          'l.onload=function(){requestAnimationFrame(function(){setTimeout(go,0)})};l.onerror=go;d.head.appendChild(l)})();') % (hc, hj)
tpl = rd("index.tpl.html")
assert "<style>\n/*CSS*/\n</style>" in tpl and "/*JS*/" in tpl
html = tpl.replace("<style>\n/*CSS*/\n</style>\n", "").replace("/*JS*/", loader)

# Guards. Em dashes are out by Nit's rule, and no other app's name ships inside his app.
bad = [n for n in ["—", "Hevy", "MacroFactor", "Strong app", "Fitbod", "Caliber", "Cal AI"] if n in html + js + css]
if bad:
    sys.exit("banned text found: " + repr(bad))

os.makedirs(os.path.join(out, "icons"), exist_ok=True)
for f in os.listdir(out):
    if re.match(r"app\.[0-9a-f]{10}\.(js|css)$", f): os.remove(os.path.join(out, f))
open(os.path.join(out, "app.%s.js" % hj), "w", encoding="utf-8").write(js)
open(os.path.join(out, "app.%s.css" % hc), "w", encoding="utf-8").write(css)
open(os.path.join(out, "index.html"), "w", encoding="utf-8").write(html)
import shutil
for f in os.listdir(os.path.join(src, "assets")):
    p = os.path.join(src, "assets", f)
    if os.path.isdir(p): shutil.copytree(p, os.path.join(out, f), dirs_exist_ok=True)
    else: shutil.copyfile(p, os.path.join(out, f))
for f in ["sw.js", "manifest.webmanifest"]:
    open(os.path.join(out, f), "w", encoding="utf-8").write(rd(f))
print("built %s  (%.0f KB page, %.0f KB code, %.0f KB style)" % (os.path.join(out, "index.html"), len(html.encode()) / 1024, len(js.encode()) / 1024, len(css.encode()) / 1024))
