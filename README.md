# 🔥 heat.sala.company

**Live: https://heat.sala.company** · free · no sign-up · updated every 10 minutes · not financial advice

Eight markets, one glance. Heat paints every market it can find free, honest numbers for as a wall of colour, **blue when things rise and red when they fall**, and then does something most heatmaps don't: it **checks its own homework**. Every night a scorecard asks whether yesterday's 🚀 and 😢 on the crypto and forex pages were actually right, and it says so in plain words, even when the answer is "not really".

> ⚠️ **Work in progress. Use at your own risk.** Data can be late, wrong or missing, and nothing here is financial advice. Prices are **not real-time**: they refresh every 10 minutes.

## 🗺️ The tour

Pick a folder tab at the top of any page. Each tab carries its market's move of the day and is tinted to match, so the row tells you where the action is before you click.

| Tab | What you get |
|---|---|
| 🪙 **[Crypto](https://heat.sala.company/)** | The top 100 coins, stablecoins and wrapped copies left out. RSI, moving-average trend, point & figure, momentum, relative strength, volume and suggested stop-losses, plus the nightly **Scorecard** |
| 💱 **[Forex](https://heat.sala.company/forex/)** | 48 currencies against the US dollar from official ECB rates, with a home-made US Dollar Index computed from six of them, and its own Scorecard |
| 🥇 **[Metals](https://heat.sala.company/metals/)** | Gold, silver, platinum and palladium, each cross-checked against a second source every day, next to tokenized gold and Bitcoin |
| 🛢️ **[Energy](https://heat.sala.company/energy/)** | Oil, diesel, gasoline and gas futures, and weekly pump prices for the US, UK and all 27 EU countries |
| 📊 **[ETFs](https://heat.sala.company/etfs/)** | 112 US stock ETFs, one fund per index, grouped into the market, sectors, themes and countries |
| 🛡️ **[CDS](https://heat.sala.company/cds/)** | Daily credit stress and the weekly index CDS count on top, then how big each corner of the credit default swap market is: sovereign, financial and non-financial single names, index CDS and index options, from the BIS's free half-yearly figures. Not CDS prices (those are paid data) |
| 📈 **[Rates](https://heat.sala.company/rates/)** | Official government bond yield curves for 14 markets: which are inverted, which pay more than inflation, which look risky against their own history |
| 🎯 **[Predictions](https://heat.sala.company/predictions/)** | The most traded questions on Polymarket, Kalshi, PredictIt, Manifold and Betfair, with the same question matched across venues |

## 👀 Six things worth trying

1. **Read the headline.** Above the tiles, one line tells you how the market did (weighted by market cap on crypto, the median elsewhere), how many rose and fell, and the best and worst. Click either to open its card.
2. **Rest your mouse on a tile.** A card opens with the story in words first ("▲ Strong uptrend · overbought (RSI 88) · near its short stop"), then the chart, the year range and the suggested stops. Tap on a phone.
3. **Switch to Map.** On crypto and ETFs, Map sizes every tile by market cap or trading volume, so you see what moved *and* how much of the market moved with it.
4. **Press `/` and type.** Search filters the tiles, map and table as you type. Then hit **☆ Watch** in a card to pin your favourites to the top, remembered for next time.
5. **Share a card.** Spotted a wild prediction or a coin on a tear? **↗ Share** in any card sends it to WhatsApp, Telegram, X or email with a link that opens that exact card, or saves it as a picture to post anywhere. On a phone, **📲 Share…** opens your phone's own share sheet. Every message leads with the question, then a line saying what the link opens.
6. **Ask the Scorecard.** It opens on one question, "Do the signals work?", answered honestly on fair, point-in-time data, with trading costs included.

## ✨ What's new (Nov 2026)

Three rounds of polish, each started from a critique of the live pages:

- **A CDS tab**: daily credit stress (US Treasury's OFR) and index CDS reported to US regulators each week (CFTC), then the credit default swap market by group (sovereign, financials, non-financial, AI and tech, index CDS, index options), sized from the BIS's free half-yearly statistics, with each group's history since 2004.
- **Folder tabs** for the eight markets, each tinted with its move of the day; the open one joins the panel below like a real folder.
- **A headline** above every price page, and a **week's trend line** on every heatmap tile.
- **Map view**, **search**, a **☆ watchlist** and **instant repeat visits** (your last view is drawn at once, then refreshed).
- **Coin cards that talk:** a first line in plain words, a year-range bar, and chart labels that no longer trip over each other.
- **↗ Share any card** (coin, prediction or bond market) to WhatsApp, Telegram, X, email or your phone's share sheet, as a message, a link and a picture.
- **Prediction tiles that can't be misread:** "Market expects · ✗ No, it won't happen · 92% chance", with a bar naming both sides (the Yes side a touch thicker).
- **Rates** lead with the yield, with a chart of every country's 10-year yield above the cards; **phones** put the data first, with the controls behind ⚙ View.
- A slim warning line instead of a pop-up, a narrower grey band so calm days still show colour, and plenty of small fixes.

## 📚 The docs shelf

| File | Read it when you want… |
|---|---|
| [`docs/DECISIONS.md`](docs/DECISIONS.md) | the *why* behind everything, numbered (60 so far) |
| [`docs/BUSINESS-RULES.md`](docs/BUSINESS-RULES.md) | every data rule and threshold: sources, timing, signals, stops, scoring, predictions |
| [`docs/INTERFACE-RULES.md`](docs/INTERFACE-RULES.md) | how the site looks, reads and behaves, and how a visual change is made |
| [`docs/LESSONS.md`](docs/LESSONS.md) | the mistakes that taught us something |
| [`docs/DESIGN-IDEAS.md`](docs/DESIGN-IDEAS.md) | ideas raised but not built (yet) |
| [`docs/CONVERSATION.md`](docs/CONVERSATION.md) | the Nov–Dec 2026 Claude Code session, step by step |
| [`docs/rebuild-prompts.md`](docs/rebuild-prompts.md) | the prompts, in order, that rebuild the whole project with Claude |
| [`CLAUDE.md`](CLAUDE.md) | the short guide Claude Code reads before touching anything |

---

# 🔍 The details

Everything below is the reference: how each page works, every rule and source, and how to run it yourself.

## At a glance: the details

Each page is built to answer "what's happening?" in a couple of seconds (Nov 2026):

- **A headline above the tiles:** the typical move (weighted by market cap on the crypto page; elsewhere the median, so one devaluation or one wild fund can't drag it), how many rose and fell with a bar of the split, and the biggest gain and drop, each opening its chart card. It describes what's shown, so a filter narrows it. ETF group headings carry their own average ("avg +0.4% · 7 of 11 up").
- **Every market's figure on its tab:** Bitcoin, the US Dollar Index, gold, Brent, the S&P 500 (SPY) and the US 10-year yield (in basis points), coloured like the tiles, on every page; each tab is also filled with a lighter shade of that colour (see Top of the page). They come from the `xm` part of the tiny `pulse.json` the deploy builds (`scripts/pulse.mjs`), so no page loads another page's data.
- **Map view** (crypto and ETFs, next to Grid): each tile's area follows its size, market cap for coins and dollars traded a day (20-day average) for ETFs, on a square-root scale so the small ones stay readable next to Bitcoin or SPY; ETFs sit in a block per group. Colour is the move, as on the grid; a tile opens its chart card. `?view=map` links to it. Forex, metals and energy have nothing to size by, so no Map.
- **A week's line on heatmap tiles:** the last 8 daily closes (6 trading days on forex, energy and ETFs) under the price, so a red day in a strong rally reads differently from one in a slide.
- **Finer colour steps:** the grey "flat" band is narrower (crypto ±0.5% a day, ETFs ±0.2%, energy ±0.25%, metals ±0.15%, rates ±1 bp a day / ±2 bp a week), so a calm day still shows which way things leaned. Forex stays at ±0.1%.
- **The warning is one slim line** above the page on a first visit (and 30 days after it's dismissed), never over it; "More" or **⚠ WIP** shows the full text.
- **Phones:** the market tabs (scrolling sideways) and a small **⚙ View** button beside the colour key (with a badge for settings that differ from the default) replace the rows of controls, the countdown and secondary buttons fold away, and the first tiles start about a third of the way down the screen (they started three quarters down).
- **Rates** lead with the 10-year yield and its move, with a column chart of every market's yield, highest first, above the cards; **predictions** put today's news, since-your-last-visit and just-decided results in one row of small cards, so the board starts in the top half of a laptop screen. Details in their sections below.

### The next click: the details

- **The coin card opens in words:** a first line built from the readings ("▲ Strong uptrend · overbought (RSI 88) · up 50% in 30 days · near its short stop"), then the numbers, as the prediction card opens with its answer.
- **Year range:** where the price sits between its lowest and highest close of the last year, as a bar in the card ("38% below the high · 12% above the low"), a **RNG** row on detailed tiles, a sentence in the card's first line and a **From high** column in the table. The span is named honestly: crypto's history is 260 days, so it says "9-month range" there.
- **Search** on every price page: a box (press **/**) that filters the tiles, map and table by symbol or name as you type; Escape clears it. On a phone it's in the ⚙ View panel.
- **☆ Watchlist:** ☆ Watch in a card pins it to a **★ Your watchlist** row at the top of the grid (★ on its tile and in the table), saved in this browser, one list per market.
- **The scorecard opens on its answer:** the filters, colour scale, timeframe and search step aside in the Scorecard view.
- **Instant repeat visits:** the page draws the last copy this browser saw at once ("Showing your last visit’s prices · updating…") and swaps in the fresh file when it arrives; only copies under a day old and 3 MB.
- **The chart's labels don't collide:** the stop labels are pushed apart and a price-scale number next to one is left out.
- **Table:** shorter headers (the full name on hover), a **Week** line per row, and the symbol column stays put while the table scrolls sideways.
- **Small fixes:** a flat figure on the market tabs is outlined, so it reads in dark mode; the energy summary links to the weekly pump-price tables below the tiles.

## Sharing a card

Every card has **↗ Share** in its header: the coin or price card, the prediction popup and the rates popup (`app/share.mjs`). It opens a row of options under the header:

- **📲 Share…** (phones and browsers that have it): the device's own share sheet, with the whole message as one text (no separate link or picture, since WhatsApp and others would then drop the question).
- **WhatsApp, Telegram, X, Email:** links that open the visitor's own app with a ready-written message and a link that opens that exact card (`?coin=…`, `?m=pm:fed`, `?c=us`).
- **Copy text**, and **Save image**: a 1200×630 picture of the card drawn in the browser, in the card's own heat colour, with the site's name and "Not financial advice".

The message reads like one a person would send: the question (or the coin, or the bond market) first, what the card says next, then what the link opens and the link:

```
Fed cut in December?
Market expects: ✗ No, it won't happen · 70% chance (Yes 30% · No 70%) on Polymarket
👉 Live odds from every venue, updated every 10 min: https://heat.sala.company/predictions/?m=pm:fed
Not financial advice.
```

Coins say "👉 Live price, chart, signals and suggested stops:", bond markets "👉 Live yield curve and its history:". A card's **🔗 Copy link** copies the first line and the link line the same way; the header's 🔗 Link still copies the bare address of the whole view. The page itself sends nothing anywhere: the links only open the visitor's apps, and the picture never leaves their browser unless they send it.

## Prediction markets

**[heat.sala.company/predictions/](https://heat.sala.company/predictions/)** shows the most traded questions on **Polymarket, Kalshi, PredictIt, Manifold and Betfair**, with a subtab for each venue and an **All** tab of the top 200 across every venue (`scripts/build-predictions.mjs` → `predictions.json`, drawn by `app/predictions.mjs`).

- **Read at a glance.** A tile says what the market thinks in plain words: the question, a **verdict** (almost certain, likely, leaning, toss-up, unlikely, long shot; "front-runner" for the leader of a crowded field; yes/no questions say "Market expects" instead, see below), the answer, its chance and a **trend line** of the last weeks, then the money. For yes/no the likelier side is shown as a statement (2% yes → "✗ No, it won’t happen · 98% chance"); on a ladder ("above 50 seats", "by 31 October") the step nearest 50%. **Colour is how likely the shown answer is** (light = unlikely, dark = likely; in dark mode likely is brighter and unlikely fades into the page), one blue hue stepping only in lightness so colour-blind readers see the same thing; the type says it too: likely answers are **bold and a little larger**, unlikely ones *italic, in a serif face and lighter*; **the chip is the move** today / this week / this month in points, teal ▲ or amber ▼, so nothing reads as a party.
- **Tabs that ask a question:** Surest bets (default: certainty × log10 of the money), Biggest bets, Close calls (near 50/50 two-horse races with money), Big movers, Ending soon, and in All, Venues disagree. A **Today** strip picks out the biggest swing, the most money, the closest big call and the widest disagreement.
- **Dig down:** a click opens the answer first (verdict, moves, a 35-day chart with its biggest jumps marked), then each venue's price, every outcome, related questions ("More on Alaska Senate"), and the money and fine print folded; ⤢ full view; ☆ Watch keeps a question in a **watchlist** at the top (saved in the browser).
- **Views** (behind ⚙ Filters, with the timeframe, topics and play money): tiles, optionally grouped by topic or by **story** (all 2028 presidential questions together, Senate control, each state's race…), a **money map** (a treemap where each question's area is the money on it, in topic blocks), or a table.
- **The same question on several venues** is matched by wording and outcomes (`matchGroups`: years must agree, different parties, states, countries or House districts never match, and a spread, total or margin only matches its own kind). Outcomes match by name through `app/names.mjs`, shared by the build and the page: surnames and team names ("San Francisco 49ers" ≈ "San Francisco"), one letter's difference ("Eizenkot" ≈ "Eisenkot"), a party-only answer with its party's candidate ("Democratic party" ≈ "Mary Peltola (D)"), and numbers only in full ("Below 45" isn't "45"). District codes are read from either form ("NC-03", "North Carolina's 3rd District"), and a shared district or place needs fewer title words in common and shown in **All** as one tile with each venue's chance underneath (⚡ when they differ by 5+ points) and their money added up; the popup compares the venues side by side. A venue's own tab shows only its own markets.
- **Decided or waiting for the result:** questions at least 97% sure, or past their end date, fold into a row at the bottom, so they don't crowd out open ones.
- **Changes and history:** from the venue when it gives them (Polymarket all three, Kalshi and PredictIt the day, Manifold's multiple-choice answers); otherwise from the daily history this file keeps, which is **backfilled from Kalshi's daily candles and Polymarket's price history** (40 markets per venue per update, each at most once a day), so 1w / 1m and the popup chart fill in within the first hours.
- **Prices:** Kalshi's chance is the middle of its best bid and ask (not the last trade); the popup shows the buy–sell gap.
- **Kalshi** lists 20,000+ open events: the full list is scanned hourly and the 120 most traded are refreshed every 10 minutes. Polymarket's "Build your map" bundles are left out.
- **Common yardstick, in US dollars on every venue:** *bet today* (last 24 hours) and *bet in total*. Kalshi counts contracts, so its dollars are contracts × price (approximate); Manifold's play money counts at M$100 = $1 and is **left out of All unless "Play money" is ticked**; Betfair's pounds at the day's rate. **Interest** = bet today + a 30th of bet in total. PredictIt publishes no money figures; its own tab keeps its own order. Tiles under $1K of interest are faded as **thin markets**.
- Tiles are sized by their place in the tab's order (the top few big).
- **The first tab is Biggest bets**, which mixes likely and unlikely answers, so the colour varies from the top of the page.
- **One card per story:** related questions (all the Iran questions, every 2028 race, Senate control and its seat counts…) stack on one card. The first one in the tab's order leads, and the others are short lines under it ("also: leader change 23%") that open their own popup. Grouping by story in Filters lays them out separately instead.
- **Short-term prices are off by default:** price bets ending within 3 days ("BTC price on Nov 6 at 5pm", "above ___ tomorrow", 15-minute contracts, tweet counts) are a topic of their own, like single games, with a "Short-term prices" chip in Filters.
- **Plain words:** a blank in a title is filled with the step shown ("Bitcoin above ___ on November 5?" → "Bitcoin above 80,000 on November 5?", answered Yes). Small tiles drop the verdict word (colour, type and the % already say it), so the answer gets the room.
- **Yes/no that can’t be misread:** a yes/no tile says what the market expects as a statement with a ✓ / ✗ mark ("Market expects · ✗ No, it won’t happen"), labels the number as a chance ("92% chance"), and shows both sides on a bar ("Yes 8% ▕██░░░░▏ **No 92%**", the likelier side bold and filled, the Yes side 3px thicker so it reads as the question's own side). Under 60% the heading reads "Too close to call · leaning". Small tiles, the news strip, the money map and the table use the short form ("✗ Won’t happen 92%"); the popup and the static question pages use the full one. It replaced "Almost certain · No, it won’t · 92%", where "almost certain" described the No side and readers couldn’t tell which answer was winning.
- **Each tile leads with an icon and a short headline**: a flag for a country's politics (🇺🇸, 🇬🇧, 🇵🇸…; questions about Israel or Gaza always show the Palestinian flag 🇵🇸), 🪙 crypto, 💼 business, 🏦 the Fed, a ball for each sport, and so on, picked from the question's words. Long questions are shortened ("How many Senate seats will Democrats hold after the Midterms?" → "Democrats’ Senate seats after Midterms") with the full question in small type below.
- **Time left:** a ring that fills as the end date nears (log scale over a year) with "5 days left", "3 mo left" and so on; amber within a week, red on the last day.
- **Topics** switch off with chips in Filters (remembered); single games and matches, and short-term price bets, are off to start with.
- **Just decided:** cards in the news strip with results from the last days: questions that ended in the last 10 days or became 97%+ sure this week. Each card shows the answer, its chance and **what the market said a week before**, marked **upset** if it was under 50% then; topics are mixed (each further card from the same topic counts for less), so one election night doesn't fill the row (e.g. "✓ Decided · upset — Scott Colom 97% · a week ago 12%"). Past the end date but not yet at 97% reads "Awaiting the result".
- **Answers in words on ladders:** a both-ways price question ("What price will Ethereum hit in 2026?") is headed "Ethereum price in 2026" and answered "reaches $90,000" / "falls to $2,000"; a bare number takes the question's unit ("56 seats", "250 bps"); a step written into the question (blank or "by …?", also with a single step) is a yes/no and shows its likelier side ("Putin out as President by June 30, 2027? · No, it won't · 92%").
- **Upsets and results:** "upset" is flagged only on who-wins and yes/no questions; margins, seat counts and other number buckets show no week-ago figure (the step shown changes). Decided results read as results ("✓ Yes" / "✗ No", not "will happen"), on the Just decided cards and in the decided / waiting row.
- **Charts while history fills in:** under a week of daily history, the popup draws a dashed rough line from the venue's own 1-day, 1-week and 1-month changes. The build's Polymarket backfill keeps trying its request forms until one gives 5+ days, since some return only the latest day or two.
- **Dates in the question:** a question whose own date has passed ("Where will it rain on Nov 4?", "76ers at Pistons, Nov 4") counts as waiting for the result, and daily weather is a short-term question.
- **Called races:** a question at 90%+ after moving 30+ points in a week (an election counted, a result in) counts as called: it leaves the open questions and the Today cards for Just decided, marked "📣 Called · not yet settled".
- **Today never repeats:** each Today card is a different question (two venues of one question count as one), and nothing already decided.
- **Since your last visit:** each visit saves every question's leading answer and chance in the browser (nothing leaves it). Coming back an hour or more later shows the biggest moves since then (one card per story, "Alice 60% → 71%") and a "▲ +11 since Tue" chip on the tiles that moved 5+ points. The comparison holds for the whole browser session, so reloading doesn't lose it.
- **Copy link:** the popup has a 🔗 Copy link button (`/predictions/?m=<id>` opens that question), and the tab title says the question while it's open, for history and bookmarks.
- **Track record ("How good are the markets?"):** the build logs each question once when it settles (an answer at 97%+, or a yes/no at 3% or less) with every answer's chance a week before (the venue's own 1-week change) and whether it happened (`settle` in `scripts/build-predictions.mjs`, kept in `predictions.json` as `results`, last 3,000). A question counts only when its answers are all there: a yes/no's Yes side; a one-winner list whose listed answers are all priced and decided and held 85%+ of the chance a week before; a ladder with no answer cut. (Logging just the answers with a known week-before price mostly logged winners, since the leader is the one with history, and the table said every band happened too often; those entries, without `full`, were dropped.) Below the decided row, a table shows how often answers priced 0–10%, 10–30%… 90–100% a week out happened, as a bar with a tick at the average price, once there are 30+ answers. Real money only.
- **Question pages:** the 80 most traded open questions (one per question, no single games or called races) each get a static page at `/predictions/q/<slug>/` with the answer, each venue's price, the leading answers and a link to the live view, plus an index at `/predictions/q/` (`scripts/question-pages.mjs`, rebuilt every update and added to the sitemap). Addresses come from the raw question, so they stay put.
- **Money map:** with Mix topics on, a rectangle's area is the square root of its money, so politics doesn't swallow the map. **One block per story** (the Iran questions are one rectangle sized by all of them, "+13 related", the rest in the popup). Small rectangles show a few words ("Fed rates · 2", "Bab el-Mandeb…"); slivers show just the chance, with the icon where there's room, never a cut-off number. On a phone the map draws the 18 biggest blocks and a "N more questions" button opens the grid. The footnote is one line.
- **Shareable view:** `?view=map` or `?view=table` in the link opens that view, ahead of the reader's saved choice.
- **Single games are left out of the build** (`isGame`: "Lakers vs Celtics", "76ers at Pistons, Nov 4", spreads): season-long sports stay. History backfill does up to 80 Polymarket and 40 Kalshi questions per update, most traded first, Kalshi two at a time; a request refused for going too fast is retried next update, not the next day.
- **Races on big tiles:** a who-wins question with three or more names shows the top three as bars on big and wide tiles, so "Front-runner 23%" shows whether it's a close field.
- **"by …?" titles** on a ladder take the step shown, like "___" blanks: "Netanyahu out by...?" → "Netanyahu out by June 30, 2027?" · Yes 44%.
- **PredictIt and ⚡:** PredictIt's fees and $850 limit pull its favourites down a few points, so it counts as disagreeing only 8+ points from the others (5 for the rest). Its price still shows, and the gap shown is the real one.
- **Show more:** the plain tile list shows 24 questions, then "Show 24 more". Story groups, topic groups, search and the table show everything.
- **One news strip:** Today's cards (biggest swing, most money, closest call, venues disagree), Since your last visit and Just decided share **one row of small cards** above the board, sliding sideways when they don't fit. They used to be three stacked sections, and the board started halfway down a laptop screen.
- **Phones:** the refresh note is one line, the venue and question tabs and the news strip scroll sideways, and the colour key lives in "How to read". PredictIt tiles no longer say "no money figures".
- **Pale tiles stay readable:** on the palest (least likely) tiles only the answer and its chance fade; the question keeps full-strength text. (Thin markets, under $1K of interest, are still faded as a whole.)
- **Mix topics** (in Filters, on by default): on Biggest bets, Surest bets, Close calls and Big movers, each further question from the same topic counts a little less (×0.65 for the second, ×0.42 for the third…), so the top of the page has a few from each topic instead of a wall of politics. Each topic's leader keeps its place.
- **Readable small type:** the serif italic for unlikely answers is used only on the big answer and its %. Small labels (the full question, the story lines, the footer) stay upright in the plain face, at 11.5–12.5px.
- **Betfair** needs its Exchange API: add the repository secrets `BETFAIR_APP_KEY`, `BETFAIR_USERNAME` and `BETFAIR_PASSWORD`. Its tab appears only once it's set up. Betfair may refuse logins from US servers, where GitHub's runners are.
- A venue that fails keeps its last markets (marked ⚠ late); the sources line in the footer shows each venue's state.

## What's on a tile

- **Heat color**: 24h, 7d or 30d price change. Falling gets darker and gloomier red, down to near-black. Near flat is white. Rising goes from whitish blue through bright blue to a rich sea blue.
- **RSI**: a 0–100 gauge, tagged *Oversold* / *Overbought* at the current thresholds (default 30 / 70).
- **Trend**: fast vs slow moving average (default 50 / 200-day), plus whether price agrees (*strong*) or not (*pullback* / *bounce*). A ✦ marks a golden or death cross in the last 14 days.
- **RS (relative strength)**: the coin's 30-day move compared with **Bitcoin's** (forex: with an equal-weight basket of every currency shown; metals: with gold). *Beating* / *trailing* past ±10% (±1.5% for forex).
- **VOL (volume surge, crypto only)**: the last 7 days' average daily trading volume (in dollars, from the exchange the candles come from) vs the 30 days before. At **1.5×** or more it is tagged *on a climb* (price rose over those 7 days: buyers piling in) or *on a drop* (selling pressure). Forex has no central exchange, so no real volume exists, and the metal prices come without it.
- *RS and VOL are on trial*: the Scorecard tests them every night (marked 🧪 testing) but they never count toward 🚀/😢 and have no emoji. One may earn an emoji if it shows a real edge over several weeks. **Bollinger Bands** (20, 2) are drawn in the price chart only, no longer as a tile row or a signal.
- **🚀 / 😢 next to the name**: the **50/200 moving-average trend**. 🚀 is a strong uptrend (fast MA above slow, price above both), and 😢 is a strong downtrend. RSI, RS and volume are shown in the tile rows, not as emoji.
- **Size shows the record:** each mark next to the name (🚀/😢, X📈/O📉, 🔥/🧊) is full size and in colour only once the Scorecard shows its signal works: right in its own direction, t ≥ 2 averaged over the next 1, 3 and 7 days, over all history (`provenSignals` in `signals.mjs`). Until then it is small and grey. It updates by itself with every scorecard.
- **🔥 / 🧊 at the end**: **30-day momentum**. 🔥 means the coin is up more than 20% over 30 days, and 🧊 means it's down more than 20%. Hover for the exact move.
- **What gets scored:** everything next to the name. The Scorecard judges the MA trend, the P&F trend and momentum: X📈 and 🔥 count as 🚀 calls, O📉 and 🧊 as 😢 calls. So its track record describes exactly what you see. For P&F, each past day is judged from the chart as it looked that day (its own 260 closes and box size), so the backtest never peeks ahead. The weekly tuner can change the MA pair and the momentum threshold, flip a role, or switch a signal off (its emoji then disappears). The legend line shows a track-record badge ("🚀/😢: no proven edge yet", linking to the Scorecard); **ⓘ How to read** opens the full legend with the current rules and the **90-day track record** (it stays open or closed per browser). While that shows no proven edge, the emoji are **dimmed**, as hints rather than calls.
- **X📈 / O📉 after the emoji**: the **point & figure trend**, from the same chart as the popup's P&F view. X📈 means the latest column is rising, and O📉 means it's falling. Hover it for the column's size, when it started, the price for the next box and for a flip, and the latest buy/sell signal. It counts as a 🚀 (X) or 😢 (O) call.
- **Recommended stop-loss** for **long** and **short** positions (the STOP row):
  - distance = **2× the coin's average daily move** over the last 20 days: about 3% for BTC, about 7% for a typical coin. The weekly tuner compares 1.5×, 2× and 2.5× and switches only if another distance's exits saved more in 2 of 3 check periods.
  - set once a day from the last daily close: exit a long below it, or a short above it
  - ⚠️ when price is within a quarter of the distance
  - **⚠ past the stop intraday** (amber border): the live price is beyond today's stop, but no daily close has confirmed it. Watch the 00:00 UTC close.
  - **🛑 closed past the stop** (red border): the last daily close finished beyond the stop that applied that day. This is the suggested exit, and it's what the scorecard measures. The **🛑 Past stop** filter lists these coins.
  - shown in the tile, the table, and the detail chart (as lines). These are suggested levels only: the page isn't real-time, so set stops on your exchange.

- **✓ / ? next to the ticker**: ✓ means the coin's price history comes from an exchange pair confirmed by its CoinGecko ID. ? means it was matched by ticker only (a best guess, checked against the price). Hover the mark to see the exchange and pair.

**Coin details.** Hover a tile to open its details. On laptops they appear in a two-column popup, sized to fit a 13-inch screen:
- **Left:** a 120-day chart of price, both moving averages, the Bollinger band and the recommended stop lines, plus RSI below it. A **Price / P&F** switch (remembered) swaps in a **point & figure** chart:
  - X columns rise and O columns fall, built from daily closes on a log scale
  - the box size is set per coin from its volatility (about 1.5% for BTC, 2–3% for a typical coin), with a 3-box reversal
  - **B** marks a double-top buy (an X column tops the previous X column) and **S** a double-bottom sell
- **Up and down without colour:** a rise has ▲, a darker edge and a dark top-right corner, and leans a hair up; a fall has ▼, light stripes, a lighter edge and a light bottom-right corner, and leans a hair down; flat tiles have none. Down stays light and turns orange as it grows, while up turns dark, so the two differ in grey too (decision 68).
- **Months** (the third chart button): the classic month-by-month table, years as rows, in the site's colours (blue up, red down, an arrow in every cell):
  - the Year column, an **Average** row with how many years each month rose ("6/9 up") and a **Median** row, because one huge year can skew an average
  - a line in words above it: the best and worst month on average, and this year so far
  - the current month is dashed and "to date" (the live price), and left out of the averages
  - click a month for its open, high, low and close, its biggest day (when the daily closes reach back that far) and the monthly chart on TradingView
  - a **calendar check** under it: how often "up most years, so up again" was right, against guessing "up" every time
  - **Weeks** swaps in the last 52 weeks as squares, from the daily closes
  - phones (and the rates popup, where the 10-year yield's months are in basis points) show months as rows and the last three years, with an Average column over all years that says so; **All years** opens the full grid, scrolling inside the card. The full grid never gets narrower than 700 px (decision 69)
  - a pinned card moves with the page when you scroll, stopping at the window's edge (decision 69)
  - history from `months/<market>.json` (up to 10 years; see below); an asset without it gets months built from its daily closes, and the card says so
  - a status line gives the price for the next X or O and for a flip in direction, and hovering a column shows its range and dates
- **Right:** the key numbers, the long and short stop cards, and where the price history comes from (✓ or ?).

Hovering is built so the popup never gets in the way of the coin you're reaching for:
- it opens once the mouse **rests** on a coin for about 0.7 seconds, so gliding across tiles opens nothing; or point at the small **ⓘ** in a tile’s corner to open it at once
- it opens on the **side the mouse came from** (to the left or above when you move right or down), leaving the tiles ahead of the mouse visible
- moving toward the popup keeps it open, even across other tiles, so you can reach it
- moving away toward another coin closes it quickly, and that coin opens once the mouse rests on it

Click the popup (or the tile) to pin it open, and click outside it to close it. On phones, tapping a tile opens the same details as a bottom sheet.

**Top of the page.** One slim bar: the title, when the data was last refreshed (and that it is **not real-time**), the coin count, the refresh countdown, theme and WIP buttons. Below it, the **market tabs**: one folder tab per page (Crypto, Forex, Metals, Energy, ETFs, Rates, Predictions) with each market's headline figure; the open page's tab is raised, has a flame-coloured strip on top and joins the controls panel below it like a folder, and the others lift on hover. Each other tab is filled with a lighter shade of its figure's colour (light red on a down day, light blue on an up day, grey when flat; the chip stays the stronger shade) and outlined 2px in a darker shade; Predictions, with no figure, stays neutral. Under the tabs, the controls: color by 24h / 7d / 30d, Grid / Map / Table / Scorecard, the filter buttons and the Stablecoins checkbox; then the colour scale and the headline line (typical move, up/down split, best and worst). On phones the tabs scroll sideways, and a small **⚙ View** button at the right of the colour-key line opens the rest of the controls in a panel joined to the open tab.

**Filters.** The filter buttons (Oversold, Overbought, Uptrend, Downtrend, 🛑 Past stop, and under **More ▾** Beating BTC, Volume surge and Recent cross; on phones all of them sit in one swipeable row) show only the matching coins, in both grid and table. Each button shows its count. **All coins** (or clicking the active button again) brings everything back. **Color scale:** click a range on the scale (e.g. "≤ −10" or "±1") to show only the coins in that color band. It combines with the filter buttons; click the range again, or **All coins**, to show everything.

**Sources health.** A line at the foot of every page shows which data sources are working: CoinGecko (crypto prices and rankings), the exchanges (daily candles and volume), the ECB, exchange-api, Swissquote (with the metals cross-check), Yahoo Finance (energy futures, and ETF prices as a separate entry), the official bond yield sources and TradingView (chart links). ✓ working, ⚠ working on a backup, partly or a bit late, ✕ not working; hover for details. It is built at the end of every deploy from the files just made (`scripts/health.mjs` → `health.json`), so it costs no extra requests.

**Heatmap | Detailed.** In grid view, the default **Heatmap** tiles are filled with their heat colour and show just the symbol, the change and the price, like a classic market heatmap (3 per row on a phone, about 8 on a laptop); the ⚠ caution and a 🛑 for a close past a stop stay, and hover or tap opens the chart card with every reading. **Detailed** shows the full tiles (RSI, trend, relative strength, volume, stops), with the price in bold, a little bigger than the change. The choice is remembered, and links carry `d=detailed` / `d=heatmap`. Heat colours: blue up, red down, a soft grey for flat, stronger shades for bigger moves (in dark mode, the same colours with flat in dark grey; decision 70). The page uses the Inter typeface, hosted on the site itself (no calls to Google), and a tile blinks once when its price changes.

**↺ Reset**, at the start of the controls row, puts everything back to the default view in one click: all coins, no colour range, 24h, grid, heatmap tiles, USD/… on forex, pegged coins hidden, chart cards closed (the theme stays).

&: the filter (`f`), colour range (`heat`), timeframe (`tf`), view (`view`), tile style (`d=detailed`), forex quote direction (`q=usd`) and an open coin (`coin`), e.g. `heat.sala.company/?f=vol&tf=7d&coin=solana`. **🔗 Link** in the header copies it, and the 🔗 in a chart card copies a link to that coin, whose card opens on arrival. A link applies for that visit only: it never overwrites the visitor's own saved settings, and a filter the page doesn't have (Volume surge on forex) is ignored.

The **Table** view sorts by any column, including the recommended stops. The **Scorecard** view shows how the signals have actually performed.

## Scorecard: are the 🚀 / 😢 right?

Every day at **00:20 UTC** a GitHub job scores the previous day:

- **Yesterday's calls**: for coins with more 🚀, how many went up; for coins with more 😢, how many went down. Each is measured in absolute terms and against the average of all 100 coins. **Click a coin** in the list to open its chart card beside it (the same card as a grid click, with the Price / P&F switch); click it again or × to close.
- **Last 60 days chart**: what holding each day's 🚀 coins, 😢 coins or all coins for one day would have compounded to, with a hover tooltip per day.
- **Track record** over the last 30 days, 90 days and all history (about 2.7 years), judged over the **next day, 3 days or 7 days**:
  - whether more 🚀 meant bigger moves
  - how each signal did on its own, flagged "⚠ pointing the wrong way" when the data disagrees with its role
  - a verdict based on the daily rank correlation between score and the move (for 3 and 7 days, where moves overlap from day to day, t-values are divided by √days so they aren't overstated)
  - each signal on trial (relative strength, volume surge) on its own, without counting it
  - for the recommended stops: how often they were crossed, and whether, after getting out, price kept going the wrong way (a good exit) or came back (shaken out)

**Self-tuning, every Sunday.** The newest **90 days are never used for tuning**: the Scorecard shows how the current and the proposed settings did on that untouched stretch, a genuinely unseen check. The tuner tries moving-average pairs (20/50, 20/100, 50/200) and momentum thresholds (10%, 20%, 30%), and decides whether each trend, momentum and P&F signal should count as a 🚀, a 😢, or be switched off, judging it over the next 1, 3 and 7 days. It still measures RSI, relative strength and volume and logs what it *would* do with them, but it keeps them off. Since Sept 2026 only the MA trend, P&F trend and momentum are scored; before that, RSI and Bollinger signals counted too, and momentum and P&F were off. The newest half of history is cut into **three check periods**. For each one, settings are chosen using only the days before it, then compared with the current settings on that period. New settings are written to `params.json` **only if they win at least 2 of the 3 periods and do better on average**. Because many variants get tried, a signal needs t ≥ 2.5 (not the usual 2) to be switched on. The site picks new settings up automatically, and every change is logged on the Scorecard.

Statistics cap moves at ±30% a day (wider for 3 and 7 days), so a bad price print can't dominate the averages. The Scorecard still shows each coin's real move. A signal needs at least 20 firings before it gets a verdict.

*Honest baseline (first runs, Sept 2026):* the default signals showed **no reliable next-day edge**. The daily rank correlation was about 0, and 🚀 coins went up 48% of the time, the same as all coins. Two signals pointed the wrong way: overbought and wide-band coins tended to *keep* outperforming (momentum). So far the tuner has kept the defaults, because the momentum settings didn't hold up on the most recent months. And ⚡ squeezes (bottom 10% of band width) were followed by *smaller* moves than usual (about 0.85×), not bigger ones. The recommended stops were crossed about 22% of the time within 3 days, and after an exit the next move was roughly a coin flip. Among the three distances, **2.5×** exits saved the most (about 0.43% over 3 days, vs 0.18% at 2×), so the tuner is set to switch to it at its next run. **30-day momentum** was the strongest single signal found (t ≈ 2.9), but the full set of proposed settings hasn't yet beaten the current ones on recent data. That's typical: a stop doesn't predict direction, it caps how much you can lose.

**How honest is the scorecard?** Some safeguards against fooling ourselves:
- **Conditions, not predictions:** the emoji describe a coin's current trend, point & figure column and momentum. The Scorecard tests whether they would have predicted anything, and the page says so (**ⓘ How to read**).
- **Costs:** results are also shown after an estimated round-trip trading cost: about 0.2% for crypto (0.1% each way on a large exchange) and about 0.05% for forex (the spread). A small edge can disappear after costs.
- **Untouched holdout:** the tuner never sees the newest 90 days (see Self-tuning).
- **Fair figures first:** the Scorecard opens with a plain answer ("Do the signals work?") and the track record on the fair, point-in-time days; the 2.7-year history on today's list is a second view, labelled as too kind to the signals.
- **Tuner guard:** the tuner learns on today's list, so new signal settings are adopted only if they also do at least as well on the fair days, and not at all while there are fewer than 60 of them (a stop-distance change may still go ahead). Forex has no such bias: its list of currencies never changes.
- **Point-in-time list:** scoring today's top 100 makes the 🚀 look better, because coins make the list *by* rising. Since 1 Oct 2026 the scorer records each day's list (`data/universe-history.json`), and the days before that are rebuilt once from CoinGecko's daily market caps of the top 300 coins (`scripts/backfill-universe.mjs`, run by hand through the *Backfill daily lists* workflow; a coin that has since collapsed out of the top 300 may be missing, so a small bias remains). The check judges each day on the coins in that day's list, **including coins that have since left the top 100** (their history comes from the exchanges), compared only with each other. A verdict needs about 60 days.
- **Unusual jumps** in currency rates are flagged; those in the community feed are left out of the scoring (see Forex).

## Forex: heat.sala.company/forex/

The same heatmap for **48 currencies against the US dollar**. The **🪙 Crypto | 💱 Forex | 🥇 Metals | 🛢️ Energy | 📊 ETFs | 📈 Rates | 🛡️ CDS | 🎯 Predictions** switch at the start of the controls row moves between the pages.

- **It's the same page.** `/forex/` (and `/metals/`, `/energy/`, `/etfs/`, `/rates/`) is made from `index.html` at deploy (`scripts/market-page.mjs`), with only the search tags, the About/FAQ text and the source credits swapped in (`seo/forex-*.html`, `seo/metals-*.html`, `seo/energy-*.html`, `seo/etfs-*.html`, `seo/rates-*.html`). The page picks its market from its address, and everything market-specific sits in one `MARKETS` settings block at the top of the page script. So any change to tiles, popups, filters, the scorecard or the engine shows on every page.
- **Rates:** official **ECB euro reference rates** (via the Frankfurter API) for 29 currencies, set once per business day around 14:15 Frankfurt time, with history back to 1999. Currencies the ECB doesn't publish (the ruble, the Gulf and other Arab currencies, the rial, the Syrian pound) come from the public-domain **exchange-api** feed and get the **?** mark. ECB rates get **✓**. Weekends have no rates, so charts and indicators use business days.
- **Quoting:** every pair **dollar first** by default (USD/EUR, USD/GBP, USD/JPY…), so all tiles read the same way: blue means the dollar gained against that currency. The **USD/… | …/USD** switch flips every pair to **currency first** (EUR/USD, GBP/USD, JPY/USD…), where blue means that currency gained. Rates, charts, stops and 🚀/😢 are all recalculated from the flipped history. `forex.json` and the Scorecard are always USD/… (the Scorecard says so in the …/USD view). Note that brokers quote EUR, GBP, AUD and NZD currency first (EUR/USD) and most other currencies dollar first (USD/JPY).
- **US Dollar Index bar** above the tiles: **DXY**, computed in the page from six of these ECB rates with ICE's formula (euro 57.6%, yen 13.6%, pound 11.9%, Canadian dollar 9.1%, krona 4.2%, franc 3.6%), so it costs no extra requests (`dxySeries` in `scripts/build-forex.mjs`, drawn by `app/dxy.mjs`). It shows the level, the change for the chosen timeframe in the tiles' heat colours, the other two timeframes, a 120-day sparkline with the 50-day MA, the MA trend and RSI, and a link to the official index on TradingView. Rising always means the dollar gained, whichever way the pairs are quoted. It's context only: not a tile, not in the filters, the basket or the Scorecard, and hidden in the Scorecard view. *Checked against the official closes (Oct 2026, 43 business days):* the level is within 0.04% on average (0.63% at most) and weekly moves correlate 0.92, but daily moves only 0.5, because the ECB fixes at 14:15 Frankfurt and the official index closes at 17:00 New York. The hover note says so.
- **Flags:** real flag emoji on phones and Macs; on Windows, which has none, a small country-code badge (EU, JP …) instead.
- **Pegged currencies** (SAR, AED, QAR, BHD, OMR, JOD, IQD, LBP and HKD) are hidden unless you tick **Pegged**, and they're never scored. This setting is separate from crypto's Stablecoins checkbox.
- **Unusual jumps:** a one-day move at least 10× the currency’s typical move over the previous 60 days (and at least 2.5%) is flagged. In the last month it gets a **⚠** on the tile and an explanation in the popup. For the community-feed currencies it may be a data glitch or a devaluation (EGP, LBP, SDG, the rial), so that day and the 7 days before it are left out of the scorecard. Jumps in official ECB rates (the lira crises, the franc in 2015) really happened, so they stay in: leaving them out would make the track record look calmer than reality.
- **IRR and SYP:** their official and street rates differ a lot, so they're shown with **⚠** and a note in the popup, and never scored.
- **Forex-sized settings:** the color scale runs ±0.1% … ±1% for a day. Timeframes are **1d / 1w / 1m** (1, 5 and 21 business days). Momentum is a 21-business-day move above or below 3%. P&F boxes go down to 0.1%.
- **Scorecard and tuner:** `scripts/score-forex.mjs` runs in the same nightly job (and tunes on Sundays), on ECB history since 2010 plus the extra feed since March 2024. It writes `data/forex-scorecard.json`, `params-forex.json` (when the tuner adopts new settings) and `data/forex-extras.json` (a cache of the extra feed, so each run only fetches new days). *First run (Oct 2026):* about 116,000 currency-days, with no reliable edge for any scored signal.

## Metals: heat.sala.company/metals/

The precious metals people buy as a **store of value**, in US dollars per troy ounce: **gold (Au), silver (Ag), platinum (Pt), palladium (Pd)**. Next to them, for comparison: **PAX Gold (PAXG)** and **Tether Gold (XAUT)**, tokens backed by one ounce of gold each (so they should track gold closely), and **Bitcoin**, often called digital gold.

- **Same page again:** `/metals/` is `index.html` with `seo/metals-*.html` swapped in. Tiles, popups, charts, stops and signals work as on the crypto page, with the crypto signal settings.
- **Prices, from two sources:** the daily history comes from the public-domain **exchange-api** feed (its file dated D holds the price at the end of day D−1, and is filed under that day). **Swissquote**'s public quotes (a Swiss bank) give the current price, refreshed with every 10-minute update while markets are open, and keep prices coming if exchange-api stops. Each day the two closes are compared: within 1% (2% for silver, platinum and palladium, which swing more) the metal gets **✓** ("confirmed by a second source"), further apart a **?** and a **⚠** on the tile. Metals trade almost around the clock, so the charts use calendar days, like crypto. PAXG, XAUT and Bitcoin are copied from the freshly built `data.json`.
- **No scorecard and no tuner:** the scorecard ranks assets against each other each day and needs at least ten; there are four metals. No pegged checkbox either.
- **Copper is left out:** it is an industrial metal rather than a store of value, and no free public-domain feed has it.
- `scripts/build-metals.mjs` runs in the deploy job right after the crypto build and refetches the metals hourly. If it fails, the last good `metals.json` is republished.

## Energy: heat.sala.company/energy/

Oil, refined products and natural gas, from the futures markets where their prices are set: **WTI crude** (US benchmark) and **Brent crude** (world benchmark) in US dollars per barrel, New York Harbor **diesel** (ultra-low-sulphur, the contract once called heating oil) and **gasoline** (RBOB) in US dollars per gallon, **US natural gas** (Henry Hub) in US dollars per MMBtu and **European natural gas** (Dutch TTF, where much of Europe's LNG is priced) in euros per MWh.

- **Only fresh prices:** each is the front-month future from **Yahoo Finance**'s public chart data (unofficial, no key). The exchanges delay these quotes about 10 minutes, so with the 10-minute update a price is at most about 20–30 minutes old. Benchmarks with no free price that fresh are left out rather than shown late: Russian Urals, Dubai/Oman, Murban, Canadian WCS, Asian LNG (JKM) and European diesel (gasoil) come from paid price agencies, and the free government series (EIA via FRED) run a week to months behind.
- **Trading days:** futures trade Sunday evening to Friday afternoon (US time), so there are no weekend candles and the timeframes are **1d / 1w / 1m** (1, 5 and 21 trading days), like forex. On a weekend the 1d tile shows Friday's move.
- **Front month rolls:** the nearest contract rolls into the next one each month, so a chart can show a small step on the roll day (bigger for natural gas). Volume isn't used for the same reason: it collapses and jumps at every roll.
- **Units differ,** so prices are shown without a currency sign; the popup names the unit. Relative strength is measured against **Brent**.
- **No scorecard and no tuner** (six assets); the crypto signal settings are used, as on the metals page.
- **Weekly rows under the futures** (`scripts/build-fuel.mjs` → `fuel.json`, `app/fuel.mjs`): **pump prices** for petrol and diesel, taxes included, in the US (EIA weekly retail, via FRED), the UK (government weekly CSV) and all 27 EU countries (EU Weekly Oil Bulletin), shown in US dollars per litre at the Forex page's rates with the local price beside them, sortable, with the week's change (the EU's builds up bulletin by bulletin); and **US refined-product spot prices** (EIA daily via FRED, about a week late): diesel in New York, the Gulf Coast and Los Angeles, jet fuel, gasoline, heating oil, propane. Both are marked as weekly / a week behind; refetched every 6 hours. Gulf pump prices are set by monthly announcement, with no data feed, so they are not included.
- `scripts/build-energy.mjs` fetches the full two-year history hourly and only the last 5 days in between (6 small requests per build). A contract Yahoo doesn't answer for keeps its last price with a **?** ("not refreshed"); if Yahoo fails altogether, the last good `energy.json` is republished. The sources health line has a Yahoo Finance entry, judged by the newest quote's age while the markets trade.

## ETFs: heat.sala.company/etfs/

**112 US-listed stock ETFs**, grouped under a heading each: the **US stock market** (28: S&P 500, equal weight, Nasdaq-100, Dow, the whole market, mid and small caps, growth and value, factor funds, dividend and covered-call funds), the **11 S&P 500 sectors** (XLK … XLC), **39 industries and themes** (by sector: semiconductors, software, cloud, cybersecurity, AI; biotech, devices, pharma; banks, insurance; oil and gas producers, pipelines, uranium; gold, copper and rare-earth miners, lithium; defence, space, transport, airlines, infrastructure; retail, homebuilders; clean energy, solar, the grid; ARK, the Magnificent Seven) and **34 international** funds (the world, developed and emerging markets, Europe, Asia, Latin America and single countries down to Saudi Arabia, South Africa and Turkey, with flags).

- **How the list was chosen (Oct 2026):** the most traded stock ETFs by dollars a day (3-month average), **one fund per index** (SPY, not VOO / IVV / SPYM too; QQQ, not QQQM; EFA, not VEA / IEFA …) and none under **$5m a day** (which dropped Qatar, the UAE and Israel). No bond, cash, leveraged or inverse funds; gold, silver and crypto funds are on their own pages. ETFs come and go, so re-check the list now and then (`LIST` in `scripts/build-etfs.mjs`).
- **Prices:** Yahoo Finance's public data (unofficial, no key), as for energy. Every build fetches today's 5-minute bars for all 112 in **6 bulk requests** (Yahoo takes 20 symbols each); the last bar is the price, close to real time for US ETFs, so a tile is up to about 10–20 minutes old during market hours. **Hourly**, each fund's two-year daily history with **volume** (112 small requests), which also swaps the day's last bar for the official close and picks up the fund's full name and exchange. A fund Yahoo doesn't answer for keeps its last price with a **?**; if Yahoo fails altogether, the last good `etfs.json` is republished.
- **Trading days:** 1d / 1w / 1m are 1, 5 and 21 trading days, as for energy. Relative strength is measured against **SPY**. Volume is real exchange volume, so the **VOL** row works as on the crypto page.
- **Tiles keep the short name** ("Regional banks", "Japan") even as heatmap tiles, since tickers alone say little; the popup gives the fund's full name, and TradingView links go to the fund on its listing exchange (`AMEX:SPY` for NYSE Arca, `NASDAQ:QQQ`, `CBOE:MAGS`).
- **No scorecard and no tuner yet;** the crypto signal settings are used. The sources health line has a **Yahoo (ETFs)** entry, judged by the newest quote's age during US market hours.

## Rates: heat.sala.company/rates/

Government bond **yield curves** for the **United States, euro area, Germany, United Kingdom, Japan, Canada, Australia, Switzerland, Sweden, Norway, Brazil, China, India and South Africa**, plus a separate, clearly marked **monthly** row (Europe from the ECB; China from the OECD while ChinaBond's daily curve can't be fetched) (the ECB's monthly 10-year yield for France, Italy, Spain and 12 more EU countries, with the gap to Germany): each market's 10-year yield and its change in basis points (1d / 1w / 1m), whether its curve is healthy, and a small popup per market beside its card (rest the mouse on it, or tap) with its curve now vs a week, a month and a year ago, and below that two years of slope history and every maturity.

- **Official sources only,** published once a business day after the close (some a few days late, so each market shows its own date): US Treasury par yield curve, ECB curve of AAA-rated euro area government bonds, Bank of England (Bank Rate plus the 5, 10 and 20-year gilt yields, the free daily series), Japan's Ministry of Finance, Bank of Canada benchmark yields, the Reserve Bank of Australia (2, 3, 5 and 10-year bonds), the Bundesbank's fitted Bund curve, Swiss National Bank Confederation spot rates, the Riksbank's and Norges Bank's government bill and bond yields, Brazil's National Treasury (Tesouro Direto fixed-rate bonds; its 15 MB file is fetched every 12 hours), ChinaBond's government bond curve (slow from abroad, so its history is kept in `rates.json` and filled up to 30 dates per run), FBIL's daily par yield curve for India (one Excel file per day, read by a small built-in .xlsx reader; history filled a few days per run and kept in `rates.json`) and the South African Reserve Bank (Treasury bills plus average bond yields by maturity band, so its 10-year is an estimate). The European monthly figures are the ECB's long-term interest rates for convergence purposes (the month's average, published early the next month), so they have no curve or normal / flat / inverted reading. Live yields exist only on unofficial feeds whose terms don't allow republishing, so they aren't used.
- **Healthy or not:** the slope, 10-year minus 2-year (the UK: minus Bank Rate; South Africa: minus the 3-month bill). **🟢 Normal** at +0.5 pp or more, **🟡 Flat** between 0 and +0.5, **🔴 Inverted** below zero. Because the fixed bands suit some countries better than others, each gap is also **ranked against that country's own last ten years** ("steeper than 85% of the last 10 years"), and the popup adds the **10-year minus 3-month** gap (the US Federal Reserve's favourite) where the curve starts that short. The recession record of inverted curves is American, so only the US card says so; elsewhere an inversion is described as markets expecting rates to fall.
- **Real yields:** the popup and the table show the 10-year minus the latest yearly inflation (Eurostat HICP for the European markets, the OECD for the US, UK, Canada, Australia, Brazil, China and India, the South African Reserve Bank, Japan's Statistics Bureau), so Brazil's 14% and Switzerland's 0.6% can be compared. A card shows it only when it's below zero (▼ on orange): a yield that doesn't keep up with inflation.
- **Risk tag:** the popup and the table say how risky each market's bonds look (a card shows the tag only when it's **▲ High risk**): the gap between its 10-year yield and a safe benchmark's (the US for the daily markets, Germany for the European monthly cards), ranked against **that country's own last ten years** (weekly; monthly for Europe). **▲ High risk** (orange) when the gap is wider than on 75% of them, **▼ Low risk** (blue) when narrower than on 75%, **● Average** in between; the US and Germany say **Benchmark**, the euro area's AAA curve has no tag (Germany is part of it), and a market with under 3 years of history (China, India for now) shows "building history". Comparing each country with itself means Brazil isn't flagged just for always paying more than the US. Within the euro the gap to Germany is credit risk, close to what credit default swaps price (those are paid data that may not be republished); across currencies it also carries inflation and currency risk, and the hover text says which. A rising benchmark narrows every gap, so when US yields jump, other markets can look safer for a while. **Sort → Riskiest first** orders by it; the table has a Risk column. Computed in `scripts/build-rates.mjs` (`riskOf`, `dailyRisk`; the European figures are fetched ten years back for it).
- **Yields at a glance:** above the cards, a column per market, **highest 10-year yield first**, coloured like the cards (the change, the curve or the real yield), with ↘ under an inverted curve; a column opens that market's curve.
- **Cards, table, order:** a card leads with the **10-year yield** (large) and its move, then the curve reading with a **sketch of today's curve** (the 10-year over a year on the monthly cards) and greys its date when it is more than 2 business days old. **Sort** by inverted first, 10-year, real yield or biggest move; **group** by region; or switch to a **table** with every figure. **How to read** explains the terms. The popup has a **Curve | History** switch: the curve now vs a week, a month and a year ago, or ten years of the slope (weekly; China and India build theirs up from when they were added).
- **Not included:** the Gulf states (their central banks publish auction results, not a daily curve), Morocco (Bank Al-Maghrib publishes a daily curve, but its website refuses requests from cloud servers such as GitHub's).
- **Its own view:** this page isn't a price heatmap, so `app/rates.mjs` draws it (tiles, plain-SVG charts sized to the popup, each market's curve in the shared popup at about two cards' size beside its card, a `?c=` address that opens it); `main.mjs` starts it instead of the price pipeline. Tile colors use the shared scale, in basis points: blue = yields rose.
- `scripts/build-rates.mjs` runs in the deploy job, **in the background** while the prices are fetched (a slow source can't delay them), and refetches only every 3 hours (the sources change once a day); once a week each fetch reaches back ten years for the weekly history, carried over in between. A market whose source keeps failing for a day trips the hourly freshness check, so a changed file format is caught the same day. A source that fails keeps its last curve, marked late; the sources health line has a **Bond yields** entry.

## CDS: heat.sala.company/cds/

How big each part of the **credit default swap** market is, and how stressed credit is right now, from three free official sources.

**This week** (two cards on top):

- **Credit stress, daily**: the credit part of the **US Treasury Office of Financial Research's Financial Stress Index**: how far credit spreads are from normal, weighted by how they move together. 0 is normal, below 0 calm (blue), above 0 stressed (red); it reached +7.6 in October 2008. Each US trading day, two business days behind. The popup has the monthly history since 2000, the last year day by day, and the whole index today by part (credit, equity valuation, funding, safe assets, volatility) and by region.
- **Index CDS, weekly**: index CDS and other credit swaps (tranches, credit swaptions, total return swaps) reported to US swap data repositories, from the **CFTC's Weekly Swaps Report** (public domain, about two weeks behind): the amount outstanding and its weekly change (the colour), what was traded that week and how many trades, the share cleared. The popup has the weekly history, the last six weeks, and splits by region and by grade (investment grade, high yield). Single-name CDS go to the SEC instead and aren't in it. The CFTC's pages show only the last five weeks, so the history is kept in `cds.json` itself and grows each week; the first run read the CFTC's archive files from the last 13 months.

**By group**, from the **Bank for International Settlements' OTC derivatives statistics** (free to republish):

| Card | BIS figure |
|---|---|
| Sovereign | Single-name CDS on sovereigns |
| Financials | Single-name CDS on financial firms |
| Non-financial | Single-name CDS on non-financial firms |
| AI and tech | **None**: the BIS doesn't split CDS by industry, so the card stays greyed with the reason |
| Index CDS | Index products (CDX, iTraxx and other indices) |
| Index options | All credit options (≈: the BIS doesn't split out index options; most credit options are on indices) |

- **Each card:** the notional amount outstanding at the latest half-year (net of double counting between dealers), its six-month change (the colour: blue grew, red shrank), its share of all CDS, its change in a year and a line of its history. A **headline** above gives the whole market ($12.85 tn at end-June 2026), its changes and its market value.
- **A card opens** its history since 2004 (index CDS since 2010), the last six half-years and who is on the other side (clearing houses, dealers, banks, hedge funds…). **The whole market ›** adds the breakdown by rating and by time left to run, and the market value. `?g=sov` links to a card; ↗ Share works as everywhere.
- **Not CDS prices.** Live CDS prices (spreads) are paid data. ISDA's SwapsInfo summaries are off limits too (no automated access or republishing). The public trade reports US regulators require were checked first (Dec 2026, from a GitHub runner): DTCC's carry every index CDS and option trade and most single names in plain words, but DTCC's terms forbid republishing or compiling them without written permission; ICE Trade Vault's licence covers only personal, non-commercial use; CME's refuses cloud servers. So they aren't used (decision 57).
- **Freshness:** the BIS publishes about five months after each half-year (end-June figures in November, end-December in May). `scripts/build-cds.mjs` refetches the 3 MB BIS file and the CFTC pages once a day and the OFR file every 6 hours, reusing the last copy in between; a source that fails keeps its last copy (with no copy at all, the deploy republishes the last file). The hourly freshness check alerts when the BIS or CFTC figures stop being fetched for three days, the latest half-year is over 13 months old, the latest CFTC week is over 24 days old, or the latest stress day is over a week old. The **CDS tab** shows today's credit stress (e.g. −0.81), red above 0 and blue below, in the same steps as the card; until the first stress copy exists it falls back to the whole market's six-month change.

## TradingView chart links

In the popup, the logo and name (and a small **TradingView ↗**) open that asset's TradingView chart in a new tab: the exchange pair its candles came from for coins (e.g. `BINANCE:ETHUSDT`), `FX_IDC:USDJPY` or `FX_IDC:JPYUSD` for currencies (following the quote switch), `TVC:GOLD`, `SILVER`, `PLATINUM`, `PALLADIUM` for metals, and the continuous front-month contract for energy (`NYMEX:CL1!`, `ICEEUR:BRN1!`, `NYMEX:HO1!`, `NYMEX:RB1!`, `NYMEX:NG1!`, `ICEENDEX:TFM1!`).

- **No dead links:** `scripts/tradingview.mjs` checks every candidate symbol against TradingView's public symbol lookup in the deploy job and saves the results in `tv.json`. The popup only links a symbol TradingView confirmed; otherwise there's no link.
- **Right coin:** a coin without a known exchange pair falls back to TradingView's generic `CRYPTO:XYZUSD`, used only when TradingView's description contains every word of the coin's name, so another coin with the same ticker can't slip in.
- **Gentle:** results are cached (found symbols re-checked every 2 weeks, missing ones every 3 days), at most 80 lookups per deploy, 0.25 s apart. TradingView rate-limits; a failed or limited lookup stops the run and is never recorded as missing.
- Visitors' browsers never contact TradingView unless they click the link.

## How it works

```
GitHub Actions: every 10 min (via cron-job.org)      Visitors (browser)
  scripts/build-data.mjs                                 index.html + signals.mjs
    ├─ rankings: CoinGecko → CoinLore → last copy          ├─ reads data.json and scorecard.json
    ├─ daily candles: Binance → Gate.io → OKX              │   (no market API calls, no rate limits)
    │    → MEXC → KuCoin → CoinGecko                       └─ same signal engine as the scorer
    ├─ tuned settings from params.json
    └─ data.json + scorecard.json ──► GitHub Pages

GitHub Actions: daily 00:20 UTC (via cron-job.org)
  scripts/score.mjs ─► data/scorecard.json (+ params.json on Sundays, if the tuner adopts new settings)
```

| File | What it is |
|---|---|
| `index.html` | The page: HTML, CSS, and its search and link-preview tags |
| `app/` | The page script, as ES modules: `markets.mjs` (everything market-specific, one adapter per market), `core.mjs` (helpers and state), `data.mjs` (indicators per tile), `render.mjs` (tiles, legend, table), `scorecard.mjs`, `interact.mjs` (popup, hover, clicks, switches), `main.mjs` (loading and refresh; it starts the page), `dxy.mjs` (forex dollar index bar), `fuel.mjs` (energy pump-price rows), `rates.mjs`, `predictions.mjs` and `names.mjs` (outcome-name matching shared with the predictions build) |
| `og-image.png`, `og-image-forex.png`, `og-image-metals.png`, `og-image-energy.png`, `og-image-etfs.png`, `og-image-rates.png`, `robots.txt` | The link-preview images (crypto, forex, metals, energy, ETFs and rates) and the robots file, published with the site (the deploy job also writes `sitemap.xml`) |
| `scripts/build-forex.mjs` | Builds `forex.json`: the currency list, both rate sources, business-day closes. Reuses the last file and refetches hourly |
| `scripts/score-forex.mjs` | Daily forex scorecard and weekly tuning |
| `scripts/build-metals.mjs` | Builds `metals.json` in the deploy job: gold, silver, platinum and palladium (exchange-api history refetched hourly, Swissquote current prices and a daily cross-check every build) plus PAXG, XAUT and Bitcoin copied from `data.json` |
| `scripts/build-energy.mjs` | Builds `energy.json` in the deploy job: six front-month energy futures from Yahoo Finance (full history hourly, the latest days every build) |
| `scripts/build-etfs.mjs` | Builds `etfs.json` in the deploy job: 112 US stock ETFs from Yahoo Finance (latest prices every build in 6 bulk requests, full history with volume hourly) |
| `scripts/build-months.mjs`, `app/months.mjs` | Builds `months/crypto.json`, `forex.json`, `metals.json`, `energy.json` and `etfs.json`: monthly open, high, low and close for up to 10 years (crypto from Binance, OKX or MEXC monthly candles; ETFs, energy and metals from Yahoo monthly bars, metals as COMEX/NYMEX futures; forex from the ECB through Frankfurter). Refetched once a day; the page adds the live price to this month. Draws the Months view, the market's grid (📅 Months on the summary line), the scorecard's calendar check and the rates cards' Months tab (decision 66) |
| `scripts/build-rates.mjs`, `app/rates.mjs` | Builds `rates.json` (official yield curves, refetched every 3 hours) and draws the rates page |
| `scripts/build-cds.mjs`, `app/cds.mjs` | Builds `cds.json` (BIS half-yearly groups and CFTC weekly figures, refetched daily; OFR credit stress every 6 hours) and draws the CDS page |
| `scripts/build-predictions.mjs`, `app/predictions.mjs`, `scripts/question-pages.mjs` | Builds `predictions.json` every 10 minutes (Polymarket, Kalshi, PredictIt, Manifold, Betfair; Kalshi's full list hourly), draws the predictions page, and writes the static question pages. Fetch cadence and why: [`docs/DECISIONS.md`](docs/DECISIONS.md) |
| `scripts/health.mjs` | Builds `health.json`, the sources health line in every page's footer |
| `scripts/build-fuel.mjs` | Builds `fuel.json`: weekly pump prices (US, UK, EU) and US refined-product spot prices, refetched every 6 hours |
| `scripts/pulse.mjs` | Builds `pulse.json` (under 1 KB: BTC, ETH, gold, Brent) for go.sala.company's live strip, plus `xm`, each market's headline figure for the market switch, from the files the deploy just made |
| `app/treemap.mjs` | The squarified treemap layout, shared by the predictions money map and the price pages' Map view |
| `docs/DECISIONS.md`, `docs/rebuild-prompts.md`, `CLAUDE.md` | Why things work as they do; the prompts that built the project; guidance for Claude Code |
| `scripts/backfill-universe.mjs`, `data/backfill-cache.json` | One-off: rebuilds the daily top-100 lists before recording began, gently (10 CoinGecko requests a minute, capped, resumable) |
| `scripts/tradingview.mjs` | TradingView chart links: candidate symbols per asset, checked in the deploy job and cached in `tv.json`; the page imports it to pick the link |
| `scripts/market-page.mjs`, `seo/` | Makes `/forex/`, `/metals/`, `/energy/`, `/etfs/` and `/rates/` from `index.html`, swapping in each market's search tags, About/FAQ and source credits |
| `params-forex.json`, `data/forex-scorecard.json`, `data/forex-extras.json` | Forex signal settings, the latest forex scorecard, and the cached extra-feed rates |
| `signals.mjs` | The shared signal engine: indicators, 🚀/😢 rules, relative strength and volume, scoring stats, tuner. Used by the page, the scorer and the tuner, so they always agree. |
| `tests/signals.test.mjs` | Unit tests: RSI against the StockCharts worked example, Bollinger/SMA against hand-computed values, scoring and tuning sanity checks |
| `tests/volume.test.mjs` | Unit tests: how daily volume is stored in `data.json` |
| `scripts/build-data.mjs` | Builds `data.json`: top-250 rankings plus 260 daily closes for the top 150 (enough for 100 after exclusions), with fallbacks across six data sources |
| `scripts/score.mjs` | Daily scorecard and weekly tuning (about 1,000 days of candles per coin) |
| `params.json` | Signal settings chosen by the tuner. Missing means the defaults in `signals.mjs` are used. |
| `data/scorecard.json` | Latest scorecard, committed daily by the bot |
| `data/pairs.json` | Each coin's exact USDT pair on Binance, Gate.io, OKX, MEXC and KuCoin, from CoinGecko's per-coin tickers. Refreshed weekly by the scorer (and for coins new to the top 100), so a ticker shared by two coins, or a renamed coin (Toncoin now trades as GRAM), can't pull in the wrong price history. |
| `.github/workflows/update-data.yml` | Builds `data.json` and deploys the site to GitHub Pages every 10 minutes and on every push to `main` |
| `.github/workflows/score-signals.yml` | Daily scoring (plus Sunday tuning). It commits the results, which also keeps the schedules from being paused for inactivity. |
| `.github/workflows/test.yml` | Runs the unit tests on every push to any branch |
| `.github/workflows/freshness.yml`, `scripts/check-fresh.mjs` | **Hourly freshness check** of the live site: fails (and GitHub emails you) if `data.json`, `forex.json`, `metals.json`, `energy.json`, `etfs.json`, `rates.json`, `predictions.json` (or a prediction venue keeps failing for a day) or a scorecard stops updating, even when every other job "succeeds". Two failures in a row open a **"Site data is stale" issue** (GitHub emails you) that closes itself on recovery; with the repo secrets `NTFY_TOPIC` (and `ALERT_EMAIL`) it also pushes to ntfy.sh and emails that address (decision 65) |
| `data/universe-history.json` | Each day's top-100 list, for the point-in-time scorecard |
| `.github/workflows/e2e.yml` | **Browser tests** (Playwright, headless Chrome) on every push to any branch: no outside API calls, filters, both stop states, the popup (fits a 13-inch screen, opens only on a resting mouse, closes when moving away, stays put when moving onto it, pins and closes), the phone bottom sheet, the Scorecard view, and the at-a-glance parts: the warning line, the summary line (counts match the tiles), the market-switch figures, the Map view, the week lines, the phone header (first tiles in the top third, ⚙ View), the rates column chart and the predictions news strip, and yes/no tiles (statement, labelled chance, the two-sided bar), and the market tabs (raised open tab joined to the panel, tabs in their figure's colour with a 2px outline), the CDS page (six cards in order, AI and tech explained, history, holders, the daily credit stress and weekly index CDS cards, links, sharing) |
| `tests/e2e/` | The browser tests, deterministic test data (`fixtures.mjs`) and a local server (`serve.mjs`, also `npm run dev`) |

**How the data stays safe and fresh:**
- The deploy job publishes to Pages without committing. The daily scorecard commit keeps the repo active, since GitHub pauses scheduled workflows after 60 days without commits.
- Each build reuses the previous `data.json`. Candles are refetched hourly (every 6 h for coins that come from CoinGecko). In between, the page updates today's candle with the latest price.
- If `data.json` is missing or more than 45 minutes old, the page runs the **same build script** (`scripts/build-data.mjs`, published with the site) in the browser, without the slow CoinGecko candle fallback. It does this **at most once per 10 minutes per browser** and caches the result, so reloads and other tabs make no extra API calls.
- Stablecoins, tokenized gold, wrapped/staked copies and fund tokens are excluded. The checkbox next to **How to read** brings them back.

## Running it yourself

- **Making changes:** work on a branch (a Claude session uses its own `claude/...` branch). The unit and browser tests run on every push to any branch; merge into `main` only when both pass. Only `main` deploys. Pull `main` before merging: the scorer commits to it every day.
- **Keep the docs in step:** a change that alters behaviour also updates this README, adds a decision to `docs/DECISIONS.md` when the reason is worth keeping, and adds a prompt to `docs/rebuild-prompts.md` for a new feature.

- **Design decisions:** [`docs/DECISIONS.md`](docs/DECISIONS.md) explains why things work as they do: prediction-market fetching and tiles, the reasons behind the rest of the site (data built in Actions, fallbacks, timers, the shared signal engine, the honest scorecard, colour, deploy safety) and how the repo is worked on.
- **Rules, lessons, ideas and the session log:** [`docs/BUSINESS-RULES.md`](docs/BUSINESS-RULES.md), [`docs/INTERFACE-RULES.md`](docs/INTERFACE-RULES.md), [`docs/LESSONS.md`](docs/LESSONS.md), [`docs/DESIGN-IDEAS.md`](docs/DESIGN-IDEAS.md), [`docs/CONVERSATION.md`](docs/CONVERSATION.md).
- **Rebuild from scratch:** [`docs/rebuild-prompts.md`](docs/rebuild-prompts.md) has the 35 prompts, in order, that built this project with Claude, up to 8 Dec 2026.
- **Manual runs:** go to **Actions → Update heatmap data → Run workflow**, or **Actions → Score signals → Run workflow**. Tick *"Run the tuner now"* to tune immediately.
- **Locally:** `node scripts/build-data.mjs data.json`, then serve the folder (for example `npx serve .`). Scoring: `node scripts/score.mjs --tune` (needs the live `data.json`, via `SITE_URL`). Tests: `npm test` (unit) and `npm run test:e2e` (browser). Preview with test data: `npm run dev`.
- **Checking a UI change from a Claude cloud session:** the live site and the deploy's files can't be reached from there, so check the change in the local preview (`npm run dev`, test data) with screenshots at laptop (1440×900) and phone (iPhone) sizes, in light and dark mode, before merging. Install the browser test runner at the version of the Playwright already on the machine (`npm install --no-save @playwright/test@<that version>`), so it finds the preinstalled browser.
- **Timers:** GitHub's own schedules proved unreliable (about 1 run in 15, and no daily runs), so **cron-job.org** starts the workflows through GitHub's API: the data update every 10 minutes, the scorer daily and the freshness check hourly, using a fine-grained token limited to this repo (Actions: read and write). The token expires in September 2027 and must then be renewed in all three cron-job.org jobs. GitHub's schedules stay on as a backup, and the page's in-browser fallback covers any gaps.

## Search engines and link previews

- **Title and description** are written for search results: "Crypto Heatmap: Top 100 Coins, RSI & Trend", under Google's length limits.
- **Canonical URL** `https://heat.sala.company/` and `robots` allowing indexing.
- **Link previews** (Open Graph and X): `og-image.png`, a 1200×630 screenshot of the heatmap. To refresh it, take a new 1200×630 screenshot of the page and replace the file.
- **Structured data** (JSON-LD): a `WebApplication` and an `FAQPage`. The FAQ questions are also shown as plain text in the **About this crypto heatmap** section at the bottom of the page, because Google wants FAQ markup to match visible text.
- **`robots.txt`** (in the repo) and **`sitemap.xml`** (written by the deploy job with today's date) are published with the site.
- **Analytics:** the shared GoatCounter snippet at the end of `index.html` (endpoint `salacompany.goatcounter.com`, not loaded on localhost), the same as the other sala.company sites. Market pages inherit it.
- To get it indexed faster, add the site in **Google Search Console** and submit `https://heat.sala.company/sitemap.xml`. The domain is already verified for GitHub, but Search Console needs its own verification (a TXT record at GoDaddy).

## Hosting setup

1. **Settings → Pages → Source: GitHub Actions.**
2. Custom domain `heat.sala.company`:
   - At GoDaddy, add a `CNAME` record from `heat` to `jamalxcode.github.io`.
   - **Enforce HTTPS** is on.
3. `sala.company` is a **verified domain** on the GitHub account, via the TXT record `_github-pages-challenge-jamalxcode`. Keep that record: it stops anyone else from using the domain on GitHub Pages.
4. The main site `sala.company` and `www` stay on Shopify. Only the `heat` subdomain points to GitHub.

*Not financial advice. Don't trust anyone, ever, including this page.*
