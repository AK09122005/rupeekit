// RupeeKit static build. Generates dist/ — same HTML chrome, typography and
// spacing as the WorldAtlas /news and Briefline sites.
//
//   node build.mjs

import { mkdir, writeFile, readFile, rm, cp } from 'node:fs/promises';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { site } from './content/site.mjs';
import { calculators, categories, bySlug } from './content/calculators.mjs';
import { RULES } from './content/tax-rules.mjs';

const ROOT = dirname(fileURLToPath(import.meta.url));
const DIST = join(ROOT, 'dist');
const ORIGIN = site.url;
const YEAR = new Date().getFullYear();

/* ------------------------------------------------------------------ */
/* helpers                                                            */
/* ------------------------------------------------------------------ */
const esc = (s) =>
  String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const jsonForScript = (obj) => JSON.stringify(obj).replace(/</g, '\\u003c');
const clip = (s, n) => (s.length <= n ? s : s.slice(0, n - 1).replace(/\s+\S*$/, '') + '\u2026');

const icon = {
  arrow: (size = 15) =>
    `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M7 17 17 7M9 7h8v8"/></svg>`,
  rupee: (size = 28, sw = 1.5) =>
    `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="${sw}" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3.5" y="3.5" width="17" height="17" rx="3.5"/><path d="M8.5 8h7M8.5 11h7M13 8c0 3.2-2.4 3.2-4.5 3.2M8.5 11l4.6 5"/></svg>`,
  menu: `<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" aria-hidden="true"><path d="M4 7h16M4 12h16M4 17h16"/></svg>`,
  close: `<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg>`,
};

/* ------------------------------------------------------------------ */
/* chrome                                                             */
/* ------------------------------------------------------------------ */
const DESKTOP_NAV = [
  { href: '/calculators', label: 'All calculators' },
  { href: '/about', label: 'About' },
  { href: '/contact', label: 'Contact' },
];

function brandMarkup() {
  return `<a class="brand" href="/">${icon.rupee(29, 1.4)}<span>RUPEE<span class="brand-light">KIT</span><small>INDIA&rsquo;S MONEY CALCULATORS</small></span></a>`;
}

function headerMarkup(active) {
  const desktop = DESKTOP_NAV.map((l) => {
    const on = active === l.href;
    return `<a${on ? ' aria-current="page"' : ''} class="${on ? 'active' : ''}" href="${l.href}">${esc(l.label)}</a>`;
  }).join('');
  const mobileLinks = [
    { href: '/', label: 'Home' },
    ...categories.map((c) => ({ href: '/calculators#' + c.id, label: c.name })),
    { href: '/calculators', label: 'All calculators' },
    { href: '/about', label: 'About RupeeKit' },
    { href: '/contact', label: 'Contact' },
  ];
  const mobile = mobileLinks
    .map((l) => `<a href="${l.href}">${esc(l.label)}${icon.arrow(20)}</a>`)
    .join('');
  return `<header class="site-header"><div class="header-inner">
  ${brandMarkup()}
  <nav class="desktop-nav" aria-label="Main navigation">${desktop}</nav>
  <a class="header-about" href="/contact">${esc(site.email)} ${icon.arrow(15)}</a>
  <button class="mobile-toggle" type="button" data-menu-toggle aria-expanded="false" aria-controls="mobile-nav" aria-label="Open menu">${icon.menu}${icon.close}</button>
</div>
<nav class="mobile-nav" id="mobile-nav" aria-label="Mobile navigation" hidden>${mobile}</nav>
</header>`;
}

function footerMarkup() {
  const links = [
    { href: '/calculators', label: 'All calculators' },
    { href: '/about', label: 'About RupeeKit' },
    { href: '/contact', label: 'Contact us' },
    { href: '/privacy', label: 'Privacy policy' },
    { href: '/terms', label: 'Terms of use' },
    { href: '/disclaimer', label: 'Disclaimer' },
  ]
    .map((l) => `<a href="${l.href}">${esc(l.label)} ${icon.arrow(14)}</a>`)
    .join('');
  return `<footer class="site-footer"><div class="footer-top">
  <a class="footer-brand" href="/">${icon.rupee(27, 1.3)} RUPEEKIT</a>
  <p>Know what your<br/>money does.</p>
  <nav aria-label="Footer navigation">${links}</nav>
  <div class="footer-source">Tax rules: ${esc(site.rulesLabel)}.<br/><span>Verified against the ${esc(site.rulesChecked)} ${icon.arrow(14)}</span></div>
</div>
<div class="footer-bottom"><span>&copy; ${YEAR} RupeeKit</span><span>Free calculators for Indian salaries, tax, loans and savings. Estimates only &mdash; not financial advice.</span><a href="#top">Back to top &uarr;</a></div>
</footer>`;
}

function layout(opts) {
  const { title, description, route, body, active = '', jsonLd = [], noindex = false } = opts;
  const desc = clip(description, 158);
  const canonical = ORIGIN + route;
  const robots = noindex
    ? '<meta name="robots" content="noindex, follow">'
    : '<meta name="robots" content="index, follow, max-image-preview:large, max-snippet:-1">';
  const ld = jsonLd.filter(Boolean).map((o) => `<script type="application/ld+json">${jsonForScript(o)}</script>`).join('\n    ');
  const ads = site.adsense
    ? `\n    <meta name="google-adsense-account" content="${site.adsense}">\n    <script async src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${site.adsense}" crossorigin="anonymous"></script>`
    : '';

  return `<!DOCTYPE html>
<html lang="en-IN">
<head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>${esc(title)}</title>
    <meta name="description" content="${esc(desc)}">
    ${robots}
    ${noindex ? '' : `<link rel="canonical" href="${esc(canonical)}">`}
    <meta name="theme-color" content="#fcfcfc">
    <meta name="author" content="RupeeKit">
    <meta name="geo.region" content="IN">${ads}
    <link rel="icon" type="image/svg+xml" href="/assets/favicon.svg">
    <link rel="preconnect" href="https://fonts.googleapis.com">
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
    <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Instrument+Serif:ital@0;1&amp;family=Manrope:wght@400;500;600;700;800&amp;family=IBM+Plex+Mono:wght@400;500&amp;display=swap">
    <link rel="stylesheet" href="/assets/site.css">
    ${noindex ? '' : `<meta property="og:site_name" content="${esc(site.name)}">
    <meta property="og:locale" content="en_IN">
    <meta property="og:type" content="website">
    <meta property="og:title" content="${esc(title)}">
    <meta property="og:description" content="${esc(desc)}">
    <meta property="og:url" content="${esc(canonical)}">
    <meta property="og:image" content="${ORIGIN}/assets/og.png">
    <meta property="og:image:width" content="1200">
    <meta property="og:image:height" content="630">
    <meta name="twitter:card" content="summary_large_image">
    <meta name="twitter:title" content="${esc(title)}">
    <meta name="twitter:description" content="${esc(desc)}">
    <meta name="twitter:image" content="${ORIGIN}/assets/og.png">
    ${ld}`}
</head>
<body>
  <div id="top">
    <a class="skip-link" href="#main-content">Skip to content</a>
    ${headerMarkup(active)}
    <main id="main-content">
${body}
    </main>
    ${footerMarkup()}
  </div>
  <script src="/assets/app.js" defer></script>
</body>
</html>
`;
}

/* ------------------------------------------------------------------ */
/* fragments                                                          */
/* ------------------------------------------------------------------ */
function pageIntro({ label, title, description, back }) {
  return `<section class="page-intro section-rail">
  ${back ? `<a class="back-link" href="${back.href}">&larr; ${esc(back.label)}</a>` : ''}
  <span class="mono eyebrow">${esc(label)}</span>
  <h1>${esc(title)}</h1>
  ${description ? `<p>${esc(description)}</p>` : ''}
</section>`;
}

function fieldMarkup(f) {
  const id = 'f-' + f.id;
  const common = `id="${id}" data-field="${f.id}"`;
  let control;
  if (f.type === 'select') {
    const opts = f.options
      .map(([value, label]) => `<option value="${esc(value)}"${String(f.default) === String(value) ? ' selected' : ''}>${esc(label)}</option>`)
      .join('');
    control = `<div class="calc-input"><select ${common}>${opts}</select></div>`;
  } else {
    control = `<div class="calc-input">${f.prefix ? `<span class="prefix">${f.prefix}</span>` : ''}<input ${common} type="number" inputmode="decimal" value="${f.default}"${f.step ? ` step="${f.step}"` : ''}${f.min !== undefined ? ` min="${f.min}"` : ' min="0"'}${f.max !== undefined ? ` max="${f.max}"` : ''}>${f.suffix ? `<span class="suffix">${f.suffix}</span>` : ''}</div>`;
  }
  return `<div class="calc-field"><label for="${id}">${esc(f.label)}</label>${control}${f.help ? `<small>${esc(f.help)}</small>` : ''}</div>`;
}

function relatedMarkup(calc) {
  const same = calculators.filter((c) => c.slug !== calc.slug && c.category === calc.category);
  const other = calculators.filter((c) => c.slug !== calc.slug && c.category !== calc.category);
  const picks = [...same, ...other].slice(0, 3);
  const items = picks
    .map((c) => `<a href="/${c.slug}"><span>${esc(categories.find((k) => k.id === c.category).name)}</span>${esc(c.navName)} ${icon.arrow(13)}</a>`)
    .join('');
  return `<section class="calc-body"><span class="mono eyebrow">Keep going</span><h2>Related calculators</h2><div class="calc-related">${items}</div></section>`;
}

function slabTableMarkup() {
  const rows = RULES.newRegime.slabs
    .map(([cap, rate], i) => {
      const prev = i === 0 ? 0 : RULES.newRegime.slabs[i - 1][0];
      const band = cap === Infinity ? `Above \u20B9${(prev / 100000).toFixed(0)} lakh` : `\u20B9${(prev / 100000).toFixed(0)} \u2013 \u20B9${(cap / 100000).toFixed(0)} lakh`;
      return `<tr><td>${band}</td><td class="numeric">${(rate * 100).toFixed(0)}%</td></tr>`;
    })
    .join('');
  return `<div class="calc-table-wrap"><table class="calc-table"><thead><tr><th>New regime slab (${esc(site.rulesLabel)})</th><th class="numeric">Rate</th></tr></thead><tbody>${rows}</tbody></table></div>`;
}

/* ------------------------------------------------------------------ */
/* pages                                                              */
/* ------------------------------------------------------------------ */
function calculatorPage(calc) {
  const cat = categories.find((c) => c.id === calc.category);
  const fields = calc.fields.map(fieldMarkup).join('\n        ');
  const points = calc.points.map((p) => `<li>${p}</li>`).join('');
  const faq = calc.faq
    .map((f) => `<details><summary>${esc(f.q)}</summary><p>${esc(f.a)}</p></details>`)
    .join('');

  const body = `
${pageIntro({ label: cat.name.toUpperCase() + ' / FREE CALCULATOR', title: calc.h1, description: calc.lede, back: { href: '/calculators', label: 'All calculators' } })}
<section class="section-rail calc-page" style="padding-top:0">
  <form class="calc-shell" data-calc="${calc.slug}" autocomplete="off" onsubmit="return false">
    <div class="calc-form">
        ${fields}
    </div>
    <aside class="calc-result" id="calc-output">
      <span class="mono">Calculating</span>
      <p class="calc-headline">&mdash;</p>
      <p class="calc-headline-note">Enable JavaScript to see live results.</p>
    </aside>
  </form>

  <div class="calc-body">
    <section>
      <span class="mono eyebrow">HOW IT WORKS</span>
      <h2>What this calculator actually does</h2>
      ${calc.how.trim()}
    </section>
    <section>
      <span class="mono eyebrow">THE DETAILS</span>
      <h2>What moves the number</h2>
      <ul>${points}</ul>
    </section>
    ${calc.slug === 'income-tax' ? `<section><span class="mono eyebrow">SLABS</span><h2>Rates applied</h2>${slabTableMarkup()}<p>Source: Income Tax Department, tax slabs for AY 2026-27. Surcharge applies above &#8377;50 lakh and 4% health and education cess applies on the total tax.</p></section>` : ''}
    <section>
      <span class="mono eyebrow">QUESTIONS</span>
      <h2>Frequently asked</h2>
      <div class="calc-faq">${faq}</div>
    </section>
    <div class="calc-source">
      <strong>Rules used:</strong> ${esc(site.rulesLabel)}, checked against the ${esc(site.rulesChecked)}. Figures are estimates for planning &mdash; your employer's structure, state professional tax and individual circumstances will change the exact numbers. Read the <a href="/disclaimer">disclaimer</a>.
    </div>
  </div>

  ${relatedMarkup(calc)}
</section>`;

  const jsonLd = [
    {
      '@context': 'https://schema.org',
      '@type': 'WebApplication',
      name: calc.name,
      url: `${ORIGIN}/${calc.slug}`,
      applicationCategory: 'FinanceApplication',
      operatingSystem: 'Any',
      browserRequirements: 'Requires JavaScript',
      description: calc.meta,
      offers: { '@type': 'Offer', price: '0', priceCurrency: 'INR' },
      publisher: { '@type': 'Organization', name: site.name, url: ORIGIN },
    },
    {
      '@context': 'https://schema.org',
      '@type': 'FAQPage',
      mainEntity: calc.faq.map((f) => ({
        '@type': 'Question',
        name: f.q,
        acceptedAnswer: { '@type': 'Answer', text: f.a },
      })),
    },
    {
      '@context': 'https://schema.org',
      '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'Home', item: ORIGIN + '/' },
        { '@type': 'ListItem', position: 2, name: 'Calculators', item: ORIGIN + '/calculators' },
        { '@type': 'ListItem', position: 3, name: calc.name, item: `${ORIGIN}/${calc.slug}` },
      ],
    },
  ];

  return {
    route: '/' + calc.slug,
    html: layout({ title: calc.title, description: calc.meta, route: '/' + calc.slug, body, jsonLd }),
  };
}

function cardMarkup(c) {
  const cat = categories.find((k) => k.id === c.category);
  return `<article class="calc-card">
  <div class="calc-card-top"><span class="cat">${esc(cat.name)}</span></div>
  <h3><a href="/${c.slug}">${esc(c.navName)}</a></h3>
  <p>${esc(c.meta)}</p>
  <a class="calc-card-link" href="/${c.slug}">Open calculator ${icon.arrow(13)}</a>
</article>`;
}

function homePage() {
  const sections = categories
    .map((cat) => {
      const items = calculators.filter((c) => c.category === cat.id);
      if (!items.length) return '';
      return `<section class="calc-body" style="max-width:none;margin-top:46px;border-top:0;padding-top:0">
  <div class="section-heading"><div><span class="mono eyebrow" style="color:var(--signal);margin-bottom:10px">${esc(cat.name.toUpperCase())}</span><h2>${esc(cat.name)}</h2></div><span class="mono" style="color:var(--quiet);padding-bottom:10px">${items.length} calculator${items.length > 1 ? 's' : ''}</span></div>
  <div class="calc-cards">${items.map(cardMarkup).join('\n')}</div>
</section>`;
    })
    .join('\n');

  const body = `
<section class="section-rail home-hero">
  <span class="mono eyebrow">FREE &middot; NO SIGN-UP &middot; ${esc(site.rulesLabel.toUpperCase())}</span>
  <h1>Know exactly what<br/>your money does.</h1>
  <p class="lede">Ten calculators for the questions Indian salaries actually raise &mdash; what your CTC really pays, which tax regime is cheaper, what an EMI costs over its life, and what a SIP becomes in fifteen years.</p>
  <div class="home-hero-actions">
    <a class="button primary" href="/in-hand-salary">In-hand salary from CTC ${icon.arrow(15)}</a>
    <a class="button outline" href="/income-tax">Compare tax regimes ${icon.arrow(15)}</a>
  </div>
  <div class="home-strip">
    <div><span class="mono">CALCULATORS</span><strong>10</strong><small>Salary, tax, loans, savings</small></div>
    <div><span class="mono">TAX RULES</span><strong>${esc(site.rulesLabel.split(' ')[0])}</strong><small>Current slabs, rebate, cess</small></div>
    <div><span class="mono">DATA SENT</span><strong>None</strong><small>Everything runs in your browser</small></div>
    <div><span class="mono">COST</span><strong>Free</strong><small>No account, no email</small></div>
  </div>
</section>

<section class="section-rail" style="padding-top:34px">
  ${sections}
</section>

<section class="section-rail home-note">
  <div class="home-note-inner">
    <div><span class="mono eyebrow">HOW IT WORKS</span><h2>Real rules,<br/>not guesses.</h2></div>
    <div>
      <p>Every formula here follows the rule that actually applies: slab rates from the Income Tax Department for ${esc(site.rulesLabel)}, the 15/26 gratuity formula from the Payment of Gratuity Act, the three-rule HRA test in section 10(13A), and quarterly compounding for fixed deposits.</p>
      <p>Nothing is stored. The calculators run entirely in your browser &mdash; no account, no email, no data leaving the page. Read the <a href="/about">method</a> or the <a href="/disclaimer">disclaimer</a>.</p>
      <p>Estimates only. Your employer's salary structure, state professional tax and individual circumstances will move the exact figures &mdash; use these to plan, not to file.</p>
    </div>
  </div>
</section>`;

  const jsonLd = [
    {
      '@context': 'https://schema.org',
      '@type': 'WebSite',
      name: site.name,
      url: ORIGIN,
      description: site.description,
      inLanguage: 'en-IN',
    },
    {
      '@context': 'https://schema.org',
      '@type': 'Organization',
      name: site.name,
      url: ORIGIN,
      email: site.email,
    },
  ];

  return {
    route: '/',
    html: layout({
      title: `${site.name} \u2014 India\u2019s Money Calculators: Salary, Tax, EMI & SIP`,
      description: site.description,
      route: '/',
      body,
      active: '/',
      jsonLd,
    }),
  };
}

function calculatorsIndexPage() {
  const sections = categories
    .map((cat) => {
      const items = calculators.filter((c) => c.category === cat.id);
      if (!items.length) return '';
      return `<section id="${cat.id}" style="padding:0 0 40px">
  <div class="section-heading"><div><span class="mono eyebrow" style="color:var(--signal);margin-bottom:10px">${esc(cat.name.toUpperCase())}</span><h2>${esc(cat.name)}</h2></div><span class="mono" style="color:var(--quiet);padding-bottom:10px">${items.length}</span></div>
  <div class="calc-cards">${items.map(cardMarkup).join('\n')}</div>
</section>`;
    })
    .join('\n');

  const body = `
${pageIntro({ label: 'ALL CALCULATORS', title: 'Every calculator', description: 'Ten tools covering take-home pay, income tax, rent allowance, loans, savings and GST. All free, all in your browser.' })}
<section class="section-rail" style="padding-top:0">${sections}</section>`;

  return {
    route: '/calculators',
    html: layout({
      title: 'All Calculators \u2014 Salary, Tax, EMI, SIP, FD, Gratuity, GST | RupeeKit',
      description: 'Browse every RupeeKit calculator: in-hand salary, income tax, HRA, salary hike, EMI, loan prepayment, SIP, FD, gratuity and GST.',
      route: '/calculators',
      body,
      active: '/calculators',
      jsonLd: [
        {
          '@context': 'https://schema.org',
          '@type': 'CollectionPage',
          name: 'All calculators',
          url: ORIGIN + '/calculators',
          hasPart: calculators.map((c) => ({ '@type': 'WebPage', name: c.name, url: `${ORIGIN}/${c.slug}` })),
        },
      ],
    }),
  };
}

const STATIC_PAGES = {
  about: {
    label: 'ABOUT',
    title: 'About RupeeKit \u2014 How These Calculators Work',
    h1: 'About RupeeKit',
    description: 'What RupeeKit is, which rules it uses, and the limits of what a calculator can tell you.',
    sections: [
      {
        eyebrow: 'WHAT THIS IS',
        h2: 'A small set of calculators, built properly',
        paras: [
          'RupeeKit answers the money questions that come up in Indian salaried life: what a CTC really pays each month, whether the new tax regime is cheaper than the old one, how much HRA is exempt, what a loan costs over its full life, and what regular saving becomes over time.',
          'Every calculator runs in your browser. There is no account, no email capture and no server that sees your numbers. Nothing you type is stored or transmitted.',
        ],
      },
      {
        eyebrow: 'THE RULES WE USE',
        h2: 'Where the numbers come from',
        paras: [
          `Income tax follows the slab rates published by the Income Tax Department for ${site.rulesLabel}, including the section 87A rebate, surcharge with marginal relief, and the 4% health and education cess. That page was last checked in ${site.rulesChecked.split(',')[1].trim()}.`,
          'Gratuity uses the 15/26 formula from the Payment of Gratuity Act, 1972, with the six-month rounding rule and the \u20B920 lakh exemption. HRA uses the three-rule test in section 10(13A). EPF uses 12% of basic capped at the \u20B915,000 statutory wage ceiling. Fixed deposits compound quarterly. EMIs use the standard reducing-balance formula.',
          'When a Budget changes a rate, the rate changes in one file and every page follows. The rules version is printed on each calculator so you can see what it was computed against.',
        ],
      },
      {
        eyebrow: 'THE LIMITS',
        h2: 'What these numbers are not',
        paras: [
          'They are estimates for planning, not tax filings and not financial advice. Your employer\u2019s salary structure, your state\u2019s professional tax, your city, your age and your deductions all change the real figure. A calculator cannot see any of that unless you enter it.',
          'For anything that affects a return, a loan application or an investment decision, confirm with a chartered accountant or the official portal.',
        ],
      },
    ],
  },
  contact: {
    label: 'CONTACT',
    title: 'Contact RupeeKit',
    h1: 'Contact',
    description: 'Corrections, questions and calculator requests.',
    contact: true,
    sections: [
      {
        eyebrow: 'GET IN TOUCH',
        h2: 'Tell us what is wrong, or what is missing',
        paras: [
          'If a rate is out of date, a formula is wrong, or a calculator you need does not exist yet, write to us. Corrections are treated as the highest priority &mdash; a wrong tax number is worse than no calculator.',
        ],
      },
      {
        eyebrow: 'RESPONSE',
        h2: 'What to expect',
        paras: [
          'Replies usually go out within two to three working days. Calculator requests are considered on how many people would use them; corrections are fixed as soon as they are verified against the official source.',
        ],
      },
    ],
  },
  privacy: {
    label: 'PRIVACY',
    title: 'Privacy Policy \u2014 RupeeKit',
    h1: 'Privacy policy',
    description: 'What RupeeKit collects (almost nothing) and what it does with it.',
    sections: [
      {
        eyebrow: 'THE SHORT VERSION',
        h2: 'Your numbers never leave your browser',
        paras: [
          'Every calculator on RupeeKit is plain JavaScript running on your device. The salary, rent, loan and investment figures you type are used to render the result on the same page and are never sent to a server, logged, or stored anywhere.',
          'There is no account system, no login, no email capture and no newsletter.',
        ],
      },
      {
        eyebrow: 'HOSTING',
        h2: 'What the host can see',
        paras: [
          'The site is served as static files by Firebase Hosting, which records standard web server information such as the requested page, the time, and the browser\u2019s user agent. This is ordinary hosting telemetry used for reliability and abuse prevention, not for building a profile of you.',
        ],
      },
      {
        eyebrow: 'ADVERTISING',
        h2: 'If ads are added',
        paras: [
          'RupeeKit may display advertising to keep the calculators free. If advertising is enabled, third-party vendors including Google may use cookies to serve ads based on prior visits to this and other websites.',
          'Google\u2019s use of advertising cookies enables it and its partners to serve ads to you based on your visit to this site and other sites on the internet. You can opt out of personalised advertising at Google Ads Settings, and opt out of third-party vendor cookies at aboutads.info.',
          'This policy will state clearly when advertising is active, and the ad code will not be added before then.',
        ],
      },
      {
        eyebrow: 'LINKS',
        h2: 'Other sites',
        paras: ['Where this site links to an external source, that site\u2019s own privacy policy applies once you leave RupeeKit.'],
      },
    ],
  },
  terms: {
    label: 'TERMS',
    title: 'Terms of Use \u2014 RupeeKit',
    h1: 'Terms of use',
    description: 'The terms that apply when you use RupeeKit calculators.',
    sections: [
      {
        eyebrow: 'USE OF THE SITE',
        h2: 'Free to use, provided as is',
        paras: [
          'RupeeKit is provided free of charge for personal and professional reference. You may use the results in your own planning, documents and conversations. You may not republish the site wholesale, resell access, or present the calculators as your own product.',
        ],
      },
      {
        eyebrow: 'ACCURACY',
        h2: 'Estimates, not guarantees',
        paras: [
          'The calculators implement published rules as accurately as we can, but tax law, bank policy and employer structures vary and change. Results are estimates. Verify anything material against the official source or a qualified professional before acting on it.',
        ],
      },
      {
        eyebrow: 'LIABILITY',
        h2: 'No liability for decisions',
        paras: [
          'RupeeKit is not liable for any loss arising from reliance on a calculated figure. By using the site you accept that you are responsible for confirming the numbers that matter to you.',
        ],
      },
      {
        eyebrow: 'CHANGES',
        h2: 'Updates',
        paras: [
          'Rates and formulas are updated when the underlying rules change. The version of the rules used is printed on each calculator page so you always know what a result was computed against.',
        ],
      },
    ],
  },
  disclaimer: {
    label: 'DISCLAIMER',
    title: 'Disclaimer \u2014 RupeeKit',
    h1: 'Disclaimer',
    description: 'RupeeKit gives estimates for planning. It is not tax, legal or investment advice.',
    sections: [
      {
        eyebrow: 'NOT ADVICE',
        h2: 'Information, not advice',
        paras: [
          'Nothing on RupeeKit is tax advice, legal advice or investment advice. The calculators apply published formulas to the numbers you enter. They do not know your full financial position and cannot replace a chartered accountant, a lawyer or a registered investment adviser.',
        ],
      },
      {
        eyebrow: 'ESTIMATES',
        h2: 'Why a result can differ from your payslip',
        paras: [
          'Employers structure salary differently. Basic may be a different share of CTC, HRA may be computed on a different base, some employers contribute PF on full basic rather than the statutory ceiling, professional tax depends on your state, and variable pay is taxed when paid. Each of these moves the final figure.',
          'Bank rates, processing fees and prepayment terms also vary by lender and by sanction date.',
        ],
      },
      {
        eyebrow: 'SOURCES',
        h2: 'Where the rules come from',
        paras: [
          `Income tax slabs, the section 87A rebate, surcharge and cess follow the Income Tax Department\u2019s published rates for ${site.rulesLabel}. Gratuity follows the Payment of Gratuity Act, 1972. HRA follows section 10(13A). EPF follows the Employees\u2019 Provident Funds Act wage ceiling. Always confirm against the current official text before filing or signing.`,
        ],
      },
    ],
  },
};

function staticPage(slug, spec) {
  const sections = spec.sections
    .map(
      (s) => `<article>
  <span class="mono eyebrow">${esc(s.eyebrow)}</span>
  <h2>${esc(s.h2)}</h2>
  ${s.paras.map((p) => `<p>${p}</p>`).join('\n  ')}
</article>`
    )
    .join('\n');

  const contactCard = spec.contact
    ? `<div class="contact-card">
  <div><span class="mono eyebrow">EMAIL</span><a class="contact-email" href="mailto:${esc(site.email)}">${esc(site.email)}</a><p>Corrections, questions and calculator requests. Usually answered within two to three working days.</p></div>
  <a class="button primary" href="mailto:${esc(site.email)}?subject=RupeeKit%20feedback">Write to us ${icon.arrow(15)}</a>
</div>`
    : '';

  const body = `
${pageIntro({ label: spec.label, title: spec.h1, description: spec.description })}
<section class="section-rail methodology" style="padding-top:0">
${contactCard}
${sections}
</section>`;

  return {
    route: '/' + slug,
    html: layout({
      title: spec.title,
      description: spec.description,
      route: '/' + slug,
      body,
      active: '/' + slug,
      jsonLd: [
        {
          '@context': 'https://schema.org',
          '@type': 'WebPage',
          name: spec.title,
          url: `${ORIGIN}/${slug}`,
          publisher: { '@type': 'Organization', name: site.name },
        },
      ],
    }),
  };
}

function notFoundPage() {
  const body = `<div class="not-found-page"><div class="not-found-inner">
  <span class="mono eyebrow">404 / NOT FOUND</span>
  <h1>That page does not exist.</h1>
  <p>The calculator you asked for is not here. Everything RupeeKit makes is listed on the calculators page &mdash; salary, tax, loans, savings and GST.</p>
  <p class="not-found-actions"><a class="button primary" href="/calculators">Browse all calculators ${icon.arrow(15)}</a></p>
  <p class="not-found-links">Or start with <a href="/in-hand-salary">in-hand salary</a>, <a href="/income-tax">income tax</a> or <a href="/emi">EMI</a>.</p>
</div></div>`;
  return {
    route: '/404',
    html: `<!DOCTYPE html>
<html lang="en-IN">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Page not found \u2014 RupeeKit</title>
<meta name="robots" content="noindex, follow">
<meta name="theme-color" content="#fcfcfc">
<link rel="icon" type="image/svg+xml" href="/assets/favicon.svg">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Instrument+Serif:ital@0;1&amp;family=Manrope:wght@400;500;600;700;800&amp;family=IBM+Plex+Mono:wght@400;500&amp;display=swap">
<link rel="stylesheet" href="/assets/site.css">
</head>
<body>${body}</body>
</html>
`,
  };
}

/* ------------------------------------------------------------------ */
/* build                                                              */
/* ------------------------------------------------------------------ */
const FAVICON = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"><rect width="24" height="24" rx="5" fill="#fcfcfc"/><g fill="none" stroke="#d83928" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><rect x="3.5" y="3.5" width="17" height="17" rx="3.5"/><path d="M8.5 8h7M8.5 11h7M13 8c0 3.2-2.4 3.2-4.5 3.2M8.5 11l4.6 5"/></g></svg>`;

async function main() {
  await rm(DIST, { recursive: true, force: true });
  await mkdir(join(DIST, 'assets'), { recursive: true });

  // assets
  await cp(join(ROOT, 'assets', 'site.css'), join(DIST, 'assets', 'site.css'));
  const template = await readFile(join(ROOT, 'src', 'app.template.js'), 'utf8');
  // JSON.stringify turns Infinity into null, which would silently break the
  // top slab. Replace it with a large finite cap before serialising.
  const sanitize = (v) => {
    if (v === Infinity) return 1e15;
    if (Array.isArray(v)) return v.map(sanitize);
    if (v && typeof v === 'object') return Object.fromEntries(Object.entries(v).map(([k, x]) => [k, sanitize(x)]));
    return v;
  };
  const rulesJson = JSON.stringify(
    sanitize({
      newRegime: RULES.newRegime,
      oldRegime: RULES.oldRegime,
      cess: RULES.cess,
      epfRate: RULES.epfRate,
      epfWageCeiling: RULES.epfWageCeiling,
      gratuityRateOfBasic: RULES.gratuityRateOfBasic,
      professionalTaxDefault: RULES.professionalTaxDefault,
    })
  );
  await writeFile(join(DIST, 'assets', 'app.js'), template.replace('__RULES__', rulesJson), 'utf8');
  await writeFile(join(DIST, 'assets', 'favicon.svg'), FAVICON, 'utf8');

  const pages = [homePage(), calculatorsIndexPage()];
  for (const c of calculators) pages.push(calculatorPage(c));
  for (const [slug, spec] of Object.entries(STATIC_PAGES)) pages.push(staticPage(slug, spec));

  const today = new Date().toISOString().slice(0, 10);
  for (const p of pages) {
    const file = p.route === '/' ? join(DIST, 'index.html') : join(DIST, p.route.slice(1) + '.html');
    await mkdir(dirname(file), { recursive: true });
    await writeFile(file, p.html, 'utf8');
  }

  const nf = notFoundPage();
  await writeFile(join(DIST, '404.html'), nf.html, 'utf8');

  // sitemap
  const urls = pages
    .map((p) => `  <url><loc>${ORIGIN}${p.route === '/' ? '/' : p.route}</loc><lastmod>${today}</lastmod><changefreq>monthly</changefreq><priority>${p.route === '/' ? '1.0' : '0.8'}</priority></url>`)
    .join('\n');
  await writeFile(
    join(DIST, 'sitemap.xml'),
    `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`,
    'utf8'
  );

  await writeFile(
    join(DIST, 'robots.txt'),
    `User-agent: *\nAllow: /\n\nSitemap: ${ORIGIN}/sitemap.xml\n`,
    'utf8'
  );

  // ads.txt only when AdSense is switched on
  if (site.adsensePub) {
    await writeFile(join(DIST, 'ads.txt'), `google.com, ${site.adsensePub}, DIRECT, f08c47fec0942fa0\n`, 'utf8');
  }

  console.log(`[build] ${pages.length} pages, ${calculators.length} calculators, ${categories.length} categories`);
  console.log(`[build] rules: ${site.rulesLabel}`);
  console.log(`[build] output: ${DIST}`);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
