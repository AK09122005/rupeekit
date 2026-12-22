const pages = [
  '/',
  '/calculators',
  '/countries',
  '/take-home-salary',
  '/income-tax',
  '/salary-raise',
  '/loan',
  '/loan-prepayment',
  '/monthly-investment',
  '/compound-interest',
  '/vat',
  '/savings-goal',
  '/inflation',
  '/about',
  '/contact',
  '/privacy',
  '/terms',
  '/disclaimer',
  '/sitemap.xml',
  '/robots.txt',
  '/assets/site.css',
  '/assets/app.js',
  '/assets/favicon.svg',
  '/assets/flags/in.svg',
  '/assets/flags/us.svg',
  '/assets/flags/gb.svg',
  '/does-not-exist',
];

let bad = 0;
for (const p of pages) {
  try {
    const r = await fetch('https://rupeekit.web.app' + p + (p.includes('?') ? '&' : '?') + 'cb=' + Date.now());
    const t = r.status === 200 ? await r.text() : '';
    const title = (t.match(/<title>([^<]*)<\/title>/) || [])[1] || '';
    const ok = p === '/does-not-exist' ? r.status === 404 : r.status === 200;
    if (!ok) bad++;
    console.log((ok ? 'OK  ' : 'BAD ') + r.status + '  ' + p.padEnd(26) + ' ' + title.slice(0, 62));
  } catch (e) {
    bad++;
    console.log('ERR      ' + p + '  ' + e.message);
  }
}

// content checks
try {
  const home = await (await fetch('https://rupeekit.web.app/?cb=' + Date.now())).text();
  const picks = [...home.matchAll(/data-country-pick="([A-Z]{2})"/g)].map((m) => m[1]);
  const ok = picks.length === 24 && home.includes('MONEYKIT') && home.includes('flag-row');
  if (!ok) bad++;
  console.log((ok ? 'OK  ' : 'BAD ') + 'home: ' + picks.length + ' flag picks, brand MoneyKit');
  const countries = await (await fetch('https://rupeekit.web.app/countries?cb=' + Date.now())).text();
  const cards = (countries.match(/class="country-card"/g) || []).length;
  if (cards !== 24) bad++;
  console.log((cards === 24 ? 'OK  ' : 'BAD ') + 'countries page: ' + cards + ' country cards');
} catch (e) {
  bad++;
  console.log('ERR  content checks  ' + e.message);
}

console.log('\n' + bad + ' problem(s)');
process.exit(bad === 0 ? 0 : 1);
