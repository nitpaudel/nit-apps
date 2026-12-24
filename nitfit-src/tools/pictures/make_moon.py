# The moon for the night on Weigh-in (15.45). Drawn from numbers, no photo: the dark seas sit where they are on the real moon.
# Run from nitfit-src:  python3 tools/pictures/make_moon.py
import numpy as np
from PIL import Image
N = 480; rng = np.random.default_rng(7)
def noise(oct0, n):
    out = np.zeros((N, N)); a = 1.0
    for o in range(n):
        g = oct0 * 2 ** o; im = Image.fromarray(rng.random((g, g)).astype("float32")).resize((N, N), Image.BICUBIC); out += (np.asarray(im) - .5) * a; a *= .55
    return out
y, x = np.mgrid[0:N, 0:N]; X = (x - N / 2 + .5) / (N / 2); Y = -(y - N / 2 + .5) / (N / 2); R = np.hypot(X, Y)
wx = X + noise(6, 5) * .13; wy = Y + noise(6, 5) * .13
sea = np.zeros((N, N))
# (lat, lon, radius lat, radius lon, how dark): Imbrium, Serenity, Tranquility, Crisium, Fertility, Nectar, Clouds, Moisture, Storms x3, Cold x2, Islands, Vapors
for la, lo, ra, rb, d in [(33,-16,17,20,.95),(27,18,10,11,1),(8,31,11,15,1),(17,59,7,9,1),(-6,51,12,10,.85),(-15,35,6,6,.8),(-20,-17,10,12,.85),(-24,-39,7,7,.95),(20,-55,16,14,.9),(4,-48,13,17,.9),(40,-58,9,9,.75),(56,-20,3.5,18,.6),(56,15,3.5,18,.55),(-6,-26,9,13,.8),(13,4,5,6,.65)]:
    a, o = np.radians(la), np.radians(lo); cx, cy = np.cos(a) * np.sin(o), np.sin(a); sx, sy = np.sin(np.radians(rb)) * max(.35, np.cos(o)), np.sin(np.radians(ra)) * max(.35, np.cos(a))
    q = np.hypot((wx - cx) / sx, (wy - cy) / sy); sea = np.maximum(sea, d / (1 + np.exp((q - 1) * 9)))
L = .97 - .47 * sea + noise(14, 5) * .10 + noise(60, 3) * .05
def ray(la, lo, core, reach, n, amt):   # a bright young crater with its rays
    global L
    a, o = np.radians(la), np.radians(lo); dx, dy = X - np.cos(a) * np.sin(o), Y - np.sin(a); r = np.hypot(dx, dy); t = np.arctan2(dy, dx); ph = rng.random(4) * 6.28
    s = sum(np.maximum(0, np.cos(t * k + p)) ** 10 for k, p in zip(n, ph)); L = L + amt * np.exp(-(r / core) ** 2) + amt * .5 * s * np.exp(-r / reach) * (r > core * .6)
ray(-43, -11, .045, .32, (5, 7, 3), .17); ray(10, -20, .05, .10, (6, 5), .15); ray(8, -38, .028, .07, (6, 5), .12); ray(24, -47, .022, .05, (5,), .16)
L *= .80 + .20 * np.sqrt(np.clip(1 - R ** 2, 0, 1)) ** .6
L = np.clip(L, 0, 1); a, b = np.array([80, 75, 73.]), np.array([252, 246, 236.]); im = a + (b - a) * L[..., None] ** 1.25
Image.fromarray(np.clip(im, 0, 255).astype("uint8")).resize((120, 120), Image.LANCZOS).save('pictures/weather/moon.webp', quality=82, method=6)
