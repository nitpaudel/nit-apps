"""Builds NitFit: joins the source files into one script and one style file and writes the app to a folder.

    cd nitfit-src
    python3 build.py . ../nitfit

What comes out (never edit these by hand):
    index.html              the page, tiny on purpose so the spinner shows at once
    app.<hash>.js / .css    everything below, joined. The name changes with the content, so a phone never keeps an old one
    pictures/ icons/ sounds/  copied as they are
    sw.js                   the offline copy
"""
import base64, hashlib, json, os, re, shutil, sys

src, out = sys.argv[1], sys.argv[2]

# The files share one scope and run from top to bottom, so the order matters.
SCRIPTS = [
    "app/helpers.js", "app/icons.js", "app/data.js",
    "workout/how-to.data.js", "workout/focus.data.js", "workout/figures.data.js",
    "app/coach.js", "app/brain.js",
    "app/log.js", "app/github-backup.js", "app/first-start.js", "app/glide-haptics.js", "app/sound-and-haptics.js", "app/sheets.js",
    "app/pages.js", "app/screen-size.js", "app/tab-bar.js", "app/liquid-glass.js", "app/number-pad.js", "app/range-switch.js", "app/glide.js", "app/glass-switch.js", "app/ruler.js",
    "app/demo.js",
    "home/page-shells.js", "home/demo-days.js", "home/graphs.js", "home/log-by-day.js", "home/page-lists.js", "home/dashboard.js",
    "home/more-cards.js", "home/page-colors.js", "home/score-page.js", "home/score-calendar.js", "home/steps-and-sleep.js",
    "home/weigh-in.js", "home/weigh-in-sky.js", "home/weather.js", "home/edit-mode.js", "home/card-list.js", "home/pause-and-goal.js",
    "settings/profile-year.js", "settings/profile-glance.js", "settings/profile.js", "settings/settings.js", "settings/body-details.js", "settings/fitbit.js",
    "workout/plan.js", "workout/workout-tab.js", "workout/start-countdown.js", "workout/day-preview.js", "workout/exercise-screen.js",
    "workout/sets.js", "workout/targets.js", "workout/exercise-picker.js", "workout/warm-up.js", "workout/chips.js", "workout/strength.js",
    "workout/exercise-page.js", "workout/pause-screen.js", "workout/mini-player.js", "workout/history-stack.js", "workout/finish.js",
    "workout/trump-plan.js", "workout/trump-story.js", "workout/trump-glass.data.js", "workout/trump-paint.js", "workout/trump-paint-2d.js",
    "workout/trump-sound.js", "workout/trump-hand.js", "workout/trump-card.js", "workout/trump-finish.js",
    "workout/finish-body.js", "workout/workout-page.js",
    "health/example-band.js", "health/real-band.js", "health/band.js", "health/drawing.js", "health/sleep.js", "health/heart.js", "health/steps.js",
    "health/bedtimes.js", "health/naps.js", "health/energy.js", "health/stress.js", "health/hrv.js", "health/resting.js", "health/breathing.js", "health/oxygen.js",
    "health/skin.js", "health/calories.js", "health/still.js", "health/zones.js", "health/balance.js", "health/fitness.js", "health/recovery.js",
    "health/strain.js", "health/workouts.js",
    "health/order.js", "health/glance.js", "health/menu.js", "health/connect.js", "health/summary.js",
    "app/boot.js",
]
# Where two rules are equally strong the later file wins, so the order matters here too.
STYLES = [
    "styles/%s.css" % name for name in (
        "colors", "base", "sheets", "number-pad", "tab-bar", "inside-pages", "graphs", "dashboard", "score-page", "weigh-in", "calendars",
        "settings", "targets", "workout-tab", "exercise-picker", "start-countdown", "exercise-screen", "chips", "history-stack",
        "exercise-page", "day-preview", "finish", "mini-player", "workout-page", "pause-screen", "glass", "trump-card", "weigh-in-sky", "more-cards", "card-list",
        "edit-mode", "pause-and-goal", "health", "profile", "glass-switch",
    )
]
FONTS = [("NF Title", 800, "unbounded-800.woff2")]   # the title of the page that asks to open the app from its icon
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
css = "\n".join([font_face(*f) for f in FONTS] + [read(f) for f in STYLES])
css = re.sub(r"^([\w-]+): ", r"\1:", lighter(re.sub(r"/\*.*?\*/", "", css, flags=re.S)), flags=re.M)
css = re.sub(r"([{};,])\n", r"\1", css)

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
for folder in ["pictures", "icons", "sounds"]:
    if os.path.isdir(os.path.join(out, folder)):
        shutil.rmtree(os.path.join(out, folder))
    shutil.copytree(os.path.join(src, folder), os.path.join(out, folder))

kb = lambda text: len(text.encode()) / 1024
print("built %s: page %.0f KB, script %.0f KB, style %.0f KB" % (out, kb(html), kb(js), kb(css)))
