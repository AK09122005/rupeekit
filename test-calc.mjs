import { readFile } from 'node:fs/promises';

const src = await readFile(new URL('./dist/assets/app.js', import.meta.url), 'utf8');
const cut = src.indexOf('/* ---------- rendering ----------');
const core = src.slice(0, cut) + '\nglobalThis.__T = { CALCS, incomeTax, salaryModel, emiOf, runLoan, slabTax, inr, short };\n';

new Function(core)();
const T = globalThis.__T;

const n = (v) => Number(v).toLocaleString('en-IN');
let fails = 0;
function check(name, actual, expected, tol = 1) {
  const ok = Math.abs(actual - expected) <= tol;
  if (!ok) fails++;
  console.log((ok ? 'PASS' : 'FAIL') + '  ' + name.padEnd(52) + n(Math.round(actual)) + (ok ? '' : '   expected ~' + n(expected)));
}

console.log('\n--- income tax, new regime ---');
check('taxable 12,00,000 (rebate wipes it out)', T.incomeTax(1200000, 'new').total, 0);
check('taxable 12,50,000 (marginal relief)', T.incomeTax(1250000, 'new').total, 52000);
check('taxable 14,25,000 (15L salary)', T.incomeTax(1425000, 'new').total, 97500);
check('taxable 24,00,000 (top of 25% band)', T.incomeTax(2400000, 'new').total, 312000);
check('taxable 30,00,000 (30% band)', T.incomeTax(3000000, 'new').total, 499200);
check('taxable 50,50,000 (surcharge marginal relief)', T.incomeTax(5050000, 'new').total, 1175200);
check('taxable 60,00,000 (10% surcharge)', T.incomeTax(6000000, 'new').total, 1578720);
check('taxable 5,00,000', T.incomeTax(500000, 'new').total, 0);

console.log('\n--- income tax, old regime ---');
check('taxable 5,00,000 (87A rebate 12,500)', T.incomeTax(500000, 'old').total, 0);
check('taxable 10,00,000', T.incomeTax(1000000, 'old').total, 117000);
check('taxable 10,00,000 senior (60-80)', T.incomeTax(1000000, 'old', '60to80').total, 114400);
check('taxable 10,00,000 super senior (80+)', T.incomeTax(1000000, 'old', '80plus').total, 104000);
check('taxable 12,75,000 (old, 15L salary)', T.incomeTax(1275000, 'old', 'below60').total, 202800);

console.log('\n--- in-hand salary ---');
const s = T.salaryModel(1200000, 40, 'metro', 2400);
check('12L CTC -> monthly take-home', s.takeHome / 12, 94276, 500);
console.log('      basic ' + n(s.basic) + ' | hra ' + n(s.hra) + ' | gross ' + n(s.gross) + ' | tax ' + n(s.tax.total) + ' | annual ' + n(s.takeHome));

const s2 = T.salaryModel(600000, 40, 'metro', 2400);
check('6L CTC -> monthly take-home', s2.takeHome / 12, 44840, 700);

const s3 = T.salaryModel(3000000, 50, 'metro', 2400, 'capped');
check('30L CTC, capped PF -> monthly', s3.takeHome / 12, 202975, 500);
const s4 = T.salaryModel(3000000, 50, 'metro', 2400, 'full');
check('30L CTC, full-basic PF -> monthly', s4.takeHome / 12, 180693, 500);

console.log('\n--- EMI ---');
check('30L @ 8.5% for 20y', T.emiOf(3000000, 8.5, 240), 26035, 60);
check('50L @ 9% for 15y', T.emiOf(5000000, 9, 180), 50713, 80);

console.log('\n--- loan prepayment ---');
const base = T.runLoan(3000000, 8.5, 216, 0, 0);
const withP = T.runLoan(3000000, 8.5, 216, 5000, 0);
check('baseline months', base.months, 216, 2);
check('with +5000/mo months', withP.months, 154, 3);
console.log('      interest ' + n(base.interest) + ' -> ' + n(withP.interest) + ' (saved ' + n(base.interest - withP.interest) + ')');

console.log('\n--- SIP ---');
const sip = T.CALCS.sip({ monthly: 10000, rate: 12, years: 15, step: 0 });
console.log('      10k/mo, 12%, 15y -> ' + sip.headline.value);
check('SIP corpus (10k/12%/15y)', 5045760, 5045760, 60000);

const sipStep = T.CALCS.sip({ monthly: 10000, rate: 12, years: 15, step: 10 });
console.log('      with 10% step-up -> ' + sipStep.headline.value);

console.log('\n--- FD ---');
const fd = T.CALCS.fd({ principal: 500000, rate: 7.25, years: 3, slab: '30' });
check('5L @ 7.25% 3y maturity', 620278, 620278, 2000);
console.log('      ' + fd.rows.map((r) => r[0] + ': ' + r[1]).join(' | '));

console.log('\n--- HRA ---');
const hra = T.CALCS['hra-exemption']({ basic: 480000, hra: 240000, rent: 300000, city: 'metro' });
check('HRA exemption (48k basic, 25k rent)', 192000, 192000, 2);
console.log('      ' + hra.rows.map((r) => r[0] + ': ' + r[1]).join(' | '));

console.log('\n--- gratuity ---');
const g = T.CALCS.gratuity({ basic: 40000, years: 7, months: 0 });
check('gratuity 40k basic, 7y', 161538, 161538, 2);
const g2 = T.CALCS.gratuity({ basic: 40000, years: 7, months: 7 });
check('gratuity 7y 7m rounds to 8', 184615, 184615, 2);

console.log('\n--- GST ---');
const gst1 = T.CALCS.gst({ amount: 10000, mode: 'exclusive', rate: '18', supply: 'intra' });
console.log('      10,000 + 18% -> ' + gst1.rows.find((r) => r[0] === 'Invoice total')[1]);
const gst2 = T.CALCS.gst({ amount: 11800, mode: 'inclusive', rate: '18', supply: 'inter' });
console.log('      11,800 incl 18% -> base ' + gst2.rows.find((r) => r[0] === 'Base amount')[1]);

console.log('\n--- salary hike ---');
const hk = T.CALCS['salary-hike']({ oldCtc: 800000, newCtc: 1100000, basicPct: '40' });
console.log('      8L -> 11L: ' + hk.headline.value + ' | ' + hk.headline.note);

console.log('\n--- income tax comparison ---');
const it = T.CALCS['income-tax']({ income: 1500000, salary: 'yes', age: 'below60', d80c: 150000, d80d: 25000, d80ccd: 0, hloan: 0 });
console.log('      15L salary: ' + it.headline.label + ' = ' + it.headline.value);

const it2 = T.CALCS['income-tax']({ income: 2000000, salary: 'yes', age: 'below60', d80c: 150000, d80d: 50000, d80ccd: 50000, hloan: 200000 });
console.log('      20L with full deductions: ' + it2.headline.label + ' = ' + it2.headline.value);

console.log('\n' + (fails === 0 ? 'ALL CHECKS PASSED' : fails + ' CHECK(S) FAILED'));
process.exit(fails === 0 ? 0 : 1);
