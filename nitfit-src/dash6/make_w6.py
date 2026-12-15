# NitFit 15.1: one look for every muscle picture in Workout. Trained muscles are painted at full
# strength, everything else is the dark body. No half-red muscles, so every picture matches.
# Run from nitfit-src:  python3 dash6/make_w6.py
from PIL import Image
import numpy as np, os, json, subprocess
A = 'assets/body-v4/'; O = 'assets/w6/'; os.makedirs(O, exist_ok=True)
G = ["Chest","Upper Back","Lats","Traps","Front Delts","Side Delts","Rear Delts","Biceps","Triceps","Forearms","Neck","Abs","Obliques","Lower Back","Glutes","Quads","Hamstrings","Adductors","Calves","Upper Chest","Mid Chest","Lower Chest","Abductors","Outer Calf","Inner Calf"]
PARTS = {"Chest": ["Upper Chest", "Mid Chest", "Lower Chest"], "Calves": ["Outer Calf", "Inner Calf"], "Glutes": ["Glutes", "Abductors"]}
W = 750; H = round(3072 * W / 1500)
MC = {}
def mask(view, mu):
    f = A + 'm/%s-%d.png' % (view, G.index(mu) + 1)
    if not os.path.exists(f): return None
    ma = np.asarray(Image.open(f).convert('LA').resize((W, H), Image.LANCZOS)).astype(float)
    m = (ma[..., 1] / 255.0) * (ma[..., 0] / 255.0)
    return np.clip((m - 0.42) / 0.2, 0, 1)
def mmask(view, muscle):
    k = (view, muscle)
    if k in MC: return MC[k]
    out = None
    for p in PARTS.get(muscle, [muscle]):
        m = mask(view, p) if p in G else None
        if m is not None: out = m if out is None else np.maximum(out, m)
    if out is not None and out.max() < .5: out = None
    MC[k] = out; return out
base = {v: np.asarray(Image.open(A + v + '.webp').convert('RGBA').resize((W, H), Image.LANCZOS)).astype(float) for v in ('front', 'back')}
def paint(view, muscles):
    b = base[view]; lum = 0.3 * b[..., 0] + 0.59 * b[..., 1] + 0.11 * b[..., 2]
    rgb = np.stack([lum * 0.46 + 6, lum * 0.38 + 5, lum * 0.36 + 5], -1); hit = np.zeros(b.shape[:2])
    for mu in muscles:
        m = mmask(view, mu)
        if m is None: continue
        hit = np.maximum(hit, m)
    rgb = rgb * (1 - hit[..., None]) + np.minimum(255, b[..., :3] * 1.08)[..., None, :][..., 0, :] * hit[..., None]
    return np.dstack([np.clip(rgb, 0, 255), b[..., 3]]).astype(np.uint8), hit
def pick_view(muscles):
    sc = lambda v: sum((float((mmask(v, mu) > .5).sum()) if mmask(v, mu) is not None else 0) * (3 if i == 0 else 1) for i, mu in enumerate(muscles))
    return 'front' if sc('front') >= sc('back') else 'back'
def save(arr, out, w, box=None):
    im = Image.fromarray(arr, 'RGBA')
    if box: im = im.crop(box)
    im = im.resize((w, round(w * im.size[1] / im.size[0])), Image.LANCZOS); im.save(O + out, 'WEBP', quality=88); return im.size

js = subprocess.run(['node', '-e', 'const m=require("./data.js");console.log(JSON.stringify({DAYS:m.DAYS,TAGS:m.TAGS,EX:m.EXERCISES.map(e=>[e.id,e.m])}))'], capture_output=True, text=True).stdout
D = json.loads(js); EXM = dict(D["EX"]); info = {"day": {}, "ex": {}}
tags = lambda ex: [t for t in D["TAGS"].get(ex, [EXM.get(ex, "Other")])]
# plan days: the whole body, every muscle that gets 2 or more hard sets lit fully
for dk, day in D["DAYS"].items():
    wts = {}
    for it in day["items"]:
        for i, mu in enumerate(tags(it["ex"])):
            wts[mu] = wts.get(mu, 0) + it["sets"] * (1 if i == 0 else .5)
    lit = [mu for mu, w in sorted(wts.items(), key=lambda kv: -kv[1]) if w >= 2]
    v = pick_view(lit); arr, _ = paint(v, lit)
    info["day"][dk] = {"view": v, "size": save(arr, 'day-%s.webp' % dk, 520)}
# exercises: a close crop around the muscles it trains
for ex in EXM:
    t = tags(ex); v = pick_view(t); arr, hit = paint(v, t)
    ys, xs = np.where(hit > .5)
    if not len(ys): ys, xs = np.array([H * .2, H * .6]), np.array([W * .2, W * .8])
    cx, cy = (xs.min() + xs.max()) / 2, (ys.min() + ys.max()) / 2
    bw = max(xs.max() - xs.min(), 0.42 * W) * 1.45; bh = max(ys.max() - ys.min(), 0.1 * H) * 1.5
    bh = max(bh, bw * 1.0); bw = max(bw, bh / 1.0)
    box = (int(cx - bw / 2), int(cy - bh * .52), int(cx + bw / 2), int(cy + bh * .48))
    info["ex"][ex] = save(arr, 'e-%s.webp' % ex, 360, box)
json.dump(info, open(O + 'info.json', 'w'))
print(len(info["ex"]), "exercises,", len(info["day"]), "days")
