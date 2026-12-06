/* IBT virtual tour v3: a film that plays on its own as soon as the page opens.
   1) the Blender master-plan flight (real video, 1080p / 576p), 2) a walk through the interiors (stills, Ken Burns).
   The page scroll follows the film while it plays; when the visitor scrolls, the film jumps with the scroll
   (fast), and it carries on by itself a moment after the visitor stops. */
(function () {
  "use strict";
  var IBT = window.IBT, h = IBT.H;
  function L(o) { var l = IBT.state.lang; return o[l] || o.bn || o.en; }
  function esc(s) { return h.esc(s); }
  function T(bn, en, ar) { return { bn: bn, en: en, ar: ar }; }
  var RM = function () { return matchMedia("(prefers-reduced-motion: reduce)").matches; };
  var SMALL = function () { return innerWidth < 820 || (navigator.connection && navigator.connection.saveData); };
  var IDLE = 1400; // ms after the visitor's last scroll before the film carries on by itself
  var REAL = T("আর্কিটেক্টের নকশা", "Architect's design", "تصميم المعماري"), CONCEPT = T("ধারণাচিত্র · চূড়ান্ত নকশা নয়", "Concept · not the final design", "تصور مبدئي · ليس التصميم النهائي");

  // chapter times are in seconds of the film
  var FILMS = {
    flight: {
      kind: "video", src: { d: "files/film/campus-d.mp4", m: "files/film/campus-m.mp4" }, poster: { d: "files/film/poster-d.webp", m: "files/film/poster-m.webp" },
      dur: 133.2, vh: 760, tag: T("৩ডি মাস্টারপ্ল্যান · নিউ ঢাকা সিটি", "3D master plan · New Dhaka City", "المخطط ثلاثي الأبعاد · نيو دكا سيتي"),
      ch: [
        { a: 0, b: 6.4, intro: true, eb: T("ভার্চুয়াল ট্যুর", "Virtual tour", "جولة افتراضية"), h: T("ইমাম বুখারী ট্রাস্ট ক্যাম্পাস", "The Imam Bukhari Trust campus", "حرم وقف الإمام البخاري"), p: T("নিউ ঢাকা সিটিতে, ঢাকা–মাওয়া এক্সপ্রেসওয়ের পাশে গড়ে উঠছে একটি পূর্ণাঙ্গ ইসলামী শিক্ষা ও দাওয়াহ ক্যাম্পাস।", "A complete campus for Islamic learning and dawah is rising in New Dhaka City, beside the Dhaka–Mawa Expressway.", "يُشيَّد حرم متكامل للتعليم الإسلامي والدعوة في نيو دكا سيتي بجوار طريق دكا–ماوا السريع.") },
        { a: 7, b: 21.6, n: T("নির্মাণ", "Construction", "البناء"), h: T("নির্মাণকাজ এগিয়ে চলছে", "Construction is under way", "البناء جارٍ"), p: T("মাসজিদ ও একাডেমিক ভবনের কাঠামো একে একে উঠছে, প্রতিটি তলা দাতাদের সাদাকায়।", "The masjid and academic frames are rising floor by floor, each one funded by donors' sadaqah.", "يرتفع هيكل المسجد والمبنى الأكاديمي طابقًا بعد طابق بصدقات المتبرعين.") },
        { a: 22.2, b: 28.8, n: T("মাসজিদ", "Masjid", "المسجد"), h: T("ইমাম বুখারী জামে মাসজিদ", "Imam Bukhari Jame Masjid", "جامع الإمام البخاري"), p: T("৬ তলা মাসজিদ কমপ্লেক্স: সালাত, হিফয, লাইব্রেরি ও সেমিনারের কেন্দ্র।", "A six-storey masjid complex for prayer, hifz, a library and seminars.", "مجمع مسجد من ستة طوابق للصلاة والتحفيظ والمكتبة والندوات.") },
        { a: 29.2, b: 46, n: T("একাডেমিক", "Academic", "الأكاديمي"), h: T("আইবিটি একাডেমিক কমপ্লেক্স", "IBT Academic Complex", "المجمع الأكاديمي"), p: T("১০ তলা ভবন: কুল্লিয়াতুল কুরআন, শ্রেণিকক্ষ, লেকচার থিয়েটার ও গবেষণা।", "Ten storeys for Kulliyatul Quran, classrooms, a lecture theatre and research.", "عشرة طوابق لكلية القرآن والفصول وقاعة المحاضرات والبحث.") },
        { a: 47.6, b: 56.4, n: T("তাইবাহ টাওয়ার", "Taibah Tower", "برج طيبة"), h: T("তাইবাহ একাডেমি টাওয়ার ও শিক্ষক ডরমিটরি", "Taibah Academy Tower and the teachers' dormitory", "برج أكاديمية طيبة وسكن المعلمين"), p: T("তাইবাহ একাডেমি, প্রকাশনা ও শিক্ষকদের আবাসন একই ক্যাম্পাসে।", "Taibah Academy, publishing and housing for teachers on the same campus.", "أكاديمية طيبة والنشر وسكن المعلمين في الحرم نفسه.") },
        { a: 57, b: 72.8, n: T("প্রতিষ্ঠান", "Institutions", "المؤسسات"), h: T("স্কুল, মিউজিয়াম, গবেষণা ও হোস্টেল", "Schools, a museum, research and hostels", "مدارس ومتحف وبحث وسكن"), p: T("দুটি ইসলামিক স্কুল, টিচার্স ট্রেনিং ইনস্টিটিউট, বৈজ্ঞানিক গবেষণা কেন্দ্র, ইসলামিক মিউজিয়াম ও ছাত্র হোস্টেল।", "Two Islamic schools, a teachers' training institute, a scientific research centre, an Islamic museum and a boys' hostel.", "مدرستان إسلاميتان ومعهد تدريب المعلمين ومركز بحث علمي ومتحف إسلامي وسكن الطلاب.") },
        { a: 73.4, b: 84, n: T("মাস্টারপ্ল্যান", "Master plan", "المخطط"), h: T("১৪টি ভবনের পূর্ণ মাস্টারপ্ল্যান", "A master plan of fourteen buildings", "مخطط من أربعة عشر مبنى"), p: T("খেলার মাঠ, সবুজ চত্বর আর নদীর পাড় ঘিরে একটি জ্ঞানভিত্তিক মুসলিম কমিউনিটি।", "A knowledge-centred Muslim community around a playing field, green courts and the riverside.", "مجتمع مسلم قائم على العلم حول ملعب وساحات خضراء وضفة النهر.") },
        { a: 85, b: 118.4, n: T("ক্যাম্পাসের হৃদয়", "The heart", "القلب"), h: T("মাসজিদ ও একাডেমিক কমপ্লেক্স, পাশাপাশি", "The masjid and the academic complex, side by side", "المسجد والمجمع الأكاديمي جنبًا إلى جنب"), p: T("সামনে খোলা মাঠ, মাঝখানে মাসজিদ: ক্যাম্পাসের প্রতিটি পথ এসে মেলে এখানে।", "An open field in front and the masjid at the centre: every path on campus meets here.", "ملعب مفتوح أمامه والمسجد في الوسط: كل طرق الحرم تلتقي هنا.") },
        { a: 119.6, b: 133.2, end: true, n: T("রাতের ক্যাম্পাস", "By night", "ليلًا"), h: T("এই নির্মাণে আপনিও অংশ নিন", "Be part of this build", "كن جزءًا من هذا البناء"), p: T("প্রতিটি ইট, প্রতিটি তলা একটি সাদাকায়ে জারিয়া।", "Every brick and every floor is a sadaqah jariyah.", "كل لبنة وكل طابق صدقة جارية.") }
      ]
    },
    inside: {
      kind: "slides", per: 4.5, vh: 0, tag: CONCEPT,
      ch: [
        { img: "int-masjid-prayer", real: 1, n: T("সালাতের হল", "Prayer hall", "قاعة الصلاة"), h: T("মাসজিদের সালাতের মূল হল", "The masjid's main prayer hall", "قاعة الصلاة الرئيسية"), p: T("জামাতে সালাত, জুমা ও আলোচনার জন্য প্রশস্ত ও আলো-ঝলমলে হল।", "A wide, light-filled hall for congregational prayer, Jumu'ah and talks.", "قاعة واسعة مضيئة لصلاة الجماعة والجمعة والدروس.") },
        { img: "int-masjid-mehrab", real: 1, n: T("মেহরাব", "Mihrab", "المحراب"), h: T("মেহরাব ও মিম্বার", "The mihrab and minbar", "المحراب والمنبر"), p: T("কিবলার দেয়ালে জালি নকশার মেহরাব।", "A jali-patterned mihrab on the qibla wall.", "محراب بنقوش المشربية على جدار القبلة.") },
        { img: "int-masjid-library-3", real: 1, n: T("লাইব্রেরি", "Library", "المكتبة"), h: T("ইমাম বুখারী কেন্দ্রীয় লাইব্রেরি", "Imam Bukhari Central Library", "مكتبة الإمام البخاري المركزية"), p: T("হাদীস, তাফসীর, ফিকহ ও গবেষণার হাজারো কিতাব।", "Thousands of books on hadith, tafsir, fiqh and research.", "آلاف الكتب في الحديث والتفسير والفقه والبحث.") },
        { img: "int-masjid-seminar", real: 1, n: T("সেমিনার", "Seminar", "الندوات"), h: T("দাওয়াহ ও রিসার্চ সেন্টার", "Dawah & Research Centre", "مركز الدعوة والبحث"), p: T("সেমিনার, কর্মশালা ও প্রশিক্ষণের কক্ষ।", "Rooms for seminars, workshops and training.", "قاعات للندوات وورش العمل والتدريب.") },
        { img: "rnd-hifz", n: T("হিফয", "Hifz", "التحفيظ"), h: T("তাহফিযুল কুরআন হালাকা", "Tahfiz halaqa", "حلقة التحفيظ"), p: T("রেহাল, কুশন আর শিক্ষকের আসন: কুরআন মুখস্থ করার নিবেদিত কক্ষ।", "Rehals, cushions and the teacher's seat: rooms devoted to memorising the Qur'an.", "حوامل المصاحف والوسائد ومجلس المعلم: قاعات مخصصة لحفظ القرآن.") },
        { img: "rnd-maktab", n: T("মক্তব", "Maktab", "الكتّاب"), h: T("শিশুদের মক্তব", "The children's maktab", "كتّاب الأطفال"), p: T("সকাল-সন্ধ্যায় কুরআন ও দ্বীনের প্রাথমিক পাঠ।", "Morning and evening classes in the Qur'an and the basics of the deen.", "دروس صباحية ومسائية في القرآن وأساسيات الدين.") },
        { img: "rnd-classroom", n: T("মাদরাসার ক্লাস", "Madrasa class", "فصل المدرسة"), h: T("মাদরাসার শ্রেণিকক্ষ", "A madrasa classroom", "فصل في المدرسة"), p: T("ইট, জালি আর প্রাকৃতিক আলো: পড়াশোনার শান্ত পরিবেশ।", "Brick, jali screens and daylight: a calm place to study.", "الطوب والمشربيات وضوء النهار: مكان هادئ للدراسة.") },
        { img: "int-acad-classroom", real: 1, n: T("শ্রেণিকক্ষ", "Classroom", "الفصل"), h: T("একাডেমিক কমপ্লেক্সের শ্রেণিকক্ষ", "Academic complex classroom", "فصل في المجمع الأكاديمي"), p: T("কুল্লিয়াতুল কুরআন ও মডেল মাদরাসার আলো-বাতাসপূর্ণ ক্লাস।", "Bright, airy classes for Kulliyatul Quran and the model madrasa.", "فصول مشرقة لكلية القرآن والمدرسة النموذجية.") },
        { img: "int-acad-hall", real: 1, n: T("হল", "Hall", "القاعة"), h: T("মাল্টিপারপাস হল", "Multipurpose hall", "قاعة متعددة الأغراض"), p: T("সমাবর্তন, সেমিনার ও অভিভাবক সভার জন্য।", "For graduations, seminars and parents' meetings.", "للتخرج والندوات ولقاءات أولياء الأمور.") },
        { img: "rnd-lecture", n: T("লেকচার থিয়েটার", "Lecture theatre", "قاعة المحاضرات"), h: T("লেকচার থিয়েটার", "Lecture theatre", "قاعة المحاضرات"), p: T("বড় পরিসরে দারস, সেমিনার ও কনফারেন্স।", "Lectures, seminars and conferences at scale.", "دروس وندوات ومؤتمرات واسعة.") },
        { img: "rnd-lab", n: T("বিজ্ঞান ল্যাব", "Science lab", "مختبر العلوم"), h: T("বিজ্ঞান ল্যাব", "Science lab", "مختبر العلوم"), p: T("হাতে-কলমে বিজ্ঞান শেখা ও গবেষণার জায়গা।", "A place for hands-on science and research.", "مكان لتعلّم العلوم عمليًا والبحث.") },
        { img: "rnd-itlab", n: T("আইটি ল্যাব", "IT lab", "مختبر الحاسوب"), h: T("আইটি ল্যাব", "IT lab", "مختبر الحاسوب"), p: T("ডিজিটাল দাওয়াহ ও প্রযুক্তি শিক্ষার কেন্দ্র।", "A centre for digital dawah and technology skills.", "مركز للدعوة الرقمية ومهارات التقنية.") },
        { img: "int-acad-display", real: 1, n: T("প্রদর্শনী", "Exhibition", "المعرض"), h: T("প্রদর্শনী গ্যালারি", "Exhibition gallery", "قاعة العرض"), p: T("কাচের শোকেসে শিক্ষার্থীদের কাজ ও ইসলামী ঐতিহ্য।", "Glass cases for students' work and Islamic heritage.", "خزائن زجاجية لأعمال الطلاب والتراث الإسلامي.") },
        { img: "rnd-museum", n: T("মিউজিয়াম", "Museum", "المتحف"), h: T("ইসলামিক মিউজিয়াম", "The Islamic museum", "المتحف الإسلامي"), p: T("পাণ্ডুলিপি, ইতিহাস ও ইসলামী সভ্যতার প্রদর্শনী।", "Manuscripts, history and the story of Islamic civilisation.", "مخطوطات وتاريخ وقصة الحضارة الإسلامية.") },
        { img: "rnd-studio", n: T("স্টুডিও", "Studio", "الاستوديو"), h: T("আইবিটি ডিজিটাল স্টুডিও", "IBT Digital Studio", "الاستوديو الرقمي"), p: T("আলোচনা, পডকাস্ট ও অনলাইন কোর্স রেকর্ডিং।", "Recording talks, podcasts and online courses.", "تسجيل الدروس والبودكاست والدورات.") },
        { img: "int-acad-meeting", real: 1, n: T("সভাকক্ষ", "Board room", "قاعة الاجتماعات"), h: T("সভাকক্ষ", "Board room", "قاعة الاجتماعات"), p: T("পরিচালনা পরিষদ ও শিক্ষকদের বৈঠকের কক্ষ।", "For the governing body and staff meetings.", "لمجلس الإدارة واجتماعات المعلمين.") },
        { img: "int-acad-teachers", real: 1, n: T("শিক্ষক কক্ষ", "Teachers' room", "غرفة المعلمين"), h: T("শিক্ষকদের কক্ষ", "Teachers' room", "غرفة المعلمين"), p: T("প্রস্তুতি, গবেষণা ও পরামর্শের জায়গা।", "A place to prepare, research and advise.", "مكان للتحضير والبحث والإرشاد.") },
        { img: "int-acad-dining", real: 1, n: T("ডাইনিং", "Dining", "المطعم"), h: T("শিক্ষার্থীদের ডাইনিং হল", "Students' dining hall", "مطعم الطلاب"), p: T("একসাথে খাওয়া, একসাথে বেড়ে ওঠা।", "Eating together, growing together.", "نأكل معًا وننمو معًا.") },
        { img: "rnd-dining", n: T("হোস্টেল ডাইনিং", "Hostel dining", "مطعم السكن"), h: T("হোস্টেলের ডাইনিং", "The hostel dining hall", "مطعم السكن"), p: T("আবাসিক শিক্ষার্থীদের জন্য তিন বেলার খাবার।", "Three meals a day for resident students.", "ثلاث وجبات يوميًا للطلاب المقيمين.") },
        { img: "rnd-dorm", n: T("হোস্টেল", "Hostel", "السكن"), h: T("হোস্টেলের রুম", "A hostel room", "غرفة في السكن"), p: T("দূর থেকে আসা শিক্ষার্থীদের নিরাপদ ও পরিচ্ছন্ন আবাসন।", "Safe, tidy housing for students from far away.", "سكن آمن ونظيف للطلاب القادمين من بعيد.") },
        { img: "rnd-youth", n: T("যুব কার্যক্রম", "Youth", "الشباب"), h: T("যুব কার্যক্রম হল", "Youth activity hall", "قاعة أنشطة الشباب"), p: T("খেলাধুলা ও তরুণদের ইসলামিক ক্লাব।", "Sport and an Islamic club for young people.", "الرياضة ونادٍ إسلامي للشباب.") },
        { img: "int-acad-reception", real: 1, n: T("অভ্যর্থনা", "Reception", "الاستقبال"), h: T("অভ্যর্থনা ও লবি", "Reception and lobby", "الاستقبال والردهة"), p: T("অতিথি ও অভিভাবকদের প্রথম স্বাগত।", "The first welcome for guests and parents.", "أول ترحيب بالضيوف وأولياء الأمور.") },
        { img: "int-acad-lounge", real: 1, end: true, n: T("লাউঞ্জ", "Lounge", "الاستراحة"), h: T("অতিথি লাউঞ্জ", "Guest lounge", "صالة الضيوف"), p: T("আলেম, অতিথি ও অভিভাবকদের জন্য প্রশান্ত বসার জায়গা।", "A calm space for scholars, guests and parents.", "مكان هادئ للعلماء والضيوف وأولياء الأمور.") }
      ]
    }
  };
  (function () { var F = FILMS.inside; F.ch.forEach(function (c, i) { c.a = i * F.per; c.b = (i + 1) * F.per; }); F.dur = F.ch.length * F.per; F.vh = F.ch.length * 38 + 100; })();

  function chHTML(id, F) {
    return F.ch.map(function (c, i) {
      var cta = "";
      if (c.intro) cta = '<div class="sf-cue"><span></span>' + L({ bn: "নিজে চলছে · স্ক্রল করলে দ্রুত এগোবে", en: "Playing · scroll to move faster", ar: "يعمل تلقائيًا · مرّر للإسراع" }) + "</div>";
      if (c.end && id === "flight") cta = '<div class="sf-act"><button type="button" class="btn gold" data-give="mosque" data-label="' + esc(L({ bn: "মাসজিদ ও ক্যাম্পাস নির্মাণ", en: "Masjid and campus construction", ar: "بناء المسجد والحرم" })) + '">' + h.icon("heart") + L({ bn: "নির্মাণে দান করুন", en: "Give to the build", ar: "تبرّع للبناء" }) + '</button><a class="btn on-dark" href="#tour" data-sf-go="inside">' + L({ bn: "ভেতরে চলুন", en: "Step inside", ar: "ادخل" }) + h.ARROW + "</a></div>";
      if (c.end && id === "inside") cta = '<div class="sf-act"><a class="btn gold" href="#tour" data-sf-go="explore">' + L({ bn: "প্রতিটি ভবন আলাদা করে দেখুন", en: "Explore each building", ar: "استكشف كل مبنى" }) + h.ARROW + "</a></div>";
      var num = String(i + 1); if (num.length < 2) num = "0" + num;
      return '<div class="sf-ch' + (c.intro ? " sf-intro" : "") + '" data-i="' + i + '">' + '<span class="sf-eb">' + (c.eb ? esc(L(c.eb)) : num + " · " + esc(L(c.n))) + "</span>" +
        (c.intro ? "<h1>" : "<h2>") + esc(L(c.h)) + (c.intro ? "</h1>" : "</h2>") + "<p>" + esc(L(c.p)) + "</p>" + cta + "</div>";
    }).join("");
  }
  function railHTML(F) {
    return '<nav class="sf-rail" aria-label="' + esc(L({ bn: "অধ্যায়", en: "Chapters", ar: "الفصول" })) + '">' + F.ch.map(function (c, i) {
      return '<button type="button" data-sf-ch="' + i + '"><i></i><span>' + esc(L(c.n || c.eb)) + "</span></button>";
    }).join("") + "</nav>";
  }
  function mediaHTML(id, F) {
    if (F.kind === "video") return '<video class="sf-v" muted playsinline preload="auto" disablepictureinpicture aria-hidden="true"></video>';
    return '<div class="sf-ss" aria-hidden="true">' + F.ch.map(function (c, i) { return '<img class="sf-s" data-i="' + i + '" alt="" decoding="async">'; }).join("") + "</div>";
  }
  IBT.filmHTML = function () {
    var out = "";
    ["flight", "inside"].forEach(function (id) {
      var F = FILMS[id];
      out += '<section class="sf sf-' + F.kind + '" id="sf-' + id + '" data-sf="' + id + '" style="--sfh:' + F.vh + 'vh"><div class="sf-stage">' +
        mediaHTML(id, F) + '<div class="sf-shade"></div>' +
        '<span class="sf-tag">' + h.icon(id === "flight" ? "cube" : "info") + "<b>" + esc(L(F.tag)) + "</b></span>" +
        (id === "inside" ? '<div class="sf-head"><span class="eyebrow">' + L({ bn: "ভেতরে", en: "Inside", ar: "من الداخل" }) + "</span></div>" : "") +
        '<div class="sf-chs">' + chHTML(id, F) + "</div>" + railHTML(F) +
        '<div class="sf-bar"><i></i></div>' +
        '<div class="sf-ctl"><button type="button" class="sf-play" data-sf-play></button>' +
        '<a class="sf-skip" href="#tour" data-sf-go="explore">' + L({ bn: "এড়িয়ে যান", en: "Skip", ar: "تخطَّ" }) + "</a></div>" +
        '<div class="sf-load"><i></i></div>' +
        "</div></section>";
    });
    return out;
  };

  /* ---------- engine ---------- */
  var live = [], raf = 0, AUTO = true, lastUser = 0, tween = null, lastNow = 0;
  function I(n) { return h.img("img/" + n + ".webp"); }
  function mount(sec) {
    var id = sec.getAttribute("data-sf"), F = FILMS[id];
    var S = { id: id, sec: sec, F: F, t: 0, shown: -1, slide: -1, chs: [].slice.call(sec.querySelectorAll(".sf-ch")), rail: [].slice.call(sec.querySelectorAll("[data-sf-ch]")), bar: sec.querySelector(".sf-bar i"), load: sec.querySelector(".sf-load"), tag: sec.querySelector(".sf-tag b") };
    if (F.kind === "video") {
      var v = S.v = sec.querySelector(".sf-v"), sm = SMALL() ? "m" : "d";
      v.poster = F.poster[sm]; v.src = F.src[sm]; v.muted = true; v.defaultMuted = true; v.setAttribute("muted", "");
      v.addEventListener("progress", function () { try { var b = v.buffered; if (b.length && S.load) S.load.firstChild.style.width = (b.end(b.length - 1) / F.dur * 100) + "%"; if (b.length && b.end(b.length - 1) >= F.dur - 0.5) S.load.classList.add("done"); } catch (e) { } });
      v.addEventListener("seeked", function () { if (S.want != null) { var w = S.want; S.want = null; seek(S, w); } });
    } else {
      S.imgs = [].slice.call(sec.querySelectorAll(".sf-s"));
      if (S.load) S.load.classList.add("done");
      // first slides at once, the rest quietly in the background, two at a time
      S.imgs.slice(0, 3).forEach(function (im, k) { im.src = I(F.ch[k].img); });
      var qi = 3;
      function more() { if (qi >= S.imgs.length || !document.body.contains(sec)) return; var im = S.imgs[qi], k = qi++; if (im.getAttribute("src")) return more(); im.onload = im.onerror = function () { setTimeout(more, 60); }; im.src = I(F.ch[k].img); }
      setTimeout(function () { more(); more(); }, 2500);
    }
    live.push(S); return S;
  }
  function seek(S, t) {
    var v = S.v; if (!v || v.readyState < 1) return;
    if (v.seeking) { S.want = t; return; }
    if (Math.abs(v.currentTime - t) > 0.03) try { v.currentTime = t; } catch (e) { }
  }
  function geo(S) {
    var r = S.sec.getBoundingClientRect(), span = Math.max(1, S.sec.offsetHeight - innerHeight);
    return { r: r, span: span, top: r.top + scrollY, p: Math.max(0, Math.min(1, -r.top / span)), pinned: (r.top <= 2 || (r.top < 260 && scrollY < 260)) && r.bottom >= innerHeight - 2, near: r.bottom > -innerHeight * 0.5 && r.top < innerHeight * 1.5 };
  }
  function jump(y) { try { scrollTo({ top: y, left: 0, behavior: "instant" }); } catch (e) { scrollTo(0, y); } }
  function userActive(now) { return now - lastUser < IDLE; }

  function render(S, t) {
    var F = S.F, fade = F.kind === "video" ? 0.6 : 0.45, on = -1;
    F.ch.forEach(function (c, k) {
      var a = 0;
      if (t >= c.a && t <= c.b) a = Math.min(1, c.intro ? 1 : (t - c.a) / fade, c.end ? 1 : (c.b - t) / fade);
      if (c.intro && t < c.b) a = Math.min(1, (c.b - t) / fade);
      var el = S.chs[k]; el.style.opacity = a.toFixed(3); el.style.transform = "translateY(" + ((1 - a) * 22).toFixed(1) + "px)"; el.classList.toggle("on", a > 0.5);
      if (t >= c.a - 0.01) on = k;
    });
    S.rail.forEach(function (b, k) { b.classList.toggle("on", k === on); b.classList.toggle("past", k < on); });
    if (S.bar) S.bar.style.width = (t / F.dur * 100).toFixed(2) + "%";
    if (F.kind === "slides") {
      var i = Math.max(0, Math.min(F.ch.length - 1, Math.floor(t / F.per)));
      if (i !== S.slide) { S.slide = i; if (S.tag) S.tag.textContent = L(F.ch[i].real ? REAL : CONCEPT); S.sec.classList.toggle("is-real", !!F.ch[i].real); }
      var ok = function (k) { var im = S.imgs[k]; return im && im.complete && im.naturalWidth > 0; }, top = Math.min(F.ch.length - 1, Math.floor(t / F.per + 0.16));
      while (top > 0 && !ok(top)) top--;
      S.imgs.forEach(function (im, k) {
        if (Math.abs(k - i) <= 2 && !im.getAttribute("src")) im.src = I(F.ch[k].img);
        if (k > top) { im.style.opacity = "0"; im.style.visibility = "hidden"; im.classList.remove("vis"); return; }
        var u = Math.min((t - k * F.per) / F.per, k === top ? 1 : 9), xf = 0.16, a;
        if (u < -xf || (u > 1 + xf && k < F.ch.length - 1)) a = 0; else if (u < 0) a = (u + xf) / xf; else a = 1;
        if (k === 0 && u < 0) a = 1;
        var z = 1.03 + 0.09 * Math.max(0, Math.min(1, (u + xf) / (1 + xf))), dx = (k % 2 ? -1 : 1) * 1.6 * (u - 0.5);
        var vis = a > 0 && k >= top - 1; im.style.visibility = vis ? "visible" : "hidden"; im.classList.toggle("vis", vis);
        im.style.opacity = a.toFixed(3); im.style.zIndex = k; im.style.transform = "scale(" + z.toFixed(4) + ") translate3d(" + dx.toFixed(2) + "%,0,0)";
      });
    }
  }

  function playBtn() {
    var lab = AUTO ? L({ bn: "থামান", en: "Pause", ar: "إيقاف" }) : L({ bn: "নিজে চলুক", en: "Play", ar: "تشغيل" });
    live.forEach(function (S) { var b = S.sec.querySelector("[data-sf-play]"); if (b) { b.innerHTML = h.icon(AUTO ? "pause" : "play") + "<span>" + lab + "</span>"; b.setAttribute("aria-label", lab); b.setAttribute("aria-pressed", String(!AUTO)); } });
    document.documentElement.classList.toggle("sf-auto", AUTO);
  }

  function loop(now) {
    raf = requestAnimationFrame(loop);
    var dt = Math.min(0.1, Math.max(0, (now - (lastNow || now)) / 1000)); lastNow = now;
    var user = userActive(Date.now());
    if (tween) {
      var k = Math.min(1, (now - tween.t0) / tween.ms), e = k < 0.5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2;
      jump(tween.y0 + (tween.y1 - tween.y0) * e);
      if (k >= 1 || user) tween = null;
    }
    live.forEach(function (S, idx) {
      if (!document.body.contains(S.sec)) return;
      var g = geo(S), F = S.F, v = S.v;
      if (!g.near) { if (v && !v.paused) v.pause(); return; }
      var driving = AUTO && !user && !tween && g.pinned && !RM();
      if (driving) {
        if (v) {
          if (v.ended || v.currentTime >= F.dur - 0.08) S.t = F.dur;
          else { if (v.paused && v.readyState >= 2) { var pr = v.play(); if (pr && pr.catch) pr.catch(function () { AUTO = false; playBtn(); }); } S.t = v.currentTime; }
        } else S.t = Math.min(F.dur, S.t + dt);
        jump(g.top + g.span * (S.t / F.dur));
        if (S.t >= F.dur - 0.05 && !S.done) {
          S.done = true;
          var nx = live[idx + 1];
          if (nx && document.body.contains(nx.sec)) setTimeout(function () { if (AUTO && !userActive(Date.now())) { var gy = geo(nx).top; tween = { t0: performance.now(), ms: 1600, y0: scrollY, y1: gy }; nx.t = 0; nx.done = false; if (nx.v) try { nx.v.currentTime = 0; } catch (e) { } } }, 1800);
        }
      } else {
        if (v && !v.paused) v.pause();
        var target = g.p * F.dur;
        if (g.r.top > 2) target = 0;
        S.t = v ? target : S.t + (target - S.t) * (RM() ? 1 : 0.2);
        if (v) seek(S, target);
        if (S.t < F.dur - 0.5) S.done = false;
      }
      render(S, S.t);
    });
  }
  function start() { if (!raf) { lastNow = 0; raf = requestAnimationFrame(loop); } }
  function stop() { if (raf) cancelAnimationFrame(raf); raf = 0; live.forEach(function (S) { if (S.v) { S.v.pause(); S.v.removeAttribute("src"); try { S.v.load(); } catch (e) { } } }); live = []; tween = null; }

  function mark() { lastUser = Date.now(); tween = null; }
  addEventListener("wheel", mark, { passive: true });
  addEventListener("touchmove", mark, { passive: true });
  addEventListener("touchstart", mark, { passive: true });
  addEventListener("keydown", function (e) { if (/^(Arrow|Page|Home|End| $)/.test(e.key) || e.key === " ") mark(); });
  addEventListener("pointerdown", function (e) { if (e.target === document.documentElement || e.clientX >= document.documentElement.clientWidth) mark(); });

  function goCh(sec, i) {
    var S = null; live.forEach(function (x) { if (x.sec === sec) S = x; }); if (!S) return;
    var c = S.F.ch[i], g = geo(S), t = c.intro ? 0 : c.a + 0.05;
    S.t = t; S.done = false; if (S.v) seek(S, t);
    lastUser = Date.now() - IDLE + 500; // carry on by itself half a second later
    jump(g.top + g.span * (t / S.F.dur));
  }
  document.addEventListener("click", function (e) {
    var t = e.target.closest && e.target.closest("[data-sf-ch],[data-sf-play],[data-sf-go]"); if (!t) return;
    if (t.hasAttribute("data-sf-ch")) { goCh(t.closest(".sf"), +t.getAttribute("data-sf-ch")); return; }
    if (t.hasAttribute("data-sf-play")) { AUTO = !AUTO; if (AUTO) lastUser = 0; playBtn(); return; }
    var go = t.getAttribute("data-sf-go"); e.preventDefault();
    var el = go === "explore" ? document.querySelector("#main .tour-wrap") : document.getElementById("sf-" + go);
    if (!el) return;
    if (go === "explore") { AUTO = false; playBtn(); }
    var S = null; live.forEach(function (x) { if (x.sec === el) S = x; }); if (S) { S.t = 0; S.done = false; if (S.v) seek(S, 0); }
    tween = { t0: performance.now(), ms: 1200, y0: scrollY, y1: el.getBoundingClientRect().top + scrollY - (go === "explore" ? 70 : 0) };
  });
  document.addEventListener("visibilitychange", function () { if (document.hidden) live.forEach(function (S) { if (S.v) S.v.pause(); }); });

  IBT.afterHooks.push(function (route) {
    stop();
    if (route !== "tour") return;
    AUTO = !RM(); lastUser = 0;
    [].forEach.call(document.querySelectorAll("#main .sf"), mount);
    playBtn(); start();
  });
})();
