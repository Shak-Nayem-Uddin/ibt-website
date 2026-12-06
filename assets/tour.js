/* IBT virtual tour (#tour): start above the 3D master plan, pick a building, fly in to it, then step into
   its rooms. Masjid and academic rooms are the architect's interior renders; every other building and room
   is a concept (AI image or an interactive 3D room) and is labelled as such. */
(function () {
  "use strict";
  var IBT = window.IBT, h = IBT.H, P = IBT.P;
  var $ = h.$, $$ = h.$$, esc = h.esc, tr = h.tr, T = h.T, U = h.U, icon = h.icon, C = h.C;
  function L(o) { return tr(o); }
  function t3(bn, en, ar) { return { bn: bn, en: en, ar: ar || en }; }
  function I(n) { return h.img("img/" + n + ".webp"); }

  /* ---------- buildings and rooms ---------- */
  // part: the building's English name in the master plan (for its place on the map)
  var B = [
    { id: "masjid", part: "Imam Bukhari Jame Masjid Complex", real: true, fund: "mosque", floors: 6, img: "design-masjid-front", gal: ["design-masjid-front", "design-colonnade", "design-courtyard", "design-portal", "design-night-1", "design-side"],
      text: t3("মাসজিদকে কেন্দ্র করে পুরো ক্যাম্পাস: সালাতের হল, কেন্দ্রীয় লাইব্রেরি, দাওয়াহ ও রিসার্চ সেন্টার, মক্তব ও তাহফিযুল কুরআন মাদরাসা। নির্মাণকাজ চলছে।", "The heart of the campus: the prayer hall, central library, dawah and research centre, maktab and tahfiz madrasa. Under construction.", "قلب الحرم: قاعة الصلاة والمكتبة المركزية ومركز الدعوة والبحث والكتّاب ومدرسة التحفيظ. قيد الإنشاء."),
      rooms: [
        { n: t3("প্রবেশপথ", "Entrance", "المدخل"), img: ["int-masjid-entrance"], t: t3("খেলার মাঠের দিকে মুখ করা প্রধান প্রবেশপথ।", "The main entrance, facing the playground.", "المدخل الرئيسي المطل على الملعب.") },
        { n: t3("সালাতের মূল হল", "Main prayer hall", "قاعة الصلاة الرئيسية"), img: ["int-masjid-prayer", "int-masjid-hall-2", "int-masjid-hall-3", "int-masjid-hall-4"], t: t3("জামাতে সালাত, জুমা ও আলোচনার জন্য প্রশস্ত হল।", "A wide hall for congregational prayer, Jumu'ah and talks.", "قاعة واسعة لصلاة الجماعة والجمعة والدروس.") },
        { n: t3("মেহরাব", "Mihrab", "المحراب"), img: ["int-masjid-mehrab"], t: t3("কিবলার দিকের মেহরাব ও মিম্বার।", "The mihrab and minbar on the qibla wall.", "المحراب والمنبر في جدار القبلة.") },
        { n: t3("ইমাম বুখারী কেন্দ্রীয় লাইব্রেরি", "Imam Bukhari Central Library", "مكتبة الإمام البخاري المركزية"), img: ["int-masjid-library", "int-masjid-library-2", "int-masjid-library-3"], t: t3("হাদীস, তাফসীর, ফিকহ ও গবেষণার বইয়ের কেন্দ্রীয় পাঠাগার।", "A central library for hadith, tafsir, fiqh and research.", "مكتبة مركزية للحديث والتفسير والفقه والبحث.") },
        { n: t3("দাওয়াহ ও রিসার্চ সেন্টার: সেমিনার রুম", "Dawah & Research Centre: seminar room", "مركز الدعوة والبحث: قاعة الندوات"), img: ["int-masjid-seminar", "int-masjid-seminar-2"], t: t3("সেমিনার, কর্মশালা ও গবেষণা আলোচনার জায়গা।", "For seminars, workshops and research discussions.", "للندوات وورش العمل والنقاشات البحثية.") },
        { n: t3("সকাল ও সন্ধ্যার মক্তব", "Morning & evening maktab", "الكتّاب الصباحي والمسائي"), k: "maktab", t: t3("শিশুদের কুরআন শিক্ষা ও দ্বীনের প্রাথমিক পাঠ।", "Qur'an and first lessons in the deen for children.", "تعليم القرآن ومبادئ الدين للأطفال.") },
        { n: t3("তাহফিযুল কুরআন মাদরাসা", "Tahfizul Quran Madrasah", "مدرسة تحفيظ القرآن"), k: "hifz", t: t3("হিফযের হালাকা: রেহাল, কুশন আর শিক্ষকের আসন।", "Hifz circles with rehals, cushions and the teacher's seat.", "حلقات التحفيظ بالرحلات والوسائد ومجلس المعلم.") },
        { n: t3("আইবিটি ডিজিটাল স্টুডিও", "IBT Digital Studio", "الاستوديو الرقمي للوقف"), k: "studio", t: t3("আলোচনা, পডকাস্ট ও অনলাইন কোর্স রেকর্ডিংয়ের স্টুডিও।", "A studio to record talks, podcasts and online courses.", "استوديو لتسجيل الدروس والبودكاست والدورات.") }
      ] },
    { id: "academic", part: "IBT Academic Complex", real: true, fund: "academy", floors: 10, img: "render-academic", gal: ["render-academic", "design-academic-front", "design-academic-garden", "design-academic-day", "design-academic-corner"],
      text: t3("U-আকৃতির ১০ তলা ভবন, সামনে খোলা প্রাঙ্গণ: কুল্লিয়াতুল কুরআন (বিএ, এমএ), আরবি ভাষা ইনস্টিটিউট, মডেল মাদরাসা ও আফটার স্কুল।", "A 10-storey U-shaped building around an open court: Kulliyatul Quran (BA, MA), the Arabic language institute, the model madrasa and after-school.", "مبنى من عشرة طوابق على شكل U حول ساحة مفتوحة: كلية القرآن ومعهد اللغة العربية والمدرسة النموذجية."),
      rooms: [
        { n: t3("অভ্যর্থনা", "Reception", "الاستقبال"), img: ["int-acad-reception"], t: t3("শিক্ষার্থী, অভিভাবক ও অতিথিদের প্রথম দেখা।", "Where students, parents and guests arrive.", "حيث يستقبل الطلاب والأولياء والضيوف.") },
        { n: t3("শ্রেণিকক্ষ", "Classroom", "فصل دراسي"), img: ["int-acad-classroom"], t: t3("আলো-বাতাসপূর্ণ শ্রেণিকক্ষ।", "A bright, airy classroom.", "فصل مضيء جيد التهوية.") },
        { n: t3("মাল্টিপারপাস হল", "Multipurpose hall", "قاعة متعددة الأغراض"), img: ["int-acad-hall"], t: t3("অনুষ্ঠান, সেমিনার ও সমাবেশের হল।", "For events, seminars and gatherings.", "للفعاليات والندوات واللقاءات.") },
        { n: t3("কনফারেন্স রুম", "Conference room", "غرفة الاجتماعات"), img: ["int-acad-meeting"], t: t3("সভা ও একাডেমিক আলোচনা।", "Meetings and academic discussions.", "الاجتماعات والنقاشات الأكاديمية.") },
        { n: t3("শিক্ষকদের কক্ষ", "Teachers' room", "غرفة المعلمين"), img: ["int-acad-teachers"], t: t3("শিক্ষকদের প্রস্তুতি ও বিশ্রামের জায়গা।", "Where teachers prepare and rest.", "مكان إعداد المعلمين وراحتهم.") },
        { n: t3("ডাইনিং", "Dining hall", "قاعة الطعام"), img: ["int-acad-dining"], t: t3("শিক্ষার্থীদের খাবারের হল।", "The students' dining hall.", "قاعة طعام الطلاب.") },
        { n: t3("প্রদর্শনী", "Display area", "منطقة العرض"), img: ["int-acad-display"], t: t3("প্রতিষ্ঠানের কাজ ও অর্জনের প্রদর্শনী।", "Showing the institution's work and achievements.", "عرض أعمال المؤسسة وإنجازاتها.") },
        { n: t3("অভিভাবকদের অপেক্ষাকক্ষ", "Parents' waiting area", "منطقة انتظار الأولياء"), img: ["int-acad-parents"], t: t3("অভিভাবকদের জন্য আলাদা বসার জায়গা।", "A separate seating area for parents.", "منطقة جلوس خاصة بالأولياء.") },
        { n: t3("অতিথি লাউঞ্জ", "Guest lounge", "صالة الضيوف"), img: ["int-acad-lounge"], t: t3("অতিথি ও আলেমদের অভ্যর্থনা।", "For welcoming guests and scholars.", "لاستقبال الضيوف والعلماء.") }
      ] },
    { id: "taibah", part: "Taibah Academic Tower", fund: "dawah", floors: 10, img: "gen-taibah", text: t3("তাইবাহ একাডেমি, তাইবাহ পাবলিশার ও তাইবাহ আইটি: অনলাইন শিক্ষা, প্রকাশনা ও প্রযুক্তি।", "Taibah Academy, Taibah Publisher and Taibah IT: online learning, publishing and technology.", "أكاديمية طيبة ودار طيبة للنشر وطيبة لتقنية المعلومات."),
      rooms: [{ n: t3("অনলাইন ক্লাস স্টুডিও", "Online class studio", "استوديو الدروس المباشرة"), k: "studio", t: t3("তাইবাহ একাডেমির লাইভ ক্লাস ও কোর্স রেকর্ডিং।", "Live classes and course recording for Taibah Academy.", "الدروس المباشرة وتسجيل دورات أكاديمية طيبة.") }, { n: t3("তাইবাহ পাবলিশার", "Taibah Publisher", "دار طيبة للنشر"), k: "office", t: t3("সম্পাদনা, অনুবাদ ও প্রকাশনার দপ্তর।", "Editing, translation and publishing office.", "مكتب التحرير والترجمة والنشر.") }, { n: t3("তাইবাহ আইটি ল্যাব", "Taibah IT lab", "مختبر طيبة لتقنية المعلومات"), k: "itlab", t: t3("প্রোগ্রামিং ও ডিজিটাল দক্ষতার প্রশিক্ষণ।", "Training in programming and digital skills.", "تدريب على البرمجة والمهارات الرقمية.") }] },
    { id: "mm-girls", part: "Model Madrasah Girls' Section", fund: "kulliya", floors: 10, img: "gen-mm-girls", text: t3("মেয়েদের জন্য আলাদা ও নিরাপদ ক্যাম্পাসে মডেল মাদরাসা।", "The model madrasa for girls on a separate, secure campus.", "المدرسة النموذجية للبنات في حرم مستقل وآمن."),
      rooms: [{ n: t3("শ্রেণিকক্ষ", "Classroom", "فصل دراسي"), k: "classroom", t: t3("ছাত্রীদের শ্রেণিকক্ষ।", "A classroom for girls.", "فصل للطالبات.") }, { n: t3("হিফয হালাকা", "Hifz circle", "حلقة التحفيظ"), k: "hifz", t: t3("ছাত্রীদের কুরআন হিফয।", "Qur'an memorisation for girls.", "تحفيظ القرآن للطالبات.") }] },
    { id: "kq-girls", part: "Kulliyatul Quran Girls' Section", fund: "kulliya", floors: 10, img: "gen-kq-girls", text: t3("কুল্লিয়াতুল কুরআন গার্লস হায়ার সেকশন: উচ্চতর ইসলামী শিক্ষা।", "Kulliyatul Quran girls' higher section: advanced Islamic studies.", "القسم العالي للبنات في كلية القرآن."),
      rooms: [{ n: t3("লেকচার থিয়েটার", "Lecture theatre", "مدرج المحاضرات"), k: "lecture", t: t3("উচ্চতর ক্লাস ও সেমিনার।", "Advanced classes and seminars.", "الدروس العليا والندوات.") }, { n: t3("লাইব্রেরি", "Library", "المكتبة"), k: "library", t: t3("ছাত্রীদের পাঠাগার।", "The girls' library.", "مكتبة الطالبات.") }] },
    { id: "girls-hostel", part: "Girls' Hostel", fund: "kulliya", floors: 10, img: "gen-girls-hostel", text: t3("দূর থেকে আসা ছাত্রীদের নিরাপদ আবাসন।", "Safe housing for girls who come from afar.", "سكن آمن للطالبات القادمات من بعيد."),
      rooms: [{ n: t3("আবাসিক কক্ষ", "Residence room", "غرفة السكن"), k: "dorm", t: t3("পড়ার টেবিলসহ আবাসিক কক্ষ।", "A room with beds and study desks.", "غرفة بأسرّة ومكاتب للدراسة.") }, { n: t3("ডাইনিং", "Dining hall", "قاعة الطعام"), k: "dining", t: t3("হোস্টেলের খাবারের হল।", "The hostel dining hall.", "قاعة طعام السكن.") }] },
    { id: "dormitory", part: "Teachers' Dormitory", fund: "kulliya", floors: 10, img: "gen-dormitory", text: t3("শিক্ষকদের ক্যাম্পাসেই থাকার ব্যবস্থা।", "On-campus housing for teachers.", "سكن المعلمين داخل الحرم."),
      rooms: [{ n: t3("আবাসিক কক্ষ", "Residence", "السكن"), k: "dorm", t: t3("শিক্ষকদের আবাসিক কক্ষ।", "Teachers' residence.", "سكن المعلمين.") }, { n: t3("কমন লাউঞ্জ", "Common lounge", "الصالة المشتركة"), k: "lounge", t: t3("বিশ্রাম ও আলোচনার জায়গা।", "For rest and conversation.", "للراحة والحديث.") }] },
    { id: "school-em", part: "Islamic School (English Medium)", fund: "academy", floors: 10, img: "gen-school-em", text: t3("ইংলিশ মিডিয়াম কারিকুলামে ইসলামিক স্কুল।", "An Islamic school with an English-medium curriculum.", "مدرسة إسلامية بمنهج إنجليزي."),
      rooms: [{ n: t3("শ্রেণিকক্ষ", "Classroom", "فصل دراسي"), k: "classroom", t: t3("স্কুলের শ্রেণিকক্ষ।", "A school classroom.", "فصل مدرسي.") }, { n: t3("বিজ্ঞানাগার", "Science lab", "مختبر العلوم"), k: "lab", t: t3("হাতে-কলমে বিজ্ঞান শিক্ষা।", "Hands-on science.", "تعلم العلوم عمليًا.") }] },
    { id: "tti", part: "Teachers Training Institute", fund: "academy", floors: 10, img: "gen-tti", text: t3("মাদরাসা ও স্কুলের শিক্ষকদের পেশাগত প্রশিক্ষণ।", "Professional training for madrasa and school teachers.", "تدريب مهني لمعلمي المدارس."),
      rooms: [{ n: t3("প্রশিক্ষণ কক্ষ", "Training room", "قاعة التدريب"), k: "training", t: t3("কর্মশালা ও প্রশিক্ষণ।", "Workshops and training.", "ورش العمل والتدريب.") }, { n: t3("অডিটোরিয়াম", "Auditorium", "القاعة الكبرى"), k: "lecture", t: t3("বড় প্রশিক্ষণ ও সম্মেলন।", "Large trainings and conferences.", "التدريبات الكبيرة والمؤتمرات.") }] },
    { id: "research", part: "Scientific Research Center", fund: "dawah", floors: 10, img: "gen-research", text: t3("কুরআন-সুন্নাহর আলোকে বিজ্ঞান ও সমকালীন বিষয়ে গবেষণা।", "Research in science and current issues in the light of the Qur'an and Sunnah.", "البحث في العلوم والقضايا المعاصرة في ضوء الكتاب والسنة."),
      rooms: [{ n: t3("গবেষণাগার", "Laboratory", "المختبر"), k: "lab", t: t3("গবেষণার ল্যাব।", "A research laboratory.", "مختبر بحثي.") }, { n: t3("গবেষণা লাইব্রেরি", "Research library", "المكتبة البحثية"), k: "library", t: t3("গবেষকদের পাঠাগার।", "A library for researchers.", "مكتبة للباحثين.") }] },
    { id: "school-nctb", part: "Islamic School (NCTB)", fund: "academy", floors: 10, img: "gen-school-nctb", text: t3("জাতীয় কারিকুলামে (এনসিটিবি) ইসলামিক স্কুল।", "An Islamic school following the national (NCTB) curriculum.", "مدرسة إسلامية بالمنهج الوطني."),
      rooms: [{ n: t3("শ্রেণিকক্ষ", "Classroom", "فصل دراسي"), k: "classroom", t: t3("স্কুলের শ্রেণিকক্ষ।", "A school classroom.", "فصل مدرسي.") }, { n: t3("কম্পিউটার ল্যাব", "Computer lab", "مختبر الحاسوب"), k: "itlab", t: t3("আইসিটি শিক্ষা।", "ICT lessons.", "دروس تقنية المعلومات.") }] },
    { id: "boys-hostel", part: "Boys' Hostel", fund: "kulliya", floors: 10, img: "gen-boys-hostel", text: t3("দূর থেকে আসা ছাত্রদের আবাসন ও খাবারের ব্যবস্থা।", "Housing and meals for boys who come from afar.", "سكن وطعام للطلاب القادمين من بعيد."),
      rooms: [{ n: t3("আবাসিক কক্ষ", "Residence room", "غرفة السكن"), k: "dorm", t: t3("পড়ার টেবিলসহ আবাসিক কক্ষ।", "A room with beds and study desks.", "غرفة بأسرّة ومكاتب للدراسة.") }, { n: t3("ডাইনিং", "Dining hall", "قاعة الطعام"), k: "dining", t: t3("হোস্টেলের খাবারের হল।", "The hostel dining hall.", "قاعة طعام السكن.") }] },
    { id: "museum", part: "Islamic Museum", fund: "dawah", floors: 10, img: "gen-museum", text: t3("ইসলামী সভ্যতা, পাণ্ডুলিপি ও ইতিহাসের প্রদর্শনী।", "Exhibitions on Islamic civilisation, manuscripts and history.", "معارض الحضارة الإسلامية والمخطوطات والتاريخ."),
      rooms: [{ n: t3("প্রদর্শনী গ্যালারি", "Exhibition gallery", "قاعة العرض"), k: "museum", t: t3("কাচের শোকেস ও দেয়ালে প্রদর্শনী।", "Glass cases and wall exhibits.", "خزائن زجاجية ومعروضات جدارية.") }] },
    { id: "club", part: "Senior Citizens' & Youth Club", fund: "sadaqah", floors: 10, img: "gen-club", text: t3("প্রবীণদের সম্মানজনক সময় ও তরুণদের জন্য ইসলামিক ক্লাব।", "Time with dignity for elders and an Islamic club for young people.", "وقت كريم لكبار السن ونادٍ إسلامي للشباب."),
      rooms: [{ n: t3("প্রবীণদের লাউঞ্জ", "Seniors' lounge", "صالة كبار السن"), k: "lounge", t: t3("বই, আলোচনা ও বিশ্রাম।", "Books, conversation and rest.", "الكتب والحديث والراحة.") }, { n: t3("যুব কার্যক্রম হল", "Youth activity hall", "قاعة أنشطة الشباب"), k: "youth", t: t3("খেলাধুলা ও তরুণদের কার্যক্রম।", "Games and youth programmes.", "الألعاب وبرامج الشباب.") }] }
  ];
  // concept rooms: photoreal concept renders (no people), one per room type
  var RND = "classroom dining dorm hifz itlab lab lecture library lounge maktab museum office studio training youth".split(" ");
  B.forEach(function (b) { b.rooms.forEach(function (r) { if (r.k && RND.indexOf(r.k) > -1) { r.img = ["rnd-" + r.k]; r.cg = true; delete r.k; } }); });
  IBT.tourData = B;
  function partOf(b) { var out = null; ((C().masterplan || {}).groups || []).forEach(function (g) { g.parts.forEach(function (p) { if (p.name && p.name.en === b.part) out = p; }); }); return out; }
  function nameOf(b) { var p = partOf(b); return p ? L(p.name) : b.id; }

  /* ---------- page ---------- */
  var ST = { b: null, r: null, ri: 0, busy: false }, SC = null, ROOM = null;
  function conceptTag(real) { return real ? '<span class="tr-tag real">' + icon("check") + L({ bn: "আর্কিটেক্টের নকশা", en: "Architect's design", ar: "تصميم المعماري" }) + "</span>" : '<span class="tr-tag">' + icon("info") + L({ bn: "ধারণাচিত্র · চূড়ান্ত নকশা নয়", en: "Concept · not the final design", ar: "تصور مبدئي · ليس التصميم النهائي" }) + "</span>"; }
  P.tour = function () {
    return (IBT.filmHTML ? IBT.filmHTML() : "") + '<section class="tour-wrap" id="explore"><div class="tour-head wrap"><span class="eyebrow">' + L({ bn: "নিজে ঘুরে দেখুন", en: "Explore on your own", ar: "استكشف بنفسك" }) + '</span><h2 class="h-section">' + L({ bn: "প্রতিটি ভবন আলাদা করে দেখুন", en: "Explore each building", ar: "استكشف كل مبنى" }) + '</h2></div><div class="tour" id="tourApp" data-state="map">' +
      '<canvas class="tr-map" aria-label="' + esc(L({ bn: "৩ডি মাস্টারপ্ল্যান", en: "3D master plan", ar: "المخطط ثلاثي الأبعاد" })) + '"></canvas><div class="tr-pins"></div>' +
      '<div class="tr-view" aria-live="polite"></div><div class="tr-nav"></div><div class="tr-film" aria-hidden="true"></div>' +
      '<div class="tr-top"><button type="button" class="tr-back" data-tr="back" hidden>' + CHEV(-1) + "<span>" + L({ bn: "পেছনে", en: "Back", ar: "رجوع" }) + '</span></button><nav class="tr-crumb"></nav></div>' +
      '<aside class="tr-card"></aside>' +
      '<div class="tr-intro"><span class="eyebrow">' + L({ bn: "ভার্চুয়াল ট্যুর", en: "Virtual tour", ar: "جولة افتراضية" }) + '</span><h2>' + L({ bn: "ইমাম বুখারী ট্রাস্ট ক্যাম্পাস ঘুরে দেখুন", en: "Walk through the Imam Bukhari Trust campus", ar: "تجوّل في حرم وقف الإمام البخاري" }) + "</h2><p>" + L({ bn: "যেকোনো ভবনে চাপুন, ভেতরে ঢুকে রুমগুলো দেখুন। ঘোরাতে টেনে ধরুন।", en: "Tap any building and step inside its rooms. Drag to look around.", ar: "اضغط على أي مبنى وادخل غرفه. اسحب للنظر حولك." }) + '</p><button type="button" class="btn primary tr-play" data-tr="film">' + icon("play") + L({ bn: "ভিডিওর মতো পুরো ট্যুর দেখুন", en: "Watch the whole tour like a film", ar: "شاهد الجولة كاملة كفيلم" }) + "</button></div>" +
      "</div></section>" +
      '<section class="section tight"><div class="wrap"><div class="sec-head"><div><span class="eyebrow">' + L({ bn: "সব ভবন", en: "All buildings", ar: "كل المباني" }) + '</span><h2 class="h-section">' + L({ bn: "মাস্টারপ্ল্যানের ভবনসমূহ", en: "Buildings in the master plan", ar: "مباني المخطط العام" }) + '</h2></div></div><div class="tr-index">' +
      B.map(function (b, i) { return '<button type="button" class="tr-ix" data-tr-b="' + b.id + '">' + (b.img ? '<img src="' + esc(I(b.img)) + '" alt="" loading="lazy">' : '<span class="tr-ix-3d">' + icon("cube") + "</span>") + "<b>" + (i + 1) + ". " + esc(nameOf(b)) + "</b><small>" + b.rooms.length + " " + L({ bn: "টি রুম", en: "rooms", ar: "غرف" }) + " · " + (b.real ? L({ bn: "আসল নকশা", en: "real design", ar: "تصميم حقيقي" }) : L({ bn: "ধারণা", en: "concept", ar: "تصور" })) + "</small></button>"; }).join("") +
      '</div><p class="faint tr-note">' + icon("info") + L({ bn: "মাসজিদ ও একাডেমিক কমপ্লেক্সের ছবি আর্কিটেক্টের নকশা থেকে নেওয়া। অন্য ভবন ও রুমের ছবিগুলো শুধু ধারণা দেওয়ার জন্য বানানো রেন্ডার; এগুলোর নকশা এখনো চূড়ান্ত হয়নি।", en: "Masjid and academic complex images are from the architect's design. Images of the other buildings and rooms are concept renders to give an idea; their designs are not final yet.", ar: "صور المسجد والمجمع الأكاديمي من تصميم المعماري، أما المباني الأخرى فتصورات مبدئية لم تُعتمد بعد." }) + "</p></div></section>";
  };

  function app() { return $("#tourApp"); }
  function setState(s) { var a = app(); if (a) a.dataset.state = s; }
  function crumb() {
    var parts = ['<button type="button" data-tr="home">' + icon("pin") + L({ bn: "ক্যাম্পাস", en: "Campus", ar: "الحرم" }) + "</button>"];
    if (ST.b) parts.push(ST.r != null ? '<button type="button" data-tr="bld">' + esc(nameOf(ST.b)) + "</button>" : "<span>" + esc(nameOf(ST.b)) + "</span>");
    if (ST.b && ST.r != null) parts.push("<span>" + esc(L(ST.b.rooms[ST.r].n)) + "</span>");
    $(".tr-crumb").innerHTML = parts.join('<i aria-hidden="true">›</i>');
    $("[data-tr=back]").hidden = !ST.b;
  }
  function giveBtn(fund, label, soft) { return '<button type="button" class="btn ' + (soft ? "gold" : "primary") + ' sm" data-give="' + esc(fund) + '" data-label="' + esc(label) + '">' + icon("heart") + U("donate") + "</button>"; }
  function cardMap() {
    $(".tr-card").innerHTML = '<button type="button" class="btn primary sm tr-play tr-play-m" data-tr="film">' + icon("play") + L({ bn: "ভিডিওর মতো পুরো ট্যুর দেখুন", en: "Watch the whole tour like a film", ar: "شاهد الجولة كاملة كفيلم" }) + "</button>" + '<h2>' + L({ bn: "কোথায় যেতে চান?", en: "Where to?", ar: "إلى أين؟" }) + '</h2><div class="tr-list">' + B.map(function (b, i) { return '<button type="button" data-tr-b="' + b.id + '"><i>' + (i + 1) + "</i><span>" + esc(nameOf(b)) + "</span>" + (b.real ? '<em class="ok">' + icon("check") + "</em>" : "") + "</button>"; }).join("") + "</div>";
  }
  function pad(n) { return h.digits(n < 10 ? "0" + n : String(n)); }
  function strip(b, act) {
    return '<div class="tr-strip">' + b.rooms.map(function (r, j) {
      return '<button type="button" data-tr-r="' + j + '"' + (j === act ? ' aria-current="true"' : "") + '><span class="th">' + (r.img ? '<img src="' + esc(I(r.img[0])) + '" alt="" loading="lazy">' : icon("cube")) + '</span><span class="nm"><i>' + pad(j + 1) + "</i>" + esc(L(r.n)) + "</span></button>";
    }).join("") + "</div>";
  }
  function centreStrip() {
    var st = $(".tr-strip"), a = st && $("[aria-current=true]", st); if (!a) return;
    st.scrollTo({ left: a.offsetLeft - st.clientWidth / 2 + a.clientWidth / 2, behavior: "smooth" });
  }
  var CHEV = function (d) { return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="' + (d < 0 ? "M15 5l-7 7 7 7" : "M9 5l7 7-7 7") + '"/></svg>'; };
  function nav(html) { var n = $(".tr-nav"); if (n) n.innerHTML = html || ""; }
  function cardBld(b) {
    var name = nameOf(b);
    $(".tr-card").innerHTML = '<div class="tr-cap"><div class="tr-eye">' + conceptTag(b.real) + '<span class="tr-count">' + h.digits(b.floors) + " " + L({ bn: "তলা", en: "storeys", ar: "طوابق" }) + " · " + h.digits(b.rooms.length) + " " + L({ bn: "টি রুম", en: "rooms", ar: "غرف" }) + '</span></div><h2>' + esc(name) + "</h2><p>" + T(b.text) + '</p><div class="tr-act">' +
      '<button type="button" class="btn primary sm" data-tr="film">' + icon("play") + L({ bn: "ভিডিওর মতো দেখুন", en: "Play as a film", ar: "شاهد كفيلم" }) + "</button>" + '<button type="button" class="btn sm ghost-light" data-tr-r="0">' + icon("eye") + L({ bn: "ভেতরে ঢুকুন", en: "Step inside", ar: "ادخل" }) + "</button>" + giveBtn(b.fund, name, true) +
      (b.id === "masjid" || b.id === "academic" ? '<a class="btn sm ghost-light" href="#project-ibjmc">' + L({ bn: "প্রকল্পের বিস্তারিত", en: "Project details", ar: "تفاصيل المشروع" }) + h.ARROW + "</a>" : "") + "</div></div>" + strip(b, -1);
    nav("");
  }
  function cardRoom(b, i) {
    var r = b.rooms[i], name = L(r.n), n = b.rooms.length;
    $(".tr-card").innerHTML = '<div class="tr-cap"><div class="tr-eye">' + conceptTag(b.real && !!r.img && !r.cg) + '<span class="tr-count"><b>' + pad(i + 1) + "</b> / " + pad(n) + " · " + esc(nameOf(b)) + "</span></div><h2>" + esc(name) + "</h2><p>" + T(r.t) + "</p>" +
      (r.k ? '<p class="tr-how">' + icon("eye") + L({ bn: "টেনে চারদিকে দেখুন, স্ক্রল করে কাছে-দূরে।", en: "Drag to look around; scroll to zoom.", ar: "اسحب للنظر حولك ومرّر للتكبير." }) + "</p>" : "") +
      (r.img && r.img.length > 1 ? '<div class="tr-thumbs">' + r.img.map(function (x, j) { return '<button type="button" data-tr-i="' + j + '" aria-pressed="' + (j === ST.ri) + '"><img src="' + esc(I(x)) + '" alt=""></button>'; }).join("") + "</div>" : "") +
      '<div class="tr-act"><button type="button" class="btn primary sm" data-tr="film">' + icon("play") + L({ bn: "চালিয়ে দেখুন", en: "Play", ar: "تشغيل" }) + "</button>" + giveBtn(b.fund, nameOf(b), true) + '<button type="button" class="btn sm ghost-light" data-tr="bld">' + L({ bn: "ভবনের সারসংক্ষেপ", en: "Building overview", ar: "نظرة على المبنى" }) + "</button></div></div>" + strip(b, i);
    nav(n < 2 ? "" : '<button type="button" class="tr-arrow prev" data-tr-r="' + ((i - 1 + n) % n) + '" aria-label="' + esc(L({ bn: "আগের রুম", en: "Previous room", ar: "الغرفة السابقة" })) + '">' + CHEV(-1) + '</button><button type="button" class="tr-arrow next" data-tr-r="' + ((i + 1) % n) + '" aria-label="' + esc(L({ bn: "পরের রুম", en: "Next room", ar: "الغرفة التالية" })) + '">' + CHEV(1) + "</button>");
    setTimeout(centreStrip, 60);
    [b.rooms[(i + 1) % n], b.rooms[(i - 1 + n) % n]].forEach(function (x) { if (x && x.img) { var im = new Image(); im.src = I(x.img[0]); } });
  }
  function clearRoom() { if (ROOM) { try { ROOM.destroy(); } catch (e) { } ROOM = null; } }
  function showView(html, cls) {
    var v = $(".tr-view"); clearRoom();
    var n = document.createElement("div"); n.className = "tr-layer " + (cls || ""); n.innerHTML = html; v.appendChild(n);
    requestAnimationFrame(function () { requestAnimationFrame(function () { n.classList.add("on"); }); });
    $$(".tr-layer", v).forEach(function (o) { if (o !== n) { o.classList.add("under"); var vv = $("video", o); setTimeout(function () { if (vv) { vv.pause(); vv.removeAttribute("src"); vv.load(); } o.remove(); }, 1300); } });
    return n;
  }
  function hideView() { var v = $(".tr-view"); clearRoom(); $$(".tr-layer", v).forEach(function (o) { o.classList.add("out"); setTimeout(function () { o.remove(); }, 700); }); }

  function goHome() {
    ST.b = null; ST.r = null; hideView(); setState("map"); crumb(); cardMap(); nav("");
    if (SC) SC.flyTo({ home: true }, 1300, function () { if (SC.resume) SC.resume(); });
  }
  function goBld(id, fromRoom) {
    var b = B.filter(function (x) { return x.id === id; })[0]; if (!b) return;
    ST.b = b; ST.r = null; crumb(); cardBld(b);
    var p = partOf(b);
    function show() {
      setState("bld");
      if (b.img) showView('<img class="tr-photo kb" src="' + esc(I(b.img)) + '" alt="' + esc(nameOf(b)) + '">' + (b.gal && b.gal.length > 1 ? '<div class="tr-gal">' + b.gal.map(function (g) { return '<button type="button" data-tr-g="' + g + '"><img src="' + esc(I(g)) + '" alt=""></button>'; }).join("") + "</div>" : ""), "bld");
      else hideView();
    }
    if (fromRoom || !SC || !p) { show(); if (SC && p && !b.img) SC.flyTo({ x: p.x, z: p.z, y: 3, dist: 26, el: 0.32 }, 900); return; }
    setState("fly"); SC.flyTo({ x: p.x, z: p.z, y: 3, dist: b.img ? 18 : 26, el: b.img ? 0.22 : 0.32 }, 1500, show);
  }
  function goRoom(i) {
    var b = ST.b; if (!b) return; var r = b.rooms[i]; ST.r = i; ST.ri = 0; crumb(); cardRoom(b, i); setState("room");
    if (r.v) {
      var lv = showView('<video class="tr-photo tr-vid" src="' + esc(r.v) + '" poster="' + esc(I(r.vp || r.img[0])) + '" muted loop playsinline preload="auto"' + (RM() ? "" : " autoplay") + ' aria-label="' + esc(L(r.n)) + '"></video>', "room");
      var vd = $("video", lv); if (vd && !RM()) { vd.muted = true; var pr = vd.play(); if (pr && pr.catch) pr.catch(function () { }); }
      return;
    }
    if (r.img) { showView('<img class="tr-photo kb" src="' + esc(I(r.img[0])) + '" alt="' + esc(L(r.n)) + '">', "room"); return; }
    var lay = showView('<canvas class="tr-room" aria-label="' + esc(L(r.n)) + '"></canvas><div class="tr-badge3d">' + icon("cube") + L({ bn: "৩ডি ধারণা", en: "3D concept", ar: "تصور ثلاثي الأبعاد" }) + "</div>", "room");
    window.IBT3D.load().then(function () { var cv = $("canvas", lay); if (!cv || ST.r !== i) return; ROOM = window.IBTRoom && window.IBTRoom.mount(cv, r.k, { theme: h.state && h.state.theme, reduced: matchMedia("(prefers-reduced-motion: reduce)").matches }); });
  }

  function mountMap() {
    var a = app(); if (!a || !window.IBT3D) return;
    var cv = $(".tr-map", a), pins = $(".tr-pins", a);
    var groups = ((C().masterplan || {}).groups || []).map(function (g) { return { id: g.id, label: "", parts: g.parts.map(function (p) { var q = { x: p.x, z: p.z, w: p.w, d: p.d, kind: p.kind, ghostFloors: p.ghostFloors, name: L(p.name), key: p.key || (p.name && p.name.en) }; if (p.status === "mosque") { q.kind = "masjid"; q.floors = [1, 2, 3, 4, 5, 6].map(function () { return "done"; }); } if (p.status === "academic") q.floors = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map(function () { return "done"; }); return q; }) }; });
    pins.innerHTML = B.map(function (b, i) { return '<button type="button" class="tr-pin" data-tr-b="' + b.id + '"><i>' + (i + 1) + "</i><span>" + esc(nameOf(b)) + "</span></button>"; }).join("");
    var pinEls = $$(".tr-pin", pins), parts = B.map(partOf), hov = -1, sizes = null;
    function keyOf(p) { return p ? (p.key || (p.name && p.name.en)) : null; }
    pinEls.forEach(function (el, i) {
      el.addEventListener("mouseenter", function () { hov = i; if (SC && SC.poke) SC.poke(); });
      el.addEventListener("mouseleave", function () { if (hov === i) { hov = -1; if (SC && SC.poke) SC.poke(); } });
      el.addEventListener("focus", function () { hov = i; if (SC && SC.poke) SC.poke(); });
      el.addEventListener("blur", function () { if (hov === i) { hov = -1; if (SC && SC.poke) SC.poke(); } });
    });
    function measure() {
      sizes = pinEls.map(function (el) { el.classList.remove("cmp"); var fw = el.offsetWidth, hh = el.offsetHeight; el.classList.add("cmp"); var cw = el.offsetWidth; el.classList.remove("cmp"); return { fw: fw, cw: cw, h: hh }; });
    }
    var safeFn = null;
    function hit(r, list) { for (var k = 0; k < list.length; k++) { var o = list[k]; if (r.x < o.x + o.w + 4 && r.x + r.w + 4 > o.x && r.y < o.y + o.h + 4 && r.y + r.h + 4 > o.y) return true; } return false; }
    var LAY = null, LAYT = 0, LAYS = null;
    function layout(P) {
      var small = cv.clientWidth < 700, sfe = safeFn ? safeFn() : { r: 0 }, maxX = cv.clientWidth - (sfe.r || 0) - 4, minY = 50, placed = [], map = {};
      var list = P.filter(Boolean).slice().sort(function (a, b) { return b.ay - a.ay; });
      list.forEach(function (o) {
        var z = sizes[o.i], open = o.i === hov, cmp = small && !open, w = cmp ? z.cw : z.fw, hh = z.h, r = null, fold = false, ks = [];
        for (var k0 = 0; k0 < (small ? 4 : 6); k0++) [0, -1, 1, -2, 2].forEach(function (sx) { ks.push(k0 * 5 + sx + 2); });
        function slot(id) { var k = Math.floor(id / 5), sx = (id % 5) - 2, yy = Math.max(minY, o.ay - 18 - hh - k * (hh + 6)); return { x: Math.max(4, Math.min(maxX - w, o.ax - w / 2 + sx * (w * 0.55 + 8))), y: yy, w: w, h: hh }; }
        for (var pass = 0; pass < 2 && !r; pass++) {
          for (var q = 0; q < ks.length; q++) { var c = slot(ks[q]); if (open || !hit(c, placed)) { r = c; break; } }
          if (!r && !cmp) { cmp = true; w = z.cw; } else if (!r) break;
        }
        if (!r) { cmp = true; w = z.cw; r = { x: o.ax - w / 2, y: o.ay - hh / 2, w: w, h: hh }; fold = true; } else if (o.v) placed.push(r);
        map[o.i] = { dx: r.x - o.ax, dy: r.y - o.ay, h: hh };
        o.el.classList.toggle("fold", fold); o.el.classList.toggle("cmp", cmp); o.el.classList.toggle("on", open); o.el.style.zIndex = open ? 5 : 1;
      });
      LAY = { map: map, w: cv.clientWidth, hov: hov };
    }
    window.IBT3D.load().then(function () {
      if (!app()) return;
      SC = window.IBT3D.mount(cv, { vision: true, tour: true, groups: groups, context: (C().masterplan || {}).context, theme: h.state && h.state.theme, noAutoRot: true, az: 0.55,
        safe: safeFn = function () {
          var cr = cv.getBoundingClientRect(), out = { r: 0, b: 0 }, cd = $(".tr-card", a), it = $(".tr-intro", a);
          if (cd) { var q = cd.getBoundingClientRect(); if (q.height && q.top < cr.bottom - 40 && q.left > cr.left + cr.width * 0.4) out.r = cr.right - q.left + 10; }
          if (it) { var q2 = it.getBoundingClientRect(); if (q2.height && q2.top > cr.top + cr.height * 0.5 && q2.top < cr.bottom) out.b = (cr.bottom - q2.top) * 0.55; }
          return out;
        },
        onFrame: function () {
          if (!SC || !SC.project) return;
          var st = app() && app().dataset.state, now = performance.now();
          if (!sizes || sizes.some(function (z) { return !z.fw; })) measure();
          var P = pinEls.map(function (el, i) {
            var p = parts[i]; if (!p) return null;
            var hy = ((p.status ? B[i].floors : p.ghostFloors) || B[i].floors || 10) * 0.85 * (p.status === "mosque" ? 1.15 : 1) + 0.9, q = SC.project(p.x, hy, p.z);
            return { el: el, ax: q.x, ay: q.y, v: q.vis, i: i };
          });
          // the label layout is worked out only when the view has settled (not on every frame), so labels never jump;
          // while the camera moves each label travels with its building
          if (!LAY || LAY.w !== cv.clientWidth || LAY.hov !== hov) layout(P);
          var sig = P.reduce(function (t, o) { return o ? t + o.ax * 1.3 + o.ay : t; }, 0);
          if (LAYS != null && Math.abs(sig - LAYS) > 0.5) { clearTimeout(LAYT); LAYT = setTimeout(function () { if (!SC) return; LAY = null; SC.poke && SC.poke(); }, 300); }
          LAYS = sig;
          P.forEach(function (o) {
            if (!o) return; var L0 = LAY.map[o.i]; if (!L0) return;
            var x = o.ax + L0.dx, y = o.ay + L0.dy;
            o.el.style.transform = "translate3d(" + x.toFixed(1) + "px," + y.toFixed(1) + "px,0)";
            o.el.style.setProperty("--lead", Math.max(6, o.ay - (y + L0.h)).toFixed(1) + "px");
            o.el.style.setProperty("--lx", (o.ax - x).toFixed(1) + "px");
            o.el.classList.toggle("hid", !o.v || st !== "map");
          });
          if (SC.hl) { var k2 = hov > -1 ? keyOf(parts[hov]) : (st !== "map" && ST.b ? keyOf(partOf(ST.b)) : null); if (k2 !== SC._hl) { SC._hl = k2; SC.hl(k2); } }
        } });

      if (!SC) { a.classList.add("no3d"); return; }
      h.scenes && h.scenes().push(SC);
    }).catch(function () { a.classList.add("no3d"); });
    crumb(); cardMap();
  }

  /* ---------- film mode: plays the campus room by room, like a video ---------- */
  function RM() { return matchMedia("(prefers-reduced-motion: reduce)").matches; }
  var FILM = { on: false, steps: [], i: 0, t: null, left: 0, t0: 0, paused: false };
  function filmSteps(b0) {
    var out = [], bi = Math.max(0, B.indexOf(b0 || B[0]));
    for (var k = 0; k < B.length; k++) { var b = B[(bi + k) % B.length]; out.push({ b: b, r: null, d: 6000 }); b.rooms.forEach(function (r, i) { out.push({ b: b, r: i, d: r.v ? 6000 : 5000 }); }); }
    return out;
  }
  function filmUI() {
    var s = FILM.steps[FILM.i], f = $(".tr-film"); if (!f || !s) return;
    var mine = FILM.steps.filter(function (x) { return x.b === s.b; }), cur = mine.indexOf(s);
    f.innerHTML = '<div class="tr-prog">' + mine.map(function (x, j) { return '<i class="' + (j < cur ? "done" : j === cur ? "cur" : "") + '"' + (j === cur ? ' style="--d:' + x.d + 'ms"' : "") + "></i>"; }).join("") + '</div>' +
      '<span class="tr-flabel">' + icon("play") + h.digits(B.indexOf(s.b) + 1) + " / " + h.digits(B.length) + '</span>' +
      '<button type="button" class="tr-fbtn" data-tr="fpause" aria-label="' + esc(L({ bn: "থামান / চালান", en: "Pause / play", ar: "إيقاف / تشغيل" })) + '">' + (FILM.paused ? icon("play") : '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="6" y="5" width="4" height="14" rx="1" fill="currentColor"/><rect x="14" y="5" width="4" height="14" rx="1" fill="currentColor"/></svg>') + "</button>" +
      '<button type="button" class="tr-fbtn" data-tr="fstop" aria-label="' + esc(L({ bn: "ফিল্ম বন্ধ করুন", en: "Exit film", ar: "إنهاء الفيلم" })) + '"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/></svg></button>';
  }
  function filmArm(ms) { clearTimeout(FILM.t); FILM.left = ms; FILM.t0 = Date.now(); FILM.t = setTimeout(function () { filmGo(FILM.i + 1); }, ms); }
  function filmGo(i) {
    var s = FILM.steps[i]; if (!s || !app()) { filmStop(); return; }
    FILM.i = i; FILM.paused = false; app().classList.remove("paused");
    if (s.r == null) { var fly = ST.b !== s.b; goBld(s.b.id, !fly); filmUI(); filmArm(s.d + (fly ? 1500 : 0)); }
    else { if (ST.b !== s.b) goBld(s.b.id, true); goRoom(s.r); filmUI(); filmArm(s.d); }
    var nx = FILM.steps[i + 1]; if (nx && nx.r != null && nx.b.rooms[nx.r].v) { var pv = document.createElement("link"); pv.rel = "prefetch"; pv.href = nx.b.rooms[nx.r].v; document.head.appendChild(pv); }
  }
  function filmStart() {
    var a = app(); if (!a) return; FILM.on = true; FILM.paused = false; a.classList.add("film"); a.classList.remove("paused");
    FILM.steps = filmSteps(ST.b);
    if (!ST.b) { filmGo(0); return; }
    FILM.i = ST.r == null ? 0 : ST.r + 1; filmUI(); filmArm(FILM.steps[FILM.i].d);
    if (a.getBoundingClientRect().top < -40 || a.getBoundingClientRect().top > 80) a.scrollIntoView({ behavior: "smooth", block: "start" });
  }
  function filmPause() {
    if (!FILM.on) return; var a = app(), v = $(".tr-view .tr-layer.on video");
    if (!FILM.paused) { clearTimeout(FILM.t); FILM.left = Math.max(400, FILM.left - (Date.now() - FILM.t0)); FILM.paused = true; a.classList.add("paused"); if (v) v.pause(); }
    else { FILM.paused = false; a.classList.remove("paused"); filmArm(FILM.left); if (v) { var p = v.play(); if (p && p.catch) p.catch(function () { }); } }
    var b = $("[data-tr=fpause]"); if (b) b.innerHTML = FILM.paused ? icon("play") : '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="6" y="5" width="4" height="14" rx="1" fill="currentColor"/><rect x="14" y="5" width="4" height="14" rx="1" fill="currentColor"/></svg>';
  }
  function filmStop() { clearTimeout(FILM.t); FILM.on = false; FILM.paused = false; var a = app(); if (a) a.classList.remove("film", "paused"); var f = $(".tr-film"); if (f) f.innerHTML = ""; }

  document.addEventListener("click", function (e) {
    if (!app() || !e.target.closest) return;
    var t = e.target.closest("[data-tr],[data-tr-b],[data-tr-r],[data-tr-i],[data-tr-g]");
    if (FILM.on && !t && e.target.closest(".tr-view")) { filmPause(); return; }
    if (!t) return;
    var ft = t.dataset.tr;
    if (ft === "film") { filmStart(); return; }
    if (ft === "fpause") { filmPause(); return; }
    if (ft === "fstop") { filmStop(); return; }
    if (FILM.on) { if (t.dataset.give) { if (!FILM.paused) filmPause(); } else filmStop(); }
    if (t.dataset.trB) { if (!t.closest("#tourApp")) app().scrollIntoView({ behavior: "smooth", block: "start" }); goBld(t.dataset.trB); return; }
    if (t.dataset.trR != null && t.dataset.trR !== undefined) { goRoom(+t.dataset.trR); return; }
    if (t.dataset.trI != null) { var r = ST.b.rooms[ST.r]; ST.ri = +t.dataset.trI; showView('<img class="tr-photo kb" src="' + esc(I(r.img[ST.ri])) + '" alt="' + esc(L(r.n)) + '">', "room"); $$("[data-tr-i]").forEach(function (x) { x.setAttribute("aria-pressed", String(+x.dataset.trI === ST.ri)); }); return; }
    if (t.dataset.trG) { var im = $(".tr-view .tr-layer.on .tr-photo"); if (im) { im.classList.remove("kb"); void im.offsetWidth; im.src = I(t.dataset.trG); im.classList.add("kb"); } return; }
    var a = t.dataset.tr;
    if (a === "home") goHome();
    else if (a === "bld" && ST.b) goBld(ST.b.id, true);
    else if (a === "back") { if (ST.r != null) goBld(ST.b.id, true); else goHome(); }
  });
  document.addEventListener("keydown", function (e) {
    if (!app() || $("#gsheet")) return;
    if (FILM.on) {
      if (e.key === " " && !/INPUT|TEXTAREA|SELECT|BUTTON/.test((document.activeElement || {}).tagName || "")) { e.preventDefault(); filmPause(); return; }
      if (e.key === "Escape" || e.key === "ArrowRight" || e.key === "ArrowLeft") filmStop();
    }
    if (!ST.b) return;
    if (e.key === "Escape") { if (ST.r != null) goBld(ST.b.id, true); else goHome(); return; }
    if (ST.r != null && (e.key === "ArrowRight" || e.key === "ArrowLeft") && !/INPUT|TEXTAREA|SELECT/.test((document.activeElement || {}).tagName || "") && !$(".tr-room:focus")) {
      var n = ST.b.rooms.length, d = (e.key === "ArrowRight") !== (document.dir === "rtl") ? 1 : -1; goRoom((ST.r + d + n) % n);
    }
  });

  // swipe between rooms on touch screens
  var SX = null;
  document.addEventListener("touchstart", function (e) { SX = app() && ST.r != null && e.target.closest && e.target.closest(".tr-view") && !e.target.closest(".tr-room") ? e.touches[0].clientX : null; }, { passive: true });
  document.addEventListener("touchend", function (e) {
    if (SX == null || !ST.b) return; if (FILM.on) filmStop(); var dx = e.changedTouches[0].clientX - SX; SX = null; if (Math.abs(dx) < 50) return;
    var n = ST.b.rooms.length, d = (dx < 0) !== (document.dir === "rtl") ? 1 : -1; goRoom((ST.r + d + n) % n);
  }, { passive: true });

  /* ---------- home: a short film teaser for the virtual tour ---------- */
  IBT.afterHooks.push(function (route) {
    if (route !== "home" || $("#main .ht-sec")) return;
    var after = $("#main .home-build"); if (!after) return;
    var sec = document.createElement("section"); sec.className = "section tight ht-sec";
    sec.innerHTML = '<div class="wrap"><div class="ht rv in"><div class="ht-media"><video muted loop playsinline preload="none" poster="files/film/teaser.webp" aria-hidden="true"></video><span class="ht-chip">' + icon("cube") + L({ bn: "ধারণাচিত্র · চূড়ান্ত নকশা নয়", en: "Concept · not the final design", ar: "تصور مبدئي · ليس التصميم النهائي" }) + '</span><span class="ht-room"></span></div>' +
      '<div class="ht-txt"><div class="eyebrow">' + L({ bn: "ভার্চুয়াল ট্যুর · ৩ডি", en: "Virtual tour · 3D", ar: "جولة افتراضية · ثلاثية الأبعاد" }) + '</div><h2 class="h-section">' + L({ bn: "ভবিষ্যতের ক্যাম্পাস ঘুরে দেখুন", en: "Walk through the future campus", ar: "تجوّل في الحرم المستقبلي" }) + "</h2><p>" +
      L({ bn: "মাসজিদ, একাডেমিক কমপ্লেক্সসহ ১৪টি ভবন ৩ডি মাস্টারপ্ল্যানে দেখুন, তারপর ভেতরে ঢুকে শ্রেণিকক্ষ, লাইব্রেরি, হিফয হালাকা ও অন্যান্য রুম ভিডিওর মতো ঘুরে দেখুন।", en: "See 14 buildings, including the masjid and the academic complex, on the 3D master plan, then step inside classrooms, the library, hifz halaqas and more, played like a film.", ar: "شاهد ١٤ مبنى، منها المسجد والمجمع الأكاديمي، على المخطط ثلاثي الأبعاد، ثم ادخل الفصول والمكتبة وحلقات التحفيظ وغيرها كأنك تشاهد فيلمًا." }) +
      '</p><div class="ht-act"><a class="btn gold" href="#tour" data-film-go>' + icon("play") + L({ bn: "ভিডিওর মতো দেখুন", en: "Watch like a film", ar: "شاهد كفيلم" }) + '</a><a class="btn on-dark" href="#tour">' + icon("cube") + L({ bn: "৩ডি ম্যাপে ঘুরুন", en: "Explore the 3D map", ar: "استكشف الخريطة" }) + "</a></div></div></div></div>";
    after.parentNode.insertBefore(sec, after.nextSibling);
    var v = $("video", sec), lab = $(".ht-room", sec);
    lab.textContent = L({ bn: "৩ডি মাস্টারপ্ল্যান ফিল্ম", en: "3D master-plan film", ar: "فيلم المخطط ثلاثي الأبعاد" });
    if (RM() || !("IntersectionObserver" in window)) return;
    var io = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { if (!v.getAttribute("src")) v.src = "files/film/teaser.mp4"; var pr = v.play(); if (pr && pr.catch) pr.catch(function () { }); } else v.pause(); }); }, { threshold: 0.35 });
    io.observe(v);
  });
  document.addEventListener("click", function (e) { var a = e.target.closest && e.target.closest("[data-film-go]"); if (a) try { sessionStorage.setItem("ibtFilm", "1"); } catch (x) { } });

  IBT.afterHooks.push(function (route) {
    if (route !== "tour") { filmStop(); clearRoom(); SC = null; return; }
    filmStop();
    ST = { b: null, r: null, ri: 0 }; mountMap();
    var go = false; try { go = sessionStorage.getItem("ibtFilm") === "1"; sessionStorage.removeItem("ibtFilm"); } catch (x) { }
    // the campus film on top of the page now plays by itself (flight.js)
  });

  // menu entry; the home page shows a short teaser, the full 3D lives on #tour
  (IBT.NAVG || []).forEach(function (g) { if (g[0] === "projects" && !g[2].some(function (c) { return c[0] === "tour"; })) g[2].splice(1, 0, ["tour", "nav_tour"]); });

})();
