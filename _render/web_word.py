# Bloom and web size for the footer wordmark. python3 web_word.py <in dir> <out dir>
import sys; import numpy as np; from PIL import Image, ImageFilter, ImageChops
I, O = sys.argv[1:3]
for n in ("word-off", "word-on"):
    i = Image.open(f"{I}/{n}.png").convert("RGB"); a = np.asarray(i).astype(float); b = Image.fromarray((np.clip((a.max(2, keepdims=True) - 90) / 165, 0, 1) * a).astype("uint8")); out = i
    for r, k in ((10, .3), (44, .4), (110, .35)): out = ImageChops.screen(out, b.filter(ImageFilter.GaussianBlur(r)).point(lambda v: int(v * k)))
    out.save(f"{O}/{n}.webp", quality=84, method=6); print(n, out.size)
