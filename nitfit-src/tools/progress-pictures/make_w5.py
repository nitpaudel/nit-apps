# NitFit 15.0: pictures for the new Workout and Progress pages, made from the app's own body-v4 paintings.
# Run from nitfit-src:  python3 tools/progress-pictures/make_w5.py
from PIL import Image
import numpy as np, os, re, json, subprocess
A = 'assets/body-v4/'; O = 'assets/w5/'; os.makedirs(O, exist_ok=True)
G = ["Chest","Upper Back","Lats","Traps","Front Delts","Side Delts","Rear Delts","Biceps","Triceps","Forearms","Neck","Abs","Obliques","Lower Back","Glutes","Quads","Hamstrings","Adductors","Calves","Upper Chest","Mid Chest","Lower Chest","Abductors","Outer Calf","Inner Calf"]
PARTS = {"Chest": ["Upper Chest", "Mid Chest", "Lower Chest"], "Calves": ["Outer Calf", "Inner Calf"], "Glutes": ["Glutes", "Abductors"]}
W = 600; H = round(3072 * W / 1500)

def mask(view, mu):
    f = A + 'm/%s-%d.png' % (view, G.index(mu) + 1)
    if not os.path.exists(f): return None
    ma = np.asarray(Image.open(f).convert('LA').resize((W, H), Image.LANCZOS)).astype(float)
    m = (ma[..., 1] / 255.0) * (ma[..., 0] / 255.0)
    return np.clip((m - 0.45) / 0.2, 0, 1)   # crisp core only, no spill onto the next muscle

def mmask(view, muscle):
    out = None
    for p in PARTS.get(muscle, [muscle]):
        m = mask(view, p)
        if m is not None: out = m if out is None else np.maximum(out, m)
    return out

MUS = ["Chest","Upper Back","Lats","Traps","Front Delts","Side Delts","Rear Delts","Biceps","Triceps","Forearms","Neck","Abs","Obliques","Lower Back","Glutes","Quads","Hamstrings","Adductors","Calves"]
base = {}; info = {"views": {}}
for v in ('front', 'back'):
    b = np.asarray(Image.open(A + v + '.webp').convert('RGBA').resize((W, H), Image.LANCZOS)).astype(float); base[v] = b
    lum = 0.3 * b[..., 0] + 0.59 * b[..., 1] + 0.11 * b[..., 2]
    dark = np.stack([lum * 0.50 + 6, lum * 0.40 + 5, lum * 0.37 + 5], -1)
    Image.fromarray(np.dstack([np.clip(dark, 0, 255), b[..., 3]]).astype(np.uint8), 'RGBA').save(O + v + '-d.webp', 'WEBP', quality=86)
    Image.fromarray(b.astype(np.uint8), 'RGBA').save(O + v + '-p.webp', 'WEBP', quality=86)
    info["views"][v] = []
    for mu in MUS:
        m = mmask(v, mu)
        if m is None or m.max() < .5: continue
        a = (m * 255).astype(np.uint8)
        Image.fromarray(np.dstack([np.full_like(a, 255), a]), 'LA').save(O + 'mk-%s-%s.png' % (v, mu.lower().replace(' ', '')), optimize=True)
        info["views"][v].append(mu)
json.dump(info, open(O + 'info.json', 'w'))

def fade(im):
    a = np.asarray(im.getchannel('A')).astype(float); Hh, Ww = a.shape; m = np.ones_like(a)
    ss = lambda t: t * t * (3 - 2 * t)
    for side in ('t', 'b', 'l', 'r'):
        e = {'t': a[0], 'b': a[-1], 'l': a[:, 0], 'r': a[:, -1]}[side]; cov = float((e > 40).mean())
        if cov < .01: continue
        n = Hh if side in 'tb' else Ww; L = max(4, int(n * min(.28, .07 + .26 * cov)))
        r = ss(np.clip(np.arange(n) / L, 0, 1))
        if side in 'br': r = r[::-1]
        m *= r[:, None] if side in 'tb' else r[None, :]
    im = im.copy(); im.putalpha(Image.fromarray((a * m).astype(np.uint8))); return im

def heat(view, weights, out, w, crop=None):
    b = base[view]; lum = 0.3 * b[..., 0] + 0.59 * b[..., 1] + 0.11 * b[..., 2]
    rgb = np.stack([lum * 0.50 + 6, lum * 0.40 + 5, lum * 0.37 + 5], -1)
    mx = max(weights.values()) if weights else 1
    for mu, wt in sorted(weights.items(), key=lambda kv: kv[1]):
        m = mmask(view, mu)
        if m is None: continue
        k = (0.42 + 0.58 * (wt / mx)) * m
        rgb = rgb * (1 - k[..., None]) + b[..., :3] * k[..., None]
    im = Image.fromarray(np.dstack([np.clip(rgb, 0, 255), b[..., 3]]).astype(np.uint8), 'RGBA')
    if crop: im = im.crop(crop)
    im = im.resize((w, round(w * im.size[1] / im.size[0])), Image.LANCZOS); fade(im).save(O + out, 'WEBP', quality=88); print(out, im.size)

# per plan day: which muscles it trains, from data.js (first tag a full set, the rest half), drawn from the side that shows them best
js = subprocess.run(['node', '-e', 'const m=require("./app/data.js");console.log(JSON.stringify({DAYS:m.DAYS,TAGS:m.TAGS,EX:m.EXERCISES.map(e=>[e.id,e.m])}))'], capture_output=True, text=True).stdout
D = json.loads(js); EXM = dict(D["EX"])
for dk, day in D["DAYS"].items():
    wts = {}
    for it in day["items"]:
        for i, mu in enumerate(D["TAGS"].get(it["ex"], [EXM.get(it["ex"], "Other")])):
            if mu in MUS: wts[mu] = wts.get(mu, 0) + it["sets"] * (1 if i == 0 else .5)
    side = lambda v: sum(wt for mu, wt in wts.items() if mmask(v, mu) is not None and mmask(v, mu).max() > .5)
    v = 'front' if side('front') >= side('back') else 'back'
    heat(v, wts, 'day-%s.webp' % dk, 420)
