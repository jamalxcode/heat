// heat.sala.company: the credit default swap page (/cds/). How big each part of the CDS market is, from the BIS's
// half-yearly statistics (scripts/build-cds.mjs → cds.json), in the groups the page asks about: sovereign, financial,
// non-financial and AI/tech single names, index CDS and index options. Market size, not prices: live CDS prices are paid
// data, and the public trade tapes may not be republished (docs/DECISIONS.md 57). Like rates, it draws its own view.
import { $, esc, M, S } from './core.mjs';
import { renderHealth } from './render.mjs';
import { shareButton, toggleMenu } from './share.mjs';

const REFRESH = 60 * 60e3;
let C = null, sel = null, loadedAt = 0;

/* ---------- numbers ---------- */
const money = m => m == null ? '—' : m >= 1e6 ? `$${(m / 1e6).toFixed(2)} tn` : m >= 1e3 ? `$${Math.round(m / 1e3).toLocaleString('en-US')} bn` : `$${Math.round(m)} m`;
const pctChg = (a, b) => a != null && b ? (a / b - 1) * 100 : null;
const fmtChg = v => v == null ? '—' : `${v > 0 ? '+' : v < 0 ? '−' : '±'}${Math.abs(v).toFixed(Math.abs(v) >= 10 ? 0 : 1)}%`;
const heat = v => {                                  // the site's blue-up / red-down scale, on the half-year change
  if (v == null) return 'h0';
  const t = M.bins['6m'], a = Math.abs(v), k = a < t[0] ? 0 : a < t[1] ? 1 : a < t[2] ? 2 : a < t[3] ? 3 : 4;
  return k === 0 ? 'h0' : (v > 0 ? 'h' : 'h-') + k;
};
const periodShort = p => { const [y, s] = p.split('-S'); return `${s === '1' ? 'Jun' : 'Dec'} ${y}`; };
const valAt = (ser, k) => ser?.length > k ? ser[ser.length - 1 - k] : null;   // k half-years back
function changes(ser) {
  const now = valAt(ser, 0), h = valAt(ser, 1), y = valAt(ser, 2);
  return { now, d6: pctChg(now?.[1], h?.[1]), d12: pctChg(now?.[1], y?.[1]), yearAgo: y };
}
const total = () => C?.total?.notional?.at(-1)?.[1];

/* ---------- small charts ---------- */
function spark(ser, w = 120, h = 30) {
  const v = (ser || []).slice(-20).map(p => p[1]);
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
    <p class="r-src">Source: <a href="${esc(C.sourceUrl)}" target="_blank" rel="noopener">BIS OTC derivatives statistics</a>, half-yearly, all reporting countries; notional amounts outstanding, net of double counting between dealers. The amount insured, not a price.</p>
  </div>`;
}
function share(g) {
  const c = changes(g.notional), sw = document.createElement('span');
  sw.className = heat(c.d6); sw.hidden = true; $('#detail').append(sw);
  return { market: 'CDS', title: g.name, big: money(c.now?.[1]), bigNote: 'outstanding', sub: `${fmtChg(c.d6)} in six months · ${fmtChg(c.d12)} in a year`,
    words: `${C.latestLabel} · BIS half-yearly statistics`, line: `${money(c.now?.[1])} outstanding at ${C.latestLabel} · ${fmtChg(c.d6)} in six months, ${fmtChg(c.d12)} in a year (BIS)`,
    url: `${location.origin}/cds/?g=${encodeURIComponent(g.id)}`, linkNote: 'The CDS market by group, with its history', file: `heat-cds-${g.id}.png`, tintFrom: sw };
}
function openPopup(id, anchor) {
  const g = C && groupOf(id);
  if (!g || g.unavailable) return;
  const box = $('#detail');
  box.querySelector('.body').innerHTML = detailHTML(g);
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
  $('#grid').className = 'grid rgrid cds-grid';
  $('#grid').innerHTML = C.groups.map(cardHTML).join('');
  const url = location.pathname + (sel ? '?g=' + encodeURIComponent(sel) : '');
  if (url !== location.pathname + location.search) history.replaceState(null, '', url);
}
function renderFresh() {
  if (!C) return;
  const mins = Math.floor((Date.now() - C.fetched) / 60e3), ago = mins < 120 ? `${Math.max(0, mins)} min ago` : mins < 2880 ? `${Math.floor(mins / 60)} h ago` : `${Math.floor(mins / 1440)} days ago`;
  const html = `<span>🕒 <b>Market size at ${esc(C.latestLabel)}</b> · half-yearly, from the BIS (published about five months after each half-year) · <b>not prices</b> · checked ${ago}</span>`;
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
  <p><b>A credit default swap</b> is insurance against a borrower defaulting: the buyer pays a yearly fee, and the seller pays out if the government or company named fails to pay its debts. An <b>index CDS</b> insures a whole basket at once (CDX, iTraxx), and an <b>index option</b> is the right to buy or sell that insurance later at a set price.</p>
  <p><b>What the cards show</b>: how much protection is outstanding (the notional amount insured, net of double counting between dealers), its change over six months and a year, its share of all CDS, and a line of its history. Colour is the six-month change: blue grew, red shrank. These are the Bank for International Settlements’ half-yearly figures, published about five months after each half-year.</p>
  <p><b>Why no prices?</b> Live CDS prices (spreads) are paid data, and the public trade reports that US regulators require (DTCC, ICE Trade Vault) are published under terms that forbid republishing them without written permission. When the BIS doesn’t split a group out, the card says so: there’s no official breakdown by industry, so <b>AI and tech</b> has no figure, and <b>index options</b> uses the BIS’s count of all credit options.</p>
</div>`;

export function start() {
  document.body.classList.add('rates-page', 'cds-page');
  for (const s of ['#colorBy', '#quote', '#view', '#density', '.controls .ctl', '#ctlToggle', '#q', '.controls', '#legend', '#reset', '#refresh', '#share', '#excluded']) { const el = $(s); if (el) el.hidden = true; }
  $('main').insertAdjacentHTML('afterbegin', `<div class="r-bar"><p class="p-note cds-note">🛡️ <b>Market size, not prices.</b> How much credit protection is outstanding in each part of the CDS market, from the BIS’s half-yearly statistics. Live CDS prices are paid data and can’t be shown here.</p>
    <button class="btn leg-toggle" id="cdsHelpBtn" aria-expanded="false" aria-controls="cdshelp">ⓘ How to read</button></div>${HELP}<div id="cdsSum"></div>`);
  $('#detail').setAttribute('aria-label', 'CDS group');
  $('#cdsHelpBtn').addEventListener('click', e => { const open = $('#cdshelp').hidden; $('#cdshelp').hidden = !open; e.currentTarget.setAttribute('aria-expanded', open); e.currentTarget.textContent = open ? '✕ Hide' : 'ⓘ How to read'; });
  const pick = e => { const b = e.target.closest('[data-id]'); if (b && C && b.tagName === 'BUTTON') openPopup(b.dataset.id, b); };
  $('#grid').addEventListener('click', pick);
  $('#cdsSum').addEventListener('click', pick);
  $('#detail').addEventListener('click', e => { const sb = e.target.closest('[data-share]'); if (sb && sel) { const g = groupOf(sel); if (g) toggleMenu(sb, share(g)); } });
  new MutationObserver(() => { if (sel && !$('#detail').classList.contains('pinned')) { sel = null; render(); } }).observe($('#detail'), { attributes: true, attributeFilter: ['class'] });
  const linked = new URLSearchParams(location.search).get('g');
  load().then(() => { if (linked) openPopup(linked); });
  setInterval(() => { renderFresh(); if (!document.hidden && Date.now() - loadedAt > REFRESH) load(); }, 60e3);
}
