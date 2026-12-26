// TEMPORARY: what the EU Weekly Oil Bulletin file holds now. Prints only.
import { unzipEntries } from '../../scripts/build-rates.mjs';
import { parseBulletin } from '../../scripts/build-fuel.mjs';
const r = await fetch('https://energy.ec.europa.eu/document/download/264c2d0f-f161-4ea3-a777-78faae59bea0_en');
const buf = await r.arrayBuffer();
console.log('HTTP', r.status, r.headers.get('content-type'), r.headers.get('content-disposition'), buf.byteLength, 'bytes');
console.log('first bytes:', Buffer.from(buf).subarray(0, 8).toString('hex'));
const names = [];
const f = await unzipEntries(buf, n => { names.push(n); return /workbook\.xml$|sharedStrings|worksheets\/sheet\d\.xml$/.test(n); });
console.log('entries:', names.join(' '));
console.log('workbook:', (f['xl/workbook.xml'] || '').match(/<sheet [^>]*>/g)?.join(' '));
const str = (f['xl/sharedStrings.xml'] || '').split('<si>').slice(1, 60).map(s => s.replace(/<[^>]*>/g, '').trim());
console.log('strings:', JSON.stringify(str));
for (const k of Object.keys(f).filter(k => /sheet\d/.test(k))) { console.log('\n==', k, f[k].length); for (const row of f[k].split('<row').slice(1, 12)) console.log(' ', row.slice(0, 600)); }
const b = await parseBulletin(buf);
console.log('\nparsed:', b && { day: b.day, n: Object.keys(b.prices).length, de: b.prices.de });
