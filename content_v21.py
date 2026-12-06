# v21 (6 Dec 2026): Gemini concept renders for Academic Complex 2 and 3 on the future page
for b in C["future"]["buildings"]:
    if b["id"] in ("academic-2", "academic-3"):
        b["image"] = "img/gen-" + b["id"] + ".webp"
        b["illustrative"] = True
