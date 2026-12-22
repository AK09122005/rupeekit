/* MoneyKit calculator engine. Runs entirely in the browser — no server calls,
   no data leaves the page. Country rules are injected at build time from
   content/countries.mjs so the page and the build can never disagree. */

const COUNTRIES = __COUNTRIES__;
const DEFAULT_COUNTRY = __DEFAULT_COUNTRY__;
const BY_CODE = Object.fromEntries(COUNTRIES.map((c) => [c.code, c]));
let current = BY_CODE[DEFAULT_COUNTRY] || COUNTRIES[0];

/* ---------- formatting ---------- */
function money(c, n, digits = 0) {
  const v = Number.isFinite(Number(n)) ? Number(n) : 0;
  const s = Math.abs(v).toLocaleString(c.locale, { minimumFractionDigits: digits, maximumFractionDigits: digits });
  const sign = v < 0 ? '\u2212' : '';
  const gap = /^[A-Za-z\u0142]+$/.test(c.symbol) ? ' ' : '';
  return sign + c.symbol + gap + s;
}
const money2 = (c, n) => money(c, n, 2);
const pct = (n, d) => Number(n).toFixed(d === undefined ? (Math.abs(n) >= 10 ? 1 : 2) : d) + '%';
const yearsMonths = (m) => {
  const y = Math.floor(m / 12);
  const mo = m % 12;
  if (y === 0) return mo + (mo === 1 ? ' month' : ' months');
  return y + (y === 1 ? ' year' : ' years') + (mo ? ' ' + mo + ' mo' : '');
};

/* ---------- tax core ---------- */
function slabTax(taxable, brackets) {
  let tax = 0;
  let prev = 0;
  for (const [cap, rate] of brackets) {
    if (taxable > prev) tax += Math.max(0, Math.min(taxable, cap) - prev) * rate;
    prev = cap;
    if (taxable <= cap) break;
  }
  return tax;
}
function bandSum(amount, bands) {
  let total = 0;
  for (const [lo, hi, rate] of bands) {
    if (amount > lo) total += Math.max(0, Math.min(amount, hi) - lo) * rate;
  }
  return total;
}
function germanFormula(taxable, f) {
  const x = Math.floor(taxable);
  if (x <= f.grundfreibetrag) return 0;
  for (const z of f.zones) {
    if (x <= z.to) {
      if (z.type === 'linear') return Math.max(0, z.rate * x + z.offset);
      const y = (x - z.base) / z.scale;
      return Math.max(0, (z.a * y + z.b) * y + z.c);
    }
  }
  return 0;
}
function indiaTax(taxable, c) {
  let base = slabTax(taxable, c.brackets);
  if (taxable <= c.rebateLimit) {
    base = Math.max(0, base - Math.min(base, c.rebateMax));
  } else {
    const excess = taxable - c.rebateLimit;
    if (base > excess) base = excess;
  }
  let rate = 0;
  for (const [threshold, r] of c.surcharge || []) {
    if (taxable > threshold) rate = r;
  }
  let surcharge = base * rate;
  if (rate > 0) {
    const thresholds = [5000000, 10000000, 20000000, 50000000];
    for (const t of thresholds) {
      if (taxable > t) {
        const atT = (() => {
          let b = slabTax(t, c.brackets);
          let sr = 0;
          for (const [th, r] of c.surcharge || []) { if (t > th) sr = r; }
          return b + b * sr;
        })();
        const cap = atT + (taxable - t);
        if (base + surcharge > cap) surcharge = Math.max(0, cap - base);
      }
    }
  }
  const cess = (base + surcharge) * (c.cess || 0);
  return base + surcharge + cess;
}
function taxModel(c, gross) {
  gross = Math.max(0, Number(gross) || 0);
  let allowance = c.allowance || 0;
  if (c.allowanceTaper) {
    const over = Math.max(0, gross - c.allowanceTaper.threshold);
    allowance = Math.max(0, allowance - over * c.allowanceTaper.reducePerUnit);
  }
  const social = (c.social || []).map((s) => ({ name: s.name, amount: bandSum(gross, s.bands) }));
  const socialTotal = social.reduce((a, s) => a + s.amount, 0);
  // Some systems (Brazil, Turkey, Nigeria) let employees deduct social
  // contributions from taxable income before applying the tax bands.
  const taxable = Math.max(0, gross - (c.socialDeductible ? socialTotal : 0) - allowance);
  let incomeTax;
  if (c.special === 'india') incomeTax = indiaTax(taxable, c);
  else if (c.formula) {
    incomeTax = germanFormula(taxable, c.formula);
    if (c.credit) incomeTax = Math.max(0, incomeTax - c.credit);
  } else {
    incomeTax = slabTax(taxable, c.brackets);
    if (c.reducer) {
      const reducer = Math.min(incomeTax, Math.max(0, (c.reducer.phaseEnd - taxable) * c.reducer.factor));
      incomeTax = Math.max(0, incomeTax - reducer);
    }
    if (c.credit) incomeTax = Math.max(0, incomeTax - c.credit);
  }
  const total = incomeTax + socialTotal;
  const net = Math.max(0, gross - total);
  return {
    gross,
    allowance,
    taxable,
    incomeTax,
    social,
    socialTotal,
    total,
    net,
    effectiveRate: gross > 0 ? (incomeTax / gross) * 100 : 0,
    deductionRate: gross > 0 ? (total / gross) * 100 : 0,
  };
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
  let emi = emiOf(principal, annualRate, months);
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
  'take-home-salary'(v, c) {
    const t = taxModel(c, v.salary);
    const zero = t.total < 0.5;
    const rows = [
      ['Gross annual salary', money(c, t.gross)],
      ['Income tax', '\u2212 ' + money(c, t.incomeTax)],
      ...t.social.map((s) => [s.name, '\u2212 ' + money(c, s.amount)]),
      ['Total deductions', '\u2212 ' + money(c, t.total), 'total'],
      ['Annual take-home', money(c, t.net), 'total'],
      ['Monthly take-home', money(c, t.net / 12), 'strong'],
      ['Effective deduction rate', pct(t.deductionRate)],
    ];
    return {
      headline: {
        label: 'Monthly take-home',
        value: money(c, t.net / 12),
        note: zero
          ? money(c, t.net) + ' a year — no personal income tax or employee social contributions apply in ' + c.name + '.'
          : money(c, t.net) + ' a year after income tax and employee social contributions.',
      },
      rows,
      bars: [
        { label: 'In your hand', value: t.net, max: t.gross, cls: '' },
        { label: 'Income tax', value: t.incomeTax, max: t.gross, cls: 'alt' },
        { label: 'Social contributions', value: t.socialTotal, max: t.gross, cls: 'alt' },
      ],
    };
  },

  'income-tax'(v, c) {
    const t = taxModel(c, v.income);
    const rows = [['Gross annual income', money(c, t.gross)]];
    if (t.allowance > 0) rows.push([c.allowanceLabel || 'Standard allowance', '\u2212 ' + money(c, t.allowance)]);
    rows.push(['Taxable income', money(c, t.taxable)]);
    rows.push(['Income tax', money(c, t.incomeTax), 'strong']);
    t.social.forEach((s) => rows.push([s.name, money(c, s.amount)]));
    rows.push(['Total deductions', money(c, t.total), 'total']);
    rows.push(['Net annual income', money(c, t.net)]);
    rows.push(['Net monthly income', money(c, t.net / 12)]);
    rows.push(['Effective tax rate', pct(t.effectiveRate)]);
    return {
      headline: {
        label: 'Income tax',
        value: money(c, t.incomeTax),
        note: t.gross > 0
          ? 'Effective rate ' + pct(t.effectiveRate) + ' of gross income — ' + money(c, t.net) + ' left after income tax and social contributions.'
          : 'Enter an income above to calculate tax.',
      },
      rows,
      bars: [
        { label: 'You keep', value: t.net, max: t.gross, cls: '' },
        { label: 'Income tax', value: t.incomeTax, max: t.gross, cls: 'alt' },
        { label: 'Social contributions', value: t.socialTotal, max: t.gross, cls: 'alt' },
      ],
    };
  },

  'salary-raise'(v, c) {
    const hike = v.oldSalary > 0 ? ((v.newSalary - v.oldSalary) / v.oldSalary) * 100 : 0;
    const before = taxModel(c, v.oldSalary);
    const after = taxModel(c, v.newSalary);
    const monthlyDelta = (after.net - before.net) / 12;
    const realPct = before.net > 0 ? ((after.net - before.net) / before.net) * 100 : 0;
    return {
      headline: {
        label: 'Salary raise',
        value: pct(hike),
        note: 'Take-home changes ' + pct(realPct) + ', or ' + money(c, monthlyDelta) + ' more per month after tax.',
      },
      rows: [
        ['Current salary', money(c, v.oldSalary)],
        ['New salary', money(c, v.newSalary)],
        ['Increase', money(c, v.newSalary - v.oldSalary), 'total'],
        ['Raise percentage', pct(hike), 'strong'],
        ['Current monthly take-home', money(c, before.net / 12)],
        ['New monthly take-home', money(c, after.net / 12)],
        ['Extra per month', money(c, monthlyDelta), 'strong'],
        ['After-tax increase', pct(realPct)],
      ],
      bars: [
        { label: 'Current monthly net', value: before.net / 12, max: Math.max(after.net / 12, 1), cls: 'alt' },
        { label: 'New monthly net', value: after.net / 12, max: Math.max(after.net / 12, 1), cls: '' },
      ],
    };
  },

  loan(v, c) {
    const months = Math.max(1, Math.round(v.years * 12));
    const payment = emiOf(v.amount, v.rate, months);
    const total = payment * months;
    const interest = total - v.amount;
    const share = total > 0 ? (interest / total) * 100 : 0;
    return {
      headline: {
        label: 'Monthly payment',
        value: money(c, payment),
        note: money(c, interest) + ' of interest over ' + yearsMonths(months) + ' \u2014 ' + pct(share) + ' of everything you pay.',
      },
      rows: [
        ['Loan amount', money(c, v.amount)],
        ['Total interest', money(c, interest)],
        ['Total repayment', money(c, total), 'total'],
        ['Term', yearsMonths(months)],
        ['Interest as share of repayment', pct(share), 'strong'],
        ['Interest per day', money(c, interest / (months * 30))],
      ],
      bars: [
        { label: 'Principal', value: v.amount, max: total, cls: '' },
        { label: 'Interest', value: interest, max: total, cls: 'alt' },
      ],
    };
  },

  'loan-prepayment'(v, c) {
    const months = Math.max(1, Math.round(v.years * 12));
    const base = runLoan(v.amount, v.rate, months, 0, 0);
    const withPrepay = runLoan(v.amount, v.rate, months, v.extra, v.lump);
    const interestSaved = Math.max(0, base.interest - withPrepay.interest);
    const monthsSaved = Math.max(0, base.months - withPrepay.months);
    const extraPaid = v.lump + v.extra * withPrepay.months;
    return {
      headline: {
        label: 'Interest saved',
        value: money(c, interestSaved),
        note: 'Loan closes ' + yearsMonths(monthsSaved) + ' earlier \u2014 in ' + yearsMonths(withPrepay.months) + ' instead of ' + yearsMonths(base.months) + '.',
      },
      rows: [
        ['Current monthly payment', money(c, base.emi)],
        ['Interest without prepayment', money(c, base.interest)],
        ['Interest with prepayment', money(c, withPrepay.interest)],
        ['Interest saved', money(c, interestSaved), 'strong'],
        ['Time saved', yearsMonths(monthsSaved), 'strong'],
        ['Total extra paid', money(c, extraPaid)],
        ['Saving per unit prepaid', extraPaid > 0 ? pct((interestSaved / extraPaid) * 100) : '\u2014'],
      ],
      bars: [
        { label: 'Without prepayment', value: base.interest, max: Math.max(base.interest, 1), cls: 'alt' },
        { label: 'With prepayment', value: withPrepay.interest, max: Math.max(base.interest, 1), cls: '' },
      ],
    };
  },

  'monthly-investment'(v, c) {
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
      headline: {
        label: 'Maturity value',
        value: money(c, bal),
        note: 'On ' + money(c, invested) + ' invested you gain ' + money(c, gains) + ' \u2014 ' + (invested > 0 ? (bal / invested).toFixed(2) : '0') + '\u00D7 your money.',
      },
      rows: [
        ['Total invested', money(c, invested)],
        ['Estimated returns', money(c, gains), 'strong'],
        ['Maturity value', money(c, bal), 'total'],
        ['Wealth multiple', (invested > 0 ? bal / invested : 0).toFixed(2) + '\u00D7'],
        ['Gain per month of investing', money(c, gains / (years * 12))],
        ['Final yearly contribution', money(c, amt / (1 + v.step / 100))],
      ],
      bars: [
        { label: 'Invested', value: invested, max: Math.max(bal, 1), cls: 'alt' },
        { label: 'Returns', value: gains, max: Math.max(bal, 1), cls: '' },
      ],
    };
  },

  'compound-interest'(v, c) {
    const years = Math.max(0, v.years);
    const n = v.freq === 'monthly' ? 12 : v.freq === 'quarterly' ? 4 : 1;
    const maturity = v.principal * Math.pow(1 + v.rate / 100 / n, n * years);
    const interest = maturity - v.principal;
    const effYield = v.principal > 0 && years > 0 ? (Math.pow(maturity / v.principal, 1 / years) - 1) * 100 : 0;
    return {
      headline: {
        label: 'Maturity value',
        value: money(c, maturity),
        note: money(c, v.principal) + ' grows by ' + money(c, interest) + ' in interest over ' + years + (years === 1 ? ' year' : ' years') + '.',
      },
      rows: [
        ['Initial amount', money(c, v.principal)],
        ['Interest earned', money(c, interest), 'strong'],
        ['Maturity value', money(c, maturity), 'total'],
        ['Effective annual yield', pct(effYield), 'strong'],
        ['Growth multiple', v.principal > 0 ? (maturity / v.principal).toFixed(2) + '\u00D7' : '\u2014'],
        ['Interest as share of maturity', maturity > 0 ? pct((interest / maturity) * 100) : '0%'],
      ],
      bars: [
        { label: 'Principal', value: v.principal, max: Math.max(maturity, 1), cls: '' },
        { label: 'Interest', value: interest, max: Math.max(maturity, 1), cls: 'alt' },
      ],
    };
  },

  vat(v, c) {
    const rate = Math.max(0, v.rate) / 100;
    const base = v.mode === 'exclusive' ? v.amount : v.amount / (1 + rate);
    const tax = v.mode === 'exclusive' ? v.amount * rate : v.amount - base;
    const total = base + tax;
    const taxName = c.vat.name || 'VAT';
    const rateLabel = parseFloat((rate * 100).toFixed(2));
    return {
      headline: {
        label: v.mode === 'exclusive' ? 'Total with ' + taxName : 'Amount before ' + taxName,
        value: money2(c, v.mode === 'exclusive' ? total : base),
        note: taxName + ' at ' + rateLabel + '% is ' + money2(c, tax) + '.',
      },
      rows: [
        ['Net amount', money2(c, base)],
        [taxName + ' at ' + rateLabel + '%', money2(c, tax)],
        ['Gross total', money2(c, total), 'total'],
        ['Tax as share of total', total > 0 ? pct((tax / total) * 100) : '0%'],
      ],
      bars: [
        { label: 'Net amount', value: base, max: total, cls: '' },
        { label: taxName, value: tax, max: total, cls: 'alt' },
      ],
    };
  },

  'savings-goal'(v, c) {
    const years = Math.max(1, v.years);
    const months = Math.round(years * 12);
    const r = v.rate / 12 / 100;
    const saved = Math.max(0, v.saved);
    const target = Math.max(0, v.target);
    const growthSaved = saved * Math.pow(1 + r, months);
    const shortfall = Math.max(0, target - growthSaved);
    let monthly;
    if (r === 0) monthly = shortfall / months;
    else monthly = shortfall > 0 ? (shortfall * r) / (Math.pow(1 + r, months) - 1) : 0;
    const contributed = saved + monthly * months;
    return {
      headline: {
        label: 'Monthly saving needed',
        value: money(c, monthly),
        note: shortfall === 0
          ? 'Your existing savings already reach the goal at this return.'
          : 'Save ' + money(c, monthly) + ' a month for ' + yearsMonths(months) + ' to reach ' + money(c, target) + '.',
      },
      rows: [
        ['Savings goal', money(c, target)],
        ['Already saved', money(c, saved)],
        ['Existing savings grow to', money(c, growthSaved)],
        ['Return assumed', pct(v.rate)],
        ['Monthly saving needed', money(c, monthly), 'strong'],
        ['Total contributed', money(c, contributed)],
        ['Growth earned', money(c, Math.max(0, target - contributed)), 'total'],
      ],
      bars: [
        { label: 'Your money', value: Math.min(contributed, target), max: Math.max(target, 1), cls: 'alt' },
        { label: 'Growth', value: Math.max(0, target - contributed), max: Math.max(target, 1), cls: '' },
      ],
    };
  },

  inflation(v, c) {
    const years = Math.max(0, v.years);
    const r = Math.max(0, v.rate) / 100;
    const future = v.amount * Math.pow(1 + r, years);
    const power = v.amount / Math.pow(1 + r, years);
    const extra = future - v.amount;
    return {
      headline: {
        label: 'Future cost',
        value: money(c, future),
        note: money(c, v.amount) + ' today buys the same as ' + money(c, future) + ' in ' + years + (years === 1 ? ' year' : ' years') + ' at ' + pct(v.rate) + ' inflation.',
      },
      rows: [
        ['Amount today', money(c, v.amount)],
        ['Future cost', money(c, future), 'strong'],
        ['Extra needed', money(c, extra)],
        ['Purchasing power of today\u2019s money', money(c, power), 'total'],
        ['Loss of purchasing power', pct(r > 0 ? (1 - 1 / Math.pow(1 + r, years)) * 100 : 0)],
        ['Price increase in total', pct(v.amount > 0 ? (extra / v.amount) * 100 : 0)],
      ],
      bars: [
        { label: 'Today\u2019s price', value: v.amount, max: Math.max(future, 1), cls: '' },
        { label: 'Future price', value: future, max: Math.max(future, 1), cls: 'alt' },
      ],
    };
  },
};

/* ---------- field defaults ---------- */
function fieldDefault(f, c) {
  if (f.id === 'rate' && c.vat && f.suffix === '%' && document.querySelector('[data-calc="vat"]')) return c.vat.default;
  if (f.defaultKey && c.defaults && c.defaults[f.defaultKey] != null) return c.defaults[f.defaultKey];
  return f.default;
}

/* ---------- rendering ---------- */
function esc(s) {
  return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}
function readValues(form) {
  const v = {};
  form.querySelectorAll('[data-field]').forEach((el) => {
    const key = el.getAttribute('data-field');
    const raw = String(el.value).trim();
    v[key] = el.type === 'number' ? (raw === '' ? 0 : Number(raw)) : raw;
  });
  return v;
}
function render(out, result) {
  const rows = result.rows
    .map(([label, value, cls]) => '<div class="calc-row ' + (cls || '') + '"><dt>' + esc(label) + '</dt><dd>' + esc(value) + '</dd></div>')
    .join('');
  const bars = (result.bars || [])
    .map((b) => {
      const width = b.max > 0 ? Math.min(100, Math.max(0, (b.value / b.max) * 100)) : 0;
      return (
        '<div class="calc-bar"><div class="calc-bar-label"><span>' + esc(b.label) + '</span><span>' + Math.round(width) +
        '%</span></div><div class="calc-bar-track"><div class="calc-bar-fill ' + (b.cls || '') +
        '" style="width:' + width.toFixed(1) + '%"></div></div></div>'
      );
    })
    .join('');
  out.innerHTML =
    '<span class="mono">' + esc(result.headline.label) + '</span>' +
    '<p class="calc-headline">' + esc(result.headline.value) + '</p>' +
    '<p class="calc-headline-note">' + esc(result.headline.note || '') + '</p>' +
    bars +
    '<dl class="calc-rows">' + rows + '</dl>' +
    '<p class="calc-result-foot">Computed in your browser. Nothing is sent anywhere.</p>';
}

function currentCalc() {
  const page = document.querySelector('[data-calc]');
  if (!page) return null;
  return { page, slug: page.getAttribute('data-calc'), out: document.getElementById('calc-output') };
}

function runCalc() {
  const info = currentCalc();
  if (!info || !info.out) return;
  const fn = CALCS[info.slug];
  if (!fn) return;
  try {
    render(info.out, fn(readValues(info.page), current));
  } catch (e) {
    info.out.innerHTML = '<p class="calc-result-foot">Check the numbers above.</p>';
  }
}

function resetFields() {
  const form = document.querySelector('[data-calc]');
  if (!form) return;
  form.querySelectorAll('[data-field]').forEach((el) => {
    const key = el.getAttribute('data-field');
    const def = form.querySelector('[data-field="' + key + '"]');
    if (!def) return;
    if (el.tagName === 'SELECT') {
      if (el.hasAttribute('data-default-current')) {
        // mode selects stay as the user left them only on first load; on country
        // change we keep the mode and only currency-dependent numbers change.
        return;
      }
      return;
    }
    const fieldDef = JSON.parse(el.getAttribute('data-def') || '{}');
    if (!fieldDef) return;
    const val = fieldDefault(fieldDef, current);
    if (val !== undefined && val !== null) el.value = val;
  });
}

/* ---------- country UI ---------- */
function renderRules(c) {
  const el = document.getElementById('country-rules');
  if (!el) return;
  const rows = [];
  if (c.formula) {
    rows.push(
      '<div class="calc-table-wrap"><table class="calc-table"><thead><tr><th>Official formula</th><th>Detail</th></tr></thead><tbody>' +
      '<tr><td>Method</td><td>Continuous formula on taxable income above the allowance</td></tr>' +
      '<tr><td>Tax-free allowance</td><td class="numeric">' + esc(money(c, c.allowance || 0)) + '</td></tr>' +
      '<tr><td>Formula</td><td>' + esc(c.formulaNote || 'Applied exactly as published') + '</td></tr>' +
      '</tbody></table></div>'
    );
  } else {
    const bands = (c.brackets || []).map(([cap, rate], i) => {
      const prev = i === 0 ? 0 : c.brackets[i - 1][0];
      const band = cap >= 1e14 ? 'Above ' + money(c, prev) : money(c, prev) + ' \u2013 ' + money(c, cap);
      return '<tr><td>' + esc(band) + '</td><td class="numeric">' + (rate * 100).toFixed(rate * 100 % 1 ? 2 : 0) + '%</td></tr>';
    }).join('');
    rows.push(
      '<div class="calc-table-wrap"><table class="calc-table"><thead><tr><th>Taxable income band (' + esc(c.taxYear) + ')</th><th class="numeric">Rate</th></tr></thead><tbody>' + bands + '</tbody></table></div>'
    );
  }
  const socials = (c.social || []).length
    ? '<div class="calc-table-wrap"><table class="calc-table"><thead><tr><th>Employee contribution</th><th>Applied on</th></tr></thead><tbody>' +
      c.social.map((s) => {
        const parts = s.bands.map(([lo, hi, rate]) => (lo > 0 ? money(c, lo) + ' \u2013 ' : 'up to ') + (hi >= 1e14 ? 'no cap' : money(c, hi)) + ' at ' + (rate * 100).toFixed(2).replace(/\.?0+$/, '') + '%').join('; ');
        return '<tr><td>' + esc(s.name) + '</td><td>' + esc(parts) + '</td></tr>';
      }).join('') + '</tbody></table></div>'
    : '<p>No employee social contributions apply for ' + esc(c.name) + ' in this model.</p>';
  const facts =
    '<dl class="calc-rows country-facts">' +
    '<div class="calc-row"><dt>Country</dt><dd>' + esc(c.name) + '</dd></div>' +
    '<div class="calc-row"><dt>Tax year</dt><dd>' + esc(c.taxYear) + '</dd></div>' +
    '<div class="calc-row"><dt>Currency</dt><dd>' + esc(c.currency + ' (' + c.symbol + ')') + '</dd></div>' +
    '<div class="calc-row"><dt>' + esc(c.allowanceLabel || 'Standard allowance') + '</dt><dd>' + esc(money(c, c.allowance || 0)) + '</dd></div>' +
    (c.credit ? '<div class="calc-row"><dt>Tax credit / rebate</dt><dd>' + esc(money(c, c.credit)) + '</dd></div>' : '') +
    '<div class="calc-row"><dt>' + esc(c.vat.name) + ' standard rate</dt><dd>' + esc(c.vat.default + '%') + '</dd></div>' +
    '</dl>';
  el.innerHTML =
    facts +
    '<h3 style="margin-top:26px">Income tax bands</h3>' + rows +
    '<h3>Employee social contributions</h3>' + socials +
    '<p class="country-caveats"><strong>Note:</strong> ' + esc(c.caveats || 'National-level estimate only.') + '</p>' +
    (c.sources && c.sources.length ? '<p class="country-caveats"><strong>Sources:</strong> ' + c.sources.map((u) => '<a href="' + esc(u) + '" rel="nofollow noopener" target="_blank">' + esc(u.replace(/^https?:\/\/(www\.)?/, '').split('/')[0]) + '</a>').join(' · ') + '</p>' : '');
}

function applyCountry(code, opts = {}) {
  const c = BY_CODE[code] || BY_CODE[DEFAULT_COUNTRY] || COUNTRIES[0];
  current = c;
  try { localStorage.setItem('mk_country', c.code); } catch (e) { /* private mode */ }

  document.querySelectorAll('[data-country-select]').forEach((sel) => { sel.value = c.code; });
  document.querySelectorAll('[data-country-name]').forEach((el) => { el.textContent = c.name; });
  document.querySelectorAll('[data-country-currency]').forEach((el) => { el.textContent = c.currency + ' (' + c.symbol + ')'; });
  document.querySelectorAll('[data-country-tax-year]').forEach((el) => { el.textContent = c.taxYear; });
  document.querySelectorAll('[data-country-vat-name]').forEach((el) => { el.textContent = c.vat.name; });
  document.querySelectorAll('[data-country-caveat]').forEach((el) => { el.textContent = c.caveats || ''; });
  document.querySelectorAll('[data-currency-symbol]').forEach((el) => { el.textContent = c.symbol; });
  document.querySelectorAll('[data-country-pick]').forEach((el) => {
    el.classList.toggle('active', el.getAttribute('data-country-pick') === c.code);
    el.setAttribute('aria-pressed', el.getAttribute('data-country-pick') === c.code ? 'true' : 'false');
  });

  renderRules(c);
  if (opts.reset !== false) resetFields();
  runCalc();

  if (opts.url !== false) {
    try {
      const u = new URL(location.href);
      u.searchParams.set('c', c.code);
      history.replaceState(null, '', u.toString());
    } catch (e) { /* ignore */ }
  }
}

function detectCountry() {
  try {
    const q = new URLSearchParams(location.search).get('c');
    if (q) {
      const qc = q.toUpperCase() === 'UK' ? 'GB' : q.toUpperCase();
      if (BY_CODE[qc]) return qc;
    }
  } catch (e) { /* ignore */ }
  try {
    const s = localStorage.getItem('mk_country');
    if (s && BY_CODE[s]) return s;
  } catch (e) { /* ignore */ }
  const langs = navigator.languages && navigator.languages.length ? navigator.languages : [navigator.language || ''];
  for (const l of langs) {
    const region = String(l).split(/[-_]/)[1];
    if (region) {
      const r = region.toUpperCase() === 'UK' ? 'GB' : region.toUpperCase();
      if (BY_CODE[r]) return r;
    }
  }
  return DEFAULT_COUNTRY;
}

function initCountry() {
  const select = document.querySelector('[data-country-select]');
  if (select) {
    select.addEventListener('change', () => applyCountry(select.value));
  }
  document.querySelectorAll('[data-country-pick]').forEach((el) => {
    el.addEventListener('click', (ev) => {
      ev.preventDefault();
      applyCountry(el.getAttribute('data-country-pick'));
      const target = document.getElementById('calculators');
      if (el.getAttribute('data-scroll') === '1' && target) target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
  });
  applyCountry(detectCountry(), { url: false });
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

function boot() {
  initCountry();
  initMenu();
}

if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
else boot();
