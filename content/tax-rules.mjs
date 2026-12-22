// Income tax rules for individuals below 60, resident.
// Source: Income Tax Department e-filing portal, "Tax slabs for AY 2026-27",
// page last reviewed 09-Jul-2026. Slabs are [upper bound, marginal rate].
// Anything that changes every Budget lives here and nowhere else.

export const RULES = {
  label: 'FY 2025-26 (AY 2026-27)',

  newRegime: {
    slabs: [
      [400000, 0],
      [800000, 0.05],
      [1200000, 0.1],
      [1600000, 0.15],
      [2000000, 0.2],
      [2400000, 0.25],
      [Infinity, 0.3],
    ],
    standardDeduction: 75000,
    rebateIncomeLimit: 1200000,
    rebateMax: 60000,
    surcharge: [
      [5000000, 0],
      [10000000, 0.1],
      [20000000, 0.15],
      [50000000, 0.25],
      [Infinity, 0.25],
    ],
  },

  oldRegime: {
    slabsBelow60: [
      [250000, 0],
      [500000, 0.05],
      [1000000, 0.2],
      [Infinity, 0.3],
    ],
    slabs60to80: [
      [300000, 0],
      [500000, 0.05],
      [1000000, 0.2],
      [Infinity, 0.3],
    ],
    slabs80plus: [
      [500000, 0],
      [1000000, 0.2],
      [Infinity, 0.3],
    ],
    standardDeduction: 50000,
    rebateIncomeLimit: 500000,
    rebateMax: 12500,
    surcharge: [
      [5000000, 0],
      [10000000, 0.1],
      [20000000, 0.15],
      [50000000, 0.25],
      [Infinity, 0.37],
    ],
    deductionCap80C: 150000,
    deductionCap80CCD1B: 50000,
    deductionCap80D: 100000,
    homeLoanInterestCap: 200000,
  },

  cess: 0.04,
  epfRate: 0.12,
  epfWageCeiling: 15000,
  gratuityRateOfBasic: 0.0481,
  professionalTaxDefault: 2400,
};

/** Tax on a slab table, before surcharge/cess. */
export function slabTax(taxable, slabs) {
  let tax = 0;
  let prev = 0;
  for (const [cap, rate] of slabs) {
    if (taxable > prev) {
      const portion = Math.min(taxable, cap) - prev;
      tax += portion * rate;
    }
    prev = cap;
    if (taxable <= cap) break;
  }
  return tax;
}

function surchargeRate(taxable, table) {
  for (const [cap, rate] of table) if (taxable <= cap) return rate;
  return 0;
}

/**
 * Full income tax for one regime.
 * Returns { taxable, base, rebate, surcharge, cess, total, marginalRelief }
 */
export function incomeTax(taxableIncome, regime, ageBand = 'below60') {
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
  let marginalRelief = 0;

  // Section 87A rebate.
  let rebate = 0;
  if (taxable <= cfg.rebateIncomeLimit) {
    rebate = Math.min(base, cfg.rebateMax);
  } else if (isNew) {
    // Marginal relief just above the ₹12 lakh rebate threshold: tax payable
    // cannot exceed the income above ₹12,00,000.
    const excess = taxable - cfg.rebateIncomeLimit;
    if (base > excess) {
      marginalRelief = base - excess;
      base = excess;
    }
  }

  const afterRebate = Math.max(0, base - rebate);

  // Surcharge, with marginal relief at each threshold.
  const rate = surchargeRate(taxable, cfg.surcharge);
  let surcharge = afterRebate * rate;
  if (rate > 0) {
    const thresholds = [5000000, 10000000, 20000000, 50000000];
    for (const t of thresholds) {
      if (taxable > t) {
        const atThreshold = taxAtTotal(t, slabs, cfg);
        const totalHere = afterRebate + surcharge;
        const cap = atThreshold + (taxable - t);
        if (totalHere > cap) {
          surcharge = Math.max(0, cap - afterRebate);
        }
      }
    }
  }

  const cess = (afterRebate + surcharge) * RULES.cess;
  const total = Math.round(afterRebate + surcharge + cess);

  return {
    taxable,
    base: Math.round(base),
    rebate: Math.round(rebate),
    marginalRelief: Math.round(marginalRelief),
    surcharge: Math.round(surcharge),
    cess: Math.round(cess),
    total,
  };
}

// Total tax (including surcharge, no cess) on a given total income, used for
// surcharge marginal relief.
function taxAtTotal(taxable, slabs, cfg) {
  let base = slabTax(taxable, slabs);
  if (taxable <= cfg.rebateIncomeLimit) base = Math.max(0, base - Math.min(base, cfg.rebateMax));
  const rate = surchargeRate(taxable, cfg.surcharge);
  return base + base * rate;
}

/** Employer + employee PF, capped at the statutory wage ceiling. */
export function pfOn(basicAnnual) {
  const monthlyBasic = basicAnnual / 12;
  const pensionable = Math.min(monthlyBasic, RULES.epfWageCeiling);
  return Math.round(pensionable * RULES.epfRate * 12);
}
