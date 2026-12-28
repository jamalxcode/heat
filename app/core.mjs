// heat.sala.company page script: core (split from index.html; see app/main.mjs for the order things start in)
import * as SIG from '/signals.mjs';

/* ================= market ================= */
// Everything market-specific (crypto, forex) is in markets.mjs; re-exported here so modules import it with the rest
import { MARKETS, MARKET, M, TF } from './markets.mjs';
export { MARKETS, MARKET, M, TF };

/* ================= config ================= */
export const TOP_N = M.top;
export const REFRESH_MIN = 10;              // data.json is rebuilt by GitHub Actions every 10 minutes
export const MARKETS_TTL = REFRESH_MIN * 60e3;
export const SNAPSHOT_GRACE = 2 * 60e3;     // Actions runs start late and Pages takes a minute to publish
export const SNAPSHOT_RETRY = 2 * 60e3;     // poll this often once a new snapshot is due
export const SNAPSHOT_MAX_AGE = 45 * 60e3;  // older than this: the job is stuck, so build the data in the browser instead
export const LIVE_EVERY = REFRESH_MIN * 60e3; // ...but at most once per 10 minutes per browser
export const DAY = 864e5;
export const BINS = M.bins;

/* ================= helpers ================= */
export const $ = (s, r = document) => r.querySelector(s);
export const $$ = (s, r = document) => [...r.querySelectorAll(s)];

export const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
export const store = {
  get(k) { try { return JSON.parse(localStorage.getItem(k)); } catch { return null; } },
  set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* quota or blocked */ } },
};
export function fmtPrice(p) {
  return p == null || !isFinite(p) ? '—' : M.price(p);   // $84,109 for crypto, 0.88067 for an exchange rate
}
export function fmtBig(n) {
  if (n == null) return '—';
  for (const [v, s] of [[1e12, 'T'], [1e9, 'B'], [1e6, 'M'], [1e3, 'K']]) if (Math.abs(n) >= v) return '$' + (n / v).toFixed(2) + s;
  return '$' + n.toFixed(0);
}
export const fmtPct = (v, d = 2) => v == null || !isFinite(v) ? '—' : (v > 0 ? '+' : v < 0 ? '−' : '') + Math.abs(v).toFixed(d) + '%';
// How old a published file is, in words: "just now", "12 min ago", "5 h ago", "3 days ago"; and when it was made: the
// time today, else the day too ("Fri 19 Dec, 7:01 AM"), so a page left behind by a stuck update says so plainly
export const LATE_AFTER = 60 * 60e3;          // files are rebuilt every 10 minutes: an hour old means updates have stalled
export function agoLabel(ts, now = Date.now()) {
  const mins = Math.floor((now - ts) / 60e3);
  return mins < 1 ? 'just now' : mins === 1 ? '1 min ago' : mins < 120 ? `${mins} min ago` : mins < 2880 ? `${Math.floor(mins / 60)} h ago` : `${Math.floor(mins / 1440)} days ago`;
}
export function whenLabel(ts, now = Date.now()) {
  const d = new Date(ts), tm = d.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' });
  return d.toDateString() === new Date(now).toDateString() ? tm : `${d.toLocaleDateString([], { weekday: 'short', day: 'numeric', month: 'short' })}, ${tm}`;
}
// the warning a page shows when its file is an hour or more old (decision 65)
export const lateNote = (ts, now = Date.now()) => now - ts >= LATE_AFTER ? ` · <b class="fr-late">⚠ Updates are delayed: this is the data of ${whenLabel(ts, now)}</b>` : '';
export const fmtWait = ms => { const s = Math.max(0, Math.ceil(ms / 1000)); return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'); };
export function heatClass(v, tf) {
  if (v == null || !isFinite(v)) return 'h0';
  const t = BINS[tf], a = Math.abs(v);
  const lvl = a >= t[3] ? 4 : a >= t[2] ? 3 : a >= t[1] ? 2 : a >= t[0] ? 1 : 0;
  return lvl === 0 ? 'h0' : v > 0 ? 'h' + lvl : 'h-' + lvl;
}
// Price change from the rankings API, or derived from daily candles when that API lacks it (CoinLore has no 30d)
export function chgOf(c, tf) {
  const v = c['price_change_percentage_' + tf + '_in_currency'] ?? (tf === '24h' ? c.price_change_percentage_24h : null);
  return v ?? S.ind[c.id]?.chg?.[tf] ?? null;
}
// Flag emoji: real flags on phones and Macs, but Windows has none and shows two bare letters. Detect it once (a color
// emoji draws colored pixels; the letter fallback is black text) and show a small country-code badge there instead.
export const FLAG_EMOJI = (() => {
  try {
    const cv = document.createElement('canvas'); cv.width = cv.height = 24;
    const x = cv.getContext('2d', { willReadFrequently: true });
    x.font = '18px sans-serif'; x.textBaseline = 'top'; x.fillStyle = '#000'; x.fillText('🇺🇸', 0, 0);
    const d = x.getImageData(0, 0, 24, 24).data;
    for (let i = 0; i < d.length; i += 4) if (d[i + 3] > 40 && (Math.abs(d[i] - d[i + 1]) > 30 || Math.abs(d[i + 1] - d[i + 2]) > 30)) return true;
    return false;
  } catch { return true; }
})();
// Coin pictures come from CoinGecko's API; only its own https asset hosts are shown.
const safeLogo = u => /^https:\/\/(assets|coin-images)\.coingecko\.com\//.test(u || '');
const flagCode = f => [...f].map(ch => String.fromCharCode(ch.codePointAt(0) - 0x1F1E6 + 65)).join('');   // 🇪🇺 → EU
export const logo = (c, px) => c.flag
  ? FLAG_EMOJI ? `<span class="flag" style="font-size:${px - 2}px" aria-hidden="true">${c.flag}</span>` : `<span class="flag-code" aria-hidden="true">${flagCode(c.flag)}</span>`
  : c.badge ? `<span class="metal metal-${esc(c.id)}" style="width:${px}px;height:${px}px" aria-hidden="true">${esc(c.badge)}</span>`   // metals: their chemical symbol (Au, Ag …)
  : safeLogo(c.image) ? `<img src="${esc(c.image)}" alt="" loading="lazy" width="${px}" height="${px}">`
  : c.group ? ''                      // ETFs: the ticker is the logo (country funds get their flag above)
  : `<span class="ph" style="width:${px}px;height:${px}px" aria-hidden="true">${esc(c.symbol.slice(0, 1).toUpperCase())}</span>`;

/* ================= state ================= */
export const S = {
  markets: [], coins: [], excluded: [], stable: new Set(), gold: new Set(),
  hist: {}, ind: {},
  colorBy: '24h', filter: 'all', view: 'grid', pegged: false,
  sort: { key: 'rank', dir: 1 }, pinned: null, busy: false,
  updated: null, marketSrc: '', stale: false, nextAuto: 0,
  params: SIG.withDefaults(null), scorecard: null, scoreWin: 'd30', scoreH: 1, chart: 'price',
};
// ☆ Watchlist: ids pinned to the top of the grid, saved in this browser, one list per market
export const WATCH_KEY = 'hm.watch.' + M.key;
S.watch = new Set(Array.isArray(store.get(WATCH_KEY)) ? store.get(WATCH_KEY) : []);
S.query = '';                                // the search box: filters the tiles by symbol or name
export const prefs = store.get('hm.prefs') || {};
export const PEG_PREF = M.pegPref;   // each market remembers its own 'show pegged' choice
Object.assign(S, { quote: prefs.fxQuote === 'usd' && M.quoteSwitch ? 'usd' : 'market', colorBy: prefs.colorBy || '24h', view: prefs.view || 'grid', pegged: !!prefs[PEG_PREF], byMove: !!prefs.byMove, chart: ['pnf', 'months'].includes(prefs.chart) ? prefs.chart : 'price', mktMonths: store.get('hm.mktMonths') === true, legendOpen: !!prefs.legendOpen, density: prefs.tiles === 'detailed' ? 'detailed' : 'heatmap' });   // 'tiles': heatmap tiles are the default since Oct 2026
// Shareable links: …/?f=vol&tf=7d&view=table&heat=h2&d=detailed&q=usd&coin=solana opens that exact view. A link overrides the
// saved settings for this visit only (they're saved again only when the visitor changes something), and the address
// bar follows every change (syncURL), so copying it always shares what's on screen.
const URLQ = new URLSearchParams(location.search);
const fromUrl = (k, ok) => { const v = URLQ.get(k); return v != null && ok(v) ? v : null; };
const LINKED = {
  colorBy: fromUrl('tf', v => ['24h', '7d', '30d'].includes(v)),
  view: fromUrl('view', v => ['grid', 'map', 'table', 'score'].includes(v)),
  quote: M.quoteSwitch ? fromUrl('q', v => ['usd', 'market'].includes(v)) : null,
  filter: fromUrl('f', v => /^[a-z]{1,12}$/.test(v)),      // checked against the filter buttons in interact.mjs
  heat: fromUrl('heat', v => /^h-?[0-4]$/.test(v)),
  density: (v => v && (v === 'detailed' ? 'detailed' : 'heatmap'))(fromUrl('d', v => ['heatmap', 'detailed', 'compact'].includes(v))),
};
for (const [k, v] of Object.entries(LINKED)) if (v != null) S[k] = v;
export const linkedCoin = fromUrl('coin', v => /^[a-z0-9._-]{1,80}$/i.test(v));
if (!M.scorecard && S.view === 'score') S.view = 'grid';   // metals has no Scorecard view
if (!M.sizeBy && S.view === 'map') S.view = 'grid';         // nothing to size the tiles by (forex, metals, energy): no Map view
export function syncURL() {
  if (M.custom) return;                                    // the rates page keeps its own address (?c=)
  const q = new URLSearchParams();
  if (S.filter && S.filter !== 'all') q.set('f', S.filter);
  if (S.heat) q.set('heat', S.heat);
  if (S.colorBy !== '24h') q.set('tf', S.colorBy);
  if (S.view !== 'grid') q.set('view', S.view);
  if (S.view === 'grid' && S.density === 'detailed') q.set('d', 'detailed');
  if (M.quoteSwitch && S.quote === 'usd') q.set('q', 'usd');
  if (S.pinned) q.set('coin', S.pinned);
  const qs = q.toString(), url = location.pathname + (qs ? '?' + qs : '') + location.hash;
  if (url !== location.pathname + location.search + location.hash) history.replaceState(null, '', url);
}
export const savePrefs = () => store.set('hm.prefs', { ...(store.get('hm.prefs') || {}), ...(M.quoteSwitch ? { fxQuote: S.quote } : {}), colorBy: S.colorBy, view: S.view, byMove: !!S.byMove, ...(PEG_PREF ? { [PEG_PREF]: S.pegged } : {}), chart: S.chart, legendOpen: S.legendOpen, tiles: S.density, theme: document.documentElement.dataset.theme || '' });

export function setStatus(text, kind = '') { $('#status').innerHTML = `<span class="dot ${kind}"></span>${esc(text)}`; }

