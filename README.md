# Dhaka History BD

Offline bilingual (English / বাংলা) guide to the history of Dhaka — the capital of Bangladesh. An interactive timeline of 42 verified events, five eras, 12 historic landmarks with a visited checklist, a 10-question quiz, and an "On this day" anniversary view.

**Live site:** https://fahad3235.github.io/dhaka-history-bd/
**Repo:** https://github.com/fahad3235/dhaka-history-bd

## Features

- **Interactive timeline** — 42 events from c. 500 BCE to the 2022 Metro Rail, filterable by era and searchable (name, text, year).
- **Five eras** — Ancient, Mughal, British, Pakistan era, Bangladesh — each with a summary and a jump-to-events button.
- **Landmarks guide** — 12 historic sites (Lalbagh Fort, Ahsan Manzil, Curzon Hall, Shaheed Minar, Baitul Mukarram, Dhakeshwari Temple, Star Mosque, Armenian Church, Baldha Garden, Jatiyo Sangshad Bhaban, Bara Katra, Binot Bibi Mosque) with year, area, era and a persisted "visited" checklist.
- **Quiz** — 10 questions with instant feedback and explanations; best score saved on the device.
- **On this day** — dated anniversaries for today's date (deterministic via `?asof=YYYY-MM-DD`); when none fall today it shows the next upcoming anniversary and how many days away it is.
- **Data** — JSON export / strict-validated import of visited landmarks, quiz best and language; typed-`DELETE` erase.
- **Bilingual** — full English/বাংলা UI toggle, persisted, with Bengali digits in Bangla mode.
- **Offline** — pure static site, no network requests, localStorage only.

## Sources & verification

Every dated event was cross-checked on 2026-11-29 against:

- Wikipedia, "History of Dhaka" and "Timeline of Dhaka"
- Banglapedia, "Shaheed Minar"
- Daily Star — Faruque Hasan ("From Jahangirnagar to Dhaka"), the Dhaka origin-myth piece, and the 1608-vs-1610 capital-year piece
- BRAC Otithi, "History of Old Dhaka"
- beautifulbangladesh.gov.bd, "Central Shaheed Minar"
- Borders of Time, "Who Ruled Dhaka? History of Dhaka on the Map"

Where sources differ, the app says so in the text — the capital's year is given as 1608 with the note that scholars debate 1608 vs 1610, and the Dhakeshwari name origin is labelled "tradition says". The 1608/1610 debate, the 12th-century temple date and the "early 1800s" Star Mosque date are presented as approximate/traditional where the sources are.

## Stack

- Vanilla HTML + CSS + JavaScript, no build step, no dependencies
- Data in `js/data.js` (also `require()`-able for Node tests)
- Tests: Node unit tests (`tests/test.js`) + headless-Chrome smoke tests over CDP (`tests/smoke.mjs`, no npm deps)

## Run locally

```sh
# open directly
open index.html
# or serve
python3 -m http.server 8000
# then visit http://localhost:8000
```

Deterministic "today" for testing: `index.html?asof=2026-02-21` shows the two 21 February events.

## Tests

```sh
node tests/test.js            # 168 unit checks: data integrity, anchors, date logic
node tests/smoke.mjs 1280     # 58 headless-Chrome checks at desktop width
node tests/smoke.mjs 390      # 58 headless-Chrome checks at mobile width
```

Results: see [TEST_RESULTS.md](TEST_RESULTS.md). 168/168 unit + 58/58 smoke at both widths, 0 console/page errors, 0 network requests, no horizontal overflow. One real bug was caught by smoke testing (quiz answers after the first question were ignored) and fixed before publish.

## Limitations

- A study guide, not an official history publication. Landmark opening hours and entry fees change — check locally before visiting.
- No live data: everything is bundled and dated 2026-11-29; new events after that date are not included.
- History is summarised; disputed dates are flagged in-app rather than settled.

## Status

Published and verified. Factory run #480 (15:00 slot, 2026-11-29).
