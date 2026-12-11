# Makes the muscle pictures for the new dashboard from the app's own body-v4 pictures.
# Run from nitfit-src:  python3 dash4/make_imgs.py
from PIL import Image
import numpy as np, os
A = 'assets/body-v4/'; O = 'assets/r4/'
G = ["Chest","Upper Back","Lats","Traps","Front Delts","Side Delts","Rear Delts","Biceps","Triceps","Forearms","Neck","Abs","Obliques","Lower Back","Glutes","Quads","Hamstrings","Adductors","Calves","Upper Chest","Mid Chest","Lower Chest","Abductors","Outer Calf","Inner Calf"]
def make(view, muscles, crop, w, out):
    b = np.asarray(Image.open(A + view + '.webp').convert('RGBA')).astype(float); mk = np.zeros(b.shape[:2])
    for mu in muscles:
        m = Image.open(A + 'm/%s-%d.png' % (view, G.index(mu) + 1)).convert('LA').resize((b.shape[1], b.shape[0]), Image.LANCZOS)
        ma = np.asarray(m).astype(float); mk = np.maximum(mk, (ma[..., 1] / 255.0) * (ma[..., 0] / 255.0))
    lum = 0.3 * b[..., 0] + 0.59 * b[..., 1] + 0.11 * b[..., 2]
    dark = np.stack([lum * 0.50 + 6, lum * 0.40 + 5, lum * 0.37 + 5], -1)
    rgb = dark * (1 - mk[..., None]) + b[..., :3] * mk[..., None]
    im = Image.fromarray(np.dstack([np.clip(rgb, 0, 255), b[..., 3]]).astype(np.uint8), 'RGBA')
    sx = b.shape[1] / 1500; crop = tuple(round(v * sx) for v in crop)
    im = im.crop(crop); im = im.resize((w, round(w * im.size[1] / im.size[0])), Image.LANCZOS); im.save(O + out, 'WEBP', quality=88)
    print(out, im.size)
# same framing for every muscle card: head to hips, 1000 x 1520 of the 1500 x 3072 picture
CROP = (250, 40, 1250, 1560)
make('back', ['Lats'], CROP, 200, 'c-lats.webp')
make('front', ['Side Delts'], CROP, 200, 'c-sidedelts.webp')
# session rows: one picture per workout type, same box as the exercise rows (132 wide)
make('back', ['Lats', 'Upper Back', 'Rear Delts', 'Side Delts', 'Traps'], (300, 170, 1200, 1170), 132, 't-sback.webp')
make('front', ['Upper Chest', 'Mid Chest', 'Lower Chest', 'Biceps', 'Front Delts'], (330, 170, 1170, 1170), 132, 't-schest.webp')
make('front', ['Quads', 'Adductors', 'Inner Calf'], (330, 1300, 1170, 2310), 132, 't-slegs.webp')
