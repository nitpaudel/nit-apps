# Part of build_dash4.py: turns the pages into app code. Runs inside build_dash4.py's globals.
KEEP = {'dsv', 'arc', 'dbg'}
SETTINGS_ROWS = ['Notifications', 'Body details', 'Weekly sets goal', 'Training split', 'Rest timer', 'Units of measurement', 'Privacy']
def post(h):
    h = re.sub(r'<nav class="tabs">.*?</nav>', '', h, flags=re.S)
    h = re.sub(r'href="[^"]*" data-back="[^"]*"', 'data-a="pageBack"', h)
    # weight logging buttons open the app's real weigh-in sheet
    h = h.replace('<a class="circ" href="#" aria-label="Add weight">', '<a class="circ" data-a="n4wlog" aria-label="Add weight">')
    h = h.replace('<a class="pill c" href="#">Add weight</a>', '<a class="pill c" data-a="n4wlog">Add weight</a>')
    h = h.replace('<a class="pill c" href="a-scale.html">Log today</a>', '<a class="pill c" data-a="n4wlog">Log today</a>')
    # account rows
    h = h.replace('<a class="arw prof" href="#">', '<a class="arw prof" data-a="n4you">')
    for t in SETTINGS_ROWS:
        h = h.replace('<a class="arw" href="#"><span class="at">%s' % t, '<a class="arw" data-a="settings"><span class="at">%s' % t)
    h = h.replace('<a class="arw acc" href="#"><span class="at">Export my data', '<a class="arw acc" data-a="exportFile"><span class="at">Export my data')
    h = h.replace('<a class="arw acc" href="#"><span class="at">Back up to iCloud', '<a class="arw acc" data-a="backup"><span class="at">Back up my data')
    h = h.replace('href="a-account.html"', 'data-a="n4acct"')
    h = re.sub(r'href="a-([a-z0-9]+)\.html"', r'data-a="n4go" data-k="n4\1"', h)
    h = h.replace('href="#"', 'data-a="n4soon"')
    h = re.sub(r'src="img/([cm]-)', r'src="r6/\1', h); h = h.replace('src="img/', 'src="r4/')   # 15.43: muscle cards in red
    h = re.sub(r'class="([^"]*)"', lambda m: 'class="' + ' '.join(c if c in KEEP else 'n4-' + c for c in m.group(1).split()) + '"', h)
    assert '"' not in ''.join(re.findall(r'style="([^"]*)"', h)), 'quote inside style'
    assert 'href=' not in h, re.findall(r'.{40}href=.{40}', h)[:3]
    return h
def postcfg(o):
    if isinstance(o, dict): return {k: (post(v) if isinstance(v, str) and '<' in v else postcfg(v)) for k, v in o.items()}
    if isinstance(o, list): return [postcfg(v) for v in o]
    return o
out = {}
for k, v in PAGES.items():
    out['n4' + k[2:]] = dict(h=post(v['html']), c=' '.join('n4-' + c for c in v['cls'].split()), i=postcfg(v['inside']) if v['inside'] else None)
js = '// Built by dash4/build_dash4.py. Do not edit by hand; change the builder and run it again.\nconst N4P = ' + json.dumps(out, ensure_ascii=False, separators=(',', ':')) + ';\n' + globals().get('EXTRA_JS', '')
open(os.path.join(HERE, '..', '..', 'home', 'dash4data.js'), 'w').write(js)

# ---------- CSS: every class gets the n4- prefix and every rule sits under .n4 ----------
css = open(os.path.join(HERE, 'dash4.src.css')).read()
css = re.sub(r'/\*.*?\*/', '', css, flags=re.S)
css = re.sub(r'@font-face\{[^}]*\}', '', css)
css = css.replace('--sat:47px;', '')
for pat in [r'(?m)^\*\{[^}]*\}', r'(?m)^html,body\{[^}]*\}', r'(?m)^body\{[^}]*\}', r'@supports \(font:-apple-system-body\)\{body\{[^}]*\}\}',
            r'(?m)^a\{[^}]*\}', r'(?m)^button\{[^}]*\}', r'(?m)^\.sbar[^{]*\{[^}]*\}', r'(?m)^\.tabs[^{]*\{[^}]*\}', r'(?m)^body\.shbody\{[^}]*\}']:
    css = re.sub(pat, '', css)
def pre(m):
    sel = m.group(1)
    if sel.strip().startswith('@') or sel.strip() == ':root': return sel + '{'
    parts = []
    for p in sel.split(','):
        p = re.sub(r'\.([A-Za-z][\w-]*)', lambda q: '.' + (q.group(1) if q.group(1) in KEEP else 'n4-' + q.group(1)), p.strip())
        parts.append('.n4 ' + p)
    return ','.join(parts) + '{'
css = re.sub(r'([^{}]+)\{', pre, css)
css = css.replace(':root{', '.n4{')
head = ('.n4{font-family:var(--t);color:var(--l1);-webkit-font-smoothing:antialiased;-moz-osx-font-smoothing:grayscale;letter-spacing:-.008em;background:#000;min-height:100%;text-align:left}\n'
        '@supports (font:-apple-system-body){.n4{letter-spacing:normal}}\n'
        ':where(.n4) *{box-sizing:border-box;margin:0;padding:0}\n'
        ':where(.n4) a{color:inherit;text-decoration:none;cursor:pointer;-webkit-tap-highlight-color:transparent}\n'
        ':where(.n4) button{font:inherit;color:inherit;background:none;border:0;cursor:pointer;-webkit-tap-highlight-color:transparent}\n'
        ':where(.n4) img{max-width:none}\n')
css = '/* ===== 14.0: new dashboard section (built by dash4/build_dash4.py from dash4/dash4.src.css) ===== */\n' + head + re.sub(r'\n\s*\n+', '\n', css) + '\n' + open(os.path.join(HERE, 'extra.css')).read()
open(os.path.join(HERE, '..', '..', 'home', 'dash4.css'), 'w').write(css)
print('dash4: %d pages, js %.0f KB, css %.0f KB' % (len(out), len(js) / 1024, len(css) / 1024))

# ---------- Apple's continuous (squircle) corners ----------
# iPhone Safari has no corner-shape yet, so each box is masked with a 9-slice squircle (same maths as Figma's
# corner smoothing 60%, which matches iOS). Corners keep their size whatever the box size.
import math as _m
def squircle_svg(R, s=.6):
    p = (1 + s) * R; arcm = 90 * (1 - s); arc = _m.sin(_m.radians(arcm / 2)) * R * _m.sqrt(2)
    al = (90 - arcm) / 2; p34 = R * _m.tan(_m.radians(al / 2)); be = 45 * s
    c = p34 * _m.cos(_m.radians(be)); d = c * _m.tan(_m.radians(be)); b = (p - arc - c - d) / 3; a = 2 * b
    S = _m.ceil(p) + 1; W = 2 * S + 2   # corners plus a 2px middle that stretches
    f = lambda v: ('%.3f' % v).rstrip('0').rstrip('.')
    path = ('M%s 0H%s' % (f(p), f(W - p)) +
            'c%s 0 %s 0 %s %s' % (f(a), f(a + b), f(a + b + c), f(d)) + 'a%s %s 0 0 1 %s %s' % (f(R), f(R), f(arc), f(arc)) + 'c%s %s %s %s %s %s' % (f(d), f(c), f(d), f(b + c), f(d), f(a + b + c)) +
            'V%s' % f(W - p) +
            'c0 %s 0 %s %s %s' % (f(a), f(a + b), f(-d), f(a + b + c)) + 'a%s %s 0 0 1 %s %s' % (f(R), f(R), f(-arc), f(arc)) + 'c%s %s %s %s %s %s' % (f(-c), f(d), f(-(b + c)), f(d), f(-(a + b + c)), f(d)) +
            'H%s' % f(p) +
            'c%s 0 %s 0 %s %s' % (f(-a), f(-(a + b)), f(-(a + b + c)), f(-d)) + 'a%s %s 0 0 1 %s %s' % (f(R), f(R), f(-arc), f(-arc)) + 'c%s %s %s %s %s %s' % (f(-d), f(-c), f(-d), f(-(b + c)), f(-d), f(-(a + b + c))) +
            'V%s' % f(p) +
            'c0 %s 0 %s %s %s' % (f(-a), f(-(a + b)), f(d), f(-(a + b + c))) + 'a%s %s 0 0 1 %s %s' % (f(R), f(R), f(arc), f(-arc)) + 'c%s %s %s %s %s %s' % (f(c), f(-d), f(b + c), f(-d), f(a + b + c), f(-d)) + 'Z')
    svg = "<svg xmlns='http://www.w3.org/2000/svg' width='%d' height='%d' viewBox='0 0 %d %d'><path d='%s'/></svg>" % (W, W, W, W, path)
    return 'url("data:image/svg+xml,' + svg.replace('<', '%3C').replace('>', '%3E').replace('#', '%23') + '")', S
sq = '\n/* continuous corners */\n'
for R, sels in [(17, '.n4 .n4-card,.n4 .n4-calc,.n4 .n4-tile,.n4 .n4-mpic'), (12, '.n4 .n4-list'), (26, '.n4 .n4-agrp')]:
    url, S = squircle_svg(R)
    sq += '@supports (-webkit-mask-box-image:none){%s{border-radius:0;-webkit-mask-box-image:%s %d / %dpx stretch}}\n' % (sels, url, S, S)
open(os.path.join(HERE, '..', '..', 'home', 'dash4.css'), 'a').write(sq)
print('squircle corners added')
