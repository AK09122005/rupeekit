/* RupeeKit calculator engine. Runs entirely in the browser — no server calls,
   no data leaves the page. Tax rules are injected at build time from
   content/tax-rules.mjs so the page and the build can never disagree. */

const RULES = __RULES__;

/* ---------- formatting ---------- */
const inr = (n) => '\u20B9' + Math.round(n).toLocaleString('en-IN');
const inr2 = (n) => '\u20B9' + Number(n).toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const pct = (n) => Number(n).toFixed(n >= 10 ? 1 : 2) + '%';
const short = (n) => {
  if (n >= 10000000) return '\u20B9' + (n / 10000000).toFixed(2) + ' Cr';
  if (n >= 100000) return '\u20B9' + (n / 100000).toFixed(2) + ' L';
  return inr(n);
};
const yearsMonths = (m) => {
  const y = Math.floor(m / 12);
  const mo = m % 12;
  if (y === 0) return mo + ' months';
  return y + (y === 1 ? ' year' : ' years') + (mo ? ' ' + mo + ' mo' : '');
};

/* ---------- tax core (mirrors content/tax-rules.mjs) ---------- */
function slabTax(taxable, slabs) {
  let tax = 0;
  let prev = 0;
  for (const [cap, rate] of slabs) {
    if (taxable > prev) tax += (Math.min(taxable, cap) - prev) * rate;
    prev = cap;
    if (taxable <= cap) break;
  }
  return tax;
}
function surchargeRate(taxable, table) {
  for (const [cap, rate] of table) if (taxable <= cap) return rate;
  return 0;
}
function taxAtTotal(taxable, slabs, cfg) {
  let base = slabTax(taxable, slabs);
  if (taxable <= cfg.rebateIncomeLimit) base = Math.max(0, base - Math.min(base, cfg.rebateMax));
  return base + base * surchargeRate(taxable, cfg.surcharge);
}
function incomeTax(taxableIncome, regime, ageBand) {
  const taxable = Math.max(0, Math.round(taxableIncome));
  const isNew = regime === 'new';
  const cfg = isNew ? RULES.newRegime : RULES.oldRegime;
  const slabs = isNew
    ? cfg.slabs
    : ageBand === '60to80'
      ? cfg.slabs60to80
      : ageBand === '80plus'
        ? cfg.slabs80plus
        : cfg.slabsBelow60;

  let base = slabTax(taxable, slabs);
  let rebate = 0;
  if (taxable <= cfg.rebateIncomeLimit) {
    rebate = Math.min(base, cfg.rebateMax);
  } else if (isNew) {
    const excess = taxable - cfg.rebateIncomeLimit;
    if (base > excess) base = excess;
  }

  const afterRebate = Math.max(0, base - rebate);
  const rate = surchargeRate(taxable, cfg.surcharge);
  let surcharge = afterRebate * rate;
  if (rate > 0) {
    for (const t of [5000000, 10000000, 20000000, 50000000]) {
      if (taxable > t) {
        const cap = taxAtTotal(t, slabs, cfg) + (taxable - t);
        if (afterRebate + surcharge > cap) surcharge = Math.max(0, cap - afterRebate);
      }
    }
  }
  const cess = (afterRebate + surcharge) * RULES.cess;
  return {
    taxable,
    base: Math.round(base),
    rebate: Math.round(rebate),
    surcharge: Math.round(surcharge),
    cess: Math.round(cess),
    total: Math.round(afterRebate + surcharge + cess),
  };
}

/* ---------- shared salary model ---------- */
function pfAnnual(basicAnnual, mode) {
  const monthly = mode === 'full' ? basicAnnual / 12 : Math.min(basicAnnual / 12, RULES.epfWageCeiling);
  return Math.round(monthly * RULES.epfRate * 12);
}
function salaryModel(ctc, basicPct, city, ptax, pfBase) {
  const basic = (ctc * basicPct) / 100;
  const hra = basic * (city === 'metro' ? 0.5 : 0.4);
  const epf = pfAnnual(basic, pfBase);
  const gratuity = basic * RULES.gratuityRateOfBasic;
  const gross = ctc - epf - gratuity;
  const special = gross - basic - hra;
  const taxable = Math.max(0, gross - RULES.newRegime.standardDeduction);
  const tax = incomeTax(taxable, 'new');
  const takeHome = gross - epf - ptax - tax.total;
  return { basic, hra, epf, gratuity, gross, special, taxable, tax, takeHome };
}

/* ---------- loan helpers ---------- */
function emiOf(principal, annualRate, months) {
  const r = annualRate / 12 / 100;
  if (r === 0) return principal / months;
  const f = Math.pow(1 + r, months);
  return (principal * r * f) / (f - 1);
}
function runLoan(principal, annualRate, months, extra, lump) {
  const r = annualRate / 12 / 100;
  let bal = Math.max(0, principal - (lump || 0));
  const emi = emiOf(principal, annualRate, months);
  let interest = 0;
  let m = 0;
  while (bal > 0.5 && m < 1200) {
    const i = bal * r;
    let pay = emi + (extra || 0);
    if (pay <= i) break;
    if (pay > bal + i) pay = bal + i;
    interest += i;
    bal = bal + i - pay;
    m++;
  }
  return { emi, interest, months: m };
}

/* ---------- calculators ---------- */
const CALCS = {
  'in-hand-salary'(v) {
    const m = salaryModel(v.ctc, Number(v.basicPct), v.city, v.ptax, v.pfBase);
    return {
      headline: { label: 'Monthly take-home', value: inr(m.takeHome / 12), note: inr(m.takeHome) + ' a year after PF, professional tax and income tax.' },
      rows: [
        ['Annual CTC', inr(v.ctc)],
        ['Basic salary', inr(m.basic)],
        ['HRA', inr(m.hra)],
        ['Special allowance', inr(m.special)],
        ['Employer EPF', '\u2212 ' + inr(m.epf)],
        ['Gratuity provision', '\u2212 ' + inr(m.gratuity)],
        ['Gross salary', inr(m.gross), 'total'],
        ['Your EPF', '\u2212 ' + inr(m.epf)],
        ['Professional tax', '\u2212 ' + inr(v.ptax)],
        ['Income tax (new regime)', '\u2212 ' + inr(m.tax.total)],
        ['Annual take-home', inr(m.takeHome), 'total'],
        ['Monthly take-home', inr(m.takeHome / 12), 'strong'],
      ],
      bars: [
        { label: 'In your hand', value: m.takeHome, max: v.ctc, cls: '' },
        { label: 'PF (yours + employer)', value: m.epf * 2, max: v.ctc, cls: 'alt' },
        { label: 'Tax + professional tax', value: m.tax.total + v.ptax, max: v.ctc, cls: 'alt' },
      ],
    };
  },

  'income-tax'(v) {
    const salary = v.salary === 'yes';
    const std = salary ? RULES.newRegime.standardDeduction : 0;
    const newTaxable = Math.max(0, v.income - std);
    const tNew = incomeTax(newTaxable, 'new');

    const d80c = Math.min(v.d80c, RULES.oldRegime.deductionCap80C);
    const d80d = Math.min(v.d80d, RULES.oldRegime.deductionCap80D);
    const d80ccd = Math.min(v.d80ccd, RULES.oldRegime.deductionCap80CCD1B);
    const hloan = Math.min(v.hloan, RULES.oldRegime.homeLoanInterestCap);
    const oldStd = salary ? RULES.oldRegime.standardDeduction : 0;
    const oldTaxable = Math.max(0, v.income - oldStd - d80c - d80d - d80ccd - hloan);
    const tOld = incomeTax(oldTaxable, 'old', v.age);

    const better = tNew.total <= tOld.total ? 'new' : 'old';
    const saving = Math.abs(tNew.total - tOld.total);
    const best = Math.min(tNew.total, tOld.total);
    const effRate = v.income > 0 ? (best / v.income) * 100 : 0;

    return {
      headline: {
        label: 'Lower tax \u2014 ' + (better === 'new' ? 'new regime' : 'old regime'),
        value: inr(best),
        note: saving > 0 ? 'You save ' + inr(saving) + ' by choosing the ' + better + ' regime.' : 'Both regimes produce the same tax on this income.',
      },
      rows: [
        ['Taxable income \u2014 new regime', inr(newTaxable)],
        ['Tax \u2014 new regime', inr(tNew.total), better === 'new' ? 'strong' : ''],
        ['Taxable income \u2014 old regime', inr(oldTaxable)],
        ['Total old-regime deductions', inr(d80c + d80d + d80ccd + hloan + oldStd)],
        ['Tax \u2014 old regime', inr(tOld.total), better === 'old' ? 'strong' : ''],
        ['You save', inr(saving)],
        ['Effective tax rate', pct(effRate)],
        ['Monthly outgo', inr(best / 12)],
      ],
      bars: [
        { label: 'New regime', value: tNew.total, max: Math.max(tNew.total, tOld.total, 1), cls: '' },
        { label: 'Old regime', value: tOld.total, max: Math.max(tNew.total, tOld.total, 1), cls: 'alt' },
      ],
    };
  },

  'hra-exemption'(v) {
    const rule1 = v.hra;
    const rule2 = Math.max(0, v.rent - 0.1 * v.basic);
    const rule3 = v.basic * (v.city === 'metro' ? 0.5 : 0.4);
    const exempt = Math.max(0, Math.min(rule1, rule2, rule3));
    const taxable = Math.max(0, v.hra - exempt);
    const binding = exempt === rule1 ? 'actual HRA received' : exempt === rule2 ? 'rent minus 10% of basic' : 'the city limit';

    return {
      headline: { label: 'HRA exemption', value: inr(exempt), note: 'Limited by ' + binding + '. Taxable HRA: ' + inr(taxable) + '.' },
      rows: [
        ['Rule 1 \u2014 HRA received', inr(rule1)],
        ['Rule 2 \u2014 rent minus 10% of basic', inr(rule2)],
        ['Rule 3 \u2014 ' + (v.city === 'metro' ? '50%' : '40%') + ' of basic', inr(rule3)],
        ['Exempt (lowest of the three)', inr(exempt), 'strong'],
        ['Taxable HRA', inr(taxable)],
        ['Monthly exemption', inr(exempt / 12)],
      ],
      bars: [
        { label: 'Exempt', value: exempt, max: Math.max(rule1, 1), cls: '' },
        { label: 'Taxable', value: taxable, max: Math.max(rule1, 1), cls: 'alt' },
      ],
    };
  },

  'salary-hike'(v) {
    const hike = v.oldCtc > 0 ? ((v.newCtc - v.oldCtc) / v.oldCtc) * 100 : 0;
    const before = salaryModel(v.oldCtc, Number(v.basicPct), 'metro', RULES.professionalTaxDefault, 'capped');
    const after = salaryModel(v.newCtc, Number(v.basicPct), 'metro', RULES.professionalTaxDefault, 'capped');
    const monthlyDelta = (after.takeHome - before.takeHome) / 12;
    const realPct = before.takeHome > 0 ? ((after.takeHome - before.takeHome) / before.takeHome) * 100 : 0;

    return {
      headline: { label: 'Hike', value: pct(hike), note: 'Take-home rises ' + pct(realPct) + ', or ' + inr(monthlyDelta) + ' more per month.' },
      rows: [
        ['Current CTC', inr(v.oldCtc)],
        ['New CTC', inr(v.newCtc)],
        ['Absolute increase', inr(v.newCtc - v.oldCtc), 'total'],
        ['Hike percentage', pct(hike), 'strong'],
        ['Current monthly take-home', inr(before.takeHome / 12)],
        ['New monthly take-home', inr(after.takeHome / 12)],
        ['Extra per month', inr(monthlyDelta), 'strong'],
        ['Real increase in take-home', pct(realPct)],
      ],
      bars: [
        { label: 'Current', value: before.takeHome / 12, max: Math.max(after.takeHome / 12, 1), cls: 'alt' },
        { label: 'New', value: after.takeHome / 12, max: Math.max(after.takeHome / 12, 1), cls: '' },
      ],
    };
  },

  emi(v) {
    const months = Math.max(1, Math.round(v.years * 12));
    const emi = emiOf(v.amount, v.rate, months);
    const total = emi * months;
    const interest = total - v.amount;
    const share = total > 0 ? (interest / total) * 100 : 0;

    return {
      headline: { label: 'Monthly EMI', value: inr(emi), note: inr(interest) + ' of interest over ' + yearsMonths(months) + ' \u2014 ' + pct(share) + ' of everything you pay.' },
      rows: [
        ['Loan amount', inr(v.amount)],
        ['Total interest', inr(interest)],
        ['Total repayment', inr(total), 'total'],
        ['Tenure', yearsMonths(months)],
        ['Interest as share of repayment', pct(share), 'strong'],
        ['Interest per day', inr(interest / (months * 30))],
      ],
      bars: [
        { label: 'Principal', value: v.amount, max: total, cls: '' },
        { label: 'Interest', value: interest, max: total, cls: 'alt' },
      ],
    };
  },

  'home-loan-prepayment'(v) {
    const months = Math.max(1, Math.round(v.years * 12));
    const base = runLoan(v.amount, v.rate, months, 0, 0);
    const withPrepay = runLoan(v.amount, v.rate, months, v.extra, v.lump);
    const interestSaved = Math.max(0, base.interest - withPrepay.interest);
    const monthsSaved = Math.max(0, base.months - withPrepay.months);

    return {
      headline: { label: 'Interest saved', value: inr(interestSaved), note: 'Loan closes ' + yearsMonths(monthsSaved) + ' earlier \u2014 in ' + yearsMonths(withPrepay.months) + ' instead of ' + yearsMonths(base.months) + '.' },
      rows: [
        ['Current EMI', inr(base.emi)],
        ['Interest without prepayment', inr(base.interest)],
        ['Interest with prepayment', inr(withPrepay.interest)],
        ['Interest saved', inr(interestSaved), 'strong'],
        ['Time saved', yearsMonths(monthsSaved), 'strong'],
        ['Total extra paid', inr(v.lump + v.extra * withPrepay.months)],
        ['Return on each prepaid rupee', interestSaved > 0 && (v.lump + v.extra * withPrepay.months) > 0 ? pct((interestSaved / (v.lump + v.extra * withPrepay.months)) * 100) : '\u2014'],
      ],
      bars: [
        { label: 'Without prepayment', value: base.interest, max: Math.max(base.interest, 1), cls: 'alt' },
        { label: 'With prepayment', value: withPrepay.interest, max: Math.max(base.interest, 1), cls: '' },
      ],
    };
  },

  sip(v) {
    const r = v.rate / 12 / 100;
    const years = Math.max(1, Math.round(v.years));
    let bal = 0;
    let invested = 0;
    let amt = v.monthly;
    for (let y = 0; y < years; y++) {
      for (let m = 0; m < 12; m++) {
        bal = (bal + amt) * (1 + r);
        invested += amt;
      }
      amt *= 1 + v.step / 100;
    }
    const gains = bal - invested;

    return {
      headline: { label: 'Maturity value', value: short(bal), note: 'On ' + short(invested) + ' invested, you gain ' + short(gains) + ' \u2014 ' + (invested > 0 ? (gains / invested).toFixed(2) : 0) + '\u00D7 your money.' },
      rows: [
        ['Total invested', inr(invested)],
        ['Estimated returns', inr(gains), 'strong'],
        ['Maturity value', inr(bal), 'total'],
        ['Wealth multiple', (invested > 0 ? (bal / invested).toFixed(2) : '0') + '\u00D7'],
        ['Monthly gain at maturity', inr(gains / (years * 12))],
        ['Final yearly instalment', inr(amt / (1 + v.step / 100))],
      ],
      bars: [
        { label: 'Invested', value: invested, max: Math.max(bal, 1), cls: 'alt' },
        { label: 'Returns', value: gains, max: Math.max(bal, 1), cls: '' },
      ],
    };
  },

  fd(v) {
    const years = Math.max(1, Math.round(v.years));
    const maturity = v.principal * Math.pow(1 + v.rate / 100 / 4, 4 * years);
    const interest = maturity - v.principal;
    const effYield = (Math.pow(maturity / v.principal, 1 / years) - 1) * 100;
    const tax = (interest * v.slab) / 100;
    const postTax = maturity - tax;

    return {
      headline: { label: 'Maturity value', value: inr(maturity), note: 'Interest of ' + inr(interest) + ', of which ' + inr(tax) + ' goes to tax at your slab. You keep ' + inr(postTax) + '.' },
      rows: [
        ['Deposit', inr(v.principal)],
        ['Interest earned', inr(interest)],
        ['Maturity value', inr(maturity), 'total'],
        ['Effective annual yield', pct(effYield), 'strong'],
        ['Tax at your slab', '\u2212 ' + inr(tax)],
        ['Post-tax maturity', inr(postTax), 'total'],
        ['Post-tax yield', pct((Math.pow(postTax / v.principal, 1 / years) - 1) * 100)],
      ],
      bars: [
        { label: 'Principal', value: v.principal, max: maturity, cls: '' },
        { label: 'Interest', value: interest, max: maturity, cls: 'alt' },
      ],
    };
  },

  gratuity(v) {
    const counted = v.years + (v.months > 6 ? 1 : 0);
    const amount = (15 / 26) * v.basic * counted;
    const exempt = Math.min(amount, 2000000);
    const taxable = Math.max(0, amount - 2000000);

    return {
      headline: { label: 'Gratuity payable', value: inr(amount), note: counted + ' years counted for ' + inr(v.basic) + ' monthly basic + DA.' },
      rows: [
        ['Years counted', counted + ' years'],
        ['Monthly basic + DA', inr(v.basic)],
        ['Gratuity', inr(amount), 'strong'],
        ['Tax-exempt portion', inr(exempt)],
        ['Taxable portion', inr(taxable)],
        ['Employer provision per year', inr(v.basic * 12 * RULES.gratuityRateOfBasic)],
      ],
    };
  },

  gst(v) {
    const rate = Number(v.rate) / 100;
    const base = v.mode === 'exclusive' ? v.amount : v.amount / (1 + rate);
    const gst = v.mode === 'exclusive' ? v.amount * rate : v.amount - base;
    const total = base + gst;
    const intra = v.supply === 'intra';

    return {
      headline: { label: v.mode === 'exclusive' ? 'Total with GST' : 'Price before GST', value: inr2(v.mode === 'exclusive' ? total : base), note: 'GST at ' + (rate * 100) + '% is ' + inr2(gst) + '.' },
      rows: [
        ['Base amount', inr2(base)],
        intra ? ['CGST at ' + rate * 50 + '%', inr2(gst / 2)] : ['IGST at ' + rate * 100 + '%', inr2(gst)],
        intra ? ['SGST at ' + rate * 50 + '%', inr2(gst / 2)] : ['', ''],
        ['Total GST', inr2(gst), 'total'],
        ['Invoice total', inr2(total), 'strong'],
      ].filter((r) => r[0]),
      bars: [
        { label: 'Base', value: base, max: total, cls: '' },
        { label: 'GST', value: gst, max: total, cls: 'alt' },
      ],
    };
  },
};

/* ---------- rendering ---------- */
function readValues(form) {
  const v = {};
  form.querySelectorAll('[data-field]').forEach((el) => {
    const key = el.getAttribute('data-field');
    const raw = el.value.trim();
    v[key] = el.type === 'number' ? (raw === '' ? 0 : Number(raw)) : raw;
  });
  return v;
}

function render(out, result) {
  const rows = result.rows
    .map(([label, value, cls]) => '<div class="calc-row ' + (cls || '') + '"><dt>' + label + '</dt><dd>' + value + '</dd></div>')
    .join('');

  const bars = (result.bars || [])
    .map((b) => {
      const width = b.max > 0 ? Math.min(100, (b.value / b.max) * 100) : 0;
      return (
        '<div class="calc-bar"><div class="calc-bar-label"><span>' +
        b.label +
        '</span><span>' +
        Math.round(width) +
        '%</span></div><div class="calc-bar-track"><div class="calc-bar-fill ' +
        (b.cls || '') +
        '" style="width:' +
        width.toFixed(1) +
        '%"></div></div></div>'
      );
    })
    .join('');

  out.innerHTML =
    '<span class="mono">' +
    result.headline.label +
    '</span><p class="calc-headline">' +
    result.headline.value +
    '</p><p class="calc-headline-note">' +
    (result.headline.note || '') +
    '</p>' +
    bars +
    '<dl class="calc-rows">' +
    rows +
    '</dl>' +
    '<p class="calc-result-foot">Computed in your browser. Nothing is sent anywhere.</p>';
}

function initCalc() {
  const page = document.querySelector('[data-calc]');
  if (!page) return;
  const slug = page.getAttribute('data-calc');
  const fn = CALCS[slug];
  const out = document.getElementById('calc-output');
  if (!fn || !out) return;

  const run = () => {
    try {
      render(out, fn(readValues(page)));
    } catch (e) {
      out.innerHTML = '<p class="calc-result-foot">Check the numbers above.</p>';
    }
  };
  page.addEventListener('input', run);
  page.addEventListener('change', run);
  run();
}

/* ---------- mobile nav ---------- */
function initMenu() {
  const btn = document.querySelector('[data-menu-toggle]');
  const nav = document.getElementById('mobile-nav');
  if (!btn || !nav) return;
  btn.addEventListener('click', () => {
    const open = nav.hasAttribute('hidden');
    if (open) nav.removeAttribute('hidden');
    else nav.setAttribute('hidden', '');
    btn.setAttribute('aria-expanded', String(open));
  });
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', () => {
    initCalc();
    initMenu();
  });
} else {
  initCalc();
  initMenu();
}
