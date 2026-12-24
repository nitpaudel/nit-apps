# Clouds, fog, rain and snow for the sky of Weigh-in (15.46). Drawn from numbers, no photos. Only the see-through part of each picture
# is used (as a mask), the color comes from the time of day in home/weigh-in-sky.js. Run: python3 tools/pictures/make_weather.py
import numpy as np
from PIL import Image
rng = np.random.default_rng(11); O = 'pictures/weather/'
def per(w, h, gx, gy):          # one layer of soft noise that meets itself at the left and right edge
    g = rng.random((gy + 3, gx)).astype('float32'); g = np.concatenate([g[:, -2:], g, g[:, :2]], 1)
    im = Image.fromarray(g).resize((round(w * (gx + 4) / gx), round(h * (gy + 3) / gy)), Image.BICUBIC); a = np.asarray(im); x0 = round(2 * w / gx); y0 = round(h / gy)
    return a[y0:y0 + h, x0:x0 + w] - .5
def fbm(w, h, gx, gy, n, k=.52):
    o = np.zeros((h, w)); a = 1
    for i in range(n): o += per(w, h, gx * 2 ** i, gy * 2 ** i) * a; a *= k
    return o
sm = lambda a, b, v: (lambda t: t * t * (3 - 2 * t))(np.clip((v - a) / (b - a), 0, 1))
def warp(a, dx, dy):
    h, w = a.shape; y, x = np.mgrid[0:h, 0:w]; return a[np.clip(y + dy, 0, h - 1).astype(int), (x + dx).astype(int) % w]
def save(a, n, q=70):
    a = np.clip(a * 255, 0, 255).astype('uint8'); im = Image.merge('LA', (Image.new('L', (a.shape[1], a.shape[0]), 255), Image.fromarray(a))).convert('RGBA'); im.save(O + n + '.webp', quality=q, alpha_quality=q, method=6, exact=False)
def puff(w, h, blobs, base, n):   # one heap cloud: round heads, a flat soft base, light from above
    y, x = np.mgrid[0:h, 0:w].astype('float32'); dx, dy = fbm(w, h, 7, 4, 5) * 46, fbm(w, h, 7, 4, 5) * 40; X, Y = x + dx, y + dy
    H = np.full((h, w), -1.)
    for cx, cy, r in blobs: H = np.maximum(H, 1 - ((X - cx * w) ** 2 + ((Y - cy * h) * 1.12) ** 2) / (r * w) ** 2)
    H = H + fbm(w, h, 12, 7, 5) * .5; H = np.where(H > 0, np.sqrt(np.maximum(H, 0)), 0)
    cov = sm(.12, .62, H) * (1 - sm(base - .16, base + .10, Y / h))
    up = np.roll(H, 9, 0); lit = np.clip(.62 + (H - up) * 2.4 + fbm(w, h, 16, 9, 4) * .34, .30, 1) * (1 - .45 * sm(.25, base, y / h))
    e = sm(0, .06, x / w) * sm(0, .06, 1 - x / w) * sm(0, .08, y / h); save(cov * lit * e, n)
puff(600, 270, [(.30, .60, .135), (.44, .44, .17), (.58, .52, .15), (.70, .64, .11), (.19, .70, .08), (.50, .68, .20)], .80, 'cloud1')
puff(520, 220, [(.34, .58, .15), (.52, .48, .16), (.68, .62, .12), (.22, .70, .08), (.50, .70, .2)], .80, 'cloud2')
# a full grey sky, a wide strip that repeats
w, h = 960, 380; a = fbm(w, h, 5, 3, 6, .56); a = warp(a, fbm(w, h, 4, 3, 4) * 70, fbm(w, h, 4, 3, 4) * 44); y = np.mgrid[0:h, 0:w][0] / h
save(sm(-.42, .62, a) * (1 - sm(.28, .97, y)) * sm(0, .05, y + .02), 'over')
# fog: long flat veils
w, h = 960, 300; a = fbm(w, h, 3, 6, 5, .5); a = warp(a, fbm(w, h, 3, 3, 3) * 60, fbm(w, h, 3, 3, 3) * 18); y = np.mgrid[0:h, 0:w][0] / h
save(sm(-.5, .6, a) * np.sin(np.pi * np.clip(y, 0, 1)) ** .8 * .9, 'fog', 60)
# rain and snow: tiles that repeat both ways, drawn 2x
def tile(W, H, n, f, name, q=80):
    a = np.zeros((H, W), 'float32')
    for _ in range(n): f(a, W, H)
    save(a, name, q)
def drop(a, W, H):
    x, y, l, v = rng.random() * W, rng.random() * H, 26 + rng.random() * 44, .25 + rng.random() * .75
    for i in range(int(l)):
        X = x; k = v * (i / l) ** 1.4; xi = int(np.floor(X)); fr = X - xi; yy = int(y + i) % H; a[yy, xi % W] = max(a[yy, xi % W], k * (1 - fr)); a[yy, (xi + 1) % W] = max(a[yy, (xi + 1) % W], k * fr)
def flake(a, W, H):
    cx, cy, r, v = rng.random() * W, rng.random() * H, .9 + rng.random() ** 2 * 2.6, .35 + rng.random() * .65
    for yy in range(int(cy - 7), int(cy + 8)):
        for xx in range(int(cx - 7), int(cx + 8)): a[yy % H, xx % W] = max(a[yy % H, xx % W], v * np.exp(-((xx - cx) ** 2 + (yy - cy) ** 2) / (r * r)))
tile(480, 640, 74, drop, 'rain'); tile(480, 480, 58, flake, 'snow')
# 15.49 (Nit: "the cloudy weather is looking very bad ... a realism kind of a thing"): by day no cloud shapes. Two very soft veils of high, thin
# cloud: only big slow differences in light, no edges, and a little grain so a dark sky never shows steps
def veil(gx, gy, amt, lo, hi, n, foot):
    w, h = 600, 267; a = fbm(w, h, gx, gy, 4, .42); a = warp(a, fbm(w, h, 3, 2, 3) * 60, fbm(w, h, 3, 2, 3) * 27); y = np.mgrid[0:h, 0:w][0] / h
    a = (a - a.min()) / (a.max() - a.min()); v = (1 - amt + amt * sm(lo, hi, a)) * (1 - sm(foot, 1, y)); v = v + rng.normal(0, .010, v.shape) * (v > .02); save(v, n, 78)
veil(2, 3, .62, .12, .90, 'veil1', .30); veil(3, 7, .92, .30, .95, 'veil2', .42)
