// TEMPORARY: the latest EU bulletin's date cell. Prints only.
import { unzipEntries } from '../../scripts/build-rates.mjs';
const buf = await (await fetch('https://energy.ec.europa.eu/document/download/264c2d0f-f161-4ea3-a777-78faae59bea0_en')).arrayBuffer();
const f = await unzipEntries(buf, n => n === 'xl/sharedStrings.xml' || n === 'xl/worksheets/sheet1.xml');
const str = (f['xl/sharedStrings.xml'] || '').split('<si>').slice(1).map(s => s.replace(/<[^>]*>/g, '').trim());
console.log('strings 36..', JSON.stringify(str.slice(36)));
const de = f['xl/worksheets/sheet1.xml'].split('<row').find(r => /<v>21<\/v>/.test(r)); console.log('a row:', de?.slice(0, 300));
