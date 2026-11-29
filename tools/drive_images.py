# Replace low-quality website images with the high-quality originals from IBT's Drive folder,
# and add new photos. Source folder: Drive "Image Files" (resized copies staged locally).
import os, sys
from PIL import Image, ImageOps
SRC = sys.argv[1] if len(sys.argv) > 1 else "/mnt/user-data/uploads/Downloads/ibt-drive-web"
OUT = os.path.join(os.path.dirname(__file__), "..", "img")
REPLACE = {  # site image (same content, higher resolution)  <-  drive file
 "design-colonnade": "pic-1-2-interior-shot-sunset-rain", "design-night-1": "pic-night-view-001", "design-courtyard": "pic-1-04-photo",
 "design-plaza": "pic-2-12-photo", "design-side": "pic-1-3-clear-day-side-view", "design-night-3": "pic-night-view-005",
 "design-aerial": "pic-1-05-photo", "design-aerial-2": "pic-3-aaaa", "design-entrance": "pic-2-17-photo", "design-birdseye-2026": "pic-3-30-photo",
 "design-corner": "pic-2-20-photo", "design-front": "pic-1-4-clear-day-front-view", "design-street": "pic-3-aa", "design-portal": "pic-2-19-photo",
 "design-landscape": "pic-3-30-photo", "design-masjid-front": "pic-004", "design-night-2": "pic-night-view-002",
 "render-birdseye": "pic-3-30-photo", "render-mosque": "pic-002", "render-campus": "pic-2-18-photo", "render-academic": "pic-003",
 "int-masjid-prayer": "interior-01-34-photo", "int-masjid-mehrab": "interior-01-40-photo", "int-masjid-entrance": "interior-01-32-photo",
 "int-masjid-library": "interior-07-library", "int-masjid-seminar": "interior-05-seminar-room", "int-acad-classroom": "interior-18-class-room",
 "int-acad-hall": "interior-17-ins-multy-hall", "int-acad-teachers": "interior-19-teachers-room", "int-acad-meeting": "interior-16-conference",
 "int-acad-reception": "interior-reception",
 "first-prayer": "root-img-0229", "scholars-visit": "root-dsc9179", "relief-flood-2": "root-flood-relief-donate-5",
}
NEW = {  # new website image  <-  drive file
 "int-masjid-hall-2": "interior-01-33-photo", "int-masjid-hall-3": "interior-01-35-photo", "int-masjid-hall-4": "interior-01-36-photo",
 "int-masjid-library-2": "interior-08-library", "int-masjid-library-3": "interior-09-library", "int-masjid-seminar-2": "interior-06-seminar-room",
 "int-acad-dining": "interior-10-dining", "int-acad-display": "interior-12-ins-display", "int-acad-parents": "interior-13-ins-parents-waiting",
 "int-acad-lounge": "interior-03-vip-lounge",
 "design-campus-front": "pic-1-03", "design-academic-front": "pic-001", "design-academic-low": "pic-2-11-photo", "design-plaza-2": "pic-2-13-photo",
 "design-walkway": "pic-2-14-photo", "design-academic-side": "pic-2-15-photo", "design-masjid-detail": "pic-3-25-photo", "design-academic-day": "pic-3-28-photo",
 "design-academic-corner": "pic-3-29-photo", "design-aerial-3": "pic-1-07-photo", "design-academic-garden": "pic-1-06-photo", "design-campus-day": "pic-2-16-photo",
 "iftar-ulama-1": "root-dsc0039", "iftar-ulama-2": "root-dsc0257", "iftar-ulama-3": "root-dsc0338",
 "gettogether-3-stage": "root-dsc9423", "gettogether-3-books": "root-dsc9432", "gettogether-tent": "root-img-0139", "gettogether-talk": "root-img-0077",
 "event-speaker": "root-dsc8918", "event-screen": "root-dsc9911",
 "site-prayer-2": "root-img-0246", "training-active-1": "root-img20261010085004", "training-active-2": "root-img20261010094705",
 "fiqh-session": "root-dsc8788", "tubewell-alfalaq": "root-nolkup-img-3",
 "flood-2024-relief-1": "root-whatsapp-image-2024-08-29-at-5-58-49-pm", "flood-2024-relief-2": "root-whatsapp-image-2024-08-29-at-5-58-16-pm",
 "flood-2024-relief-3": "root-flood-relief-donate-10", "flood-rehab-tin": "root-img-2024112500007", "flood-rehab-goats": "root-img-2024112500009",
 "july-2024-water": "root-july-student-help-1", "winter-2026-children": "root-whatsapp-image-2026-01-04-at-11-29-55-am",
 "winter-2026-gift": "root-whatsapp-image-2026-01-04-at-11-29-53-am", "winter-2025-gift": "root-whatsapp-image-2025-12-30-at-4-09-56-pm",
 "qurbani-2026-1": "root-whatsapp-image-2026-06-02-at-1-06-05-pm", "qurbani-2026-2": "root-whatsapp-image-2026-06-02-at-1-19-50-pm-2",
 "qurbani-2026-3": "root-whatsapp-image-2026-06-02-at-1-13-49-pm", "qurbani-2025-1": "root-whatsapp-image-2025-06-14-at-1-14-34-pm",
 "distribution-1446-1": "root-dsc01812", "distribution-1446-2": "root-dsc01797",
}

NEW2 = {  # v19 (29 Nov 2026): more photos from the Drive folder
 "winter-2024-distribution": "root-whatsapp-image-2025-01-04-at-6-31-24-pm",
 "iftar-ulama-4": "root-dsc0040", "iftar-ulama-5": "root-dsc0278", "distribution-1446-3": "root-dsc01813",
 "flood-rehab-goats-2": "root-dsc03936", "flood-2024-boat": "root-dsc9497", "flood-2024-relief-4": "root-whatsapp-image-2024-08-29-at-5-59-04-pm",
 "training-class-2": "root-img20261010143751", "july-2024-water-2": "root-july-student-help-2", "july-2024-food": "root-july-student-help-3",
 "winter-2025-blankets": "root-whatsapp-image-2025-01-04-at-11-39-45-am-1", "winter-2025-blankets-2": "root-whatsapp-image-2025-01-04-at-11-39-46-am",
 "winter-2025-dist-2": "root-whatsapp-image-2025-01-04-at-6-31-26-pm", "qurbani-2025-2": "root-whatsapp-image-2025-06-14-at-1-14-28-pm",
 "qurbani-2025-cow": "root-whatsapp-image-2025-06-14-at-3-58-51-pm", "qurbani-2026-4": "root-whatsapp-image-2026-06-02-at-1-06-03-pm",
 "qurbani-2026-5": "root-whatsapp-image-2026-06-02-at-1-14-01-pm",
 "design-campus-2": "pic-1-03-photo", "design-masjid-side": "pic-3-a", "design-masjid-entrance-2": "pic-3-aaa", "design-aerial-4": "pic-4", "design-academic-2": "pic-3-24-photo",
}
def save(name, src, long_side=1920):
    im = ImageOps.exif_transpose(Image.open(os.path.join(SRC, src + ".jpg"))).convert("RGB")
    im.thumbnail((long_side, long_side), Image.LANCZOS)
    im.save(os.path.join(OUT, name + ".webp"), quality=80, method=6)
    if os.path.exists(os.path.join(OUT, name + ".jpg")): im.save(os.path.join(OUT, name + ".jpg"), quality=84, optimize=True, progressive=True)
    return im.size
ONLY = sys.argv[2] if len(sys.argv) > 2 else ""
for d in ((NEW2,) if ONLY == "v19" else (REPLACE, NEW, NEW2)):
    for n, s in d.items(): print(n, save(n, s, 1600 if n == "int-masjid-entrance" else 1920))
