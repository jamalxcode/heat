// Builds cds.json for the /cds/ page: the size of the credit default swap market, by the groups the page shows, from
// the BIS OTC derivatives statistics (dataset WS_OTC_DERIV2, half-yearly, free to republish: "OBS_CONF: Free"), plus
//  - weekly: credit swaps reported to US swap data repositories (index CDS and other credit swaps; single names go to
//    the SEC instead), from the CFTC's Weekly Swaps Report (public domain);
//  - stress: the daily credit part of the Office of Financial Research's Financial Stress Index (US Treasury).
//   node scripts/build-cds.mjs <out cds.json>        (PREV_URL: the last published cds.json; each part is reused until
//   it is due again, and a part whose source fails keeps its last copy)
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
export const CFTC = 'https://www.cftc.gov/MarketReports/SwapsReports';
export const OFR_URL = 'https://www.financialresearch.gov/financial-stress-index/data/fsi.csv';
const DAY = 864e5, REFETCH = DAY, STRESS_REFETCH = 6 * 3600e3, UA = { headers: { 'User-Agent': 'Mozilla/5.0' } };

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

/* ---------- weekly: the CFTC Weekly Swaps Report ---------- */
const MONS = 'janfebmaraprmayjunjulaugsepoctnovdec';
const iso = (y, m, d) => `${y}-${String(m).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
const nums = s => s.trim().split(/\s+/).map(x => +x.replace(/,/g, ''));
export const htmlText = h => h.replace(/<(script|style)[\s\S]*?<\/\1>/gi, ' ').replace(/<[^>]+>/g, ' ').replace(/&nbsp;/g, ' ').replace(/&amp;/g, '&')
  .replace(/&#(\d+);/g, (m, n) => String.fromCharCode(+n)).replace(/\s+/g, ' ');
// A "by Cleared Status" page (all asset classes, the last five weeks): the week dates and the credit row and its cleared part
export function cftcWeeks(text) {
  const rep = text.match(/- (\d{2})\/(\d{2})\/(\d{4})/), head = text.match(/by Cleared Status((?:\s+[A-Z][a-z]+ \d{1,2}){3,6})\s+Total/);
  const row = text.match(/Total Credit((?:\s+[\d,]+){3,6})\s+Cleared((?:\s+[\d,]+){3,6})/);
  if (!rep || !head || !row) return null;
  const labels = head[1].trim().match(/[A-Z][a-z]+ \d{1,2}/g), dates = [];
  let y = +rep[3], next = 13;
  for (let i = labels.length - 1; i >= 0; i--) {
    const [mn, dd] = labels[i].split(' '), m = MONS.indexOf(mn.slice(0, 3).toLowerCase()) / 3 + 1;
    if (m > next) y--;
    next = m; dates.unshift(iso(y, m, +dd));
  }
  const total = nums(row[1]), cleared = nums(row[2]);
  return total.length === dates.length ? { dates, total, cleared } : null;
}
// The credit page for the latest week: by region (with cleared share) and by grade
export function cftcCds(text) {
  const rep = text.match(/- (\d{2})\/(\d{2})\/(\d{4})/);
  const seg = (a, b) => { const i = text.indexOf(a); if (i < 0) return ''; const j = b ? text.indexOf(b, i + a.length) : -1; return text.slice(i, j < 0 ? undefined : j); };
  const s1 = seg('CDS by Product & Cleared Status', 'CDS by Product & Grade'), s2 = seg('CDS by Product & Grade', 'CDS by Product, Participant');
  const row = (s, l, n) => { const m = s.match(new RegExp(`${l}((?:\\s+[\\d,]+){${n}})(?![\\d,])`)); return m ? nums(m[1]) : null; };
  const tot = row(s1, 'TOTAL', 3), gr = row(s2, 'TOTAL', 4);
  if (!rep || !tot) return null;
  const regions = ['North America', 'Europe', 'Asia', 'Other Regions'].map(l => [l === 'Other Regions' ? 'Other regions' : l, row(s1, l, 3)?.[2]]).filter(r => r[1] != null);
  return { date: iso(+rep[3], +rep[1], +rep[2]), total: tot[2], cleared: tot[0], regions,
    grades: gr ? [['Investment grade', gr[1]], ['High yield', gr[0]], ['Other', gr[2]]] : [] };
}
// The archive's Excel files (one per week, five weeks each): the same three tables, found by their notes
const unxml = s => s.replace(/<[^>]+>/g, '').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&apos;/g, "'").replace(/&amp;/g, '&');
function sheetRows(xml, strings) {
  return xml.split('<row').slice(1).map(row => {
    const cells = [];
    for (const m of row.matchAll(/<c r="([A-Z]+)\d+"([^>]*?)(?:\/>|>([\s\S]*?)<\/c>)/g)) {
      const col = [...m[1]].reduce((a, c) => a * 26 + c.charCodeAt(0) - 64, 0) - 1, t = (m[2].match(/t="(\w+)"/) || [])[1], inner = m[3] || '', v = (inner.match(/<v>([^<]*)<\/v>/) || [])[1];
      cells[col] = t === 's' ? strings[+v] : t === 'inlineStr' ? unxml(inner) : t === 'str' ? v : v != null && v !== '' ? +v : undefined;
    }
    return cells;
  });
}
const TABLES = { out: /gross notional amount outstanding by asset class and cleared status/i, vol: /dollar volumes by asset class and cleared status/i, trades: /ticket volumes by asset class and cleared status/i };
export async function cftcXlsx(buf) {
  const f = await unzipEntries(buf, n => n === 'xl/sharedStrings.xml' || /^xl\/worksheets\/sheet\d+\.xml$/.test(n));
  const strings = (f['xl/sharedStrings.xml'] || '').split(/<si>/).slice(1).map(unxml);
  const out = {};
  for (const [n, xml] of Object.entries(f)) {
    if (!n.includes('worksheets')) continue;
    const rows = sheetRows(xml, strings), flat = rows.flat().filter(v => typeof v === 'string').join(' ');
    const key = Object.keys(TABLES).find(k => TABLES[k].test(flat));
    if (!key || out[key]) continue;
    const head = rows.find(r => r.filter(v => typeof v === 'number' && v > 40000 && v < 80000).length >= 3);
    const i = rows.findIndex(r => /^Total Credit/.test(r[0] || '')), cl = rows[i + 1];
    if (!head || i < 0) continue;
    const dates = [];
    head.forEach((v, c) => { if (typeof v === 'number' && v > 40000 && v < 80000) dates.push([c, new Date(Math.round((v - 25569) * DAY)).toISOString().slice(0, 10)]); });
    out[key] = dates.map(([c, d]) => [d, rows[i][c], /^Cleared/.test(cl?.[0] || '') ? cl[c] : undefined]).filter(r => typeof r[1] === 'number');
  }
  return out;
}
// history rows: [date, outstanding, cleared, traded in the week, trades in the week] (US$ millions; trades a count)
function mergeHist(hist, add) {
  const m = new Map((hist || []).map(r => [r[0], [...r]]));
  for (const [d, k, v] of add) { if (typeof v !== 'number') continue; const r = m.get(d) || [d, null, null, null, null]; r[k] = v; m.set(d, r); }
  return [...m.values()].sort((a, b) => a[0] < b[0] ? -1 : 1).slice(-520);
}
export async function buildWeekly({ prev = null, now = Date.now(), fetchImpl = fetch, log = console.log } = {}) {
  const get = async u => { const r = await fetchImpl(`${CFTC}/${u}`, UA); if (!r.ok) throw new Error(`CFTC ${r.status}`); return htmlText(await r.text()); };
  const [g, v, t, c] = await Promise.all(['L1GrossExpCS.html', 'L1TransDollarVolCS.html', 'L1ActVolCS.html', 'L2CDSGrossExp.html'].map(get));
  const out = cftcWeeks(g), vol = cftcWeeks(v), tr = cftcWeeks(t), cds = cftcCds(c);
  if (!out || !cds) throw new Error('CFTC pages not understood');
  const add = [];
  out.dates.forEach((d, i) => add.push([d, 1, out.total[i]], [d, 2, out.cleared[i]]));
  vol?.dates.forEach((d, i) => add.push([d, 3, vol.total[i]]));
  tr?.dates.forEach((d, i) => add.push([d, 4, tr.total[i]]));
  let hist = mergeHist(prev?.hist, add), backfilled = prev?.backfilled || false;
  if (!backfilled) {                                          // once: the archive's files from the last 13 months
    try {
      const r = await fetchImpl(`${CFTC}/Archive/index.htm`, UA);
      if (!r.ok) throw new Error(`CFTC archive ${r.status}`);
      const seen = new Set(), links = [...(await r.text()).matchAll(/href="([^"]*?(\d{2})_(\d{2})_(\d{4})(?:%20\(\d\))?\.xlsx)"/gi)]
        .map(m => [new URL(m[1], 'https://www.cftc.gov/').href, iso(+m[4], +m[2], +m[3])])
        .filter(([u, d]) => Date.parse(d) > now - 400 * DAY && !seen.has(d) && seen.add(d)).sort((a, b) => a[1] < b[1] ? 1 : -1).slice(0, 20);
      const old = [];
      for (const [href] of links) {
        try {
          const x = await fetchImpl(href, UA);
          if (!x.ok) continue;
          const tb = await cftcXlsx(await x.arrayBuffer());
          for (const [k, idx] of [['out', 1], ['vol', 3], ['trades', 4]]) for (const [d, a, b] of tb[k] || []) { if (!hist.some(h => h[0] === d && h[idx] != null)) old.push([d, idx, a]); if (k === 'out' && !hist.some(h => h[0] === d && h[2] != null)) old.push([d, 2, b]); }
        } catch (e) { log(`cds: archive file skipped (${e.message})`); }
      }
      hist = mergeHist(hist, old); backfilled = true;
      log(`cds: weekly history backfilled from ${links.length} archive files`);
    } catch (e) { log(`cds: weekly backfill failed (${e.message}), trying again next time`); }
  }
  log(`cds: weekly ${cds.date} $${(cds.total / 1e6).toFixed(2)} tn, ${hist.length} weeks`);
  return { fetched: now, source: 'CFTC Weekly Swaps Report', sourceUrl: `${CFTC}/index.htm`, latest: cds.date, total: cds.total, cleared: cds.cleared, regions: cds.regions, grades: cds.grades, hist, backfilled };
}

/* ---------- stress: the OFR Financial Stress Index, credit part ---------- */
export function parseFSI(text, now = Date.now()) {
  const [head, ...lines] = text.trim().split(/\r?\n/), h = head.split(',').map(x => x.trim()), at = k => h.indexOf(k);
  const iD = at('Date'), iC = at('Credit'), iF = at('OFR FSI');
  if (iD < 0 || iC < 0) throw new Error('OFR file not understood');
  const rows = lines.map(l => l.split(',')).filter(r => /^\d{4}-\d{2}-\d{2}$/.test(r[iD]) && r[iC] !== '' && Number.isFinite(+r[iC]));
  if (!rows.length) throw new Error('no OFR figures');
  const last = rows.at(-1), round = v => Math.round(v * 1000) / 1000;
  const monthly = new Map();
  for (const r of rows) { const k = r[iD].slice(0, 7), m = monthly.get(k) || [0, 0]; m[0] += +r[iC]; m[1]++; monthly.set(k, m); }
  const parts = Object.fromEntries(h.map((k, i) => [k, i]).filter(([k]) => k !== 'Date').map(([k, i]) => [k, round(+last[i])]));
  return { fetched: now, source: 'OFR Financial Stress Index', sourceUrl: 'https://www.financialresearch.gov/financial-stress-index/',
    latest: last[iD], credit: round(+last[iC]), fsi: iF >= 0 ? round(+last[iF]) : null, parts,
    daily: rows.filter(r => Date.parse(r[iD]) > Date.parse(last[iD]) - 400 * DAY).map(r => [r[iD], round(+r[iC])]),
    monthly: [...monthly].map(([k, [s, n]]) => [k, round(s / n)]) };
}
export async function buildStress({ now = Date.now(), fetchImpl = fetch, log = console.log } = {}) {
  const r = await fetchImpl(OFR_URL, UA);
  if (!r.ok) throw new Error(`OFR ${r.status}`);
  const s = parseFSI(await r.text(), now);
  log(`cds: credit stress ${s.credit} on ${s.latest}`);
  return s;
}

export async function build({ prev = null, now = Date.now(), fetchImpl = fetch, log = console.log } = {}) {
  const ok = prev?.v === 1 && prev.market === 'cds';
  let out;
  if (ok && now - (prev.fetched || 0) < REFETCH) { log('cds: reusing the BIS figures (fetched under a day ago)'); out = { ...prev, generated: now }; }
  else {
    try {
      const r = await fetchImpl(BIS_URL, UA);
      if (!r.ok) throw new Error(`BIS ${r.status}`);
      const files = await unzipEntries(await r.arrayBuffer(), n => /\.csv$/i.test(n));
      const text = Object.values(files)[0];
      if (!text) throw new Error('no CSV in the BIS zip');
      out = summarize(creditRows(text), now);
      log(`cds: ${out.latestLabel}; all CDS $${(out.total.notional.at(-1)[1] / 1e6).toFixed(2)} tn; ` + out.groups.map(g => `${g.short} ${g.unavailable ? 'n/a' : g.notional.length ? '$' + (g.notional.at(-1)[1] / 1e3).toFixed(0) + ' bn' : 'none'}`).join(', '));
    } catch (e) {
      if (!ok) throw e;                                       // nothing to fall back on: the deploy republishes the last file
      log(`cds: BIS failed (${e.message}), keeping the last BIS figures`);
      out = { ...prev, generated: now };
    }
  }
  const part = async (key, due, fn) => {
    const last = ok ? prev[key] : null;
    if (last && now - (last.fetched || 0) < due) return last;
    try { return await fn(last); } catch (e) { log(`cds: ${key} failed (${e.message})${last ? ', keeping the last copy' : ''}`); return last || null; }
  };
  out.weekly = await part('weekly', REFETCH, last => buildWeekly({ prev: last, now, fetchImpl, log }));
  out.stress = await part('stress', STRESS_REFETCH, () => buildStress({ now, fetchImpl, log }));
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
