// The Months view's arithmetic and the monthly-closes builder (scripts/build-months.mjs, decision 66)
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { averageSeries, build, change, flip, fromDaily, monthCalls, monthGrid, parseFrankfurter, parseYahooMonthly, toSeries, withLive, ymAdd, ymDiff } from '../scripts/build-months.mjs';

const T = (y, m, d = 1) => Date.UTC(y, m - 1, d);
// 30 monthly candles from Jan 2024, each month moving by a fixed pattern (−5 … +5 %)
const rows = () => { const out = []; let v = 100; for (let i = 0; i < 30; i++) { const o = v; v *= 1 + ((i * 7) % 11 - 5) / 100; out.push([T(2024, 1) + i * 31 * 864e5, o, v * 1.1, o * 0.9, v]); } return out; };

test('months: helpers', () => {
  assert.equal(ymAdd('2024-11', 3), '2025-02');
  assert.equal(ymAdd('2024-01', -1), '2023-12');
  assert.equal(ymDiff('2025-02', '2024-11'), 3);
  assert.equal(Math.round(change(100, 110) * 1e6) / 1e6, 10);
  assert.equal(Math.round(change(4.1, 4.3, 'bp')), 20);
});

test('months: a series from candles fills a missing month from the close before it', () => {
  const s = toSeries([[T(2025, 1), 10, 12, 9, 11], [T(2025, 3), 11, 14, 10, 13]]);
  assert.equal(s.m0, '2025-01');
  assert.deepEqual(s.c, [11, 11, 13]);
});

test('months: the grid, newest year first, with averages, medians and years up; the current month left out', () => {
  const s = toSeries(rows()), g = monthGrid(s, T(2026, 6, 15));
  assert.deepEqual(g.years.map(r => r.y), [2026, 2025, 2024]);
  assert.equal(g.years[2].cells[0].r.toFixed(1), '-5.0');                // Jan 2024: open to close
  assert.equal(g.years[1].cells[0].r.toFixed(1), '2.0');                 // Jan 2025 vs Dec 2024
  assert.equal(g.years[0].cells[5].now, true);                            // June 2026 is this month
  assert.equal(g.months[5].n, 2);                                         // June: 2024 and 2025 only
  assert.equal(g.months[0].n, 3);
  assert.equal(g.months[0].up, 1);
  assert.equal(g.years[0].toDate, true);
  assert.equal(g.yearN, 2);                                               // this year (to date) isn't in the year average
  assert.equal(g.years[2].year.toFixed(1), '-5.5');                       // 2024: from January's open
});

test('months: basis points for yields', () => {
  const s = fromDaily([[T(2025, 1, 31), 4.0], [T(2025, 2, 28), 4.25], [T(2025, 3, 31), 4.1]]);
  const g = monthGrid(s, T(2025, 4, 2), 'bp');
  assert.equal(g.years[0].cells[0].r, null);                              // the first month's start is unknown
  assert.equal(Math.round(g.years[0].cells[1].r), 25);
  assert.equal(Math.round(g.years[0].cells[2].r), -15);
});

test('months: the live price goes into this month, or starts it', () => {
  const s = fromDaily([[T(2026, 1, 10), 100], [T(2026, 2, 20), 120]]);
  assert.deepEqual(withLive(s, 130, '2026-02').c, [100, 130]);
  assert.deepEqual(withLive(s, 90, '2026-03').c, [100, 120, 90]);
  assert.deepEqual(withLive(s, 90, '2026-03').l, [100, 120, 90]);
  assert.deepEqual(withLive(s, 90, '2026-06').c, [100, 120]);             // a file months behind: left alone
});

test('months: forex shown currency-first flips every value, high and low swapped', () => {
  const f = flip({ m0: '2025-01', o: [2], h: [4], l: [1], c: [2] });
  assert.deepEqual([f.h[0], f.l[0], f.c[0]], [1, 0.25, 0.5]);
});

test('months: the calendar check guesses from earlier years only, scored against always "up"', () => {
  // Jan up in 2020, 2021 and 2022, down in 2023: the guesses for 2022 (up, right) and 2023 (up, wrong)
  const s = toSeries([['2019-12', 100, 100, 100, 100], ['2020-01', 100, 0, 0, 110], ['2020-12', 0, 0, 0, 110], ['2021-01', 0, 0, 0, 120], ['2021-12', 0, 0, 0, 120], ['2022-01', 0, 0, 0, 130], ['2022-12', 0, 0, 0, 130], ['2023-01', 0, 0, 0, 120]]);
  const k = monthCalls(s, T(2024, 6, 1));
  assert.ok(k.calls >= 2);
  const jan = monthCalls(toSeries([['2019-12', 1, 1, 1, 100], ['2020-01', 1, 1, 1, 110], ['2021-01', 1, 1, 1, 120], ['2022-01', 1, 1, 1, 130], ['2023-01', 1, 1, 1, 120]]), T(2023, 6, 1));
  assert.ok(jan.hits <= jan.calls && jan.upHits <= jan.calls);
});

test('months: the market grid averages members month by month (equal weight)', () => {
  const a = toSeries([['2025-01', 100, 100, 100, 100], ['2025-02', 100, 0, 0, 110], ['2025-03', 0, 0, 0, 121]]);
  const b = toSeries([['2025-01', 100, 100, 100, 100], ['2025-02', 100, 0, 0, 90], ['2025-03', 0, 0, 0, 90]]);
  const s = averageSeries([a, b], 2);
  assert.equal(s.m0, '2025-02');
  assert.equal(+s.c[0].toFixed(6), 100);                                  // +10% and −10%: flat
  assert.equal(+s.c[1].toFixed(6), 105);                                  // +10% and 0%
  assert.equal(averageSeries([a], 2), null);
});

test('months: Yahoo monthly bars and Frankfurter rates', () => {
  const y = parseYahooMonthly({ chart: { result: [{ meta: { gmtoffset: -18000 }, timestamp: [T(2025, 1) / 1000 + 5 * 3600, T(2025, 2) / 1000 + 5 * 3600], indicators: { quote: [{ open: [10, 11], high: [12, 13], low: [9, 10], close: [11, 12] }] } }] } });
  assert.equal(y.m0, '2025-01');
  assert.deepEqual(y.c, [11, 12]);
  const f = parseFrankfurter({ rates: { '2025-01-02': { EUR: 0.9 }, '2025-01-31': { EUR: 0.95 }, '2025-02-28': { EUR: 0.92 } } });
  assert.deepEqual(f.EUR.c, [0.95, 0.92]);
  assert.equal(f.EUR.o[0], 0.9);
});

test('months: build fetches each market from its source, keeps the last file within a day, and falls back to it', async () => {
  const files = {
    crypto: { markets: [{ id: 'bitcoin', symbol: 'btc' }, { id: 'nowhere', symbol: 'zzz' }], hist: { bitcoin: { src: 'Binance', pair: 'BTC/USDT' } } },
    forex: { markets: [{ id: 'eur', symbol: 'USD/EUR' }, { id: 'xyz', symbol: 'XYZ' }] },
    etfs: { markets: [{ id: 'spy', symbol: 'SPY' }], hist: { spy: { pair: 'SPY' } } },
  };
  const urls = [];
  const fetchFn = async url => {
    urls.push(url);
    const ok = j => ({ ok: true, status: 200, json: async () => j });
    if (url.includes('binance') && url.includes('BTCUSDT')) return ok([[T(2025, 1), '1', '2', '0.5', '1.5'], [T(2025, 2), '1.5', '3', '1', '2']]);
    if (url.includes('frankfurter')) return ok({ rates: { '2025-01-02': { EUR: 0.9 }, '2025-02-03': { EUR: 0.95 } } });
    if (url.includes('yahoo')) return ok({ chart: { result: [{ meta: { gmtoffset: 0 }, timestamp: [T(2025, 1) / 1000, T(2025, 2) / 1000], indicators: { quote: [{ open: [1, 2], high: [2, 3], low: [1, 2], close: [2, 3] }] } }] } });
    return { ok: false, status: 404, json: async () => ({}) };
  };
  const now = T(2025, 2, 10), out = await build({ files, fetchFn, now, log: () => {} });
  assert.deepEqual(out.crypto.series.bitcoin.c, [1.5, 2]);
  assert.equal(out.crypto.series.bitcoin.src, 'Binance');
  assert.deepEqual(out.crypto.none, ['nowhere']);                         // the page uses its daily closes
  assert.deepEqual(out.etfs.series.spy.c, [2, 3]);
  assert.ok(out.forex.series.eur && !out.forex.series.xyz);
  // within a day: nothing fetched again
  urls.length = 0;
  const again = await build({ files, prev: out, fetchFn, now: now + 3600e3, log: () => {} });
  assert.equal(urls.length, 0);
  assert.equal(again.crypto.generated, now + 3600e3);
  // a day later with the exchange down: the last series is kept
  const down = await build({ files, prev: out, fetchFn: async () => ({ ok: false, status: 500, json: async () => ({}) }), now: now + 25 * 3600e3, log: () => {} });
  assert.deepEqual(down.crypto.series.bitcoin.c, [1.5, 2]);
});

test('months: a futures month Yahoo left without a close is filled from the daily file', async () => {
  const { parseYahooMonthly, dailyRows } = await import('../scripts/build-months.mjs');
  const j = { chart: { result: [{ meta: { gmtoffset: 0 }, timestamp: [T(2026, 10) / 1000, T(2026, 11) / 1000, T(2026, 12) / 1000], indicators: { quote: [{ open: [10, 11, 12], high: [11, 12, 13], low: [9, 10, 11], close: [11, null, 13] }] } }] } };
  const fill = dailyRows({ t0: T(2026, 11, 2), c: [11.2, 11.8, 12.4], d: [0, 14, 27] });
  assert.deepEqual(parseYahooMonthly(j).c, [11, 11, 13]);                // carried: November looks flat
  assert.deepEqual(parseYahooMonthly(j, fill).c, [11, 12.4, 13]);        // filled from the daily closes
});
