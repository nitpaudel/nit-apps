"""Builds NitFit: joins the source files into one script and one style file and writes the app to a folder.

    cd nitfit-src
    python3 build.py . ../nitfit

What comes out (never edit these by hand):
    index.html              the page, tiny on purpose so the spinner shows at once
    app.<hash>.js / .css    everything below, joined. The name changes with the content, so a phone never keeps an old one
    pictures/ icons/        copied as they are
    sw.js                   the offline copy
"""
import base64, hashlib, json, os, re, shutil, sys

src, out = sys.argv[1], sys.argv[2]

# The files share one scope and run from top to bottom, so the order matters.
SCRIPTS = ["app/data.js", "app/bodymap.js", "app/coach.js", "app/brain.js", "app/core.js", "app/ui.js",
           "home/page-shells.js", "home/demo-days.js", "home/dash4.js", "home/dash4p.js", "home/dash4g.js", "home/dash5.js", "home/live.js",
           "workout/iw.data.js", "workout/iw.howto.js", "workout/iw.js",
           "home/dash6.js", "home/cards.js", "home/edit.js", "home/pause.js", "home/weather.js", "home/sun.js", "home/stack.js", "home/haptic.js"]
STYLES = ["app/style.css", "home/dash4.css", "home/dash5.css", "workout/iw.css", "home/dash6.css", "home/cards.css", "home/edit.css"]
FONTS = [("NF Title", 800, "unbounded-800.woff2"), ("NF Sans", 400, "dmsans-400.woff2"), ("NF Sans", 500, "dmsans-500.woff2"),
         ("NF Sans", 600, "dmsans-600.woff2"), ("NF Sans", 700, "dmsans-700.woff2")]
# No em dashes in the app (Nit's rule), and no other app's name.
BANNED = ["—", "Hevy", "MacroFactor", "Strong app", "Fitbod", "Caliber", "Cal AI"]


def read(name):
    return open(os.path.join(src, name), encoding="utf-8").read()


def write(name, text):
    open(os.path.join(out, name), "w", encoding="utf-8").write(text)


def lighter(text):
    """Drops full-line // comments and the spaces in front of lines, so comments cost the phone nothing.
    Safe because the source has no template strings (`...`) and no string that runs over a line end."""
    lines = (line.strip() for line in text.split("\n"))
    return "\n".join(line for line in lines if line and not line.startswith("//"))


def font_face(family, weight, name):
    data = base64.b64encode(open(os.path.join(src, "fonts", name), "rb").read()).decode()
    return ("@font-face{font-family:'%s';font-weight:%d;font-style:normal;font-display:block;"
            "src:url(data:font/woff2;base64,%s) format('woff2')}" % (family, weight, data))


# 1. join the scripts (the "if (typeof module" line at the end of some files is for the tests only)
js = "\n".join(read(f) for f in SCRIPTS)
assert "`" not in re.sub(r"//.*", "", js), "a template string (`...`) got into the source, see lighter()"
js = lighter(re.sub(r'^if \(typeof module !== "undefined"\).*$', "", js, flags=re.M))

# 2. join the styles, without their comments, and put the fonts in
css = "\n".join(read(f) for f in STYLES).replace("/*FONTS*/", "\n".join(font_face(*f) for f in FONTS))
css = lighter(re.sub(r"/\*.*?\*/", "", css, flags=re.S))

# 3. the page: it paints the spinner at once, then loads the style, then the script
js_hash = hashlib.sha1(js.encode()).hexdigest()[:10]
css_hash = hashlib.sha1(css.encode()).hexdigest()[:10]
loader = ('(function(){var d=document,l=d.createElement("link");l.rel="stylesheet";l.href="app.%s.css";'
          'var go=function(){var s=d.createElement("script");s.src="app.%s.js";d.body.appendChild(s)};'
          'l.onload=function(){requestAnimationFrame(function(){setTimeout(go,0)})};l.onerror=go;d.head.appendChild(l)})();') % (css_hash, js_hash)
page = read("index.tpl.html")
assert "/*JS*/" in page
html = page.replace("/*JS*/", loader)

found = [w for w in BANNED if w in html + js + css]
if found:
    sys.exit("banned text found: " + repr(found))

# 4. write it all, after taking out the last build's files
os.makedirs(out, exist_ok=True)
for f in os.listdir(out):
    if re.match(r"app\.[0-9a-f]{10}\.(js|css)$", f):
        os.remove(os.path.join(out, f))
write("app.%s.js" % js_hash, js)
write("app.%s.css" % css_hash, css)
write("index.html", html)
for f in ["sw.js", "manifest.webmanifest"]:
    write(f, read(f))
for folder in ["pictures", "icons"]:
    if os.path.isdir(os.path.join(out, folder)):
        shutil.rmtree(os.path.join(out, folder))
    shutil.copytree(os.path.join(src, folder), os.path.join(out, folder))

kb = lambda text: len(text.encode()) / 1024
print("built %s: page %.0f KB, script %.0f KB, style %.0f KB" % (out, kb(html), kb(js), kb(css)))
