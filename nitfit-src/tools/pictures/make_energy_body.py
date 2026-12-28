# The body of the Energy card (health/energy.js), made from the big body of the Workout tab.
# Out: pictures/body/energy-lines.webp and energy-lines-small.webp. They hold no colour, only how strong the light is at each place:
# the fibres of the muscles, the bones and a thin edge. The app uses them as a mask over a colour that runs up the body.
# Run from nitfit-src: python3 tools/pictures/make_energy_body.py   (needs numpy and Pillow)
import numpy as np
from PIL import Image, ImageFilter

im = Image.open('pictures/body/front-lit.webp').convert('RGBA')
A = np.asarray(im.getchannel('A')).astype(float) / 255
RGB = np.asarray(im.convert('RGB')).astype(float)
inside = (A > .4).astype(float)

def blur(x, r):
    p = Image.fromarray(np.clip(x, 0, 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(r))
    return np.asarray(p).astype(float)
def within(x, r):  # a blur that doesn't mix in the empty room around the body
    return blur(x, r) / np.maximum(blur(inside * 255, r) / 255, .05)

shine = np.where(A > .4, RGB[..., 1] * .6 + RGB[..., 2] * .4, 0)  # bones and the shine on a muscle are bright here
shape = np.where(A > .5, RGB[..., 0] * .75, 0)                    # and the shape of the muscles here
fibres, parts, form = within(shine, 1.1) - within(shine, 5), within(shine, 3) - within(shine, 16), within(shape, 5) - within(shape, 34)
head = np.clip((170 - np.arange(A.shape[0])) / 40, 0, 1)[:, None]  # the face is softer than the rest
v = np.clip(.27 + fibres / 72 * (1 - .55 * head) + parts / 140 * (1 - .35 * head) + form / 175 * (1 - .35 * head), 0, None) * 1.18
v = v / (1 + np.maximum(0, v - .6) * .55)
edge = np.clip((.86 - blur(A * 255, 3) / 255) * 4, 0, 1)
light = np.clip((blur(A * 255, 1.4) / 255 - .5) * 3 + .5, 0, 1) * np.clip(np.maximum(v, edge * .62), .12, 1)
big = Image.fromarray((light * 255).astype(np.uint8)).crop((10, 0, 585, 1212)).resize((474, 1000), Image.LANCZOS)

def save(p, name, quality):
    out = Image.new('RGBA', p.size, (255, 255, 255, 0)); out.putalpha(p)
    out.save('pictures/body/' + name, quality=50, method=6, alpha_quality=quality)
save(big, 'energy-lines.webp', 74)
save(big.resize((199, 420), Image.LANCZOS).point(lambda x: min(255, int(x * 1.25))), 'energy-lines-small.webp', 80)
