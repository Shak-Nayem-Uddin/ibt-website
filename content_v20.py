# v20 (6 Dec 2026): Gemini concept render for the Taibah tower on the future page
for b in C["future"]["buildings"]:
    if b["id"] == "taibah-tower":
        b["image"] = "img/gen-taibah.webp"
        b["illustrative"] = True
