// Headless-Chrome smoke test for Dhaka History BD.
// Drives the Playwright-cached headless_shell over CDP with Node's built-in
// WebSocket (no npm deps). Run from the project root:
//   node tests/smoke.mjs [1280|390]
// Uses ?asof=2026-11-29 so "today" is deterministic. Exits 0 only if all pass.
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const CHROME = path.join(process.env.HOME, '.cache/ms-playwright/chromium_headless_shell-1187/chrome-linux/headless_shell');
const PORT = 9241;
const WIDTH = parseInt(process.argv[2] || '1280', 10);
const HEIGHT = WIDTH <= 480 ? 844 : 800;
const URL = 'file://' + path.join(ROOT, 'index.html') + '?asof=2026-11-29';

let pass = 0, fail = 0;
function check(name, cond, extra) {
  if (cond) { pass++; console.log('  PASS ' + name); }
  else { fail++; console.log('  FAIL ' + name + (extra ? ' :: ' + extra : '')); }
}
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function waitFor(fn, timeout = 15000, label = 'condition') {
  const t0 = Date.now();
  while (Date.now() - t0 < timeout) {
    try { if (await fn()) return true; } catch { /* retry */ }
    await sleep(150);
  }
  throw new Error('timeout waiting for ' + label);
}

const chrome = spawn(CHROME, [
  '--headless=new', '--no-sandbox', '--disable-gpu',
  '--remote-debugging-port=' + PORT,
  '--window-size=' + WIDTH + ',' + HEIGHT,
  'about:blank',
], { stdio: 'ignore' });

let ws;
let dialogText = 'DELETE';
try {
  let targets = null;
  for (let i = 0; i < 40; i++) {
    try {
      const res = await fetch(`http://127.0.0.1:${PORT}/json/list`);
      targets = await res.json();
      break;
    } catch { await sleep(250); }
  }
  if (!targets) throw new Error('DevTools endpoint never came up');

  const pageTarget = targets.find((t) => t.type === 'page');
  ws = new WebSocket(pageTarget.webSocketDebuggerUrl);
  await new Promise((res, rej) => { ws.onopen = res; ws.onerror = rej; });

  let id = 0;
  const pending = new Map();
  const consoleErrors = [];
  const failedReqs = [];
  const send = (method, params = {}) => new Promise((resolve) => {
    const mid = ++id;
    pending.set(mid, resolve);
    ws.send(JSON.stringify({ id: mid, method, params }));
  });
  ws.onmessage = (ev) => {
    const msg = JSON.parse(ev.data);
    if (msg.id && pending.has(msg.id)) { pending.get(msg.id)(msg); pending.delete(msg.id); }
    if (msg.method === 'Runtime.exceptionThrown') {
      consoleErrors.push(msg.params.exceptionDetails.text + ' ' + (msg.params.exceptionDetails.exception?.description || ''));
    }
    if (msg.method === 'Runtime.consoleAPICalled' && msg.params.type === 'error') {
      consoleErrors.push(msg.params.args.map((a) => a.value || a.description || '').join(' '));
    }
    if (msg.method === 'Network.loadingFailed') {
      failedReqs.push(msg.params.errorText);
    }
    if (msg.method === 'Page.javascriptDialogOpening') {
      send('Page.handleJavaScriptDialog', { accept: true, promptText: dialogText });
    }
  };
  const evalJs = async (expr) => {
    const r = await send('Runtime.evaluate', { expression: expr, returnByValue: true, awaitPromise: true });
    if (r.result?.exceptionDetails) throw new Error('page JS error: ' + JSON.stringify(r.result.exceptionDetails));
    return r.result?.result?.value;
  };
  const setVal = async (elId, value) => {
    await evalJs(`document.getElementById("${elId}").value = ${JSON.stringify(value)}`);
    await evalJs(`document.getElementById("${elId}").dispatchEvent(new Event("input", { bubbles: true }))`);
  };
  const getVisited = () => evalJs('JSON.parse(localStorage.getItem("dhaka-history-bd:visited") || "[]")');

  await send('Runtime.enable');
  await send('Page.enable');
  await send('Network.enable');
  await send('Emulation.setDeviceMetricsOverride', { width: WIDTH, height: HEIGHT, deviceScaleFactor: 1, mobile: WIDTH <= 480 });
  await send('Page.navigate', { url: URL });
  await waitFor(async () => (await evalJs('document.readyState')) === 'complete', 15000, 'page load');
  await sleep(500);
  await evalJs('localStorage.clear()');
  await send('Page.navigate', { url: URL });
  await waitFor(async () => (await evalJs('document.readyState')) === 'complete', 15000, 'reload');
  await sleep(500);

  console.log(`smoke @ ${WIDTH}x${HEIGHT}: ${URL}`);
  check('page title', (await evalJs('document.title')).includes('Dhaka History BD'));
  check('heading rendered', (await evalJs('document.querySelector("h1").textContent')).includes('Dhaka History BD'));
  check('tagline EN', (await evalJs('document.getElementById("tagline").textContent')).includes('400+ years'));
  check('6 nav links', (await evalJs('document.querySelectorAll("#mainNav a").length')) === 6);
  check('no console errors on load', consoleErrors.length === 0, consoleErrors.join(' | '));
  check('no failed requests on load', failedReqs.length === 0, failedReqs.join(' | '));

  // ---- Timeline: 42 events, era filter, search ----
  check('42 timeline items', (await evalJs('document.querySelectorAll("#tlList .tl-item").length')) === 42);
  check('count text 42 of 42', (await evalJs('document.getElementById("tlCount").textContent')).includes('42 of 42'));
  check('timeline mentions Jahangirnagar', (await evalJs('document.getElementById("tlList").textContent')).includes('Jahangirnagar'));
  check('timeline mentions 1608/1610 debate', (await evalJs('document.getElementById("tlList").textContent')).includes('1608 or 1610'));
  await evalJs(`[...document.querySelectorAll("#eraChips .chip")].find(b => b.textContent.includes("Mughal")).click()`);
  await sleep(400);
  check('Mughal filter shows 11 events', (await evalJs('document.querySelectorAll("#tlList .tl-item").length')) === 11);
  await evalJs(`[...document.querySelectorAll("#eraChips .chip")].find(b => b.textContent.includes("All eras")).click()`);
  await sleep(400);
  await setVal('tlSearch', 'metro');
  await sleep(400);
  check('search "metro" shows 1 event', (await evalJs('document.querySelectorAll("#tlList .tl-item").length')) === 1);
  check('metro event is 2022', (await evalJs('document.getElementById("tlList").textContent')).includes('2022'));
  await setVal('tlSearch', 'zzzz');
  await sleep(400);
  check('search "zzzz" shows empty state', (await evalJs('document.getElementById("tlEmpty").hidden')) === false);
  await setVal('tlSearch', '');
  await sleep(400);

  // ---- Eras tab ----
  await evalJs(`document.querySelector('[data-tab="eras"]').click()`);
  await sleep(400);
  check('5 era cards', (await evalJs('document.querySelectorAll("#eraGrid .era-card").length')) === 5);
  check('era card shows 7 events for Bangladesh', (await evalJs('document.getElementById("eraGrid").textContent')).includes('7 events'));
  await evalJs(`[...document.querySelectorAll("#eraGrid [data-era]")].find(b => b.dataset.era === "bangladesh").click()`);
  await sleep(400);
  check('era button jumps to timeline, 7 events', (await evalJs('document.querySelectorAll("#tlList .tl-item").length')) === 7);
  await evalJs(`[...document.querySelectorAll("#eraChips .chip")].find(b => b.textContent.includes("All eras")).click()`);
  await sleep(400);

  // ---- Landmarks ----
  await evalJs(`document.querySelector('[data-tab="landmarks"]').click()`);
  await sleep(400);
  check('12 landmark cards', (await evalJs('document.querySelectorAll("#lmGrid .lm-card").length')) === 12);
  check('visited line 0 of 12', (await evalJs('document.getElementById("visitedLine").textContent')).includes('Visited: 0 of 12'));
  await evalJs(`[...document.querySelectorAll(".visit-btn")].find(b => b.dataset.id === "lalbagh").click()`);
  await sleep(400);
  check('mark Lalbagh visited', (await getVisited()).length === 1 && (await getVisited())[0] === 'lalbagh');
  check('visited line 1 of 12', (await evalJs('document.getElementById("visitedLine").textContent')).includes('Visited: 1 of 12'));
  await setVal('lmSearch', 'fort');
  await sleep(400);
  check('landmark search "fort" shows 1', (await evalJs('document.querySelectorAll("#lmGrid .lm-card").length')) === 1);
  await setVal('lmSearch', '');
  await sleep(400);

  // ---- Quiz: all 10 correct ----
  await evalJs(`document.querySelector('[data-tab="quiz"]').click()`);
  await sleep(400);
  check('quiz best line empty', (await evalJs('document.getElementById("quizBestLine").textContent')).includes('No quiz taken yet'));
  await evalJs('document.getElementById("quizStartBtn").click()');
  await sleep(300);
  const answers = [1, 1, 1, 2, 2, 1, 0, 1, 2, 2];
  for (let i = 0; i < 10; i++) {
    await evalJs(`document.querySelectorAll("#quizBox .btn.opt")[${answers[i]}].click()`);
    await sleep(250);
    check(`quiz Q${i + 1} correct feedback`, (await evalJs('document.getElementById("quizBox").textContent')).includes('Correct!'));
    await evalJs('document.getElementById("quizNextBtn").click()');
    await sleep(250);
  }
  const quizText = await evalJs('document.getElementById("quizBox").textContent');
  check('quiz score 10 of 10', quizText.includes('10 of 10'), quizText);
  check('quiz best persisted 10', (await evalJs('localStorage.getItem("dhaka-history-bd:quiz-best")')) === '10');

  // ---- On this day: 29 Nov -> next anniversary 14 Dec, 15 days ----
  await evalJs(`document.querySelector('[data-tab="today"]').click()`);
  await sleep(400);
  const todayText = await evalJs('document.getElementById("todayList").textContent');
  check('today shows Martyred Intellectuals Day', todayText.includes('Martyred Intellectuals Day'));
  check('today shows 15 days away', todayText.includes('15 days'));
  check('today date line Nov 29, 2026', (await evalJs('document.getElementById("todayDate").textContent')).includes('Nov 29, 2026'));

  // ---- On this day: 21 Feb has 2 events ----
  await send('Page.navigate', { url: 'file://' + path.join(ROOT, 'index.html') + '?asof=2026-02-21' });
  await waitFor(async () => (await evalJs('document.readyState')) === 'complete', 15000, 'reload Feb 21');
  await sleep(500);
  await evalJs(`document.querySelector('[data-tab="today"]').click()`);
  await sleep(400);
  const febText = await evalJs('document.getElementById("todayList").textContent');
  check('Feb 21 shows 2 events', (await evalJs('document.querySelectorAll("#todayList .today-item").length')) === 2);
  check('Feb 21 shows Language Movement', febText.includes('Language Movement martyrs'));
  check('Feb 21 shows Shaheed Minar 1963', febText.includes('Present Shaheed Minar inaugurated'));

  // ---- Language toggle ----
  await evalJs('document.getElementById("langBtn").click()');
  await sleep(400);
  check('BN tagline', (await evalJs('document.getElementById("tagline").textContent')).includes('৪০০+ বছরের'));
  check('BN nav label', (await evalJs('document.querySelector("#mainNav a").textContent')).includes('সময়রেখা'));
  check('BN timeline uses Bengali digits (1608)', (await evalJs('document.getElementById("tlList").textContent')).includes('১৬০৮'));
  check('language persisted bn', (await evalJs('localStorage.getItem("dhaka-history-bd:lang")')) === 'bn');
  await evalJs('document.getElementById("langBtn").click()');
  await sleep(400);
  check('back to EN tagline', (await evalJs('document.getElementById("tagline").textContent')).includes('400+ years'));

  // ---- Reload persistence ----
  await send('Page.navigate', { url: URL });
  await waitFor(async () => (await evalJs('document.readyState')) === 'complete', 15000, 'reload 2');
  await sleep(500);
  check('visited survives reload', (await getVisited()).length === 1);
  check('quiz best survives reload', (await evalJs('localStorage.getItem("dhaka-history-bd:quiz-best")')) === '10');

  // ---- Data: export / import / erase ----
  await evalJs(`document.querySelector('[data-tab="data"]').click()`);
  await sleep(400);
  await evalJs('document.getElementById("dataExport").click()');
  await sleep(300);
  check('export click: no errors', consoleErrors.length === 0, consoleErrors.join(' | '));
  await evalJs(`(() => {
    const f = new File([JSON.stringify({ app: 'wrong' })], 'bad.json', { type: 'application/json' });
    const dt = new DataTransfer(); dt.items.add(f);
    const input = document.getElementById('dataFile');
    input.files = dt.files;
    input.dispatchEvent(new Event('change', { bubbles: true }));
  })()`);
  await sleep(500);
  check('bad import rejected, visited kept', (await getVisited()).length === 1);
  await evalJs(`(() => {
    const payload = { app: 'dhaka-history-bd', version: 1, visited: ['ahsan', 'curzon'], quizBest: 8, lang: 'en' };
    const f = new File([JSON.stringify(payload)], 'good.json', { type: 'application/json' });
    const dt = new DataTransfer(); dt.items.add(f);
    const input = document.getElementById('dataFile');
    input.files = dt.files;
    input.dispatchEvent(new Event('change', { bubbles: true }));
  })()`);
  await sleep(500);
  check('good import replaces visited with 2', (await getVisited()).length === 2);
  check('good import sets quiz best 8', (await evalJs('localStorage.getItem("dhaka-history-bd:quiz-best")')) === '8');
  dialogText = 'nope';
  await evalJs('document.getElementById("dataErase").click()');
  await sleep(400);
  check('wrong erase word keeps data', (await getVisited()).length === 2);
  dialogText = 'DELETE';
  await evalJs('document.getElementById("dataErase").click()');
  await sleep(400);
  check('DELETE erases visited', (await getVisited()).length === 0);
  check('DELETE erases quiz best', (await evalJs('localStorage.getItem("dhaka-history-bd:quiz-best")')) === null);

  // ---- Layout / errors ----
  const overflow = await evalJs('document.documentElement.scrollWidth - document.documentElement.clientWidth');
  check('no horizontal overflow', overflow === 0, 'overflow=' + overflow);
  check('no console errors during whole run', consoleErrors.length === 0, consoleErrors.join(' | '));
  check('no failed requests during whole run', failedReqs.length === 0, failedReqs.join(' | '));

  const shot = await send('Page.captureScreenshot', { format: 'png' });
  fs.writeFileSync(path.join(ROOT, 'tests', `smoke-${WIDTH}.png`), Buffer.from(shot.result.data, 'base64'));
  console.log(`screenshot saved: tests/smoke-${WIDTH}.png`);
} catch (e) {
  console.log('  FAIL smoke harness error :: ' + (e && e.message ? e.message : e));
  fail++;
} finally {
  try { if (ws) ws.close(); } catch { /* ignore */ }
  chrome.kill();
}

console.log(`\nsmoke @ ${WIDTH}: ${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
