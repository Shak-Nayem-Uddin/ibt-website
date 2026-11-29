# v15 (29 Nov 2026): high-quality images from IBT's Drive folder. Same-name files were replaced in
# img/ (tools/drive_images.py); here the new renders, interiors and activity photos are placed.
_I = C["ibjmcInfo"]["interiors"]
def _add(lst, items):
    have = {x[0] for x in lst}
    lst.extend([x for x in items if x[0] not in have])
_add(_I["mosque"], [
  ["img/int-masjid-hall-2.webp", T("সালাতের মূল হল", "Main prayer hall", "قاعة الصلاة الرئيسية")],
  ["img/int-masjid-hall-3.webp", T("সালাতের হল: ভিন্ন দৃষ্টিকোণ", "Prayer hall, another view", "قاعة الصلاة من زاوية أخرى")],
  ["img/int-masjid-hall-4.webp", T("সালাতের হলের অভ্যন্তর", "Inside the prayer hall", "داخل قاعة الصلاة")],
  ["img/int-masjid-library-2.webp", T("লাইব্রেরির পাঠকক্ষ", "Library reading area", "قاعة القراءة في المكتبة")],
  ["img/int-masjid-library-3.webp", T("লাইব্রেরি: বইয়ের তাক", "Library stacks", "رفوف المكتبة")],
  ["img/int-masjid-seminar-2.webp", T("সেমিনার রুম", "Seminar room", "غرفة الندوات")]])
_add(_I["academic"], [
  ["img/int-acad-dining.webp", T("ডাইনিং", "Dining hall", "قاعة الطعام")],
  ["img/int-acad-parents.webp", T("অভিভাবকদের অপেক্ষাকক্ষ", "Parents' waiting area", "منطقة انتظار أولياء الأمور")],
  ["img/int-acad-lounge.webp", T("অতিথি লাউঞ্জ", "Guest lounge", "صالة الضيوف")]])

_p = [x for x in C["projects"] if x["id"] == "ibjmc"][0]
for _d in ["design-campus-front", "design-aerial-3", "design-academic-front", "design-academic-garden", "design-campus-day",
           "design-plaza-2", "design-walkway", "design-academic-side", "design-academic-low", "design-masjid-detail",
           "design-academic-day", "design-academic-corner"]:
    if "img/" + _d not in [x.rsplit(".", 1)[0] for x in _p["design"]]: _p["design"].append("img/" + _d + ".webp")
_gs = [g.rsplit(".", 1)[0] for g in _p["gallery"]]
if "img/site-prayer-2" not in _gs:
    _p["gallery"].insert(_gs.index("img/first-prayer") + 1 if "img/first-prayer" in _gs else len(_gs), "img/site-prayer-2.webp")

for _w in C["welfareProgs"]:
    if _w["id"] == "qurbani" and not _w.get("image"): _w["image"] = "img/qurbani-2026-1.webp"
    if _w["id"] == "relief": _w["image"] = "img/flood-2024-relief-2.webp"
    if _w["id"] == "winter": _w["image"] = "img/winter-2026-children.webp"
