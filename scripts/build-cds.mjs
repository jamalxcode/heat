// Builds cds.json for the /cds/ page: the size of the credit default swap market, by the groups the page shows, from
// the BIS OTC derivatives statistics (dataset WS_OTC_DERIV2, half-yearly, free to republish: "OBS_CONF: Free").
//   node scripts/build-cds.mjs <out cds.json>        (PREV_URL: the last published cds.json, reused for a day)
//
// Why the BIS and not prices: live CDS prices are paid data, and the public trade tapes (DTCC, ICE Trade Vault) are
// published under terms that forbid republishing or compiling them without written permission; CME's refuses cloud
// servers. See docs/DECISIONS.md (57). So this page shows how big each part of the market is, not what it costs.
//
// Groups (BIS codes): instrument V single-name, X index products, R options (all credit options), U all CDS;
// underlying sector B sovereigns, F financial firms, G non-financial firms, A all sectors. AI and tech credit has no
// BIS breakdown, so it's listed as unavailable with the reason.
import { unzipEntries } from './build-rates.mjs';

export const BIS_URL = 'https://data.bis.org/static/bulk/WS_OTC_DERIV2_csv_flat.zip';
const DAY = 864e5, REFETCH = DAY;

export const GROUPS = [
  { id: 'sov', name: 'Sovereign single-name CDS', short: 'Sovereign', instr: 'V', udl: 'B', what: 'Protection against a single government defaulting (Brazil, Italy, Turkey…)' },
  { id: 'fin', name: 'Corporate single-name: financials', short: 'Financials', instr: 'V', udl: 'F', what: 'Protection against a single bank, insurer or other financial firm defaulting' },
  { id: 'nonfin', name: 'Corporate single-name: non-financial', short: 'Non-financial', instr: 'V', udl: 'G', what: 'Protection against a single company outside finance defaulting' },
  { id: 'ai', name: 'Corporate single-name: AI and tech credit', short: 'AI and tech', unavailable: true, what: 'Protection against a single AI or tech company defaulting (Oracle, CoreWeave, Meta…)',
    why: 'No free official figure: the BIS doesn’t split CDS by industry, and the trade tapes that name companies (DTCC, ICE) don’t allow republishing.' },
  { id: 'index', name: 'Index CDS', short: 'Index CDS', instr: 'X', udl: 'A', what: 'Protection on a whole basket at once: CDX, iTraxx and other indices' },
  { id: 'options', name: 'Index options', short: 'Options', instr: 'R', udl: 'A', what: 'Options on credit protection. The BIS counts all credit options together; most are options on CDS indices', approx: true },
];

/* ---------- reading the BIS file ---------- */
// one CSV line into fields (quotes may hold commas and doubled quotes)
export function csvLine(line) {
  const out = [];
  let cur = '', q = false;
  for (let i = 0; i < line.length; i++) {
    const ch = line[i];
    if (q) { if (ch === '"') { if (line[i + 1] === '"') { cur += '"'; i++; } else q = false; } else cur += ch; }
    else if (ch === '"') q = true;
    else if (ch === ',') { out.push(cur); cur = ''; }
    else cur += ch;
  }
  out.push(cur);
  return out;
}
const code = v => String(v || '').split(':')[0].trim();
const label = v => String(v || '').replace(/^[^:]*:\s*/, '').trim();
// The credit rows of the flat CSV as objects keyed by the dimension's code name (DER_TYPE, DER_INSTR, …)
export function creditRows(text) {
  const lines = text.split(/\r?\n/);
  const head = csvLine(lines[0]).map(h => h.split(':')[0].trim());
  const at = Object.fromEntries(head.map((h, i) => [h, i]));
  const rows = [];
  for (let k = 1; k < lines.length; k++) {
    const l = lines[k];
    if (!l || !l.includes('Credit')) continue;                 // quick skip of the other risk categories
    const f = csvLine(l), r = {};
    for (const h of head) r[h] = f[at[h]];
    if (code(r.DER_RISK) !== 'T' || r.OBS_VALUE === '' || r.OBS_VALUE == null) continue;
    rows.push(r);
  }
  return rows;
}

/* ---------- picking the series ---------- */
// "2026-S1" → end of June 2026; "2025-S2" → end of December 2025
export const periodEnd = p => { const [y, s] = p.split('-S'); return s === '1' ? `${y}-06-30` : `${y}-12-31`; };
export const periodLabel = p => { const [y, s] = p.split('-S'); return `${s === '1' ? 'end-June' : 'end-December'} ${y}`; };
const BASE = { DER_REP_CTY: '5J', DER_SECTOR_CPY: 'A', DER_CPC: '5J', DER_CURR_LEG1: 'TO1', DER_ISSUE_MAT: 'A', DER_RATING: 'A', DER_EX_METHOD: '3' };
// [[period, US$ millions], …] for one measure of one group; net-net basis where the BIS gives it, else gross
export function series(rows, { type, instr, udl, ...over }) {
  const want = { ...BASE, DER_TYPE: type, DER_INSTR: instr, DER_SECTOR_UDL: udl, ...over };
  const by = { C: new Map(), A: new Map() };
  for (const r of rows) {
    if (Object.entries(want).some(([k, v]) => code(r[k]) !== v)) continue;
    const b = code(r.DER_BASIS) === 'C' ? 'C' : 'A', v = parseFloat(r.OBS_VALUE);
    if (Number.isFinite(v) && /^\d{4}-S[12]$/.test(r.TIME_PERIOD)) by[b].set(r.TIME_PERIOD, v);
  }
  const m = by.C.size ? by.C : by.A;
  return [...m].sort((a, b) => a[0] < b[0] ? -1 : 1);
}
// one dimension broken out at the latest period (rating, maturity, who holds it), largest first
const DIMS = [
  ['rating', 'DER_RATING', 'By rating of what’s insured'],
  ['maturity', 'DER_ISSUE_MAT', 'By time left to run'],
  ['holders', 'DER_SECTOR_CPY', 'Who is on the other side (counterparty)'],
];
export function breakdowns(rows, g, period) {
  const out = [];
  for (const [id, dim, title] of DIMS) {
    for (const type of ['A', 'S']) {                           // notional outstanding; or bought, where only that is broken out
      const items = new Map();
      for (const r of rows) {
        if (r.TIME_PERIOD !== period || code(r.DER_TYPE) !== type || code(r.DER_INSTR) !== g.instr || code(r.DER_SECTOR_UDL) !== g.udl) continue;
        if (Object.entries(BASE).some(([k, v]) => k !== dim && code(r[k]) !== v)) continue;
        const c = code(r[dim]);
        if (c === 'A' || (dim === 'DER_SECTOR_CPY' && ['C', 'Z'].includes(c))) continue;   // totals and sub-totals out
        const v = parseFloat(r.OBS_VALUE);
        if (Number.isFinite(v) && (!items.has(c) || code(r.DER_BASIS) === 'C')) items.set(c, [label(r[dim]), v]);
      }
      if (items.size >= 2) { out.push({ id, title, measure: type === 'A' ? 'outstanding' : 'bought', items: [...items.values()].sort((a, b) => b[1] - a[1]) }); break; }
    }
  }
  return out;
}

export function summarize(rows, now = Date.now()) {
  const total = { notional: series(rows, { type: 'A', instr: 'U', udl: 'A' }), gmv: series(rows, { type: 'D', instr: 'U', udl: 'A' }) };
  const latest = total.notional.at(-1)?.[0];
  if (!latest) throw new Error('no CDS figures found in the BIS file');
  total.breakdowns = breakdowns(rows, { instr: 'U', udl: 'A' }, latest);   // rating, maturity and holders exist for the whole market
  const groups = GROUPS.map(g => {
    if (g.unavailable) return { ...g };
    const notional = series(rows, { type: 'A', instr: g.instr, udl: g.udl }), gmv = series(rows, { type: 'D', instr: g.instr, udl: g.udl });
    const last = notional.at(-1);
    return { ...g, notional, gmv, latest: last?.[0] ?? null, breakdowns: last ? breakdowns(rows, g, last[0]) : [] };
  });
  return { v: 1, market: 'cds', generated: now, fetched: now, source: 'BIS OTC derivatives statistics (WS_OTC_DERIV2)', sourceUrl: 'https://data.bis.org/topics/OTC_DER',
    latest, latestEnd: periodEnd(latest), latestLabel: periodLabel(latest), units: 'US$ millions', total, groups };
}

export async function build({ prev = null, now = Date.now(), fetchImpl = fetch, log = console.log } = {}) {
  if (prev?.v === 1 && prev.market === 'cds' && now - (prev.fetched || 0) < REFETCH) { log('cds: reusing the last file (fetched under a day ago)'); return { ...prev, generated: now }; }
  const r = await fetchImpl(BIS_URL, { headers: { 'User-Agent': 'Mozilla/5.0' } });
  if (!r.ok) throw new Error(`BIS ${r.status}`);
  const files = await unzipEntries(await r.arrayBuffer(), n => /\.csv$/i.test(n));
  const text = Object.values(files)[0];
  if (!text) throw new Error('no CSV in the BIS zip');
  const out = summarize(creditRows(text), now);
  log(`cds: ${out.latestLabel}; all CDS $${(out.total.notional.at(-1)[1] / 1e6).toFixed(2)} tn; ` + out.groups.map(g => `${g.short} ${g.unavailable ? 'n/a' : g.notional.length ? '$' + (g.notional.at(-1)[1] / 1e3).toFixed(0) + ' bn' : 'none'}`).join(', '));
  return out;
}

/* ---------- CLI (Node only) ---------- */
if (typeof process !== 'undefined' && process.argv[1] && import.meta.url.endsWith(process.argv[1].replace(/\\/g, '/').split('/').pop())) {
  const { writeFile } = await import('node:fs/promises');
  const out = process.argv[2] || 'cds.json';
  let prev = null;
  if (process.env.PREV_URL) { try { const r = await fetch(process.env.PREV_URL, { cache: 'no-store' }); if (r.ok) prev = await r.json(); } catch { /* first run */ } }
  const data = await build({ prev });
  await writeFile(out, JSON.stringify(data));
  console.log(`Wrote ${out}`);
}
