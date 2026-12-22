# RupeeKit

India's money calculators — in-hand salary from CTC, income tax (new vs old
regime), HRA exemption, salary hike, EMI, loan prepayment, SIP, FD, gratuity
and GST.

Live at **https://rupeekit.web.app**

Static site. Every calculator runs in the browser; there is no server, no API
key and no database. Built on the same design system as WorldAtlas `/news` and
Briefline — Manrope body, Instrument Serif headings, IBM Plex Mono labels, the
same `#fcfcfc` paper and `#d83928` signal red.

## Commands

```powershell
cd rupeekit
node build.mjs        # build dist/
node test-calc.mjs    # verify every formula against known values
```

Deploy:

```powershell
npx --yes firebase-tools@latest deploy --only hosting --project worldatlas-web-2026
```

Or just push — `.github/workflows/deploy.yml` builds, runs the maths tests and
deploys on every push to `main`.

## Layout

```
content/site.mjs          brand, contact, rules label, AdSense switch
content/tax-rules.mjs     slabs, rebate, surcharge, cess, EPF, gratuity — the only
                          place a rate lives
content/calculators.mjs   every calculator: fields, copy, formula notes, FAQs
src/app.template.js       browser engines (rules injected at build time)
assets/site.css           the shared design system + calculator components
build.mjs                 generates dist/
test-calc.mjs             assertion suite for the maths
```

## Adding a calculator

1. Add an entry to `content/calculators.mjs` with `slug`, `category`, `title`,
   `h1`, `lede`, `meta`, `fields`, `how`, `points`, `faq`.
2. Add the matching engine to `CALCS` in `src/app.template.js`, keyed by the
   same slug. Return `{ headline, rows, bars }`.
3. Add assertions for it in `test-calc.mjs`.
4. `node build.mjs && node test-calc.mjs`

Navigation, the index page, the sitemap and JSON-LD all update automatically.

## When a Budget changes a rate

Edit `content/tax-rules.mjs` only, update `site.rulesLabel` and
`site.rulesChecked` in `content/site.mjs`, then rebuild. Every page follows.

## AdSense

Deliberately off. When it should be enabled, set in `content/site.mjs`:

```js
adsense: 'ca-pub-XXXXXXXXXXXXXXXX',
adsensePub: 'pub-XXXXXXXXXXXXXXXX',
```

That adds the AdSense script, the `google-adsense-account` meta tag and
`ads.txt` to every page on the next build. Until then no ad code is served.
