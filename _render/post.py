# Bloom and web size. python3 post.py <in dir> <out dir>
import sys, os; from PIL import Image, ImageFilter, ImageChops
import numpy as np
I, O = sys.argv[1:3]; os.makedirs(O, exist_ok=True)
for n in ("email", "tracking", "image", "shield", "payment", "sms", "hub", "hubm", "mark"):
    i = Image.open(f"{I}/{n}.png").convert("RGB"); a = np.asarray(i).astype(float); b = Image.fromarray((np.clip((a.max(2, keepdims=True) - 120) / 135, 0, 1) * a).astype("uint8")); w = i.width; out = i
    for r, k in ((w * .012, .35), (w * .045, .4), (w * .11, .4)): out = ImageChops.screen(out, b.filter(ImageFilter.GaussianBlur(r)).point(lambda v: int(v * k)))
    out = out.resize((2400, 1067) if n == "hub" else (1000, 1060) if n == "hubm" else (1200, 1200) if n == "mark" else (960, 922), Image.LANCZOS)
    g = np.random.default_rng(1).normal(0, .9, (out.height, out.width, 1)); Image.fromarray(np.clip(np.asarray(out) + g, 0, 255).round().astype("uint8")).save(f"{O}/{n}.webp", quality=86, method=6)  # a little grain, so the dark never shows bands
