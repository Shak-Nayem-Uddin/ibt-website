"""Blur women's and girls' faces and cover exposed knees/thighs in IBT photos.
Regions are in percent of the picture (x0, y0, x1, y1).  F = face blur, K = cover with a solid colour,
crop = keep only the top part (0-1) when the uncovered legs sit on the bottom edge.
Originals are kept in tools/orig-photos/ (not published) so the edit can be redone."""
import os, shutil, sys
from PIL import Image, ImageFilter, ImageDraw
ROOT = os.path.join(os.path.dirname(__file__), "..")
IMG = os.path.join(ROOT, "img"); BAK = os.path.join(ROOT, "tools", "orig-photos")
A = {
 "distribution-1446-2": {"F": [(0, 38, 21, 60), (25, 38, 56, 66), (55, 38, 62, 50), (58, 40, 70, 60), (68, 40, 80, 60), (22, 40, 30, 50)]},
 "distribution-1446-3": {"F": [(36, 40, 57, 62), (53, 40, 59, 52), (57, 50, 76, 66), (60, 63, 74, 82), (74, 52, 82, 63), (12, 64, 25, 80)]},
 "doc-iftar": {"F": [(78, 34, 93, 47)]},
 "flood-2024-relief-1": {"crop": 0.9},
 "flood-2024-relief-2": {"F": [(0, 46, 13, 64), (27, 42, 42, 50), (19, 47, 26, 56)], "crop": 0.91},
 "flood-2024-relief-3": {"F": [(80, 52, 88, 62), (82, 39, 88, 46), (68, 46, 76, 54), (0, 55, 4, 62), (18, 53, 32, 62), (64, 52, 70, 60)], "crop": 0.88},
 "flood-2024-boat": {"F": [(38, 46, 60, 60), (60, 46, 72, 60)]},
 "flood-rehab-goats-2": {"F": [(43, 0, 50, 12), (71, 3, 78, 14)]},
 "event-gettogether": {"F": [(62, 47, 80, 60)]},
 "model-madrasa": {"F": [(63, 26, 74, 46)]},
 "program-women-children": {"F": [(34, 26, 43, 40), (26, 35, 35, 47), (16, 42, 26, 56), (7, 44, 18, 56)]},
 "program-women": {"F": [(26, 30, 36, 45), (85, 40, 92, 54)]},
 "qurbani-2026-1": {"F": [(30, 31, 37, 42), (37, 40, 40, 46), (41, 33, 49, 43), (45, 33, 52, 41), (52, 33, 58, 44), (52, 38, 58, 46), (54, 36, 58, 44), (57, 30, 65, 42), (65, 29, 73, 40), (75, 30, 82, 40), (68, 32, 75, 42), (82, 32, 91, 44), (90, 30, 100, 46), (97, 41, 100, 56), (93, 50, 100, 58)]},
 "qurbani-2026-4": {"F": [(48, 32, 56, 42), (57, 32, 64, 42), (64, 33, 70, 44), (71, 28, 81, 40), (79, 32, 86, 40), (81, 32, 90, 42), (85, 33, 100, 48), (95, 35, 100, 48), (77, 28, 82, 36), (62, 42, 72, 52)]},
 "tubewell-alfalaq": {"F": [(36, 28, 44, 39), (41, 30, 50, 42), (50, 30, 57, 43)]},
 "winter-2024-distribution": {"F": [(18, 39, 26, 52), (45, 42, 50, 50), (56, 32, 58, 37), (62, 29, 66, 36), (54, 46, 62, 54), (8, 39, 17, 50), (24, 39, 33, 50)]},
 "winter-2024-queue": {"F": [(5, 45, 13, 54), (38, 47, 47, 55), (47, 48, 62, 64), (55, 48, 68, 62), (64, 47, 75, 60), (69, 47, 78, 57), (72, 46, 80, 58), (76, 45, 83, 55), (78, 53, 92, 68), (86, 44, 100, 60), (12, 45, 18, 55), (60, 44, 64, 50)]},
 "winter-2025-dist-2": {"F": [(9, 38, 15, 46), (17, 36, 23, 44), (25, 50, 36, 60), (40, 46, 50, 56), (42, 52, 50, 60), (59, 55, 66, 63), (77, 45, 85, 56), (84, 42, 88, 50), (84, 48, 93, 60), (93, 42, 100, 54), (76, 66, 90, 80), (89, 56, 98, 66)]},
 "winter-2026-children": {"F": [(23, 28, 31, 38), (32, 29, 40, 38), (39, 27, 49, 38), (48, 26, 57, 37), (57, 27, 64, 38), (65, 25, 74, 36), (75, 27, 82, 38), (78, 33, 86, 40), (15, 33, 23, 44), (0, 37, 5, 50), (29, 40, 43, 50)]},
 "gettogether-3-stage": {"F": [(3, 62, 9, 71)]},
 "relief-flood-1": {},
 "relief-flood-2": {"K": [(32, 50, 40, 64), (56, 55, 65, 64)]},
 "construction-materials": {"K": [(70, 56, 84, 76), (85, 72, 92, 80)]},
 "qurbani-2026-2": {"K": [(28, 80, 47, 92)]},
 "doc-flood-relief": {"F": [(33, 25, 37, 34)]},
}
def region(im, b):
    W, H = im.size; return (int(b[0] * W / 100), int(b[1] * H / 100), int(b[2] * W / 100), int(b[3] * H / 100))
def apply(path, a):
    im = Image.open(path); fmt = im.format; im = im.convert("RGB"); W, H = im.size
    for b in a.get("F", []):
        x0, y0, x1, y1 = region(im, b)
        if x1 - x0 < 2 or y1 - y0 < 2: continue
        part = im.crop((x0, y0, x1, y1))
        k = max(6, (x1 - x0) // 5)
        small = part.resize((max(1, (x1 - x0) // k), max(1, (y1 - y0) // k)), Image.BILINEAR)
        part = small.resize(part.size, Image.NEAREST).filter(ImageFilter.GaussianBlur(max(2, k // 3)))
        m = Image.new("L", part.size, 0); ImageDraw.Draw(m).rounded_rectangle((0, 0, part.size[0] - 1, part.size[1] - 1), radius=min(part.size) // 3, fill=255)
        im.paste(part, (x0, y0), m.filter(ImageFilter.GaussianBlur(2)))
    for b in a.get("K", []):
        x0, y0, x1, y1 = region(im, b)
        ImageDraw.Draw(im).rounded_rectangle((x0, y0, x1, y1), radius=max(3, (x1 - x0) // 8), fill=(38, 44, 42))
    if a.get("crop"): im = im.crop((0, 0, W, int(H * a["crop"])))
    if fmt == "WEBP": im.save(path, "WEBP", quality=82, method=6)
    else: im.save(path, "JPEG", quality=84, optimize=True, progressive=True)
if __name__ == "__main__":
    os.makedirs(BAK, exist_ok=True); out = sys.argv[1] if len(sys.argv) > 1 else None
    for name, a in A.items():
        if not a: continue
        for ext in (".webp", ".jpg"):
            p = os.path.join(IMG, name + ext)
            if not os.path.exists(p): continue
            bk = os.path.join(BAK, name + ext)
            if not os.path.exists(bk): shutil.copy2(p, bk)
            shutil.copy2(bk, p); apply(p, a); print("done", name + ext)
