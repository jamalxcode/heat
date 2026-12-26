// TEMPORARY: does the OECD answer depend on the client header? Prints only.
const url = 'https://sdmx.oecd.org/public/rest/data/OECD.SDD.STES,DSD_STES@DF_FINMARK,4.0/CHN.M.IRLT.PA._Z._Z._Z._Z.N?startPeriod=2024-10&format=csvfile';
const heads = { builder: { 'user-agent': 'Mozilla/5.0 (heat.sala.company)' }, none: {}, accept: { accept: 'application/vnd.sdmx.data+csv; charset=utf-8' } };
for (let round = 0; round < 3; round++) for (const [k, h] of Object.entries(heads)) {
  const t = Date.now();
  try { const r = await fetch(url, { headers: h, signal: AbortSignal.timeout(60e3) }); const b = await r.text(); console.log(round, k, r.status, b.length, Date.now() - t, 'ms', b.slice(0, 80).replace(/\n/g, ' ')); }
  catch (e) { console.log(round, k, 'error', e.message); }
}
