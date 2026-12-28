// heat.sala.company: the credit default swap page (/cds/). How big each part of the CDS market is, from the BIS's
// half-yearly statistics (scripts/build-cds.mjs → cds.json), in the groups the page asks about: sovereign, financial,
// non-financial and AI/tech single names, index CDS and index options. Above them, two fresher cards: credit stress
// (daily, OFR) and index CDS reported to US regulators (weekly, CFTC). Not CDS prices: those are paid data, and the
// public trade tapes may not be republished (docs/DECISIONS.md 57 and 59). Like rates, it draws its own view.
import { $, agoLabel, esc, LATE_AFTER, lateNote, M, S } from './core.mjs';
import { renderHealth } from './render.mjs';
import { shareButton, toggleMenu } from './share.mjs';

const REFRESH = 60 * 60e3;
let C = null, sel = null, loadedAt = 0;

/* ---------- numbers ---------- */
const money = m => m == null ? '—' : m === 0 ? '$0' : m >= 1e6 ? `$${(m / 1e6).toFixed(2)} tn` : m >= 1e3 ? `$${Math.round(m / 1e3).toLocaleString('en-US')} bn` : `$${Math.round(m)} m`;
const pctChg = (a, b) => a != null && b ? (a / b - 1) * 100 : null;
const fmtChg = v => v == null ? '—' : `${v > 0 ? '+' : v < 0 ? '−' : '±'}${Math.abs(v).toFixed(Math.abs(v) >= 10 ? 0 : 1)}%`;
// Market size isn't good or bad news, so its cards are neutral (decision 65: a shrinking market in alarming dark red
// misled); only credit stress, where above 0 means danger, gets the red / blue scale (heatS below)
const heat = () => 'h0';
const periodShort = p => { const [y, s] = p.split('-S'); return `${s === '1' ? 'Jun' : 'Dec'} ${y}`; };
const valAt = (ser, k) => ser?.length > k ? ser[ser.length - 1 - k] : null;   // k half-years back
function changes(ser) {
  const now = valAt(ser, 0), h = valAt(ser, 1), y = valAt(ser, 2);
  return { now, d6: pctChg(now?.[1], h?.[1]), d12: pctChg(now?.[1], y?.[1]), yearAgo: y };
}
const total = () => C?.total?.notional?.at(-1)?.[1];

/* ---------- small charts ---------- */
function spark(ser, w = 120, h = 30, n = 20) {
  const v = (ser || []).slice(-n).map(p => p[1]).filter(x => x != null);
  if (v.length < 2) return '';
  const lo = Math.min(...v), hi = Math.max(...v), sp = hi - lo || 1;
  const d = v.map((x, i) => `${i ? 'L' : 'M'}${(i / (v.length - 1) * (w - 2) + 1).toFixed(1)},${(h - 2 - (x - lo) / sp * (h - 4)).toFixed(1)}`).join('');
  return `<svg class="cds-spark" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" aria-hidden="true"><path d="${d}" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/></svg>`;
}
function chart(lines, W = 560, H = 190) {           // lines: [{ ser, label, color }]
  const pts = lines.flatMap(l => l.ser);
  if (pts.length < 2) return '';
  const L = 62, periods = [...new Set(pts.map(p => p[0]))].sort(), x = p => L + periods.indexOf(p) / Math.max(1, periods.length - 1) * (W - L - 10);
  const hi = Math.max(...pts.map(p => p[1])) * 1.05, y = v => H - 22 - v / hi * (H - 34);
  const ticks = [0, hi / 2, hi].map(v => `<line x1="${L}" x2="${W - 10}" y1="${y(v).toFixed(1)}" y2="${y(v).toFixed(1)}" stroke="var(--grid)"/><text x="${L - 6}" y="${(y(v) + 3.5).toFixed(1)}" font-size="10" text-anchor="end" fill="var(--muted)">${money(v).replace(/\.\d+ tn/, ' tn')}</text>`).join('');
  const years = periods.filter(p => p.endsWith('S2') && +p.slice(0, 4) % (periods.length > 30 ? 5 : 2) === 0)
    .map(p => `<text x="${x(p).toFixed(1)}" y="${H - 6}" font-size="10" text-anchor="middle" fill="var(--muted)">${p.slice(0, 4)}</text>`).join('');
  const paths = lines.map(l => `<path d="${l.ser.map((p, i) => `${i ? 'L' : 'M'}${x(p[0]).toFixed(1)},${y(p[1]).toFixed(1)}`).join('')}" fill="none" stroke="${l.color}" stroke-width="2" stroke-linejoin="round"/>`).join('');
  return `<svg class="r-chart" viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(lines.map(l => l.label).join(', '))}, half-yearly">${ticks}${years}${paths}</svg>
    <div class="r-keys">${lines.map(l => `<span class="r-key"><i style="display:inline-block;width:14px;height:3px;background:${l.color};border-radius:2px"></i>${esc(l.label)}</span>`).join('')}</div>`;
}

// dated lines ("2026-11-20" or "2026-11"): weekly, daily or monthly; signed for the stress index (0 marked)
const tval = d => Date.parse(d.length === 7 ? d + '-15' : d);
const MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const dShort = d => d ? `${+d.slice(8, 10)} ${MON[+d.slice(5, 7) - 1]}` : '';
const dLong = d => d ? `${dShort(d)} ${d.slice(0, 4)}` : '';
function tchart(lines, { fmt = money, signed = false, fromZero = true, W = 560, H = 170, label = '' } = {}) {
  const pts = lines.flatMap(l => l.ser.filter(p => p[1] != null));
  if (pts.length < 2) return '';
  const L = 62, ts = pts.map(p => tval(p[0])), t0 = Math.min(...ts), t1 = Math.max(...ts), vs = pts.map(p => p[1]);
  let lo = signed ? Math.min(0, ...vs) : fromZero ? 0 : Math.min(...vs), hi = Math.max(signed ? 0 : 1e-9, ...vs);
  const pad = (hi - lo) * 0.06 || Math.abs(hi) * 0.05 || 1; hi += pad; if (signed || !fromZero) lo -= pad;
  const x = d => L + (tval(d) - t0) / (t1 - t0 || 1) * (W - L - 10), y = v => H - 22 - (v - lo) / (hi - lo || 1) * (H - 34);
  const tick = v => `<line x1="${L}" x2="${W - 10}" y1="${y(v).toFixed(1)}" y2="${y(v).toFixed(1)}" stroke="${signed && v === 0 ? 'var(--axis)' : 'var(--grid)'}"/><text x="${L - 6}" y="${(y(v) + 3.5).toFixed(1)}" font-size="10" text-anchor="end" fill="var(--muted)">${fmt(v)}</text>`;
  const span = (t1 - t0) / (365.25 * 864e5), marks = [];
  if (span > 3) { const step = span > 12 ? 5 : span > 6 ? 2 : 1; for (let yr = new Date(t0).getUTCFullYear() + 1; yr <= new Date(t1).getUTCFullYear(); yr++) if (yr % step === 0) marks.push([`${yr}-01-01`, String(yr)]); }
  else for (let t = new Date(Date.UTC(new Date(t0).getUTCFullYear(), new Date(t0).getUTCMonth() + 1, 1)); +t <= t1; t.setUTCMonth(t.getUTCMonth() + (span > 1 ? 3 : 1))) marks.push([t.toISOString().slice(0, 10), t.getUTCMonth() ? MON[t.getUTCMonth()] : String(t.getUTCFullYear())]);
  const xl = marks.map(([d, t]) => `<text x="${x(d).toFixed(1)}" y="${H - 6}" font-size="10" text-anchor="middle" fill="var(--muted)">${t}</text>`).join('');
  const path = ser => { let d = '', prev = null; const ok = ser.filter(p => p[1] != null), gap = ok.length > 2 ? 3 * (tval(ok.at(-1)[0]) - tval(ok[0][0])) / (ok.length - 1) : Infinity;
    for (const p of ok) { d += `${prev == null || tval(p[0]) - prev > gap ? 'M' : 'L'}${x(p[0]).toFixed(1)},${y(p[1]).toFixed(1)}`; prev = tval(p[0]); } return d; };
  const paths = lines.map(l => `<path d="${path(l.ser)}" fill="none" stroke="${l.color}" stroke-width="2" stroke-linejoin="round"/>`).join('');
  const tv = signed ? [0, lo + pad, hi - pad] : fromZero ? [0, (hi - pad) / 2, hi - pad] : [lo + pad, (lo + hi) / 2, hi - pad];
  const ticks = tv.filter((v, i) => !tv.slice(0, i).some(u => Math.abs(y(u) - y(v)) < 14)).map(tick).join('');   // no labels on top of each other
  return `<svg class="r-chart" viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(label || lines.map(l => l.label).join(', '))}">${ticks}${xl}${paths}</svg>
    ${lines.length > 1 || label ? `<div class="r-keys">${lines.map(l => `<span class="r-key"><i style="display:inline-block;width:14px;height:3px;background:${l.color};border-radius:2px"></i>${esc(l.label)}</span>`).join('')}</div>` : ''}`;
}

/* ---------- the fresher cards: credit stress (daily, OFR) and index CDS (weekly, CFTC) ---------- */
const fmtS = v => v == null ? '—' : `${v > 0 ? '+' : v < 0 ? '−' : ''}${Math.abs(v).toFixed(2)}`;
const stressWord = v => v == null ? '' : v < -0.5 ? 'calm' : v <= 0.5 ? 'normal' : v <= 2 ? 'above normal' : v <= 5 ? 'high' : 'severe';
const heatS = v => {                                 // stress: red when above normal, blue when calm
  if (v == null) return 'h0';
  const a = Math.abs(v), k = a < 0.25 ? 0 : a < 0.5 ? 1 : a < 1 ? 2 : a < 2 ? 3 : 4;
  return k === 0 ? 'h0' : (v > 0 ? 'h-' : 'h') + k;
};
const heatW = () => 'h0';                           // the weekly amount: neutral too
const ago = (ser, days) => { const t = tval(ser.at(-1)[0]) - days * 864e5; let best = null; for (const p of ser) if (tval(p[0]) <= t) best = p; return best; };
function stressStats(s) {
  const d = s.daily, w = ago(d, 7), m = ago(d, 30), y = ago(d, 365), peak = s.monthly.reduce((a, b) => b[1] > a[1] ? b : a, s.monthly[0]);
  return { w: w && s.credit - w[1], m: m && s.credit - m[1], yAgo: y?.[1], peak };
}
const weeklyRows = w => w.hist.filter(h => h[1] != null);
function weeklyStats(w) {
  const h = weeklyRows(w), last = h.at(-1), prev = h.at(-2), m = ago(h.map(r => [r[0], r[1]]), 28);
  return { last, d1: prev && last ? pctChg(last[1], prev[1]) : null, d4: m && last ? pctChg(last[1], m[1]) : null, cleared: w.total ? w.cleared / w.total * 100 : null };
}
function stressCard(s) {
  const st = stressStats(s);
  return `<button class="rtile cds-card cds-wide nodir ${heatS(s.credit)}${sel === 'stress' ? ' sel' : ''}" data-id="stress" data-coin="1" aria-haspopup="dialog"
      aria-label="${esc(`Credit stress, daily: ${fmtS(s.credit)} (${stressWord(s.credit)}) on ${dLong(s.latest)}, ${fmtS(st.m)} in a month`)}">
    <div class="rt-top"><span class="rt-name"><b>Credit stress</b> <span class="cds-tag">daily</span></span><span class="rt-chg" title="Change in a month">${fmtS(st.m)}</span>
      <span class="rt-y">${fmtS(s.credit)}</span><span class="rt-date">${dShort(s.latest)}</span></div>
    <div class="rt-bot"><span><b>${stressWord(s.credit)}</b> · 0 is normal</span>${spark(s.daily, 70, 18, 260)}<span class="rt-slope" title="A year ago">1y ago ${fmtS(st.yAgo)}</span></div>
    <div class="rt-bot cds-what">How hard it is for companies and governments to borrow, from credit spreads against their history: below 0 calm, above 0 stressed. US Treasury’s Office of Financial Research</div>
  </button>`;
}
function weeklyCard(w) {
  const st = weeklyStats(w), last = st.last;
  return `<button class="rtile cds-card cds-wide ${heatW(st.d1)}${sel === 'weekly' ? ' sel' : ''}" data-id="weekly" data-coin="1" aria-haspopup="dialog"
      aria-label="${esc(`Index CDS, weekly: ${money(w.total)} outstanding on ${dLong(w.latest)}, ${fmtChg(st.d1)} in a week`)}">
    <div class="rt-top"><span class="rt-name"><b>Index CDS</b> <span class="cds-tag">weekly</span></span><span class="rt-chg" title="Change in a week">${fmtChg(st.d1)}</span>
      <span class="rt-y">${money(w.total)}</span><span class="rt-date">${dShort(w.latest)}</span></div>
    <div class="rt-bot"><span>${last?.[3] != null ? `traded ${money(last[3])}` : ''}${last?.[4] != null ? ` · ${last[4].toLocaleString('en-US')} trades` : ''}</span>${spark(weeklyRows(w).map(r => [r[0], r[1]]), 70, 18, 52)}<span class="rt-slope">${st.cleared != null ? `${Math.round(st.cleared)}% cleared` : ''}</span></div>
    <div class="rt-bot cds-what">Index CDS and other credit swaps reported to US regulators each week (CDX, iTraxx…), from the CFTC. Fresher than the BIS’s count, US-reported only</div>
  </button>`;
}
function pulseHTML() {
  const cards = [C.stress && stressCard(C.stress), C.weekly && weeklyCard(C.weekly)].filter(Boolean);
  return cards.length ? `<h2 class="cds-h">This week</h2><div class="grid rgrid cds-grid cds-pulse">${cards.join('')}</div><h2 class="cds-h">By group <span class="r-muted">· BIS, half-yearly</span></h2>` : '';
}

/* ---------- cards ---------- */
function cardHTML(g) {
  if (g.unavailable) return `<div class="rtile cds-card cds-na" data-id="${esc(g.id)}" aria-label="${esc(`${g.name}: ${g.why}`)}">
    <div class="rt-top"><span class="rt-name"><b>${esc(g.short)}</b></span><span class="rt-chg">n/a</span></div>
    <div class="rt-bot cds-what">${esc(g.what)}</div><div class="rt-bot cds-why">ⓘ ${esc(g.why)}</div></div>`;
  const c = changes(g.notional), share = c.now && total() ? c.now[1] / total() * 100 : null;
  return `<button class="rtile cds-card ${heat(c.d6)}${g.id === sel ? ' sel' : ''}" data-id="${esc(g.id)}" data-coin="1" aria-haspopup="dialog"
      aria-label="${esc(`${g.name}: ${money(c.now?.[1])} outstanding at ${C.latestLabel}, ${fmtChg(c.d6)} in six months`)}">
    <div class="rt-top"><span class="rt-name"><b>${esc(g.short)}</b>${g.approx ? ' <span class="cds-approx" title="The BIS counts all credit options together">≈</span>' : ''}</span><span class="rt-chg" title="Change in six months">${fmtChg(c.d6)}</span>
      <span class="rt-y">${money(c.now?.[1])}</span><span class="rt-date">${periodShort(g.latest)}</span></div>
    <div class="rt-bot"><span>${share != null ? `${share.toFixed(share < 1 ? 1 : 0)}% of all CDS` : ''}</span>${spark(g.notional, 70, 18)}<span class="rt-slope" title="Change in a year">1y ${fmtChg(c.d12)}</span></div>
    <div class="rt-bot cds-what">${esc(g.what)}</div>
  </button>`;
}
function summaryHTML() {
  const c = changes(C.total.notional), mv = C.total.gmv?.at(-1);
  return `<div class="summary cds-sum"><span class="sum-avg">All credit default swaps, ${esc(C.latestLabel)} <b class="${heat(c.d6)}">${money(c.now?.[1])}</b><span class="sum-note">outstanding</span></span>
    <span>${fmtChg(c.d6)} in six months · ${fmtChg(c.d12)} in a year${mv ? ` · market value ${money(mv[1])}` : ''}</span>
    <button type="button" class="sum-x" data-id="all" data-coin="1">The whole market <b>›</b></button></div>`;
}

/* ---------- the popup ---------- */
function bars(b) {
  const max = Math.max(...b.items.map(i => i[1]));
  return `<h3>${esc(b.title)}${b.measure === 'bought' ? ' <span class="r-muted">(amounts bought)</span>' : ''}</h3><table class="r-tbl p-otbl cds-bars"><tbody>${b.items.map(([l, v]) =>
    `<tr><td class="p-tt">${esc(l)}</td><td class="p-pbar"><span style="width:${(v / max * 100).toFixed(1)}%"></span><b>${money(v)}</b></td></tr>`).join('')}</tbody></table>`;
}
const groupOf = id => id === 'all' ? { id: 'all', name: 'All credit default swaps', short: 'All CDS', what: 'Every credit default swap reported to the BIS: single names, indices and other baskets', notional: C.total.notional, gmv: C.total.gmv, breakdowns: C.total.breakdowns, latest: C.latest } : C.groups.find(g => g.id === id);
function detailHTML(g) {
  const c = changes(g.notional);
  const rows = g.notional.slice(-6).reverse().map((p, i, a) => `<tr><td>${periodShort(p[0])}</td><td><b>${money(p[1])}</b></td><td>${a[i + 1] ? fmtChg(pctChg(p[1], a[i + 1][1])) : '—'}</td></tr>`).join('');
  return `<div class="r-card r-pop cds-pop"><div class="r-head"><h2>${esc(g.name)}</h2>${shareButton()}</div>
    <p class="r-says">${esc(g.what)}.${g.approx ? ' The BIS counts all credit options together, so this is a close stand-in for index options.' : ''}</p>
    <p class="cds-big"><b>${money(c.now?.[1])}</b> outstanding at ${esc(C.latestLabel)} · <span class="cell-heat ${heat(c.d6)}">${fmtChg(c.d6)}</span> in six months · ${fmtChg(c.d12)} in a year</p>
    ${chart([{ ser: g.notional, label: 'Amount outstanding (notional)', color: 'var(--blue)' }, ...(g.gmv?.length ? [{ ser: g.gmv, label: 'Market value (gross)', color: 'var(--orange)' }] : [])])}
    <table class="r-tbl cds-hist"><thead><tr><th>Half-year</th><th>Outstanding</th><th>Change</th></tr></thead><tbody>${rows}</tbody></table>
    ${(g.breakdowns || []).map(bars).join('')}
    ${g.id === 'index' && C.weekly ? `<p class="r-says">Fresher, US-reported only: <b>${money(C.weekly.total)}</b> on ${esc(dLong(C.weekly.latest))} (CFTC, weekly). <button type="button" class="linkish" data-open="weekly">See the weekly figures ›</button></p>` : ''}
    <p class="r-src">Source: <a href="${esc(C.sourceUrl)}" target="_blank" rel="noopener">BIS OTC derivatives statistics</a>, half-yearly, all reporting countries; notional amounts outstanding, net of double counting between dealers. The amount insured, not a price.</p>
  </div>`;
}
function stressHTML(s) {
  const st = stressStats(s), P = s.parts || {};
  const row = k => P[k] == null ? '' : `<tr><td>${esc(k === 'OFR FSI' ? 'All of it (the whole index)' : k)}</td><td><span class="cell-heat ${heatS(P[k])}">${fmtS(P[k])}</span></td><td>${esc(stressWord(P[k]))}</td></tr>`;
  return `<div class="r-card r-pop cds-pop"><div class="r-head"><h2>Credit stress, daily</h2>${shareButton()}</div>
    <p class="r-says">The credit part of the Office of Financial Research’s Financial Stress Index: how far credit spreads (the extra interest borrowers pay over safe government bonds) are from normal, weighted by how they move together. 0 is normal, below 0 calm, above 0 stressed.</p>
    <p class="cds-big"><b>${fmtS(s.credit)}</b> ${esc(stressWord(s.credit))} on ${esc(dLong(s.latest))} · ${fmtS(st.w)} in a week · ${fmtS(st.m)} in a month${st.yAgo != null ? ` · a year ago ${fmtS(st.yAgo)}` : ''}</p>
    <h3>Since 2000 <span class="r-muted">(monthly average; highest ${fmtS(st.peak?.[1])} in ${esc(st.peak ? `${MON[+st.peak[0].slice(5) - 1]} ${st.peak[0].slice(0, 4)}` : '')})</span></h3>
    ${tchart([{ ser: s.monthly, label: 'Credit stress', color: 'var(--red)' }], { fmt: fmtS, signed: true, label: 'Credit stress, monthly average since 2000' })}
    <h3>The last year <span class="r-muted">(daily)</span></h3>
    ${tchart([{ ser: s.daily, label: 'Credit stress', color: 'var(--red)' }], { fmt: fmtS, signed: true, H: 150, label: 'Credit stress, daily, the last year' })}
    <h3>The whole stress index today</h3>
    <table class="r-tbl cds-hist"><thead><tr><th>Part</th><th>Level</th><th></th></tr></thead><tbody>${['OFR FSI', 'Credit', 'Equity valuation', 'Funding', 'Safe assets', 'Volatility'].map(row).join('')}</tbody></table>
    <table class="r-tbl cds-hist"><thead><tr><th>Where it comes from</th><th>Level</th><th></th></tr></thead><tbody>${['United States', 'Other advanced economies', 'Emerging markets'].map(row).join('')}</tbody></table>
    <p class="r-src">Source: <a href="${esc(s.sourceUrl)}" target="_blank" rel="noopener">OFR Financial Stress Index</a> (US Treasury), each US trading day, two business days behind. Built from market spreads, not CDS prices.</p>
  </div>`;
}
function weeklyHTML(w) {
  const st = weeklyStats(w), h = weeklyRows(w);
  const rows = h.slice(-6).reverse().map((r, i, a) => `<tr><td>${dShort(r[0])}</td><td><b>${money(r[1])}</b></td><td>${a[i + 1] ? fmtChg(pctChg(r[1], a[i + 1][1])) : '—'}</td><td>${r[3] != null ? money(r[3]) : '—'}</td><td>${r[4] != null ? r[4].toLocaleString('en-US') : '—'}</td></tr>`).join('');
  return `<div class="r-card r-pop cds-pop"><div class="r-head"><h2>Index CDS, weekly (US reports)</h2>${shareButton()}</div>
    <p class="r-says">Index CDS and other credit swaps (tranches, credit swaptions, total return swaps) reported to US swap data repositories, counted once per cleared trade. Single-name CDS are reported to the SEC instead and aren’t in it.</p>
    <p class="cds-big"><b>${money(w.total)}</b> outstanding on ${esc(dLong(w.latest))} · <span class="cell-heat ${heatW(st.d1)}">${fmtChg(st.d1)}</span> in a week · ${fmtChg(st.d4)} in four weeks${st.cleared != null ? ` · ${Math.round(st.cleared)}% cleared` : ''}</p>
    ${tchart([{ ser: h.map(r => [r[0], r[1]]), label: 'Amount outstanding', color: 'var(--blue)' }], { fromZero: false, label: 'Index CDS outstanding, weekly' })}
    <h3>Traded each week</h3>
    ${tchart([{ ser: h.map(r => [r[0], r[3]]), label: 'Traded in the week', color: 'var(--orange)' }], { H: 140, label: 'Index CDS traded each week' })}
    <table class="r-tbl cds-hist cds-wk"><thead><tr><th>Week</th><th>Outstanding</th><th>Change</th><th>Traded</th><th>Trades</th></tr></thead><tbody>${rows}</tbody></table>
    ${w.regions?.length ? bars({ title: 'By region of what’s insured', items: w.regions }) : ''}
    ${w.grades?.length ? bars({ title: 'By grade', items: w.grades.filter(g => g[1] > 0) }) : ''}
    <p class="r-src">Source: <a href="${esc(w.sourceUrl)}" target="_blank" rel="noopener">CFTC Weekly Swaps Report</a> (public domain), weekly, about two weeks behind. The amount insured, not a price.</p>
  </div>`;
}
function share(g) {
  const c = changes(g.notional), sw = document.createElement('span');
  sw.className = heat(c.d6); sw.hidden = true; $('#detail').append(sw);
  return { market: 'CDS', title: g.name, big: money(c.now?.[1]), bigNote: 'outstanding', sub: `${fmtChg(c.d6)} in six months · ${fmtChg(c.d12)} in a year`,
    words: `${C.latestLabel} · BIS half-yearly statistics`, line: `${money(c.now?.[1])} outstanding at ${C.latestLabel} · ${fmtChg(c.d6)} in six months, ${fmtChg(c.d12)} in a year (BIS)`,
    url: `${location.origin}/cds/?g=${encodeURIComponent(g.id)}`, linkNote: 'The CDS market by group, with its history', file: `heat-cds-${g.id}.png`, tintFrom: sw };
}
function sharePulse(id) {
  const sw = document.createElement('span'); sw.hidden = true; $('#detail').append(sw);
  const url = `${location.origin}/cds/?g=${id}`, linkNote = 'The CDS market by group, with its history';
  if (id === 'stress') {
    const s = C.stress, st = stressStats(s); sw.className = heatS(s.credit);
    return { market: 'CDS', title: 'Credit stress, daily', big: fmtS(s.credit), bigNote: stressWord(s.credit), sub: `${fmtS(st.w)} in a week · ${fmtS(st.m)} in a month · 0 is normal`,
      words: `${dLong(s.latest)} · OFR Financial Stress Index`, line: `Credit stress ${fmtS(s.credit)} (${stressWord(s.credit)}) on ${dLong(s.latest)} · ${fmtS(st.m)} in a month (OFR)`, url, linkNote, file: 'heat-cds-stress.png', tintFrom: sw };
  }
  const w = C.weekly, st = weeklyStats(w); sw.className = heatW(st.d1);
  return { market: 'CDS', title: 'Index CDS, weekly', big: money(w.total), bigNote: 'outstanding', sub: `${fmtChg(st.d1)} in a week · ${fmtChg(st.d4)} in four weeks`,
    words: `${dLong(w.latest)} · CFTC Weekly Swaps Report`, line: `Index CDS ${money(w.total)} outstanding on ${dLong(w.latest)} · ${fmtChg(st.d1)} in a week (CFTC)`, url, linkNote, file: 'heat-cds-weekly.png', tintFrom: sw };
}
const PULSE = { stress: () => C.stress && stressHTML(C.stress), weekly: () => C.weekly && weeklyHTML(C.weekly) };
function openPopup(id, anchor) {
  const g = C && (PULSE[id] ? null : groupOf(id)), html = C && (PULSE[id] ? PULSE[id]() : g && !g.unavailable && detailHTML(g));
  if (!html) return;
  const box = $('#detail');
  box.querySelector('.body').innerHTML = html;
  box.classList.add('show', 'pinned', 'r-compact');
  box.style.width = innerWidth <= 640 ? '' : '640px'; box.style.maxHeight = '';
  const r = anchor?.getBoundingClientRect(), bw = box.offsetWidth, bh = box.offsetHeight;
  let left = (innerWidth - bw) / 2, top = Math.max(12, (innerHeight - bh) / 2);
  if (r && innerWidth > 640) { left = r.right + 8 + bw <= innerWidth - 12 ? r.right + 8 : r.left - 8 - bw >= 12 ? r.left - 8 - bw : left; top = Math.min(Math.max(12, r.top), Math.max(12, innerHeight - bh - 12)); }
  box.style.left = Math.max(12, left) + 'px'; box.style.top = top + 'px';
  $('#scrim').classList.add('show');
  S.pinned = 'cds:' + id; sel = id;
  box.querySelector('.x').focus({ preventScroll: true });
  render();
}

/* ---------- page ---------- */
function render() {
  if (!C) return;
  $('#cdsSum').innerHTML = summaryHTML();
  $('#cdsPulse').innerHTML = pulseHTML();
  $('#grid').className = 'grid rgrid cds-grid';
  // a group with no figure (AI and tech) is a line under the cards, not a whole card saying "n/a" (decision 65)
  const na = C.groups.filter(g => g.unavailable);
  $('#grid').innerHTML = C.groups.filter(g => !g.unavailable).map(cardHTML).join('')
    + na.map(g => `<p class="cds-na-note" data-id="${esc(g.id)}"><b>${esc(g.short)}:</b> no figure. ${esc(g.what)}. ${esc(g.why)}</p>`).join('');
  const url = location.pathname + (sel ? '?g=' + encodeURIComponent(sel) : '');
  if (url !== location.pathname + location.search) history.replaceState(null, '', url);
}
function renderFresh() {
  if (!C) return;
  const made = C.generated || C.fetched, ago = agoLabel(made);   // the file is rebuilt every 10 minutes (each part refetched on its own clock)
  const extra = [C.stress && `credit stress to ${dShort(C.stress.latest)}`, C.weekly && `weekly swaps to ${dShort(C.weekly.latest)}`].filter(Boolean).join(' · ');
  const html = `<span>🕒 <b>Market size at ${esc(C.latestLabel)}</b> · half-yearly, from the BIS (published about five months after each half-year)${extra ? ` · ${extra}` : ''} · <b>not prices</b> · checked ${ago}${lateNote(made)}</span>`;
  $('#fresh').classList.toggle('late', Date.now() - made >= LATE_AFTER);
  if ($('#fresh').innerHTML !== html) $('#fresh').innerHTML = html;
}
async function load() {
  try {
    const r = await fetch(`${M.data}?b=${Math.floor(Date.now() / 60e3)}`, { cache: 'no-store' });
    if (!r.ok) throw new Error('cds.json ' + r.status);
    const d = await r.json();
    if (d?.market !== 'cds' || !d.groups?.length) throw new Error('no CDS figures');
    C = d; loadedAt = Date.now();
    render(); renderFresh();
    $('#status').innerHTML = `<span class="dot live"></span>${C.groups.filter(g => !g.unavailable).length} groups · ${esc(C.latestLabel)}`;
  } catch (e) {
    $('#status').innerHTML = `<span class="dot"></span>${esc(e.message)}. Retrying automatically.`;
  }
  fetch('/health.json', { cache: 'no-cache' }).then(r => r.ok ? r.json() : null).then(renderHealth).catch(() => {});
}

const HELP = `<div class="r-help" id="cdshelp" hidden>
  <p><b>This week</b>: two fresher cards. <b>Credit stress</b> is the credit part of the US Treasury’s Office of Financial Research stress index, every US trading day: how far credit spreads are from normal (0 is normal, below 0 calm, above 0 stressed; it reached 7.6 in October 2008). <b>Index CDS, weekly</b> is the amount of index CDS reported to US regulators each week, from the CFTC, with what was traded that week.</p>
  <p><b>A credit default swap</b> is insurance against a borrower defaulting: the buyer pays a yearly fee, and the seller pays out if the government or company named fails to pay its debts. An <b>index CDS</b> insures a whole basket at once (CDX, iTraxx), and an <b>index option</b> is the right to buy or sell that insurance later at a set price.</p>
  <p><b>What the cards show</b>: how much protection is outstanding (the notional amount insured, net of double counting between dealers), its change over six months and a year, its share of all CDS, and a line of its history. The cards stay grey: a market growing or shrinking isn’t good or bad news in itself. Only credit stress is coloured (red when above normal). These are the Bank for International Settlements’ half-yearly figures, published about five months after each half-year.</p>
  <p><b>Why no prices?</b> Live CDS prices (spreads) are paid data, and the public trade reports that US regulators require (DTCC, ICE Trade Vault) are published under terms that forbid republishing them without written permission. When the BIS doesn’t split a group out, the card says so: there’s no official breakdown by industry, so <b>AI and tech</b> has no figure, and <b>index options</b> uses the BIS’s count of all credit options.</p>
</div>`;

export function start() {
  document.body.classList.add('rates-page', 'cds-page');
  for (const s of ['#colorBy', '#quote', '#view', '#density', '.controls .ctl', '#ctlToggle', '#q', '.controls', '#legend', '#reset', '#refresh', '#share', '#excluded']) { const el = $(s); if (el) el.hidden = true; }
  $('main').insertAdjacentHTML('afterbegin', `<div class="r-bar"><p class="p-note cds-note">🛡️ <b>Market size and credit stress, not CDS prices.</b> Daily credit stress, the weekly index CDS count, and how much protection is outstanding in each part of the market. Live CDS prices are paid data and can’t be shown here.</p>
    <button class="btn leg-toggle" id="cdsHelpBtn" aria-expanded="false" aria-controls="cdshelp">ⓘ How to read</button></div>${HELP}<div id="cdsSum"></div><div id="cdsPulse"></div>`);
  $('#detail').setAttribute('aria-label', 'CDS group');
  $('#cdsHelpBtn').addEventListener('click', e => { const open = $('#cdshelp').hidden; $('#cdshelp').hidden = !open; e.currentTarget.setAttribute('aria-expanded', open); e.currentTarget.textContent = open ? '✕ Hide' : 'ⓘ How to read'; });
  const pick = e => { const b = e.target.closest('[data-id]'); if (b && C && b.tagName === 'BUTTON') openPopup(b.dataset.id, b); };
  $('#grid').addEventListener('click', pick);
  $('#cdsSum').addEventListener('click', pick);
  $('#cdsPulse').addEventListener('click', pick);
  $('#detail').addEventListener('click', e => {
    const op = e.target.closest('[data-open]'); if (op && C) { openPopup(op.dataset.open); return; }
    const sb = e.target.closest('[data-share]'); if (sb && sel) { if (PULSE[sel]) toggleMenu(sb, sharePulse(sel)); else { const g = groupOf(sel); if (g) toggleMenu(sb, share(g)); } }
  });
  new MutationObserver(() => { if (sel && !$('#detail').classList.contains('pinned')) { sel = null; render(); } }).observe($('#detail'), { attributes: true, attributeFilter: ['class'] });
  const linked = new URLSearchParams(location.search).get('g');
  load().then(() => { if (linked) openPopup(linked); });
  setInterval(() => { renderFresh(); if (!document.hidden && Date.now() - loadedAt > REFRESH) load(); }, 60e3);
}
