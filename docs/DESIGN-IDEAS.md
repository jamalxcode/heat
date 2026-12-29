# Design ideas

Ideas raised but **not built** (or built differently), so they aren't lost. Nothing here is a promise; when one is built, move it into the README and a decision. Rough effort: S small, M medium, L large.

## Raised and set aside

- **Always quote the chance of "Yes"** on prediction tiles ("8% chance · Very unlikely") instead of the likelier side. Option 2 of the yes/no suggestions; options 1, 3 and 5 were chosen instead (decision 47). Worth revisiting if readers still stumble. S
- **A full plain sentence per question** ("Market expects: Putin stays in office") written from the question itself. Needs reliable rewording of thousands of titles; the generic statement ("✗ No, it won't happen") was chosen. M–L
- **Tint the open market tab too.** Declined so the open tab keeps matching the panel it belongs to (decision 51). S
- **Linear sizes on the Map** (Bitcoin as half the map). The square root was chosen so the rest stay readable (decision 32).

## Waiting on permission

- **CDS prices and trades.** DTCC's public trade tape has index CDS levels, index option trades and last traded single-name spreads (often named), but its terms forbid republishing without written permission (decision 57). With DTCC's written permission the CDS tab could add daily index levels, option volumes and "last traded at X on date Y" for single names, including an AI and tech group. L

## Noticed, not yet done

- **The colour-blind suggestions not picked (from the 20 on 28 Dec):**
  - a blue/orange palette switch in ⚙ View (7)
  - a white inner ring on up tiles in dark mode (10, mostly moot since decision 70)
  - an "N up · N down" count in words (13)
  - an up/down split when sorting, with "Rising" and "Falling" headings (14–15)
  - a dot at the end of each sparkline (16)
  - arrows sized to Map tiles (18)
  - colour-blindness filters in the browser tests (19)
  - a no-colour list view (20)

  All S except 19 (M).
- **Months on the Map view:** colour the Map's tiles by "this month so far" or by a chosen calendar month. S
- **A weeks history file.** Weeks come from the daily closes, so crypto shows about 37 weeks, not 52. A weekly file like the months one would fill the year. S

- **Longer weekly CDS history.** The CFTC archive has weekly files for 2019–2022 too (2023–2025 are missing); reading them would give a longer weekly line with a marked gap. S
- **A credit mood link to the ETFs tab.** Credit bond ETFs (HYG, LQD, JNK, EMB) move every day and are allowed data; the CDS page could show or link them as a market price stand-in. S


- **Topic icons that fit the question.** "Jensen Huang arrested by December 31, 2026?" shows a microscope (tech) icon; an arrest/legal question should get its own. S
- **Rates on phones:** fold the rates controls (Change/Curve/Real, timeframe, view, sort, group) behind a button like ⚙ View. S
- **Forex dollar-index card on phones** takes a lot of height above the tiles; a compact one-line version. S
- **Check the market-tab figures on live data** (`pulse.json` `xm`, built from `forex.json` and `rates.json`); only test data has been seen from a session. S
- **ETF scorecard:** 112 funds is enough to rank each day; it just hasn't been built. M
- **ETF Map by fund size (assets)** rather than dollars traded, if a free source appears. M
- **Stop alerts:** a browser notification when a watched coin closes past its stop. M
- **Compare with the benchmark** in the coin card (the coin's line over Bitcoin's / SPY's). M
- **Keyboard moves between tiles** (arrow keys), for people who browse without a mouse. S
- **A skeleton** (grey tiles) on a first visit while `data.json` loads; repeat visits already draw at once. S
- **Link previews with the card's answer.** ↗ Share already makes a picture of the card in the browser (decision 54), but a shared link still previews with the page's general image; building an Open Graph image per question page at deploy would make the preview show the answer too. M
- **Time zones:** show times in the visitor's zone everywhere (some lines still use UTC dates). S
