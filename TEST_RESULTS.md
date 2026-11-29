# Dhaka History BD — test results (factory run #480, 2026-11-29, 15:00 slot)

## Unit tests — `node tests/test.js`
**168/168 passed, 0 failed.**

- Eras: 5, unique ids, EN/BN name + summary each.
- Events: 42, unique ids, sorted ascending by year; every event has EN/BN title + text, a year and a yearLabel, and a valid era id; month/day ranges validated.
- Anchors hand-checked: e05 capital declared 1608 (text notes the 1608-or-1610 debate), e06 renamed Jahangirnagar 1610, e11 Lalbagh Fort 1678, e19 Ahsan Manzil 1872 (1859–1872), e23 Curzon Hall 1904 (completed 1908), e24 partition 16 Oct 1905, e28 Dhaka University 1921, e31 Language Movement 21 Feb 1952, e34 Shaheed Minar inaugurated 21 Feb 1963, e39 Victory Day 16 Dec 1971, e42 Metro Rail 29 Dec 2022.
- 12 events carry exact month/day. Era counts: ancient 3, Mughal 11, British 15, Pakistan 6, Bangladesh 7.
- Landmarks: 12, unique ids, valid eras, spanning all 5 eras (Lalbagh 1678, Parliament 1982, Binot Bibi 1457).
- Quiz: 10 questions, 4 distinct options each, answers in range; answer key 1,1,1,2,2,1,0,1,2,2.
- Date logic: 21 Feb returns 2 events; 16 Dec returns Victory Day only; 29 Nov returns none; next anniversary from 29 Nov is 14 Dec (Martyred Intellectuals Day) in 15 days; year-wrap 20 Dec → 10 Jan is 21 days; same-day is 0.
- No TODO/FIXME/lorem; JSON round-trip stable.

Repairs during unit testing (all test-side): 6 checks used a ≥10-char threshold that legitimately short Bengali names/areas ("কার্জন হল", "Gulistan", "Old Dhaka", "মুঘল ঢাকা") failed — threshold split into ≥3 for names/areas, ≥10 for summaries/descriptions. 1 expectation was wrong (next anniversary from 29 Nov is 14 Dec, not 29 Dec — the app was right).

## Smoke tests — `node tests/smoke.mjs` (raw CDP, headless_shell-1187, file://, ?asof=2026-11-29)
**58/58 passed at 1280×800 and 58/58 at 390×844. 0 console/page errors, 0 failed requests, no horizontal overflow at either width.**

Verified by hand:
- Timeline renders 42 events; count text "42 of 42"; Jahangirnagar and the "1608 or 1610" note present.
- Mughal chip → 11 events; search "metro" → 1 event (2022); search "zzzz" → empty state.
- Eras tab: 5 cards; Bangladesh card says "7 events"; its button jumps to the timeline filtered to 7.
- Landmarks: 12 cards; marking Lalbagh visited → "Visited: 1 of 12" + localStorage; search "fort" → 1 card.
- Quiz: all 10 answered correctly → "10 of 10", best score 10 persisted.
- On this day (29 Nov): Martyred Intellectuals Day, "15 days" away; date line "Nov 29, 2026".
- On this day (?asof=2026-02-21): 2 events — Language Movement martyrs + present Shaheed Minar inaugurated.
- Language toggle: BN tagline "৪০০+ বছরের", nav "সময়রেখা", timeline year "১৬০৮"; lang persisted as bn; back to EN.
- Reload persistence: visited + quiz best survive.
- Data: export click clean; bad import rejected with data intact; good import replaces visited with 2 and best with 8; erase "nope" keeps data; "DELETE" erases visited and quiz best.
- Screenshots visually verified: `tests/smoke-1280.png`, `tests/smoke-390.png` (clean header/nav, Data tab after erase, no overflow).

**1 real app bug caught and fixed:** quiz answers after the first question were ignored because `quizState.answered` was only reset in `startQuiz()`, not in `renderQuestion()`. First smoke run scored 1/10; after the one-line fix both widths re-ran 58/58.

## Publishing
- Repo: https://github.com/fahad3235/dhaka-history-bd (PUBLIC, created empty via browser)
- Push: ASCII-safe chunked push_files (ensure_ascii=True), remote blobs byte-identical to local, Bengali intact
- Pages: main/root, live verified HTTP 200 at https://fahad3235.github.io/dhaka-history-bd/
