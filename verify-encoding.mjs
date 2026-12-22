import { readFile, readdir } from 'node:fs/promises';
import { join } from 'node:path';

const files = (await readdir('dist')).filter((f) => f.endsWith('.html'));
let bad = 0;
for (const f of files) {
  const buf = await readFile(join('dist', f));
  const text = buf.toString('utf8');
  const roundTrip = Buffer.from(text, 'utf8').equals(buf);
  const hasBom = buf[0] === 0xef && buf[1] === 0xbb && buf[2] === 0xbf;
  const emdash = text.includes('\u2014');
  const rsquo = text.includes('\u2019');
  const rupee = text.includes('\u20B9');
  if (!roundTrip || hasBom) {
    bad++;
    console.log('ENCODING PROBLEM', f, { roundTrip, hasBom });
  }
  console.log(f.padEnd(26), 'utf8:' + roundTrip, 'bom:' + hasBom, 'emdash:' + emdash, 'rsquo:' + rsquo, 'rupee:' + rupee);
}
console.log('\n' + files.length + ' html files, ' + bad + ' encoding problems');
