// TEMPORARY: the EU Weekly Oil Bulletin history file: sheets, first and last rows. Prints only.
import { unzipEntries } from '../../scripts/build-rates.mjs';
const page = await (await fetch('https://energy.ec.europa.eu/data-and-analysis/weekly-oil-bulletin_en')).text();
const i = page.indexOf('24 December 2026'); console.log('around the date:', page.slice(Math.max(0, i - 300), i + 60).replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' '));
const r = await fetch('https://energy.ec.europa.eu/document/download/906e60ca-8b6a-44e7-8589-652854d2fd3f_en?filename=Weekly_Oil_Bulletin_Prices_History_maticni_4web.xlsx');
const buf = await r.arrayBuffer(); console.log('history', r.status, buf.byteLength);
const f = await unzipEntries(buf, n => /workbook\.xml$|sharedStrings|worksheets\/sheet\d+\.xml$/.test(n));
console.log('sheets:', (f['xl/workbook.xml'] || '').match(/<sheet [^>]*>/g)?.join(' '));
const str = (f['xl/sharedStrings.xml'] || '').split('<si>').slice(1).map(s => s.replace(/<[^>]*>/g, '').trim());
console.log('strings', str.length, JSON.stringify(str.slice(0, 40)));
for (const k of Object.keys(f).filter(k => /sheet\d/.test(k)).sort()) {
  const rows = f[k].split('<row').slice(1);
  console.log('\n==', k, f[k].length, 'rows', rows.length);
  for (const row of [...rows.slice(0, 4), ...rows.slice(-2)]) console.log(' ', row.slice(0, 500));
}
