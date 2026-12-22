import { readFile, readdir } from 'node:fs/promises';
import { join } from 'node:path';

const files = (await readdir('dist')).filter((f) => f.endsWith('.html'));
let problems = 0;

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
  if (html.includes('__RULES__') || html.includes('undefined') || html.includes('NaN')) {
    problems++;
    console.log('PLACEHOLDER/undefined/NaN in', f);
  }
}

console.log('\n' + files.length + ' pages checked, ' + problems + ' problems');
process.exit(problems === 0 ? 0 : 1);
