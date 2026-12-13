# Builds the new dashboard section (Dec 2026 design) into ../dash4data.js and ../dash4.css.
# Run from nitfit-src:  python3 dash4/build_dash4.py
# All numbers here are dummy numbers, on purpose (Nit's ask, 11 Dec 2026).
import json, math, datetime as dt, random, os, re
HERE = os.path.dirname(os.path.abspath(__file__))
PAGES = {}
D = dt.date
TODAY = D(2026, 12, 12)
MON = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec']
DAYS = ['Mon','Tue','Wed','Thu','Fri','Sat','Sun']
def dname(d): return '%s %d %s' % (DAYS[d.weekday()], d.day, MON[d.month-1])
def drange(a, b):
    while a <= b:
        yield a; a += dt.timedelta(1)

# ---------------- data: one daily record, everything else is added up from it ----------------
sets = {}
oct_days = [1,2,3,6,7,8,10,13,14,15,17,20,21,22,27,29]
for k, day in enumerate(oct_days): sets[D(2026,10,day)] = 13 if k in (5, 11) else 14
for day, v in zip(range(1,12), [14,0,15,13,14,14,0,15,14,14,14]): sets[D(2026,11,day)] = v
for day, v in zip(range(12,31), [16,16,0,16,13,16,0,16,0,12,15,14,14,15,15,12,0,0,0]): sets[D(2026,11,day)] = v
# 14.4: this week is Nit's own sample split (12 Dec): Mon legs, Tue push, Wed pull, Thu legs, Fri push, Sat legs, Sun rest
LEGS = [('Back squat',4,'quads'),('Leg press',3,'quads'),('Romanian deadlift',3,'hams'),('Lying leg curl',3,'hams'),('Standing calf raise',3,'calves')]
PUSH = [('Incline dumbbell press',4,'upchest'),('Flat bench press',4,'midchest'),('Seated dumbbell shoulder press',3,'frontdelts'),('Cable lateral raise',4,'sidedelts'),('Overhead cable triceps extension',3,'triceps')]
PULL = [('Pull-ups',4,'lats'),('Lat pulldown',4,'lats'),('Chest-supported row',4,'upperback'),('Face pull',3,'reardelts'),('Incline dumbbell curl',3,'biceps'),('Preacher curl',2,'biceps')]
def tweak(rows, i, n): return [(a, n if k == i else b, c) for k, (a, b, c) in enumerate(rows)]
WEEK = {D(2026,12,7): ('Legs A', 64, LEGS), D(2026,12,8): ('Push A', 58, PUSH), D(2026,12,9): ('Pull A', 61, PULL),
        D(2026,12,10): ('Legs B', 55, tweak(LEGS, 3, 2)), D(2026,12,11): ('Push B', 60, tweak(PUSH, 3, 5)), D(2026,12,12): ('Legs C', 62, tweak(LEGS, 0, 5))}
DAYEX = {d: [(n, w[0], k, th) for n, k, th in w[2]] for d, w in WEEK.items()}
for day, v in zip(range(1,7), [0,9,12,16,0,14]): sets[D(2026,12,day)] = v
for d, w in WEEK.items(): sets[d] = sum(r[1] for r in w[2])
sets = {d: v for d, v in sets.items() if v}
ex = {d: max(4, round(v / 2.3)) for d, v in sets.items()}
for d, w in WEEK.items(): ex[d] = len(w[2])
sess = {d: (w[0], w[1]) for d, w in WEEK.items()}
cyc = ['Chest + Arms A','Back + Shoulders A','Legs A','Chest + Arms B','Back + Shoulders B','Legs B']
for k, d in enumerate(sorted(x for x in sets if x not in sess)):
    sess[d] = (cyc[k % 6], 38 + (k * 13) % 37)
lats = {}; sd = {}
for d in sets:
    n = sess[d][0]
    if n.startswith('Back'):
        lats[d] = round(sets[d] * .42); sd[d] = round(sets[d] * .22)
for d, rows in DAYEX.items():
    lats.pop(d, None); sd.pop(d, None)
    l = sum(r[2] for r in rows if r[3] == 'lats'); x = sum(r[2] for r in rows if r[3] == 'sidedelts')
    if l: lats[d] = l
    if x: sd[d] = x
# scale weight entries (Nit's real log: Nov 10-21, 25-27, 30, Dec 1-9)
wdays = [D(2026,11,x) for x in list(range(10,22)) + [25,26,27,30]] + [D(2026,12,x) for x in range(1,10)]
random.seed(4)
wt = {}
# 14.4: sample weigh-ins for the whole year so every range has a line (Nit, 12 Dec), about 4 days in 5
rr = random.Random(21); d0 = D(2026, 1, 1); span = (D(2026, 11, 9) - d0).days
for d in drange(d0, D(2026, 11, 9)):
    if rr.random() < .8:
        k = (d - d0).days; wt[d] = round(61.4 + 2.9 * k / span + .25 * math.sin(k / 9) + rr.choice([-.2, -.1, 0, .1, .2]), 1)
for k, d in enumerate(wdays):
    wt[d] = round(64.35 + k * (1.0 / (len(wdays) - 1)) + random.choice([-.15,-.1,0,.05,.1]), 1)
wt[D(2026,12,9)] = 65.1; wt[D(2026,12,8)] = 65.2; wt[D(2026,12,7)] = 65.0; wt[D(2026,12,10)] = 65.2; wt[D(2026,12,11)] = 65.4; wt[D(2026,12,12)] = 65.3

def wstate(d):
    if d not in wt: return ''
    prev = [x for x in wt if x < d]
    if not prev: return 'y'
    p = wt[max(prev)]
    return 'dn' if wt[d] < p else 'y'
def tot(m, a, b): return sum(v for d, v in m.items() if a <= d <= b)
WK0 = TODAY - dt.timedelta(TODAY.weekday())
M0 = TODAY - dt.timedelta(29)

def nice(mx, steps=(4,6,8,10,12,16,20,24,30,40,50,60,80,100,120,160,200,240,300,400,500,600,800)):
    for s in steps:
        if mx <= s * .94: return s
    return steps[-1]

def ranges_for(m, unit, hourly, fmt=lambda v: '%g' % v, avgunit=''):
    R = {}
    # D: hours of today
    hv = hourly
    mx = nice(max(hv) if any(hv) else 4)
    R['D'] = dict(kind='bars', label='Total', value=fmt(sum(hv)), bars=hv, max=mx, ticks=[0, mx/2, mx], bw=.7,
        vl=[0, .25, .5, .75, 1], xl=[dict(x=i/4, t=t) for i, t in enumerate(['12 am','6 am','12 pm','6 pm'])],
        tips=['%d:00 to %d:00' % (h, h+1) for h in range(24)])
    # W
    wd = [WK0 + dt.timedelta(i) for i in range(7)]
    wv = [m.get(d, 0) for d in wd]; mx = nice(max(wv) or 4)
    R['W'] = dict(kind='bars', label='Total', value=fmt(sum(wv)), bars=wv, max=mx, ticks=[0, mx/2, mx], bw=.7,
        vl=[i/7 for i in range(8)], xl=[dict(x=i/7, t=t, on=(wd[i] == TODAY)) for i, t in enumerate(DAYS)],
        tips=[dname(d) for d in wd])
    # M: last 30 days
    md = list(drange(M0, TODAY)); mv = [m.get(d, 0) for d in md]; mx = nice(max(mv) or 4); t = sum(mv)
    R['M'] = dict(kind='bars', label='Total', value=fmt(t), bars=mv, max=mx, ticks=[0, mx/2, mx], bw=.66,
        vl=[i/30 for i in range(30) if md[i].weekday() == 0] + [1],
        xl=[dict(x=i/30, t=str(md[i].day)) for i in range(30) if md[i].weekday() == 0],
        tips=[dname(d) for d in md], avg=dict(v=t/30, label='Daily average', text=fmt(round(t/30, 1))))
    # 6M: 26 weeks
    w0 = WK0 - dt.timedelta(7*25); ws = [w0 + dt.timedelta(7*i) for i in range(26)]
    sv = [tot(m, w, w + dt.timedelta(6)) for w in ws]; mx = nice(max(sv) or 4); t = sum(sv)
    firsts = [i for i in range(26) if i == 0 or ws[i].month != ws[i-1].month]
    R['6M'] = dict(kind='bars', label='Total', value=fmt(t), bars=sv, max=mx, ticks=[0, mx/2, mx], bw=.66,
        vl=[i/26 for i in firsts] + [1], xl=[dict(x=i/26, t=MON[(ws[i] + dt.timedelta(6)).month-1][0] if i else MON[ws[i].month-1][0]) for i in firsts],
        tips=['Week of %d %s' % (w.day, MON[w.month-1]) for w in ws], avg=dict(v=t/26, label='Weekly average', text=fmt(round(t/26, 1))))
    # Y: Jan to Dec
    yv = [tot(m, D(2026, k, 1), (D(2026, k+1, 1) if k < 12 else D(2027,1,1)) - dt.timedelta(1)) for k in range(1, 13)]
    mx = nice(max(yv) or 4); t = sum(yv)
    R['Y'] = dict(kind='bars', label='Total', value=fmt(t), bars=yv, max=mx, ticks=[0, mx/2, mx], bw=.62,
        vl=[i/12 for i in range(13)], xl=[dict(x=i/12, t=MON[i][0]) for i in range(12)],
        tips=['%s 2026' % MON[i] for i in range(12)], avg=dict(v=t/12, label='Monthly average', text=fmt(round(t/12, 1))))
    # 14.2: like Apple's Trend line, the average only counts (and the line only covers) the time that has data
    for k in ('M', '6M', 'Y'):
        b = R[k]['bars']; f = next((i for i, v in enumerate(b) if v), 0); a = sum(b) / (len(b) - f)
        # 14.5: an average always shows one decimal, 16.0 not 16 (Nit, 13 Dec)
        R[k]['avg'].update(v=a, text='%.1f' % a + avgunit, **{'from': f})
    return R

def hours(spec):
    h = [0]*24
    for k, v in spec.items(): h[k] = v
    return h

# ---------------- shared bits ----------------
SBAR = ''
CHEV = '<span class="chev"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"><path d="M9 5l7 7-7 7"/></svg></span>'
RCH = '<svg class="rch" viewBox="0 0 8 13" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M1.5 1.5l5 5-5 5"/></svg>'
SCH = '<svg viewBox="0 0 9 15" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M1.5 1.5l6 6-6 6"/></svg>'
BACK = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M15 5l-7 7 7 7"/></svg>'
PLUS = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="M12 5v14M5 12h14"/></svg>'
CAL = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="3.5" y="5" width="17" height="15" rx="2.5"/><path d="M3.5 9.5h17M8 3v4M16 3v4"/><path d="M7.5 13h1M11.5 13h1M15.5 13h1M7.5 16.5h1M11.5 16.5h1" stroke-width="2"/></svg>'
SHARE = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 15V3"/><path d="M8 7l4-4 4 4"/><path d="M6 11H5.5A1.5 1.5 0 0 0 4 12.5v7A1.5 1.5 0 0 0 5.5 21h13a1.5 1.5 0 0 0 1.5-1.5v-7a1.5 1.5 0 0 0-1.5-1.5H18"/></svg>'
TICK = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>'
ICON_HOME = '<svg viewBox="0 0 24 24"><path fill="currentColor" d="M12 2.9 2.6 10.9a1 1 0 0 0 1.3 1.5l.9-.77v7.82c0 1 .8 1.8 1.8 1.8h3.5v-5.2c0-.5.4-.85.85-.85h2.1c.5 0 .85.4.85.85v5.2h3.5c1 0 1.8-.8 1.8-1.8v-7.82l.9.77a1 1 0 0 0 1.3-1.5l-2.5-2.13V5.2a.7.7 0 0 0-.7-.7h-1.1a.7.7 0 0 0-.7.7v1.4z"/></svg>'
ICON_RUN = '<svg viewBox="0 0 24 24"><defs><mask id="mrun"><rect width="24" height="24" fill="#fff"/><g stroke="#000" stroke-width="1.22" stroke-linecap="round" stroke-linejoin="round" fill="none"><path d="M12.09 8.77 L10.95 12.09"/><path d="M11.91 8.77 L10.78 12.09"/><path d="M12.00 8.86 L14.27 10.60 L16.45 9.73"/><path d="M11.65 8.69 L9.73 8.77 L9.30 10.87"/><path d="M10.78 12.17 L9.56 14.44 L7.64 16.62"/><path d="M10.87 12.17 L14.44 13.40 L12.87 15.92"/></g><circle cx="13.74" cy="6.33" r="1.29" fill="#000"/></mask></defs><circle cx="12" cy="12" r="10.6" fill="currentColor" mask="url(#mrun)"/></svg>'
ICON_BARS = '<svg viewBox="0 0 24 24"><g fill="currentColor"><rect x="3.5" y="13" width="4.4" height="8" rx="1.6"/><rect x="9.8" y="8.5" width="4.4" height="12.5" rx="1.6"/><rect x="16.1" y="3" width="4.4" height="18" rx="1.6"/></g></svg>'

def dial(size, w, f, kcls, arrow=False):
    m = size/2; r = (size-w)/2; c = 2*math.pi*r; f = max(0, min(1, f)); half = (w/2)/r*180/math.pi
    L = max(.01, c*f - w); off = c - L; rot = max(half, f*360 - half)
    n = lambda x: ('%.3f' % x).rstrip('0').rstrip('.')
    s = '<svg class="dsv %s" data-f="%.5f" data-off="%.3f" data-rot="%.3f" width="%d" height="%d" viewBox="0 0 %d %d">' % (kcls, f, off, rot, size, size, size, size)
    s += '<circle cx="%s" cy="%s" r="%.2f" fill="none" stroke="var(--trk)" stroke-width="%s"/>' % (n(m), n(m), r, n(w))
    if f > 0:
        s += '<circle class="arc" cx="%s" cy="%s" r="%.2f" fill="none" stroke="var(--c)" stroke-width="%s" stroke-linecap="round" stroke-dasharray="%.3f" stroke-dashoffset="%.3f" transform="rotate(%.4f %s %s)" style="transition:stroke-dashoffset .9s cubic-bezier(.25,.46,.2,1)"/>' % (n(m), n(m), r, n(w), c, c, -90+half, n(m), n(m))
    if arrow and f > .004:
        s += '<g class="dbg" style="transform-origin:%spx %spx;transition:transform .9s cubic-bezier(.25,.46,.2,1)"><g transform="translate(%s %.2f) scale(%.3f)"><g class="pop"><path d="M-4.4 0h7.6M0.2 -3.4L3.6 0L0.2 3.4" fill="none" stroke="#000" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round"/></g></g></g>' % (n(m), n(m), n(m), m-r, w/19)
    return s + '</svg>'

def doc(name, body, cls='', inside=None):
    PAGES[name] = dict(html=body, cls=cls, inside=inside)

def weekmini(vals, today_i):
    mx = max(vals) * 1.1
    cols = ''.join('<i>' + ('<em style="height:%d%%"></em>' % round(v/mx*100) if v else '') + '</i>' for v in vals)
    lab = ''.join('<span%s>%s</span>' % (' class="on"' if i == today_i else '', l) for i, l in enumerate('MTWTFSS'))
    return '<div class="wk"><div class="wp">' + cols + '</div><div class="wx">' + lab + '</div></div>'

# =================== DASHBOARD ===================
def smooth(P):
    # Catmull-Rom through the points, as cubic curves
    if len(P) < 2: return ''
    d = 'M%.1f %.1f' % P[0]
    for i in range(len(P) - 1):
        p0 = P[max(0, i - 1)]; p1 = P[i]; p2 = P[i + 1]; p3 = P[min(len(P) - 1, i + 2)]
        c1 = (p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6); c2 = (p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6)
        d += ' C%.1f %.1f %.1f %.1f %.1f %.1f' % (c1 + c2 + p2)
    return d
def scale_card():
    days = [TODAY - dt.timedelta(29 - i) for i in range(30)]
    pts = [(i, wt[d]) for i, d in enumerate(days) if d in wt]
    vals = [v for _, v in pts]; avg = sum(vals) / len(vals); last = pts[-1][1]
    run = []
    for k in range(len(pts)):
        sl = vals[max(0, k - 6):k + 1]; run.append(sum(sl) / len(sl))
    W, H, top, bot = 318, 160, 10, 10
    lo = min(vals + run) - .35; hi = max(vals + run) + .35
    X = lambda i: i / 29 * (W - 8) + 4; Y = lambda v: top + (1 - (v - lo) / (hi - lo)) * (H - top - bot)
    P = [(X(i), Y(v)) for i, v in pts]; A = [(X(pts[k][0]), Y(run[k])) for k in range(len(pts))]
    line = smooth(P); aline = smooth(A)
    svg = '<svg class="scg" viewBox="0 0 %d %d" preserveAspectRatio="none" width="100%%" height="%d">' % (W, H + 28, H + 28)
    svg += '<defs><linearGradient id="n4scf" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="var(--c)" stop-opacity=".26"/><stop offset="1" stop-color="var(--c)" stop-opacity="0"/></linearGradient></defs>'
    svg += '<path d="%s L%.1f %d L%.1f %d Z" fill="url(#n4scf)"/>' % (line, P[-1][0], H, P[0][0], H)
    svg += '<path d="%s" fill="none" stroke="rgba(235,235,245,.42)" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>' % aline
    svg += '<path d="%s" fill="none" stroke="var(--c)" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/>' % line
    svg += '<circle cx="%.1f" cy="%.1f" r="3.6" fill="#8E8E93" stroke="#1C1C1E" stroke-width="2"/>' % A[-1]
    svg += '<circle cx="%.1f" cy="%.1f" r="4.6" fill="var(--c)" stroke="#1C1C1E" stroke-width="2"/>' % P[-1]
    # 14.3: the date axis like Apple's time axis: a tall tick at each label, small dots between, bold grey labels
    ay = H + 5; mid = days[15]
    for i in range(30):
        x = X(i)
        if i in (0, 15, 29): svg += '<line x1="%.1f" x2="%.1f" y1="%.1f" y2="%.1f" stroke="rgba(235,235,245,.45)" stroke-width="1.6" stroke-linecap="round"/>' % (x, x, ay - 4, ay + 4)
        else: svg += '<circle cx="%.1f" cy="%.1f" r=".9" fill="rgba(235,235,245,.32)"/>' % (x, ay)
    svg += '<text x="%.1f" y="%d" class="sct">%d %s</text>' % (X(0) - 1, H + 23, days[0].day, MON[days[0].month - 1])
    svg += '<text x="%.1f" y="%d" class="sct" text-anchor="middle">%d %s</text>' % (X(15), H + 23, mid.day, MON[mid.month - 1])
    svg += '<text x="%.1f" y="%d" class="sct" text-anchor="end">%d %s</text>' % (X(29) + 1, H + 23, days[-1].day, MON[days[-1].month - 1])
    svg += '</svg>'
    return ('<a class="card scw k-scale" href="a-scale.html"><b class="ct">Scale weight</b>' + CHEV + '<span class="cs">Last 30 days</span>'
            '<div class="scs"><div><span><i class="dot"></i>Today</span><b class="cc">%.1f<small>kg</small></b></div>'
            '<div><span><i class="dot g"></i>Average</span><b>%.1f<small>kg</small></b></div></div>' % (last, avg) + svg + '</a>')

wv_sets = [sets.get(WK0 + dt.timedelta(i), 0) for i in range(7)]
wv_ex = [ex.get(WK0 + dt.timedelta(i), 0) for i in range(7)]
ti = TODAY.weekday()
wkm = [sess[d][1] for d in sets if d >= WK0]; tmin = sum(wkm)
# 14.4.1 dashboard Workouts card: a small line graph of minutes trained each day this week (Nit: a graph, not bars)
def wo_graph():
    W_, H_ = 138, 40; xs = lambda i: (i + .5) / 7 * W_
    mins = [sess[WK0 + dt.timedelta(i)][1] if (WK0 + dt.timedelta(i)) in sess else 0 for i in range(7) if WK0 + dt.timedelta(i) <= TODAY]
    lo = max(0, min(mins) - 8); hi = max(mins) + 3; ys = lambda m: 4 + (1 - (m - lo) / (hi - lo)) * (H_ - 8)
    P = [(xs(i), ys(m)) for i, m in enumerate(mins)]
    line = smooth(P)
    g = '<svg class="wog" viewBox="0 0 %d %d" width="100%%" height="%d"><defs><linearGradient id="n4wog" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="var(--c)" stop-opacity=".35"/><stop offset="1" stop-color="var(--c)" stop-opacity="0"/></linearGradient></defs>' % (W_, H_, H_)
    g += '<path d="%s L%.1f %d L%.1f %d Z" fill="url(#n4wog)"/>' % (line, P[-1][0], H_, P[0][0], H_)
    g += '<path d="%s" fill="none" stroke="var(--c)" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>' % line
    g += ''.join('<circle cx="%.1f" cy="%.1f" r="2.2" fill="var(--c)"/>' % p for p in P[:-1])
    g += '<circle cx="%.1f" cy="%.1f" r="3.4" fill="var(--c)" stroke="#1C1C1E" stroke-width="1.5"/></svg>' % P[-1]
    lab = ''.join('<span%s>%s</span>' % (' class="on"' if i == TODAY.weekday() else '', l) for i, l in enumerate('MTWTFSS'))
    return '<div class="wogw">' + g + '<div class="wx">' + lab + '</div></div>'

wstats = '<div><span>Total time</span><b>%dh %dm</b></div><div><span>Average</span><b>%d min</b></div>' % (tmin // 60, tmin % 60, round(tmin / len(wkm)))
dots = ''.join('<div><span%s>%s</span><i%s></i></div>' % (' class="on"' if i == ti else '', l, ' class="y"' if (WK0 + dt.timedelta(i)) in sets else '') for i, l in enumerate('MTWTFSS'))
c35 = ''
start = TODAY - dt.timedelta(34 + 0)
for d in drange(TODAY - dt.timedelta(34), TODAY):
    c35 += '<i class="%s"></i>' % (wstate(d) or ('t' if d == TODAY else ''))
nwk = sum(1 for d in sets if d >= WK0)
# 14.5 dashboard Workouts card: no graph, dots, bars or time (Nit, 13 Dec). It shows what this week's
# workouts were: each kind of day and how many times, like a tiny list.
def wo_split():
    cnt = {}
    for d in sorted(x for x in sess if WK0 <= x <= TODAY):
        k = sess[d][0].split()[0]; cnt[k] = cnt.get(k, 0) + 1
    rows = sorted(cnt.items(), key=lambda kv: -kv[1])[:3]
    return '<div class="wsp">' + ''.join('<div><span>%s</span><b class="cc">%d</b></div>' % (k, n) for k, n in rows) + '</div>'
wograph = wo_split()
lat7 = tot(lats, TODAY - dt.timedelta(6), TODAY); sd7 = tot(sd, TODAY - dt.timedelta(6), TODAY)
dash = ('<div class="dhead"><h1 class="lt">Dashboard</h1><a class="avatar" href="a-account.html" aria-label="Account">NI</a></div><div class="dpad">'
  '<a class="card ring k-score" href="a-score.html"><b class="ct">Training score</b>' + CHEV +
  '<div class="rw"><div class="rd">' + dial(108, 21, .80, 'k-score', True) + '</div><div class="rm"><span>This week</span><b class="cc">80<i>/100</i></b></div></div></a>'
  '<div class="g2">'
  '<a class="card mini k-sets" href="a-sets.html"><b class="ct">Sets</b>' + CHEV + '<span class="cs">This week</span><b class="big cc">' + str(sum(wv_sets)) + '</b>' + weekmini(wv_sets, ti) + '</a>'
  '<a class="card mini k-ex" href="a-ex.html"><b class="ct">Exercises</b>' + CHEV + '<span class="cs">This week</span><b class="big cc">' + str(sum(wv_ex)) + '</b>' + weekmini(wv_ex, ti) + '</a>'
  '</div>'
  '<a class="card row wrow k-weigh" data-a="weightSheet"><span class="wl"><b class="ct">Morning weigh-in</b><span class="wsub">@WSUB@</span></span><span class="rv">@WRV@</span></a>'
  '<a class="sech" href="a-insights.html">Insights &amp; analytics' + SCH + '</a>'
  '<div class="g2">'
  '<a class="card mini ins k-work" href="a-workouts.html"><b class="ct">Workouts</b>' + CHEV + '<span class="cs">This week</span><b class="big cc">' + str(nwk) + '</b>' + wograph + '</a>'
  '<a class="card mini ins k-weigh" href="a-weighin.html"><b class="ct">Weigh-in</b>' + CHEV + '<span class="cs">Last 5 weeks</span><div class="cal35">' + c35 + '</div></a>'
  '<a class="card mini ins k-body" href="a-lats.html"><b class="ct">Lats</b>' + CHEV + '<span class="cs">Last 7 days</span><img class="bodyc" src="img/c-lats.webp" alt=""><b class="big cc lo">%d<small>sets</small></b></a>' % round(lat7) +
  '<a class="card mini ins k-body" href="a-sdelts.html"><b class="ct">Side Delts</b>' + CHEV + '<span class="cs">Last 7 days</span><img class="bodyc" src="img/c-sidedelts.webp" alt=""><b class="big cc lo">%d<small>sets</small></b></a>' % round(sd7) +
  '</div><h2 class="sech nolink">Body metrics</h2>' + scale_card() + '<!--end--></div>'
  '<nav class="tabs"><a class="on" href="a-dash.html">' + ICON_HOME + 'Home</a><a href="#">' + ICON_RUN + 'Workout</a><a href="#">' + ICON_BARS + 'Progress</a></nav>')
doc('a-dash', dash)

EXD = DAYEX[TODAY]
# =================== TRAINING SCORE DAY PAGE ===================
fr = [.66, .85, .66, .88, .88, 0, 0]
wk = ''.join('<div class="swd%s"><b>%s</b>%s</div>' % (' on' if i == ti else '', l, dial(40, 8, fr[i], 'k-score')) for i, l in enumerate('MTWTFSS'))
random.seed(7)
cal = []
for q in range(96):
    h = q / 4
    if h >= 21: v = 0
    elif 7 <= h < 7.85: v = random.choice([38, 44, 52, 47, 41, 55, 49])
    elif 6.5 <= h < 7 or 7.85 <= h < 8.5: v = random.choice([14, 18, 11, 0])
    elif 12.5 <= h < 13.25 or 17.5 <= h < 18.25: v = random.choice([9, 12, 16, 7])
    elif 8.5 <= h < 21: v = random.choice([0]*9 + [3, 5, 2, 6])
    else: v = 0
    cal.append(v)
def movegraph(vals, top, unit_top, total_txt, kcls):
    bars = ''.join('<i>' + ('<em style="height:%.1f%%"></em>' % (v/top*100) if v else '<s></s>') + '</i>' for v in vals)
    return ('<div class="' + kcls + '"><div class="mvg"><span class="dl" style="top:0"></span><span class="sc">' + unit_top + '</span>'
            '<span class="dl" style="top:33%"></span><span class="dl" style="top:66%"></span>'
            '<div class="gb" style="grid-template-columns:repeat(' + str(len(vals)) + ',1fr)">' + bars + '</div></div>'
            '<div class="mgx"><span>12:00</span><span>6:00</span><span>12:00</span><span>6:00</span></div>'
            '<div class="mgt">' + total_txt + '</div></div>')
elev = [0]*96
for q, v in {30: 2, 31: 1, 36: 3, 50: 4, 51: 6, 52: 2, 71: 3, 72: 2, 73: 1}.items(): elev[q] = v
today_ex_th = ['lats', 'sidedelts', 'reardelts', 'frontdelts']
ava = ''.join('<i><img decoding="async" src="img/t-%s.webp" alt=""></i>' % k for k in today_ex_th) + '<i class="more">+%d</i>' % (ex[TODAY] - 4)
# 14.2: the Training score page works for any day (week strip, swipe, calendar). The parts that change
# with the day are filled in by dash4.js from N4DAY (dummy numbers, one record per day).
random.seed(12)
N4DAY = {}
fr_wk = {D(2026,12,7): .78, D(2026,12,8): .85, D(2026,12,9): .91, D(2026,12,10): .72, D(2026,12,11): .86, D(2026,12,12): .88}
def split_sets(total, n, seed):
    rr = random.Random(seed); c = [1] * n
    for _ in range(total - n): c[rr.randrange(n)] += 1
    return sorted(c, reverse=True)[:2] + sorted(c, reverse=True)[2:] if n else []
for d in drange(D(2026, 10, 1), TODAY):
    tr = d in sets
    if tr: f = min(.97, .5 + sets[d] / 55 + random.random() * .12)
    else: f = .12 + random.random() * .2
    f = fr_wk.get(d, f)
    steps = random.randint(2400, 8800) if tr else random.randint(1500, 6500)
    kcal = random.randint(390, 560) if tr else random.randint(110, 280)
    rec = dict(f=round(f, 3), s=sets.get(d, 0), x=(split_sets(sets[d], ex[d], d.toordinal()) if tr else []),
               t=(('u' if sess[d][0].startswith('Pull') else sess[d][0][0].lower()) if tr else ''), k=kcal, kt=kcal + random.randint(780, 900), st=steps,
               di=round(steps * .00073, 2), el=random.randint(3, 38), h=(7 if tr else 0))
    N4DAY[d.isoformat()] = rec
for d, rows in DAYEX.items(): N4DAY[d.isoformat()].update(x=[r[2] for r in rows])
N4DAY[TODAY.isoformat()].update(f=.88, s=sets[TODAY], k=486, kt=1312, st=4218, di=3.13, el=24)
EXTRA_JS = 'const N4DAY = ' + json.dumps(N4DAY, separators=(',', ':')) + ';\n'
score = ('<div class="snav"><a class="circ" href="a-dash.html" data-back="a-dash.html" aria-label="Back">' + BACK + '</a><div class="tt">@TITLE@</div>'
  '<div class="caps"><i data-a="n4cal" aria-label="Calendar">' + CAL + '</i><i data-a="n4share" aria-label="Share">' + SHARE + '</i></div></div>'
  '<div class="swk k-score">@WEEK@</div>'
  '<div id="n4day" class="dayb">'
  '<div class="sbig">@DIAL@</div>'
  '<div class="blk k-score"><span class="bl">Training score</span><b class="bn cc">@SCORE@/100</b></div>'
  '<div class="sg"><div class="g2">'
  '<a class="card mini k-sets" href="a-sets.html"><b class="ct">Sets</b>' + CHEV + '<span class="cs">@DAYW@</span><b class="big cc">@SETS@</b>@BODY@</a>'
  '<a class="card mini k-ex" href="a-ex.html"><b class="ct">Exercises</b>' + CHEV + '<span class="cs">@DAYW@</span><b class="big cc">@EXN@</b>@EXD@</a>'
  '</div></div>'
  '<div class="blk k-move"><span class="bl">Calories</span><b class="bn cc">@KCAL@<i>KCAL</i></b>@MOVE@</div>'
  '<div class="two"><div class="k-steps"><span class="bl">Steps</span><b class="bn q">@STEPS@</b></div><div class="k-dist"><span class="bl">Distance</span><b class="bn q">@DIST@<i>KM</i></b></div></div>'
  '<div class="two one k-elev"><div><span class="bl">Elevation gain</span><b class="bn q">@ELEV@<i>M</i></b></div></div>'
  '<div style="height:40px"></div></div>')
doc('a-score', score)

# =================== INSIDE PAGES ===================
def nav(title, extra='<span class="sp"></span>'):
    return '<div class="nav"><a class="circ" href="a-dash.html" data-back="a-dash.html" aria-label="Back">' + BACK + '</a><h1>' + title + '</h1>' + extra + '</div>'
def sth(name):
    return ('sback' if name.startswith('Back') else 'schest' if name.startswith('Chest') else 'spush' if name.startswith('Push')
            else 'spull' if name.startswith('Pull') else 'slegs')
def li(name, sub, right, th=None, rn=False, arrow=True):
    t = '<span class="tm"><img decoding="async" src="img/t-%s.webp" alt=""></span>' % th if th else ''
    return '<div class="li%s">%s<div class="m"><b>%s</b><span>%s</span></div><em%s>%s</em>%s</div>' % (' th' if th else '', t, name, sub, ' class="n"' if rn else '', right, RCH if arrow else '')
def plural(n, w): return '%g %s' % (n, w if n == 1 else w + 's')

# --- Sets
SR = ranges_for(sets, 'sets', hours({7: 11, 8: 6}))
sess_rows = lambda a: ''.join(li(sess[d][0], '%d %s, %d min' % (d.day, MON[d.month-1], sess[d][1]), plural(sets[d], 'set'), sth(sess[d][0])) for d in sorted((x for x in sets if x >= a), reverse=True)[:8])
def lix(n, s, k, th):
    h = li(n, s, plural(k, 'set'), th)
    return '<a data-a="n4exd" data-x="%s" class="li' % n + h[len('<div class="li'):-len('</div>')] + '</a>'
exrows = lambda rows: ''.join(lix(n, s, k, th) for n, s, k, th in rows)
below_sets = {'D': '<h2 class="sh">Today</h2><div class="list">' + sess_rows(TODAY) + '</div><h2 class="sh">Exercises</h2><div class="list">' + exrows(EXD) + '</div>',
              'all': '<h2 class="sh">Sessions</h2><div class="list">' + sess_rows(WK0) + '</div>'}
doc('a-sets', '<div class="pg glow k-sets">' + nav('Sets') + '<div id="app"></div></div>', '',
    dict(unit='sets', def_='W', ranges=SR, avgRanges=['M', '6M', 'Y'], below=below_sets) | {'def': 'W'})

# --- Exercises (muscle picture before each exercise)
EXW = []
for d in sorted(DAYEX):
    for n, sn, k, th in DAYEX[d]:
        hit = next((i for i, r in enumerate(EXW) if r[0] == n), None)
        if hit is None: EXW.append([n, [sn], k, th])
        else: EXW[hit][1].append(sn); EXW[hit][2] += k
EXW = [(n, ', '.join(sn), k, th) for n, sn, k, th in EXW]
ER = ranges_for(ex, 'exercises', hours({7: 3, 8: 2}))
doc('a-ex', '<div class="pg glow k-ex">' + nav('Exercises') + '<div id="app"></div></div>', '',
    dict(unit='exercises', ranges=ER, avgRanges=['M', '6M', 'Y'], below={'D': '<h2 class="sh">Done today</h2><div class="list">' + exrows(EXD) + '</div>',
         'all': '<h2 class="sh">Done this week</h2><div class="list">' + exrows(EXW) + '</div>'}) | {'def': 'W'})

# --- Workouts
# 14.5: the bars show how long each workout was, so they rise and fall (Nit, 13 Dec: all the same
# height looked fake). D, W, M in minutes; 6M and Y in hours. The heading still counts workouts.
wmin = {d: sess[d][1] for d in sets}
WR = ranges_for(wmin, 'workouts', hours({7: 60, 8: sess[TODAY][1] - 60}), avgunit=' min')
WRh = ranges_for({d: sess[d][1] / 60 for d in sets}, 'workouts', hours({}), avgunit=' hr')
WR['6M'] = WRh['6M']; WR['Y'] = WRh['Y']
WR['6M']['bars'] = [round(v, 2) for v in WR['6M']['bars']]; WR['Y']['bars'] = [round(v, 2) for v in WR['Y']['bars']]
cnt = {'D': (1 if TODAY in sets else 0), 'W': sum(1 for d in sets if d >= WK0), 'M': sum(1 for d in sets if d >= M0),
       '6M': sum(1 for d in sets if d >= WK0 - dt.timedelta(7*25)), 'Y': sum(1 for d in sets if d.year == 2026)}
for k in WR: WR[k].update(value=str(cnt[k]), pu=('hr' if k in ('6M', 'Y') else 'min'))
def month_cal(y, mo, marks, today=None, upto=None):
    first = D(y, mo, 1); n = ((D(y, mo+1, 1) if mo < 12 else D(y+1, 1, 1)) - first).days
    h = '<div class="mcal"><div class="mh">' + ''.join('<span>%s</span>' % l for l in 'MTWTFSS') + '</div><div class="mg">'
    h += '<i></i>' * first.weekday()
    for k in range(1, n+1):
        d = D(y, mo, k); c = ((wstate(d) if marks is wt else 'y') if d in marks else ('f' if d > TODAY else ''))
        if d == today and d not in marks: c = 't'
        h += '<i class="%s">%d</i>' % (c, k)
    return h + '</div></div>'
below_w = '<h2 class="sh">Sessions</h2><div class="list">' + ''.join(li(sess[d][0], '%d %s, %d min' % (d.day, MON[d.month-1], sess[d][1]), plural(sets[d], 'set'), sth(sess[d][0])) for d in sorted((x for x in sets if x >= WK0), reverse=True)) + '</div>'
doc('a-workouts', '<div class="pg glow k-work">' + nav('Workouts') + '<div id="app"></div></div>', '',
    dict(unit='workouts', ranges=WR, avgRanges=['M', '6M', 'Y'], below={'all': below_w}) | {'def': 'W'})

# --- Muscle pages
def muscle_page(name, fn, m, img, rows, hourly):
    R = ranges_for(m, 'sets', hourly)
    pic = '<div class="mpic"><img decoding="async" src="img/%s" alt=""></div>' % img
    doc(fn, '<div class="pg glow k-body">' + nav('' + name + '') + '<div id="app"></div></div>', '',
        dict(unit='sets', ranges=R, avgRanges=['M', '6M', 'Y'], below={'all': '<h2 class="sh">Where it is</h2>' + pic + '<h2 class="sh">Exercises</h2><div class="list">' + exrows(rows) + '</div>'}) | {'def': 'W'})
muscle_page('Lats', 'a-lats', lats, 'm-lats.webp', [r for r in EXW if r[3] == 'lats'], hours({}))
muscle_page('Side Delts', 'a-sdelts', sd, 'm-sidedelts.webp', [r for r in EXW if r[3] == 'sidedelts'], hours({}))

# --- Scale weight (line + dots, tight kg range)
def wbars(slots_days, tips, xl, vl, bw, label='Today', win=7, dots=True, dwin=7, fine=False):
    # 14.3: scale weight is a real line graph with very tiny dots (Nit, 12 Dec). One point per slot
    # (a day, or a week on 6M and Y). The Average button draws the same running-average curve as the
    # dashboard card: the average of the last `win` points at each point.
    vals = []
    for grp in slots_days:
        v = [wt[d] for d in grp if d in wt]
        vals.append(round(sum(v) / len(v), 2) if v else 0)
    got = [v for v in vals if v]
    # running average over ALL weigh-ins up to each point (not only the ones on screen), so the
    # curve is right from the first point: last 7 weigh-ins for days, last 4 weeks for weeks
    allw = sorted(wt)
    def wk_avg(end):
        out = []
        for k in range(win):
            a = end - dt.timedelta(7 * (k + 1) - 1); b = end - dt.timedelta(7 * k)
            v = [wt[x] for x in allw if a <= x <= b]
            if v: out.append(sum(v) / len(v))
        return sum(out) / len(out) if out else 0
    av = []
    for grp, v in zip(slots_days, vals):
        if not v: av.append(0); continue
        end = max(grp)
        if win == 7: last = [wt[x] for x in allw if x <= end][-dwin:]; av.append(round(sum(last) / len(last), 3))
        else: av.append(round(wk_avg(end), 3))
    lo = math.floor(min(got + [x for x in av if x]) - .6) if got else 63; hi = math.ceil(max(got) + .4) if got else 66
    if hi - lo < 2: hi = lo + 2
    if (hi - lo) % 2: hi += 1
    if fine and got:   # 14.6 W: half-kilo steps so a week's small changes fill the graph instead of lying flat
        lo = math.floor((min(got + [x for x in av if x]) - .1) * 2) / 2; hi = math.ceil((max(got) + .1) * 2) / 2
        if ((hi - lo) * 2) % 2: hi += .5
    last = wt[max(wt)]
    return dict(kind='bars', line=True, nodots=not dots, label=label, value='%.1f' % last, bars=vals, av=av, min=lo, max=hi, ticks=[lo, (lo + hi) / 2, hi],
                bw=bw, xl=xl, vl=vl, tips=tips, avg=(dict(v=0, text='', label='Average') if len(got) > 1 else None))
SC = {}
SC['D'] = wbars([[TODAY] if h == 7 else [] for h in range(24)], ['%d:00' % h for h in range(24)], [dict(x=i/4, t=t) for i, t in enumerate(['12 am','6 am','12 pm','6 pm'])], [0, .25, .5, .75, 1], .7)
if TODAY not in wt: SC['D'].update(empty='No weigh-in yet today')
wdd = [WK0 + dt.timedelta(i) for i in range(7)]
SC['W'] = wbars([[d] for d in wdd], [dname(d) for d in wdd], [dict(x=i/7, t=t, on=(wdd[i] == TODAY)) for i, t in enumerate(DAYS)], [i/7 for i in range(8)], .62, dots=False, dwin=3, fine=True)   # 14.6: W average over the last 3 weigh-ins, so it follows the week instead of lying flat
mdd = list(drange(M0, TODAY))
SC['M'] = wbars([[d] for d in mdd], [dname(d) for d in mdd], [dict(x=i/30, t=str(mdd[i].day)) for i in range(30) if mdd[i].weekday() == 0], [i/30 for i in range(30) if mdd[i].weekday() == 0] + [1], .66, dots=False)
s6 = WK0 - dt.timedelta(7*25); w6 = [s6 + dt.timedelta(7*i) for i in range(26)]
f6 = [i for i in range(26) if i == 0 or w6[i].month != w6[i-1].month]
SC['6M'] = wbars([[w + dt.timedelta(k) for k in range(7)] for w in w6], ['Week of %d %s' % (w.day, MON[w.month-1]) for w in w6], [dict(x=i/26, t=MON[(w6[i] + dt.timedelta(6)).month-1][0] if i else MON[w6[i].month-1][0]) for i in f6], [i/26 for i in f6] + [1], .66, win=4, dots=False)
y0 = D(2025, 12, 29); wy = [y0 + dt.timedelta(7*i) for i in range(53)]
fy = [i for i in range(53) if (wy[i] + dt.timedelta(6)).year == 2026 and (wy[i] + dt.timedelta(6)).month != ((wy[i-1] + dt.timedelta(6)).month if i else 0)]
SC['Y'] = wbars([[w + dt.timedelta(k) for k in range(7)] for w in wy], ['Week of %d %s' % (w.day, MON[w.month-1]) for w in wy], [dict(x=i/53, t=MON[(wy[i] + dt.timedelta(6)).month-1][0]) for i in fy], [i/53 for i in fy] + [1], .66, win=4, dots=False)
ent = ''.join(li('%.1f kg' % wt[d], dname(d), '', arrow=False) for d in sorted(wt, reverse=True)[:6])
doc('a-scale', '<div class="pg glow k-scale scalepg">' + nav('Scale weight', '<a class="circ" href="#" aria-label="Add weight">' + PLUS + '</a>') + '<div id="app"></div></div>', '',
    dict(unit='kg', ranges=SC, avgRanges=['W', 'M', '6M', 'Y'], below={'all': ''}) | {'def': 'W'})

# --- Weigh-in (14.5: rebuilt in Apple's style, drawn live by dash4.js from N4WT so a tap on a day works)
# 14.6: calendar and share buttons like the Training score page (Nit, 13 Dec: on the Weigh-in page only)
wnav = ('<div class="snav"><a class="circ" href="a-dash.html" data-back="a-dash.html" aria-label="Back">' + BACK + '</a><div class="tt">Weigh-in</div>'
        '<div class="caps"><i data-a="n4wcal" aria-label="Calendar">' + CAL + '</i><i data-a="n4wshare" aria-label="Share">' + SHARE + '</i></div></div>')
doc('a-weighin', '<div class="pg k-weigh wipg">' + wnav + '<div id="n4wi"></div><a class="card row k-weigh wscl" href="a-scale.html"><b class="ct">Scale weight</b><span class="rv">' + RCH + '</span></a><div style="height:30px"></div></div>')
EXTRA_JS = globals().get('EXTRA_JS', '') + 'const N4WT = ' + json.dumps({d.isoformat(): v for d, v in sorted(wt.items())}, separators=(',', ':')) + ';\n'


# --- Account sheet (opens from the round NI picture), like Apple Fitness Account
XC = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="M6 6l12 12M18 6L6 18"/></svg>'
def arow(t, sub=None, accent=False, val=None):
    return '<a class="arw%s" href="#"><span class="at">%s%s</span>%s%s</a>' % (' acc' if accent else '', t, ('<small>' + sub + '</small>') if sub else '', ('<em>' + val + '</em>') if val else '', '' if accent else RCH)
acc = ('<div class="sheet"><div class="shn"><a class="circ" href="a-dash.html" data-back="a-dash.html" aria-label="Close">' + XC + '</a><h1>Account</h1><span class="sp"></span></div>'
  '<div class="agrp"><a class="arw prof" href="#"><span class="avatar big">NI</span><span class="at">Nit<small>you@example.com</small></span>' + RCH + '</a></div>'
  '<div class="agrp"><a class="arw acc" href="a-wkopts.html"><span class="at">Workouts card ideas<small>Three designs to pick from</small></span>' + RCH + '</a></div>'
  '<div class="agrp">' + arow('Notifications') + arow('Customise dashboard') + '</div>'
  '<div class="agrp">' + arow('Body details', val='176 cm') + arow('Weekly sets goal', val='120 sets') + arow('Training split', val='6 days') + arow('Rest timer', val='2 min') + arow('Units of measurement', val='kg, km') + '</div>'
  '<div class="agrp">' + arow('Fitbit', val='Not connected') + arow('Apple Health', val='Not connected') + arow('Privacy') + '</div>'
  '<div class="agrp">' + arow('Export my data', accent=True) + arow('Back up to iCloud', accent=True) + '</div>'
  '<div class="agrp">' + arow('Send feedback', accent=True) + '</div>'
  '<p class="afoot">NitFit @VER@</p></div>')
doc('a-account', acc, 'shbody')

# --- 14.6: three designs for the dashboard Workouts card, for Nit to pick from (the live card stays as it is)
wmins = [sess[WK0 + dt.timedelta(i)][1] if (WK0 + dt.timedelta(i)) in sess else 0 for i in range(7)]
def wk_card(sub, body, cls=''):
    return '<a class="card mini ins k-work wko %s"><b class="ct">Workouts</b>%s<span class="cs">%s</span>%s</a>' % (cls, CHEV, sub, body)
lastd = max(d for d in sess if d <= TODAY)
w8 = [WK0 - dt.timedelta(7 * (7 - i)) for i in range(8)]
c8 = [sum(1 for d in sess if w <= d <= w + dt.timedelta(6) and d <= TODAY) for w in w8]
cols8 = ''.join('<i>' + ('<em style="height:%d%%"></em>' % round(v / 7 * 100) if v else '') + '</i>' for v in c8)
WKA = wk_card('Last 8 weeks', '<b class="big cc">%d<small>this week</small></b>' % nwk + '<div class="wk wka"><div class="wp wp8">' + cols8 + '</div><div class="wka8"><span>%d %s</span><span class="on">This week</span></div></div>' % (w8[0].day, MON[w8[0].month - 1]))
WKB = wk_card('Last workout', '<b class="wkbn">%s</b><span class="wkbs">%s</span><span class="wkbs">%d min, %d sets</span><img class="bodyc wkbi" src="img/%s" alt="">'
              % (sess[lastd][0], dname(lastd), sess[lastd][1], sets[lastd], 't-slegs.webp' if sess[lastd][0].startswith('Legs') else ('t-spush.webp' if sess[lastd][0].startswith('Push') else 't-spull.webp')), 'wkb')
segs = ''.join('<i class="%s"></i>' % ('y' if (WK0 + dt.timedelta(i)) in sess else ('t' if WK0 + dt.timedelta(i) > TODAY else '')) for i in range(7))
WKC = wk_card('This week', '<b class="big cc">%d<small>of 7 days</small></b><div class="wkc">%s</div><div class="wkcx">%s</div>' % (nwk, segs, ''.join('<span%s>%s</span>' % (' class="on"' if i == ti else '', l) for i, l in enumerate('MTWTFSS'))))
weighc = dash.split('<a class="card mini ins k-weigh"')[1].split('</a>')[0]
weighc = '<a class="card mini ins k-weigh"' + weighc + '</a>'
def opt(letter, title, text, card):
    return '<h2 class="sh">%s. %s</h2><p class="wkot">%s</p><div class="g2 wkog">%s%s</div>' % (letter, title, text, card, weighc)
doc('a-wkopts', '<div class="pg">' + nav('Workouts card ideas') + '<p class="wkoi">Three ways the Workouts card could look, next to the Weigh-in card like on your dashboard. Tell me A, B or C.</p>'
    + opt('A', 'Workouts each week', 'Thin bars like the Sets card: how many workouts you did in each of the last 8 weeks.', WKA)
    + opt('B', 'Last workout', 'Your latest session: its name, day, time and sets, with the muscles it trained.', WKB)
    + opt('C', 'Days trained', 'One bar split into the 7 days: filled for every day you trained this week.', WKC)
    + '<div style="height:120px"></div></div>')

# --- Insights & analytics page (simple)
ins = ('<div class="pg">' + nav('Insights') + '<div class="dpad" style="padding-top:12px">'
       + dash.split('<a class="sech"')[1].split('</a>', 1)[1].split('<!--end-->')[0] +
       '<div style="height:40px"></div></div></div>')
doc('a-insights', ins)
# ---------------- 14.6: every exercise's history, for its detail page (progressive overload) ----------------
# Sample data that climbs the way real training does: the weight goes up a step once the reps reach the
# top of the range, then the reps drop back and build again. Each session keeps every set: kg x reps.
XPLAN = {  # name: (kg in January, kg now, step, fewest reps, most reps)
    'Back squat': (80, 100, 2.5, 5, 8), 'Leg press': (140, 180, 5, 8, 12), 'Romanian deadlift': (70, 90, 2.5, 6, 10),
    'Lying leg curl': (35, 45, 2.5, 8, 12), 'Standing calf raise': (60, 80, 5, 10, 15),
    'Incline dumbbell press': (22, 30, 2, 6, 10), 'Flat bench press': (65, 80, 2.5, 5, 8), 'Seated dumbbell shoulder press': (16, 22, 2, 6, 10),
    'Cable lateral raise': (5, 8, 1, 10, 15), 'Overhead cable triceps extension': (15, 22.5, 2.5, 8, 12),
    'Pull-ups': (0, 0, 0, 6, 11), 'Lat pulldown': (50, 65, 2.5, 8, 12), 'Chest-supported row': (50, 62.5, 2.5, 8, 12),
    'Face pull': (15, 22.5, 2.5, 12, 15), 'Incline dumbbell curl': (10, 14, 2, 8, 12), 'Preacher curl': (20, 27.5, 2.5, 8, 12)}
GROUP = {'Legs': LEGS, 'Push': PUSH, 'Chest': PUSH, 'Pull': PULL, 'Back': PULL}
xdays = {}   # exercise -> {date: sets}
for d in sorted(sess):
    if d.month < 10 and d.year == 2026: continue
    g = GROUP.get(sess[d][0].split()[0])
    if not g: continue
    rows = [(r[0], r[2]) for r in DAYEX[d]] if d in DAYEX else [(n, k) for n, k, th in g]
    for n, k in rows: xdays.setdefault(n, {})[d] = k
rx = random.Random(77)
for d in drange(D(2026, 1, 5), D(2026, 9, 30)):   # Jan to Sep: legs Mon and Thu, push Tue and Fri, pull Wed and Sat
    if rx.random() < .1: continue
    g = {0: LEGS, 3: LEGS, 1: PUSH, 4: PUSH, 2: PULL, 5: PULL}.get(d.weekday())
    if g:
        for n, k, th in g: xdays.setdefault(n, {})[d] = k
T0 = D(2026, 1, 5); TN = (TODAY - T0).days
XH = {}
for n, days in xdays.items():
    a0, a1, step, rlo, rhi = XPLAN[n]; out = []
    for d in sorted(days):
        t = (d - T0).days / TN; t = max(0, min(1, t)) ** .85
        if step:
            w = a0 + (a1 - a0) * t; kg = math.floor(w / step + 1e-9) * step; f = (w - kg) / step
            top = rlo + round(f * (rhi - rlo))
        else:
            kg = 0; top = round(rlo + (rhi - rlo) * t)
        if d != TODAY and rx.random() < .12: top -= 1          # an off day now and then
        sets_ = []
        for i in range(days[d]):
            r = max(1, top - (i * 2) // max(2, days[d]))          # the last sets lose a rep
            sets_.append('%gx%d' % (kg, r))
        out.append([d.isoformat(), ','.join(sets_)])
    XH[n] = out
EXTRA_JS = globals().get('EXTRA_JS', '') + 'const N4XH = ' + json.dumps(XH, separators=(',', ':')) + ';\n'
exec(open(os.path.join(HERE, 'emit.py')).read())
