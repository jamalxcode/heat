# Decisions

Why the project works the way it does. Add new decisions at the end, and keep each one in step with the code.

## Prediction markets: how often data is fetched

*Written up on 12 Nov 2026 after the question "how many times are we getting data for the prediction markets?" The answer, worked out from the code at that point, is below.*

**Answer:** every 10 minutes, about **144 times a day**. Each fetch is one run of `.github/workflows/update-data.yml`, which runs `scripts/build-predictions.mjs` in the background (240 s timeout) while the other markets build.

### 1. One shared 10-minute cycle for every market
**Decision:** prediction markets ride the same deploy job as crypto, forex, metals and the rest, instead of having their own workflow.
- One job, one Pages deploy, one set of timers to keep alive.
- Prediction prices move faster than daily candles but slower than a live ticker. Ten minutes is fresh enough for "most traded questions", and the page says "not real-time, every 10 min".

### 2. cron-job.org starts the runs; GitHub's schedule is the backup
**Decision:** cron-job.org dispatches the workflow every 10 minutes. GitHub's own schedule (`7-59/10 * * * *`) stays on as a backup.
- GitHub's schedules proved unreliable (about 1 run in 15 actually ran).
- The workflow's concurrency group (`pages`, renamed `heat-deploy` in decision 61; `cancel-in-progress: false`) queues runs that overlap instead of running them in parallel, so the extra timer doesn't double the fetches.
- Pushes to `main` and manual runs also fetch once each.

### 3. What each venue fetches per run
| Venue | Every run (10 min) | Less often |
|---|---|---|
| Polymarket | Top 120 events by 24 h volume (changes come with the data) | Price-history backfill: up to 80 markets per run, each at most once a day |
| Kalshi | Refresh of the 120 most traded events | Full scan of 12,000+ open events **once an hour** (`KALSHI_SCAN_EVERY`, stops paging after 150 s). Daily-candle backfill: up to 40 markets per run, each at most once a day |
| PredictIt | The whole public feed in one call (top 80 kept) | — |
| Manifold | Top 100 open markets | — |
| Betfair | Politics markets by money matched (top 60) | Only runs when the `BETFAIR_*` secrets are set |

### 4. Kalshi's full list is scanned hourly, not every run
**Decision:** a full scan takes about 2–2.5 minutes and is mostly tiny local races. Scanning it every 10 minutes would use most of the job's time limit for little gain. The hourly scan finds the event list, and the runs in between refresh only the 120 most traded events.

### 5. Backfill is capped and once a day per market
**Decision:** missing daily history is filled from the venues' own past prices (Kalshi's daily candles, Polymarket's price history), but at most 80 Polymarket and 40 Kalshi markets per run, with 4 and 2 requests at a time, and each market at most once a day. The 1w / 1m changes and the popup chart fill in within the first hours without hammering the venues.

### 6. Visitors never call the venues
**Decision:** browsers only read `predictions.json` from the site. The page checks for a newer copy every 30 seconds and reloads it once it is more than the refresh interval old. Visitor traffic adds no requests to Polymarket, Kalshi, PredictIt, Manifold or Betfair.

### 7. A failure never empties a tab
**Decision:**
- A venue that fails keeps its markets from the last published file, marked stale (the tile says "⚠ not refreshed").
- If the whole build fails or times out, the last `predictions.json` is republished.
- The previous file comes in through `PREV_URL`, which also carries the daily history and Kalshi's event list between runs.

### 8. Predictions are in the hourly freshness check
**Decision:** `scripts/check-fresh.mjs` fails (and GitHub emails) when `predictions.json` hasn't been built for an hour, or when a venue has been stale for more than a day, or has an empty tab (`down`). A venue that isn't set up (`off`, Betfair without its secrets) never alerts. Before this, a prediction build that stayed stale went unnoticed, because the build republishes the last file and the job still "succeeds".

## Prediction tiles: less empty space

*12 Nov 2026, from a screenshot of the live page on a laptop: big tiles were mostly empty.*

### 9. Content stacks under the title
**Decision:** a tile's answer and chance sit right under its question, and only the footer (time left, total bet) is pushed to the bottom. Before, the answer was pinned to the bottom, so a tile stretched to match a taller neighbour showed a big hole between the question and the answer.

### 10. A 2×2 tile has to have something to fill it
**Decision:** the top few questions get a 2×2 tile only when they have a top-three race or related questions to show. A lone yes/no in that place gets a wide (2×1) tile instead (`sizes()` in `app/predictions.mjs`).

### 11. Money bet today goes in the header
**Decision:** the amount bet in the last 24 hours is a chip beside the rank ("#4 · $4.7M today"; just "$4.7M" on small tiles, with "today" in the tooltip). It's the first thing read after the rank, and the footer keeps only the time left and the total. Big tiles use smaller type (36px chance, 21px question, 40px icon instead of 54, 27 and 60).

## The whole site

*Written up on 12 Nov 2026 from the README and the commit history, so the reasons behind the older parts of the site are in one place too. The README has the full detail.*

### 12. Visitors never call the market APIs
**Decision:** every market's data is built by Node scripts in GitHub Actions and published as JSON next to the page; browsers read only those files.
- No API keys in the page, no rate limits per visitor, and every visitor sees the same numbers.
- The one exception is the crypto fallback: if `data.json` is missing or more than 45 minutes old, the page runs the same `scripts/build-data.mjs` in the browser, at most once per 10 minutes per browser, and caches the result.
- TradingView, the prediction venues and the bond sources are never contacted by a visitor's browser (TradingView only when its link is clicked).

### 13. A failing source never empties a page
**Decision:** each builder starts from the last published file (`PREV_URL`). A source that fails keeps its last data, marked late or "?"; a builder that fails or times out republishes the last good file. The hourly freshness check (`scripts/check-fresh.mjs`) then catches anything that stays stale, since the deploy itself still "succeeds".

### 14. One timer service, GitHub as backup
**Decision:** cron-job.org starts the data update (every 10 min), the scorer (daily 00:20 UTC) and the freshness check (hourly) through GitHub's API, with a fine-grained token limited to this repo (Actions read/write; it expires in September 2027 and must be renewed in all three jobs). GitHub's own schedules stay on as a backup: on their own they ran about 1 time in 15. The scorer's daily commit also stops GitHub pausing the schedules for inactivity.

### 15. One signal engine for the page, the scorer and the tuner
**Decision:** every indicator and 🚀/😢 rule lives in `signals.mjs`, imported by the page, `scripts/score.mjs` and the tuner, so what the page shows is exactly what gets scored. Changes there need the unit tests.

### 16. One page template for every market
**Decision:** `/forex/`, `/metals/`, `/energy/`, `/etfs/`, `/rates/` and `/predictions/` are made from `index.html` at deploy (`scripts/market-page.mjs`), with only the search tags, About/FAQ and source credits swapped in from `seo/`. Everything market-specific sits in one adapter per market (`app/markets.mjs`), so a fix to tiles, popups or filters reaches every page. Rates and predictions aren't price heatmaps, so they have their own drawing modules (`app/rates.mjs`, `app/predictions.mjs`) started by `main.mjs`.

### 17. Coins are matched to exchange pairs by ID, not ticker
**Decision:** each coin's USDT pair comes from CoinGecko's per-coin tickers (`data/pairs.json`, refreshed weekly), so two coins sharing a ticker, or a renamed coin (Toncoin now trades as GRAM), can't pull in the wrong price history. ✓ marks a confirmed pair, ? a ticker guess.

### 18. The scorecard is built not to fool us
**Decision:**
- **Fair figures first:** the Scorecard leads with the point-in-time days (each day judged on that day's top 100, including coins that later left it). The longer history on today's list comes second, labelled as too kind to the signals, because coins are in today's list partly because they rose.
- **Untouched holdout:** the tuner never sees the newest 90 days.
- **Hard to change settings:** new settings must win at least 2 of 3 walk-forward periods and do better on average, a signal needs t ≥ 2.5 to be switched on, and new signal settings must also hold on the fair days (none adopted until there are 60 of them).
- **Costs shown:** results also appear after an estimated round-trip cost (about 0.2% crypto, 0.05% forex).
- **Honest wording:** the emoji describe conditions, not predictions, and each one is small and grey until the Scorecard shows its signal works (`provenSignals`).

### 19. Real jumps stay in the forex record
**Decision:** jumps in official ECB rates (the lira crises, the franc in 2015) really happened, so they stay in the scoring; leaving them out would make the record look calmer than reality. Jumps in the community feed may be data glitches, so those days are left out. Pegged currencies, IRR and SYP are never scored.

### 20. A scorecard needs enough assets
**Decision:** the scorecard ranks assets against each other each day and needs at least ten, so metals (4) and energy (6) have none. ETFs have enough but no scorecard yet. These pages use the crypto signal settings.

### 21. Fresh or official, otherwise left out
**Decision:** a price that can't be shown fresh, or a source whose terms don't allow republishing, is left out rather than shown late or borrowed.
- Energy shows only benchmarks with a free quote about 10 minutes behind (Urals, Dubai, JKM and others come from paid agencies).
- Rates use official sources only, once a business day; live yields exist only on feeds that may not be republished.
- Gulf pump prices and Gulf yield curves have no data feed; Morocco's site refuses GitHub's servers; copper has no free public-domain feed.

### 22. Colour that everyone reads the same
**Decision:** blue is up and red is down on every price page (a soft grey for flat), so nothing reads as a party or as "good/bad". Where colour carries meaning on its own (rates readings, prediction chances) it also comes with a shape or type style and stays colour-blind safe: one blue hue stepping in lightness on predictions, arrows and pills on rates.

### 23. A deploy can't serve a page with old or missing scripts
**Decision:** the deploy appends `?v=<commit>` to every module import, so a browser never mixes an old cached script with a new page. Files are copied into the site from an explicit list, and `tests/deploy.test.mjs` checks every imported module is on it: a missing copy (`scripts/build-forex.mjs`, for the dollar index bar) once broke every page.

### 24. The popup never gets in the way
**Decision:** the coin popup fits a 13-inch screen (720px, two columns), opens only when the mouse rests on a tile for about 0.7 s (or at once from the ⓘ), opens on the side the mouse came from, stays open while the mouse heads into it, and pins on click. Phones get a bottom sheet. Both are covered by the browser tests.

### 25. Self-hosted, with one counter
**Decision:** the Inter font is served from the site (no calls to Google). The only third-party script is the shared GoatCounter counter (`salacompany.goatcounter.com`), the same snippet as the other sala.company sites; market pages inherit it from `index.html`.

### 26. A tiny file for other sites
**Decision:** go.sala.company's live strip reads `pulse.json` (a handful of headline prices, well under 1 KB, built at the end of each deploy by `scripts/pulse.mjs`) instead of downloading `data.json`. A missing file or coin is left out, never guessed.

## Working on the repo

*12 Nov 2026, from the conversation that started this round of improvements.*

### 27. Plain words in page text, code and docs
**Decision:** the scorecard and rates text now say today's list "makes the signals look better", is "too kind to the signals" or leaves "a bias in the signals' favour", and that a yield gap was "less steep". The old single word for these could be misread, and plain words say the same thing more clearly. New text should keep to plain wording like this (commit `eff47e3`).

### 28. Branch first, merge when both test suites pass
**Decision:** work happens on a branch (a Claude session uses its own `claude/...` branch). Unit and browser tests run on every push to any branch; the branch is merged into `main` only when both pass, because a push to `main` deploys live. Pull `main` first: the scorer commits to it every day.

### 29. Docs move with the code
**Decision:** a change that alters behaviour also updates the README, a decision here when there's a "why" worth keeping, and `docs/rebuild-prompts.md` when it adds a feature, so the project can still be rebuilt from the prompts in order.

## At a glance

*13 Nov 2026, from a critique of the site as a first-time visitor sees it (laptop and phone screenshots): the data was all there, but a visitor had to work out the story; on a phone the controls filled most of the first screen, and the warning covered the header.*

### 30. Every price page leads with a headline
**Decision:** a line above the tiles gives the typical move, how many rose and fell (with a bar of the split) and the biggest gain and drop. On crypto the move is weighted by market cap, like a market index; elsewhere it's the **median**, because an equal-weight average was dragged by a single outlier (one currency's devaluation moved "the average" more than the other 47 together). It describes what's shown, so a filter narrows it, and ETF group headings carry their own average.

### 31. The market switch carries each market's figure
**Decision:** each market's tab shows its headline move (Bitcoin, the dollar index, gold, Brent, SPY, the US 10-year in bp), so every page doubles as a cross-market glance. The figures come from a separate `xm` field in `pulse.json`, built at the end of the deploy from the files just made: no page downloads another page's data, and `items`, which go.sala.company reads, is unchanged. Predictions have no single figure, so their tab has none.

### 32. Map sizes by the square root
**Decision:** crypto and ETFs get a Map view where area follows market cap (crypto) or dollars traded a day (ETFs; there's no free AUM feed). Linear sizes would give Bitcoin about half the map and leave most coins as unreadable slivers, so area follows the **square root**, as on the predictions money map; the order by size is kept and the note under the map says so. Forex, metals and energy have nothing meaningful to size by, so they don't offer it. The treemap layout moved to `app/treemap.mjs`, shared with the money map.

### 33. Narrower "flat" band
**Decision:** the grey middle of the colour scale was wide enough (±1% a day for crypto, ±0.5% for ETFs) that on a calm day most tiles were grey and the colour said nothing. The first step is now about half as wide on crypto, metals, energy, ETFs and rates; the outer steps are unchanged, so big days look the same as before. Forex already used ±0.1% and stays.

### 34. A week's line on heatmap tiles
**Decision:** heatmap tiles show the last week's closes as a small line in the tile's own ink, so a −1% day inside a strong week reads differently from one in a slide, without opening the card. Detailed tiles already carry the trend rows, so they don't.

### 35. The warning sits above the page, not on it
**Decision:** the work-in-progress notice is a slim line at the top of the page instead of a floating card over the header (which hid the refresh time and the market switch on every first visit, and most of a phone screen). It still appears on a first visit and 30 days after it's dismissed; "More" and ⚠ WIP show the full text.

### 36. Phones: data before controls
**Decision:** on a phone the market switch and a ⚙ View button replace the rows of controls (timeframe, view, tile style, filters, Reset, the stablecoin box and How to read open below the button, which shows a badge when something differs from the default). The countdown, refresh, link and theme buttons fold away. Goal, checked by a browser test: the first tiles start in the top third of the screen (they started three quarters down).

### 37. Rates: the yield first, the rest on demand
**Decision:** a rate card leads with the 10-year yield, its move and the curve reading. The real yield, inflation, the risk rank and the gap to the benchmark moved to the popup and the table; a card keeps only what's unusual: **▲ High risk**, or a yield below inflation (from −0.05%, so rounding to "−0.0%" doesn't count). A column chart above the cards, highest yield first, shows every market's level at once.

### 38. Predictions: one news strip
**Decision:** Today, Since your last visit and Just decided were three stacked sections above the board; they're now one row of small cards (a sideways swipe when they don't fit), so the board starts in the top half of a laptop screen. On the palest tiles only the answer and its chance fade; the question stays at full strength.

### 39. UI changes are checked in the preview, at two sizes and in both themes
**Decision:** a Claude cloud session can't reach heat.sala.company or download the deploy's files (the network blocks both), so a UI change is checked in the local preview (`npm run dev`, deterministic test data) with screenshots on a laptop (1440×900) and a phone, in light and dark mode, and measured where it matters (where the first tile starts, no sideways scroll), before it's merged. Each new part gets a browser test. The limit: test data isn't live data, so a change that depends on the shape of real data (the market-switch figures read `forex.json` and `rates.json` through `pulse.json`) is confirmed on the live site after the deploy.

## The next click

*13 Nov 2026, from a second critique: the first screen was in good shape, but the next click (the coin card, the table, the scorecard) still left the reading to the visitor, and the price pages lacked basics the predictions page already had.*

### 40. The coin card says what it sees
**Decision:** the card's first line puts the readings into words (trend, a recent cross, RSI zone, a big 30-day move, the year range, a stop that's near or crossed, a volume surge), like the prediction card's answer-first line. It only restates what the card already shows below, so it adds no new judgement; the scorecard still says whether any of it predicts anything.

### 41. The year range, named by the history there is
**Decision:** where the price sits between its lowest and highest close over the last 365 days is shown as a bar in the card, a row on detailed tiles and a table column. Crypto's `data.json` keeps 260 daily closes, so its span is about 9 months; the label says "9-month range" rather than claiming a year, and "1-year" only where the history covers it.

### 42. Search and a watchlist on the price pages
**Decision:** a search box (and the `/` key) filters by symbol or name across the grid, map and table, and ☆ Watch pins items to a row at the top of the grid. Both already existed on the predictions page; 100 coins or 112 ETFs are too many to scan. The watchlist lives in this browser only (`hm.watch.<market>`), one list per market, and pinned items leave their usual place rather than appearing twice.

### 43. The scorecard view drops the price controls
**Decision:** the filters, colour scale, timeframe and search do nothing in the Scorecard view, so they're hidden there and the view opens on its answer.

### 44. A repeat visit draws the last copy first
**Decision:** each successful load keeps a copy of the market's file in this browser (`hm.last.<market>`, only under 3 MB of text, used only if under a day old), and the next visit draws it at once, says it's showing last visit's prices, and swaps in the fresh file when it arrives. The refresh line shows the copy's own time, so it never passes old prices off as new. Any storage error just means no instant draw. The next refresh is still timed from the build, not from the copy.

### 45. Chart labels: the stops win
**Decision:** when a stop sits near the price, its label overprinted the price-scale number (and the other stop's label). The stop labels are now pushed at least 11px apart and any scale number within 11px of one is left out: the stop is the more useful number there.

### 46. The open View panel never runs off a phone screen
**Decision:** everything in the phone's ⚙ View panel (search included) is held to the panel's width, and the browser test checks nothing runs past its edge.

## Prediction tiles: which answer is winning

*13 Nov 2026, from a live tile: "Putin out as President of Russia by June 30, 2027? · Almost certain · No, it won’t · 92%". Readers couldn't tell whether the market expected Putin out or not.*

### 47. Yes/no as a statement, a labelled chance and a two-sided bar
**Decision:** three problems stacked up: the verdict word ("Almost certain") described the No side but read as describing the event; "No, it won't" answered a positively worded question, so it had to be reversed in the head; and "92%" didn't say what it was a chance of. Now a yes/no answer reads as the market's expectation ("Market expects · ✗ No, it won't happen"), with a ✓ / ✗ mark so it doesn't rely on colour, the number says it's a chance ("92% chance"), and a bar names both sides ("Yes 8% · No 92%", the likelier one bold and filled; the Yes side is 3px thicker, so the question's own side stands out whichever way the market leans). Under 60% the heading says "Too close to call · leaning" rather than claiming an expectation. Small tiles and one-line places (news strip, money map, table, page title) use the short form "✗ Won't happen 92%". Ladder steps written into the question ("by June 30, 2027?") are yes/no and read the same. Who-wins questions and number ladders keep their verdict words, since there the verdict describes a named answer. The static question pages follow ("The market expects: ✗ No, it won't happen 92% chance", with "Yes 8% · No 92%" under it).

### 48. A decided yes/no reads as a result
**Decision:** in the "Decided or waiting for the result" row and on the Just decided cards, a yes/no shows "✓ Yes" or "✗ No", not "✓ Yes, it will happen": a forecast's wording on a settled question reads as if it were still open. Open questions keep the statement, the "chance" label and the Yes/No bar (decision 47).

### 49. Visual changes come from the reader's own screenshots
**Decision:** the last rounds of prediction-tile changes started from the user's screenshots of the live site (the Putin tile; then the bar's thickness). A change is checked against the same tiles in the local preview, laptop and phone, light and dark, before it's merged, and its wording is checked on every tile size: the full yes/no sentence was cut off on small tiles, so they got the short form.

### 50. The market switch is a row of folder tabs
**Decision:** the seven markets were a small segmented switch inside the controls row, easy to miss as the way to other pages. They're now folder tabs on a row of their own above the controls (15px, bold on the open page): the open tab is the panel's own colour with a flame-coloured strip on top and no line underneath, so it reads as the folder the controls belong to; the others sit behind it and lift on hover. Rates and predictions, which have no controls panel, show the tabs on a shelf line. On phones the tabs scroll sideways and ⚙ View moves to the right of the colour-key line, so there's no empty panel. The cost is a row of height: on a 13-inch laptop the first tiles now start at about 38% of the screen instead of under a third (the browser test allows 40%); on phones they still start in the top third.

### 51. Tabs take their market's colour
**Decision:** each tab is filled with a lighter shade of its headline figure's colour (about 30% of the chip's colour mixed into the panel colour, so the chip stays the stronger one) and outlined 2px in a darker shade, so the row shows at a glance which markets are up or down before any click. The open tab keeps the panel's colour and the flame strip, so it still reads as the open folder joined to the panel; Predictions and any market whose figure is missing stay neutral. In dark mode the shades mix into the dark panel colour, and the text stays dark on light fills and light on dark ones.

### 52. Visual changes: options first, then a yes before code
**Decision:** for a change to how something looks, the working pattern that emerged is: the user shows a screenshot of the live site, Claude proposes a few concrete options (with how each would read), the user picks or combines them (yes/no tiles: options 1, 3 and 5), and Claude says exactly what it will do and waits for a yes when asked to (the tab colours) before coding. Choices that change the agreed design (the open tab keeping the panel's colour, the laptop limit moving to 40% for the bigger tabs) are said up front, not discovered after the merge.

### 53. Rules, lessons and ideas get their own files
**Decision:** the README had grown into a 60 KB reference, and the reasons were spread over 50+ decisions. Data rules now live in `docs/BUSINESS-RULES.md`, look-and-behaviour rules in `docs/INTERFACE-RULES.md`, mistakes worth remembering in `docs/LESSONS.md`, unbuilt ideas in `docs/DESIGN-IDEAS.md` and the Nov 2026 session in `docs/CONVERSATION.md`. The README opens as a short, friendly tour (what each tab is, five things to try, what's new, where the docs are) and keeps the full reference below "The details". The rules files point back to the decisions by number, so a reason is written once.

### 54. Sharing goes through the visitor's own apps
**Decision:** each card (coin or price, prediction, bond market) has ↗ Share: the phone's share sheet where there is one, plus plain links for WhatsApp, Telegram, X and email, Copy text and Save image. The page sends nothing itself and needs no keys or accounts: the links (`wa.me`, `t.me/share`, the X intent, `mailto:`) just open the visitor's app with a message and a link that opens that exact card. The picture is drawn in the browser on a canvas (1200×630, the card's heat colour, "Not financial advice" on it) and is attached to the share sheet where the browser accepts files. Messages say what the card says, in its own words (the yes/no wording of decision 47; a coin's first three readings), and always end with the site and "not financial advice". The download click is dispatched without bubbling, because a bubbling click reached the page's "click outside closes the card" handler and closed the card after every save.

### 55. A shared message leads with the question and says what the link opens
**Decision:** a link pasted on its own (`…/predictions/?m=pm%3Awill-anthropics-valuation-hit-by-december-31`) says little, and the phone's share sheet made it worse: given a separate `url` or a picture, apps such as WhatsApp kept only that and dropped the question. Every share and every card's 🔗 Copy link now sends one text: the question or name first, what the card says next, then "👉" with what the link opens ("Live odds from every venue, updated every 10 min", "Live price, chart, signals and suggested stops", "Live yield curve and its history") and the link, then "Not financial advice." The share sheet gets that text only, no separate url or picture (Save image is there for the picture; this replaces the picture attachment of decision 54). The ":" in a prediction id stays readable in the link (`?m=pm:fed`). The header's 🔗 Link still copies the bare address of the whole view.

### 56. On detailed tiles the price is bigger than the change
**Decision:** on detailed tiles the change was 16px and the price 12px, so the price was easy to miss. The price is now 18px and bold, 2px bigger than the change, which stays large at 16px (on phones 16.5px and 14.5px). The colour-filled heatmap tiles keep the change as the big number, since their colour is the change. The cost is room for the name on narrow tiles: it's shortened sooner.

### 57. The CDS tab shows market size from the BIS, not prices
*8 Dec 2026, from the request for a CDS tab in six groups (sovereign; financial, non-financial and AI/tech single names; index CDS; index options) and a check of the free sources first.*

**Decision:** before building, the sources were checked from a GitHub runner (this session's network can't reach them). DTCC's public trade reports (CFTC and SEC) are rich: on one day, 1,593 index and index-option trade records (CDX IG 445, CDX HY 390, iTraxx Europe 214, Crossover 144, 198 index options) and 1,116 single-name ones, mostly with the reference entity named (Argentina, Turkey, CoreWeave, Nvidia, Oracle…). But DTCC's terms of use forbid copying, republishing, redistributing or compiling the content into a database without written permission; ICE Trade Vault's terms allow only personal, non-commercial use and forbid data gathering by robots; CME's site refuses GitHub's servers. Under the site's rule of leaving out what may not be republished (decision 21), none is used. The BIS OTC derivatives statistics are marked free to republish and match most of the groups: single-name CDS on sovereigns, financial firms and non-financial firms, index products, and credit options (all credit options together, labelled as a stand-in for index options). There is no industry breakdown, so **AI and tech** stays on the page as a greyed card that says why, rather than disappearing. The figures are notional amounts outstanding, net-net where the BIS gives them, half-yearly with a five-month lag; the page says "market size, not prices" in its banner, its refresh line and its About text. If DTCC grants written permission, the trade data could add index levels and last traded spreads later (docs/DESIGN-IDEAS.md).

### 58. On phones the open tab is always in view
**Decision:** the market tabs scroll sideways on a phone, and with eight of them the open page's tab (CDS, Predictions) sat off-screen. On load the row scrolls so the open tab is in the middle (or as far as it goes), and again once the tabs' figures arrive, since they widen the tabs. An empty spacer after the last tab gives the scroll room the row's end padding doesn't; without it the last tab overhung the edge by 2px. A browser test checks the open tab is fully in view on every page.

### 59. Fresher CDS figures from public-domain sources: CFTC weekly, OFR daily
*8 Dec 2026: "we don't need real time, even if updated daily, let's use what's available."*

**Decision:** more sources were checked from a runner. The **CFTC Weekly Swaps Report** is US government work, stated public domain ("may be freely distributed and copied", with acknowledgement): weekly credit swaps outstanding (index CDS, tranches, credit swaptions, total return swaps reported to US swap data repositories), by region and grade, plus each week's dollar volume and trade count. Its pages show the last five weeks, so the history is kept in the published `cds.json` and grows each week, and the first run read the archive's Excel files from the last 13 months (the archive has gaps, 2023–2025 missing). Single-name CDS go to the SEC, not the CFTC, so the weekly card is index CDS only and says so. The **OFR Financial Stress Index** (US Treasury) is a daily CSV since 2000 whose "Credit" column measures how far credit spreads are from normal; it is shown as **credit stress**, built from spreads, not CDS prices, and the page says so. Left out: **ISDA SwapsInfo** (its terms forbid automated access and republishing) and DTCC's weekly reports (no longer on its site; same terms as decision 57). The two fresh cards sit above the half-yearly groups under "This week"; each part of `cds.json` refetches on its own schedule (BIS and CFTC daily, OFR every 6 hours) and keeps its last copy when its source fails, so one source's outage doesn't stop the others; with no copy at all the deploy republishes the last file. The tab still showed the whole market's six-month change (changed in decision 60).

### 60. The CDS tab shows the daily credit stress
*8 Dec 2026: "make the CDS tab show the daily credit stress."*

**Decision:** the tab's figure was the whole CDS market's six-month change, which moves twice a year, so the tab sat on the same colour for months. It now shows the credit stress level itself (e.g. −0.81), with no % sign because it is a level, not a change. Its colour uses the CDS card's steps (0.25, 0.5, 1, 2) with the sign turned round: above 0 (stressed) is the red side, below 0 (calm) the blue side. The hover title says "Credit stress −0.81 on 3 Dec, 0 is normal". `pulse.json` carries it as `level`; if `cds.json` has no stress copy yet, the tab falls back to the six-month change.

### 61. A deploy stuck at the Pages gate: rename the concurrency group
*23 Dec 2026: "prices have been stuck since 19 Dec, fix it."*

**What happened:** the 07:01 UTC run on 19 Dec reached the `github-pages` environment gate and stayed there as "waiting", with no reviewers and no wait timer: a GitHub-side glitch. Because the workflow allows one run at a time in its concurrency group and keeps only the newest waiting run, every run after it was queued and then cancelled by the next one, so nothing built or deployed for four days. The live JSON files stopped at 19 Dec (the in-browser fallback kept crypto prices fresh only for visitors whose browser rebuilt `data.json` itself).

**Decision:** the stuck run can't be cancelled, force-cancelled, rejected or deleted with the session's access ("Cannot cancel a workflow run that has not been queued yet"), so the group was renamed from `pages` to `heat-deploy`. New runs no longer queue behind the dead one; one-at-a-time deploys are kept. If it happens again, rename the group again (or cancel the stuck run from GitHub's Actions page when it allows it). The hourly freshness check is what shows it: a run of cancelled "Update heatmap data" runs with one "waiting" run means this.

### 62. Rates: the last five weekdays are always asked for (India lagged)
*26 Dec 2026: "the rates are several days old, review why and fix it."*

**What happened:** India (FBIL, one file per day) and China (ChinaBond) keep their history in `rates.json` and ask only for missing days. A day counted as held when any of the three days before it was held, so holidays aren't asked for again on every run. But that also hid each new day until it was four days old, and India showed 22 Dec while FBIL had 23 and 24 Dec. The other old dates on 26 Dec came from the sources: the Bank of England had blank gilt yields after 17 Dec, the RBA's table had not moved past 16 Dec, the SNB is monthly, and 24–25 Dec were holidays for most of the European sources.

**Decision:** each run also asks for the last five weekdays that aren't held exactly (`recentMissing`). A holiday costs a request or two per refetch, every 3 hours, until it is more than a week old.

### 63. China from the OECD, monthly, while ChinaBond can't be reached
*26 Dec 2026: "find another source for China yields", then "Use OECD monthly".*

**What happened:** ChinaBond's data address stopped answering GitHub's servers (its web page still loads; requests time out after 45 s), so China dropped off the rates page. Checked from a runner: chinamoney.com.cn (CFETS) answers quickly with the full daily curve, but its legal statement and market-data rules forbid copying, storing, publishing or scraping its data without written permission; Eastmoney resells data and has no reuse grant; the OECD's monthly long-term interest rate for China works and may be reused with credit.

**Decision:** while China's daily curve is missing, the OECD's monthly figure (the 10-year yield, monthly average, about two months behind) goes in the monthly row, labelled as OECD, with no curve, Germany gap or risk tag. If the OECD fails, the last figures stay, marked. If ChinaBond answers again, the daily card comes back and the monthly one goes. Written permission from CFETS or ChinaBond (dataservice@chinabond.com.cn) would allow a daily source again (decision 21).

The OECD's service answers 500 to GitHub's servers for spells (the first refetch after release got three 500s; ten minutes later every request worked), so while China is in neither row the OECD is asked again on every run, between the 3-hourly full refetches.

### 64. EU fuel: the bulletin's date became text; a failing source is retried after an hour
*26 Dec 2026: "review all pulls, and see that they are up to date for all data."*

**What happened:** the EU Weekly Oil Bulletin's "latest prices" file keeps its address (and an old file name, "2026-09-21"), but its date cell changed from an Excel day number to the text "2026-12-21". The reader found no date, called the file unreadable, and the 27 EU countries dropped off the fuel page; the UK and US rows carried on.

**Decision:** the reader takes the date as a number or as text (2026-12-21 or 21/12/2026). And a fuel file with a source missing or failing is refetched after an hour instead of the usual six, so a fix or a source coming back shows sooner. The review of every other source that day found them current: crypto live; forex, energy and ETFs to 24 Dec and metals to 25 Dec (markets shut for Christmas); predictions live; CDS weekly and stress within their limits; rates as in decisions 62–63 (the UK, Australia and Switzerland late at their sources).

### 65. Stale-data alerts, and a slimmer, calmer page
*26 Dec 2026: a critique of the site, then "do 1 (make it an email alert also) 2 3A 4 5 6 7".*

**What happened:** prices froze from 19 to 23 Dec (decision 61). The hourly freshness check failed 80 times, but nobody was told: a failing scheduled run only shows in the Actions list. The page also kept showing old prices with a small "running late" note. Separately, the critique found the header crowded, phone tabs scrolling sideways with two and a half visible, CDS market-size cards in alarming red for a market that merely shrank, cut-off names ("United Sta…"), and faded sub-$1k prediction markets taking board space.

**Decision:**
- **Alerts.** `freshness.yml` opens a GitHub issue "Site data is stale" when the check fails **twice in a row**, so a single blip stays quiet. GitHub emails the owner about the new issue. When the check passes again, it closes the issue with a recovery comment. If the repo secret `NTFY_TOPIC` is set, it also pushes to that ntfy.sh channel, and with `ALERT_EMAIL` set ntfy emails that address too. The email address is a secret, not in the workflow: the repo is public.
- **Stale warning on every tab.** When a page's file is an hour or more old, the refresh line turns amber and says "⚠ Updates are delayed: this is the data of <day, time>" (`lateNote` in `app/core.mjs`). This applies to the price pages, rates, CDS and predictions. Files are rebuilt every 10 minutes, so an hour means the updates have stalled.
- **Header.**
  - The ⚠ WIP button became a small "Beta" badge beside the title, which reopens the warning.
  - The theme button is a ◐/☀/☾ icon whose label names the theme.
  - The refresh time and the data credit run as one line of text.
- **Phone tabs:** two rows of four compact tabs, so every market is in view. The figure chip is dropped on phones; the tab keeps its colour, and the figure stays in its title.
- **CDS:** market-size cards (by group, and the weekly amount) are neutral grey: a market growing or shrinking isn't good or bad news. Only credit stress keeps red/blue, because above 0 means danger. AI and tech, which has no figure, is a line under the cards instead of an "n/a" card.
- **Truncation:**
  - Rates cards use short names on phones (US, UK).
  - The 10-year column chart wraps onto a second row on phones instead of scrolling.
  - Colour-key chips don't break ("≤ −40").
  - Prediction titles get a third line and the full title on hover.
- **Predictions:** markets with under $1k of interest fold into "Small markets" under the board, closed by default and remembered. Their ranks count on from the board, they are no longer faded there, and a search still shows everything in place.
- **Small items:**
  - "Biggest moves first" on the price pages orders tiles by the size of their move on the chosen timeframe.
  - The About text shows its first paragraph and "Read more". The rest stays in the page, hidden rather than removed, for search engines.

### 66. Months: a month-by-month grid in every price card
*28 Dec 2026: a screenshot of a "Bitcoin monthly returns" table: "can we have it as an extra view following P&F, give me 10 suggestions", then "do all".*

**What happened:** a card holds only about 9 months of daily closes for crypto (2 years for ETFs), too short for a table by year. The sources the site already uses give monthly candles going back years.

**Decision:**
- **The data.** `scripts/build-months.mjs` writes `months/<market>.json` once a day: monthly open, high, low and close for up to 10 years.
  - Crypto: the coin's own exchange (Binance, then OKX, then MEXC).
  - ETFs and energy: Yahoo monthly bars. A futures month Yahoo leaves without a close is filled from the daily file.
  - Metals: Yahoo's COMEX/NYMEX front-month futures, a close stand-in for spot over a month.
  - Forex: the ECB through Frankfurter. An asset with none (stablecoins, Gulf currencies) gets months built from its daily closes, and the card says so.
  - Completed months never change, so the page adds the live price to the current month instead of the file being refetched every 10 minutes. The first real run took 22 s.
- **The grid.**
  - Laptop: years as rows, plus a Year column.
  - Phone: months as rows with the last three years. "All years" opens the full grid, scrolling inside the card.
  - Colours are the site's blue and red, with the month's steps (the 30-day bins), and an arrow in every cell.
- **Honest averages.**
  - An Average row with "years up" and a Median row, because one huge year skews an average.
  - The current month is dashed and left out of the averages.
  - A calendar check per card and on the scorecard: "up most years, so up again" against guessing "up" every time. On the fixtures it does worse; past months don't predict the next one.
- **Also:**
  - A clicked month shows its open, high, low, close, biggest day and a TradingView monthly link.
  - A Weeks mode shows 52 squares from the daily closes.
  - The market's own grid sits under the summary line: equal weight; today's top 10 for crypto, all assets elsewhere. It says that today's members leave out those that fell off.
  - Rates get a Months tab in basis points from the 10-year yield.

### 67. The CFTC weekly check allows a month
*28 Dec 2026: the new stale-data alert (decision 65) fired for the CDS page's "latest CFTC week".*

**What happened:** the CFTC's own Weekly Swaps Report still showed 4 December on 28 December (checked from a runner): its releases slip over the holidays. The site had the newest week there was, but the check allowed only 24 days.

**Decision:** allow 31 days. A month without a new week still alerts.

### 68. Up and down without colour
*28 Dec 2026: "the map is good, but lets have it more color blind friendly and obvious if something goes up and down", 20 suggestions, then "do 1 2 3 4 5 6 8 9 11 12 17".*

**Decision:** every coloured move also shows its direction by shape. This is CSS on the existing colour classes (h±n, q±n), so every page follows:
- Up: ▲ before the figure, a darker edge, a dark top-right corner, and the tile leans 0.6° up.
- Down: ▼, a lighter edge, light diagonal stripes, a light bottom-right corner, and the tile leans 0.6° down.
- Flat (the grey band): none of these. In the Months grid, a flat cell gets a sign instead of an arrow.
- The sign is in heavier type, and is a true minus.
- **The colours:**
  - In light mode, down now stays light and turns warmer (pink to orange) as the fall grows, while up gets darker. A big rise and a big fall look different in grey too.
  - In dark mode, down turns from deep red to orange.
  - The old near-black red for a crash is gone.
- **Where it doesn't apply:** rates coloured by the curve or the real yield, and the CDS stress card, are levels, not moves (`.nodir`).
- **Small adjustments:**
  - The map's packed tiles get edges, stripes and arrows, but no lean or corner.
  - Stop markers on heatmap tiles moved to the top-left corner.
  - Phones drop the arrows in the summary line to keep it at two lines.
- **Words:** hover text and screen-reader labels say "up 3.02% in 24h", "down …" or "about flat".
- **The key:** the colour key shows the same marks, and "How to read" explains them.

### 69. A pinned card moves with the page; the rates Months tab reads like a phone
*28 Dec 2026: screenshots of the rates popup's Months tab: "it needs cleaning up, there is overlap, and when you scroll up or down, the pop out stays where it is".*

**What happened:** the rates popup is two cards wide. The 14-column grid was squeezed into it, so the years, "Average", "Median" and the "7/10" counts ran into each other. Separately, a pinned card stayed fixed on the screen while the page scrolled under it.

**Decision:**
- **The Months tab on rates:**
  - It shows months as rows with the last three years, like a phone.
  - "All years" opens the full grid, which scrolls sideways inside the card.
  - That tab can be as tall as the window.
- **Every month grid:** the full grid never gets narrower than 700 px. A narrow box scrolls it instead of overlapping the cells.
- **Scrolling:** on a laptop, a pinned card moves with the page until it reaches the window's edge, then waits there, so it is never half off the screen. Phones keep the bottom sheet.

### 70. Dark mode uses the light-mode colour scale
*29 Dec 2026: an iPhone (dark mode) Months grid next to a laptop (light mode) one: "the months view on the iPhone are not correct when compared to web browser view". The numbers matched; the colours ran the other way round. Then "Match light mode".*

**What happened:** dark mode ran its scale from deep (small moves) to bright (big moves), so flat coins wouldn't glare on the black page. Light mode makes big rises the darkest blue. So the same month looked strongest in one mode and weakest in the other.

**Decision:**
- **The colours:** dark mode uses exactly the light-mode colours for every move: pale to dark navy for rises, pale pink to orange for falls.
- **Flat:** only flat changes, to a dark grey that doesn't glare.
- **The trade-off:** small moves are pale and stand out more on a black page.
- **The phone's Months table:** its Average column now says it covers all years, not just the three shown beside it.

This replaces the dark-mode part of decision 68.
