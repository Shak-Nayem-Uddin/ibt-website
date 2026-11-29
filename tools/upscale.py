# Upscale website photos that have no higher-resolution original (FSRCNN, OpenCV dnn_superres).
# Usage: python3 tools/upscale.py MODEL_DIR name [name ...]   (names without extension, in img/)
import sys, os, cv2, numpy as np
from PIL import Image, ImageFilter
MD, names = sys.argv[1], sys.argv[2:]
OUT = os.path.join(os.path.dirname(__file__), "..", "img")
def sr(img, k):
    m = cv2.dnn_superres.DnnSuperResImpl_create(); m.readModel(os.path.join(MD, "FSRCNN_x%d.pb" % k)); m.setModel("fsrcnn", k)
    return m.upsample(img)
for n in names:
    src = os.path.join(OUT, n + ".jpg") if os.path.exists(os.path.join(OUT, n + ".jpg")) else os.path.join(OUT, n + ".webp")
    im = np.array(Image.open(src).convert("RGB"))[:, :, ::-1]
    w = im.shape[1]
    k = 4 if w < 560 else 3 if w < 760 else 2
    up = sr(im, k)
    pil = Image.fromarray(up[:, :, ::-1])
    pil.thumbnail((1800, 1800), Image.LANCZOS)
    pil = pil.filter(ImageFilter.UnsharpMask(radius=1.2, percent=60, threshold=2))
    pil.save(os.path.join(OUT, n + ".webp"), quality=84, method=6)
    if os.path.exists(os.path.join(OUT, n + ".jpg")): pil.save(os.path.join(OUT, n + ".jpg"), quality=86, optimize=True, progressive=True)
    print(n, w, "->", pil.size)
