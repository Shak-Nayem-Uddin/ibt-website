/* IBT "ইসলামিক জিজ্ঞাসা": search verified fatwa archives (IslamQA, Islamweb) and ask IBT's scholars */
(function () {
  "use strict";
  var IBT = window.IBT, h = IBT.H, P = IBT.P;
  var $ = h.$, $$ = h.$$, esc = h.esc, tr = h.tr, T = h.T, U = h.U, Uraw = h.Uraw, icon = h.icon, C = h.C, st = h.state, num = h.num;
  function L(o) { return tr(o); }

  var SRC = {
    "iqa-bn": { name: "IslamQA", lang: "বাংলা", url: function (i) { return "https://islamqa.info/bn/answers/" + i; }, col: "#3E7C3A" },
    "iqa-en": { name: "IslamQA", lang: "English", url: function (i) { return "https://islamqa.info/en/answers/" + i; }, col: "#3E7C3A" },
    "iw-en": { name: "Islamweb", lang: "English", url: function (i, slug) { return "https://www.islamweb.net/en/fatwa/" + i + "/" + (slug || ""); }, col: "#1F6FA8", frame: true }
  };
  var TOPICS = [
    ["salah", { bn: "সালাত", en: "Prayer", ar: "الصلاة" }, "pray", "নামাজ সালাত নামায prayer salah صلاة"],
    ["tahara", { bn: "পবিত্রতা ও ওযু", en: "Purity & wudu", ar: "الطهارة" }, "drop", "ওযু অজু গোসল পবিত্রতা তায়াম্মুম wudu ghusl purity وضوء طهارة"],
    ["sawm", { bn: "সাওম", en: "Fasting", ar: "الصيام" }, "moon", "রোজা রোযা সিয়াম সাওম ইফতার সাহরি fasting ramadan صيام"],
    ["zakat", { bn: "যাকাত ও সাদাকা", en: "Zakat & charity", ar: "الزكاة" }, "coin", "যাকাত জাকাত সাদাকা ফিতরা zakat sadaqah زكاة صدقة"],
    ["hajj", { bn: "হজ্জ ও উমরাহ", en: "Hajj & Umrah", ar: "الحج والعمرة" }, "kaaba", "হজ্জ হজ উমরাহ উমরা hajj umrah حج عمرة"],
    ["nikah", { bn: "বিবাহ ও পরিবার", en: "Marriage & family", ar: "النكاح والأسرة" }, "home", "বিবাহ বিয়ে তালাক স্বামী স্ত্রী মোহর marriage divorce نكاح طلاق"],
    ["money", { bn: "লেনদেন ও ব্যবসা", en: "Money & trade", ar: "المعاملات" }, "coin", "সুদ ব্যবসা লেনদেন ব্যাংক ঋণ বীমা interest riba business loan ربا بيع"],
    ["aqidah", { bn: "আকীদা", en: "Creed", ar: "العقيدة" }, "book", "আকীদা ঈমান তাওহীদ শিরক বিদআত aqeedah tawheed shirk عقيدة توحيد"],
    ["dua", { bn: "দুআ ও যিকর", en: "Dua & dhikr", ar: "الدعاء والذكر" }, "heart", "দুআ দোয়া যিকির জিকির dua dhikr دعاء ذكر"],
    ["women", { bn: "নারী", en: "Women", ar: "المرأة" }, "user", "নারী মহিলা হায়েয পর্দা হিজাব women hijab menses المرأة حجاب"],
    ["quran", { bn: "কুরআন ও হাদীস", en: "Quran & Hadith", ar: "القرآن والحديث" }, "quran", "কুরআন হাদীস হাদিস তাফসীর quran hadith tafsir قرآن حديث"],
    ["food", { bn: "খাদ্য ও পোশাক", en: "Food & dress", ar: "الأطعمة واللباس" }, "leaf", "হালাল হারাম খাবার পোশাক halal haram food clothing حلال حرام"]
  ];
  // spelling variants people type in Bangla, mapped to one form so search finds both
  var SYN = [["নামায", "নামাজ"], ["সালাত", "নামাজ"], ["নামাযে", "নামাজে"], ["অজু", "ওযু"], ["ওজু", "ওযু"], ["রোযা", "রোজা"], ["সিয়াম", "রোজা"], ["সাওম", "রোজা"], ["জাকাত", "যাকাত"], ["হজ", "হজ্জ"], ["উমরা", "উমরাহ"], ["বিয়ে", "বিবাহ"], ["দোয়া", "দুআ"], ["দোআ", "দুআ"], ["জিকির", "যিকর"], ["যিকির", "যিকর"], ["হাদিস", "হাদীস"], ["কোরআন", "কুরআন"], ["কোরান", "কুরআন"], ["আল্লাহর", "আল্লাহ"], ["নবীজি", "নবী"], ["রাসূল", "রাসুল"], ["ঈদ", "ইদ"], ["জুম্মা", "জুমা"], ["জুমআ", "জুমা"], ["জুমার", "জুমা"], ["মোহর", "মাহর"], ["তালাক", "তালাক"], ["গোসল", "গোসল"], ["ফরজ", "ফরয"], ["সুন্নাত", "সুন্নাহ"], ["সুন্নত", "সুন্নাহ"], ["প্রার্থনা", "দুআ"]];
  var STOP = { "কি": 1, "কী": 1, "কিভাবে": 1, "কীভাবে": 1, "এর": 1, "ও": 1, "এবং": 1, "কোন": 1, "করা": 1, "করে": 1, "করতে": 1, "যায়": 1, "যাবে": 1, "হবে": 1, "আছে": 1, "জন্য": 1, "সম্পর্কে": 1, "বিধান": 1, "হুকুম": 1, "একটি": 1, "the": 1, "is": 1, "of": 1, "a": 1, "to": 1, "in": 1, "and": 1, "what": 1, "can": 1, "for": 1, "it": 1, "ruling": 1, "on": 1, "i": 1, "do": 1, "my": 1, "في": 1, "من": 1, "ما": 1, "حكم": 1, "هل": 1, "على": 1 };
  function norm(s) {
    s = String(s || "").toLowerCase().normalize("NFC").replace(/[ً-ٰٟ]/g, "").replace(/[أإآ]/g, "ا").replace(/ى/g, "ي").replace(/ة/g, "ه")
      .replace(/[।,.!?؟،;:()"'“”‘’\-–—/\\[\]{}]+/g, " ");
    var w = s.split(/\s+/).filter(Boolean).map(function (x) { for (var i = 0; i < SYN.length; i++) if (x.indexOf(SYN[i][0]) === 0) return SYN[i][1] + x.slice(SYN[i][0].length); return x; });
    return w.join(" ");
  }
  // question words, pronouns and fillers that say nothing about the subject
  ["কেন", "কখন", "কোথায়", "কোথায়", "কত", "কতটুকু", "কোনো", "কোনটি", "কে", "কাকে", "যদি", "তাহলে", "তবে", "আমি", "আমার", "আমাদের", "আমরা", "তুমি", "আপনি", "আপনার", "সে", "তার", "তারা", "তাদের", "এটা", "এটি", "সেটা", "এই", "সেই", "ঐ", "না", "নাকি", "হয়", "হয়", "হচ্ছে", "হলে", "হবে", "কিনা", "কি না", "দিয়ে", "দিয়ে", "থেকে", "পর্যন্ত", "মধ্যে", "উপর", "নিয়ে", "নিয়ে", "সাথে", "সঙ্গে", "বা", "অথবা", "জানতে", "চাই", "বলুন", "দয়া", "দয়া", "করে", "প্রশ্ন", "উত্তর", "ইসলামে", "ইসলামের", "শরীয়তে", "how", "why", "when", "where", "which", "who", "are", "was", "be", "with", "about", "allowed", "permissible", "islam", "islamic", "should", "does", "if", "or", "an", "this", "that", "me", "we", "you", "there", "any", "from", "by", "at", "question"].forEach(function (w) { STOP[w] = 1; });
  var SUF = ["গুলোর", "গুলো", "গুলি", "দেরকে", "দের", "েরকে", "েদের", "ের", "কে", "েতে", "তে", "টির", "টি", "টা", "ে", "য়", "য়"];
  [["ক্বসর", "কসর"], ["কসরের", "কসর"], ["সেজদা", "সিজদা"], ["সিজদাহ", "সিজদা"], ["সাজদা", "সিজদা"], ["সহু", "সাহু"], ["সোনা", "স্বর্ণ"], ["সোনার", "স্বর্ণ"], ["অলংকার", "গহনা"], ["অলঙ্কার", "গহনা"], ["গয়না", "গহনা"], ["গয়না", "গহনা"], ["যাকাহ", "যাকাত"], ["jewelry", "jewellery"], ["zakah", "zakat"], ["salat", "prayer"], ["salah", "prayer"], ["fasting", "fast"], ["ওজু", "ওযু"], ["অযু", "ওযু"]].forEach(function (x) { SYN.push(x); });
  ["নিয়ম", "নিয়ম", "নিয়মাবলি", "নিয়মাবলী", "সম্পর্কিত", "ব্যাপারে", "বিষয়ে", "বিষয়ে", "নেওয়া", "দেওয়া", "নেয়া", "দেয়া", "যাবে", "পারবে", "পারব", "পারি", "rule", "rules", "regarding"].forEach(function (w) { STOP[w] = 1; });
  function stem(w) {
    if (/^[a-z]+$/.test(w)) return w.length > 4 ? w.replace(/(ing|ed|es|s)$/, "") : w;
    for (var i = 0; i < SUF.length; i++) { var x = SUF[i]; if (w.length - x.length >= 2 && w.slice(-x.length) === x) return w.slice(0, -x.length); }
    return w;
  }
  function terms(q) { return norm(q).split(" ").filter(function (w) { return w.length > 1 && !STOP[w]; }); }
  function stems(q) { var out = []; terms(q).forEach(function (w) { var st2 = stem(w); if (st2.length > 1 && !STOP[st2] && out.indexOf(st2) < 0) out.push(st2); }); return out; }
  var DF = {}, NDOC = 1;
  function idf(t) { return Math.log(1 + NDOC / (1 + (DF[t] || 0))); }

  /* ---------- index ---------- */
  var DB = null, loading = null;
  function loadDB() {
    if (DB) return Promise.resolve(DB);
    if (loading) return loading;
    loading = fetch("data/qa.json?d=" + new Date().toISOString().slice(0, 10)).then(function (r) { if (!r.ok) throw new Error("qa"); return r.json(); }).then(function (j) {
      j.items.forEach(function (it) {
        it.n = " " + norm(it[2]) + " ";
        var seen = {}; it.s = " " + it.n.trim().split(" ").map(function (w) { var x = stem(w); if (!seen[x]) { seen[x] = 1; DF[x] = (DF[x] || 0) + 1; } return x; }).join(" ") + " ";
      });
      NDOC = j.items.length;
      DB = j; return j;
    });
    loading.catch(function () { loading = null; });
    return loading;
  }
  function wantSrc() {
    var on = ls("ibt_qa_src"); if (on) try { return JSON.parse(on); } catch (e) { }
    return st.lang === "bn" ? ["iqa-bn", "iqa-en", "iw-en"] : ["iqa-en", "iw-en", "iqa-bn"];
  }
  function ls(k, v) { return h.ls(k, v); }
  // ranks by how much of the question a title answers: rare words count more, all words and the exact
  // phrase in order count most; returns [{it, cov}] best first (cov = share of the question matched)
  function rank(q, srcs, limit) {
    var t = stems(q); if (!t.length || !DB) return [];
    var allow = {}; srcs.forEach(function (x) { allow[x] = 1; });
    var W = t.map(idf), tot = W.reduce(function (a, b) { return a + b; }, 0) || 1, nq = " " + norm(q) + " ", out = [];
    var pairs = []; for (var k = 0; k + 1 < t.length; k++) pairs.push(" " + t[k] + " " + t[k + 1]);
    for (var i = 0; i < DB.items.length; i++) {
      var it = DB.items[i]; if (!allow[it[0]]) continue;
      var got = 0, hit = 0;
      for (var j = 0; j < t.length; j++) if (has(it.s, t[j])) { got += W[j]; hit++; }
      if (!hit) continue;
      var cov = got / tot, sc = got * (0.4 + cov * cov);
      if (hit === t.length) sc += 2 + t.length;
      for (var pq = 0; pq < pairs.length; pq++) if (it.s.indexOf(pairs[pq]) >= 0) sc += 1.5;
      if (nq.length > 6 && it.n.indexOf(nq.trim()) >= 0) sc += 6;
      sc -= Math.max(0, it[2].length - 60) / 220;
      sc += (srcs.length - srcs.indexOf(it[0])) * 0.12;
      out.push({ s: sc, it: it, cov: cov });
    }
    out.sort(function (a, b) { return b.s - a.s; });
    return out.slice(0, limit || 40);
  }
  // the word appears as a whole word, or with at most a two-letter ending (মাহর must not match মাহরাম)
  var ENDS = { "": 1, "র": 1, "ও": 1, "ই": 1, "য়": 1, "য়": 1, "ে": 1, "টি": 1, "টা": 1, "রা": 1, "কে": 1, "তে": 1, "ানা": 1, "s": 1, "es": 1, "ed": 1, "ing": 1, "'s": 1 };
  function has(str, w) {
    var p = str.indexOf(" " + w), L2 = w.length + 1;
    while (p >= 0) { var e = str.indexOf(" ", p + L2); if (ENDS[str.slice(p + L2, e)]) return true; p = str.indexOf(" " + w, p + 1); }
    return false;
  }
  function search(q, srcs, limit) { return rank(q, srcs, limit).map(function (x) { return x.it; }); }
  function topicOf(q) {
    var n = " " + norm(q) + " ", best = null, bs = 0;
    TOPICS.forEach(function (t) { var s2 = 0; norm(t[3]).split(" ").forEach(function (w) { if (w.length > 1 && n.indexOf(" " + w) >= 0) s2++; }); if (s2 > bs) { bs = s2; best = t; } });
    return best;
  }
  function hl(title, q) {
    var t = terms(q), s = esc(title);
    t.forEach(function (w) { if (w.length < 2) return; try { s = s.replace(new RegExp("(" + w.replace(/[.*+?^${}()|[\]\\]/g, "\\$&") + ")", "gi"), "<mark>$1</mark>"); } catch (e) { } });
    return s;
  }

  /* ---------- page ---------- */
  var S = { q: "", topic: "", n: 12 };
  P.ask = function () {
    var A = C().askPage || {}, own = (C().qa || []).filter(function (x) { return x.show !== false; });
    var srcs = wantSrc();
    return '<section class="ask-hero"><div class="wrap">' + h.crumbs([[U("nav_ask")]]) +
      '<div class="ask-top"><span class="eyebrow">' + icon("chat") + " " + U("ask_eyebrow") + '</span><h1 class="h-display">' + U("ask_title") + '</h1><p class="lead">' + U("ask_lead") + "</p>" +
      '<form class="ask-search" id="askForm" role="search"><span class="ic">' + icon("search") + '</span><input id="askQ" type="search" autocomplete="off" enterkeyhint="search" placeholder="' + esc(Uraw("ask_ph")) + '" value="' + esc(S.q) + '" aria-label="' + esc(Uraw("ask_ph")) + '"><button class="btn primary" type="submit">' + U("search") + "</button></form>" +
      '<div class="ask-meta" id="askMeta"><span class="chip"><span class="dot"></span><span id="askCount">' + U("ask_loading") + '</span></span><span class="ask-srcs">' + Object.keys(SRC).filter(function (k) { return !DB || (DB.counts || {})[k]; }).map(function (k) { return '<label class="src-t" style="--c:' + SRC[k].col + '"><input type="checkbox" data-src="' + k + '"' + (srcs.indexOf(k) >= 0 ? " checked" : "") + "><span>" + SRC[k].name + " · " + SRC[k].lang + "</span></label>"; }).join("") + "</span></div>" +
      '<div class="topics" id="askTopics">' + TOPICS.map(function (t) { return '<button type="button" data-topic="' + t[0] + '" aria-pressed="' + (S.topic === t[0]) + '"><span class="ic">' + icon(t[2]) + "</span>" + esc(L(t[1])) + "</button>"; }).join("") + "</div></div></div></section>" +
      '<section class="section tight ask-ressec" id="askResSec"><div class="wrap ask-grid"><div class="ask-main"><div id="askRes" aria-live="polite"></div></div>' +
      '<aside class="ask-side"><div class="ask-card rv" id="askIbt"><div class="ask-card-h"><span class="ic">' + icon("user") + "</span><div><h3>" + U("ask_ibt_title") + '</h3><p class="faint">' + U("ask_ibt_text") + "</p></div></div>" + askForm() + "</div>" +
      '<div class="ask-note rv">' + icon("info") + "<div><b>" + U("ask_note_t") + "</b><p>" + U("ask_note") + "</p></div></div></aside></div></section>" +
      (own.length ? '<section class="section tight"><div class="wrap"><div class="sec-head"><div><span class="eyebrow">IBT</span><h2 class="h-section">' + U("ask_own") + '</h2></div></div><div class="own-qa">' + own.map(function (x, i) {
        return '<details class="oqa rv"' + (i === 0 ? " open" : "") + "><summary><span class=\"q\">" + icon("chat") + "<b>" + T(x.q) + '</b></span><span class="tg">' + T(x.category || "") + "</span></summary><div class=\"a\">" + T(x.a) + (x.scholar ? '<p class="by">— ' + T(x.scholar) + (x.date ? " · " + h.fdate(x.date) : "") + "</p>" : "") + (x.ref ? '<p class="faint">' + U("source") + ": " + T(x.ref) + "</p>" : "") + "</div></details>";
      }).join("") + "</div></div></section>" : "");
  };
  function askForm() {
    return '<form class="form" id="askIbtForm"><div class="field"><label for="aq_q">' + U("ask_your_q") + ' *</label><textarea class="input" id="aq_q" name="question" required rows="4" maxlength="1500" placeholder="' + esc(Uraw("ask_q_ph")) + '"></textarea></div>' +
      '<div class="row2"><div class="field"><label for="aq_cat">' + U("ask_topic") + '</label><select class="input" id="aq_cat" name="topic"><option value="">—</option>' + TOPICS.map(function (t) { return "<option>" + esc(L(t[1])) + "</option>"; }).join("") + '</select></div><div class="field"><label for="aq_name">' + U("name") + '</label><input class="input" id="aq_name" name="name" autocomplete="name"></div></div>' +
      '<div class="field"><label for="aq_ct">' + U("ask_contact") + ' *</label><input class="input" id="aq_ct" name="contact" required autocomplete="email" placeholder="01XXXXXXXXX / you@mail.com"></div>' +
      '<label class="chk"><input type="checkbox" name="private" value="yes"> <span>' + U("ask_private") + "</span></label>" +
      '<button class="btn primary block" type="submit">' + icon("send") + U("ask_send") + '</button><div class="out" aria-live="polite"></div></form>';
  }
  function topicQ(id) { var t = TOPICS.filter(function (x) { return x[0] === id; })[0]; return t ? t[3] : ""; }
  function draw() {
    var box = $("#askRes"); if (!box) return;
    var hero = $("#main .ask-hero"); if (hero) hero.classList.toggle("has-q", !!S.q);
    if (!DB) { box.innerHTML = '<div class="ask-skel">' + "<i></i>".repeat(5) + "</div>"; return; }
    var srcs = $$("input[data-src]").filter(function (c) { return c.checked; }).map(function (c) { return c.dataset.src; });
    if (!srcs.length) srcs = wantSrc();
    var q = S.q || (S.topic ? topicQ(S.topic) : "");
    if (!q) { box.innerHTML = popular(srcs); return; }
    var own = S.q ? ownMatches(S.q) : [];
    if (!S.q) {
      var resT = searchAny(q, srcs);
      box.innerHTML = '<div class="ask-head"><b>' + num(resT.length) + (resT.length >= 60 ? "+" : "") + "</b> " + U("ask_found") + '</div><ol class="qa-list">' + resT.slice(0, S.n).map(function (it, i) { return row(it, i); }).join("") + "</ol>" + (resT.length > S.n ? '<div style="text-align:center;margin-top:14px"><button class="btn" id="askMore">' + U("load_more") + "</button></div>" : "");
      return;
    }
    var R = rank(S.q, srcs, 80), exact = R.filter(function (x) { return x.cov >= 0.7; }), near = R.filter(function (x) { return x.cov < 0.7 && x.cov >= 0.34; });
    var tp = topicOf(S.q), keys = String(S.q).toLowerCase().replace(/[।,.!?؟،;:()"'“”‘’\-–—/\\[\]{}]+/g, " ").split(/\s+/).filter(function (w) { return w.length > 1 && !STOP[w] && !STOP[stem(w)]; });
    var understood = '<div class="ask-understood">' + icon("search") + "<span>" + L({ bn: "যা খোঁজা হচ্ছে:", en: "Looking for:", ar: "نبحث عن:" }) + " " + keys.map(function (k) { return "<b>" + esc(k) + "</b>"; }).join(" + ") + (tp ? ' <span class="chip">' + esc(L(tp[1])) + "</span>" : "") + "</span></div>";
    var cta = '<div class="ask-cta">' + icon("chat") + "<div><b>" + L({ bn: "ঠিক এই প্রশ্নটি পাননি?", en: "Not quite your question?", ar: "لم تجد سؤالك بالضبط؟" }) + "</b><span>" + L({ bn: "আমাদের আলেমদের কাছে সরাসরি প্রশ্ন পাঠান, কুরআন ও সুন্নাহর আলোকে উত্তর দেওয়া হবে।", en: "Send it to our scholars; they answer in the light of the Qur'an and Sunnah.", ar: "أرسله إلى علمائنا ليجيبوا في ضوء الكتاب والسنة." }) + '</span></div><button class="btn primary sm" data-scrollto="askIbt">' + icon("send") + U("ask_ibt_title") + "</button></div>";
    if (!exact.length && !near.length && !own.length) { box.innerHTML = understood + '<div class="ask-empty"><div class="ic">' + icon("search") + "</div><h3>" + U("ask_none") + "</h3><p class=\"muted\">" + U("ask_none_t") + '</p><div class="ask-ext">' + extLinks(S.q) + "</div></div>" + cta; return; }
    var list = exact.concat(near), shown = list.slice(0, S.n), nExact = Math.min(exact.length, shown.length);
    box.innerHTML = understood + (own.length ? '<div class="ask-head"><b>' + L({ bn: "ইমাম বুখারী ট্রাস্টের উত্তর", en: "Answered by IBT", ar: "أجاب عنها الوقف" }) + '</b></div><div class="own-qa">' + own.map(ownRow).join("") + "</div>" : "") +
      (nExact ? '<div class="ask-head"><b>' + num(exact.length) + "</b> " + L({ bn: "টি প্রশ্নে আপনার সব শব্দ মিলেছে", en: "questions match all your words", ar: "سؤالًا يطابق كل كلماتك" }) + '</div><ol class="qa-list">' + shown.slice(0, nExact).map(function (x, i) { return row(x.it, i); }).join("") + "</ol>" : "") +
      (shown.length > nExact ? '<div class="ask-head' + (nExact ? " sub" : "") + '"><b>' + L({ bn: "কাছাকাছি প্রশ্ন", en: "Close matches", ar: "أسئلة قريبة" }) + '</b> <span class="faint">' + L({ bn: "(সব শব্দ মেলেনি)", en: "(not every word matched)", ar: "(لم تتطابق كل الكلمات)" }) + '</span></div><ol class="qa-list">' + shown.slice(nExact).map(function (x, i) { return row(x.it, i); }).join("") + "</ol>" : "") +
      (list.length > S.n ? '<div style="text-align:center;margin-top:14px"><button class="btn" id="askMore">' + U("load_more") + "</button></div>" : "") + cta +
      '<div class="ask-ext-row"><span class="faint">' + U("ask_more_on") + "</span>" + extLinks(S.q) + "</div>";
  }
  function ownMatches(q) {
    var t = stems(q); if (!t.length) return [];
    return (C().qa || []).filter(function (x) { return x.show !== false; }).map(function (x) {
      var s3 = " " + norm(L(x.q) + " " + L(x.a)).split(" ").map(stem).join(" ") + " ", n = 0; t.forEach(function (w) { if (s3.indexOf(" " + w) >= 0) n++; }); return { x: x, n: n };
    }).filter(function (o) { return o.n >= Math.max(1, Math.ceil(t.length * 0.6)); }).sort(function (a, b) { return b.n - a.n; }).slice(0, 3).map(function (o) { return o.x; });
  }
  function ownRow(x) { return '<details class="oqa"><summary><span class="q">' + icon("chat") + "<b>" + T(x.q) + '</b></span><span class="tg">' + T(x.category || "") + '</span></summary><div class="a">' + T(x.a) + (x.scholar ? '<p class="by">— ' + T(x.scholar) + "</p>" : "") + "</div></details>"; }
  function searchAny(words, srcs) {
    // topic browse: any of the topic words, best matches first
    var t = norm(words).split(" "), out = [];
    DB.items.forEach(function (it) { if (srcs.indexOf(it[0]) < 0) return; var s = 0; t.forEach(function (w) { if (w.length > 1 && it.n.indexOf(" " + w) >= 0) s++; }); if (s) out.push([s + (srcs.length - srcs.indexOf(it[0])) * 0.1 - it[2].length / 400, it]); });
    out.sort(function (a, b) { return b[0] - a[0]; });
    return out.slice(0, 60).map(function (x) { return x[1]; });
  }
  function row(it, i) {
    var s = SRC[it[0]] || SRC["iqa-bn"], u = s.url(it[1], it[3]);
    return '<li class="qa-row" style="--c:' + s.col + ';animation-delay:' + Math.min(i, 12) * 30 + 'ms"><a class="qa-open" href="' + esc(u) + '" target="_blank" rel="noopener"' + (s.frame ? ' data-read="' + esc(u) + '"' : "") + ' data-t="' + esc(it[2]) + '" data-sname="' + esc(s.name + " · " + s.lang) + '"><span class="qa-badge">' + esc(s.name) + "<small>" + esc(s.lang) + '</small></span><span class="qa-t">' + hl(it[2], S.q) + '</span><span class="qa-id ltr">#' + esc(String(it[1])) + '</span><span class="qa-go">' + U("ask_read") + (s.frame ? h.ARROW : icon("external")) + "</span></a></li>";
  }
  function popular(srcs) {
    var pick = (DB.featured || []).filter(function (it) { return srcs.indexOf(it[0]) >= 0; }).slice(0, 10);
    if (!pick.length) pick = DB.items.filter(function (it) { return srcs.indexOf(it[0]) >= 0; }).slice(0, 10);
    return '<div class="ask-head"><b>' + U("ask_recent") + '</b></div><ol class="qa-list">' + pick.map(function (it, i) { return row(it, i); }).join("") + "</ol>";
  }
  function extLinks(q) {
    var e = encodeURIComponent(q || "");
    var lang = st.lang === "ar" ? "ar" : st.lang === "en" ? "en" : "bn";
    return '<a class="btn sm" target="_blank" rel="noopener" href="https://islamqa.info/' + lang + '/search?q=' + e + '">IslamQA ' + icon("external") + '</a><a class="btn sm" target="_blank" rel="noopener" href="https://www.islamweb.net/' + (lang === "ar" ? "ar" : "en") + '/fatwa/search/?q=' + e + '">Islamweb ' + icon("external") + "</a>";
  }

  /* ---------- reader sheet ---------- */
  function openReader(u, t, src) {
    closeReader();
    document.body.insertAdjacentHTML("beforeend", '<div class="reader" id="reader" role="dialog" aria-modal="true" aria-label="' + esc(t) + '"><div class="reader-bg" data-rclose></div><div class="reader-sheet"><header><div><small>' + esc(src) + "</small><b>" + esc(t) + '</b></div><a class="btn sm" target="_blank" rel="noopener" href="' + esc(u) + '">' + U("ask_newtab") + " " + icon("external") + '</a><button class="icon-btn" data-rclose aria-label="close">' + icon("x") + '</button></header><div class="reader-body"><iframe src="' + esc(u) + '" title="' + esc(t) + '" referrerpolicy="no-referrer-when-downgrade"></iframe><div class="reader-fb">' + icon("external") + "<p>" + U("ask_iframe_fb") + '</p><a class="btn primary" target="_blank" rel="noopener" href="' + esc(u) + '">' + U("ask_newtab") + "</a></div></div></div></div>");
    document.documentElement.classList.add("noscroll");
    var fr = $("#reader iframe"), fb = $("#reader .reader-fb");
    fr.addEventListener("load", function () { fb.classList.add("gone"); });
  }
  function closeReader() { var r = $("#reader"); if (r) r.remove(); document.documentElement.classList.remove("noscroll"); }

  /* ---------- events ---------- */
  var tmr = 0;
  function go(q) { S.q = q; S.topic = ""; S.n = 12; $$("#askTopics [data-topic]").forEach(function (b) { b.setAttribute("aria-pressed", "false"); }); loadDB().then(draw, failed); draw(); }
  function failed() { var b = $("#askRes"); if (b) b.innerHTML = '<div class="ask-empty"><h3>' + U("ask_offline") + '</h3><div class="ask-ext">' + extLinks(S.q) + "</div></div>"; var c = $("#askCount"); if (c) c.textContent = "IslamQA · Islamweb"; }
  document.addEventListener("input", function (e) { if (e.target.id !== "askQ") return; clearTimeout(tmr); var v = e.target.value; tmr = setTimeout(function () { go(v.trim()); }, 220); });
  document.addEventListener("submit", function (e) {
    if (e.target.id === "askForm") { e.preventDefault(); go($("#askQ").value.trim()); var r = $("#askRes"); if (r && matchMedia("(max-width:900px)").matches) r.scrollIntoView({ behavior: "smooth", block: "start" }); return; }
    if (e.target.id === "askIbtForm") {
      e.preventDefault(); var f = e.target, out = $(".out", f), data = {}, btn = $("button[type=submit]", f);
      new FormData(f).forEach(function (v, k) { data[k] = String(v).slice(0, 1500); });
      btn.disabled = true;
      IBT.submit("question", data.topic || "", data).then(function () { out.innerHTML = '<div class="notice ok">' + U("ask_sent") + "</div>"; f.reset(); }, function () {
        var c = (C().settings || {}).contact || {}, body = encodeURIComponent((data.question || "") + "\n\n" + (data.topic ? "Topic: " + data.topic + "\n" : "") + (data.name ? "Name: " + data.name + "\n" : "") + "Contact: " + (data.contact || ""));
        out.innerHTML = '<div class="notice">' + U("ask_mail_fb") + '<div class="ask-ext" style="margin-top:8px"><a class="btn sm primary" href="mailto:' + esc(c.email || "bukharimasjid.bd@gmail.com") + "?subject=" + encodeURIComponent("Islamic question (website)") + "&body=" + body + '">' + icon("mail") + U("email_us") + '</a><a class="btn sm" href="tel:' + esc(((c.phones || [])[0] || "").replace(/[^\d+]/g, "")) + '">' + icon("phone") + U("call") + "</a></div></div>";
      }).then(function () { btn.disabled = false; });
    }
  });
  document.addEventListener("change", function (e) { var c = e.target.closest("input[data-src]"); if (!c || !$("#askRes")) return; ls("ibt_qa_src", JSON.stringify($$("input[data-src]").filter(function (x) { return x.checked; }).map(function (x) { return x.dataset.src; }))); S.n = 12; draw(); });
  document.addEventListener("click", function (e) {
    var t = e.target, b;
    if ((b = t.closest("[data-topic]"))) { var on = b.getAttribute("aria-pressed") !== "true"; $$("#askTopics [data-topic]").forEach(function (x) { x.setAttribute("aria-pressed", String(x === b && on)); }); S.topic = on ? b.dataset.topic : ""; S.q = ""; var i = $("#askQ"); if (i) i.value = ""; S.n = 12; draw(); return; }
    if ((b = t.closest("[data-read]"))) { e.preventDefault(); openReader(b.dataset.read, b.dataset.t, b.dataset.sname); return; }
    if (t.closest("[data-rclose]")) { closeReader(); return; }
    if (t.closest("#askMore")) { S.n += 12; draw(); return; }
  });
  document.addEventListener("keydown", function (e) { if (e.key === "Escape" && $("#reader")) closeReader(); });
  IBT.beforeHooks.push(closeReader);
  IBT.afterHooks.push(function (route) {
    if (route !== "ask") return;
    if (S.q) loadDB().then(draw, failed);
    draw();
    loadDB().then(function (j) {
      var c = $("#askCount"); if (c) c.textContent = num(j.items.length) + " " + Uraw("ask_count");
      $$("input[data-src]").forEach(function (x) { if (!(j.counts || {})[x.dataset.src]) x.closest("label").remove(); else x.closest("label").title = num(j.counts[x.dataset.src]); });
      draw();
    }, failed);
  });
  /* ---------- home promo band ---------- */
  var DEMO = [{ bn: "সফরে কসর নামাজ", en: "Prayer while travelling", ar: "قصر الصلاة" }, { bn: "যাকাতের নিসাব", en: "Nisab of zakat", ar: "نصاب الزكاة" }, { bn: "রোজা অবস্থায় ইনজেকশন", en: "Injection while fasting", ar: "الإبرة للصائم" }, { bn: "মোহরের পরিমাণ", en: "Amount of mahr", ar: "مقدار المهر" }, { bn: "ব্যাংকের সুদ", en: "Bank interest", ar: "فوائد البنوك" }, { bn: "তাহাজ্জুদের সময়", en: "Time of tahajjud", ar: "وقت التهجد" }];
  function promo() {
    return '<section class="section tight"><div class="wrap"><div class="ask-promo rv"><div class="ap-copy"><span class="eyebrow">' + icon("chat") + " " + U("ask_eyebrow") + '</span><h2 class="h-section">' + U("ask_promo_t") + '</h2><p class="muted">' + U("ask_promo") + '</p><form class="ask-search sm" id="askPromo" role="search"><span class="ic">' + icon("search") + '</span><input id="askPromoQ" type="search" placeholder="' + esc(Uraw("ask_ph")) + '" aria-label="' + esc(Uraw("ask_ph")) + '"><button class="btn primary" type="submit">' + U("search") + '</button></form><div class="ap-src"><span>IslamQA</span><span>Islamweb</span><span>IBT</span></div></div>' +
      '<div class="ap-float" aria-hidden="true">' + DEMO.map(function (d, i) { return '<button type="button" tabindex="-1" class="ap-q" style="--i:' + i + '" data-askq="' + esc(L(d)) + '">' + icon("chat") + esc(L(d)) + "</button>"; }).join("") + "</div></div></div></section>";
  }
  document.addEventListener("submit", function (e) { if (e.target.id !== "askPromo") return; e.preventDefault(); S.q = $("#askPromoQ").value.trim(); S.topic = ""; location.hash = "#ask"; });
  document.addEventListener("click", function (e) { var b = e.target.closest("[data-askq]"); if (!b) return; S.q = b.dataset.askq; S.topic = ""; location.hash = "#ask"; });
  IBT.afterHooks.push(function (route) {
    if (route !== "home") return;
    var secs = $$("#main > section"); var at = $("#newsSec") || secs[secs.length - 1]; if (!at) return;
    at.insertAdjacentHTML("afterend", promo()); var el = $(".ask-promo"); if (el) setTimeout(function () { el.classList.add("in"); }, 50);
  });
  IBT.qa = { load: loadDB, search: function (q, n) { return search(q, wantSrc(), n || 3); }, rank: function (q, n) { return rank(q, wantSrc(), n || 3); }, url: function (it) { return (SRC[it[0]] || SRC["iqa-bn"]).url(it[1], it[3]); }, src: SRC };
})();
