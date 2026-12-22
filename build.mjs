// MoneyKit static build. Generates dist/ — the same HTML chrome, typography
// and spacing as the WorldAtlas /news and Briefline sites.
//
//   node build.mjs

import { mkdir, writeFile, readFile, rm, cp, access } from 'node:fs/promises';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { site } from './content/site.mjs';
import { calculators, categories, bySlug } from './content/calculators.mjs';
import { countries, byCode, DEFAULT_COUNTRY } from './content/countries.mjs';

const ROOT = dirname(fileURLToPath(import.meta.url));
const DIST = join(ROOT, 'dist');
const ORIGIN = site.url;
const YEAR = new Date().getFullYear();
const ASSET_V = Date.now().toString(36);

/* ------------------------------------------------------------------ */
/* helpers                                                            */
/* ------------------------------------------------------------------ */
const esc = (s) =>
  String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const jsonForScript = (obj) => JSON.stringify(obj).replace(/</g, '\\u003c');
const clip = (s, n) => (s.length <= n ? s : s.slice(0, n - 1).replace(/\s+\S*$/, '') + '\u2026');
const attr = (s) => esc(s).replace(/'/g, '&#39;');

const icon = {
  arrow: (size = 15) =>
    `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M7 17 17 7M9 7h8v8"/></svg>`,
  globe: (size = 28, sw = 1.5) =>
    `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="${sw}" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3.5" y="3.5" width="17" height="17" rx="3.5"/><circle cx="12" cy="12" r="5.2"/><path d="M6.8 12h10.4M12 6.8c2.4 2.3 2.4 8.1 0 10.4M12 6.8c-2.4 2.3-2.4 8.1 0 10.4"/></svg>`,
  menu: `<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" aria-hidden="true"><path d="M4 7h16M4 12h16M4 17h16"/></svg>`,
  close: `<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg>`,
};

const fmtMoney = (c, n) => {
  const s = Math.round(Number(n) || 0).toLocaleString(c.locale, { maximumFractionDigits: 0 });
  const gap = /^[A-Za-z\u0142]+$/.test(c.symbol) ? ' ' : '';
  return c.symbol + gap + s;
};

/* ------------------------------------------------------------------ */
/* chrome                                                             */
/* ------------------------------------------------------------------ */
const DESKTOP_NAV = [
  { href: '/calculators', label: 'All calculators' },
  { href: '/countries', label: 'Countries' },
  { href: '/about', label: 'About' },
  { href: '/contact', label: 'Contact' },
];

function countryOptions(selected) {
  return countries
    .map((c) => `<option value="${c.code}"${c.code === selected ? ' selected' : ''}>${esc(c.name)}</option>`)
    .join('');
}

function brandMarkup() {
  return `<a class="brand" href="/">${icon.globe(29, 1.4)}<span>MONEY<span class="brand-light">KIT</span><small>MONEY CALCULATORS FOR THE WORLD</small></span></a>`;
}

function headerMarkup(active) {
  const desktop = DESKTOP_NAV.map((l) => {
    const on = active === l.href;
    return `<a${on ? ' aria-current="page"' : ''} class="${on ? 'active' : ''}" href="${l.href}">${esc(l.label)}</a>`;
  }).join('');
  const mobileLinks = [
    { href: '/', label: 'Home' },
    ...calculators.map((c) => ({ href: '/' + c.slug, label: c.navName })),
    { href: '/countries', label: 'Countries' },
    { href: '/about', label: 'About' },
    { href: '/contact', label: 'Contact' },
  ];
  const mobile = mobileLinks
    .map((l) => {
      const on = active === l.href;
      return `<a href="${l.href}"${on ? ' class="active"' : ''}>${esc(l.label)}${icon.arrow(20)}</a>`;
    })
    .join('');
  const picker = `<label class="country-picker">
    <span class="country-picker-label">Country</span>
    <select data-country-select aria-label="Choose country">${countryOptions(DEFAULT_COUNTRY)}</select>
  </label>`;
  return `<header class="site-header"><div class="header-inner">
  ${brandMarkup()}
  <nav class="desktop-nav" aria-label="Main navigation">${desktop}</nav>
  ${picker}
  <a class="header-about" href="/contact">${esc(site.email)} ${icon.arrow(15)}</a>
  <button class="mobile-toggle" type="button" data-menu-toggle aria-expanded="false" aria-controls="mobile-nav" aria-label="Open menu">${icon.menu}${icon.close}</button>
</div>
<nav class="mobile-nav" id="mobile-nav" aria-label="Mobile navigation" hidden>${mobile}</nav>
</header>`;
}

function footerMarkup() {
  const links = [
    { href: '/calculators', label: 'All calculators' },
    { href: '/countries', label: 'Countries' },
    { href: '/about', label: 'About MoneyKit' },
    { href: '/contact', label: 'Contact us' },
    { href: '/privacy', label: 'Privacy policy' },
    { href: '/terms', label: 'Terms of use' },
    { href: '/disclaimer', label: 'Disclaimer' },
  ]
    .map((l) => `<a href="${l.href}">${esc(l.label)} ${icon.arrow(14)}</a>`)
    .join('');
  return `<footer class="site-footer"><div class="footer-top">
  <a class="footer-brand" href="/">${icon.globe(27, 1.3)} MONEYKIT</a>
  <p>Know what your<br/>money does.</p>
  <nav aria-label="Footer navigation">${links}</nav>
  <div class="footer-source">${countries.length} countries &middot; national tax rules<br/><span>Updated ${esc(site.builtLabel)} ${icon.arrow(14)}</span></div>
</div>
<div class="footer-bottom"><span>&copy; ${YEAR} MoneyKit</span><span>Free money calculators for salaries, tax, loans, investing and planning. Estimates only &mdash; not financial advice.</span><a href="#top">Back to top &uarr;</a></div>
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
<html lang="en">
<head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>${esc(title)}</title>
    <meta name="description" content="${esc(desc)}">
    ${robots}
    ${noindex ? '' : `<link rel="canonical" href="${esc(canonical)}">`}
    <meta name="theme-color" content="#fcfcfc">
    <meta name="author" content="${esc(site.name)}">${ads}
    <link rel="icon" type="image/svg+xml" href="/assets/favicon.svg">
    <link rel="preconnect" href="https://fonts.googleapis.com">
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
    <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Instrument+Serif:ital@0;1&amp;family=Manrope:wght@400;500;600;700;800&amp;family=IBM+Plex+Mono:wght@400;500&amp;display=swap">
    <link rel="stylesheet" href="/assets/site.css?v=${ASSET_V}">
    ${noindex ? '' : `<meta property="og:site_name" content="${esc(site.name)}">
    <meta property="og:locale" content="en_US">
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
  <script src="/assets/app.js?v=${ASSET_V}" defer></script>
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
    const defObj = { id: f.id, defaultKey: f.defaultKey || null, default: f.default, suffix: f.suffix || null };
    control = `<div class="calc-input">${f.currency ? `<span class="prefix" data-currency-symbol>${esc(byCode[DEFAULT_COUNTRY].symbol)}</span>` : ''}<input ${common} type="number" inputmode="decimal" value="${esc(f.default)}" data-def="${attr(JSON.stringify(defObj))}"${f.step ? ` step="${f.step}"` : ''} min="0">${f.suffix ? `<span class="suffix">${esc(f.suffix)}</span>` : ''}</div>`;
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
  const showRules = ['income-tax', 'take-home-salary', 'salary-raise'].includes(calc.slug);

  const body = `
${pageIntro({ label: cat.name.toUpperCase() + ' / FREE CALCULATOR', title: calc.h1, description: calc.lede, back: { href: '/calculators', label: 'All calculators' } })}
<section class="section-rail calc-page" style="padding-top:0">
  <p class="calc-context"><span class="mono">SHOWING RULES FOR</span> <strong data-country-name>${esc(byCode[DEFAULT_COUNTRY].name)}</strong> <span>&middot; <span data-country-currency>${esc(byCode[DEFAULT_COUNTRY].currency)} (${esc(byCode[DEFAULT_COUNTRY].symbol)})</span> &middot; <span data-country-tax-year>${esc(byCode[DEFAULT_COUNTRY].taxYear)}</span></span> &mdash; <a href="/countries">all countries</a></p>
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
    ${showRules ? `<section><span class="mono eyebrow">TAX RULES</span><h2>Rules for <span data-country-name>${esc(byCode[DEFAULT_COUNTRY].name)}</span></h2><div id="country-rules"><p>Enable JavaScript to see the tax rules applied for your country.</p></div></section>` : ''}
    <section>
      <span class="mono eyebrow">QUESTIONS</span>
      <h2>Frequently asked</h2>
      <div class="calc-faq">${faq}</div>
    </section>
    <div class="calc-source">
      <strong>Rules used:</strong> national rates for <span data-country-name>${esc(byCode[DEFAULT_COUNTRY].name)}</span> (<span data-country-tax-year>${esc(byCode[DEFAULT_COUNTRY].taxYear)}</span>). <span data-country-caveat>${esc(byCode[DEFAULT_COUNTRY].caveats || '')}</span> Figures are estimates for planning &mdash; not tax or financial advice. Read the <a href="/disclaimer">disclaimer</a>.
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
      offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' },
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

function flagRow(scroll) {
  return `<div class="flag-row">${countries
    .map(
      (c) =>
        `<a class="flag-pick" href="/?c=${c.code}" data-country-pick="${c.code}"${scroll ? ' data-scroll="1"' : ''} title="${esc(c.name)}"><img src="/assets/flags/${c.code.toLowerCase()}.svg" alt="${esc(c.name)} flag" width="28" height="20" loading="lazy"><span>${esc(c.code)}</span></a>`
    )
    .join('')}</div>`;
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
  <span class="mono eyebrow">FREE &middot; NO SIGN-UP &middot; ${countries.length} COUNTRIES</span>
  <h1>Know exactly what your money does. Anywhere.</h1>
  <p class="lede">Ten calculators for the money questions that come up everywhere &mdash; what your salary pays after tax, which loan costs what over its life, what regular investing becomes, and what inflation does to your savings. Pick your country: figures switch to your currency and your national tax rules.</p>
  <p class="hero-country">Showing <strong data-country-name>${esc(byCode[DEFAULT_COUNTRY].name)}</strong> &middot; <span data-country-currency>${esc(byCode[DEFAULT_COUNTRY].currency)} (${esc(byCode[DEFAULT_COUNTRY].symbol)})</span> &middot; <span data-country-tax-year>${esc(byCode[DEFAULT_COUNTRY].taxYear)}</span></p>
  <div class="home-hero-actions">
    <a class="button primary" href="/take-home-salary">Take-home salary calculator ${icon.arrow(15)}</a>
    <a class="button outline" href="/income-tax">Income tax calculator ${icon.arrow(15)}</a>
  </div>
  <div class="home-strip">
    <div><span class="mono">COUNTRIES</span><strong>${countries.length}</strong><small>National tax rules &amp; currencies</small></div>
    <div><span class="mono">CALCULATORS</span><strong>${calculators.length}</strong><small>Salary, tax, loans, investing</small></div>
    <div><span class="mono">DATA SENT</span><strong>None</strong><small>Everything runs in your browser</small></div>
    <div><span class="mono">COST</span><strong>Free</strong><small>No account, no email</small></div>
  </div>
</section>

<section class="flag-band">
  <div class="section-rail" style="padding-top:30px;padding-bottom:30px">
    <div class="flag-band-head"><span class="mono eyebrow" style="margin-bottom:0;color:var(--signal)">PICK YOUR COUNTRY</span><a class="text-action" href="/countries">See tax rules by country ${icon.arrow(14)}</a></div>
    ${flagRow(true)}
  </div>
</section>

<section class="section-rail" id="calculators" style="padding-top:34px">
  ${sections}
</section>

<section class="section-rail home-note">
  <div class="home-note-inner">
    <div><span class="mono eyebrow">HOW IT WORKS</span><h2>Real rules,<br/>not guesses.</h2></div>
    <div>
      <p>Every calculator follows the rule that actually applies in your selected country: published income tax bands and allowances, employee social contributions, standard VAT or GST rates, and standard finance formulas for loans, compounding and inflation.</p>
      <p>Nothing is stored. The calculators run entirely in your browser &mdash; no account, no email, no data leaving the page. Read the <a href="/about">method</a>, browse the <a href="/countries">country rules</a> or the <a href="/disclaimer">disclaimer</a>.</p>
      <p>Estimates only. State, provincial and local taxes are not included, and your employer's structure or personal circumstances will move the exact figures &mdash; use these to plan, not to file.</p>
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
      inLanguage: 'en',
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
      title: `${site.name} \u2014 Money Calculators for ${countries.length} Countries: Salary, Tax, Loans & Savings`,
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
${pageIntro({ label: 'ALL CALCULATORS', title: 'Every calculator', description: `Ten free tools for take-home pay, income tax, loans, investing, savings, inflation and VAT — in ${countries.length} countries and local currencies.` })}
<section class="section-rail" style="padding-top:0">${sections}</section>`;

  return {
    route: '/calculators',
    html: layout({
      title: `All Calculators \u2014 Salary, Tax, Loans, Investing, Savings, VAT | ${site.name}`,
      description: `Browse every ${site.name} calculator: take-home salary, income tax, salary raise, loan repayment, loan prepayment, monthly investment, compound interest, VAT/GST, savings goal and inflation.`,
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

function countriesPage() {
  const cards = countries
    .map((c) => {
      const top = c.formula ? null : (c.brackets || []).filter(([, r]) => r > 0).slice(-1)[0];
      const topRate = top ? (top[1] * 100).toFixed(top[1] * 100 % 1 ? 2 : 0) + '%' : '15% + 20% + 5%';
      const topLabel = c.formula ? 'Progressive formula' : top ? 'Top marginal rate' : 'Top marginal rate';
      const zeroTax = c.special === 'zero';
      return `<article class="country-card" id="${c.code.toLowerCase()}">
  <div class="country-card-head"><img src="/assets/flags/${c.code.toLowerCase()}.svg" alt="${esc(c.name)} flag" width="38" height="27" loading="lazy"><div><h2>${esc(c.name)}</h2><span class="mono">${esc(c.currency)} (${esc(c.symbol)}) &middot; ${esc(c.taxYear)}</span></div></div>
  <dl class="country-card-facts">
    <div><dt class="mono">${esc(topLabel)}</dt><dd>${zeroTax ? 'No income tax' : esc(topRate)}</dd></div>
    <div><dt class="mono">${esc(c.allowanceLabel || 'Standard allowance')}</dt><dd>${esc(fmtMoney(c, c.allowance || 0))}</dd></div>
    <div><dt class="mono">${esc(c.vat.name)}</dt><dd>${esc(String(c.vat.default))}%</dd></div>
    <div><dt class="mono">Social contributions</dt><dd>${(c.social || []).length ? esc((c.social || []).length + (c.social.length > 1 ? ' items' : ' item')) : 'None'}</dd></div>
  </dl>
  <p>${esc(c.caveats || '')}</p>
  <a class="calc-card-link" href="/?c=${c.code}" data-country-pick="${c.code}">Open calculators for ${esc(c.name)} ${icon.arrow(13)}</a>
</article>`;
    })
    .join('\n');

  const body = `
${pageIntro({ label: 'COUNTRIES', title: 'Tax rules by country', description: `${countries.length} major economies, each with its own currency, income tax bands, standard allowance, employee social contributions and VAT or GST rate. Pick your country to set every calculator on the site.` })}
<section class="section-rail" style="padding-top:0">
  <div class="country-nav-line">${countries
    .map((c) => `<a href="#${c.code.toLowerCase()}"><img src="/assets/flags/${c.code.toLowerCase()}.svg" alt="" width="21" height="15" loading="lazy">${esc(c.name)}</a>`)
    .join('')}</div>
  <div class="country-grid">${cards}</div>
</section>`;

  return {
    route: '/countries',
    html: layout({
      title: `Tax Rules by Country \u2014 ${countries.length} Countries | ${site.name}`,
      description: `Compare national income tax rates, allowances, social contributions and VAT or GST for ${countries.length} countries, and open every calculator in your local currency.`,
      route: '/countries',
      body,
      active: '/countries',
      jsonLd: [
        {
          '@context': 'https://schema.org',
          '@type': 'ItemList',
          name: 'Countries — tax rules',
          numberOfItems: countries.length,
          itemListElement: countries.map((c, i) => ({
            '@type': 'ListItem',
            position: i + 1,
            name: c.name,
            url: `${ORIGIN}/countries#${c.code.toLowerCase()}`,
          })),
        },
      ],
    }),
  };
}

const STATIC_PAGES = {
  about: {
    label: 'ABOUT',
    title: `About ${site.name} \u2014 How These Calculators Work`,
    h1: `About ${site.name}`,
    description: `What ${site.name} is, which rules it uses for each country, and the limits of what a calculator can tell you.`,
    sections: [
      {
        eyebrow: 'WHAT THIS IS',
        h2: 'A small set of calculators, built properly',
        paras: [
          `${site.name} answers the money questions that come up in ordinary life almost everywhere: what a salary really pays after tax, how much a loan costs over its full term, how much you need to save each month for a goal, and what inflation does to your money.`,
          `Every calculator runs in your browser. There is no account, no email capture and no server that sees your numbers. Nothing you type is stored or transmitted.`,
        ],
      },
      {
        eyebrow: 'THE RULES WE USE',
        h2: 'Where the numbers come from',
        paras: [
          `The country selector sets the currency, the national income tax bands, the standard allowance or deduction, employee social contributions and the standard VAT or GST rate. ${countries.length} major economies are covered — from India, the United States and the United Kingdom to Germany, Japan, Brazil and Nigeria. Each country's page lists the tax year the numbers apply to.`,
          `Calculators that do not depend on local tax law — loans, premium periods, compound interest, savings goals and inflation — use the standard formulas and your chosen country only supplies the currency and reasonable default rates.`,
          `When a rate changes, it changes in one data file and every page follows. The tax year and national rules are printed on each relevant calculator so you can see what a result was computed against.`,
        ],
      },
      {
        eyebrow: 'THE LIMITS',
        h2: 'What these numbers are not',
        paras: [
          `They are estimates for planning, not tax filings and not financial advice. This site models national or federal rules for a single person with no dependants or special circumstances. State, provincial and local taxes, tax credits you may qualify for, and your employer's own payslip items all change the real figure.`,
          `For anything that affects a tax return, a loan application or an investment decision, confirm with a qualified accountant or the official tax authority.`,
        ],
      },
    ],
  },
  contact: {
    label: 'CONTACT',
    title: `Contact ${site.name}`,
    h1: 'Contact',
    description: 'Corrections, questions and calculator requests.',
    contact: true,
    sections: [
      {
        eyebrow: 'GET IN TOUCH',
        h2: 'Tell us what is wrong, or what is missing',
        paras: [
          'If a rate is out of date for your country, a formula is wrong, or a calculator you need does not exist yet, write to us. Corrections are treated as the highest priority &mdash; a wrong tax number is worse than no calculator.',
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
    title: `Privacy Policy \u2014 ${site.name}`,
    h1: 'Privacy policy',
    description: `What ${site.name} collects (almost nothing) and what it does with it.`,
    sections: [
      {
        eyebrow: 'THE SHORT VERSION',
        h2: 'Your numbers never leave your browser',
        paras: [
          'Every calculator on this site is plain JavaScript running on your device. The salary, rent, loan and investment figures you type are used to render the result on the same page and are never sent to a server, logged, or stored anywhere.',
          'Your chosen country is saved in your browser\'s local storage so the site remembers it on your next visit. It never leaves your device. There is no account system, no login, no email capture and no newsletter.',
        ],
      },
      {
        eyebrow: 'HOSTING',
        h2: 'What the host can see',
        paras: [
          'The site is served as static files by Firebase Hosting, which records standard web server information such as the requested page, the time, and the browser\'s user agent. This is ordinary hosting telemetry used for reliability and abuse prevention, not for building a profile of you.',
        ],
      },
      {
        eyebrow: 'ADVERTISING',
        h2: 'If ads are added',
        paras: [
          'This site may display advertising to keep the calculators free. If advertising is enabled, third-party vendors including Google may use cookies to serve ads based on prior visits to this and other websites.',
          'Google\'s use of advertising cookies enables it and its partners to serve ads to you based on your visit to this site and other sites on the internet. You can opt out of personalised advertising at Google Ads Settings, and opt out of third-party vendor cookies at aboutads.info.',
          'This policy will state clearly when advertising is active, and the ad code will not be added before then.',
        ],
      },
      {
        eyebrow: 'LINKS',
        h2: 'Other sites',
        paras: ['Where this site links to an external source, that site\'s own privacy policy applies once you leave.'],
      },
    ],
  },
  terms: {
    label: 'TERMS',
    title: `Terms of Use \u2014 ${site.name}`,
    h1: 'Terms of use',
    description: `The terms that apply when you use ${site.name} calculators.`,
    sections: [
      {
        eyebrow: 'USE OF THE SITE',
        h2: 'Free to use, provided as is',
        paras: [
          `${site.name} is provided free of charge for personal and professional reference. You may use the results in your own planning, documents and conversations. You may not republish the site wholesale, resell access, or present the calculators as your own product.`,
        ],
      },
      {
        eyebrow: 'ACCURACY',
        h2: 'Estimates, not guarantees',
        paras: [
          'The calculators implement published national rules as accurately as we can, but tax law, bank policy and employer structures vary and change. Results are estimates. Verify anything material against the official source or a qualified professional before acting on it.',
        ],
      },
      {
        eyebrow: 'LIABILITY',
        h2: 'No liability for decisions',
        paras: [
          `${site.name} is not liable for any loss arising from reliance on a calculated figure. By using the site you accept that you are responsible for confirming the numbers that matter to you.`,
        ],
      },
      {
        eyebrow: 'CHANGES',
        h2: 'Updates',
        paras: [
          'Rates and formulas are updated when the underlying rules change. The tax year and rules used are printed on each calculator page so you always know what a result was computed against.',
        ],
      },
    ],
  },
  disclaimer: {
    label: 'DISCLAIMER',
    title: `Disclaimer \u2014 ${site.name}`,
    h1: 'Disclaimer',
    description: `${site.name} gives estimates for planning. It is not tax, legal or investment advice.`,
    sections: [
      {
        eyebrow: 'NOT ADVICE',
        h2: 'Information, not advice',
        paras: [
          'Nothing on this site is tax advice, legal advice or investment advice. The calculators apply published formulas to the numbers you enter. They do not know your full financial position and cannot replace a qualified accountant, a lawyer or a registered financial adviser.',
        ],
      },
      {
        eyebrow: 'ESTIMATES',
        h2: 'Why a result can differ from your payslip',
        paras: [
          'Employers structure pay differently. Allowances, pension contributions, insurance premiums, benefits and variable pay all move the final figure. State, provincial and local taxes are not modelled. Bank rates, fees and prepayment terms also vary by lender and by country.',
          'Every country model here is a national-level estimate for a single person with no dependants, and is labelled with the tax year it applies to.',
        ],
      },
      {
        eyebrow: 'SOURCES',
        h2: 'Where the rules come from',
        paras: [
          'National income tax bands, allowances and social contribution rates are taken from official tax authority publications and reputable international tax summaries for the tax year shown on each country page. Always confirm against the current official text before filing or signing.',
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
  <a class="button primary" href="mailto:${esc(site.email)}?subject=${encodeURIComponent(site.name + ' feedback')}">Write to us ${icon.arrow(15)}</a>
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
  <p>The calculator you asked for is not here. Everything ${site.name} makes is listed on the calculators page &mdash; salary, tax, loans, investing and planning, for ${countries.length} countries.</p>
  <p class="not-found-actions"><a class="button primary" href="/calculators">Browse all calculators ${icon.arrow(15)}</a></p>
  <p class="not-found-links">Or start with <a href="/take-home-salary">take-home salary</a>, <a href="/income-tax">income tax</a> or <a href="/loan">loan repayment</a>.</p>
</div></div>`;
  return {
    route: '/404',
    html: `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Page not found \u2014 ${esc(site.name)}</title>
<meta name="robots" content="noindex, follow">
<meta name="theme-color" content="#fcfcfc">
<link rel="icon" type="image/svg+xml" href="/assets/favicon.svg">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Instrument+Serif:ital@0;1&amp;family=Manrope:wght@400;500;600;700;800&amp;family=IBM+Plex+Mono:wght@400;500&amp;display=swap">
<link rel="stylesheet" href="/assets/site.css?v=${ASSET_V}">
</head>
<body>${body}</body>
</html>
`,
  };
}

/* ------------------------------------------------------------------ */
/* build                                                              */
/* ------------------------------------------------------------------ */
const FAVICON = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"><rect width="24" height="24" rx="5" fill="#fcfcfc"/><g fill="none" stroke="#d83928" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><rect x="3.5" y="3.5" width="17" height="17" rx="3.5"/><circle cx="12" cy="12" r="5.2"/><path d="M6.8 12h10.4M12 6.8c2.4 2.3 2.4 8.1 0 10.4M12 6.8c-2.4 2.3-2.4 8.1 0 10.4"/></g></svg>`;

async function exists(p) {
  try { await access(p); return true; } catch { return false; }
}

async function main() {
  await rm(DIST, { recursive: true, force: true });
  await mkdir(join(DIST, 'assets'), { recursive: true });

  // assets
  await cp(join(ROOT, 'assets', 'site.css'), join(DIST, 'assets', 'site.css'));
  if (await exists(join(ROOT, 'assets', 'og.png'))) await cp(join(ROOT, 'assets', 'og.png'), join(DIST, 'assets', 'og.png'));
  await cp(join(ROOT, 'assets', 'flags'), join(DIST, 'assets', 'flags'), { recursive: true });

  const template = await readFile(join(ROOT, 'src', 'app.template.js'), 'utf8');
  // JSON.stringify turns Infinity into null; replace with a large finite cap.
  const sanitize = (v) => {
    if (v === Infinity) return 1e15;
    if (Array.isArray(v)) return v.map(sanitize);
    if (v && typeof v === 'object') return Object.fromEntries(Object.entries(v).map(([k, x]) => [k, sanitize(x)]));
    return v;
  };
  const countriesJson = JSON.stringify(sanitize(countries.map((c) => ({ ...c, sources: c.sources || [] }))));
  const appJs = template
    .replace('__COUNTRIES__', () => countriesJson)
    .replace('__DEFAULT_COUNTRY__', JSON.stringify(DEFAULT_COUNTRY));
  await writeFile(join(DIST, 'assets', 'app.js'), appJs, 'utf8');
  await writeFile(join(DIST, 'assets', 'favicon.svg'), FAVICON, 'utf8');

  const pages = [homePage(), calculatorsIndexPage(), countriesPage()];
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
    .map((p) => `  <url><loc>${ORIGIN}${p.route === '/' ? '/' : p.route}</loc><lastmod>${today}</lastmod><changefreq>monthly</changefreq><priority>${p.route === '/' ? '1.0' : p.route === '/countries' ? '0.9' : '0.8'}</priority></url>`)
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

  console.log(`[build] ${pages.length} pages, ${calculators.length} calculators, ${countries.length} countries`);
  console.log(`[build] output: ${DIST}`);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
