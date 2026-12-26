// TEMPORARY: run the rates build on the live rates.json, as the deploy does, and print each market's date. Prints only.
import { build } from '../../scripts/build-rates.mjs';
const prev = await (await fetch('https://heat.sala.company/rates.json')).json();
console.log('live:', prev.countries.map(c => `${c.id} ${c.date}`).join(' · '));
const out = await build({ prev, force: true, log: s => console.log('LOG', s.slice(0, 300)) });
console.log('now: ', out.countries.map(c => `${c.id} ${c.date}`).join(' · '));
