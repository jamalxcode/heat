// Unit tests for the CDS page's data (scripts/build-cds.mjs): reading the BIS file, picking each group's figures.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { csvLine, creditRows, series, summarize, build, periodEnd, periodLabel, GROUPS } from '../scripts/build-cds.mjs';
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

test('cds: the last file is reused for a day, then refetched (a failing fetch throws, so the deploy republishes)', async () => {
  const prev = { ...makeCdsFixture(1000), fetched: 1000 };
  let calls = 0;
  const fetchImpl = async () => { calls++; return { ok: false, status: 503 }; };
  const same = await build({ prev, now: 1000 + 3600e3, fetchImpl, log: () => {} });
  assert.equal(calls, 0);
  assert.equal(same.generated, 1000 + 3600e3);
  await assert.rejects(build({ prev, now: 1000 + 25 * 3600e3, fetchImpl, log: () => {} }), /BIS 503/);
  assert.equal(calls, 1);
});
