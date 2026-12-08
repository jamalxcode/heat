// Unit tests for the CDS page's data (scripts/build-cds.mjs): reading the BIS file, picking each group's figures.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { csvLine, creditRows, series, summarize, build, periodEnd, periodLabel, GROUPS, cftcWeeks, cftcCds, htmlText, parseFSI, CFTC, OFR_URL, BIS_URL } from '../scripts/build-cds.mjs';
import { makeCdsFixture, bisRow } from './e2e/fixtures.mjs';

test('cds: CSV lines with quoted commas and doubled quotes', () => {
  assert.deepEqual(csvLine('a,"b, c",d'), ['a', 'b, c', 'd']);
  assert.deepEqual(csvLine('"say ""hi""",2'), ['say "hi"', '2']);
});

test('cds: only the credit rows of the BIS flat file, keyed by dimension code', () => {
  const head = 'STRUCTURE,DER_TYPE:Measure,DER_INSTR:Instrument,DER_RISK:Risk category,TIME_PERIOD:Time period or range,OBS_VALUE:Observation Value';
  const text = [head, 'dataflow,A: Outstanding - notional amounts,V: Single-name,T: Credit Derivatives,2026-S1,12.5',
    'dataflow,A: Outstanding - notional amounts,B: Swaps,"B: Interest rate, other",2026-S1,99', 'dataflow,A: Outstanding,V: Single-name,T: Credit Derivatives,2026-S1,'].join('\n');
  const rows = creditRows(text);
  assert.equal(rows.length, 1, 'other risk categories and empty values are left out');
  assert.equal(rows[0].DER_INSTR, 'V: Single-name');
  assert.equal(rows[0].OBS_VALUE, '12.5');
});

test('cds: a series prefers net-net figures over gross, in time order', () => {
  const rows = [bisRow({ instr: 'V', udl: 'B', period: '2026-S1', value: 160, basis: 'A' }), bisRow({ instr: 'V', udl: 'B', period: '2026-S1', value: 100 }), bisRow({ instr: 'V', udl: 'B', period: '2025-S2', value: 90 })];
  assert.deepEqual(series(rows, { type: 'A', instr: 'V', udl: 'B' }), [['2025-S2', 90], ['2026-S1', 100]]);
  assert.deepEqual(series([bisRow({ instr: 'V', udl: 'B', period: '2026-S1', value: 160, basis: 'A' })], { type: 'A', instr: 'V', udl: 'B' }), [['2026-S1', 160]], 'gross when that is all there is');
});

test('cds: half-years read as dates', () => {
  assert.equal(periodEnd('2026-S1'), '2026-06-30');
  assert.equal(periodEnd('2025-S2'), '2025-12-31');
  assert.equal(periodLabel('2026-S1'), 'end-June 2026');
});

test('cds: the six groups in the page’s order; AI and tech listed as unavailable with the reason; breakdowns', () => {
  const d = makeCdsFixture(1);
  assert.deepEqual(d.groups.map(g => g.id), ['sov', 'fin', 'nonfin', 'ai', 'index', 'options']);
  assert.deepEqual(GROUPS.map(g => g.name).slice(0, 4), ['Sovereign single-name CDS', 'Corporate single-name: financials', 'Corporate single-name: non-financial', 'Corporate single-name: AI and tech credit']);
  const ai = d.groups.find(g => g.id === 'ai');
  assert.ok(ai.unavailable && /doesn’t split CDS by industry/.test(ai.why) && !ai.notional);
  assert.equal(d.latest, '2026-S1');
  assert.equal(d.total.notional.at(-1)[1], 12.85e6, 'net-net, not the gross copy');
  const sov = d.groups.find(g => g.id === 'sov');
  assert.equal(sov.notional.at(-1)[1], 1134e3);
  assert.equal(d.groups.find(g => g.id === 'index').notional[0][0], '2010-S1');
  assert.deepEqual(sov.breakdowns.map(b => b.id), ['holders']);
  assert.ok(!sov.breakdowns[0].items.some(([l]) => /Other financial institutions|Total/.test(l)), 'sub-totals are left out');
  assert.deepEqual(d.total.breakdowns.map(b => b.id), ['rating', 'maturity', 'holders']);
  assert.throws(() => summarize([]), /no CDS figures/);
});

// Trimmed copies of the real CFTC pages (Nov 2026)
const L1 = `<h1>Gross Notional Outstanding by Cleared Status (Millions of USD) - Open Interest Equivalent (Single-Count) - 11/20/2026</h1>
  <table><tr><td>Gross Notional by Cleared Status</td><td>October 23</td><td>October 30</td><td>November 06</td><td>November 13</td><td>November 20</td></tr>
  <tr><td>Total Interest Rate*</td><td>458,648,986</td><td>456,292,426</td><td>450,244,896</td><td>452,020,849</td><td>448,432,964</td></tr>
  <tr><td>Total Credit</td><td>8,343,898</td><td>8,338,527</td><td>8,268,686</td><td>8,134,695</td><td>7,433,242</td></tr>
  <tr><td>Cleared</td><td>5,987,064</td><td>5,854,345</td><td>5,668,005</td><td>5,446,779</td><td>5,060,974</td></tr></table>`;
const L2 = `<h1>Gross Notional Outstanding - Credit (Millions of USD) - 11/20/2026</h1><p>CDS by Product &amp; Cleared Status</p><table>
  <tr><td>Product</td><td>Cleared 2</td><td>Uncleared</td><td>Total</td></tr><tr><td>Index Tranche / Index / Other*</td><td>5,060,974</td><td>2,372,268</td><td>7,433,242</td></tr>
  <tr><td>Asia</td><td>59,725</td><td>55,819</td><td>115,545</td></tr><tr><td>Europe</td><td>2,723,848</td><td>994,703</td><td>3,718,551</td></tr>
  <tr><td>North America</td><td>2,157,252</td><td>1,144,720</td><td>3,301,972</td></tr><tr><td>Other Regions</td><td>120,148</td><td>177,026</td><td>297,175</td></tr>
  <tr><td>TOTAL</td><td>5,060,974</td><td>2,372,268</td><td>7,433,242</td></tr></table><p>CDS by Product &amp; Grade</p><table>
  <tr><td>Product</td><td>HY 6</td><td>IG</td><td>Other</td><td>Total</td></tr><tr><td>TOTAL</td><td>1,244,430</td><td>5,899,830</td><td>288,982</td><td>7,433,242</td></tr></table>
  <p>CDS by Product, Participant Type &amp; Cleared Status</p>`;
const FSI = 'Date,OFR FSI,Credit,Equity valuation,Safe assets,Funding,Volatility,United States,Other advanced economies,Emerging markets\n2008-10-10,20,7.6,3,2,4,3,12,6,2\n2026-12-02,-1.783,-0.829,-0.402,-0.292,-0.062,-0.198,-0.892,-0.433,-0.458\n2026-12-03,-2.227,-0.815,-0.414,-0.299,-0.205,-0.494,-1.039,-0.725,-0.464\n';

test('cds weekly: the five weeks of a CFTC summary page, years worked out across New Year', () => {
  const w = cftcWeeks(htmlText(L1));
  assert.deepEqual(w.dates, ['2026-10-23', '2026-10-30', '2026-11-06', '2026-11-13', '2026-11-20']);
  assert.deepEqual(w.total.slice(-2), [8134695, 7433242]);
  assert.equal(w.cleared.at(-1), 5060974);
  const ny = cftcWeeks(htmlText(L1.replace('11/20/2026', '01/08/2027').replace(/October 23|October 30|November 06|November 13|November 20/g, m => ({ 'October 23': 'December 11', 'October 30': 'December 18', 'November 06': 'December 25', 'November 13': 'January 01', 'November 20': 'January 08' })[m])));
  assert.deepEqual(ny.dates, ['2026-12-11', '2026-12-18', '2026-12-25', '2027-01-01', '2027-01-08']);
  assert.equal(cftcWeeks('nothing here'), null);
});

test('cds weekly: the credit page by region and grade', () => {
  const c = cftcCds(htmlText(L2));
  assert.equal(c.date, '2026-11-20');
  assert.equal(c.total, 7433242);
  assert.equal(c.cleared, 5060974);
  assert.deepEqual(c.regions, [['North America', 3301972], ['Europe', 3718551], ['Asia', 115545], ['Other regions', 297175]]);
  assert.deepEqual(c.grades, [['Investment grade', 5899830], ['High yield', 1244430], ['Other', 288982]]);
});

test('cds stress: the OFR file, latest day, parts and monthly history', () => {
  const s = parseFSI(FSI, 1);
  assert.equal(s.latest, '2026-12-03');
  assert.equal(s.credit, -0.815);
  assert.equal(s.fsi, -2.227);
  assert.equal(s.parts['Emerging markets'], -0.464);
  assert.deepEqual(s.monthly, [['2008-10', 7.6], ['2026-12', -0.822]]);
  assert.deepEqual(s.daily.map(d => d[0]), ['2026-12-02', '2026-12-03'], 'daily covers the last 400 days only');
  assert.throws(() => parseFSI('a,b\n1,2'), /not understood/);
});

// a fake fetch serving the three sources; failing hosts throw a 503
function fakeFetch(fail = []) {
  const calls = [];
  const res = (ok, body) => ({ ok, status: ok ? 200 : 503, text: async () => body, arrayBuffer: async () => new ArrayBuffer(0) });
  const impl = async url => {
    calls.push(url);
    if (fail.some(f => url.includes(f))) return res(false, '');
    if (url === OFR_URL) return res(true, FSI);
    if (url.endsWith('Archive/index.htm')) return res(true, '<a href="/files/CFTC_Swaps_Report_05_04_2020.xlsx">old</a>');
    if (url.startsWith(CFTC)) return res(true, url.includes('L2CDS') ? L2 : L1);
    return res(false, '');
  };
  return { impl, calls };
}

test('cds: each part is reused until due; a failing source keeps its last copy', async () => {
  const prev = { ...makeCdsFixture(1000), fetched: 1000 };
  prev.weekly.fetched = 1000; prev.stress.fetched = 1000;
  let f = fakeFetch();
  const same = await build({ prev, now: 1000 + 3600e3, fetchImpl: f.impl, log: () => {} });
  assert.equal(f.calls.length, 0, 'nothing due within the hour');
  assert.equal(same.generated, 1000 + 3600e3);
  f = fakeFetch();
  const later = await build({ prev, now: 1000 + 7 * 3600e3, fetchImpl: f.impl, log: () => {} });
  assert.deepEqual(f.calls, [OFR_URL], 'after six hours only the stress index is due');
  assert.equal(later.stress.fetched, 1000 + 7 * 3600e3);
  f = fakeFetch([BIS_URL, 'cftc.gov']);
  const day = await build({ prev, now: 1000 + 25 * 3600e3, fetchImpl: f.impl, log: () => {} });
  assert.equal(day.fetched, 1000, 'BIS failed: the last BIS figures stay (and the freshness check sees their age)');
  assert.equal(day.weekly, prev.weekly, 'CFTC failed: the last weekly copy stays');
  assert.equal(day.stress.credit, -0.815);
});

test('cds: the weekly part merges into its history; with nothing to fall back on a BIS failure throws, so the deploy republishes', async () => {
  const prev = { ...makeCdsFixture(1000), fetched: 1000 + 25 * 3600e3 };
  prev.weekly.fetched = 1000; prev.stress.fetched = 1000 + 25 * 3600e3;
  const f = fakeFetch();
  const out = await build({ prev, now: 1000 + 25 * 3600e3, fetchImpl: f.impl, log: () => {} });
  assert.equal(out.weekly.latest, '2026-11-20');
  assert.equal(out.weekly.hist.length, prev.weekly.hist.length, 'the same five weeks, merged, not duplicated');
  assert.ok(!f.calls.some(u => u.includes('Archive')), 'already backfilled');
  assert.deepEqual(out.weekly.hist.at(-1), ['2026-11-20', 7433242, 5060974, 7433242, 7433242], 'all three summary pages read (the fake serves one page for all)');
  await assert.rejects(build({ prev: null, now: 5, fetchImpl: fakeFetch([BIS_URL]).impl, log: () => {} }), /BIS 503/);
});
