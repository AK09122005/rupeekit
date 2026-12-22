import { readFile, readdir, access } from 'node:fs/promises';
import { join } from 'node:path';
import { countries } from './content/countries.mjs';

const files = (await readdir('dist')).filter((f) => f.endsWith('.html'));
let problems = 0;
const exists = async (p) => { try { await access(p); return true; } catch { return false; } };

for (const f of files) {
  const html = await readFile(join('dist', f), 'utf8');

  // JSON-LD must parse
  const blocks = [...html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)];
  for (const [, raw] of blocks) {
    try {
      JSON.parse(raw);
    } catch (e) {
      problems++;
      console.log('BAD JSON-LD in', f, '-', e.message);
    }
  }

  // balanced-ish tag sanity for the main landmarks
  for (const tag of ['main', 'header', 'footer', 'form', 'aside']) {
    const open = (html.match(new RegExp('<' + tag + '[\\s>]', 'g')) || []).length;
    const close = (html.match(new RegExp('</' + tag + '>', 'g')) || []).length;
    if (tag === 'form' && open === 0) continue;
    if (tag === 'aside' && open === 0) continue;
    if (open !== close) {
      problems++;
      console.log('UNBALANCED <' + tag + '> in', f, open, 'vs', close);
    }
  }

  // required head bits
  const needs = ['<title>', 'name="description"', 'rel="canonical"', 'charset="utf-8"', 'name="viewport"'];
  if (f !== '404.html') {
    for (const n of needs) {
      if (!html.includes(n)) {
        problems++;
        console.log('MISSING', n, 'in', f);
      }
    }
  }

  // no leftover placeholders
  if (html.includes('__COUNTRIES__') || html.includes('__DEFAULT_COUNTRY__') || html.includes('undefined') || html.includes('NaN')) {
    problems++;
    console.log('PLACEHOLDER/undefined/NaN in', f);
  }

  // no ad code while AdSense is off
  if (html.includes('pagead2.googlesyndication.com') || html.includes('google-adsense-account')) {
    problems++;
    console.log('ADS CODE PRESENT (AdSense should be off) in', f);
  }

  // every flag referenced on the page must exist
  for (const m of html.matchAll(/\/assets\/flags\/([a-z]{2})\.svg/g)) {
    if (!(await exists(join('dist', 'assets', 'flags', m[1] + '.svg')))) {
      problems++;
      console.log('MISSING FLAG', m[1], 'referenced in', f);
    }
  }
}

// home page must carry the single-row flag picker with all countries
const home = await readFile('dist/index.html', 'utf8');
const picks = [...home.matchAll(/data-country-pick="([A-Z]{2})"/g)].map((m) => m[1]);
for (const c of countries) {
  if (!picks.includes(c.code)) {
    problems++;
    console.log('HOME FLAG ROW MISSING', c.code);
  }
}

// all flags present on disk
for (const c of countries) {
  if (!(await exists(join('dist', 'assets', 'flags', c.code.toLowerCase() + '.svg')))) {
    problems++;
    console.log('FLAG FILE MISSING', c.code);
  }
}

// ads.txt must not exist while AdSense is off
if (await exists('dist/ads.txt')) {
  problems++;
  console.log('ads.txt exists while AdSense is off');
}

console.log('\n' + files.length + ' pages checked, ' + picks.length + ' home flag picks, ' + problems + ' problems');
process.exit(problems === 0 ? 0 : 1);
