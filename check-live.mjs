const pages = [
  '/',
  '/calculators',
  '/in-hand-salary',
  '/income-tax',
  '/hra-exemption',
  '/salary-hike',
  '/emi',
  '/home-loan-prepayment',
  '/sip',
  '/fd',
  '/gratuity',
  '/gst',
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
    console.log((ok ? 'OK  ' : 'BAD ') + r.status + '  ' + p.padEnd(24) + ' ' + title.slice(0, 62));
  } catch (e) {
    bad++;
    console.log('ERR      ' + p + '  ' + e.message);
  }
}
console.log('\n' + bad + ' problem(s)');
