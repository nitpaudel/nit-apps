# 15.52 (Nit, 24 Dec 2026): the neck lit by itself. Before, a straight cut also lit a piece of the traps. Two smooth outlines, drawn on
# the body pictures: in front the two long muscles from the jaw to the breastbone with the throat between them, at the back the neck from under
# the skull down to where the traps begin. Writes:
#   pictures/body/mask-front-neck.png and mask-back-neck.png   the masks for the big body
#   pictures/muscles-small/Neck.webp, Neck back.webp           the small pictures in lists
#   pictures/muscles-small/No muscle.webp                      the same with nothing lit (an exercise with no muscle set)
#   pictures/cards/neck.webp                                   the one of Body size
# Run from nitfit-src:  python3 tools/pictures/make_neck.py
from PIL import Image, ImageDraw, ImageFilter
import numpy as np
O = 'pictures/'; W, H = 600, 1229; K = W / 1500
F = [(268, 575), (300, 598), (345, 628), (400, 660), (445, 667), (490, 662), (540, 630), (585, 598), (608, 575), (609, 660), (601, 715), (586, 770), (563, 838), (535, 886), (497, 926), (447, 950), (390, 926), (350, 886), (325, 838), (300, 770), (281, 715), (267, 660)]
B = [(262, 448), (300, 425), (370, 405), (450, 398), (530, 405), (600, 425), (633, 448), (626, 540), (619, 628), (560, 640), (505, 668), (450, 715), (395, 668), (340, 640), (276, 628), (270, 540)]
def curve(P, corners):   # a smooth closed line through the points, with real corners where the neck meets the jaw
    n, out = len(P), []
    for i in range(n):
        a, b, c, d = P[i - 1], P[i], P[(i + 1) % n], P[(i + 2) % n]
        if i in corners: a = b
        if (i + 1) % n in corners: d = c
        for t in np.linspace(0, 1, 14, endpoint=False):
            out.append(tuple(.5 * (2 * b[k] + (c[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * t * t + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * t ** 3) for k in (0, 1)))
    return out
def mask(P, corners, alpha):
    S = 4; im = Image.new('L', (W * S, H * S), 0)
    ImageDraw.Draw(im).polygon([((495 + x / 1.7647) * K * S, y / 1.7647 * K * S) for x, y in curve(P, corners)], fill=255)
    m = np.asarray(im.resize((W, H), Image.LANCZOS).filter(ImageFilter.GaussianBlur(.6))).astype(float) / 255
    return m * (alpha > .5)
def save(a, name, q=88): Image.fromarray(np.clip(a, 0, 255).astype(np.uint8), 'RGBA').save(O + name, 'WEBP', quality=q)
rd = lambda f: np.asarray(Image.open(f).convert('RGBA').resize((W, H), Image.LANCZOS)).astype(float)
M = {}
for v, P, c in (('front', F, {0, 8}), ('back', B, {0, 6, 8, 14})):
    d, p = rd(f'pictures/body/{v}-dark.webp'), rd(f'pictures/body/{v}-lit.webp'); m = M[v] = mask(P, c, d[..., 3] / 255)
    z = Image.new('LA', (W, H), 255); z.putalpha(Image.fromarray((m * 255).astype(np.uint8))); z.save(O + f'body/mask-{v}-neck.png', optimize=True)
    lit = d.copy(); lit[..., :3] = d[..., :3] * (1 - m[..., None]) + p[..., :3] * m[..., None]
    def thumb(src, name, box):
        x0, y0, w = box; h = w * 236 / 180; im = Image.fromarray(src.astype(np.uint8), 'RGBA').resize((360, 472), Image.LANCZOS, box=(x0, y0, x0 + w, y0 + h)); a = np.asarray(im).astype(float)
        X, Y = np.meshgrid(np.linspace(0, 1, 360), np.linspace(0, 1, 472)); s = lambda t: np.clip(t, 0, 1) ** 2 * (3 - 2 * np.clip(t, 0, 1))
        a[..., 3] *= s(X / .17) * s((1 - X) / .17) * s((Y + .02) / .13) * s((1 - Y) / .3); save(a, name, 86)
    thumb(lit, 'muscles-small/Neck.webp' if v == 'front' else 'muscles-small/Neck back.webp', (210, 40, 180))
    if v == 'front': thumb(d, 'muscles-small/No muscle.webp', (168, 0, 264))
    if v == 'front':   # the neck of Body size: the old picture's own soft edges, twice as sharp
        c = np.asarray(Image.open('tools/pictures/neck-card-edges.webp').convert('RGBA').resize((400, 624), Image.LANCZOS)).astype(float); n = lit[:624, 100:500].copy(); n[..., 3] = np.minimum(n[..., 3], c[..., 3]); save(n, 'cards/neck.webp', 86)
