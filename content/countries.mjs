// Country rules — the single place a rate, bracket or allowance lives.
// National/federal level only, for a single person with no dependants.
// Each entry states its tax year and its biggest simplifications.
//
// Schema:
//   code, name, currency, symbol, locale, taxYear
//   allowance, allowanceLabel, allowanceTaper?
//   brackets: [[upperCap, rate], ...]            (annual, local currency)
//   credit?         flat annual tax credit applied after brackets
//   socialDeductible?  true → social contributions reduce taxable income
//   special?        'india' | 'zero'
//   formula?        German continuous tariff {grundfreibetrag, zones}
//   special fields for India: rebateLimit, rebateMax, surcharge, cess
//   social: [{ name, bands: [[lower, upper, rate]] }]
//   vat: { name, rates, default }
//   defaults: { salary, loan, loanRate, savingsRate, inflation, monthlyInvestment }
//   caveats, sources

const raw = [
  /* ---------------------------- Asia-Pacific ---------------------------- */
  {
    code: 'IN', name: 'India', currency: 'INR', symbol: '\u20B9', locale: 'en-IN', taxYear: 'FY 2025-26 (AY 2026-27)',
    allowance: 75000, allowanceLabel: 'Standard deduction',
    brackets: [[400000, 0], [800000, 0.05], [1200000, 0.10], [1600000, 0.15], [2000000, 0.20], [2400000, 0.25], [1e15, 0.30]],
    special: 'india', rebateLimit: 1200000, rebateMax: 60000,
    surcharge: [[5000000, 0.10], [10000000, 0.15], [20000000, 0.25], [50000000, 0.25]], cess: 0.04,
    social: [{ name: 'EPF (12% up to \u20B915,000/month wage ceiling)', bands: [[0, 180000, 0.12]] }],
    vat: { name: 'GST', rates: [5, 12, 18, 28], default: 18 },
    defaults: { salary: 1200000, loan: 3000000, loanRate: 8.5, savingsRate: 6.5, inflation: 4.5, monthlyInvestment: 10000 },
    caveats: 'New tax regime for salaried taxpayers, with the \u20B975,000 standard deduction, section 87A rebate up to \u20B912 lakh taxable and 4% cess. Old-regime deductions are not modelled.',
    sources: ['https://www.incometax.gov.in/iec/foportal/help/individual/return-applicable-1', 'https://www.epfindia.gov.in/'],
  },
  {
    code: 'CN', name: 'China', currency: 'CNY', symbol: '\u00A5', locale: 'en-US', taxYear: '2026',
    allowance: 60000, allowanceLabel: 'Standard deduction',
    brackets: [[36000, 0.03], [144000, 0.10], [300000, 0.20], [420000, 0.25], [660000, 0.30], [960000, 0.35], [1e15, 0.45]],
    social: [{ name: 'Social insurance (pension 8%, medical 2%, unemployment 0.5%)', bands: [[0, 1e15, 0.105]] }],
    vat: { name: 'VAT', rates: [6, 9, 13], default: 13 },
    defaults: { salary: 180000, loan: 1000000, loanRate: 3.5, savingsRate: 2.0, inflation: 2.0, monthlyInvestment: 2000 },
    caveats: 'Housing fund contributions (typically 5\u201312% of pay) and special additional deductions are not modelled; social insurance rates vary by city.',
    sources: ['https://www.chinatax.gov.cn/eng/', 'https://taxsummaries.pwc.com/peoples-republic-of-china/individual/taxes-on-personal-income'],
  },
  {
    code: 'JP', name: 'Japan', currency: 'JPY', symbol: '\u00A5', locale: 'en-US', taxYear: '2026 (national)',
    allowance: 620000, allowanceLabel: 'Basic deduction (estimate)',
    brackets: [[1950000, 0.05], [3300000, 0.10], [6950000, 0.20], [9000000, 0.23], [18000000, 0.33], [40000000, 0.40], [1e15, 0.45]],
    social: [{ name: 'Social insurance (pension, health, employment) \u2014 approx. 15%', bands: [[0, 1e15, 0.15]] }],
    vat: { name: 'Consumption tax', rates: [8, 10], default: 10 },
    defaults: { salary: 5000000, loan: 35000000, loanRate: 1.6, savingsRate: 1.0, inflation: 2.0, monthlyInvestment: 30000 },
    caveats: 'Employment income deduction and local inhabitant tax are not modelled; the basic deduction and social insurance are simplified national estimates.',
    sources: ['https://www.nta.go.jp/english/', 'https://taxsummaries.pwc.com/japan/individual/taxes-on-personal-income'],
  },
  {
    code: 'KR', name: 'South Korea', currency: 'KRW', symbol: '\u20A9', locale: 'en-US', taxYear: '2026',
    allowance: 1500000, allowanceLabel: 'Basic deduction',
    brackets: [[14000000, 0.06], [50000000, 0.15], [88000000, 0.24], [150000000, 0.35], [300000000, 0.38], [500000000, 0.40], [1000000000, 0.42], [1e15, 0.45]],
    social: [{ name: 'Social insurance (pension, health, care, employment) \u2014 approx. 9.4%', bands: [[0, 1e15, 0.094]] }],
    vat: { name: 'VAT', rates: [10], default: 10 },
    defaults: { salary: 50000000, loan: 400000000, loanRate: 4.2, savingsRate: 3.0, inflation: 2.2, monthlyInvestment: 500000 },
    caveats: 'Tax credits and most personal deductions are excluded; social insurance is an approximate combined rate ignoring contribution ceilings.',
    sources: ['https://www.nts.go.kr/english/', 'https://taxsummaries.pwc.com/republic-of-korea/individual/taxes-on-personal-income'],
  },
  {
    code: 'ID', name: 'Indonesia', currency: 'IDR', symbol: 'Rp', locale: 'en-US', taxYear: '2026',
    allowance: 54000000, allowanceLabel: 'Tax-free allowance (PTKP, single)',
    brackets: [[60000000, 0.05], [250000000, 0.15], [500000000, 0.25], [5000000000, 0.30], [1e15, 0.35]],
    social: [
      { name: 'BPJS JHT (pension savings, 2%)', bands: [[0, 1e15, 0.02]] },
      { name: 'BPJS JP (pension, 1% up to cap)', bands: [[0, 126500000, 0.01]] },
      { name: 'BPJS Kesehatan (health, 1% up to cap)', bands: [[0, 144000000, 0.01]] },
    ],
    vat: { name: 'PPN (VAT)', rates: [11, 12], default: 11 },
    defaults: { salary: 120000000, loan: 600000000, loanRate: 10.5, savingsRate: 5.5, inflation: 3.5, monthlyInvestment: 1000000 },
    caveats: 'BPJS contribution ceilings are approximate. The 12% PPN rate from 2025 applies mainly to luxury goods; 11% remains the effective general rate for most purchases.',
    sources: ['https://www.pajak.go.id/', 'https://taxsummaries.pwc.com/indonesia/individual/taxes-on-personal-income'],
  },
  {
    code: 'PH', name: 'Philippines', currency: 'PHP', symbol: '\u20B1', locale: 'en-US', taxYear: '2026',
    allowance: 0,
    brackets: [[250000, 0], [400000, 0.15], [800000, 0.20], [2000000, 0.25], [8000000, 0.30], [1e15, 0.35]],
    social: [
      { name: 'SSS (pension, approx. 5% up to cap)', bands: [[0, 420000, 0.05]] },
      { name: 'PhilHealth (health, 2.5% up to cap)', bands: [[0, 1200000, 0.025]] },
      { name: 'Pag-IBIG (housing, approx. 2% up to cap)', bands: [[0, 120000, 0.02]] },
    ],
    vat: { name: 'VAT', rates: [12, 0], default: 12 },
    defaults: { salary: 480000, loan: 3000000, loanRate: 7.5, savingsRate: 5.0, inflation: 3.0, monthlyInvestment: 5000 },
    caveats: 'The tax-exempt 13th month pay and other bonuses up to \u20B990,000 are not modelled; SSS, PhilHealth and Pag-IBIG caps are approximate.',
    sources: ['https://www.bir.gov.ph/', 'https://taxsummaries.pwc.com/philippines/individual/taxes-on-personal-income'],
  },

  /* ---------------------------- Middle East ---------------------------- */
  {
    code: 'AE', name: 'United Arab Emirates', currency: 'AED', symbol: 'AED', locale: 'en-US', taxYear: '2026',
    allowance: 0, brackets: [[1e15, 0]], special: 'zero', social: [],
    vat: { name: 'VAT', rates: [5, 0], default: 5 },
    defaults: { salary: 240000, loan: 1000000, loanRate: 4.0, savingsRate: 4.0, inflation: 2.0, monthlyInvestment: 2000 },
    caveats: 'No personal income tax and no employee social contribution for private-sector employees.',
    sources: ['https://taxsummaries.pwc.com/united-arab-emirates/individual/taxes-on-personal-income', 'https://tax.gov.ae/'],
  },
  {
    code: 'SA', name: 'Saudi Arabia', currency: 'SAR', symbol: 'SR', locale: 'en-US', taxYear: '2026',
    allowance: 0, brackets: [[1e15, 0]], special: 'zero',
    social: [{ name: 'GOSI (Saudi nationals only: 9% pension + 0.75% SANED, capped at SAR 45,000/month)', bands: [[0, 540000, 0.0975]] }],
    vat: { name: 'VAT', rates: [15, 0], default: 15 },
    defaults: { salary: 180000, loan: 800000, loanRate: 5.5, savingsRate: 4.5, inflation: 2.2, monthlyInvestment: 2000 },
    caveats: 'No personal income tax. GOSI applies to Saudi nationals only; expatriate employees pay no employee social contribution, so their net pay equals gross.',
    sources: ['https://taxsummaries.pwc.com/saudi-arabia/individual/taxes-on-personal-income', 'https://www.gosi.gov.sa/'],
  },

  /* ------------------------------ Europe ------------------------------- */
  {
    code: 'GB', name: 'United Kingdom', currency: 'GBP', symbol: '\u00A3', locale: 'en-GB', taxYear: '2026-27 (England, Wales & NI)',
    allowance: 12570, allowanceLabel: 'Personal allowance', allowanceTaper: { threshold: 100000, reducePerUnit: 0.5 },
    brackets: [[37700, 0.20], [125140, 0.40], [1e15, 0.45]],
    social: [{ name: 'National Insurance (Class 1 employee, 8% then 2%)', bands: [[12570, 50270, 0.08], [50270, 1e15, 0.02]] }],
    vat: { name: 'VAT', rates: [5, 20], default: 20 },
    defaults: { salary: 40000, loan: 250000, loanRate: 4.5, savingsRate: 3.5, inflation: 2.5, monthlyInvestment: 300 },
    caveats: 'England, Wales and Northern Ireland rates; Scotland has different bands. Student loan repayments, pension auto-enrolment and tax credits are not modelled.',
    sources: ['https://www.gov.uk/income-tax-rates', 'https://www.gov.uk/national-insurance-rates-letters'],
  },
  {
    code: 'DE', name: 'Germany', currency: 'EUR', symbol: '\u20AC', locale: 'en-IE', taxYear: '2026',
    allowance: 12348, allowanceLabel: 'Tax-free allowance (Grundfreibetrag)',
    brackets: [[17799, 0.14], [69878, 0.30], [277825, 0.42], [1e15, 0.45]],
    formula: {
      grundfreibetrag: 12348,
      zones: [
        { type: 'quad', base: 12348, scale: 10000, a: 932.30, b: 1400, c: 0, to: 17799 },
        { type: 'quad', base: 17799, scale: 10000, a: 176.64, b: 2397, c: 1041, to: 69878 },
        { type: 'linear', rate: 0.42, offset: -11039, to: 277825 },
        { type: 'linear', rate: 0.45, offset: -19373, to: 1e15 },
      ],
    },
    formulaNote: 'Continuous progressive tariff: quadratic zones up to \u20AC69,878, then 42% to \u20AC277,825 and 45% above. Solidarity surcharge is not applied for typical incomes.',
    social: [
      { name: 'Pension insurance (9.3%)', bands: [[0, 101400, 0.093]] },
      { name: 'Unemployment insurance (1.3%)', bands: [[0, 101400, 0.013]] },
      { name: 'Health insurance (8.55%, average)', bands: [[0, 69750, 0.0855]] },
      { name: 'Long-term care insurance (2.4%)', bands: [[0, 69750, 0.024]] },
    ],
    vat: { name: 'VAT (MwSt)', rates: [7, 19], default: 19 },
    defaults: { salary: 50000, loan: 250000, loanRate: 3.5, savingsRate: 2.5, inflation: 2.2, monthlyInvestment: 300 },
    caveats: '2026 tariff parameters; social contributions use average health rates and approximate contribution ceilings. Church tax, local taxes and private health insurance details excluded.',
    sources: ['https://www.bundesfinanzministerium.de/', 'https://taxsummaries.pwc.com/germany/individual/taxes-on-personal-income'],
  },
  {
    code: 'FR', name: 'France', currency: 'EUR', symbol: '\u20AC', locale: 'en-IE', taxYear: '2026 (2025 income)',
    allowance: 0,
    brackets: [[11520, 0], [29325, 0.11], [83905, 0.30], [180550, 0.41], [1e15, 0.45]],
    social: [{ name: 'Employee social contributions (approx. 22% of gross)', bands: [[0, 1e15, 0.22]] }],
    vat: { name: 'VAT (TVA)', rates: [5.5, 10, 20], default: 20 },
    defaults: { salary: 42000, loan: 220000, loanRate: 3.5, savingsRate: 2.5, inflation: 2.0, monthlyInvestment: 300 },
    caveats: 'Single person with one tax part; quotient familial, local taxes and CSG/CRDS details are simplified. Employee social contributions are an approximate combined rate.',
    sources: ['https://www.impots.gouv.fr/', 'https://taxsummaries.pwc.com/france/individual/taxes-on-personal-income'],
  },
  {
    code: 'IT', name: 'Italy', currency: 'EUR', symbol: '\u20AC', locale: 'en-IE', taxYear: '2026',
    allowance: 0,
    brackets: [[28000, 0.23], [50000, 0.33], [1e15, 0.43]],
    social: [{ name: 'INPS employee contributions (approx. 9.19% up to ceiling)', bands: [[0, 120000, 0.0919]] }],
    vat: { name: 'VAT (IVA)', rates: [4, 5, 10, 22], default: 22 },
    defaults: { salary: 35000, loan: 180000, loanRate: 3.5, savingsRate: 2.5, inflation: 2.0, monthlyInvestment: 250 },
    caveats: 'National IRPEF only; regional and municipal surtaxes are excluded. Social contribution rate and ceiling are approximate.',
    sources: ['https://www.agenziaentrate.gov.it/', 'https://taxsummaries.pwc.com/italy/individual/taxes-on-personal-income'],
  },
  {
    code: 'ES', name: 'Spain', currency: 'EUR', symbol: '\u20AC', locale: 'en-IE', taxYear: '2026',
    allowance: 0,
    brackets: [[12450, 0.19], [20200, 0.24], [35200, 0.30], [60000, 0.37], [78000, 0.45], [105000, 0.49], [150000, 0.51], [200000, 0.54], [300000, 0.57], [1e15, 0.61]],
    social: [{ name: 'Social security employee contributions (approx. 6.47% up to max base)', bands: [[0, 58914, 0.0647]] }],
    vat: { name: 'VAT (IVA)', rates: [4, 10, 21], default: 21 },
    defaults: { salary: 32000, loan: 180000, loanRate: 3.3, savingsRate: 2.5, inflation: 2.2, monthlyInvestment: 250 },
    caveats: 'Tax bands approximate the combined national and average regional scale; regional rates vary. Social security uses an approximate rate and maximum contribution base.',
    sources: ['https://sede.agenciatributaria.gob.es/', 'https://taxsummaries.pwc.com/spain/individual/taxes-on-personal-income'],
  },
  {
    code: 'NL', name: 'Netherlands', currency: 'EUR', symbol: '\u20AC', locale: 'en-IE', taxYear: '2026',
    allowance: 0,
    brackets: [[38883, 0.3575], [78426, 0.3756], [1e15, 0.495]],
    credit: 3500,
    social: [],
    vat: { name: 'VAT (BTW)', rates: [9, 21], default: 21 },
    defaults: { salary: 48000, loan: 280000, loanRate: 3.8, savingsRate: 2.5, inflation: 2.2, monthlyInvestment: 300 },
    caveats: 'Payroll tax includes national insurance in the first two bands. The general and employment tax credits are simplified into an approximate flat credit; pension contributions and the 30% ruling are excluded.',
    sources: ['https://www.belastingdienst.nl/', 'https://taxsummaries.pwc.com/netherlands/individual/taxes-on-personal-income'],
  },
  {
    code: 'PL', name: 'Poland', currency: 'PLN', symbol: 'z\u0142', locale: 'en-IE', taxYear: '2026',
    allowance: 0,
    brackets: [[120000, 0.12], [1e15, 0.32]],
    credit: 3600,
    social: [
      { name: 'ZUS social insurance (pension, disability, sickness \u2014 13.71%)', bands: [[0, 282600, 0.1371]] },
      { name: 'Health insurance (NFZ, 9%)', bands: [[0, 1e15, 0.09]] },
    ],
    vat: { name: 'VAT (PTU)', rates: [5, 8, 23], default: 23 },
    defaults: { salary: 80000, loan: 400000, loanRate: 7.5, savingsRate: 4.0, inflation: 3.0, monthlyInvestment: 800 },
    caveats: 'Tax-reducing amount approximated as a flat annual credit; ZUS assessment ceiling is approximate; health contribution is 9% of gross.',
    sources: ['https://www.podatki.gov.pl/', 'https://taxsummaries.pwc.com/poland/individual/taxes-on-personal-income'],
  },
  {
    code: 'TR', name: 'Turkey', currency: 'TRY', symbol: '\u20BA', locale: 'en-IE', taxYear: '2026',
    allowance: 0, socialDeductible: true,
    brackets: [[190000, 0.15], [400000, 0.20], [1500000, 0.27], [5300000, 0.35], [1e15, 0.40]],
    social: [
      { name: 'SGK pension and health (14%, capped)', bands: [[0, 3567240, 0.14]] },
      { name: 'Unemployment insurance (1%, capped)', bands: [[0, 3567240, 0.01]] },
    ],
    vat: { name: 'VAT (KDV)', rates: [1, 10, 20], default: 20 },
    defaults: { salary: 900000, loan: 2000000, loanRate: 38.0, savingsRate: 38.0, inflation: 25.0, monthlyInvestment: 5000 },
    caveats: 'SGK contributions are deducted from the tax base as in the law, but the minimum-wage income tax exemption is not modelled, so tax is overstated for low and middle earners. Defaults reflect high-inflation conditions.',
    sources: ['https://www.gib.gov.tr/', 'https://taxsummaries.pwc.com/turkiye/individual/taxes-on-personal-income'],
  },

  /* ------------------------------ Americas ----------------------------- */
  {
    code: 'US', name: 'United States', currency: 'USD', symbol: '$', locale: 'en-US', taxYear: '2026 federal (single)',
    allowance: 16100, allowanceLabel: 'Standard deduction',
    brackets: [[12400, 0.10], [50400, 0.12], [105700, 0.22], [201775, 0.24], [256225, 0.32], [640600, 0.35], [1e15, 0.37]],
    social: [
      { name: 'Social Security (6.2% up to wage base)', bands: [[0, 184500, 0.062]] },
      { name: 'Medicare (1.45%)', bands: [[0, 1e15, 0.0145]] },
    ],
    vat: { name: 'Sales tax (typical combined)', rates: [0, 5, 7.25, 10], default: 7.25 },
    defaults: { salary: 75000, loan: 300000, loanRate: 6.5, savingsRate: 4.0, inflation: 2.6, monthlyInvestment: 500 },
    caveats: 'Federal rules for a single filer only. State and local income taxes, tax credits and additional Medicare tax above $200,000 are not included. Sales tax is set locally and shown at a typical combined rate.',
    sources: ['https://www.irs.gov/newsroom/irs-releases-tax-inflation-adjustments-for-tax-year-2026', 'https://www.ssa.gov/oact/cola/cbb.html'],
  },
  {
    code: 'CA', name: 'Canada', currency: 'CAD', symbol: 'C$', locale: 'en-CA', taxYear: '2026 federal',
    allowance: 16452, allowanceLabel: 'Basic personal amount',
    brackets: [[58523, 0.15], [117045, 0.205], [181440, 0.26], [258482, 0.29], [1e15, 0.33]],
    social: [
      { name: 'CPP (5.95% between $3,500 and the ceiling)', bands: [[3500, 74600, 0.0595]] },
      { name: 'EI premium (1.64% up to insurable maximum)', bands: [[0, 68500, 0.0164]] },
    ],
    vat: { name: 'GST / HST', rates: [5, 13, 15], default: 5 },
    defaults: { salary: 70000, loan: 400000, loanRate: 5.0, savingsRate: 3.5, inflation: 2.2, monthlyInvestment: 400 },
    caveats: 'Federal tax and Basic Personal Amount only; provincial or territorial taxes are excluded. CPP2 and exact CPP/EI ceilings are approximated.',
    sources: ['https://www.canada.ca/en/revenue-agency/services/tax/individuals/tax-rates-brackets.html', 'https://www.canada.ca/en/services/benefits/publicpensions/cpp.html'],
  },
  {
    code: 'BR', name: 'Brazil', currency: 'BRL', symbol: 'R$', locale: 'en-IE', taxYear: '2026',
    allowance: 0, socialDeductible: true,
    brackets: [[29145.60, 0], [33919.80, 0.075], [45012.60, 0.15], [55976.16, 0.225], [1e15, 0.275]],
    reducer: { phaseEnd: 88200, factor: 0.198416 },
    social: [{ name: 'INSS employee (progressive, capped at 5x ceiling)', bands: [[0, 19452.0, 0.075], [19452.0, 34834.08, 0.09], [34834.08, 52251.24, 0.12], [52251.24, 101706.6, 0.14]] }],
    vat: { name: 'ICMS (state VAT, typical)', rates: [12, 17, 18, 20], default: 18 },
    defaults: { salary: 60000, loan: 200000, loanRate: 11.0, savingsRate: 8.0, inflation: 4.5, monthlyInvestment: 500 },
    caveats: 'Includes the 2026 IRPF reducer (zero tax up to BRL 60,000 of taxable income, phased out to BRL 88,200) and deducts INSS from the tax base. ICMS is a state tax and Brazil is in a VAT transition (IBS/CBS pilot).',
    sources: ['https://taxsummaries.pwc.com/brazil/individual/taxes-on-personal-income', 'https://www.gov.br/receitafederal/'],
  },
  {
    code: 'MX', name: 'Mexico', currency: 'MXN', symbol: 'MX$', locale: 'en-IE', taxYear: '2026',
    allowance: 0,
    brackets: [[10135.11, 0.0192], [86022.11, 0.064], [151176.19, 0.1088], [175735.66, 0.16], [210403.69, 0.1792], [424353.97, 0.2136], [668840.14, 0.2352], [1276925.98, 0.30], [1702567.97, 0.32], [5107703.92, 0.34], [1e15, 0.35]],
    social: [{ name: 'IMSS employee (approx. 2% up to 3 UMA + 0.4% above, capped)', bands: [[0, 128384, 0.02], [128384, 1069875, 0.024]] }],
    vat: { name: 'IVA (VAT)', rates: [8, 16], default: 16 },
    defaults: { salary: 240000, loan: 2000000, loanRate: 11.0, savingsRate: 7.0, inflation: 3.8, monthlyInvestment: 2000 },
    caveats: 'Annual ISR tariff; the monthly withholding table differs slightly. IMSS is approximate; employment subsidy, aguinaldo and benefit exemptions are not modelled.',
    sources: ['https://taxsummaries.pwc.com/mexico/individual/taxes-on-personal-income', 'https://www.sat.gob.mx/'],
  },

  /* ------------------------------- Africa ------------------------------ */
  {
    code: 'ZA', name: 'South Africa', currency: 'ZAR', symbol: 'R', locale: 'en-IE', taxYear: '2026/27',
    allowance: 0,
    brackets: [[245100, 0.18], [383100, 0.26], [530200, 0.31], [695800, 0.36], [887000, 0.39], [1878600, 0.41], [1e15, 0.45]],
    credit: 17820,
    social: [{ name: 'UIF (1% up to remuneration ceiling)', bands: [[0, 212544, 0.01]] }],
    vat: { name: 'VAT', rates: [15, 0], default: 15 },
    defaults: { salary: 420000, loan: 1500000, loanRate: 10.5, savingsRate: 7.0, inflation: 4.0, monthlyInvestment: 3000 },
    caveats: 'Primary rebate of ZAR 17,820 applied; age 65+ rebates, medical scheme credits and retirement deductions are excluded.',
    sources: ['https://www.sars.gov.za/', 'https://taxsummaries.pwc.com/south-africa/individual/taxes-on-personal-income'],
  },
  {
    code: 'NG', name: 'Nigeria', currency: 'NGN', symbol: '\u20A6', locale: 'en-IE', taxYear: '2026',
    allowance: 0, socialDeductible: true,
    brackets: [[800000, 0], [3000000, 0.15], [12000000, 0.18], [25000000, 0.21], [50000000, 0.23], [1e15, 0.25]],
    social: [
      { name: 'Pension contribution (employee 8%)', bands: [[0, 1e15, 0.08]] },
      { name: 'National Housing Fund (2.5%)', bands: [[0, 1e15, 0.025]] },
    ],
    vat: { name: 'VAT', rates: [7.5, 0], default: 7.5 },
    defaults: { salary: 6000000, loan: 20000000, loanRate: 22.0, savingsRate: 15.0, inflation: 18.0, monthlyInvestment: 50000 },
    caveats: 'Nigeria Tax Act 2025 bands effective 2026, with pension and NHF deducted from the tax base. Rent relief and minimum-wage exemption are not modelled; NHF is mandatory only for public-sector employees.',
    sources: ['https://taxsummaries.pwc.com/nigeria/individual/taxes-on-personal-income', 'https://www.firs.gov.ng/'],
  },

  /* -------------------------- Rest of the world ------------------------ */
  {
    code: 'AU', name: 'Australia', currency: 'AUD', symbol: 'A$', locale: 'en-AU', taxYear: '2025-26 resident',
    allowance: 0,
    brackets: [[18200, 0], [45000, 0.16], [135000, 0.30], [190000, 0.37], [1e15, 0.45]],
    social: [{ name: 'Medicare levy (2%)', bands: [[18200, 1e15, 0.02]] }],
    vat: { name: 'GST', rates: [10], default: 10 },
    defaults: { salary: 95000, loan: 600000, loanRate: 6.0, savingsRate: 4.5, inflation: 2.8, monthlyInvestment: 500 },
    caveats: 'Resident rates with the Medicare levy. Low-income and other tax offsets, HELP/student loan repayments and state taxes are excluded.',
    sources: ['https://www.ato.gov.au/tax-rates-and-codes/tax-rates-australian-residents', 'https://www.ato.gov.au/'],
  },
  {
    code: 'SG', name: 'Singapore', currency: 'SGD', symbol: 'S$', locale: 'en-SG', taxYear: 'YA 2026 (2025 income)',
    allowance: 0,
    brackets: [[20000, 0], [30000, 0.02], [40000, 0.035], [80000, 0.07], [120000, 0.115], [160000, 0.15], [200000, 0.18], [240000, 0.19], [280000, 0.195], [460000, 0.20], [960000, 0.22], [1e15, 0.24]],
    social: [{ name: 'CPF (employee 20%, capped at S$102,000 annual ordinary wages)', bands: [[0, 102000, 0.20]] }],
    vat: { name: 'GST', rates: [8, 9], default: 9 },
    defaults: { salary: 85000, loan: 800000, loanRate: 3.0, savingsRate: 3.0, inflation: 2.0, monthlyInvestment: 800 },
    caveats: 'Tax resident rates with the first S$20,000 tax-free; personal reliefs are not modelled. CPF applies to citizens and PRs; foreign employees pay no CPF.',
    sources: ['https://www.iras.gov.sg/taxes/individual-income-tax/basics-of-individual-income-tax/tax-residency-and-tax-rates/individual-income-tax-rates', 'https://www.cpf.gov.sg/'],
  },
];

/* Derive sensible defaults for every calculator from the six base numbers. */
const nice = (x) => {
  if (!(x > 0)) return 0;
  const p = Math.pow(10, Math.floor(Math.log10(x)));
  return Math.round(x / (p / 10)) * (p / 10);
};

function derive(c) {
  const d = c.defaults || {};
  const salary = d.salary || 60000;
  const loan = d.loan || 200000;
  return {
    ...c,
    vat: { ...c.vat },
    caveats: c.caveats || '',
    sources: c.sources || [],
    defaults: {
      salary,
      salaryRaise: nice(salary * 1.3),
      loan,
      loanRate: d.loanRate ?? 5,
      extraPayment: Math.max(1, nice(loan * 0.002)),
      monthlyInvestment: d.monthlyInvestment || 500,
      investReturn: d.investReturn ?? 8,
      savingsRate: d.savingsRate ?? 3.5,
      savingsLump: nice(salary / 5),
      vatAmount: nice(salary / 200),
      goal: nice(salary * 2),
      expense: nice(salary / 30),
      inflation: d.inflation ?? 2.5,
    },
  };
}

export const countries = raw.map(derive);
export const byCode = Object.fromEntries(countries.map((c) => [c.code, c]));
export const DEFAULT_COUNTRY = 'US';
