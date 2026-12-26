// TEMPORARY: the EU Weekly Oil Bulletin page's spreadsheet links and dates. Prints only.
const page = await (await fetch('https://energy.ec.europa.eu/data-and-analysis/weekly-oil-bulletin_en')).text();
const links = [...page.matchAll(/<a[^>]+href="([^"]+)"[^>]*>([\s\S]{0,400}?)<\/a>/g)].map(([, h, t]) => [h, t.replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim()]);
for (const [h, t] of links.filter(([h, t]) => !/notes|\.pdf|METHOD|Method/i.test(h) && (/download|xlsx|xls/i.test(h) || /price|histor|taxes/i.test(t)))) console.log(' ', h, '|', t.slice(0, 200));
for (const m of page.matchAll(/(last update|updated|Prices in force|published)[^<]{0,120}/gi)) console.log('text:', m[0].replace(/\s+/g, ' '));
for (const m of page.matchAll(/20\d\d-\d\d-\d\d|\d{1,2} (January|February|March|April|May|June|July|August|September|October|November|December) 20\d\d/g)) console.log('date:', m[0]);
for (const [h] of links.filter(([h]) => /264c2d0f|xlsx/i.test(h)).slice(0, 6)) {
  const u = new URL(h, 'https://energy.ec.europa.eu/').href, r = await fetch(u);
  console.log('#', u, r.status, r.headers.get('content-disposition'), r.headers.get('last-modified'));
}
