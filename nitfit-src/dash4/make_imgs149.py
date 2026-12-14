# 14.9 (Nit, 14 Dec): chest, hamstrings and glutes outlines must follow the real muscle, and forearms must show.
# The stock masks for these three are rough blocks. Here the mask is fitted to the picture itself: the muscles
# are red and the pale lines between them are the borders, so we keep the red patches the rough mask points at.
src = open('dash4/make_imgs.py').read(); exec(src[:src.index('# same framing')])
from scipy import ndimage as ndi
def fitted(view, muscles, grow=70, core=22):
    # watershed: the rough mask's middle grows through the red muscle and stops at the pale lines between muscles
    from skimage.segmentation import watershed
    b = np.asarray(Image.open(A + view + '.webp').convert('RGBA')).astype(float)
    r, g = b[..., 0], b[..., 1]
    pale = np.clip(1 - (r - g) / 120.0, 0, 1)                       # 0 on red muscle, 1 on the pale lines
    pale = ndi.gaussian_filter(pale, 1.5)
    crude = np.zeros(b.shape[:2])
    for mu in muscles:
        m = Image.open(A + 'm/%s-%d.png' % (view, G.index(mu) + 1)).convert('LA').resize((b.shape[1], b.shape[0]), Image.LANCZOS)
        ma = np.asarray(m).astype(float); crude = np.maximum(crude, (ma[..., 1] / 255.0) * (ma[..., 0] / 255.0))
    cm = crude > .5
    marks = np.zeros(b.shape[:2], np.int32)
    marks[ndi.binary_erosion(cm, iterations=core)] = 1
    marks[~ndi.binary_dilation(cm, iterations=grow) | (b[..., 3] < 60)] = 2
    lab = watershed(pale, marks)
    mk = lab == 1
    mk = ndi.binary_opening(mk, iterations=2); mk = ndi.binary_fill_holes(mk)
    mk = ndi.gaussian_filter(mk.astype(float), 1.2)
    # the pale lines inside the outline stay dark, so only muscle lights up (no white rim)
    red = np.clip((ndi.gaussian_filter(r - g, 1.0) - 45) / 45, 0, 1)
    return mk * red
def make2(view, muscles, crop, w, out, **kw):
    b = np.asarray(Image.open(A + view + '.webp').convert('RGBA')).astype(float); mk = fitted(view, muscles, **kw)
    lum = 0.3 * b[..., 0] + 0.59 * b[..., 1] + 0.11 * b[..., 2]
    dark = np.stack([lum * 0.50 + 6, lum * 0.40 + 5, lum * 0.37 + 5], -1)
    rgb = dark * (1 - mk[..., None]) + b[..., :3] * mk[..., None]
    im = Image.fromarray(np.dstack([np.clip(rgb, 0, 255), b[..., 3]]).astype(np.uint8), 'RGBA')
    sx = b.shape[1] / 1500; crop = tuple(round(v * sx) for v in crop)
    im = im.crop(crop); im = im.resize((w, round(w * im.size[1] / im.size[0])), Image.LANCZOS); im = fade(im); im.save(O + out, 'WEBP', quality=88)
    print(out, im.size)
UP = (250, 0, 1250, 1560); LEGS = (250, 1000, 1250, 2560)
if __name__ == '__main__' or True:
    make2('front', ['Upper Chest', 'Mid Chest', 'Lower Chest'], UP, 200, 'c-chest.webp')
    make2('back', ['Hamstrings'], LEGS, 200, 'c-hams.webp')
    make2('back', ['Glutes'], LEGS, 200, 'c-glutes.webp')
    make('front', ['Forearms'], (250, 500, 1250, 2060), 200, 'c-forearms.webp')   # down to the hands, so the forearms show
