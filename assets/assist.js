/* IBT website assistant, v2: answers from everything on the site. Every text on the site (projects, building
   facts, programmes, funds, institutions, history, governance, events, news, FAQs) becomes a searchable passage;
   a question is matched with word stems, rare words weighing more, and the best sentences are quoted with a link
   to the page. Fixed answers (payment numbers, contact, prayer times …) still come from extras.js. */
(function () {
  "use strict";
  var IBT = window.IBT, h = IBT.H, $ = h.$, esc = h.esc, tr = h.tr, T = h.T, U = h.U, C = h.C;
  function L(o) { return tr(o); }
  function lang() { return (h.state && h.state.lang) || "bn"; }

  /* ---------- text tools ---------- */
  var SYN = [["মসজিদ", "মাসজিদ"], ["মসজিদের", "মাসজিদের"], ["নামায", "নামাজ"], ["সালাত", "নামাজ"], ["কোরআন", "কুরআন"], ["কুরান", "কুরআন"], ["বিল্ডিং", "ভবন"], ["বিল্ডিংয়ের", "ভবন"], ["তলার", "তলা"], ["ফ্লোর", "তলা"], ["খরচ", "ব্যয়"], ["বাজেট", "ব্যয়"], ["টাকা", "ব্যয়"], ["ডোনেশন", "দান"], ["donation", "donate"], ["mosque", "masjid"], ["storey", "floor"], ["storeys", "floor"], ["floors", "floor"], ["cost", "budget"], ["কুল্লিয়াতুল", "কুল্লিয়া"], ["কুল্লিয়াহ", "কুল্লিয়া"], ["মাদ্রাসা", "মাদরাসা"], ["জমির", "জমি"], ["ছাত্র", "শিক্ষার্থী"], ["ছাত্রী", "শিক্ষার্থী"], ["স্টুডেন্ট", "শিক্ষার্থী"], ["ক্লাসরুম", "শ্রেণিকক্ষ"], ["ক্লাস", "শ্রেণিকক্ষ"], ["লাইব্রেরি", "লাইব্রেরি"], ["পাঠাগার", "লাইব্রেরি"], ["চেয়ারম্যান", "চেয়ারম্যান"], ["গেটটুগেদার", "গেট-টুগেদার"], ["গেট", "গেট-টুগেদার"]];
  var STOP = {}; ("কি কী কিভাবে কীভাবে কেন কখন কোন কোনো কে এর ও এবং করা করে করতে যায় যাবে হবে আছে আছেন জন্য সম্পর্কে একটি এটা এটি এই সেই আমি আমার আমাদের আপনি আপনার আপনাদের তার তাদের সে না হয় হয় হচ্ছে বলুন বলবেন জানতে চাই চাচ্ছি দয়া করে একটু বিস্তারিত ব্যাপারে বিষয়ে বিষয়ে নিয়ে নিয়ে সাথে থেকে পর্যন্ত মধ্যে কোথায় কোথায় কত কতটি কতজন " +
    "the is are was of a an to in and what can for it on i do my your you how many much which who where when why does tell me about please there this that with be will").split(" ").forEach(function (w) { STOP[w] = 1; });
  ["করব", "করবো", "করবে", "করবেন", "দিব", "দেব", "দিবো", "দেবো", "দিতে", "পারি", "পারব", "পারবো", "পারবেন", "চাই", "হবে", "হয়েছে", "হয়েছে", "দেওয়া", "দেয়া", "দেওয়া"].forEach(function (w) { STOP[w] = 1; });
  var SUF = ["গুলোর", "গুলো", "দের", "ের", "কে", "েতে", "তে", "টির", "টি", "টা", "ে", "য়", "য়"];
  function norm(s) {
    s = String(s || "").toLowerCase().normalize("NFC").replace(/[।,.!?؟،;:()"'“”‘’\-–—/\\[\]{}|+*•·…]+/g, " ");
    return s.split(/\s+/).filter(Boolean).map(function (x) { for (var i = 0; i < SYN.length; i++) if (x.indexOf(SYN[i][0]) === 0) return SYN[i][1] + x.slice(SYN[i][0].length); return x; }).join(" ");
  }
  function stem(w) {
    if (/^[a-z0-9]+$/.test(w)) return w.length > 4 ? w.replace(/(ing|ed|es|s)$/, "") : w;
    for (var i = 0; i < SUF.length; i++) { var x = SUF[i]; if (w.length - x.length >= 2 && w.slice(-x.length) === x) return w.slice(0, -x.length); }
    return w;
  }
  function toks(s) { var out = []; norm(s).split(" ").forEach(function (w) { if (w.length < 2 || STOP[w]) return; var st = stem(w); if (!STOP[st]) out.push(st); }); return out; }
  function both(o) { return o && typeof o === "object" ? [o.bn, o.en, o.ar].filter(Boolean).join(" ") : String(o || ""); }
  function txt(o, depth) { // every bn/en/ar string under an object, as readable lines in the current language
    depth = depth || 0; if (o == null || depth > 5) return [];
    if (typeof o === "string") return /^(img\/|https?:|#|yt:)/.test(o) || /^[\w-]+$/.test(o) ? [] : [o];
    if (Array.isArray(o)) { if (o.length === 2 && o[0] && o[0].bn !== undefined && o[1] && o[1].bn !== undefined) return [L(o[0]) + ": " + L(o[1])]; return [].concat.apply([], o.map(function (x) { return txt(x, depth + 1); })); }
    if (typeof o === "object") { if (o.bn !== undefined || o.en !== undefined) { var v = L(o); return v ? [v] : []; } return [].concat.apply([], Object.keys(o).filter(function (k) { return !/^(id|image|img|photo|cover|icon|link|url|video|status|kind|key|source|logo|date|time|asOf)$/.test(k); }).map(function (k) { return txt(o[k], depth + 1); })); }
    return [];
  }
  function alltxt(o, depth) { // all three languages, for matching
    depth = depth || 0; if (o == null || depth > 5) return "";
    if (typeof o === "string") return o;
    if (Array.isArray(o)) return o.map(function (x) { return alltxt(x, depth + 1); }).join(" ");
    if (typeof o === "object") { if (o.bn !== undefined || o.en !== undefined) return both(o); return Object.keys(o).map(function (k) { return alltxt(o[k], depth + 1); }).join(" "); }
    return "";
  }

  /* ---------- the knowledge index ---------- */
  var IDX = null, IDXC = null, IDXL = "";
  function doc(title, body, link, label, extra, boost) { return { title: title, lines: body, link: link, label: label || "", m: alltxt(extra || ""), b: boost || 1 }; }
  function build() {
    var c = C(), D = [], det = L({ bn: "বিস্তারিত", en: "Details", ar: "التفاصيل" });
    var I = c.ibjmcInfo || {}, mq = L({ bn: "ইমাম বুখারী জামে মাসজিদ কমপ্লেক্স", en: "Imam Bukhari Jame Masjid Complex", ar: "مجمع جامع الإمام البخاري" }), ac = L({ bn: "আইবিটি একাডেমিক কমপ্লেক্স", en: "IBT Academic Complex", ar: "المجمع الأكاديمي" });
    if (I.facts) {
      D.push(doc(mq, txt(I.facts.mosque), "#project-ibjmc", det, [I.facts.mosque, "মাসজিদ masjid তলা floor আয়তন জায়গা"], "facts"));
      D.push(doc(ac, txt(I.facts.academic), "#project-ibjmc", det, [I.facts.academic, "একাডেমিক academic কুল্লিয়া তলা floor শ্রেণিকক্ষ"], "facts"));
    }
    ["dream", "location", "why", "timeline", "funding", "sponsor", "southAsia"].forEach(function (k) { if (I[k]) D.push(doc(mq + " · " + ({ dream: L({ bn: "স্বপ্ন", en: "the vision", ar: "الرؤية" }), location: L({ bn: "অবস্থান", en: "location", ar: "الموقع" }), why: L({ bn: "কেন এই প্রকল্প", en: "why this project", ar: "لماذا" }), timeline: L({ bn: "সময়রেখা", en: "timeline", ar: "الجدول" }), funding: L({ bn: "অর্থায়ন", en: "funding", ar: "التمويل" }), sponsor: L({ bn: "স্পনসর", en: "sponsorship", ar: "الرعاية" }), southAsia: L({ bn: "দক্ষিণ এশিয়ায় গুরুত্ব", en: "significance", ar: "الأهمية" }) })[k], txt(I[k]), "#project-ibjmc", det, [I[k], k === "location" ? "অবস্থান ঠিকানা location where" : k === "funding" ? "ব্যয় budget খরচ অর্থায়ন funding" : ""])); });
    if (I.interiors) D.push(doc(L({ bn: "ভবনের ভেতরে কী থাকবে", en: "What the buildings will contain", ar: "ما تحتويه المباني" }), txt(I.interiors), "#project-ibjmc", det, [I.interiors, "ভেতরে inside কক্ষ room"]));
    var F = c.floors || {};
    if (F.headline) D.push(doc(L({ bn: "নির্মাণ অগ্রগতি", en: "Construction progress", ar: "تقدم البناء" }), [L({ bn: "মাসজিদ: ", en: "Masjid: ", ar: "المسجد: " }) + L(F.headline.mosque || {}), L({ bn: "একাডেমিক ভবন: ", en: "Academic building: ", ar: "المبنى الأكاديمي: " }) + L(F.headline.academic || {})].concat(txt(F.specs)), "#project-ibjmc", L({ bn: "নির্মাণের হালনাগাদ", en: "Construction update", ar: "آخر أخبار البناء" }), [F.headline, F.specs, "নির্মাণ অগ্রগতি ঢালাই ছাদ progress construction slab"]));
    (c.milestones || []).forEach(function (m) { D.push(doc(L({ bn: "মাইলফলক", en: "Milestone", ar: "معلم" }) + (m.date ? " · " + h.fdate(m.date) : ""), [L(m.text)], "#project-ibjmc", det, [m.text])); });
    ((c.future || {}).buildings || []).forEach(function (b) { D.push(doc(L(b.name), [L(b.statusText)].concat((b.items || []).map(function (x) { return L(x.name); })), "#future", L({ bn: "ভবিষ্যৎ প্রকল্প", en: "Future projects", ar: "المشاريع المستقبلية" }), [b, "ভবিষ্যৎ future master plan মাস্টারপ্ল্যান"])); });
    ((c.masterplan || {}).groups || []).forEach(function (g) { g.parts.forEach(function (p) { if (p.name && p.ghostFloors) D.push(doc(L(p.name), [L({ bn: "মাস্টারপ্ল্যানে প্রস্তাবিত ভবন (১০ তলা)।", en: "A proposed building in the master plan (10 storeys).", ar: "مبنى مقترح في المخطط العام (10 طوابق)." })], "#future", L({ bn: "মাস্টারপ্ল্যান", en: "Master plan", ar: "المخطط العام" }), [p.name])); }); });
    var pil = (c.home || {}).pillars || [];
    D.push(doc(L({ bn: "ইমাম বুখারী ট্রাস্টের কাজ ও কার্যক্রম", en: "What Imam Bukhari Trust does: our work", ar: "أعمال وقف الإمام البخاري" }), pil.map(function (x) { return L(x.title) + ": " + L(x.text); }).concat([L({ bn: "সমাজকল্যাণ: শীতবস্ত্র, ইফতার, বন্যা ত্রাণ, কুরবানি, চিকিৎসা সহায়তা ও শিক্ষাবৃত্তি।", en: "Social welfare: winter clothing, iftar, flood relief, qurbani, medical help and scholarships.", ar: "الرعاية الاجتماعية: كسوة الشتاء والإفطار وإغاثة الفيضانات والأضاحي والدعم الطبي والمنح." }), L({ bn: "উন্নয়ন প্রকল্প: ইমাম বুখারী জামে মাসজিদ কমপ্লেক্স ও আইবিটি একাডেমিক কমপ্লেক্স নির্মাণ।", en: "Development: building the Imam Bukhari Jame Masjid Complex and the IBT Academic Complex.", ar: "التطوير: بناء مجمع جامع الإمام البخاري والمجمع الأكاديمي." })]), "#activities", L({ bn: "আমাদের কার্যক্রম", en: "Our work", ar: "أعمالنا" }), [pil, "কাজ কার্যক্রম কর্মসূচি activities work programmes ট্রাস্ট"], 1.5));
    (c.welfareProgs || []).forEach(function (w) { var dd = doc(L(w.title), [L(w.text)].concat(w.stat ? [h.digits(w.stat) + " " + L(w.statLabel)] : []), "#welfare-" + w.id, det, [w, "সমাজকল্যাণ welfare"]); dd.give = [((IBT.programs || {}).welfare || {})[w.id] ? IBT.programs.welfare[w.id].fund : (w.fund || "sadaqah"), L(w.title)]; D.push(dd); });
    (c.initiatives || []).forEach(function (i) { D.push(doc(L(i.name), [L(i.summary), L(i.body)], "#init-" + i.id, det, [i])); });
    (c.institutions || []).forEach(function (i) { D.push(doc(L(i.name), txt([i.summary, i.text, i.features, i.facts]), i.link || "#inst-" + i.id, det, [i])); });
    if (c.kqInfo) D.push(doc(L({ bn: "কুল্লিয়াতুল কুরআন", en: "Kulliyatul Quran", ar: "كلية القرآن" }), txt(c.kqInfo), "#inst-kulliyatul-quran", det, [c.kqInfo, "কুল্লিয়া kulliya"]));
    if (c.darulHadith) D.push(doc(L(c.darulHadith.name || { bn: "দারুল হাদীস", en: "Darul Hadith" }), txt(c.darulHadith), "#inst-kulliyatul-quran", det, [c.darulHadith]));
    (c.funds || []).forEach(function (f) { var fd = (doc(L(f.name), [L(f.tagline), L(f.text)].concat((f.shares || []).map(function (s) { return L(s.name) + ": " + h.money(s.amount); })), (IBT.programs && IBT.programs.welfare[f.id] ? "#welfare-" : "#fund-") + f.id, U("give_to_fund"), [f, "দান donate খাত fund"])); fd.give = [f.id, ""]; D.push(fd); });
    (c.history || []).forEach(function (x) { D.push(doc(L(x.title) + (x.date ? " · " + h.fdate(x.date) : ""), [L(x.text)], "#history", L({ bn: "ইতিহাস", en: "History", ar: "التاريخ" }), [x, "ইতিহাস history শুরু"])); });
    var A = c.about || {}; if (A.mission) D.push(doc(L({ bn: "মিশন ও লক্ষ্য", en: "Mission and aims", ar: "الرسالة والأهداف" }), txt([A.mission, A.objectives, A.approach]), "#about", det, [A, "মিশন ভিশন লক্ষ্য উদ্দেশ্য mission vision aim"]));
    (A.values || []).forEach(function (v) { D.push(doc(L(v.title), [L(v.text)], "#about", det, [v])); });
    var G = c.governance || {}; D.push(doc(L({ bn: "পরিচালনা ও সুশাসন", en: "Governance", ar: "الحوكمة" }), txt([G.intro, G.committee, G.registration, G.policies]), "#governance", det, [G, "পরিচালনা কমিটি ট্রাস্টি governance board committee"]));
    var ch = c.chairman || {}; if (ch.name) D.push(doc(L(ch.name), txt([ch.role, ch.designation, ch.bio]), "#chairman", L({ bn: "চেয়ারম্যান", en: "Chairman", ar: "الرئيس" }), [ch, "চেয়ারম্যান chairman"]));
    (c.registrations || []).forEach(function (r) { if (r.status === "hidden") return; D.push(doc(L(r.title), [L(r.text)].concat((r.facts || []).map(L)), "#reg-" + r.id, L({ bn: "বিস্তারিত ও আবেদন", en: "Details and apply", ar: "التفاصيل والتقديم" }), [r, "ভর্তি রেজিস্ট্রেশন register admission"])); });
    (c.events || []).forEach(function (e) { D.push(doc(L(e.title), [(e.date ? h.fdate(e.date) : L(e.recurring)) + (e.time ? " · " + e.time : ""), L(e.venue)], "#register", L({ bn: "ইভেন্ট", en: "Events", ar: "الفعاليات" }), [e])); });
    (c.news || []).forEach(function (n) { D.push(doc(L(n.title), [L(n.summary || n.text)], "#news-" + n.id, det, [n])); });
    (c.faqs || []).forEach(function (f) { D.push(doc(L(f.q), [L(f.a)], "#about", det, [f])); });
    (c.qa || []).forEach(function (f) { if (f.show !== false) D.push(doc(L(f.q), [L(f.a)], "#ask", U("nav_ask"), [f])); });
    (c.sisters || []).forEach(function (s) { D.push(doc(L(s.name), [L(s.text)], "#sister-concerns", det, [s])); });
    var ct = (c.settings || {}).contact || {}; D.push(doc(L({ bn: "যোগাযোগ ও ঠিকানা", en: "Contact and address", ar: "التواصل والعنوان" }), txt([ct.office, ct.site, ct.hours]).concat((ct.phones || []).concat(ct.email ? [ct.email] : [])), "#contact", U("nav_contact"), [ct, "ঠিকানা অফিস ফোন address office phone"]));
    // index
    var df = {}; D.forEach(function (d) {
      d.body = d.lines.filter(Boolean).join(" ");
      var t = toks(d.title + " " + d.body + " " + d.m), seen = {}; d.tf = {}; t.forEach(function (w) { d.tf[w] = (d.tf[w] || 0) + 1; if (!seen[w]) { seen[w] = 1; df[w] = (df[w] || 0) + 1; } });
      d.len = t.length; d.tt = {}; toks(d.title).forEach(function (w) { d.tt[w] = 1; });
    });
    var avg = D.reduce(function (s, d) { return s + d.len; }, 0) / (D.length || 1);
    return { docs: D, df: df, n: D.length, avg: avg };
  }
  function index() { if (!IDX || IDXC !== C() || IDXL !== lang()) { IDXC = C(); IDXL = lang(); IDX = build(); } return IDX; }
  function lookup(q, n) {
    var X = index(), qt = toks(q); if (!qt.length) return [];
    var qty = /(কত|কতজন|কয়টি|কয়টি|কতটুকু|how (many|much|big)|size|area)/i.test(q);
    var uq = qt.filter(function (w, i) { return qt.indexOf(w) === i; });
    var W = uq.map(function (w) { var d = X.df[w] || 0; return d ? Math.log(1 + (X.n - d + 0.5) / (d + 0.5)) : 0; }), tot = W.reduce(function (a, b) { return a + b; }, 0) || 1;
    return X.docs.map(function (d) {
      var s = 0, got = 0;
      uq.forEach(function (w, i) {
        var f = d.tf[w] || 0;
        if (!f) { for (var k in d.tf) if (k.length > w.length && k.indexOf(w) === 0 && k.length - w.length <= 2) { f = d.tf[k]; break; } }
        if (!f) return; got += W[i];
        s += W[i] * (f * 2.2) / (f + 1.2 * (0.25 + 0.75 * d.len / X.avg)) + (d.tt[w] ? W[i] * 0.8 : 0);
      });
      var bst = d.b === "facts" ? (qty ? 1.5 : 1.1) : d.b;
      return { d: d, s: s * (0.5 + got / tot) * bst, cov: got / tot };
    }).filter(function (r) { return r.s > 0; }).sort(function (a, b) { return b.s - a.s; }).slice(0, n || 4);
  }
  function bestLines(d, q, k) {
    var qt = toks(q), wantNum = /(কত|how (many|much)|কতজন|কয়টি|কয়টি|size|area|আয়তন)/i.test(q);
    var sents = []; d.lines.forEach(function (l) { String(l).replace(/([।.!?])\s+/g, "$1\n").split("\n").forEach(function (x) { if (x.trim().length > 3) sents.push(x.trim()); }); });
    var sc = sents.map(function (x, i) { var t = toks(x), s = 0; qt.forEach(function (w) { if (t.some(function (y) { return y === w || (y.indexOf(w) === 0 && y.length - w.length <= 2); })) s += 1; }); if (wantNum && /[0-9০-৯]/.test(x)) s += 0.8; return { x: x, s: s, i: i }; });
    var top = sc.filter(function (o) { return o.s > 0; }).sort(function (a, b) { return b.s - a.s; }).slice(0, k || 3).sort(function (a, b) { return a.i - b.i; });
    if (!top.length) top = sc.slice(0, 2);
    return top.map(function (o) { return o.x; });
  }
  function answerFrom(q) {
    var R = lookup(q, 4); if (!R.length) return null;
    var r0 = R[0]; if (r0.cov < 0.34) return null;
    var lines = bestLines(r0.d, q, 3), more = R.slice(1).filter(function (r) { return r.cov >= 0.34 && r.d.link !== r0.d.link; }).slice(0, 2);
    var html = "<b>" + esc(r0.d.title) + "</b>" + (lines.length > 1 ? '<ul class="bot-list">' + lines.map(function (l) { return "<li>" + esc(l) + "</li>"; }).join("") + "</ul>" : "<br>" + esc(lines[0] || "") + "<br>") +
      (r0.d.give ? '<button type="button" class="btn sm primary bot-give" data-give="' + esc(r0.d.give[0]) + '"' + (r0.d.give[1] ? ' data-label="' + esc(r0.d.give[1]) + '"' : "") + ">" + h.icon("heart") + U("donate") + "</button> " : "") +
      '<a class="bot-link" href="' + esc(r0.d.link) + '">' + esc(r0.d.label || L({ bn: "বিস্তারিত", en: "Details", ar: "التفاصيل" })) + " →</a>" +
      (more.length ? '<div class="bot-more"><small>' + L({ bn: "আরও দেখুন:", en: "See also:", ar: "انظر أيضًا:" }) + "</small> " + more.map(function (r) { return '<a class="bot-link" href="' + esc(r.d.link) + '">' + esc(r.d.title) + "</a>"; }).join(" · ") + "</div>" : "");
    return { html: html, cov: r0.cov, score: r0.s, title: r0.d.title, link: r0.d.link };
  }
  IBT.assist = { answer: answerFrom, lookup: lookup, index: index };
})();
