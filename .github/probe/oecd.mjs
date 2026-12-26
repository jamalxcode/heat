// TEMPORARY: does the OECD refuse the builder's client header? Alternates the two. Prints only.
const url = 'https://sdmx.oecd.org/public/rest/data/OECD.SDD.STES,DSD_STES@DF_FINMARK,4.0/CHN.M.IRLT.PA._Z._Z._Z._Z.N?startPeriod=2024-10&format=csvfile';
const heads = { none: {}, builder: { 'user-agent': 'Mozilla/5.0 (heat.sala.company)' }, plain: { 'user-agent': 'heat-sala-company' } };
for (let round = 0; round < 3; round++) for (const [k, h] of Object.entries(heads)) {
  try { const r = await fetch(url, { headers: h, signal: AbortSignal.timeout(60e3) }); await r.text(); console.log('probe', round, k, r.status); }
  catch (e) { console.log('probe', round, k, 'error', e.message); }
}
