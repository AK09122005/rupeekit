# MoneyKit

Money calculators for the world — 10 tools across 24 major economies.
Take-home salary, income tax, salary raise, loan repayment, loan prepayment,
monthly investment, compound interest, VAT/GST, savings goal and inflation,
each in the selected country's currency and national tax rules.

Live at **https://rupeekit.web.app** (formerly RupeeKit; same Firebase site).

Static site. Every calculator runs in the browser; there is no server, no API
key and no database. Built on the same design system as WorldAtlas `/news` and
Briefline — Manrope body, Instrument Serif headings, IBM Plex Mono labels, the
same `#fcfcfc` paper and `#d83928` signal red.

## Coverage

24 countries: India, China, Japan, South Korea, Indonesia, Philippines,
UAE, Saudi Arabia, UK, Germany, France, Italy, Spain, Netherlands, Poland,
Turkey, US, Canada, Brazil, Mexico, South Africa, Nigeria, Australia, Singapore.

Country selection: `?c=XX` query → `localStorage.mk_country` → browser locale
region → default `US`. All inputs, currency prefixes, tax rules, copy and the
home flag row update in place without a reload.

Rules are **national/federal level only**, for a single person with no
dependants, labelled by tax year with a caveat on every country. See
`/countries` for the full list. Estimates only — not tax or financial advice.

## Commands

```powershell
cd rupeekit
node build.mjs        # build dist/
node test-calc.mjs    # verify every formula against known values
node audit.mjs        # HTML/JSON-LD/flags/ads sanity checks
node verify-encoding.mjs
node check-live.mjs   # after deploy
```

Deploy:

```powershell
npx --yes firebase-tools@latest deploy --only hosting --project worldatlas-web-2026
```

Or just push — `.github/workflows/deploy.yml` builds, runs the maths tests and
deploys on every push to `main` (Node 22 for Firebase CLI v16).

## Layout

```
content/site.mjs          brand, contact, description, AdSense switch
content/countries.mjs     24 countries: tax bands, allowances, social contributions,
                          VAT, defaults, caveats, sources — the only place a rate lives
content/calculators.mjs   every calculator: fields, copy, formula notes, FAQs
src/app.template.js       browser engines + country picker (rules injected at build time)
assets/site.css           the shared design system + calculator + country/flag styles
assets/flags/*.svg        24 local flag SVGs (ISO-2 lowercase)
build.mjs                 generates dist/ (pages, flags, sitemap, robots, ads.txt if on)
test-calc.mjs             assertion suite for the maths
audit.mjs                 page/flag/JSON-LD/AdSense-off audit
```

## Adding a calculator

1. Add an entry to `content/calculators.mjs` with `slug`, `category`, `title`,
   `h1`, `lede`, `meta`, `fields`, `how`, `points`, `faq`.
2. Add the matching engine to `CALCS` in `src/app.template.js`, keyed by the
   same slug — signature `(values, country)`. Return `{ headline, rows, bars }`.
3. Add assertions for it in `test-calc.mjs`.
4. `node build.mjs && node test-calc.mjs`

Navigation, the index page, sitemap and JSON-LD all update automatically.

## Adding a country

1. Add an entry in `content/countries.mjs` (copy the schema comment at the top).
2. Download the flag: `assets/flags/{code lowercase}.svg` (e.g. flagcdn.com).
3. `node build.mjs && node test-calc.mjs && node audit.mjs`

The header selector, home flag row, `/countries` index, sitemap and rules panels
all pick it up automatically.

## When a rate changes

Edit `content/countries.mjs` only (brackets, allowance, social, VAT, taxYear,
caveats), update `site.builtLabel` in `content/site.mjs`, then rebuild. Every
page follows.

## Legacy URLs

Old India-specific paths redirect in `firebase.json`: `/in-hand-salary` →
`/take-home-salary`, `/hra-exemption` → `/take-home-salary`, `/salary-hike` →
`/salary-raise`, `/emi` → `/loan`, `/home-loan-prepayment` → `/loan-prepayment`,
`/sip` → `/monthly-investment`, `/fd` → `/compound-interest`, `/gratuity` →
`/calculators`, `/gst` → `/vat`.

## AdSense

Deliberately off. When it should be enabled, set in `content/site.mjs`:

```js
adsense: 'ca-pub-XXXXXXXXXXXXXXXX',
adsensePub: 'pub-XXXXXXXXXXXXXXXX',
```

That adds the AdSense script, the `google-adsense-account` meta tag and
`ads.txt` to every page on the next build. Until then no ad code is served.
