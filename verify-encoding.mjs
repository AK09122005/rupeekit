import { readFile, readdir } from 'node:fs/promises';
import { join } from 'node:path';

const files = (await readdir('dist')).filter((f) => f.endsWith('.html'));
let bad = 0;
let all = '';
for (const f of files) {
  const buf = await readFile(join('dist', f));
  const text = buf.toString('utf8');
  all += text;
  const roundTrip = Buffer.from(text, 'utf8').equals(buf);
  const hasBom = buf[0] === 0xef && buf[1] === 0xbb && buf[2] === 0xbf;
  if (!roundTrip || hasBom) {
    bad++;
    console.log('ENCODING PROBLEM', f, { roundTrip, hasBom });
  }
  console.log(
    f.padEnd(26),
    'utf8:' + roundTrip,
    'bom:' + hasBom,
    'emdash:' + text.includes('\u2014'),
    'rsquo:' + text.includes('\u2019')
  );
}

// flags: each SVG must be valid UTF-8 with no BOM
const flags = await readdir(join('dist', 'assets', 'flags'));
for (const f of flags) {
  const buf = await readFile(join('dist', 'assets', 'flags', f));
  const text = buf.toString('utf8');
  const ok = Buffer.from(text, 'utf8').equals(buf) && !(buf[0] === 0xef && buf[1] === 0xbb && buf[2] === 0xbf) && text.includes('<svg');
  if (!ok) {
    bad++;
    console.log('FLAG PROBLEM', f);
  }
}
console.log('flags checked:', flags.length);

// currency symbols must survive the build as real UTF-8 characters
const symbols = ['\u20B9', '\u20AC', '\u00A3', '\u00A5', '\u20BA', '\u20A6', '\u20A9', '\u20B1', '\u20A9'];
const present = [...new Set(symbols)].filter((s) => all.includes(s));
console.log('currency symbols present in HTML:', present.join(' '));
if (present.length < 6) {
  bad++;
  console.log('TOO FEW CURRENCY SYMBOLS RENDERED');
}

console.log('\n' + files.length + ' html files, ' + bad + ' encoding problems');
process.exit(bad === 0 ? 0 : 1);
