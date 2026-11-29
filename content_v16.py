# v16 (29 Nov 2026): IBT's 4th family get-together moved from 16 Dec 2026 to 24 Jan 2027 (Sunday)
_GT_DATE = T("তারিখ: ২৪ জানুয়ারি ২০২৭, রবিবার", "Date: Sunday, 24 January 2027", "التاريخ: الأحد 24 يناير 2027")
for _r in C["registrations"]:
    if _r["id"] == "get-together-2026":
        _r["closes"] = "2027-01-24"
        _r["title"] = T("বার্ষিক দ্বীনি ফ্যামিলি গেট-টুগেদার (IBT ৪র্থ গেট-টুগেদার)", "Annual Family Get-Together (IBT's 4th)", "اللقاء العائلي السنوي (اللقاء الرابع للوقف)")
        _r["facts"] = [_GT_DATE if "16" in f.get("en", "") else f for f in _r["facts"]]
for _e in C["events"]:
    if _e["id"] == "get-together-2026":
        _e["date"] = "2027-01-24"
        _e["title"] = T("বার্ষিক দ্বীনি ফ্যামিলি গেট-টুগেদার (IBT ৪র্থ গেট-টুগেদার)", "Annual Family Get-Together (IBT's 4th)", "اللقاء العائلي السنوي (اللقاء الرابع للوقف)")
GT_NOTICE = T("২৪ জানুয়ারি ২০২৭ বার্ষিক দ্বীনি ফ্যামিলি গেট-টুগেদার · রেজিস্ট্রেশন চলছে", "24 Jan 2027 Family Get-Together · registration open", "اللقاء العائلي 24 يناير 2027 · التسجيل مفتوح")
C["settings"]["announcement"]["text"] = GT_NOTICE
# home hero: high-resolution photos in place of the small ones
def _fix_slides(sl):
    out = []
    for s in sl:
        if s["image"].startswith("img/halaqa-class"):
            s = {"image": "img/training-active-1.webp", "caption": T("সক্রিয় শিক্ষণ পদ্ধতি প্রশিক্ষণ", "Active-learning training", "تدريب على التعلم النشط"), "kind": "photo"}
        elif s["image"].startswith("img/construction-structure"):
            s = {"image": "img/construction-masjid-2026-10.webp", "caption": T("মাসজিদের নির্মাণকাজ, নিউ ঢাকা সিটি", "Masjid construction at New Dhaka City", "بناء المسجد في مدينة دكا الجديدة"), "kind": "photo"}
        out.append(s)
    if not any(x["image"].startswith("img/gettogether-3-stage") for x in out):
        out.insert(4, {"image": "img/gettogether-3-stage.webp", "caption": T("বার্ষিক দ্বীনি ফ্যামিলি গেট-টুগেদার", "Annual family get-together", "اللقاء العائلي السنوي"), "kind": "photo"})
    return out
if C["home"].get("heroSlides"): C["home"]["heroSlides"] = _fix_slides(C["home"]["heroSlides"])
