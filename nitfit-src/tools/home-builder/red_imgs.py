# 15.43 (Nit, 24 Dec 2026): the lit muscle has the same red as its number and as Scale weight (#FF6482).
# Reads the red-orange pictures in assets/r4 (c-*, m-*) and body-v4 and writes the red ones to assets/r5.
# Run from nitfit-src:  python3 tools/home-builder/red_imgs.py
from PIL import Image
import numpy as np, glob, os
O = 'assets/r5/'; os.makedirs(O, exist_ok=True)
T = (.708, .189, 12.0)   # #FF6482 as OKLCH: lightness, colour strength, hue
def red(im, w=None):
    a = np.asarray(im.convert('RGBA')).astype(float); v = a[..., :3] / 255
    v = np.where(v <= .04045, v / 12.92, ((v + .055) / 1.055) ** 2.4)
    M1 = np.array([[.4122214708, .5363325363, .0514459945], [.2119034982, .6806995451, .1073969566], [.0883024619, .2817188376, .6299787005]])
    M2 = np.array([[.2104542553, .793617785, -.0040720468], [1.9779984951, -2.428592205, .4505937099], [.0259040371, .7827717662, -.808675766]])
    lab = np.cbrt(v @ M1.T) @ M2.T; L = lab[..., 0]; C = np.hypot(lab[..., 1], lab[..., 2])
    k = np.clip((C - .045) / .05, 0, 1)                       # how lit a pixel is; the grey body stays as it is
    lit = (k > .99) & (a[..., 3] > 200) & (C > .15)
    ml = np.median(L[lit]) if lit.any() else .62; mc = np.median(C[lit]) if lit.any() else .21
    L2 = np.clip(L + (T[0] - ml) * np.clip(L / ml, 0, 1) ** 1.4, 0, .97); C2 = C * T[1] / mc
    H = np.radians(T[2]); n = np.stack([L2, C2 * np.cos(H), C2 * np.sin(H)], -1)
    lms = (n @ np.linalg.inv(M2).T) ** 3; r = np.clip(lms @ np.linalg.inv(M1).T, 0, 1)
    r = np.where(r <= .0031308, r * 12.92, 1.055 * r ** (1 / 2.4) - .055) * 255
    a[..., :3] = a[..., :3] * (1 - k[..., None]) + r * k[..., None]
    return Image.fromarray(np.clip(a, 0, 255).astype(np.uint8), 'RGBA')
if __name__ == '__main__':
    for f in sorted(glob.glob('assets/r4/c-*.webp') + glob.glob('assets/r4/m-*.webp')):
        red(Image.open(f)).save(O + os.path.basename(f), 'WEBP', quality=88)
    for v in ('front', 'back'):   # the whole lit body and the dark one, for "Tap a muscle"
        b = Image.open('assets/body-v4/%s.webp' % v).convert('RGBA').resize((750, 1536), Image.LANCZOS)
        red(b).save(O + 'b-%s.webp' % v, 'WEBP', quality=84)
        x = np.asarray(b).astype(float); lum = .3 * x[..., 0] + .59 * x[..., 1] + .11 * x[..., 2]
        g = np.stack([lum * .46 + 8, lum * .45 + 8, lum * .47 + 9], -1)
        Image.fromarray(np.dstack([np.clip(g, 0, 255), x[..., 3]]).astype(np.uint8), 'RGBA').save(O + 'd-%s.webp' % v, 'WEBP', quality=82)
    print(len(os.listdir(O)), 'pictures')
    # "Tap a muscle": one mask per muscle and side, and a small map that says which muscle is under the finger
    import string
    G = ["Chest","Upper Back","Lats","Traps","Front Delts","Side Delts","Rear Delts","Biceps","Triceps","Forearms","Neck","Abs","Obliques","Lower Back","Glutes","Quads","Hamstrings","Adductors","Calves","Upper Chest","Mid Chest","Lower Chest","Abductors","Outer Calf","Inner Calf"]
    K = {'chest': ['Upper Chest', 'Mid Chest', 'Lower Chest'], 'biceps': ['Biceps'], 'triceps': ['Triceps'], 'frontdelts': ['Front Delts'], 'sidedelts': ['Side Delts'], 'reardelts': ['Rear Delts'],
         'lats': ['Lats'], 'upperback': ['Upper Back'], 'traps': ['Traps'], 'abs': ['Abs'], 'forearms': ['Forearms'], 'quads': ['Quads'], 'hams': ['Hamstrings'], 'glutes': ['Glutes'], 'calves': ['Outer Calf', 'Inner Calf']}
    out = {}
    for v in ('front', 'back'):
        hit = np.zeros((154, 75), int); best = np.zeros((154, 75))
        for n, (k, gs) in enumerate(K.items()):
            mk = None
            for g in gs:
                f = 'assets/body-v4/m/%s-%d.png' % (v, G.index(g) + 1)
                if not os.path.exists(f): continue
                m = np.asarray(Image.open(f).convert('LA')).astype(float); m = m[..., 0] / 255 * m[..., 1] / 255
                mk = m if mk is None else np.maximum(mk, m)
            if mk is None: continue
            mk = np.clip((mk - .45) / .2, 0, 1); im = Image.fromarray((mk * 255).astype(np.uint8))
            a = im.resize((500, 1024), Image.LANCZOS); z = Image.new('LA', a.size, 255); z.putalpha(a); z.save(O + 'k-%s-%s.png' % (v, k), optimize=True)
            s = np.asarray(im.resize((75, 154), Image.BOX)).astype(float); w = s > np.maximum(best, 40); hit[w] = n + 1; best[w] = s[w]
        out[v] = '/'.join(''.join('.' if c == 0 else string.ascii_lowercase[c - 1] for c in r) for r in hit)
    rle = lambda s: __import__('re').sub(r'(.)\1{2,}', lambda m: m.group(1) + str(len(m.group(0))), s)
    open('home/dash6map.js', 'w').write('// made by tools/home-builder/red_imgs.py: which muscle is under a finger, 75 x 154 squares a side ("a7" = a seven times)\n'
        + 'const N6HIT = ' + __import__('json').dumps(dict(k=list(K), front=rle(out['front']), back=rle(out['back'])), separators=(',', ':')) + ';\n')
