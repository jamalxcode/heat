// Monthly closes for the "Months" view in each price card (decision 66): a grid of month-by-month returns, years as
// rows, like the classic "Bitcoin monthly returns" table, but in the site's colours and with honest averages.
//   node scripts/build-months.mjs <out dir> <data.json> <forex.json> <metals.json> <energy.json> <etfs.json>
//   (env PREV_URL = the last published months/ folder, e.g. https://heat.sala.company/months)
// Writes <out dir>/crypto.json, forex.json, metals.json, energy.json and etfs.json. Each holds, per asset, its monthly
// open, high, low and close as far back as the source has them (up to 10 years). The current month is in there too,
// as of the fetch; the page swaps in the live price, so a daily refetch is enough (completed months never change).
// Sources, the same ones the site already uses for daily prices:
//   - crypto: the exchange each coin's daily candles come from (Binance, OKX or MEXC monthly candles, USDT pairs);
//     a coin found on none of them gets no file entry and the page builds its months from its daily closes
//   - ETFs and energy: Yahoo Finance's public chart data, monthly bars
//   - metals: Yahoo's front-month COMEX/NYMEX futures (gold GC=F, silver SI=F, platinum PL=F, palladium PA=F), a
//     close stand-in for spot over a month; tokenized gold and Bitcoin are copied from the crypto file
//   - forex: the ECB's reference rates through Frankfurter (one request for every day since 2016), USD/XXX
// Everything here except build() and the fetchers is plain arithmetic, shared with the page (app/months.mjs) and the
// unit tests, so it has no imports and no Node-only code.

export const FMT = 1;
export const REFETCH = 20 * 3600e3;          // completed months never change: once a day is plenty
const YEARS = 10;
const DAY = 864e5;
const UA = { 'user-agent': 'Mozilla/5.0 (heat.sala.company data job)', accept: 'application/json' };

/* ---------- arithmetic (page, tests and builder) ---------- */
export const ymOf = t => new Date(t).toISOString().slice(0, 7);                    // ms → 'YYYY-MM' (UTC)
export const ymAdd = (ym, k) => { const n = +ym.slice(0, 4) * 12 + (+ym.slice(5, 7) - 1) + k; return `${Math.floor(n / 12)}-${String(n % 12 + 1).padStart(2, '0')}`; };
export const ymDiff = (a, b) => (+a.slice(0, 4) * 12 + +a.slice(5, 7)) - (+b.slice(0, 4) * 12 + +b.slice(5, 7));   // months from b to a
const r6 = v => v == null || !isFinite(v) ? null : +v.toPrecision(6);

// rows [[ms or 'YYYY-MM', o, h, l, c], …] in any order (a repeated month keeps its last row) → { m0, o, h, l, c },
// one entry per calendar month from the first to the last (a month with no row is carried from the close before it)
export function toSeries(rows) {
  const by = new Map();
  for (const [t, o, h, l, c] of rows) if (c > 0) by.set(typeof t === 'string' ? t : ymOf(t), [o > 0 ? o : null, h > 0 ? h : null, l > 0 ? l : null, c]);
  if (!by.size) return null;
  const ks = [...by.keys()].sort(), m0 = ks[0], n = ymDiff(ks.at(-1), m0) + 1, s = { m0, o: [], h: [], l: [], c: [] };
  for (let i = 0; i < n; i++) {
    const x = by.get(ymAdd(m0, i)), prev = s.c[i - 1] ?? null;
    const [o, h, l, c] = x || [prev, prev, prev, prev];
    s.o.push(r6(o)); s.h.push(r6(h)); s.l.push(r6(l)); s.c.push(r6(c));
  }
  return s;
}
// daily closes [[ms, close], …] (sorted) → the same shape; the first month's open is unknown (its days before the
// history starts are missing), so it has no return
export function fromDaily(pts) {
  const rows = new Map();
  for (const [t, v] of pts) {
    if (!(v > 0)) continue;
    const k = ymOf(t), r = rows.get(k);
    if (!r) rows.set(k, [k, v, v, v, v, t]);
    else { r[2] = Math.max(r[2], v); r[3] = Math.min(r[3], v); r[4] = v; }
  }
  const s = toSeries([...rows.values()]);
  if (s) s.o[0] = null;
  return s;
}
// the live price into the current month (ym = this month, UTC): its close, and its high or low if beyond them
export function withLive(s, price, ym) {
  if (!s || !(price > 0)) return s;
  const out = { ...s, o: [...s.o], h: [...s.h], l: [...s.l], c: [...s.c] }, last = ymAdd(s.m0, s.c.length - 1);
  if (last === ym) { const i = s.c.length - 1; out.c[i] = price; out.h[i] = Math.max(out.h[i] ?? price, price); out.l[i] = Math.min(out.l[i] ?? price, price); }
  else if (ymDiff(ym, last) === 1) { out.o.push(s.c.at(-1)); out.h.push(Math.max(s.c.at(-1), price)); out.l.push(Math.min(s.c.at(-1), price)); out.c.push(price); }
  return out;
}
// 1 / rate on every value (forex shown currency-first): high and low swap
export const flip = s => s && { ...s, o: s.o.map(v => v && 1 / v), h: s.l.map(v => v && 1 / v), l: s.h.map(v => v && 1 / v), c: s.c.map(v => v && 1 / v) };

// change from a to b: % for prices, basis points for yields (unit 'bp': values in percent)
export const change = (a, b, unit = '%') => a == null || b == null ? null : unit === 'bp' ? (b - a) * 100 : a > 0 ? (b / a - 1) * 100 : null;
const median = xs => { if (!xs.length) return null; const s = [...xs].sort((a, b) => a - b), m = s.length >> 1; return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2; };
const mean = xs => xs.length ? xs.reduce((a, b) => a + b, 0) / xs.length : null;

// The grid: one row per year (newest first), a cell per month, the year's change, and per month across the years the
// average, the median and how many years it rose. The current month (to date) is shown but left out of the averages.
export function monthGrid(s, now = Date.now(), unit = '%') {
  if (!s?.c?.length) return null;
  const cur = ymOf(now), at = ym => { const i = ymDiff(ym, s.m0); return i >= 0 && i < s.c.length ? i : -1; };
  const ret = ym => { const i = at(ym); if (i < 0) return null; return i > 0 ? change(s.c[i - 1], s.c[i], unit) : change(s.o[0], s.c[0], unit); };
  const lastYM = ymAdd(s.m0, s.c.length - 1), y0 = +s.m0.slice(0, 4), y1 = +lastYM.slice(0, 4), years = [];
  for (let y = y1; y >= y0; y--) {
    const cells = Array.from({ length: 12 }, (_, m) => { const ym = `${y}-${String(m + 1).padStart(2, '0')}`; return { ym, r: ret(ym), now: ym === cur }; });
    const endI = at(`${y}-12`) >= 0 ? at(`${y}-12`) : y === y1 ? s.c.length - 1 : -1, startI = at(`${y - 1}-12`);
    // the year's change needs last December's close (or the first month's open when the history starts in January)
    const base = startI >= 0 ? s.c[startI] : s.m0 === `${y}-01` ? s.o[0] : null;
    years.push({ y, cells, year: endI >= 0 ? change(base, s.c[endI], unit) : null, toDate: y === +cur.slice(0, 4) });
  }
  const months = Array.from({ length: 12 }, (_, m) => {
    const xs = years.map(r => r.cells[m]).filter(x => x.r != null && !x.now).map(x => x.r);
    return { avg: mean(xs), med: median(xs), up: xs.filter(v => v > 0).length, n: xs.length };
  });
  const yx = years.filter(r => !r.toDate && r.year != null).map(r => r.year);
  return { years, months, yearAvg: mean(yx), yearMed: median(yx), yearUp: yx.filter(v => v > 0).length, yearN: yx.length, unit };
}

// Does the calendar call the month? For every month with at least two earlier years of that month: guess "up" when
// it rose in most of them (a tie makes no call), then check. Scored against simply guessing "up" every time.
export function monthCalls(s, now = Date.now()) {
  const g = monthGrid(s, now);
  let calls = 0, hits = 0, upHits = 0;
  if (!g) return { calls, hits, upHits };
  const chrono = [...g.years].reverse();
  for (let m = 0; m < 12; m++) {
    const seen = [];
    for (const row of chrono) {
      const x = row.cells[m];
      if (x.r == null || x.now) continue;
      const ups = seen.filter(v => v > 0).length, downs = seen.length - ups;
      if (seen.length >= 2 && ups !== downs) { calls++; if ((ups > downs) === (x.r > 0)) hits++; if (x.r > 0) upHits++; }
      seen.push(x.r);
    }
  }
  return { calls, hits, upHits };
}

// Equal-weight average of several assets' monthly returns (the market's grid): each month averages the members that
// have it; a month with fewer than `min` members is left out. Returns a series of index levels starting at 100.
export function averageSeries(list, min = 3) {
  const ok = list.filter(s => s?.c?.length > 1);
  if (ok.length < min) return null;
  const m0 = ok.map(s => s.m0).sort()[0], end = ok.map(s => ymAdd(s.m0, s.c.length - 1)).sort().at(-1), n = ymDiff(end, m0) + 1;
  const c = [], o = [];
  let lvl = 100, first = null;
  for (let i = 0; i < n; i++) {
    const ym = ymAdd(m0, i), rs = [];
    for (const s of ok) { const k = ymDiff(ym, s.m0); if (k >= 1 && k < s.c.length) { const r = change(s.c[k - 1], s.c[k]); if (r != null) rs.push(r); } }
    if (rs.length >= min) { first ||= ym; o.push(lvl); lvl *= 1 + mean(rs) / 100; c.push(lvl); }
    else if (first) { o.push(lvl); c.push(lvl); }               // a gap (too few members): flat
  }
  if (!c.length) return null;
  return { m0: first, o, h: c.map((v, i) => Math.max(v, o[i])), l: c.map((v, i) => Math.min(v, o[i])), c };
}

/* ---------- fetchers (builder only) ---------- */
async function getJSON(url, fetchFn, tries = 2) {
  for (let i = 0; i < tries; i++) {
    try {
      const r = await fetchFn(url, { headers: UA, signal: AbortSignal.timeout(20e3) });
      if (r.ok) return await r.json();
      if (r.status >= 400 && r.status < 500 && r.status !== 429) return null;
    } catch { /* retry */ }
    if (i + 1 < tries) await new Promise(res => setTimeout(res, 1500 * (i + 1)));
  }
  return null;
}
async function pool(items, n, fn) {
  const q = [...items];
  await Promise.all(Array.from({ length: Math.min(n, q.length) }, async () => { while (q.length) await fn(q.shift()); }));
}
// Monthly candles from an exchange, USDT pairs: [[ms, o, h, l, c], …]
export const EXCHANGES = {
  Binance: s => [`https://data-api.binance.vision/api/v3/klines?symbol=${s}USDT&interval=1M&limit=${YEARS * 12}`, d => Array.isArray(d) ? d.map(r => [+r[0], +r[1], +r[2], +r[3], +r[4]]) : []],
  OKX: s => [`https://www.okx.com/api/v5/market/history-candles?instId=${s}-USDT&bar=1Mutc&limit=100`, d => (d?.data || []).map(r => [+r[0], +r[1], +r[2], +r[3], +r[4]])],
  MEXC: s => [`https://api.mexc.com/api/v3/klines?symbol=${s}USDT&interval=1M&limit=${YEARS * 12}`, d => Array.isArray(d) ? d.map(r => [+r[0], +r[1], +r[2], +r[3], +r[4]]) : []],
};
export async function cryptoMonths(base, prefer, fetchFn = fetch) {
  for (const ex of [prefer, ...Object.keys(EXCHANGES).filter(k => k !== prefer)].filter(k => EXCHANGES[k])) {
    const [url, parse] = EXCHANGES[ex](base.toUpperCase());
    const rows = parse(await getJSON(url, fetchFn));
    if (rows.length >= 2) return { src: ex, s: toSeries(rows) };
  }
  return null;
}
// Yahoo's monthly bars: each bar's time is the first day of its month at the exchange
// (Futures sometimes come back with a month's close missing, e.g. around a contract roll: `fill` gives the months
// the daily file has, used only where Yahoo has no close)
export function parseYahooMonthly(j, fill = []) {
  const r = j?.chart?.result?.[0], ts = r?.timestamp, q = r?.indicators?.quote?.[0];
  if (!Array.isArray(ts) || !q) return null;
  const off = (r.meta?.gmtoffset || 0) * 1000;
  const rows = ts.map((t, i) => [ymOf(t * 1000 + off + 2 * DAY), q.open?.[i], q.high?.[i], q.low?.[i], q.close?.[i]]).filter(x => x[4] > 0);
  if (!rows.length) return null;
  const have = new Set(rows.map(x => x[0])), first = rows.map(x => x[0]).sort()[0];
  return toSeries([...fill.filter(x => !have.has(x[0]) && x[0] > first), ...rows]);
}
// a day file's history (t0, c and, for trading days, d offsets) → monthly rows [['YYYY-MM', o, h, l, c], …]
export function dailyRows(h) {
  if (!h?.c?.length) return [];
  const s = fromDaily(h.c.map((v, i) => [h.t0 + (h.d ? h.d[i] : i) * DAY, v]));
  return s ? s.c.map((c, i) => [ymAdd(s.m0, i), s.o[i], s.h[i], s.l[i], c]) : [];
}
export async function yahooMonths(sym, fetchFn = fetch, fill = []) {
  for (const host of ['https://query1.finance.yahoo.com', 'https://query2.finance.yahoo.com']) {
    const s = parseYahooMonthly(await getJSON(`${host}/v8/finance/chart/${encodeURIComponent(sym)}?range=${YEARS}y&interval=1mo&includePrePost=false`, fetchFn, 1), fill);
    if (s) return s;
  }
  return null;
}
// Frankfurter's time series (USD base) → { EUR: series, … } in units per US dollar
export function parseFrankfurter(j) {
  const days = Object.keys(j?.rates || {}).sort(), out = {};
  const rows = {};
  for (const d of days) for (const [k, v] of Object.entries(j.rates[d])) (rows[k] ||= []).push([Date.parse(d + 'T00:00:00Z'), v]);
  for (const [k, pts] of Object.entries(rows)) {
    const s = fromDaily(pts);
    if (s) { s.o[0] = pts[0][1]; out[k] = s; }               // the ECB series starts on a month's first business day
  }
  return out;
}
export const METAL_FUTURES = { xau: 'GC=F', xag: 'SI=F', xpt: 'PL=F', xpd: 'PA=F' };

/* ---------- build ---------- */
// files: { crypto, forex, metals, energy, etfs } = the published day files just built (markets + hist)
// prev: { crypto: last months file, … }. Returns { crypto: file, … }.
export async function build({ files, prev = {}, now = Date.now(), fetchFn = fetch, log = console.log } = {}) {
  const out = {}, ids = f => (f?.markets || []).map(m => m.id);
  const fresh = (k, f) => prev[k]?.fmt === FMT && now - (prev[k].fetched || 0) < REFETCH && ids(f).every(id => prev[k].series?.[id] || prev[k].none?.includes(id));
  const file = (k, series, src, fetched = now, none = []) => ({ v: 1, fmt: FMT, market: k, generated: now, fetched, src, series, none });
  const keep = (k, id) => prev[k]?.series?.[id];

  // crypto
  if (files.crypto) {
    if (fresh('crypto', files.crypto)) out.crypto = { ...prev.crypto, generated: now };
    else {
      const series = {}, none = [], srcs = {};
      await pool(files.crypto.markets, 6, async m => {
        const h = files.crypto.hist?.[m.id], base = (h?.pair || m.symbol).split('/')[0];
        const got = await cryptoMonths(base, h?.src, fetchFn);
        if (got?.s) { series[m.id] = { ...got.s, src: got.src }; srcs[got.src] = (srcs[got.src] || 0) + 1; }
        else if (keep('crypto', m.id)) series[m.id] = keep('crypto', m.id);
        else none.push(m.id);
      });
      out.crypto = file('crypto', series, 'Exchange monthly candles (USDT pairs)', now, none);
      log(`Months: crypto ${Object.keys(series).length}/${files.crypto.markets.length} (${Object.entries(srcs).map(([k, n]) => `${k} ${n}`).join(', ')})${none.length ? `, none for ${none.length}` : ''}`);
    }
  }
  // Yahoo markets
  for (const [k, sym, label] of [['etfs', m => files.etfs.hist?.[m.id]?.pair || m.symbol, 'Yahoo Finance monthly bars'],
    ['energy', m => files.energy.hist?.[m.id]?.pair, 'Yahoo Finance monthly bars (front-month futures)'],
    ['metals', m => METAL_FUTURES[m.id], 'Yahoo Finance monthly bars (COMEX/NYMEX front-month futures, a stand-in for spot)']]) {
    const f = files[k];
    if (!f) continue;
    if (fresh(k, f)) { out[k] = { ...prev[k], generated: now }; continue; }
    const series = {}, none = [];
    await pool(f.markets, 4, async m => {
      const fromCrypto = out.crypto?.series?.[m.id];
      const s = sym(m) ? await yahooMonths(sym(m), fetchFn, dailyRows(f.hist?.[m.id])) : null;
      if (s) series[m.id] = s;
      else if (fromCrypto) series[m.id] = fromCrypto;           // tokenized gold, Bitcoin
      else if (keep(k, m.id)) series[m.id] = keep(k, m.id);
      else none.push(m.id);
    });
    out[k] = file(k, series, label, now, none);
    log(`Months: ${k} ${Object.keys(series).length}/${f.markets.length}${none.length ? `, none for ${none.join(', ')}` : ''}`);
  }
  // forex
  if (files.forex) {
    if (fresh('forex', files.forex)) out.forex = { ...prev.forex, generated: now };
    else {
      const start = `${new Date(now).getUTCFullYear() - YEARS}-01-01`;
      const all = parseFrankfurter(await getJSON(`https://api.frankfurter.dev/v1/${start}..?base=USD`, fetchFn));
      const series = {}, none = [];
      for (const m of files.forex.markets) {
        const code = m.symbol.startsWith('USD/') ? m.symbol.slice(4) : null;
        if (code && all[code]) series[m.id] = all[code];
        else if (keep('forex', m.id)) series[m.id] = keep('forex', m.id);
        else none.push(m.id);
      }
      out.forex = file('forex', series, 'ECB reference rates (Frankfurter), USD/XXX', now, none);
      log(`Months: forex ${Object.keys(series).length}/${files.forex.markets.length}${none.length ? ` (from daily closes: ${none.join(', ')})` : ''}`);
    }
  }
  return out;
}

// CLI
if (typeof process !== 'undefined' && process.argv?.[1]?.endsWith('build-months.mjs')) {
  const { writeFile, readFile, mkdir } = await import('node:fs/promises');
  const [dir, ...paths] = process.argv.slice(2);
  const keys = ['crypto', 'forex', 'metals', 'energy', 'etfs'], files = {}, prev = {};
  for (const [i, k] of keys.entries()) { try { files[k] = JSON.parse(await readFile(paths[i], 'utf8')); } catch { console.log(`Months: no ${k} file, skipped`); } }
  if (process.env.PREV_URL) await Promise.all(keys.map(async k => { try { const r = await fetch(`${process.env.PREV_URL}/${k}.json`, { signal: AbortSignal.timeout(20e3) }); if (r.ok) prev[k] = await r.json(); } catch { /* none yet */ } }));
  const out = await build({ files, prev });
  await mkdir(dir, { recursive: true });
  for (const [k, f] of Object.entries(out)) await writeFile(`${dir}/${k}.json`, JSON.stringify(f));
}
