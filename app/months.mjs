// Months: the third chart in a price card (Price · P&F · Months), month-by-month returns with years as rows, plus a
// Weeks strip, the same grid for the whole market under the summary line, a calendar check on the scorecard, and a
// Months tab on the rates cards (decision 66). The arithmetic is in /scripts/build-months.mjs, shared with the
// builder and the unit tests; this file only draws.
import { esc, fmtPrice, M, MARKET, S, store } from './core.mjs';
import { averageSeries, change, flip, fromDaily, monthCalls, monthGrid, withLive, ymOf } from '/scripts/build-months.mjs';
import { chartUrl, pick } from '/scripts/tradingview.mjs';

const MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const MONTH = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
const PHONE_YEARS = 3;                   // a phone shows the last three years and the averages; "All years" opens the rest

/* ---------- the monthly file (months/<market>.json), fetched the first time a Months view opens ---------- */
let file = null, loading = null;
const waiters = new Set();
export function loadMonths(done) {
  if (file) return file;
  if (done) waiters.add(done);
  loading ||= fetch(`/months/${M.key}.json?b=${Math.floor(Date.now() / 36e5)}`)
    .then(r => r.ok ? r.json() : null).catch(() => null)
    .then(j => { file = j?.series ? j : { series: {} }; for (const w of waiters) w(); waiters.clear(); });
  return null;
}
export const monthsReady = () => !!file;

// one asset's monthly series: the file's (forex flipped when shown currency-first), else built from the daily closes
// on this page; the live price goes into the current month either way
function seriesFor(c) {
  const raw = file?.series?.[c.id];
  let s = raw?.c?.length >= 2 ? raw : null, src;
  if (s) {
    src = raw.src ? `${raw.src} monthly candles` : file.src;
    const rawSym = S.raw?.markets?.find(m => m.id === c.id)?.symbol || '';
    if (M.quoteSwitch && S.quote === 'usd' && rawSym.startsWith('USD/')) s = flip(s);
  } else {
    const h = S.hist[c.id];
    s = h?.closes?.length ? fromDaily(h.closes) : null;
    src = 'built from the daily closes on this page (the longer monthly history isn’t available for it)';
  }
  return s && { s: withLive(s, c.current_price, ymOf(Date.now())), src, daily: !raw };
}

/* ---------- drawing ---------- */
const binsOf = unit => unit === 'bp' ? M.bins['1m'] : M.bins['30d'];
function cls(v, unit, k = 1) {
  if (v == null) return 'mg-na';
  const b = binsOf(unit).map(x => x * k), a = Math.abs(v), n = a < b[0] ? 0 : a < b[1] ? 1 : a < b[2] ? 2 : a < b[3] ? 3 : 4;
  return n ? (v > 0 ? 'h' : 'h-') + n + (v > 0 ? ' mg-up' : ' mg-dn') : 'h0';   // up: a bit bigger, darker edge; down: smaller, lighter edge, striped; flat: plain
}
const flatM = (v, unit, k) => Math.abs(v) < binsOf(unit)[0] * k;
// a figure in words (+3.2%, −12%, +18) or, in a grid cell, with its arrow and no unit (▲3.2, ▼12): colour is never alone
// (k: the cell's colour steps, ×2.5 for a year; a flat cell, plain grey, gets a sign instead of an arrow: decision 68)
export function fmtM(v, unit = '%', arrow = true, k = 1) {
  if (v == null) return '–';
  const flat = arrow && flatM(v, unit, k);
  const a = Math.abs(v), sign = arrow && !flat ? (v > 0 ? '▲' : v < 0 ? '▼' : '') : (v > 0 ? '+' : v < 0 ? '−' : '±');
  return unit === 'bp' ? `${sign}${Math.round(a)}` : `${sign}${a.toFixed(a >= 100 ? 0 : 1)}${arrow ? '' : '%'}`;
}
const unitWord = unit => unit === 'bp' ? ' bp' : '';
const upOf = (x, n) => `up ${x} of ${n} year${n === 1 ? '' : 's'}`;

// the one line in words above the grid (best and worst month on average, this year so far)
export function sayMonths(g, name = '') {
  const ms = g.months.map((m, i) => ({ ...m, i })).filter(m => m.n >= 2 && m.avg != null);
  const u = unitWord(g.unit), cur = g.years.find(r => r.toDate);
  if (ms.length < 2) return `Only ${g.years.reduce((n, r) => n + r.cells.filter(x => x.r != null).length, 0)} months of history${name ? ` for ${esc(name)}` : ''} so far: an average needs at least two years of the same month.`;
  const best = ms.reduce((a, b) => b.avg > a.avg ? b : a), worst = ms.reduce((a, b) => b.avg < a.avg ? b : a);
  return `Best month on average: <b>${MONTH[best.i]}</b> (${fmtM(best.avg, g.unit, false)}${u}, ${upOf(best.up, best.n)})`
    + ` · worst: <b>${MONTH[worst.i]}</b> (${fmtM(worst.avg, g.unit, false)}${u}, ${upOf(worst.up, worst.n)})`
    + (cur?.year != null ? ` · this year so far <b>${fmtM(cur.year, g.unit, false)}${u}</b>` : '');
}

const cell = (x, unit) => `<td class="${cls(x.r, unit)}${x.now ? ' mg-now' : ''}"${x.r != null ? ` data-ym="${x.ym}" tabindex="0"` : ''} title="${esc(`${MONTH[+x.ym.slice(5) - 1]} ${x.ym.slice(0, 4)}${x.now ? ' (to date)' : ''}: ${x.r == null ? 'no data' : fmtM(x.r, unit, false) + unitWord(unit)}`)}">${x.r == null ? '' : fmtM(x.r, unit)}</td>`;
const yearCell = (r, unit) => `<td class="mg-y ${cls(r.year, unit, 2.5)}${r.toDate ? ' mg-now' : ''}" title="${esc(`${r.y}${r.toDate ? ' to date' : ''}: ${r.year == null ? 'no full year' : fmtM(r.year, unit, false) + unitWord(unit)}`)}">${r.year == null ? '' : fmtM(r.year, unit, true, 2.5)}</td>`;
const avgCell = (m, unit) => `<td class="mg-avg ${cls(m.avg, unit)}" title="${esc(m.n ? `Average ${fmtM(m.avg, unit, false)}${unitWord(unit)}, median ${fmtM(m.med, unit, false)}${unitWord(unit)}, ${upOf(m.up, m.n)}` : 'no full month yet')}">${m.n ? `${fmtM(m.avg, unit)}<small>${m.up}/${m.n}</small>` : ''}</td>`;

// The grid twice: wide (laptop; years as rows) and tall (phone; months as rows, the last three years as columns)
export function gridHTML(g, sel = null) {
  const u = g.unit, cap = u === 'bp' ? 'change in the 10-year yield, basis points' : 'change over the month, %';
  const wide = `<table class="mg mg-wide"><caption class="mg-cap">Month by month, ${cap}</caption>
    <thead><tr><th scope="col"></th>${MON.map(m => `<th scope="col">${m}</th>`).join('')}<th scope="col">Year</th></tr></thead><tbody>
    ${g.years.map(r => `<tr><th scope="row">${r.y}</th>${r.cells.map(x => cell(x, u)).join('')}${yearCell(r, u)}</tr>`).join('')}
    <tr class="mg-avgrow"><th scope="row">Average</th>${g.months.map(m => avgCell(m, u)).join('')}<td class="mg-avg mg-y ${cls(g.yearAvg, u, 2.5)}" title="${esc(g.yearN ? `Average year ${fmtM(g.yearAvg, u, false)}, ${upOf(g.yearUp, g.yearN)}` : '')}">${g.yearN ? `${fmtM(g.yearAvg, u, true, 2.5)}<small>${g.yearUp}/${g.yearN}</small>` : ''}</td></tr>
    <tr class="mg-medrow"><th scope="row">Median</th>${g.months.map(m => `<td>${m.n ? fmtM(m.med, u, false) : ''}</td>`).join('')}<td>${g.yearN ? fmtM(g.yearMed, u, false) : ''}</td></tr>
    </tbody></table>`;
  const ys = g.years.slice(0, PHONE_YEARS);
  const tall = `<table class="mg mg-tall"><caption class="mg-cap">The last ${ys.length} years, ${cap}. The average is over all ${g.years.length} years${g.years.length > ys.length ? ', not just these' : ''}.</caption>
    <thead><tr><th scope="col"></th>${ys.map(r => `<th scope="col">${r.y}</th>`).join('')}<th scope="col" class="mg-avgh">Average<small>all ${g.years.length} years</small></th></tr></thead><tbody>
    ${MON.map((m, i) => `<tr><th scope="row">${m}</th>${ys.map(r => cell(r.cells[i], u)).join('')}${avgCell(g.months[i], u)}</tr>`).join('')}
    <tr class="mg-yrow"><th scope="row">Year</th>${ys.map(r => yearCell(r, u)).join('')}<td class="mg-avg ${cls(g.yearAvg, u, 2.5)}">${g.yearN ? `${fmtM(g.yearAvg, u, true, 2.5)}<small>${g.yearUp}/${g.yearN}</small>` : ''}</td></tr>
    </tbody></table>`;
  return { wide, tall, sel };
}

/* ---------- state of the open view: mode, the clicked month, all years on a phone ---------- */
const st = { id: null, mode: store.get('hm.monthsMode') === 'weeks' ? 'weeks' : 'months', ym: null, all: false };
const reset = id => { if (st.id !== id) Object.assign(st, { id, ym: null, all: false }); };

// a clicked month: its open, high, low, close, the change, its biggest day (when the daily closes cover it) and a
// link to the monthly chart on TradingView
function infoHTML(c, s, ym, unit) {
  const i = (+ym.slice(0, 4) * 12 + +ym.slice(5)) - (+s.m0.slice(0, 4) * 12 + +s.m0.slice(5));
  if (i < 0 || i >= s.c.length) return '';
  const prev = i > 0 ? s.c[i - 1] : s.o[0], r = change(prev, s.c[i], unit), now = ym === ymOf(Date.now());
  const f = unit === 'bp' ? v => v == null ? '—' : `${v.toFixed(2)}%` : v => v == null ? '—' : fmtPrice(v);
  let big = '';
  const pts = c && S.hist[c.id]?.closes;
  if (pts?.length && unit !== 'bp') {
    let best = null;
    for (let k = 1; k < pts.length; k++) if (ymOf(pts[k][0]) === ym) { const d = change(pts[k - 1][1], pts[k][1]); if (d != null && (!best || Math.abs(d) > Math.abs(best.d))) best = { d, t: pts[k][0] }; }
    if (best) big = ` · biggest day <b>${fmtM(best.d)}</b> on ${new Date(best.t).getUTCDate()} ${MON[new Date(best.t).getUTCMonth()]}`;
  }
  const tv = c && pick(c, S.raw?.hist?.[c.id], MARKET, S.tv, S.quote === 'usd');
  return `<p class="mg-info" role="status"><b>${MONTH[+ym.slice(5) - 1]} ${ym.slice(0, 4)}</b>${now ? ' (to date)' : ''}: <span class="cell-heat ${cls(r, unit)}">${fmtM(r, unit)}${unitWord(unit)}</span>
    · ${unit === 'bp' ? 'from' : 'open'} ${f(prev)}${unit === 'bp' ? ` to ${f(s.c[i])}` : ` · high ${f(s.h[i])} · low ${f(s.l[i])} · close ${f(s.c[i])}`}${big}
    ${tv ? ` · <a href="${chartUrl(tv)}&interval=1M" target="_blank" rel="noopener noreferrer">monthly chart on TradingView ↗</a>` : ''}</p>`;
}

// the calendar check for one asset: "up most years, so up again?" against guessing up every time
function callsHTML(s) {
  const k = monthCalls(s);
  if (k.calls < 6) return '';
  const pc = x => `${Math.round(x / k.calls * 100)}%`;
  return `<p class="d-src mg-calls">Calendar check: guessing each month from its earlier years (“up most years, so up again”) was right <b>${k.hits} of ${k.calls}</b> times (${pc(k.hits)}); guessing “up” every time was right ${k.upHits} (${pc(k.upHits)}). Past months don’t predict the next one.</p>`;
}

// Weeks: the last 52 weeks (Monday to Sunday, UTC) from the daily closes, a square each
function weeksHTML(c) {
  const pts = S.hist[c.id]?.closes;
  if (!pts?.length) return '<p class="d-src">No daily closes yet.</p>';
  const wk = t => Math.floor((t / 864e5 + 3) / 7);              // weeks since a Monday
  const ends = new Map();
  for (const [t, v] of pts) ends.set(wk(t), [t, v]);
  const live = c.current_price > 0 ? c.current_price : null, cur = wk(Date.now());
  if (live) ends.set(cur, [Date.now(), live]);
  const ks = [...ends.keys()].sort((a, b) => a - b), rows = [];
  for (let i = 1; i < ks.length; i++) if (ks[i] - ks[i - 1] === 1) rows.push({ k: ks[i], t0: (ks[i] * 7 - 3) * 864e5, r: change(ends.get(ks[i - 1])[1], ends.get(ks[i])[1]), now: ks[i] === cur });
  const last = rows.slice(-52);
  if (!last.length) return '<p class="d-src">Not enough daily closes for weeks yet.</p>';
  const up = last.filter(x => x.r > 0).length, best = last.reduce((a, b) => b.r > a.r ? b : a), worst = last.reduce((a, b) => b.r < a.r ? b : a);
  const day = t => `${new Date(t).getUTCDate()} ${MON[new Date(t).getUTCMonth()]}`;
  return `<p class="mg-sum">Up <b>${up} of ${last.length}</b> weeks · best: week of ${day(best.t0)} <b>${fmtM(best.r, '%', false)}</b> · worst: week of ${day(worst.t0)} <b>${fmtM(worst.r, '%', false)}</b></p>
    <div class="wk-grid" role="list" aria-label="The last ${last.length} weeks, oldest first">${last.map(x => `<span role="listitem" class="wk ${cls(x.r, '%', 0.25)}${x.now ? ' mg-now' : ''}" title="${esc(`Week of ${day(x.t0)}${x.now ? ' (to date)' : ''}: ${fmtM(x.r, '%', false)}`)}">${x.r == null ? '' : fmtM(x.r, '%', false).replace('%', '')}</span>`).join('')}</div>
    <p class="d-src">Each square is a week, Monday to Sunday (UTC), oldest first, from the daily closes. Colour uses a quarter of the month’s steps.</p>`;
}

// The card's Months view (#detail, laptop and phone)
export function monthsView(c, redraw) {
  reset(c.id);
  if (!file) { loadMonths(redraw); return '<p class="d-src mg-loading">Loading monthly closes…</p>'; }
  const mode = `<div class="seg mg-mode" role="group" aria-label="Months or weeks">${[['months', 'Months'], ['weeks', 'Weeks']].map(([v, l]) => `<button data-mmode="${v}" aria-pressed="${st.mode === v}">${l}</button>`).join('')}</div>`;
  if (st.mode === 'weeks') return `<div class="mg-box">${mode}${weeksHTML(c)}</div>`;
  const x = seriesFor(c);
  if (!x) return `<div class="mg-box">${mode}<p class="d-src">No history yet.</p></div>`;
  const g = monthGrid(x.s), t = gridHTML(g);
  return `<div class="mg-box${st.all ? ' mg-all' : ''}">${mode}<p class="mg-sum">${sayMonths(g, c.name)}</p>
    <div class="mg-scroll">${t.wide}</div>${t.tall}
    ${g.years.length > PHONE_YEARS ? `<button type="button" class="btn mg-allbtn" data-mall aria-expanded="${st.all}">${st.all ? 'Last 3 years' : `All ${g.years.length} years`}</button>` : ''}
    ${st.ym ? infoHTML(c, x.s, st.ym, '%') : '<p class="d-src mg-hint">Click a month for its open, high, low and close.</p>'}
    ${callsHTML(x.s)}
    <p class="d-src">Each cell is the change from one month’s close to the next (UTC); the dashed cell is this month so far, left out of the averages. “6/9” under an average = the month rose in 6 of 9 years. Up months are drawn a little bigger with a darker edge, down months a little smaller with a lighter edge. Source: ${esc(x.src)}.</p></div>`;
}
// clicks inside a Months view; true when handled (then the caller redraws)
export function monthsClick(e) {
  if (!e.target.closest('.mg-box') || e.target.closest('.mg-rates, .mg-market')) return false;
  const m = e.target.closest('[data-mmode]');
  if (m) { st.mode = m.dataset.mmode; store.set('hm.monthsMode', st.mode); return true; }
  if (e.target.closest('[data-mall]')) { st.all = !st.all; return true; }
  const td = e.target.closest('td[data-ym]');
  if (td && td.closest('.mg-box')) { st.ym = st.ym === td.dataset.ym ? null : td.dataset.ym; return true; }
  return false;
}

/* ---------- the whole market, under the summary line ---------- */
export function marketMonthsHTML(coins, redraw) {
  if (!file) { loadMonths(redraw); return '<p class="d-src mg-loading">Loading monthly closes…</p>'; }
  const members = M.ranked ? [...coins].sort((a, b) => (a.market_cap_rank ?? 1e9) - (b.market_cap_rank ?? 1e9)).slice(0, 10) : coins;
  const s = averageSeries(members.map(c => seriesFor(c)?.s), Math.min(3, members.length));
  if (!s) return '<p class="d-src">Not enough history for a market grid yet.</p>';
  const g = monthGrid(s), t = gridHTML(g), who = M.ranked ? `today’s top ${members.length} ${M.noun} by market cap` : `the ${members.length} ${M.noun} on this page`;
  return `<div class="mg-box mg-market${st.allMarket ? ' mg-all' : ''}"><h2>Month by month: ${esc(who)}, equal weight</h2><p class="mg-sum">${sayMonths(g)}</p>
    <div class="mg-scroll">${t.wide}</div>${t.tall}
    ${g.years.length > PHONE_YEARS ? `<button type="button" class="btn mg-allbtn" data-mall-market aria-expanded="${!!st.allMarket}">${st.allMarket ? 'Last 3 years' : `All ${g.years.length} years`}</button>` : ''}
    <p class="d-src">Each month averages the moves of ${esc(who)} that have that month (at least three). These are today’s members, so past years leave out those that dropped off the list, and the past looks better than it was. Compare a single ${esc(M.one)}’s Months view with this.</p></div>`;
}
export const toggleMarketAll = () => { st.allMarket = !st.allMarket; };

/* ---------- the scorecard: does the calendar call the month? ---------- */
export function monthsScoreHTML(redraw) {
  if (!file) { loadMonths(redraw); return ''; }
  let calls = 0, hits = 0, upHits = 0, n = 0;
  for (const c of S.coins) { const x = seriesFor(c); if (!x || x.daily) continue; const k = monthCalls(x.s); calls += k.calls; hits += k.hits; upHits += k.upHits; if (k.calls) n++; }
  if (calls < 20) return '';
  const pc = v => `${(v / calls * 100).toFixed(0)}%`;
  return `<div class="sc-card"><h2>The calendar <span class="sc-muted">does a month’s past say where it goes?</span></h2>
    <p>Across <b>${n} ${esc(M.noun)}</b>, guessing each month from the same month in earlier years (“up most years, so up again”) was right <b>${hits.toLocaleString()} of ${calls.toLocaleString()}</b> times (${pc(hits)}). Guessing “up” every time was right ${pc(upHits)}.</p>
    <p class="sc-muted">${hits / calls - upHits / calls > 0.03 ? 'A small edge over guessing up, on few years each: treat it as a hint at most.' : 'No edge over simply guessing “up”: the Months view shows what happened, not what will.'} Each ${esc(M.one)}’s own check is under its Months view.</p></div>`;
}

/* ---------- rates: a Months tab on each card, from its 10-year yield (weekly up to ten years, else daily) ---------- */
const rst = { id: null, ym: null, all: false };
export function ratesMonthsHTML(c) {
  if (rst.id !== c.id) Object.assign(rst, { id: c.id, ym: null, all: false });
  const src = c.long?.d?.length > 20 ? c.long : c.series;
  if (!src?.d?.length) return '<p class="r-muted">Not enough history yet.</p>';
  const s = fromDaily(src.d.map((d, i) => [src.t0 + d * 864e5, src.y10[i]]).filter(p => p[1] != null));
  if (!s) return '<p class="r-muted">Not enough history yet.</p>';
  const g = monthGrid(s, Date.now(), 'bp'), t = gridHTML(g);
  return `<div class="mg-box mg-rates${rst.all ? ' mg-all' : ''}"><p class="mg-sum">${sayMonths(g, c.name)}</p>
    <div class="mg-scroll">${t.wide}</div>${t.tall}
    ${g.years.length > PHONE_YEARS ? `<button type="button" class="btn mg-allbtn" data-mall aria-expanded="${rst.all}">${rst.all ? 'Last 3 years' : `All ${g.years.length} years`}</button>` : ''}
    ${rst.ym ? infoHTML(null, s, rst.ym, 'bp') : ''}
    <p class="r-muted">The change in the 10-year yield from one month’s last ${src === c.long ? 'weekly' : 'daily'} reading to the next, in basis points (1 bp = 0.01 pt); blue = yields rose. The dashed cell is this month so far.</p></div>`;
}
export function ratesMonthsClick(e) {
  if (e.target.closest('[data-mall]')) { rst.all = !rst.all; return true; }
  const td = e.target.closest('td[data-ym]');
  if (td && td.closest('.mg-rates')) { rst.ym = rst.ym === td.dataset.ym ? null : td.dataset.ym; return true; }
  return false;
}
