// TEMPORARY: run the rates build with a fetch that prints each answer's status, size and last lines. Prints only.
import { build } from '../../scripts/build-rates.mjs';
const fetchFn = async (url, opts) => {
  const r = await fetch(url, opts); const buf = Buffer.from(await r.arrayBuffer());
  const t = buf.toString('utf8'); const ct = r.headers.get('content-type') || '';
  const tail = /json|csv|text|plain/.test(ct) ? t.trim().split('\n').slice(-3).join(' | ').slice(-400) : `(${ct})`;
  console.log(`\n# ${r.status} ${buf.length}B ${url.slice(0, 160)}\n  ${tail}`);
  return new Response(buf, { status: r.status, headers: r.headers });
};
const out = await build({ force: true, fetchFn, log: s => console.log('LOG', s.slice(0, 1500)) });
for (const c of out.countries) console.log(c.id, c.date, c.y10);
