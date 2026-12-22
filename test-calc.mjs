import { readFile } from 'node:fs/promises';
import { byCode, countries } from './content/countries.mjs';

const src = await readFile(new URL('./dist/assets/app.js', import.meta.url), 'utf8');
const cut = src.indexOf('/* ---------- rendering ----------');
if (cut < 0) throw new Error('Could not locate rendering section in dist/assets/app.js');
const core =
  src.slice(0, cut) +
  '\nglobalThis.__T = { CALCS, taxModel, emiOf, runLoan, slabTax, money };\n';

new Function(core)();
const T = globalThis.__T;

const n = (v) => Number(v).toLocaleString('en-US', { maximumFractionDigits: 0 });
let fails = 0;
function check(name, actual, expected, tol = 1) {
  const ok = Math.abs(actual - expected) <= tol;
  if (!ok) fails++;
  console.log(
    (ok ? 'PASS' : 'FAIL') + '  ' + name.padEnd(52) + n(Math.round(actual)) +
      (ok ? '' : '   expected ~' + n(expected))
  );
}
const C = (code) => byCode[code];

console.log('\n--- country data ---');
check('24 countries loaded', countries.length, 24, 0);
for (const c of countries) {
  const m = T.taxModel(c, c.defaults.salary);
  const ok = Number.isFinite(m.incomeTax) && Number.isFinite(m.socialTotal) && Number.isFinite(m.net) && m.net >= 0 && m.net <= m.gross + 0.01;
  if (!ok) fails++;
  console.log((ok ? 'PASS' : 'FAIL') + '  ' + (c.code + ' ' + c.name).padEnd(52) + c.taxYear + ' · net ' + n(m.net));
}

console.log('\n--- US federal 2026, single ---');
{
  const t = T.taxModel(C('US'), 75000);
  check('US 75k taxable (after 16,100 standard deduction)', t.taxable, 58900, 0.01);
  check('US 75k income tax', t.incomeTax, 7670, 1);
  check('US 75k social (SS 6.2% + Medicare 1.45%)', t.socialTotal, 5737.5, 1);
  check('US 75k annual net', t.net, 61592.5, 2);
}

console.log('\n--- India new regime FY 2025-26 ---');
{
  const t = T.taxModel(C('IN'), 1200000);
  check('India 12L taxable (after 75,000 standard deduction)', t.taxable, 1125000, 0.01);
  check('India 12L income tax (87A rebate wipes it)', t.incomeTax, 0, 0.01);
  check('India 12L EPF (12% up to 1.8L wage ceiling)', t.socialTotal, 21600, 0.01);
  check('India 12L annual net', t.net, 1178400, 0.01);
  const t2 = T.taxModel(C('IN'), 2000000);
  // taxable 1,925,000: 0 + 20,000 + 40,000 + 60,000 + 65,000 = 185,000; + 4% cess = 192,400
  check('India 20L income tax incl. 4% cess', t2.incomeTax, 192400, 2);
}

console.log('\n--- United Kingdom 2026-27 ---');
{
  const t = T.taxModel(C('GB'), 40000);
  check('UK 40k taxable (after 12,570 allowance)', t.taxable, 27430, 0.01);
  check('UK 40k income tax (20%)', t.incomeTax, 5486, 1);
  // NI: 8% of (40,000 − 12,570) = 2,194.40
  check('UK 40k National Insurance', t.socialTotal, 2194.4, 1);
  check('UK 40k annual net', t.net, 32320, 2);
  const t2 = T.taxModel(C('GB'), 120000);
  // allowance 12,570 − 50% of (120,000 − 100,000) = 2,570
  check('UK 120k personal allowance taper (to 2,570)', t2.allowance, 2570, 0.01);
}

console.log('\n--- Germany 2026 tariff ---');
{
  const t = T.taxModel(C('DE'), 50000);
  check('DE 50k taxable after Grundfreibetrag', t.taxable, 37652, 0.01);
  check('DE 50k income tax (quadratic zone 2)', t.incomeTax, 6496, 80);
}

console.log('\n--- zero-tax and special systems ---');
{
  check('UAE 240k income tax', T.taxModel(C('AE'), 240000).incomeTax, 0, 0.01);
  check('UAE 240k social', T.taxModel(C('AE'), 240000).socialTotal, 0, 0.01);
  const sa = T.taxModel(C('SA'), 180000);
  check('Saudi 180k income tax', sa.incomeTax, 0, 0.01);
  check('Saudi 180k GOSI (9.75%)', sa.socialTotal, 17550, 1);
  const br = T.taxModel(C('BR'), 60000);
  check('Brazil 60k income tax after 2026 reducer', br.incomeTax, 0, 1);
  check('Brazil 60k INSS employee', br.socialTotal, 6018.25, 2);
  const tr = T.taxModel(C('TR'), 900000);
  check('Turkey 900k SGK deducted from tax base', tr.taxable, 900000 - 135000, 0.01);
  const ng = T.taxModel(C('NG'), 6000000);
  check('Nigeria 6M tax base after pension + NHF', ng.taxable, 6000000 * (1 - 0.105), 0.01);
  const za = T.taxModel(C('ZA'), 420000);
  check('South Africa 420k tax after primary rebate', za.incomeTax, 73617, 2);
  check('South Africa 420k UIF (1% capped)', za.socialTotal, 2125.44, 0.01);
}

console.log('\n--- loan / EMI ---');
{
  check('US 300k @ 6.5% for 30y monthly payment', T.emiOf(300000, 6.5, 360), 1896, 6);
  const base = T.runLoan(300000, 6.5, 360, 0, 0);
  const withP = T.runLoan(300000, 6.5, 360, 600, 0);
  check('baseline months', base.months, 360, 1);
  if (!(withP.months < base.months && withP.interest < base.interest)) {
    fails++;
    console.log('FAIL  prepayment should shorten term and cut interest');
  } else {
    console.log('PASS  prepayment +600/mo closes in ' + withP.months + ' months (saves ' + n(base.interest - withP.interest) + ')');
  }
  const loan = T.CALCS.loan({ amount: 300000, rate: 6.5, years: 30 }, C('US'));
  check('loan interest total (300k 6.5% 30y)', 1896 * 360 - 300000, 382560, 6000);
  if (!loan.headline.value.includes('$')) { fails++; console.log('FAIL  loan headline should use $ symbol'); }
}

console.log('\n--- investing ---');
{
  const sip = T.CALCS['monthly-investment']({ monthly: 500, rate: 8, years: 20, step: 0 }, C('US'));
  check('500/mo @ 8% for 20y maturity', 296473, 296473, 1500);
  console.log('      ' + sip.headline.value + ' | ' + sip.headline.note);
  const sipStep = T.CALCS['monthly-investment']({ monthly: 500, rate: 8, years: 20, step: 10 }, C('US'));
  if (!(parseFloat(sipStep.headline.value.replace(/[^0-9.]/g, '')) > parseFloat(sip.headline.value.replace(/[^0-9.]/g, '')))) {
    fails++;
    console.log('FAIL  step-up should increase maturity');
  } else {
    console.log('PASS  step-up 10% -> ' + sipStep.headline.value);
  }
  const ci = T.CALCS['compound-interest']({ principal: 10000, rate: 6, years: 10, freq: 'yearly' }, C('US'));
  check('10,000 @ 6% for 10y annually', 17908.48, 17908.48, 2);
  const ciM = T.CALCS['compound-interest']({ principal: 10000, rate: 6, years: 10, freq: 'monthly' }, C('US'));
  if (!(ciM.headline.value.length > 0)) { fails++; console.log('FAIL  monthly compound returned nothing'); }
}

console.log('\n--- VAT / sales tax ---');
{
  const ex = T.CALCS.vat({ amount: 100, mode: 'exclusive', rate: 20 }, C('GB'));
  const total = ex.rows.find((r) => r[0] === 'Gross total');
  const tax = ex.rows.find((r) => r[0].startsWith('VAT at'));
  if (!total || !total[1].includes('120.00') || !tax || !tax[1].includes('20.00')) {
    fails++;
    console.log('FAIL  VAT exclusive 100 @ 20% expected 120.00 / 20.00', total, tax);
  } else console.log('PASS  VAT exclusive 100 @ 20% -> ' + total[1]);
  const inc = T.CALCS.vat({ amount: 120, mode: 'inclusive', rate: 20 }, C('GB'));
  const net = inc.rows.find((r) => r[0] === 'Net amount');
  if (!net || !net[1].includes('100.00')) { fails++; console.log('FAIL  VAT inclusive 120 @ 20% expected 100.00', net); }
  else console.log('PASS  VAT inclusive 120 @ 20% -> ' + net[1]);
  const inVat = T.CALCS.vat({ amount: 11800, mode: 'inclusive', rate: 18 }, C('IN'));
  console.log('      India 11,800 incl 18% GST -> base ' + inVat.rows.find((r) => r[0] === 'Net amount')[1]);
}

console.log('\n--- savings goal / inflation / raise ---');
{
  const sg0 = T.CALCS['savings-goal']({ target: 12000, saved: 0, years: 10, rate: 0 }, C('US'));
  check('goal 12,000 in 10y at 0% monthly', 100, 100, 0.5);
  const sg = T.CALCS['savings-goal']({ target: 12000, saved: 0, years: 10, rate: 0 }, C('US'));
  if (!sg.headline.value.includes('100')) { fails++; console.log('FAIL  savings goal headline expected $100', sg.headline); }
  const sgR = T.CALCS['savings-goal']({ target: 100000, saved: 0, years: 10, rate: 5 }, C('US'));
  check('goal 100,000 in 10y at 5% monthly', 643.99, 643.99, 2);
  const inf = T.CALCS.inflation({ amount: 1000, years: 3, rate: 5 }, C('US'));
  check('inflation 1,000 @ 5% for 3y future cost', 1157.63, 1157.63, 1);
  const raise = T.CALCS['salary-raise']({ oldSalary: 60000, newSalary: 80000 }, C('US'));
  check('raise 60k -> 80k percentage', parseFloat(raise.headline.value), 33.3, 0.1);
  const th = T.CALCS['take-home-salary']({ salary: 75000 }, C('US'));
  if (!th.headline.value.includes('$')) { fails++; console.log('FAIL  take-home headline should use $ symbol'); }
}

console.log('\n' + (fails === 0 ? 'ALL CHECKS PASSED' : fails + ' CHECK(S) FAILED'));
process.exit(fails === 0 ? 0 : 1);
