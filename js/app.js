// Dhaka History BD — app logic (offline, localStorage only).
(function () {
  'use strict';
  var DATA = DHAKA_DATA;
  var LS = { lang: 'dhaka-history-bd:lang', visited: 'dhaka-history-bd:visited', best: 'dhaka-history-bd:quiz-best' };
  var BN_DIGITS = { '0': '০', '1': '১', '2': '২', '3': '৩', '4': '৪', '5': '৫', '6': '৬', '7': '৭', '8': '৮', '9': '৯' };

  var I18N = {
    en: {
      tagline: '400+ years of the capital — timeline, landmarks & quiz',
      nav: { timeline: 'Timeline', eras: 'Eras', landmarks: 'Landmarks', quiz: 'Quiz', today: 'On this day', data: 'Data' },
      searchEvents: 'Search events…', searchLandmarks: 'Search landmarks…',
      allEras: 'All eras', noEvents: 'No events match your search.', noLandmarks: 'No landmarks match your search.',
      eventsShown: function (n, total) { return n + ' of ' + total + ' events'; },
      landmarksShown: function (n, total) { return n + ' of ' + total + ' landmarks'; },
      visited: function (n, total) { return 'Visited: ' + n + ' of ' + total; },
      markVisited: 'Mark visited', visitedMark: 'Visited ✓', unmark: 'Remove visited mark',
      quizIntro: '10 questions about Dhaka\u2019s history. Your best score is saved on this device.',
      bestScore: function (b) { return b === null ? 'No quiz taken yet.' : 'Best score: ' + b + ' of 10'; },
      startQuiz: 'Start quiz', question: function (i, n) { return 'Question ' + i + ' of ' + n; },
      correct: 'Correct!', wrong: 'Not quite.', next: 'Next question', seeResult: 'See result',
      yourScore: function (s, n) { return 'Your score: ' + s + ' of ' + n; },
      newBest: 'New best score!', tryAgain: 'Try again',
      todayTitle: function (d) { return 'Today is ' + d; },
      todayNone: 'No dated event falls on this day. Here is the next anniversary coming up:',
      todayUpcoming: function (d) { return 'Next anniversary: ' + d; },
      inDays: function (n) { return n === 1 ? 'tomorrow' : 'in ' + n + ' days'; },
      dataTitle: 'Your data',
      dataIntro: 'Visited landmarks, quiz best score and language live only in this browser (localStorage). Export a backup, or import one from another device.',
      exportBtn: 'Export JSON', importBtn: 'Import JSON',
      eraseTitle: 'Erase all data',
      eraseText: 'Removes visited landmarks, quiz scores and language choice from this browser.',
      eraseBtn: 'Erase everything',
      erasePrompt: 'Type DELETE to erase all Dhaka History data.',
      eraseWrong: 'Erase cancelled — the word did not match.',
      eraseDone: 'All data erased.',
      exportDone: 'Backup downloaded.',
      importOk: function (n) { return 'Imported. ' + n + ' visited landmark(s) restored.'; },
      importBad: 'Import failed: file is not a valid Dhaka History backup.',
      viewEvents: 'View events',
      eventsInEra: function (n) { return n + ' events'; },
      sources: 'Sources: Wikipedia “History of Dhaka” & “Timeline of Dhaka”, Banglapedia (Shaheed Minar), Daily Star, BRAC Otithi. Dates were web-verified on 2026-11-29; where scholars differ (e.g. 1608 vs 1610 for the capital), the app says so.',
      disclaimer: 'Offline study guide — not an official history publication. Landmark opening hours and entry fees change; check locally before visiting. No personal data leaves your device.',
      erasIntro: 'Five eras shaped Dhaka. Open one to see its events.'
    },
    bn: {
      tagline: 'রাজধানীর ৪০০+ বছরের ইতিহাস — সময়রেখা, স্থাপনা ও কুইজ',
      nav: { timeline: 'সময়রেখা', eras: 'যুগ', landmarks: 'স্থাপনা', quiz: 'কুইজ', today: 'আজকের দিনে', data: 'ডেটা' },
      searchEvents: 'ঘটনা খুঁজুন…', searchLandmarks: 'স্থাপনা খুঁজুন…',
      allEras: 'সব যুগ', noEvents: 'আপনার খোঁজের সঙ্গে কোনো ঘটনা মেলেনি।', noLandmarks: 'আপনার খোঁজের সঙ্গে কোনো স্থাপনা মেলেনি।',
      eventsShown: function (n, total) { return 'মোট ' + total + 'টির মধ্যে ' + n + 'টি ঘটনা'; },
      landmarksShown: function (n, total) { return 'মোট ' + total + 'টির মধ্যে ' + n + 'টি স্থাপনা'; },
      visited: function (n, total) { return 'পরিদর্শন: ' + total + 'টির মধ্যে ' + n + 'টি'; },
      markVisited: 'পরিদর্শন হিসেবে চিহ্নিত করুন', visitedMark: 'পরিদর্শিত ✓', unmark: 'চিহ্ন সরান',
      quizIntro: 'ঢাকার ইতিহাস নিয়ে ১০টি প্রশ্ন। আপনার সেরা স্কোর এই ডিভাইসে সংরক্ষিত থাকে।',
      bestScore: function (b) { return b === null ? 'এখনো কুইজ দেওয়া হয়নি।' : 'সেরা স্কোর: ১০-এর মধ্যে ' + b; },
      startQuiz: 'কুইজ শুরু করুন', question: function (i, n) { return 'প্রশ্ন ' + i + ' / ' + n; },
      correct: 'সঠিক!', wrong: 'হয়নি।', next: 'পরের প্রশ্ন', seeResult: 'ফলাফল দেখুন',
      yourScore: function (s, n) { return 'আপনার স্কোর: ' + n + '-এর মধ্যে ' + s; },
      newBest: 'নতুন সেরা স্কোর!', tryAgain: 'আবার চেষ্টা করুন',
      todayTitle: function (d) { return 'আজ ' + d; },
      todayNone: 'এই দিনে কোনো তারিখযুক্ত ঘটনা নেই। পরের বার্ষিকীটি দেখুন:',
      todayUpcoming: function (d) { return 'পরের বার্ষিকী: ' + d; },
      inDays: function (n) { return n === 1 ? 'আগামীকাল' : n + ' দিন পর'; },
      dataTitle: 'আপনার ডেটা',
      dataIntro: 'পরিদর্শিত স্থাপনা, কুইজের সেরা স্কোর ও ভাষা শুধু এই ব্রাউজারে থাকে (localStorage)। ব্যাকআপ ডাউনলোড করুন বা অন্য ডিভাইস থেকে আমদানি করুন।',
      exportBtn: 'JSON ডাউনলোড', importBtn: 'JSON আমদানি',
      eraseTitle: 'সব ডেটা মুছুন',
      eraseText: 'এই ব্রাউজার থেকে পরিদর্শিত স্থাপনা, কুইজ স্কোর ও ভাষার পছন্দ মুছে ফেলবে।',
      eraseBtn: 'সব মুছে ফেলুন',
      erasePrompt: 'ঢাকা হিস্ট্রির সব ডেটা মুছতে DELETE লিখুন।',
      eraseWrong: 'মোছা বাতিল — শব্দটি মেলেনি।',
      eraseDone: 'সব ডেটা মোছা হয়েছে।',
      exportDone: 'ব্যাকআপ ডাউনলোড হয়েছে।',
      importOk: function (n) { return 'আমদানি সম্পন্ন। ' + n + 'টি পরিদর্শিত স্থাপনা ফিরে এসেছে।'; },
      importBad: 'আমদানি ব্যর্থ: ফাইলটি বৈধ ঢাকা হিস্ট্রি ব্যাকআপ নয়।',
      viewEvents: 'ঘটনাগুলো দেখুন',
      eventsInEra: function (n) { return n + 'টি ঘটনা'; },
      sources: 'সূত্র: উইকিপিডিয়া “History of Dhaka” ও “Timeline of Dhaka”, বাংলাপিডিয়া (শহীদ মিনার), ডেইলি স্টার, ব্র্যাক অতিথি। তারিখগুলো ২০২৬-১১-২৯ তারিখে ওয়েবে যাচাই করা; যেখানে পণ্ডিতদের মতভেদ আছে (যেমন রাজধানীর ক্ষেত্রে ১৬০৮ বনাম ১৬১০), অ্যাপে তা বলা আছে।',
      disclaimer: 'অফলাইন অধ্যয়ন সহায়িকা — সরকারি ইতিহাস প্রকাশনা নয়। স্থাপনার খোলার সময় ও প্রবেশমূল্য বদলাতে পারে; যাওয়ার আগে স্থানীয়ভাবে যাচাই করুন। আপনার কোনো ব্যক্তিগত ডেটা ডিভাইসের বাইরে যায় না।',
      erasIntro: 'পাঁচটি যুগ ঢাকাকে গড়েছে। একটিতে ক্লিক করে এর ঘটনাগুলো দেখুন।'
    }
  };

  // ---------- state ----------
  var lang = localStorage.getItem(LS.lang) || 'en';
  if (lang !== 'bn') lang = 'en';
  var visited = loadVisited();
  var best = loadBest();
  var eraFilter = 'all';
  var quizState = null;

  function loadVisited() {
    try { var v = JSON.parse(localStorage.getItem(LS.visited) || '[]'); return Array.isArray(v) ? v.filter(function (x) { return typeof x === 'string'; }) : []; }
    catch (e) { return []; }
  }
  function loadBest() {
    var b = parseInt(localStorage.getItem(LS.best) || '', 10);
    return isNaN(b) ? null : b;
  }
  function saveVisited() { localStorage.setItem(LS.visited, JSON.stringify(visited)); }
  function saveBest() { if (best === null) localStorage.removeItem(LS.best); else localStorage.setItem(LS.best, String(best)); }

  // ---------- helpers ----------
  function t() { return I18N[lang]; }
  function bnDigits(s) {
    if (lang !== 'bn') return String(s);
    return String(s).replace(/[0-9]/g, function (d) { return BN_DIGITS[d]; });
  }
  function $(id) { return document.getElementById(id); }
  function esc(s) {
    return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }
  function eraById(id) { return DATA.eras.find(function (e) { return e.id === id; }); }
  function eraName(id) { var e = eraById(id); return e ? (lang === 'bn' ? e.nameBn : e.nameEn) : id; }
  function asofDate() {
    var m = /[?&]asof=(\d{4})-(\d{2})-(\d{2})/.exec(location.search);
    if (m) return new Date(+m[1], +m[2] - 1, +m[3]);
    return new Date();
  }
  function fmtDate(d) {
    var monthsEn = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    var monthsBn = ['জানুয়ারি', 'ফেব্রুয়ারি', 'মার্চ', 'এপ্রিল', 'মে', 'জুন', 'জুলাই', 'আগস্ট', 'সেপ্টেম্বর', 'অক্টোবর', 'নভেম্বর', 'ডিসেম্বর'];
    var s = (lang === 'bn' ? monthsBn[d.getMonth()] : monthsEn[d.getMonth()]) + ' ' + d.getDate() + ', ' + d.getFullYear();
    return bnDigits(s);
  }

  // ---------- tabs ----------
  function showTab(name) {
    document.querySelectorAll('#mainNav a').forEach(function (a) { a.classList.toggle('active', a.dataset.tab === name); });
    document.querySelectorAll('.tab').forEach(function (s) { s.classList.toggle('active', s.id === 'tab-' + name); });
  }
  document.querySelectorAll('#mainNav a').forEach(function (a) {
    a.addEventListener('click', function (ev) { ev.preventDefault(); showTab(a.dataset.tab); });
  });

  // ---------- timeline ----------
  function filteredEvents() {
    var q = ($('tlSearch').value || '').trim().toLowerCase();
    return DATA.events.filter(function (ev) {
      if (eraFilter !== 'all' && ev.era !== eraFilter) return false;
      if (!q) return true;
      var hay = (ev.titleEn + ' ' + ev.titleBn + ' ' + ev.textEn + ' ' + ev.textBn + ' ' + ev.yearLabel).toLowerCase();
      return hay.indexOf(q) !== -1;
    });
  }
  function renderTimeline() {
    var list = filteredEvents();
    $('tlCount').textContent = t().eventsShown(bnDigits(list.length), bnDigits(DATA.events.length));
    $('tlEmpty').hidden = list.length > 0;
    $('tlList').innerHTML = list.map(function (ev) {
      return '<li class="tl-item era-' + ev.era + '"><span class="tl-year">' + esc(bnDigits(ev.yearLabel)) + '</span>' +
        '<div class="tl-body"><h3>' + esc(lang === 'bn' ? ev.titleBn : ev.titleEn) + '</h3>' +
        '<p>' + esc(lang === 'bn' ? ev.textBn : ev.textEn) + '</p>' +
        '<span class="tag">' + esc(eraName(ev.era)) + '</span></div></li>';
    }).join('');
  }
  function renderEraChips() {
    var chips = [{ id: 'all', name: t().allEras }].concat(DATA.eras.map(function (e) {
      return { id: e.id, name: lang === 'bn' ? e.nameBn : e.nameEn };
    }));
    $('eraChips').innerHTML = chips.map(function (c) {
      return '<button type="button" class="chip' + (eraFilter === c.id ? ' active' : '') + '" data-era="' + c.id + '">' + esc(c.name) + '</button>';
    }).join('');
    document.querySelectorAll('#eraChips .chip').forEach(function (b) {
      b.addEventListener('click', function () { eraFilter = b.dataset.era; renderEraChips(); renderTimeline(); });
    });
  }
  $('tlSearch').addEventListener('input', renderTimeline);

  // ---------- eras ----------
  function renderEras() {
    $('erasIntro').textContent = t().erasIntro;
    $('eraGrid').innerHTML = DATA.eras.map(function (e) {
      var n = DATA.events.filter(function (ev) { return ev.era === e.id; }).length;
      return '<article class="era-card era-' + e.id + '"><h3>' + esc(lang === 'bn' ? e.nameBn : e.nameEn) + '</h3>' +
        '<p class="era-span">' + esc(bnDigits(lang === 'bn' ? e.spanBn : e.spanEn)) + '</p>' +
        '<p>' + esc(lang === 'bn' ? e.summaryBn : e.summaryEn) + '</p>' +
        '<p class="count">' + esc(t().eventsInEra(bnDigits(n))) + '</p>' +
        '<button type="button" class="btn small" data-era="' + e.id + '">' + esc(t().viewEvents) + '</button></article>';
    }).join('');
    document.querySelectorAll('#eraGrid [data-era]').forEach(function (b) {
      b.addEventListener('click', function () { eraFilter = b.dataset.era; renderEraChips(); renderTimeline(); showTab('timeline'); window.scrollTo(0, 0); });
    });
  }

  // ---------- landmarks ----------
  function filteredLandmarks() {
    var q = ($('lmSearch').value || '').trim().toLowerCase();
    var era = $('lmEra').value;
    return DATA.landmarks.filter(function (lm) {
      if (era !== 'all' && lm.era !== era) return false;
      if (!q) return true;
      var hay = (lm.nameEn + ' ' + lm.nameBn + ' ' + lm.areaEn + ' ' + lm.areaBn + ' ' + lm.descEn + ' ' + lm.descBn).toLowerCase();
      return hay.indexOf(q) !== -1;
    });
  }
  function renderLandmarks() {
    var list = filteredLandmarks();
    $('lmCount').textContent = t().landmarksShown(bnDigits(list.length), bnDigits(DATA.landmarks.length));
    $('visitedLine').textContent = t().visited(bnDigits(visited.length), bnDigits(DATA.landmarks.length));
    $('lmEmpty').hidden = list.length > 0;
    $('lmGrid').innerHTML = list.map(function (lm) {
      var isV = visited.indexOf(lm.id) !== -1;
      return '<article class="lm-card' + (isV ? ' visited' : '') + '"><h3>' + esc(lang === 'bn' ? lm.nameBn : lm.nameEn) + '</h3>' +
        '<p class="lm-meta">' + esc(bnDigits(lm.yearLabel)) + ' · ' + esc(lang === 'bn' ? lm.areaBn : lm.areaEn) + ' · ' + esc(eraName(lm.era)) + '</p>' +
        '<p>' + esc(lang === 'bn' ? lm.descBn : lm.descEn) + '</p>' +
        '<button type="button" class="btn small visit-btn" data-id="' + lm.id + '">' + esc(isV ? t().visitedMark : t().markVisited) + '</button></article>';
    }).join('');
    document.querySelectorAll('.visit-btn').forEach(function (b) {
      b.addEventListener('click', function () {
        var id = b.dataset.id;
        var i = visited.indexOf(id);
        if (i === -1) visited.push(id); else visited.splice(i, 1);
        saveVisited(); renderLandmarks();
      });
    });
  }
  function renderLmEraOptions() {
    var opts = [{ id: 'all', name: t().allEras }].concat(DATA.eras.map(function (e) {
      return { id: e.id, name: lang === 'bn' ? e.nameBn : e.nameEn };
    }));
    var cur = $('lmEra').value || 'all';
    $('lmEra').innerHTML = opts.map(function (o) {
      return '<option value="' + o.id + '"' + (cur === o.id ? ' selected' : '') + '>' + esc(o.name) + '</option>';
    }).join('');
  }
  $('lmSearch').addEventListener('input', renderLandmarks);
  $('lmEra').addEventListener('change', renderLandmarks);

  // ---------- quiz ----------
  function renderQuizIntro() {
    $('quizIntro').textContent = t().quizIntro;
    $('quizBestLine').textContent = t().bestScore(best === null ? null : bnDigits(best));
    $('quizBox').innerHTML = '<button id="quizStartBtn" class="btn primary" type="button">' + esc(t().startQuiz) + '</button>';
    $('quizStartBtn').addEventListener('click', startQuiz);
  }
  function startQuiz() {
    quizState = { i: 0, score: 0, answered: false };
    renderQuestion();
  }
  function renderQuestion() {
    quizState.answered = false;
    var q = DATA.quiz[quizState.i];
    var opts = lang === 'bn' ? q.optsBn : q.optsEn;
    $('quizBox').innerHTML =
      '<p class="count">' + esc(t().question(bnDigits(quizState.i + 1), bnDigits(DATA.quiz.length))) + '</p>' +
      '<h3 class="quiz-q">' + esc(lang === 'bn' ? q.qBn : q.qEn) + '</h3>' +
      '<div class="quiz-opts">' + opts.map(function (o, idx) {
        return '<button type="button" class="btn opt" data-idx="' + idx + '">' + esc(o) + '</button>';
      }).join('') + '</div>' +
      '<p class="msg" id="quizMsg" role="status"></p>' +
      '<button id="quizNextBtn" class="btn primary" type="button" hidden>' + esc(quizState.i === DATA.quiz.length - 1 ? t().seeResult : t().next) + '</button>';
    document.querySelectorAll('#quizBox .btn.opt').forEach(function (b) {
      b.addEventListener('click', function () { answerQuiz(+b.dataset.idx); });
    });
    $('quizNextBtn').addEventListener('click', function () {
      quizState.i++;
      if (quizState.i >= DATA.quiz.length) renderResult(); else renderQuestion();
    });
  }
  function answerQuiz(idx) {
    if (quizState.answered) return;
    quizState.answered = true;
    var q = DATA.quiz[quizState.i];
    var ok = idx === q.answer;
    if (ok) quizState.score++;
    document.querySelectorAll('#quizBox .btn.opt').forEach(function (b) {
      var i = +b.dataset.idx;
      if (i === q.answer) b.classList.add('correct-opt');
      else if (i === idx) b.classList.add('wrong-opt');
      b.disabled = true;
    });
    $('quizMsg').textContent = (ok ? t().correct : t().wrong) + ' ' + (lang === 'bn' ? q.whyBn : q.whyEn);
    $('quizNextBtn').hidden = false;
  }
  function renderResult() {
    var isBest = best === null || quizState.score > best;
    if (isBest) { best = quizState.score; saveBest(); }
    $('quizBox').innerHTML =
      '<h3>' + esc(t().yourScore(bnDigits(quizState.score), bnDigits(DATA.quiz.length))) + '</h3>' +
      (isBest ? '<p class="msg">' + esc(t().newBest) + '</p>' : '') +
      '<p class="count">' + esc(t().bestScore(bnDigits(best))) + '</p>' +
      '<button id="quizAgainBtn" class="btn primary" type="button">' + esc(t().tryAgain) + '</button>';
    $('quizAgainBtn').addEventListener('click', startQuiz);
  }

  // ---------- on this day ----------
  function eventsOnDay(d) {
    return DATA.events.filter(function (ev) { return ev.month === d.getMonth() + 1 && ev.day === d.getDate(); });
  }
  function daysUntil(d, ev) {
    var target = new Date(d.getFullYear(), ev.month - 1, ev.day);
    if (target < new Date(d.getFullYear(), d.getMonth(), d.getDate())) target.setFullYear(target.getFullYear() + 1);
    return Math.round((target - new Date(d.getFullYear(), d.getMonth(), d.getDate())) / 86400000);
  }
  function renderToday() {
    var d = asofDate();
    $('todayDate').textContent = t().todayTitle(fmtDate(d));
    var list = eventsOnDay(d);
    if (list.length) {
      $('todayNote').textContent = '';
      $('todayList').innerHTML = list.map(function (ev) {
        return '<article class="today-item"><span class="tl-year">' + esc(bnDigits(ev.yearLabel)) + '</span>' +
          '<h3>' + esc(lang === 'bn' ? ev.titleBn : ev.titleEn) + '</h3>' +
          '<p>' + esc(lang === 'bn' ? ev.textBn : ev.textEn) + '</p></article>';
      }).join('');
      return;
    }
    var dated = DATA.events.filter(function (ev) { return ev.month && ev.day; });
    dated.sort(function (a, b) { return daysUntil(d, a) - daysUntil(d, b); });
    var next = dated[0];
    var n = daysUntil(d, next);
    $('todayNote').textContent = t().todayNone;
    $('todayList').innerHTML = '<article class="today-item"><span class="tl-year">' + esc(bnDigits(next.yearLabel)) + ' · ' + esc(t().inDays(bnDigits(n))) + '</span>' +
      '<h3>' + esc(lang === 'bn' ? next.titleBn : next.titleEn) + '</h3>' +
      '<p>' + esc(lang === 'bn' ? next.textBn : next.textEn) + '</p></article>';
  }

  // ---------- data tab ----------
  function exportData() {
    var payload = { app: DATA.app, version: 1, visited: visited, quizBest: best, lang: lang };
    var blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    var a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = 'dhaka-history-backup.json';
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(function () { URL.revokeObjectURL(a.href); }, 1000);
    $('dataMsg').textContent = t().exportDone;
  }
  function validImport(obj) {
    if (!obj || typeof obj !== 'object' || obj.app !== DATA.app) return false;
    if (obj.visited !== undefined && !Array.isArray(obj.visited)) return false;
    if (obj.visited && obj.visited.some(function (x) { return typeof x !== 'string' || !DATA.landmarks.some(function (lm) { return lm.id === x; }); })) return false;
    if (obj.quizBest !== undefined && obj.quizBest !== null && (typeof obj.quizBest !== 'number' || obj.quizBest < 0 || obj.quizBest > DATA.quiz.length)) return false;
    if (obj.lang !== undefined && obj.lang !== 'en' && obj.lang !== 'bn') return false;
    return true;
  }
  function importData(file) {
    var reader = new FileReader();
    reader.onload = function () {
      try {
        var obj = JSON.parse(reader.result);
        if (!validImport(obj)) throw new Error('invalid');
        visited = (obj.visited || []).slice();
        best = (obj.quizBest === undefined ? best : obj.quizBest);
        if (obj.lang) { lang = obj.lang; localStorage.setItem(LS.lang, lang); }
        saveVisited(); saveBest();
        $('dataMsg').textContent = t().importOk(bnDigits(visited.length));
        applyLang(); renderLandmarks(); renderQuizIntro();
      } catch (e) {
        $('dataMsg').textContent = t().importBad;
      }
    };
    reader.readAsText(file);
  }
  function eraseData() {
    var word = window.prompt(t().erasePrompt);
    if (word !== 'DELETE') { $('eraseMsg').textContent = t().eraseWrong; return; }
    visited = []; best = null;
    localStorage.removeItem(LS.visited); localStorage.removeItem(LS.best); localStorage.removeItem(LS.lang);
    $('eraseMsg').textContent = t().eraseDone;
    $('dataMsg').textContent = '';
    renderLandmarks(); renderQuizIntro();
  }
  $('dataExport').addEventListener('click', exportData);
  $('dataFile').addEventListener('change', function () { if (this.files[0]) importData(this.files[0]); this.value = ''; });
  $('dataErase').addEventListener('click', eraseData);

  // ---------- language ----------
  function applyLang() {
    document.documentElement.lang = lang === 'bn' ? 'bn' : 'en';
    $('langBtn').textContent = lang === 'bn' ? 'English' : 'বাংলা';
    $('appTitle').textContent = lang === 'bn' ? 'ঢাকা ইতিহাস বিডি' : 'Dhaka History BD';
    $('tagline').textContent = t().tagline;
    document.querySelectorAll('#mainNav a').forEach(function (a) { a.textContent = t().nav[a.dataset.tab]; });
    $('tlSearch').placeholder = t().searchEvents;
    $('lmSearch').placeholder = t().searchLandmarks;
    $('dataTitle').textContent = t().dataTitle;
    $('dataIntro').textContent = t().dataIntro;
    $('dataExport').textContent = t().exportBtn;
    document.querySelector('label[for="dataFile"]').textContent = t().importBtn;
    $('eraseTitle').textContent = t().eraseTitle;
    $('eraseText').textContent = t().eraseText;
    $('dataErase').textContent = t().eraseBtn;
    $('sourcesLine').textContent = t().sources;
    $('disclaimer').textContent = t().disclaimer;
    renderEraChips(); renderTimeline(); renderEras(); renderLmEraOptions(); renderLandmarks(); renderToday();
    if (!quizState) renderQuizIntro();
  }
  $('langBtn').addEventListener('click', function () {
    lang = lang === 'bn' ? 'en' : 'bn';
    localStorage.setItem(LS.lang, lang);
    applyLang();
  });

  applyLang();
})();
