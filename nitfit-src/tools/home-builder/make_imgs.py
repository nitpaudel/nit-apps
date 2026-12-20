# Makes the muscle pictures for the new dashboard from the app's own body-v4 pictures.
# Run from nitfit-src:  python3 tools/home-builder/make_imgs.py
from PIL import Image
import numpy as np, os
A = 'assets/body-v4/'; O = 'assets/r4/'
G = ["Chest","Upper Back","Lats","Traps","Front Delts","Side Delts","Rear Delts","Biceps","Triceps","Forearms","Neck","Abs","Obliques","Lower Back","Glutes","Quads","Hamstrings","Adductors","Calves","Upper Chest","Mid Chest","Lower Chest","Abductors","Outer Calf","Inner Calf"]
def make(view, muscles, crop, w, out, body_only=False):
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
    im = im.crop(crop)
    if body_only:
        # 14.4: leg days show no arms or hands (Nit, 12 Dec): keep only the body that joins the middle
        from PIL import ImageDraw, ImageFilter
        fm = 0
        for arm in ('Forearms', 'Biceps', 'Triceps'):
            f = A + 'm/%s-%d.png' % (view, G.index(arm) + 1)
            if not os.path.exists(f): continue
            fa = np.asarray(Image.open(f).convert('LA').resize((b.shape[1], b.shape[0])).crop(crop)).astype(float)
            fm = np.maximum(fm, (fa[..., 1] / 255.0) * (fa[..., 0] / 255.0))
        fm = np.asarray(Image.fromarray((np.asarray(fm) * 255).astype(np.uint8)).filter(ImageFilter.MaxFilter(9))).astype(float) / 255
        al = Image.fromarray((np.asarray(im.getchannel('A')).astype(float) * (fm < .2)).astype(np.uint8))
        bw = al.point(lambda v: 255 if v > 24 else 0)
        ImageDraw.floodfill(bw, (bw.width // 2, 12), 128)
        keep = bw.point(lambda v: 255 if v == 128 else 0).filter(ImageFilter.MaxFilter(5))
        im.putalpha(Image.fromarray((np.asarray(al).astype(float) * np.asarray(keep) / 255).astype(np.uint8)))
    im = im.resize((w, round(w * im.size[1] / im.size[0])), Image.LANCZOS); im = fade(im); im.save(O + out, 'WEBP', quality=88)
    print(out, im.size)
def fade(im):
    # 14.5: no hard straight cuts (Nit, 13 Dec: Apple would never). Wherever the body runs into an
    # edge of the picture, it fades out smoothly to clear. The more body the edge cuts, the longer the fade.
    a = np.asarray(im.getchannel('A')).astype(float); H, W = a.shape; m = np.ones_like(a)
    ss = lambda t: t * t * (3 - 2 * t)
    for side in ('t', 'b', 'l', 'r'):
        e = {'t': a[0], 'b': a[-1], 'l': a[:, 0], 'r': a[:, -1]}[side]; cov = float((e > 40).mean())
        if cov < .01: continue
        n = H if side in 'tb' else W; L = max(4, int(n * min(.28, .07 + .26 * cov)))
        r = ss(np.clip(np.arange(n) / L, 0, 1))
        if side == 'b' or side == 'r': r = r[::-1]
        m *= r[:, None] if side in 'tb' else r[None, :]
    im = im.copy(); im.putalpha(Image.fromarray((a * m).astype(np.uint8))); return im
# same framing for every muscle card: head to hips, 1000 x 1520 of the 1500 x 3072 picture
CROP = (250, 0, 1250, 1560)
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
# 14.4 leg day: core to feet, no arms; quads, hamstrings, glutes and calves
LOW = (420, 880, 1080, 3060)
make('front', ['Quads', 'Adductors', 'Inner Calf'], LOW, 180, 'day-l-front.webp', True)
make('back', ['Glutes', 'Hamstrings', 'Outer Calf', 'Inner Calf'], LOW, 180, 'day-l-back.webp', True)
# push day: chest, front and side delts, triceps. pull day: lats, upper back, rear delts, traps, biceps
make('front', ['Upper Chest', 'Mid Chest', 'Lower Chest', 'Front Delts', 'Side Delts'], CROP, 180, 'day-p-front.webp')
make('back', ['Triceps', 'Side Delts'], CROP, 180, 'day-p-back.webp')
make('front', ['Biceps'], CROP, 180, 'day-u-front.webp')
make('back', ['Lats', 'Upper Back', 'Rear Delts', 'Traps'], CROP, 180, 'day-u-back.webp')
# exercise rows for leg exercises
LR = (330, 1250, 1170, 2250)
make('front', ['Quads'], LR, 132, 't-quads.webp')
make('back', ['Hamstrings'], LR, 132, 't-hams.webp')
make('back', ['Outer Calf', 'Inner Calf'], (330, 1900, 1170, 2900), 132, 't-calves.webp')
make('back', ['Glutes', 'Hamstrings', 'Outer Calf', 'Inner Calf'], (330, 1250, 1170, 2900), 132, 't-slegs-b.webp')
# 14.4 session rows for the push and pull days
make('front', ['Upper Chest', 'Mid Chest', 'Lower Chest', 'Front Delts', 'Side Delts'], FR, 132, 't-spush.webp')
make('back', ['Lats', 'Upper Back', 'Rear Delts', 'Traps'], BK, 132, 't-spull.webp')
# 14.4.1 upper-body days: the full arms down to the wrist, not cut off (Nit, 12 Dec)
ARMS = (170, 0, 1330, 1385)
for t, fm, bm in [('p', ['Upper Chest', 'Mid Chest', 'Lower Chest', 'Front Delts', 'Side Delts'], ['Triceps', 'Side Delts']),
                  ('u', ['Biceps'], ['Lats', 'Upper Back', 'Rear Delts', 'Traps']),
                  ('b', ['Front Delts', 'Side Delts'], ['Lats', 'Upper Back', 'Rear Delts', 'Traps', 'Side Delts']),
                  ('c', ['Upper Chest', 'Mid Chest', 'Lower Chest', 'Biceps'], ['Triceps', 'Rear Delts'])]:
    make('front', fm, ARMS, 200, 'day-%s-front.webp' % t)
    make('back', bm, ARMS, 200, 'day-%s-back.webp' % t)

# 14.5: the two big muscle pictures on the muscle pages get the same soft edges (made once from the originals)
for f in ('m-lats.webp', 'm-sidedelts.webp'):
    src = 'tools/home-builder/orig/' + f
    if not os.path.exists(src):
        os.makedirs('tools/home-builder/orig', exist_ok=True); Image.open(O + f).save(src, 'WEBP', lossless=True)
    fade(Image.open(src).convert('RGBA')).save(O + f, 'WEBP', quality=90); print(f)
