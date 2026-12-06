/* IBT virtual tour: continuous, scroll-driven films (image sequences on a canvas).
   1) the 3D master-plan flight over the campus, 2) a walk through the concept rooms. */
(function () {
  "use strict";
  var IBT = window.IBT, h = IBT.H;
  function L(o) { var l = IBT.state.lang; return o[l] || o.bn || o.en; }
  function esc(s) { return h.esc(s); }
  function d3(n) { return (n < 10 ? "00" : n < 100 ? "0" : "") + n; }
  var RM = function () { return matchMedia("(prefers-reduced-motion: reduce)").matches; };

  var FILMS = {
    flight: {
      path: "files/flight/", count: 500, vh: 1100,
      tag: { bn: "৩ডি মাস্টারপ্ল্যান · নিউ ঢাকা সিটি", en: "3D master plan · New Dhaka City", ar: "المخطط ثلاثي الأبعاد · نيو دكا سيتي" },
      ch: [
        { f: 0, t: 44, intro: true, eb: { bn: "ভার্চুয়াল ট্যুর", en: "Virtual tour", ar: "جولة افتراضية" }, h: { bn: "ইমাম বুখারী ট্রাস্ট ক্যাম্পাস", en: "The Imam Bukhari Trust campus", ar: "حرم وقف الإمام البخاري" }, p: { bn: "নিউ ঢাকা সিটিতে, ঢাকা–মাওয়া এক্সপ্রেসওয়ের পাশে গড়ে উঠছে একটি পূর্ণাঙ্গ ইসলামী শিক্ষা ও দাওয়াহ ক্যাম্পাস। স্ক্রল করে ঘুরে দেখুন।", en: "A complete campus for Islamic learning and dawah is rising in New Dhaka City, beside the Dhaka–Mawa Expressway. Scroll to fly through it.", ar: "يُشيَّد حرم متكامل للتعليم الإسلامي والدعوة في نيو دكا سيتي بجوار طريق دكا–ماوا السريع. مرّر للتجوّل فيه." } },
        { f: 48, t: 92, n: { bn: "নির্মাণ", en: "Construction", ar: "البناء" }, h: { bn: "নির্মাণকাজ এগিয়ে চলছে", en: "Construction is under way", ar: "البناء جارٍ" }, p: { bn: "মাসজিদ ও একাডেমিক ভবনের কাঠামো একে একে উঠছে, প্রতিটি তলা দাতাদের সাদাকায়।", en: "The masjid and academic frames are rising floor by floor, each one funded by donors' sadaqah.", ar: "يرتفع هيكل المسجد والمبنى الأكاديمي طابقًا بعد طابق بصدقات المتبرعين." } },
        { f: 95, t: 128, n: { bn: "মাসজিদ", en: "Masjid", ar: "المسجد" }, h: { bn: "ইমাম বুখারী জামে মাসজিদ", en: "Imam Bukhari Jame Masjid", ar: "جامع الإمام البخاري" }, p: { bn: "৬ তলা মাসজিদ কমপ্লেক্স: নামাজ, হিফয, লাইব্রেরি ও সেমিনারের কেন্দ্র।", en: "A six-storey masjid complex for prayer, hifz, a library and seminars.", ar: "مجمع مسجد من ستة طوابق للصلاة والتحفيظ والمكتبة والندوات." } },
        { f: 132, t: 200, n: { bn: "একাডেমিক", en: "Academic", ar: "الأكاديمي" }, h: { bn: "আইবিটি একাডেমিক কমপ্লেক্স", en: "IBT Academic Complex", ar: "المجمع الأكاديمي" }, p: { bn: "১০ তলা ভবন: কুল্লিয়াতুল কুরআন, শ্রেণিকক্ষ, লেকচার থিয়েটার ও গবেষণা।", en: "Ten storeys for Kulliyatul Quran, classrooms, a lecture theatre and research.", ar: "عشرة طوابق لكلية القرآن والفصول وقاعة المحاضرات والبحث." } },
        { f: 206, t: 300, n: { bn: "প্রতিষ্ঠান", en: "Institutions", ar: "المؤسسات" }, h: { bn: "আরও ১২টি প্রতিষ্ঠান", en: "Twelve more institutions", ar: "اثنتا عشرة مؤسسة أخرى" }, p: { bn: "তাইবাহ টাওয়ার, দুটি ইসলামিক স্কুল, টিচার্স ট্রেনিং ইনস্টিটিউট, গবেষণা কেন্দ্র, ইসলামিক মিউজিয়াম, হোস্টেল ও ক্লাব।", en: "Taibah Tower, two Islamic schools, a teachers' training institute, a research centre, an Islamic museum, hostels and a club.", ar: "برج طيبة ومدرستان إسلاميتان ومعهد تدريب المعلمين ومركز بحث ومتحف إسلامي وسكن ونادٍ." } },
        { f: 305, t: 352, n: { bn: "মাস্টারপ্ল্যান", en: "Master plan", ar: "المخطط" }, h: { bn: "১৪টি ভবনের পূর্ণ মাস্টারপ্ল্যান", en: "A master plan of fourteen buildings", ar: "مخطط من أربعة عشر مبنى" }, p: { bn: "খেলার মাঠ, সবুজ চত্বর আর নদীর পাড় ঘিরে একটি জ্ঞানভিত্তিক মুসলিম কমিউনিটি।", en: "A knowledge-centred Muslim community around a playing field, green courts and the riverside.", ar: "مجتمع مسلم قائم على العلم حول ملعب وساحات خضراء وضفة النهر." } },
        { f: 360, t: 499, end: true, n: { bn: "অংশ নিন", en: "Take part", ar: "شارك" }, h: { bn: "এই নির্মাণে আপনিও অংশ নিন", en: "Be part of this build", ar: "كن جزءًا من هذا البناء" }, p: { bn: "প্রতিটি ইট, প্রতিটি তলা একটি সাদাকায়ে জারিয়া।", en: "Every brick and every floor is a sadaqah jariyah.", ar: "كل لبنة وكل طابق صدقة جارية." } }
      ]
    },
    inside: {
      path: "files/inside/", count: 256, vh: 620,
      tag: { bn: "ধারণাচিত্র · চূড়ান্ত নকশা নয়", en: "Concept · not the final design", ar: "تصور مبدئي · ليس التصميم النهائي" },
      ch: [
        { f: 0, t: 40, n: { bn: "লাইব্রেরি", en: "Library", ar: "المكتبة" }, h: { bn: "লাইব্রেরি", en: "Library", ar: "المكتبة" }, p: { bn: "শান্ত পাঠকক্ষ, হাজারো কিতাব আর গবেষণার টেবিল।", en: "Quiet reading rooms, thousands of books and research tables.", ar: "قاعات قراءة هادئة وآلاف الكتب وطاولات البحث." } },
        { f: 44, t: 84, n: { bn: "শ্রেণিকক্ষ", en: "Classroom", ar: "الفصل" }, h: { bn: "আধুনিক শ্রেণিকক্ষ", en: "Modern classrooms", ar: "فصول حديثة" }, p: { bn: "আলো-বাতাসপূর্ণ ক্লাস, যেখানে দ্বীনি ও আধুনিক শিক্ষা একসাথে।", en: "Bright classrooms where Islamic and modern learning meet.", ar: "فصول مشرقة يلتقي فيها العلم الشرعي والحديث." } },
        { f: 88, t: 128, n: { bn: "হিফয", en: "Hifz", ar: "التحفيظ" }, h: { bn: "হিফয হালাকা", en: "Hifz halaqa", ar: "حلقة التحفيظ" }, p: { bn: "কুরআন মুখস্থ করার জন্য নিবেদিত হালাকা কক্ষ।", en: "Halaqa rooms dedicated to memorising the Qur'an.", ar: "قاعات حلقات مخصصة لحفظ القرآن." } },
        { f: 132, t: 172, n: { bn: "ল্যাব", en: "Lab", ar: "المختبر" }, h: { bn: "বিজ্ঞান ল্যাব", en: "Science lab", ar: "مختبر العلوم" }, p: { bn: "হাতে-কলমে বিজ্ঞান শেখা ও গবেষণার জায়গা।", en: "A place for hands-on science and research.", ar: "مكان لتعلّم العلوم عمليًا والبحث." } },
        { f: 176, t: 216, n: { bn: "আইটি ল্যাব", en: "IT lab", ar: "مختبر الحاسوب" }, h: { bn: "আইটি ল্যাব", en: "IT lab", ar: "مختبر الحاسوب" }, p: { bn: "ডিজিটাল দাওয়াহ ও প্রযুক্তি শিক্ষার কেন্দ্র।", en: "A centre for digital dawah and technology skills.", ar: "مركز للدعوة الرقمية ومهارات التقنية." } },
        { f: 220, t: 255, end: true, n: { bn: "লাউঞ্জ", en: "Lounge", ar: "الاستراحة" }, h: { bn: "অতিথি লাউঞ্জ", en: "Guest lounge", ar: "صالة الضيوف" }, p: { bn: "আলেম, অতিথি ও অভিভাবকদের জন্য প্রশান্ত বসার জায়গা।", en: "A calm space for scholars, guests and parents.", ar: "مكان هادئ للعلماء والضيوف وأولياء الأمور." } }
      ]
    }
  };

  function chHTML(id, F) {
    return F.ch.map(function (c, i) {
      var cta = "";
      if (c.intro) cta = '<div class="sf-cue"><span></span>' + L({ bn: "স্ক্রল করুন", en: "Scroll", ar: "مرّر" }) + "</div>";
      if (c.end && id === "flight") cta = '<div class="sf-act"><button type="button" class="btn gold" data-give="mosque" data-label="' + esc(L({ bn: "মাসজিদ ও ক্যাম্পাস নির্মাণ", en: "Masjid and campus construction", ar: "بناء المسجد والحرم" })) + '">' + h.icon("heart") + L({ bn: "নির্মাণে দান করুন", en: "Give to the build", ar: "تبرّع للبناء" }) + '</button><a class="btn on-dark" href="#tour" data-sf-go="inside">' + L({ bn: "ভেতরে চলুন", en: "Step inside", ar: "ادخل" }) + h.ARROW + "</a></div>";
      if (c.end && id === "inside") cta = '<div class="sf-act"><a class="btn gold" href="#tour" data-sf-go="explore">' + L({ bn: "প্রতিটি ভবন আলাদা করে দেখুন", en: "Explore each building", ar: "استكشف كل مبنى" }) + h.ARROW + "</a></div>";
      return '<div class="sf-ch' + (c.intro ? " sf-intro" : "") + '" data-i="' + i + '">' + (c.eb ? '<span class="sf-eb">' + esc(L(c.eb)) + "</span>" : '<span class="sf-eb">' + d3(i).slice(1) + " · " + esc(L(c.n)) + "</span>") +
        (c.intro ? "<h1>" : "<h2>") + esc(L(c.h)) + (c.intro ? "</h1>" : "</h2>") + "<p>" + esc(L(c.p)) + "</p>" + cta + "</div>";
    }).join("");
  }
  function railHTML(F) {
    return '<nav class="sf-rail" aria-label="' + esc(L({ bn: "অধ্যায়", en: "Chapters", ar: "الفصول" })) + '">' + F.ch.map(function (c, i) {
      return '<button type="button" data-sf-ch="' + i + '"><i></i><span>' + esc(L(c.n || c.eb)) + "</span></button>";
    }).join("") + "</nav>";
  }
  IBT.filmHTML = function () {
    var out = "";
    ["flight", "inside"].forEach(function (id) {
      var F = FILMS[id];
      out += '<section class="sf" id="sf-' + id + '" data-sf="' + id + '" style="--sfh:' + F.vh + 'vh"><div class="sf-stage">' +
        '<canvas class="sf-cv" aria-hidden="true"></canvas><div class="sf-shade"></div>' +
        '<span class="sf-tag">' + h.icon("cube") + esc(L(F.tag)) + "</span>" +
        (id === "inside" ? '<div class="sf-head"><span class="eyebrow">' + L({ bn: "ভেতরে", en: "Inside", ar: "من الداخل" }) + "</span></div>" : "") +
        '<div class="sf-chs">' + chHTML(id, F) + "</div>" + railHTML(F) +
        '<div class="sf-bar"><i></i></div>' +
        '<button type="button" class="sf-play" data-sf-play aria-label="' + esc(L({ bn: "নিজে চলুক", en: "Auto-play", ar: "تشغيل تلقائي" })) + '">' + h.icon("play") + "<span>" + L({ bn: "নিজে চলুক", en: "Auto-play", ar: "تشغيل تلقائي" }) + "</span></button>" +
        '<div class="sf-load"><i></i></div>' +
        "</div></section>";
    });
    return out;
  };

  /* ---------- engine ---------- */
  var live = [], raf = 0, auto = null;
  function mount(sec) {
    var id = sec.getAttribute("data-sf"), F = FILMS[id], cv = sec.querySelector(".sf-cv"), cx = cv.getContext("2d");
    var small = innerWidth < 820 || (navigator.connection && navigator.connection.saveData);
    var base = F.path + (small ? "m/" : "d/"), imgs = new Array(F.count), loaded = 0;
    var S = { sec: sec, F: F, cv: cv, cx: cx, imgs: imgs, cur: 0, drawn: -1, chs: [].slice.call(sec.querySelectorAll(".sf-ch")), rail: [].slice.call(sec.querySelectorAll("[data-sf-ch]")), bar: sec.querySelector(".sf-bar i"), load: sec.querySelector(".sf-load") };
    function size() { var r = Math.min(devicePixelRatio || 1, 2), w = cv.clientWidth, hh = cv.clientHeight; cv.width = Math.round(w * r); cv.height = Math.round(hh * r); S.drawn = -1; }
    S.size = size; size();
    // progressive loading: coarse frames first so scrubbing works at once, then fill in
    var order = [], seen = {};
    [32, 8, 2, 1].forEach(function (st) { for (var i = 0; i < F.count; i += st) if (!seen[i]) { seen[i] = 1; order.push(i); } });
    var q = 0, active = 0;
    function next() {
      while (active < 6 && q < order.length) {
        (function (i) {
          var im = new Image(); active++;
          im.onload = function () { imgs[i] = im; loaded++; active--; if (S.load) S.load.firstChild.style.width = (loaded / F.count * 100) + "%"; if (loaded === F.count && S.load) S.load.classList.add("done"); S.drawn = -1; next(); };
          im.onerror = function () { active--; next(); };
          im.decoding = "async"; im.src = base + d3(i) + ".webp";
        })(order[q++]);
      }
    }
    S.start = function () { if (!S.started) { S.started = true; next(); } };
    live.push(S); return S;
  }
  function nearest(S, i) {
    if (S.imgs[i]) return S.imgs[i];
    for (var d = 1; d < 40; d++) { if (S.imgs[i - d]) return S.imgs[i - d]; if (S.imgs[i + d]) return S.imgs[i + d]; }
    return null;
  }
  function draw(S, i) {
    var im = nearest(S, i); if (!im) return;
    var cw = S.cv.width, ch = S.cv.height, ir = im.width / im.height, cr = cw / ch, w, hh;
    if (cr > ir) { w = cw; hh = cw / ir; } else { hh = ch; w = ch * ir; }
    S.cx.drawImage(im, (cw - w) / 2, (ch - hh) / 2, w, hh);
  }
  function prog(S) {
    var r = S.sec.getBoundingClientRect(), span = S.sec.offsetHeight - innerHeight;
    return Math.max(0, Math.min(1, -r.top / Math.max(1, span)));
  }
  function tick() {
    raf = 0; var again = false;
    live.forEach(function (S) {
      if (!document.body.contains(S.sec)) return;
      var r = S.sec.getBoundingClientRect();
      if (r.bottom < -50 || r.top > innerHeight + 50) return;
      S.start();
      var p = prog(S), target = p * (S.F.count - 1);
      S.cur += RM() ? (target - S.cur) : (target - S.cur) * 0.16;
      if (Math.abs(target - S.cur) < 0.05) S.cur = target; else again = true;
      var fi = Math.round(S.cur);
      if (fi !== S.drawn) { draw(S, fi); S.drawn = fi; }
      if (S.bar) S.bar.style.width = (p * 100).toFixed(2) + "%";
      var on = -1;
      S.F.ch.forEach(function (c, k) {
        var a = 0, fl = 10;
        if (fi >= c.f && fi <= c.t) a = Math.min(1, (fi - c.f + 1) / fl, c.end ? 1 : (c.t - fi + 1) / fl);
        if (c.intro && fi <= c.t) a = Math.min(1, (c.t - fi + 1) / fl);
        var el = S.chs[k]; el.style.opacity = a.toFixed(3); el.style.transform = "translateY(" + ((1 - a) * 24).toFixed(1) + "px)"; el.classList.toggle("on", a > 0.5);
        if (fi >= c.f) on = k;
      });
      S.rail.forEach(function (b, k) { b.classList.toggle("on", k === on); b.classList.toggle("past", k < on); });
    });
    if (again) raf = requestAnimationFrame(tick);
  }
  function kick() { if (!raf) raf = requestAnimationFrame(tick); }
  addEventListener("scroll", kick, { passive: true });
  addEventListener("resize", function () { live.forEach(function (S) { S.size(); }); kick(); });

  function goCh(sec, i) {
    var F = FILMS[sec.getAttribute("data-sf")], c = F.ch[i], span = sec.offsetHeight - innerHeight;
    var y = sec.getBoundingClientRect().top + scrollY + span * ((c.f + (c.intro ? 0 : 6)) / (F.count - 1));
    scrollTo({ top: y, behavior: RM() ? "auto" : "smooth" });
  }
  function stopAuto() { if (auto) { cancelAnimationFrame(auto.id); auto = null; document.documentElement.classList.remove("sf-auto"); } }
  function playAuto(sec) {
    stopAuto();
    var end = sec.getBoundingClientRect().top + scrollY + sec.offsetHeight - innerHeight, speed = sec.offsetHeight / 60000; // whole section in ~60 s
    auto = { last: performance.now() }; document.documentElement.classList.add("sf-auto");
    (function step(t) {
      if (!auto) return; var dt = t - auto.last; auto.last = t;
      var y = scrollY + dt * speed * 1;
      if (y >= end) { scrollTo(0, end); stopAuto(); return; }
      scrollTo(0, y); auto.id = requestAnimationFrame(step);
    })(auto.last);
  }
  ["wheel", "touchstart", "keydown", "mousedown"].forEach(function (ev) { addEventListener(ev, function (e) { if (auto && !(e.target.closest && e.target.closest("[data-sf-play]"))) stopAuto(); }, { passive: true }); });

  document.addEventListener("click", function (e) {
    var t = e.target.closest && e.target.closest("[data-sf-ch],[data-sf-play],[data-sf-go]"); if (!t) return;
    if (t.hasAttribute("data-sf-ch")) { stopAuto(); goCh(t.closest(".sf"), +t.getAttribute("data-sf-ch")); return; }
    if (t.hasAttribute("data-sf-play")) { if (auto) stopAuto(); else playAuto(t.closest(".sf")); return; }
    var go = t.getAttribute("data-sf-go"); e.preventDefault(); stopAuto();
    var el = go === "explore" ? document.querySelector("#main .tour-wrap") : document.getElementById("sf-" + go);
    if (el) scrollTo({ top: el.getBoundingClientRect().top + scrollY - (go === "explore" ? 70 : 0), behavior: RM() ? "auto" : "smooth" });
  });

  IBT.afterHooks.push(function (route) {
    stopAuto(); live = [];
    if (route !== "tour") return;
    [].forEach.call(document.querySelectorAll("#main .sf"), mount);
    kick(); setTimeout(kick, 300);
  });
})();
