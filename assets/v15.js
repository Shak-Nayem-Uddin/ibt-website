/* IBT v15: one page per programme. Social welfare lists every programme with its own page and a donate
   button that opens the donation steps over the page (no jump to another page); initiatives get the same
   page layout (photos, videos, donate box); duplicate pages forward to the main one; simpler menus;
   the master-plan film on the future page. */
(function () {
  "use strict";
  var IBT = window.IBT, h = IBT.H, P = IBT.P;
  var $ = h.$, $$ = h.$$, esc = h.esc, tr = h.tr, T = h.T, U = h.U, icon = h.icon, C = h.C;
  function L(o) { return tr(o); }
  function im(n) { return esc(h.img(n.indexOf("/") < 0 && n.indexOf(":") < 0 ? "img/" + n + ".webp" : n)); }
  function sec(inner, cls, id) { return '<section class="section tight' + (cls ? " " + cls : "") + '"' + (id ? ' id="' + id + '"' : "") + '><div class="wrap">' + inner + "</div></section>"; }
  function find(list, id) { return (list || []).filter(function (x) { return x.id === id; })[0]; }
  function fund(id) { return find(C().funds, id); }

  /* ---------- programme data: which photos, videos and donation cause belong to each ---------- */
  var WP = {
    winter: { fund: "winter", gal: ["winter-2026-children", "winter-2024-distribution", "winter-2025-dist-2", "winter-2026-gift", "winter-2025-blankets", "winter-2025-blankets-2", "winter-2025-gift", "winter-2024-queue"], kw: ["শীত", "কম্বল", "winter", "blanket"] },
    iftar: { fund: "iftar", gal: ["doc-iftar", "distribution-1446-1", "distribution-1446-2", "distribution-1446-3"], kw: ["ইফতার", "iftar", "রমাদান", "রমজান"] },
    relief: { fund: "relief", gal: ["flood-2024-relief-2", "flood-2024-boat", "flood-2024-relief-1", "flood-2024-relief-3", "flood-2024-relief-4", "relief-flood-2", "flood-rehab-tin", "flood-rehab-goats", "flood-rehab-goats-2", "flood-2024-rehab-feni"], kw: ["বন্যা", "ত্রাণ", "flood", "relief", "পুনর্বাসন"] },
    qurbani: { fund: "sadaqah", gal: ["qurbani-2026-1", "qurbani-2026-4", "qurbani-2026-2", "qurbani-2026-3", "qurbani-2026-5", "qurbani-2025-1", "qurbani-2025-2", "qurbani-2025-cow"], kw: ["কুরবানি", "কোরবানি", "qurbani"] },
    medical: { fund: "sadaqah", gal: ["doc-july-medical"], kw: ["চিকিৎসা", "medical"] },
    july: { fund: "sadaqah", gal: ["doc-july-relief", "july-2024-water", "july-2024-water-2", "july-2024-food"], kw: ["জুলাই", "july"] },
    scholarship: { fund: "scholarship", gal: [], kw: ["বৃত্তি", "scholarship"] },
    trees: { fund: "sadaqah", gal: [], kw: ["বৃক্ষ", "গাছ", "tree"] }
  };
  var STREAM = {
    education: { hero: "training-active-1", fund: "kulliya", gal: ["training-active-1", "training-active-2", "training-class-2", "teachers-training", "halaqa-class", "model-madrasa", "program-women-children"], kw: ["প্রশিক্ষণ", "কোর্স", "training", "course", "শিক্ষক"] },
    dawah: { hero: "event-speaker", fund: "dawah", gal: ["event-speaker", "fiqh-session", "chairman-speech", "program-women", "iftar-ulama-5", "halaqa-class"], kw: ["হালাকা", "মাজলিস", "দাওয়াহ", "halaqa", "dawah"] },
    research: { hero: "sunnah-conference-2024", fund: "dawah", gal: ["sunnah-conference-2024", "event-screen", "program-corporate", "scholars-visit-group", "scholars-visit"], kw: ["সেমিনার", "কনফারেন্স", "গবেষণা", "seminar", "conference"] },
    welfare: { hero: "winter-2026-children", fund: "sadaqah" },
    community: { hero: "gettogether-3-stage", fund: "sadaqah", gal: ["gettogether-3-stage", "gettogether-3-books", "gettogether-tent", "gettogether-talk", "event-gettogether", "iftar-ulama-1", "iftar-ulama-2", "iftar-ulama-3", "iftar-ulama-4", "first-prayer", "site-prayer-2"], kw: ["গেট টুগেদার", "গেট-টুগেদার", "get together", "ফ্যামিলি", "family"] }
  };
  var INIT = { // initiative → stream, own photos first
    practical: ["education", ["training-active-2", "training-class-2"]], corporate: ["education", ["program-corporate"]], women: ["dawah", ["program-women", "program-women-children"]],
    family: ["community", ["program-women-children", "gettogether-talk"]], nonmuslim: ["dawah", []], digital: ["dawah", []], economy: ["research", ["program-corporate"]],
    dawah: ["dawah"], research: ["research"], welfare: ["welfare"], community: ["community"]
  };
  IBT.programs = { welfare: WP, streams: STREAM, inits: INIT };

  /* ---------- shared pieces ---------- */
  function hero(img, k, crumbs, eyebrow, title, lead, extra) {
    return '<section class="ph-hero pg-hero"><img class="ph-bg" src="' + im(img) + '" alt="" fetchpriority="high"><div class="wrap ph-in">' + (k ? '<span class="ph-ic">' + icon(k) + "</span>" : "") + h.crumbs(crumbs) +
      (eyebrow ? '<div class="eyebrow">' + eyebrow + "</div>" : "") + '<h1 class="h-display">' + title + "</h1>" + (lead ? '<p class="lead">' + lead + "</p>" : "") + (extra || "") + "</div></section>";
  }
  function giveBtn(fundId, label, cls, img, text) {
    return '<button type="button" class="btn ' + (cls || "primary") + '" data-give="' + esc(fundId) + '"' + (label ? ' data-label="' + esc(label) + '"' : "") + (img ? ' data-img="' + esc(h.img("img/" + img + ".webp")) + '"' : "") + ">" + icon("heart") + (text || U("donate")) + "</button>";
  }
  function giveBox(fundId, label, img) {
    var f = fund(fundId); if (!f) return "";
    var sug = f.suggested || [500, 1000, 2000, 5000];
    return '<div class="give pg-give"><h3>' + L({ bn: "এই কাজে দান করুন", en: "Give to this work", ar: "تبرّع لهذا العمل" }) + '</h3><p class="faint" style="margin:0">' + esc(label || L(f.name)) + (label && label !== L(f.name) ? ' <span class="pg-fund">· ' + T(f.name) + "</span>" : "") + '</p><div class="amts">' +
      sug.map(function (a, i) { return '<button type="button" data-qg="' + a + '" aria-pressed="' + (i === 1) + '">' + h.money(a) + "</button>"; }).join("") + '</div>' +
      '<button class="btn primary lg block" data-qg-go="' + esc(f.id) + '"' + (label ? ' data-label="' + esc(label) + '"' : "") + (img ? ' data-img="' + esc(h.img("img/" + img + ".webp")) + '"' : "") + ">" + icon("heart") + U("donate_now") + h.ARROW + "</button>" +
      '<p class="faint pg-give-n">' + L({ bn: "এই পেজ থেকেই বিকাশ, নগদ, রকেট বা ব্যাংকে দান করতে পারবেন।", en: "Give by bKash, Nagad, Rocket or bank without leaving this page.", ar: "تبرّع عبر بيكاش أو نقد أو روكيت أو البنك دون مغادرة الصفحة." }) + "</p></div>";
  }
  function gallery(list, alt) {
    list = (list || []).filter(Boolean); if (!list.length) return "";
    return '<div class="pg-gal">' + list.map(function (n, i) { var src = h.img("img/" + n + ".webp"); return '<button type="button" class="pg-g' + (i === 0 ? " big" : "") + '" data-lightbox="' + esc(src) + '" aria-label="' + esc(alt + " · " + L({ bn: "ছবি", en: "photo", ar: "صورة" }) + " " + (i + 1)) + '"><img src="' + esc(src) + '" alt="" loading="lazy"></button>'; }).join("") + "</div>";
  }
  function videosFor(kw, extra) {
    var V = (IBT.V && IBT.V()) || {}, all = V.videos || V.items || [], seen = {}, out = [];
    (extra || []).forEach(function (id) { var v = all.filter(function (x) { return x.id === id; })[0] || { id: id, title: "" }; if (!seen[id]) { seen[id] = 1; out.push(v); } });
    all.forEach(function (v) { if (out.length >= 8 || seen[v.id]) return; var t = String(v.title || "").toLowerCase(); if (kw.some(function (k) { return t.indexOf(k.toLowerCase()) >= 0; })) { seen[v.id] = 1; out.push(v); } });
    return out;
  }
  function videoSec(list) {
    if (!list.length) return "";
    return sec('<div class="sec-head"><div><span class="eyebrow">YouTube</span><h2 class="h-section">' + L({ bn: "সংশ্লিষ্ট ভিডিও", en: "Related videos", ar: "فيديوهات ذات صلة" }) + '</h2></div><a class="btn sm" href="#media">' + U("nav_videos") + h.ARROW + '</a></div><div class="grid g4 pg-vids">' + list.map(h.vcard).join("") + "</div>");
  }
  function chapters(f) {
    if (!f || !(f.story || []).length) return "";
    return '<h2 class="h-section pg-h2">' + L({ bn: "ছবিতে ও ভিডিওতে", en: "In pictures and film", ar: "بالصور والفيديو" }) + '</h2><div class="doc">' + f.story.map(function (c, i) {
      var media = c.video ? '<button class="vcover" data-play="' + esc(c.video) + '" data-title="' + esc(L(c.title)) + '"><img loading="lazy" src="' + esc(h.img(c.image || "yt:" + c.video)) + '" alt=""><span class="pl">' + icon("play") + "</span></button>"
        : '<div class="photo" data-lightbox="' + esc(h.img(c.image)) + '" style="cursor:zoom-in"><img loading="lazy" src="' + esc(h.img(c.image)) + '" alt=""></div>';
      return '<div class="chap rv">' + media + '<div><div class="n">' + String(i + 1).padStart(2, "0") + "</div><h3>" + T(c.title) + "</h3><p>" + T(c.text) + "</p></div></div>";
    }).join("") + "</div>";
  }
  function pcard(o) { // one card style for every programme
    var media = o.img ? '<img src="' + im(o.img) + '" alt="" loading="lazy">' : '<span class="pc-art" aria-hidden="true">' + icon(o.icon || "heart") + "</span>";
    return '<article class="pc rv"><a class="pc-m" href="' + o.href + '" tabindex="-1" aria-hidden="true">' + media + (o.badge ? '<span class="pc-badge">' + esc(o.badge) + "</span>" : "") + '</a><div class="pc-b"><h3><a href="' + o.href + '">' + o.title + "</a></h3><p>" + o.text + '</p><div class="pc-f"><a class="btn sm" href="' + o.href + '">' + L({ bn: "বিস্তারিত", en: "Details", ar: "التفاصيل" }) + h.ARROW + "</a>" + (o.fund ? giveBtn(o.fund, o.label, "primary sm", o.img) : "") + "</div></div></article>";
  }
  function welfareCard(w) {
    var c = WP[w.id] || {};
    return pcard({ href: "#welfare-" + w.id, img: (w.image || "").replace(/^img\//, "").replace(/\.\w+$/, "") || c.gal && c.gal[0], icon: w.icon, title: T(w.title), text: T(w.text), badge: w.stat ? h.digits(w.stat) : "", fund: c.fund || w.fund || "sadaqah", label: L(w.title) });
  }
  function aside(fundId, label, img, extra) { return '<aside class="pg-aside">' + giveBox(fundId, label, img) + (extra || "") + "</aside>"; }

  /* ---------- social welfare ---------- */
  P["activity-welfare"] = function () {
    var W = C().welfareProgs || [], stats = W.filter(function (w) { return w.stat; });
    var all = []; W.forEach(function (w) { ((WP[w.id] || {}).gal || []).slice(0, 2).forEach(function (g) { if (all.indexOf(g) < 0) all.push(g); }); });
    return hero(STREAM.welfare.hero, "social", [[U("nav_activities"), "#activities"], [U("act_welfare")]], L({ bn: "আমাদের কার্যক্রম", en: "Our work", ar: "أعمالنا" }), U("act_welfare"),
        L({ bn: "সুন্নাহর আলোকে মানুষের পাশে: শীতবস্ত্র, ইফতার ও খাদ্য, বন্যা ত্রাণ ও পুনর্বাসন, কুরবানি, চিকিৎসা ও জরুরি সহায়তা, শিক্ষাবৃত্তি এবং বৃক্ষরোপণ। যে কাজে দান করতে চান, সেই কাজের পাশেই দানের বোতাম আছে।", en: "Standing with people in the light of the Sunnah: winter clothing, iftar and food, flood relief and rehabilitation, qurbani, medical and emergency help, scholarships and tree planting. Each programme has its own donate button.", ar: "مع الناس على هدي السنة: كسوة الشتاء والإفطار والغذاء وإغاثة الفيضانات والأضاحي والدعم الطبي والطارئ والمنح والتشجير. لكل برنامج زر تبرّع خاص به." }),
        '<div class="ctas">' + giveBtn("sadaqah", L({ bn: "সমাজকল্যাণ", en: "Social welfare", ar: "الرعاية الاجتماعية" }), "light lg") + '<a class="btn on-dark lg" href="#wf-list">' + L({ bn: "সব কার্যক্রম", en: "All programmes", ar: "كل البرامج" }) + h.ARROW + "</a></div>") +
      (stats.length ? sec('<div class="wf-stats">' + stats.map(function (w) { return '<a class="wf-s" href="#welfare-' + esc(w.id) + '"><span class="ic">' + icon(w.icon) + "</span><b>" + h.digits(w.stat) + "</b><span>" + T(w.statLabel) + "</span></a>"; }).join("") + "</div>") : "") +
      sec('<div class="sec-head"><div><span class="eyebrow">' + L({ bn: "প্রতিটি কাজ আলাদা পেজে", en: "Each with its own page", ar: "لكل برنامج صفحته" }) + '</span><h2 class="h-section">' + L({ bn: "আমাদের সমাজকল্যাণ কার্যক্রম", en: "Our welfare programmes", ar: "برامجنا الاجتماعية" }) + '</h2></div></div><div class="pc-grid">' + W.map(welfareCard).join("") + "</div>", "", "wf-list") +
      sec('<div class="sec-head"><div><span class="eyebrow">' + L({ bn: "ছবিতে", en: "In pictures", ar: "بالصور" }) + '</span><h2 class="h-section">' + L({ bn: "মাঠের কাজ", en: "From the field", ar: "من الميدان" }) + "</h2></div></div>" + gallery(all.slice(0, 9), U("act_welfare"))) +
      sec('<div class="wf-cta"><div><h2 class="h-section" style="margin:0">' + L({ bn: "আপনিও পাশে থাকুন", en: "Stand with us", ar: "كن معنا" }) + '</h2><p class="muted" style="margin:6px 0 0">' + L({ bn: "যাকাত আলাদা হিসাবে রাখা হয় এবং শুধু শরিয়াহসম্মত খাতে ব্যয় হয়।", en: "Zakat is kept in a separate account and spent only on Shariah-compliant heads.", ar: "تُحفظ الزكاة في حساب منفصل وتُصرف في مصارفها الشرعية فقط." }) + '</p></div><div class="ctas">' + giveBtn("sadaqah", L({ bn: "সমাজকল্যাণ", en: "Social welfare", ar: "الرعاية الاجتماعية" })) + giveBtn("zakat", "", "", "", L({ bn: "যাকাত দিন", en: "Give zakat", ar: "أخرج الزكاة" })) + "</div></div>");
  };

  /* one welfare programme */
  P.welfare = function (id) {
    var w = find(C().welfareProgs, id); if (!w) return P.notfound();
    var c = WP[id] || { gal: [], kw: [] }, fid = c.fund || w.fund || "sadaqah", f = fund(fid), own = f && f.id === id;
    var title = L(w.title), heroImg = c.gal[0] || (w.image || "").replace(/^img\//, "").replace(/\.\w+$/, "") || STREAM.welfare.hero;
    var sib = (C().welfareProgs || []).filter(function (x) { return x.id !== id; });
    var vids = videosFor(c.kw || [], own && f.video ? [f.video] : []);
    var body = '<div class="pg-main"><div class="prose pg-about"><p class="pg-lead">' + T(w.text) + "</p>" + (own && L(f.text) !== L(w.text) ? "<p>" + T(f.text) + "</p>" : "") +
      (w.stat ? '<div class="pg-stat"><b>' + h.digits(w.stat) + "</b><span>" + T(w.statLabel) + "</span></div>" : "") +
      (!own && f ? '<p class="faint pg-note">' + icon("info") + L({ bn: "এই কাজের দান “" + L(f.name) + "” খাতে জমা হয় এবং রেফারেন্সে কাজের নাম লেখা থাকে।", en: "Gifts for this work are recorded under “" + L(f.name) + "” with the programme named in the reference.", ar: "تُسجَّل التبرعات لهذا العمل في بند «" + L(f.name) + "» مع ذكر اسم البرنامج." }) + "</p>" : "") + "</div>" +
      (own ? chapters(f) : "") +
      (c.gal.length ? '<h2 class="h-section pg-h2">' + L({ bn: "ছবিতে এই কাজ", en: "This work in pictures", ar: "هذا العمل بالصور" }) + "</h2>" + gallery(c.gal, title) : "") + "</div>";
    return hero(heroImg, w.icon, [[U("nav_activities"), "#activities"], [U("act_welfare"), "#activity-welfare"], [esc(title)]], U("act_welfare"), T(w.title), "", '<div class="ctas">' + giveBtn(fid, title, "light lg", c.gal[0]) + (own && f.video ? '<button class="btn on-dark lg" data-play="' + esc(f.video) + '" data-title="' + esc(title) + '">' + icon("play") + U("watch_documentary") + "</button>" : "") + "</div>") +
      '<section class="section"><div class="wrap pg-layout">' + body + aside(fid, title, c.gal[0]) + "</div></section>" +
      videoSec(vids) +
      sec('<div class="sec-head"><h2 class="h-section">' + L({ bn: "সমাজকল্যাণের অন্যান্য কাজ", en: "Other welfare programmes", ar: "برامج اجتماعية أخرى" }) + '</h2><a class="linkarrow" href="#activity-welfare">' + L({ bn: "সব দেখুন", en: "See all", ar: "عرض الكل" }) + h.ARROW + '</a></div><div class="pc-grid">' + sib.map(welfareCard).join("") + "</div>", "alt");
  };

  /* ---------- initiatives: same layout; the four that are a whole stream forward to the stream page ---------- */
  var origInit = P.init;
  P.init = function (id) {
    var i = find(C().initiatives, id); if (!i) return origInit(id);
    var m = INIT[id] || ["dawah", []], k = m[0], S = STREAM[k] || STREAM.dawah;
    var gf = S.fund === "kulliya" ? "dawah" : S.fund;
    var name = L(i.name), own = (m[1] || []), gal = own.concat((S.gal || []).filter(function (g) { return own.indexOf(g) < 0; })).slice(0, 7);
    var heroImg = (i.image || "").replace(/^img\//, "").replace(/\.\w+$/, "") || S.hero;
    var vids = videosFor(S.kw || [], (C().videos || []).filter(function (v) { return v.entity === id || v.topic === id; }).map(function (v) { return v.id || v.yt; }).filter(Boolean));
    var sib = (C().initiatives || []).filter(function (x) { return x.id !== id && (INIT[x.id] || [])[0] === k && !/^(welfare|community|research|dawah)$/.test(x.id); });
    return hero(own[0] || heroImg, i.icon, [[U("nav_activities"), "#activities"], [U("act_" + k), "#activity-" + k], [esc(name)]], U("act_" + k), T(i.name), T(i.summary), '<div class="ctas">' + giveBtn(gf, name, "light lg") + '<a class="btn on-dark lg" href="#register">' + U("nav_register") + h.ARROW + "</a></div>") +
      '<section class="section"><div class="wrap pg-layout"><div class="pg-main"><div class="prose pg-about"><p class="pg-lead">' + T(i.body) + "</p></div>" +
      '<h2 class="h-section pg-h2">' + L({ bn: "ছবিতে", en: "In pictures", ar: "بالصور" }) + "</h2>" + gallery(gal, name) + "</div>" + aside(gf, name, own[0]) + "</div></section>" +
      videoSec(vids) +
      (sib.length ? sec('<div class="sec-head"><h2 class="h-section">' + L({ bn: "এই ধারার অন্যান্য কাজ", en: "More in this stream", ar: "المزيد في هذا المسار" }) + '</h2><a class="linkarrow" href="#activity-' + k + '">' + U("act_" + k) + h.ARROW + '</a></div><div class="pc-grid">' + sib.map(function (x) { var mm = INIT[x.id] || [k, []]; return pcard({ href: "#init-" + x.id, img: (mm[1] || [])[0] || (x.image || "").replace(/^img\//, "").replace(/\.\w+$/, ""), icon: x.icon, title: T(x.name), text: T(x.summary), fund: gf, label: L(x.name) }); }).join("") + "</div>", "alt") : "");
  };

  /* ---------- the other stream pages: a photo gallery and a donate band at the end ---------- */
  IBT.afterHooks.push(function (route) {
    var main = $("#main"); if (!main) return;
    var m = /^activity-(education|dawah|research|community)$/.exec(route);
    if (m && !$("#main .pg-streamgal")) {
      var k = m[1], S = STREAM[k];
      main.insertAdjacentHTML("beforeend", sec('<div class="sec-head"><div><span class="eyebrow">' + L({ bn: "ছবিতে", en: "In pictures", ar: "بالصور" }) + '</span><h2 class="h-section">' + U("act_" + k) + "</h2></div></div>" + gallery(S.gal, U("act_" + k)), "pg-streamgal") +
        sec('<div class="wf-cta"><div><h2 class="h-section" style="margin:0">' + L({ bn: "এই কাজে পাশে থাকুন", en: "Support this work", ar: "ادعم هذا العمل" }) + '</h2><p class="muted" style="margin:6px 0 0">' + L({ bn: "দানের ধাপগুলো এই পেজেই খুলবে।", en: "The giving steps open right here.", ar: "تفتح خطوات التبرع هنا." }) + '</p></div><div class="ctas">' + giveBtn(S.fund, "") + "</div></div>"));
    }
    // "Donate" buttons that pointed to a cause page or the donate page now open the giving steps here
    $$('#main a.btn[href^="#fund-"], #main a.btn[href="#donate"]').forEach(function (a) {
      if (!a.querySelector("svg") || a.closest(".cause,.pick,.wiz")) return;
      var fid = a.getAttribute("href") === "#donate" ? pageFund(route) : a.getAttribute("href").slice(6);
      if (!fid || !fund(fid)) return;
      a.setAttribute("data-give", fid); a.setAttribute("role", "button");
    });
  });
  function pageFund(route) {
    var m = /^(activity|init|inst|project)-(.+)$/.exec(route || ""); if (!m) return "";
    if (m[1] === "activity") return (STREAM[m[2]] || {}).fund || "";
    if (m[1] === "init") return (STREAM[(INIT[m[2]] || ["dawah"])[0]] || {}).fund || "";
    if (m[1] === "inst") return m[2] === "kulliyatul-quran" || /madrasa|school/.test(m[2]) ? "kulliya" : "dawah";
    if (m[1] === "project") return m[2] === "ibjmc" ? "mosque" : "";
    return "";
  }

  /* ---------- one address per page: duplicates forward to the main page ---------- */
  var FWD = { "init-welfare": "activity-welfare", "init-community": "activity-community", "init-research": "activity-research", "init-dawah": "activity-dawah", "initiatives": "activities",
    "fund-winter": "welfare-winter", "fund-iftar": "welfare-iftar", "fund-relief": "welfare-relief", "fund-scholarship": "welfare-scholarship" };
  function forward(e) { var hsh = (location.hash || "").slice(1); if (FWD[hsh]) { if (e && e.stopImmediatePropagation) e.stopImmediatePropagation(); location.replace("#" + FWD[hsh]); return true; } return false; }
  window.addEventListener("hashchange", forward, true);
  forward();
  Object.keys(WP).forEach(function (id) { P["welfare-" + id] = function () { return P.welfare(id); }; });

  /* links that still point at the old addresses */
  document.addEventListener("click", function (e) {
    var a = e.target.closest && e.target.closest("a[href^='#']"); if (!a) return;
    var to = FWD[a.getAttribute("href").slice(1)]; if (to) a.setAttribute("href", "#" + to);
  }, true);

  /* ---------- simpler menus ---------- */
  var NG = IBT.NAVG || [];
  NG.forEach(function (g) {
    if (g[0] === "activities") g[2] = g[2].filter(function (c) { return c[0] !== "initiatives"; });
    if (g[0] === "projects") g[2] = g[2].filter(function (c) { return c[0] !== "projects" && c[0] !== "academic-building"; });
    if (g[0] === "resources") g[2] = g[2].filter(function (c) { return ["live", "documentaries", "programs"].indexOf(c[0]) < 0; });
  });

  /* ---------- a shorter home page: sister organisations live on the About page; one verse block is enough ---------- */
  IBT.afterHooks.push(function (route) {
    if (route !== "home") return;
    $$("#main .sisters").forEach(function (x) { (x.closest("section") || x).remove(); });
    $$("#main .vq-home2").forEach(function (x) { x.remove(); });
  });

  /* ---------- future page: the master-plan film ---------- */
  function filmSec() {
    var F = C().future || {}, yt = F.filmYoutube || "";
    var media = yt ? '<button class="vcover pg-film-v" data-play="' + esc(yt) + '" data-title="' + esc(L({ bn: "ইমাম বুখারী ট্রাস্ট: মাস্টারপ্ল্যান", en: "Imam Bukhari Trust: the master plan", ar: "وقف الإمام البخاري: المخطط العام" })) + '"><img src="https://i.ytimg.com/vi/' + encodeURIComponent(yt) + '/hqdefault.jpg" alt="" loading="lazy"><span class="pl">' + icon("play") + "</span></button>"
      : '<video class="pg-film-v" controls preload="none" playsinline poster="' + esc(h.img("img/masterplan-film-poster.webp")) + '"><source src="files/ibt-masterplan-2026.mp4" type="video/mp4"></video>';
    return sec('<div class="pg-film"><div class="pg-film-t"><span class="eyebrow">' + L({ bn: "ডকুমেন্টারি · ৩ডি", en: "Documentary · 3D", ar: "فيلم وثائقي · ثلاثي الأبعاد" }) + '</span><h2 class="h-section">' + L({ bn: "ভবিষ্যতের ইমাম বুখারী ট্রাস্ট", en: "Imam Bukhari Trust, tomorrow", ar: "وقف الإمام البخاري في المستقبل" }) + '</h2><p class="muted">' + L({ bn: "মাসজিদ, একাডেমিক কমপ্লেক্স, তাইবাহ একাডেমি টাওয়ার এবং প্রস্তাবিত সব ভবন নিয়ে পুরো মাস্টারপ্ল্যান: বাংলা ধারাভাষ্য ও ইংরেজি সাবটাইটেলসহ (প্রায় ৪ মিনিট)।", en: "The whole master plan: the masjid, the academic complex, Taibah Academy Tower and every proposed building, with Bangla narration and English subtitles (about 4 minutes).", ar: "المخطط العام كاملًا: المسجد والمجمع الأكاديمي وبرج أكاديمية طيبة وسائر المباني المقترحة، بتعليق بنغالي وترجمة إنجليزية (نحو 4 دقائق)." }) + '</p><div class="ctas">' + giveBtn("mosque", L({ bn: "মাসজিদ নির্মাণ", en: "Masjid construction", ar: "بناء المسجد" })) + "</div></div>" + media + "</div>", "", "future-film");
  }
  IBT.afterHooks.push(function (route) {
    if (route !== "future" || $("#main #future-film")) return;
    var first = $("#main section:not(.page-hero):not(.ph-hero)"); if (first) first.insertAdjacentHTML("beforebegin", filmSec()); else $("#main").insertAdjacentHTML("beforeend", filmSec());
  });
})();
