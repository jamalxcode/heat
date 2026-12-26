// TEMPORARY: how the EU Weekly Oil Bulletin page links its latest files, and the date cell. Prints only.
import { unzipEntries } from '../../scripts/build-rates.mjs';
const page = await (await fetch('https://energy.ec.europa.eu/data-and-analysis/weekly-oil-bulletin_en')).text();
console.log('page bytes', page.length);
const links = [...page.matchAll(/<a[^>]+href="([^"]+)"[^>]*>([\s\S]{0,300}?)<\/a>/g)].map(([, h, t]) => [h, t.replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim()]).filter(([h, t]) => /download|xlsx|\.xls|document/i.test(h) || /price|history|bulletin/i.test(t));
for (const [h, t] of links.slice(0, 40)) console.log(' ', h, '|', t.slice(0, 160));
for (const [h] of links.filter(([h]) => /document\/download/.test(h)).slice(0, 4)) {
  const u = new URL(h, 'https://energy.ec.europa.eu/').href, r = await fetch(u), buf = await r.arrayBuffer();
  console.log('\n#', u, r.status, r.headers.get('content-disposition'), buf.byteLength);
  try { const f = await unzipEntries(buf, n => n === 'xl/sharedStrings.xml'); const s = (f['xl/sharedStrings.xml'] || '').split('<si>').slice(1).map(x => x.replace(/<[^>]*>/g, '').trim()); console.log('  string 38..40:', JSON.stringify(s.slice(36, 41))); } catch (e) { console.log('  not xlsx', e.message); }
}
