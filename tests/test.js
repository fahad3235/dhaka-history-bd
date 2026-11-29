// Node unit tests for Dhaka History BD data + pure date logic.
// Run: node tests/test.js   (exits non-zero on any failure)
const DATA = require('../js/data.js');

let pass = 0, fail = 0;
function check(name, cond, extra) {
  if (cond) { pass++; console.log('  PASS ' + name); }
  else { fail++; console.log('  FAIL ' + name + (extra ? ' :: ' + extra : '')); }
}
function hasText(s) { return typeof s === 'string' && s.trim().length >= 10; }
function hasShort(s) { return typeof s === 'string' && s.trim().length >= 3; }

// ---- eras ----
check('5 eras', DATA.eras.length === 5, 'got ' + DATA.eras.length);
check('era ids unique', new Set(DATA.eras.map(e => e.id)).size === 5);
check('era ids are the 5 known ids',
  ['ancient', 'mughal', 'british', 'pakistan', 'bangladesh'].every(id => DATA.eras.some(e => e.id === id)));
DATA.eras.forEach(e => {
  check('era ' + e.id + ' has EN/BN name+summary', hasShort(e.nameEn) && hasShort(e.nameBn) && hasText(e.summaryEn) && hasText(e.summaryBn));
});

// ---- events ----
check('42 events', DATA.events.length === 42, 'got ' + DATA.events.length);
check('event ids unique', new Set(DATA.events.map(e => e.id)).size === DATA.events.length);
const years = DATA.events.map(e => e.year);
check('events sorted by year ascending', years.every((y, i) => i === 0 || y >= years[i - 1]));
DATA.events.forEach(ev => {
  check('event ' + ev.id + ' shape', hasText(ev.titleEn) && hasText(ev.titleBn) && hasText(ev.textEn) && hasText(ev.textBn)
    && typeof ev.year === 'number' && typeof ev.yearLabel === 'string' && ev.yearLabel.length > 0
    && DATA.eras.some(e => e.id === ev.era),
    JSON.stringify(ev).slice(0, 120));
  if (ev.month !== undefined) check('event ' + ev.id + ' month 1-12', ev.month >= 1 && ev.month <= 12);
  if (ev.day !== undefined) check('event ' + ev.id + ' day 1-31', ev.day >= 1 && ev.day <= 31);
  if (ev.month === undefined) check('event ' + ev.id + ' has no day without month', ev.day === undefined);
});
const byId = id => DATA.events.find(e => e.id === id);
check('e05 capital declared 1608', byId('e05').year === 1608 && byId('e05').textEn.includes('1608 or 1610'));
check('e06 renamed Jahangirnagar 1610', byId('e06').year === 1610 && byId('e06').textEn.includes('Jahangirnagar'));
check('e11 Lalbagh Fort 1678', byId('e11').year === 1678);
check('e19 Ahsan Manzil 1872', byId('e19').year === 1872 && byId('e19').textEn.includes('1859'));
check('e23 Curzon Hall 1904', byId('e23').year === 1904 && byId('e23').textEn.includes('1908'));
check('e24 partition 16 Oct 1905', byId('e24').year === 1905 && byId('e24').month === 10 && byId('e24').day === 16);
check('e28 Dhaka University 1921', byId('e28').year === 1921);
check('e31 Language Movement 21 Feb 1952', byId('e31').year === 1952 && byId('e31').month === 2 && byId('e31').day === 21);
check('e34 Shaheed Minar inaugurated 21 Feb 1963', byId('e34').year === 1963 && byId('e34').month === 2 && byId('e34').day === 21);
check('e39 Victory Day 16 Dec 1971', byId('e39').year === 1971 && byId('e39').month === 12 && byId('e39').day === 16);
check('e42 Metro Rail 29 Dec 2022', byId('e42').year === 2022 && byId('e42').month === 12 && byId('e42').day === 29);
const dated = DATA.events.filter(e => e.month && e.day);
check('12 events carry exact month/day', dated.length === 12, 'got ' + dated.length);
const eraCounts = {};
DATA.events.forEach(e => { eraCounts[e.era] = (eraCounts[e.era] || 0) + 1; });
check('era event counts 3/11/15/6/7',
  eraCounts.ancient === 3 && eraCounts.mughal === 11 && eraCounts.british === 15 && eraCounts.pakistan === 6 && eraCounts.bangladesh === 7,
  JSON.stringify(eraCounts));

// ---- landmarks ----
check('12 landmarks', DATA.landmarks.length === 12, 'got ' + DATA.landmarks.length);
check('landmark ids unique', new Set(DATA.landmarks.map(l => l.id)).size === 12);
DATA.landmarks.forEach(lm => {
  check('landmark ' + lm.id + ' shape', hasShort(lm.nameEn) && hasShort(lm.nameBn) && hasText(lm.descEn) && hasText(lm.descBn)
    && hasShort(lm.areaEn) && hasShort(lm.areaBn) && typeof lm.year === 'number'
    && DATA.eras.some(e => e.id === lm.era));
});
check('landmark Lalbagh 1678', DATA.landmarks.find(l => l.id === 'lalbagh').year === 1678);
check('landmark Parliament 1982', DATA.landmarks.find(l => l.id === 'parliament').year === 1982);
check('landmark Binot Bibi 1457', DATA.landmarks.find(l => l.id === 'binot').year === 1457);
check('landmarks span all 5 eras', new Set(DATA.landmarks.map(l => l.era)).size === 5);

// ---- quiz ----
check('10 quiz questions', DATA.quiz.length === 10, 'got ' + DATA.quiz.length);
DATA.quiz.forEach((q, i) => {
  check('quiz Q' + (i + 1) + ' shape', hasText(q.qEn) && hasText(q.qBn) && hasText(q.whyEn) && hasText(q.whyBn)
    && q.optsEn.length === 4 && q.optsBn.length === 4 && q.answer >= 0 && q.answer <= 3);
  check('quiz Q' + (i + 1) + ' options distinct', new Set(q.optsEn).size === 4);
});
check('quiz answers are 1,1,1,2,2,1,0,1,2,2',
  DATA.quiz.map(q => q.answer).join(',') === '1,1,1,2,2,1,0,1,2,2');

// ---- pure date logic (mirrors js/app.js) ----
function eventsOnDay(d) { return DATA.events.filter(ev => ev.month === d.getMonth() + 1 && ev.day === d.getDate()); }
function daysUntil(d, ev) {
  const target = new Date(d.getFullYear(), ev.month - 1, ev.day);
  const today = new Date(d.getFullYear(), d.getMonth(), d.getDate());
  if (target < today) target.setFullYear(target.getFullYear() + 1);
  return Math.round((target - today) / 86400000);
}
check('21 Feb has 2 events (1952 martyrs + 1963 Minar)', eventsOnDay(new Date(2026, 1, 21)).length === 2);
check('16 Dec has 1 event (Victory Day)', eventsOnDay(new Date(2026, 11, 16)).length === 1
  && eventsOnDay(new Date(2026, 11, 16))[0].id === 'e39');
check('29 Nov has no dated event', eventsOnDay(new Date(2026, 10, 29)).length === 0);
check('next anniversary from 29 Nov is Martyred Intellectuals Day 14 Dec, 15 days', (() => {
  const d = new Date(2026, 10, 29);
  const next = dated.slice().sort((a, b) => daysUntil(d, a) - daysUntil(d, b))[0];
  return next.id === 'e38' && daysUntil(d, next) === 15;
})());
check('daysUntil wraps year: from 20 Dec next is 10 Jan (21 days)', daysUntil(new Date(2026, 11, 20), byId('e40')) === 21);
check('daysUntil same day is 0', daysUntil(new Date(2026, 11, 16), byId('e39')) === 0);

// ---- no placeholders / no fabricated-looking leftovers ----
const allText = JSON.stringify(DATA);
check('no TODO/FIXME/lorem in data', !/TODO|FIXME|lorem/i.test(allText));
check('no raw non-ASCII control issues (JSON round-trip stable)', JSON.parse(allText).events.length === 42);

console.log(`\nunit: ${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
