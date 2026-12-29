# The conversation, 12 Nov – 8 Dec 2026

A plain record of the Claude Code session that started this round of improvements: what was asked, what was done, and where it's written up. The prompts to rebuild it all are in [`rebuild-prompts.md`](rebuild-prompts.md) (26–34); the reasons in [`DECISIONS.md`](DECISIONS.md) (27–60).

## 1. Getting started (12 Nov)

- **"Read up on heat.sala.company from its GitHub; we'll improve it from here."** The repo was attached to the session, cloned, read (README, CLAUDE.md, DECISIONS, tests) and summarised; all unit tests passed.
- **The session had opened on a different repository**, whose name kept coming up; from then on the work stayed in this repo only. Ordinary words that resembled that name were reworded to plain ones (decision 27, lesson "Know which repo").
- **"Update all design decisions, convo and readme."** The decisions doc grew from prediction markets only to the whole site (12–29), the rebuild prompts from 12 to 26, the README intro listed every page.

## 2. First critique: "how can it be made more visually useful and immediate?" (13 Nov)

Screenshots of the local preview showed the data was there but the reader had to work out the story; on a phone the controls filled most of the first screen and the warning covered the header. Nine changes, all built ("do it all"): a headline above the tiles, each market's figure on the market switch, a Map view, a week's line on tiles, a narrower grey band, the warning as a slim line, a compact phone header, yield-first rate cards with a bar chart, and one news strip on predictions. Decisions 30–38, prompt 26.

## 3. Second critique: "what else can be improved?" (13 Nov)

Past the first screen: the coin card led with numbers, its labels overprinted, there was no search or watchlist on price pages, the scorecard kept the price controls, the first view waited for data. Nine more changes ("do it all"): the card in words, fixed labels, search (`/`), a year range, ☆ watchlist, scorecard without controls, instant repeat visits, a tidier table, small fixes. Decisions 40–46, prompt 27.

## 4. "Which answer is winning?" (13 Nov)

From a live tile ("Putin out as President of Russia by June 30, 2027? · Almost certain · No, it won't · 92%"): five suggestions offered; **1, 3 and 5 combined**: the answer as a statement with ✓/✗, the number labelled "chance", and a Yes/No bar. Then **the Yes side of the bar 3px thicker**. A decided question now reads as a result. Decisions 47–49, prompt 28.

## 5. Folder tabs (13–16 Nov)

- **"Make the market line bigger, eye-catching, like folder tabs."** The switch became a row of tabs, the open one joined to the panel (decision 50); the laptop first-tile limit moved to 40% because of the extra row.
- **"Fill each tab with its percentage's colour, a bit lighter, and a thicker outline; confirm before coding."** Confirmed first, then built: lighter fills, 2px outlines, the open tab kept in the panel's colour (decision 51).
- The way visual changes are agreed (screenshot → options → confirm → build → check) became decision 52.

## 6. Writing it down (16 Nov)

**"Save to the repo design ideas, lessons learned, the conversation, business rules and interface rules"**, and **"update the README to reflect the latest updates; make it a fun read"**: this file, [`DESIGN-IDEAS.md`](DESIGN-IDEAS.md), [`LESSONS.md`](LESSONS.md), [`BUSINESS-RULES.md`](BUSINESS-RULES.md), [`INTERFACE-RULES.md`](INTERFACE-RULES.md), and a rewritten README opening.

## 7. Sharing (19 Nov)

**"Add a share function to send cards to WhatsApp, email, etc., e.g. an interesting prediction market card or a price."** Every card got ↗ Share: the phone's share sheet (with the card as a picture), WhatsApp, Telegram, X, email, Copy text and Save image. The browser test caught a real bug: saving the picture closed the card. Decision 54, prompt 31.

Then **"show the question asked followed by the link, not just a url, so it's cleaner in WhatsApp; the same for crypto, bonds; and explain what the link is about"**: every message and each card's 🔗 Copy link now lead with the question or name, then the answer, then "👉 Live odds from every venue, updated every 10 min: link" (or the coin's / bond market's version), and the share sheet gets it all as one text so WhatsApp keeps the question. Decision 55.

## 8. Bigger prices (21 Nov)

**"On a tile the percentage change is bigger than the price; show the price 2 points bigger, keep the change large."** On detailed tiles the price is now 18px bold against the change's 16px (16.5 and 14.5px on phones); heatmap tiles keep theirs. Decision 56.

## 9. A CDS tab (8 Dec)

**"A new tab for credit default swaps, arranged by sovereign; corporate financials, non-financial, AI and tech; index CDS; index options. Before coding, is the data available?"** Answered: the professional prices are paid; the regulators' public trade tapes are free to read. A check from a GitHub runner found DTCC's tape rich (index trades by the hundred, single names often named) but its terms forbid republishing. **"Check the other repositories; if OK build it, if not use the BIS."** ICE Trade Vault's terms allow only personal use and CME refuses cloud servers, so the tab was built from the BIS's free half-yearly statistics: market size, not prices, with AI and tech shown as unavailable with the reason. Building it also fixed the phone tabs so the open one is always in view. Decisions 57–58, prompt 32.

## 10. Fresher CDS figures (8 Dec)

**"Any alternative sources for CDS data?"** Listed the candidates. **"We don't need real time, even if updated daily, let's use what's available."** Checked from a runner: the CFTC's weekly swaps report is public domain (weekly index CDS outstanding, traded, by region and grade); the OFR's financial stress index is a daily CSV with a credit part; ISDA's SwapsInfo forbids automated access; DTCC's weekly reports are gone. Added "This week" cards for daily credit stress and weekly index CDS above the half-yearly groups. Decision 59, prompt 33.

## 11. The CDS tab shows the credit stress (8 Dec)

**"Make the CDS tab show the daily credit stress."** The tab now shows the level (−0.81, blue for calm) instead of the half-yearly change. Decision 60, prompt 34.

## 12. Alerts and a calmer page (26 Dec)

**"Critique heat.sala.company"**, then **"do 1 (make it an email alert also) 2 3A 4 5 6 7"**:
- Stale data now opens a GitHub issue, which GitHub emails about. An ntfy push and email follow once the secrets are set.
- Every tab says plainly when its data is an hour or more old.
- The header is slimmer and the phone tabs fit in two rows.
- CDS market size is grey.
- Small prediction markets fold away.
- Cut-off text is fixed.

Decision 65, prompt 35.

## 13. Months (28 Dec)

**"This is an interesting chart, can we have it as an extra view following P&F, give me 10 suggestions"**, then **"do all"**. Every price card now has Price · P&F · **Months**:
- A month-by-month grid with honest averages ("6/9 up", median).
- A Weeks strip and a calendar check.
- The market's own grid, a calendar card on the scorecard, and a Months tab on rates.

Decision 66, prompt 36.

## 14. Colour-blind friendly (28 Dec)

**"Lets have it more color blind friendly and obvious if something goes up and down, give me 20 suggestions"**, then **"do 1 2 3 4 5 6 8 9 11 12 17"**. Rises and falls now differ by arrow, edge, stripes, corner and lean, and down turns light orange instead of dark red (decision 68). Before that: Months cells got bigger for up and smaller for down.

## 15. Fixes after looking at the real thing (28–29 Dec)

- **"For the S&P ETF, the average line is overwriting the squares."** The Average row's "7/10 up" counts were wider than the cells. They now read "7/10" with a wider label column. In the same pass, at the user's request, Months cells got bigger for up months and smaller for down ones.
- **The stale-data alert fired** on the CDS page's CFTC week. The CFTC itself hadn't published since 4 December over the holidays, so the check now allows a month (decision 67).
- **"It needs cleaning up, there is overlap, and when you scroll the pop out stays where it is"** (rates). The rates Months tab now shows months as rows, and the full grid never gets narrower than 700 px. A pinned card now moves with the page until it reaches the window's edge (decision 69).
- **"The months view on the iPhone is not correct compared to the web browser."** The numbers matched. Two things made it look wrong:
  - The phone's Average column covers every year, not just the three shown; it now says so.
  - Dark mode ran its colours the other way round. Picked "Match light mode": dark mode now uses the light-mode colours (decision 70).

## How the session worked

- Every change went to the session's `claude/...` branch, through unit and browser tests on GitHub, then to `main` (which deploys live).
- The live site couldn't be opened from the session, so every visual change was checked in the local preview with test data, laptop and phone, light and dark, and screenshots were shared before merging.
- Each change updated the README, the decisions and the rebuild prompts in the same commit.
