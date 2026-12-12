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
    # 14.2: crisp edges. The masks are half size, so their soft edge spilled colour onto the
    # muscles next door (Nit, 12 Dec: triceps lit other arm parts). Keep only the solid core.
    mk = np.clip((mk - 0.45) / 0.2, 0, 1)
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
# session rows: one picture per workout type. 14.2: chest no longer lights the front delts and
# legs no longer light the calves (Nit, 12 Dec 2026: highlighting must be 100% right).
BK = (300, 170, 1200, 1170); FR = (330, 170, 1170, 1170)
make('back', ['Lats', 'Upper Back', 'Rear Delts', 'Side Delts', 'Traps'], BK, 132, 't-sback.webp')
make('front', ['Upper Chest', 'Mid Chest', 'Lower Chest', 'Biceps'], FR, 132, 't-schest.webp')
make('front', ['Quads', 'Adductors'], (330, 1300, 1170, 2310), 132, 't-slegs.webp')
# exercise rows: one muscle each
make('front', ['Biceps'], FR, 132, 't-biceps.webp')
make('front', ['Front Delts'], FR, 132, 't-frontdelts.webp')
make('front', ['Side Delts'], FR, 132, 't-sidedelts.webp')
make('front', ['Mid Chest'], FR, 132, 't-midchest.webp')
make('front', ['Upper Chest'], FR, 132, 't-upchest.webp')
make('back', ['Lats'], BK, 132, 't-lats.webp')
make('back', ['Rear Delts'], BK, 132, 't-reardelts.webp')
make('back', ['Triceps'], BK, 132, 't-triceps.webp')
make('back', ['Upper Back'], BK, 132, 't-upperback.webp')
# Training score page, Sets card: the muscles that day's workout trained, front and back (14.2: one pair per workout type)
make('front', ['Front Delts', 'Side Delts'], CROP, 180, 'day-b-front.webp')
make('back', ['Lats', 'Upper Back', 'Rear Delts', 'Traps', 'Side Delts'], CROP, 180, 'day-b-back.webp')
make('front', ['Upper Chest', 'Mid Chest', 'Lower Chest', 'Biceps'], CROP, 180, 'day-c-front.webp')
make('back', ['Triceps', 'Rear Delts'], CROP, 180, 'day-c-back.webp')
make('front', ['Quads', 'Adductors'], (250, 1100, 1250, 2620), 180, 'day-l-front.webp')
make('back', ['Hamstrings', 'Glutes'], (250, 1100, 1250, 2620), 180, 'day-l-back.webp')
