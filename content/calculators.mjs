// Every calculator: fields, copy, formula explanation, FAQs.
// Copy is deliberately specific and rule-based (that is what ranks and what
// AdSense reviewers look for) — no filler sentences.

export const categories = [
  { id: 'salary', name: 'Salary & take-home' },
  { id: 'tax', name: 'Income tax' },
  { id: 'loans', name: 'Loans & EMI' },
  { id: 'investing', name: 'Savings & investing' },
  { id: 'business', name: 'Business & GST' },
];

export const calculators = [
  /* ------------------------------------------------------------------ */
  {
    slug: 'in-hand-salary',
    category: 'salary',
    name: 'In-hand salary calculator',
    navName: 'In-hand salary',
    title: 'In-Hand Salary Calculator — CTC to Monthly Take-Home (India)',
    h1: 'In-hand salary calculator',
    lede: 'Your CTC is not your salary. Enter your annual package and see exactly what reaches your bank account each month after PF, professional tax and income tax.',
    meta: 'Convert CTC to monthly in-hand salary using FY 2025-26 tax rules, EPF contributions and professional tax. Free India salary calculator.',
    keywords: ['in hand salary calculator', 'ctc to in hand', 'take home salary india'],
    fields: [
      { id: 'ctc', label: 'Annual CTC', type: 'number', default: 1200000, prefix: '₹', step: 10000, help: 'The total cost to company printed in your offer letter.' },
      { id: 'basicPct', label: 'Basic salary as % of CTC', type: 'select', default: '40', options: [['40', '40% (typical)'], ['45', '45%'], ['50', '50% (PF-heavy)'], ['35', '35%']] },
      { id: 'city', label: 'City type', type: 'select', default: 'metro', options: [['metro', 'Metro (Delhi, Mumbai, Kolkata, Chennai)'], ['nonmetro', 'Non-metro']], help: 'HRA is 50% of basic in metros and 40% elsewhere.' },
      { id: 'pfBase', label: 'Employer PF is calculated on', type: 'select', default: 'capped', options: [['capped', '₹15,000 wage ceiling (statutory minimum)'], ['full', 'Full basic (common at large employers)']], help: 'This changes take-home more than any other setting at higher salaries.' },
      { id: 'ptax', label: 'Professional tax per year', type: 'number', default: 2400, prefix: '₹', step: 100, help: '₹2,400 in most states, ₹2,500 in Maharashtra, nil in a few.' },
    ],
    how: `
      <p>An offer letter quotes CTC — cost to company. That figure includes money the employer pays on your behalf but never hands to you: the employer's share of EPF and the gratuity provision. Your taxable salary is therefore lower than CTC from the first rupee.</p>
      <p>The calculator builds the standard structure Indian employers use. Basic salary is a fixed percentage of CTC, HRA is a percentage of basic, employer EPF is 12% of basic (capped at the ₹15,000 statutory wage ceiling), and gratuity is provisioned at 4.81% of basic. Whatever remains is special allowance — the flexible part that absorbs the difference.</p>
      <p>From gross salary, three things are deducted: your own 12% EPF contribution, professional tax, and TDS on income tax computed under the new regime with the ₹75,000 standard deduction.</p>`,
    points: [
      '<strong>Employer PF and gratuity are not income</strong> — they are part of CTC but never appear in your monthly credit.',
      '<strong>Basic is the lever that matters</strong> — a higher basic means more PF (forced savings, lower take-home) and a higher gratuity later.',
      '<strong>EPF is capped at ₹15,000 basic</strong> — above that, contributions stay flat unless your employer opts for higher PF on full basic. Switch the setting above to see both.',
      '<strong>Tax here uses the new regime</strong> — it is the default for salaried employees and gives a ₹75,000 standard deduction.',
      '<strong>Actual payslips vary</strong> — variable pay, joining bonus, shift allowance and food coupons all change the split.',
    ],
    faq: [
      { q: 'Is in-hand salary calculated on CTC or gross salary?', a: 'On gross salary. CTC minus employer EPF and gratuity provision equals gross salary. From gross, subtract your EPF, professional tax and income tax to reach in-hand.' },
      { q: 'Why is my in-hand so much lower than CTC divided by 12?', a: 'Because CTC includes employer contributions you never receive in cash, and because income tax and PF are deducted before the money reaches you. A ₹12 lakh CTC typically pays around ₹93,000–₹95,000 a month in hand under the new regime, because taxable income after the ₹75,000 standard deduction falls below the ₹12 lakh rebate limit.' },
      { q: 'Does a higher basic salary increase or reduce my take-home?', a: 'It reduces monthly take-home because PF is a percentage of basic, but it increases your retirement corpus and gratuity. A lower basic with higher allowances pays more cash now.' },
      { q: 'Does this include variable pay or bonus?', a: 'No. Enter fixed CTC only. Variable pay is usually paid annually or quarterly and is taxed in the year it is received.' },
    ],
  },

  /* ------------------------------------------------------------------ */
  {
    slug: 'income-tax',
    category: 'tax',
    name: 'Income tax calculator',
    navName: 'Income tax',
    title: 'Income Tax Calculator FY 2025-26 — New vs Old Regime (India)',
    h1: 'Income tax calculator',
    lede: 'Compare the new and old tax regimes side by side on the same income, with the actual slab rates, rebate, surcharge and cess that apply this year.',
    meta: 'Calculate income tax for FY 2025-26 under the new and old regime with section 87A rebate, surcharge and 4% cess. See which regime saves you more.',
    keywords: ['income tax calculator', 'new vs old tax regime', 'tax calculator india'],
    fields: [
      { id: 'income', label: 'Gross annual income', type: 'number', default: 1500000, prefix: '₹', step: 10000, help: 'Total income before any deduction, including salary, interest and rent.' },
      { id: 'salary', label: 'Income is from salary', type: 'select', default: 'yes', options: [['yes', 'Yes — apply standard deduction'], ['no', 'No — business or other income']] },
      { id: 'age', label: 'Age during the year', type: 'select', default: 'below60', options: [['below60', 'Below 60'], ['60to80', '60 to 80'], ['80plus', '80 and above']], help: 'Higher basic exemption applies only in the old regime.' },
      { id: 'd80c', label: '80C investments (old regime)', type: 'number', default: 150000, prefix: '₹', step: 5000, help: 'PF, PPF, ELSS, life insurance, principal on home loan. Capped at ₹1.5 lakh.' },
      { id: 'd80d', label: '80D health insurance (old regime)', type: 'number', default: 25000, prefix: '₹', step: 1000, help: 'Up to ₹25,000 for self, more if parents are senior citizens.' },
      { id: 'd80ccd', label: '80CCD(1B) NPS (old regime)', type: 'number', default: 0, prefix: '₹', step: 5000, help: 'Additional ₹50,000 for NPS.' },
      { id: 'hloan', label: 'Home loan interest (old regime)', type: 'number', default: 0, prefix: '₹', step: 10000, help: 'Section 24(b), up to ₹2 lakh on a self-occupied house.' },
    ],
    how: `
      <p>India taxes individuals on a slab basis: each band of income is taxed at its own rate, not the whole amount at the top rate. The new regime under section 115BAC is the default, offers lower rates, and allows almost no deductions. The old regime has higher rates but lets you subtract investments under 80C, 80D and 80CCD(1B), plus home loan interest and HRA.</p>
      <p>After the slab tax, section 87A gives a rebate: under the new regime, tax is nil if taxable income is up to ₹12,00,000, with a rebate of up to ₹60,000. Under the old regime the rebate is ₹12,500 and applies only up to ₹5,00,000. Surcharge then applies on very high incomes, and 4% health and education cess is added on top of everything.</p>
      <p>For salaried taxpayers, the standard deduction is ₹75,000 in the new regime and ₹50,000 in the old one. That is applied automatically here when you mark the income as salary.</p>`,
    points: [
      '<strong>The new regime wins for most people</strong> — it needs roughly ₹4–5 lakh of old-regime deductions before the old regime catches up.',
      '<strong>The old regime still wins</strong> for high earners with a home loan, HRA and full 80C, 80D and NPS claims.',
      '<strong>Marginal relief applies</strong> just above ₹12 lakh under the new regime, so crossing the threshold never costs more than the extra income.',
      '<strong>Salaried cannot claim HRA here</strong> — use the HRA calculator to size it, then add it to your old-regime deductions.',
      '<strong>Cess is unavoidable</strong> — 4% on tax plus surcharge in both regimes.',
    ],
    faq: [
      { q: 'Which regime should I choose for FY 2025-26?', a: 'Choose the new regime unless your total old-regime deductions exceed roughly ₹4.5–5 lakh for incomes near ₹15 lakh. The threshold rises with income. Run both numbers above and pick the lower tax.' },
      { q: 'Can I switch regimes every year?', a: 'Yes, if you have no business income — you can change the choice in each year\'s return. Taxpayers with business or professional income can switch only once in a lifetime, using Form 10-IEA.' },
      { q: 'Is the ₹75,000 standard deduction available in the old regime?', a: 'No. The standard deduction is ₹50,000 in the old regime and ₹75,000 in the new regime.' },
      { q: 'Does the rebate apply to surcharge too?', a: 'No. The section 87A rebate reduces the slab tax only. Surcharge and cess are computed after the rebate.' },
    ],
  },

  /* ------------------------------------------------------------------ */
  {
    slug: 'hra-exemption',
    category: 'tax',
    name: 'HRA exemption calculator',
    navName: 'HRA exemption',
    title: 'HRA Exemption Calculator — House Rent Allowance (India)',
    h1: 'HRA exemption calculator',
    lede: 'House rent allowance is only partly exempt. This works out the exempt portion using the three-rule test in section 10(13A).',
    meta: 'Calculate your HRA exemption under section 10(13A): the least of actual HRA, rent minus 10% of basic, and 50% or 40% of basic salary.',
    keywords: ['hra exemption calculator', 'house rent allowance exemption', 'hra calculation'],
    fields: [
      { id: 'basic', label: 'Basic salary + DA (annual)', type: 'number', default: 480000, prefix: '₹', step: 10000, help: 'Basic plus dearness allowance only — not the full salary.' },
      { id: 'hra', label: 'HRA received (annual)', type: 'number', default: 240000, prefix: '₹', step: 10000 },
      { id: 'rent', label: 'Rent paid (annual)', type: 'number', default: 300000, prefix: '₹', step: 10000 },
      { id: 'city', label: 'City type', type: 'select', default: 'metro', options: [['metro', 'Metro — 50% of basic'], ['nonmetro', 'Non-metro — 40% of basic']] },
    ],
    how: `
      <p>Section 10(13A) exempts the <em>least</em> of three amounts. The test exists so that the exemption can never exceed what you actually pay in rent, nor what your employer pays you as HRA, nor a fixed proportion of your basic salary.</p>
      <p>Only basic salary plus dearness allowance counts — not special allowance, not bonus, not employer PF. That is why employees with a low basic get a small HRA exemption even when their rent is high.</p>
      <p>The exemption is available only under the old regime. If you have opted for the new regime, HRA is fully taxable and this number does not reduce your tax.</p>`,
    points: [
      '<strong>Metro means only four cities</strong> — Delhi, Mumbai, Kolkata and Chennai get the 50% limit; every other city gets 40%.',
      '<strong>Rent to a parent is allowed</strong> if they own the house and declare the rent as income, and you have proof of payment.',
      '<strong>Rent to self or spouse is not allowed</strong> — you cannot pay rent to yourself or to a spouse who owns the house jointly with you.',
      '<strong>Landlord PAN is mandatory</strong> when annual rent exceeds ₹1,00,000.',
      '<strong>Old regime only</strong> — the new regime gives no HRA exemption.',
    ],
    faq: [
      { q: 'What is the 10% of basic rule in HRA?', a: 'The exemption cannot exceed rent paid minus 10% of basic salary plus DA. That 10% is treated as the portion of rent you are expected to bear yourself.' },
      { q: 'Can I claim HRA and home loan interest together?', a: 'Yes, if the rented house and the owned house are in different cities, or if you own a house that is let out. Claiming both for the same city is questioned by the department.' },
      { q: 'Do I need rent receipts?', a: 'Yes. Keep receipts, a rent agreement and bank transfer proof. Landlord PAN is required when rent exceeds ₹1,00,000 a year.' },
      { q: 'Is HRA exemption available to self-employed people?', a: 'No. They claim a deduction under section 80GG instead, which is capped at ₹60,000 a year.' },
    ],
  },

  /* ------------------------------------------------------------------ */
  {
    slug: 'salary-hike',
    category: 'salary',
    name: 'Salary hike calculator',
    navName: 'Salary hike',
    title: 'Salary Hike Calculator — Percentage Increase and New In-Hand',
    h1: 'Salary hike calculator',
    lede: 'Work out the percentage hike between two packages, and see what the raise is actually worth after tax.',
    meta: 'Calculate your salary hike percentage from old and new CTC, and see the real monthly increase in take-home pay after income tax.',
    keywords: ['salary hike calculator', 'percentage increase in salary', 'ctc hike percentage'],
    fields: [
      { id: 'oldCtc', label: 'Current CTC', type: 'number', default: 800000, prefix: '₹', step: 10000 },
      { id: 'newCtc', label: 'New CTC', type: 'number', default: 1100000, prefix: '₹', step: 10000 },
      { id: 'basicPct', label: 'Basic as % of CTC', type: 'select', default: '40', options: [['40', '40%'], ['45', '45%'], ['50', '50%']] },
    ],
    how: `
      <p>A hike percentage is the increase divided by the old package, not the new one: <em>(new − old) ÷ old × 100</em>. Dividing by the new figure understates the raise and is a common error in offer comparisons.</p>
      <p>The number that matters more is the change in take-home. Because income tax is progressive, the last rupees of a raise are taxed at your marginal rate — 30% plus cess once you are past ₹24 lakh under the new regime. A 30% hike can therefore deliver well under 30% more cash.</p>
      <p>This calculator applies the same structure as the in-hand salary calculator to both packages, so the difference you see is a genuine after-tax comparison rather than a ratio of two CTC figures.</p>`,
    points: [
      '<strong>Always divide by the old CTC</strong> — that is what "30% hike" conventionally means.',
      '<strong>Watch the fixed vs variable split</strong> — a hike loaded into variable pay is not guaranteed cash.',
      '<strong>Tax is progressive</strong> — the effective rate on the incremental rupees is your marginal slab rate, not your average rate.',
      '<strong>PF grows with basic</strong> — part of the raise becomes forced savings rather than monthly cash.',
    ],
    faq: [
      { q: 'How is hike percentage calculated?', a: 'Divide the increase by the old CTC and multiply by 100. Going from ₹8 lakh to ₹11 lakh is a 37.5% hike, not 27%.' },
      { q: 'Why is my take-home increase smaller than the hike percentage?', a: 'Tax is progressive, PF rises with basic, and part of the new CTC may be variable pay paid later rather than monthly.' },
      { q: 'Does a hike affect my gratuity?', a: 'Yes. Gratuity is based on last drawn basic plus DA, so a higher basic at exit raises gratuity for the whole period of service.' },
    ],
  },

  /* ------------------------------------------------------------------ */
  {
    slug: 'emi',
    category: 'loans',
    name: 'EMI calculator',
    navName: 'EMI',
    title: 'EMI Calculator — Monthly Instalment, Interest and Total Cost',
    h1: 'EMI calculator',
    lede: 'The monthly instalment for any loan, plus how much of what you pay is actually interest.',
    meta: 'Calculate EMI, total interest and total repayment for home, car or personal loans. See the interest share of every instalment.',
    keywords: ['emi calculator', 'loan emi calculator', 'home loan emi'],
    fields: [
      { id: 'amount', label: 'Loan amount', type: 'number', default: 3000000, prefix: '₹', step: 50000 },
      { id: 'rate', label: 'Interest rate (annual)', type: 'number', default: 8.5, suffix: '%', step: 0.05, help: 'Enter the reducing-balance rate your lender quotes.' },
      { id: 'years', label: 'Tenure', type: 'number', default: 20, suffix: 'years', step: 1 },
    ],
    how: `
      <p>EMI is a fixed payment that clears both interest and principal over the tenure. It is computed on a reducing balance, so interest is charged only on the outstanding amount — early instalments are mostly interest, later ones mostly principal.</p>
      <p>Because the instalment is fixed but interest is front-loaded, total interest over a long tenure can approach or exceed the amount borrowed. A 20-year home loan at 8.5% costs roughly as much in interest as the principal itself.</p>
      <p>Prepaying early attacks the years when interest dominates, which is why a small prepayment in year three saves far more than the same amount paid in year fifteen.</p>`,
    points: [
      '<strong>Tenure drives total cost more than rate</strong> — stretching 15 years to 20 adds years of interest for a small drop in EMI.',
      '<strong>Interest is front-loaded</strong> — in year one of a 20-year loan, roughly 80% of each EMI is interest.',
      '<strong>Prepayment goes straight to principal</strong> — and saves all future interest on that amount.',
      '<strong>Floating rate loans reprice the EMI or the tenure</strong> — most lenders keep the EMI and shorten or extend the term.',
    ],
    faq: [
      { q: 'What is the EMI formula?', a: 'EMI = P × r × (1+r)^n ÷ ((1+r)^n − 1), where P is the principal, r the monthly rate (annual ÷ 12 ÷ 100) and n the number of months.' },
      { q: 'Does a longer tenure reduce my EMI?', a: 'Yes, but total interest rises sharply. Doubling the tenure roughly doubles the interest paid even though the EMI falls.' },
      { q: 'Is it better to prepay or invest?', a: 'Compare the loan rate with the post-tax return you expect. Prepaying a 9% loan is equivalent to a guaranteed 9% tax-free return.' },
      { q: 'Does the calculator include processing fees?', a: 'No. Lenders typically charge 0.25%–2% of the loan as a one-time fee, plus insurance in some cases.' },
    ],
  },

  /* ------------------------------------------------------------------ */
  {
    slug: 'home-loan-prepayment',
    category: 'loans',
    name: 'Home loan prepayment calculator',
    navName: 'Loan prepayment',
    title: 'Home Loan Prepayment Calculator — Interest Saved and Years Cut',
    h1: 'Home loan prepayment calculator',
    lede: 'See how much interest an extra payment saves and how many years it takes off your loan.',
    meta: 'Calculate the interest saved and tenure reduced by prepaying your home loan, with an extra monthly payment or a one-time lump sum.',
    keywords: ['home loan prepayment calculator', 'loan prepayment benefit', 'interest saved prepayment'],
    fields: [
      { id: 'amount', label: 'Outstanding loan', type: 'number', default: 3000000, prefix: '₹', step: 50000 },
      { id: 'rate', label: 'Interest rate (annual)', type: 'number', default: 8.5, suffix: '%', step: 0.05 },
      { id: 'years', label: 'Years remaining', type: 'number', default: 18, suffix: 'years', step: 1 },
      { id: 'extra', label: 'Extra amount each month', type: 'number', default: 5000, prefix: '₹', step: 500, help: 'Any regular additional payment on top of the EMI.' },
      { id: 'lump', label: 'One-time prepayment', type: 'number', default: 0, prefix: '₹', step: 25000, help: 'A single lump sum paid today. Leave as zero to ignore.' },
    ],
    how: `
      <p>Prepayment reduces the principal, and every rupee of principal removed stops earning interest for the rest of the tenure. That is why the saving compounds: a ₹5,000 monthly top-up on a ₹30 lakh loan can remove several years and several lakh in interest.</p>
      <p>The calculator runs the loan twice — once at the original EMI, once with the extra payment — and reports the difference in total interest and in months to closure. A lump sum is applied immediately to the outstanding balance before the schedule is rebuilt.</p>
      <p>Floating-rate home loans in India carry no prepayment penalty for individual borrowers. Fixed-rate loans may charge 2–3% of the amount prepaid, so check the sanction letter.</p>`,
    points: [
      '<strong>Early prepayment saves the most</strong> — interest is front-loaded, so the same rupee does far more work in year two than in year fifteen.',
      '<strong>Keep the EMI, cut the tenure</strong> — reducing the EMI instead of the tenure gives back far less interest saving.',
      '<strong>No penalty on floating home loans</strong> — RBI bars foreclosure charges for individual borrowers on floating rates.',
      '<strong>Tax benefit shrinks</strong> — prepaying reduces the interest you can claim under section 24(b).',
    ],
    faq: [
      { q: 'Is it better to prepay or increase the EMI?', a: 'Prepaying a lump sum reduces the principal immediately; increasing the EMI shortens the tenure gradually. For the same total outlay, a lump sum early usually saves more.' },
      { q: 'Can I prepay a home loan at any time?', a: 'On floating-rate loans to individuals, yes, with no charges. Fixed-rate loans may carry a fee of 2–3% of the prepaid amount.' },
      { q: 'How much should I keep before prepaying?', a: 'Keep at least six months of expenses as an emergency fund first. Prepayment is irreversible, an emergency fund is not.' },
    ],
  },

  /* ------------------------------------------------------------------ */
  {
    slug: 'sip',
    category: 'investing',
    name: 'SIP calculator',
    navName: 'SIP returns',
    title: 'SIP Calculator — Monthly Investment Growth and Returns',
    h1: 'SIP calculator',
    lede: 'What a monthly mutual fund investment becomes over time, and how much of it is your money versus returns.',
    meta: 'Calculate the future value of a monthly SIP at any expected return and tenure, with the invested amount and estimated gains separated.',
    keywords: ['sip calculator', 'mutual fund sip returns', 'sip future value'],
    fields: [
      { id: 'monthly', label: 'Monthly investment', type: 'number', default: 10000, prefix: '₹', step: 500 },
      { id: 'rate', label: 'Expected annual return', type: 'number', default: 12, suffix: '%', step: 0.5, help: 'Equity funds have historically delivered 11–13% over long periods. Use a lower figure to be conservative.' },
      { id: 'years', label: 'Investment period', type: 'number', default: 15, suffix: 'years', step: 1 },
      { id: 'step', label: 'Annual step-up', type: 'number', default: 0, suffix: '%', step: 5, help: 'Increase the SIP every year by this percentage. 10% is a common choice.' },
    ],
    how: `
      <p>A systematic investment plan buys units at a fixed rupee amount every month. When markets fall you buy more units, when they rise you buy fewer — the average cost per unit smooths out over time.</p>
      <p>The future value is computed month by month, so a step-up is handled properly: the instalment rises once a year and every subsequent contribution uses the higher amount. Compounding is monthly, at the annual return divided by twelve.</p>
      <p>The split between invested amount and gains matters for planning. In the early years almost everything is your own money; after fifteen years the gains usually exceed total contributions.</p>`,
    points: [
      '<strong>Time matters more than amount</strong> — starting ten years earlier beats doubling the monthly figure later.',
      '<strong>Returns are not linear</strong> — a 12% average can include years of −20% and +40%. The calculator shows an average, not a promise.',
      '<strong>Step-up is powerful</strong> — raising the SIP 10% a year roughly doubles the final corpus over long periods.',
      '<strong>Equity gains are taxed</strong> — 12.5% long-term capital gains tax applies above the annual exemption on equity funds.',
    ],
    faq: [
      { q: 'What return should I assume for a SIP?', a: 'For a diversified Indian equity fund, 11–12% over ten years or more is a reasonable planning figure. Use 10% if you prefer a conservative estimate.' },
      { q: 'Is SIP better than a lump sum?', a: 'SIP reduces timing risk and suits salaried cash flow. A lump sum invested for a long period often does slightly better mathematically, but with far more timing risk.' },
      { q: 'How is SIP gain taxed?', a: 'Each instalment has its own holding period. Units held over a year attract 12.5% long-term capital gains tax above the annual exemption; shorter holdings are taxed at 20%.' },
      { q: 'Can I stop a SIP anytime?', a: 'Yes. You can pause or cancel without penalty; existing units stay invested until you redeem them.' },
    ],
  },

  /* ------------------------------------------------------------------ */
  {
    slug: 'fd',
    category: 'investing',
    name: 'FD calculator',
    navName: 'FD maturity',
    title: 'FD Calculator — Fixed Deposit Maturity and Interest (India)',
    h1: 'FD calculator',
    lede: 'Maturity value of a fixed deposit with quarterly compounding, and what you actually keep after TDS.',
    meta: 'Calculate fixed deposit maturity value and interest with quarterly compounding, plus the TDS deducted on interest above the threshold.',
    keywords: ['fd calculator', 'fixed deposit maturity calculator', 'fd interest calculator'],
    fields: [
      { id: 'principal', label: 'Deposit amount', type: 'number', default: 500000, prefix: '₹', step: 10000 },
      { id: 'rate', label: 'Interest rate (annual)', type: 'number', default: 7.25, suffix: '%', step: 0.05 },
      { id: 'years', label: 'Tenure', type: 'number', default: 3, suffix: 'years', step: 1 },
      { id: 'slab', label: 'Your income tax slab', type: 'select', default: '30', options: [['0', 'No tax'], ['5', '5%'], ['20', '20%'], ['30', '30%']], help: 'Interest is added to your income and taxed at your slab rate.' },
    ],
    how: `
      <p>Banks compound fixed deposits quarterly. The maturity value uses the quarterly rate — annual rate divided by four — raised to the number of quarters, which is why the effective annual yield is slightly higher than the quoted rate.</p>
      <p>Interest is fully taxable at your slab rate, not at a flat rate. Banks deduct TDS at 10% when interest crosses the threshold in a financial year, but the final liability depends on your slab — a 30% taxpayer owes more and settles it while filing.</p>
      <p>Senior citizens usually earn an additional 0.50% and have a higher TDS threshold. The effective yield shown here is the annualised return after compounding, before tax.</p>`,
    points: [
      '<strong>Quarterly compounding beats simple interest</strong> — a 7.25% FD yields about 7.45% effective annually.',
      '<strong>Interest is taxed every year</strong> — even on a cumulative FD, you owe tax on accrued interest annually.',
      '<strong>TDS is not the final tax</strong> — it is a prepayment; your slab decides the real liability.',
      '<strong>Premature withdrawal cuts the rate</strong> — typically 0.5–1% lower than the contracted rate.',
      '<strong>Deposit insurance covers ₹5 lakh</strong> per depositor per bank, so split large amounts across banks.',
    ],
    faq: [
      { q: 'How is FD interest calculated?', a: 'A = P × (1 + r/4)^(4t), where P is the principal, r the annual rate as a decimal and t the tenure in years. Banks compound quarterly.' },
      { q: 'Is FD interest taxable?', a: 'Yes, fully, at your slab rate. It is declared under income from other sources.' },
      { q: 'What is the TDS threshold on FD interest?', a: 'Banks deduct 10% TDS once interest in a financial year crosses the threshold set for your category. Even below the threshold, the interest is taxable.' },
      { q: 'Is a cumulative FD better than a payout FD?', a: 'Cumulative FDs compound and build a larger corpus; payout FDs give regular income. For accumulation, cumulative wins.' },
    ],
  },

  /* ------------------------------------------------------------------ */
  {
    slug: 'gratuity',
    category: 'salary',
    name: 'Gratuity calculator',
    navName: 'Gratuity',
    title: 'Gratuity Calculator — Payment on Resignation or Retirement (India)',
    h1: 'Gratuity calculator',
    lede: 'The lump sum you are owed after five years of service, calculated on last drawn basic and dearness allowance.',
    meta: 'Calculate gratuity under the Payment of Gratuity Act using last drawn basic plus DA and years of service, with the ₹20 lakh exemption limit.',
    keywords: ['gratuity calculator', 'gratuity calculation formula', 'gratuity on resignation'],
    fields: [
      { id: 'basic', label: 'Last drawn basic + DA (monthly)', type: 'number', default: 40000, prefix: '₹', step: 1000 },
      { id: 'years', label: 'Years of service', type: 'number', default: 7, suffix: 'years', step: 1 },
      { id: 'months', label: 'Extra months', type: 'number', default: 0, suffix: 'months', step: 1, help: 'More than six months counts as a full year.' },
    ],
    how: `
      <p>Gratuity is governed by the Payment of Gratuity Act, 1972. It is payable after five continuous years of service, and the formula for covered establishments is 15 days of wages for each completed year.</p>
      <p>Fifteen days is expressed as 15/26 of monthly basic plus dearness allowance, because a month is treated as 26 working days. Service of more than six months in the final year is rounded up to a full year.</p>
      <p>Up to ₹20 lakh is exempt from income tax. Anything above that is taxable as salary income. For employees not covered by the Act, the divisor is 30 instead of 26, which produces a smaller amount.</p>`,
    points: [
      '<strong>Five years is the threshold</strong> — waived on death or disablement, and on termination in some cases.',
      '<strong>Only basic plus DA counts</strong> — HRA, special allowance and bonus are excluded.',
      '<strong>Six months rounds up</strong> — 7 years and 7 months counts as 8 years.',
      '<strong>₹20 lakh is tax-free</strong> — the exemption is a lifetime limit across employers.',
      '<strong>Employers often provision 4.81%</strong> of basic each year, which is exactly 15/26 divided by 12.',
    ],
    faq: [
      { q: 'What is the gratuity formula?', a: 'Gratuity = (15 ÷ 26) × last drawn monthly basic plus DA × completed years of service, for establishments covered by the Act.' },
      { q: 'Do I get gratuity if I resign before five years?', a: 'No, not under the Act. Five continuous years of service is required, unless service ends due to death or disablement.' },
      { q: 'Is gratuity taxable?', a: 'Up to ₹20 lakh is exempt for employees covered by the Act. The excess is added to your salary income and taxed at your slab rate.' },
      { q: 'Does gratuity count towards CTC?', a: 'Yes, most employers include a gratuity provision of about 4.81% of basic in CTC, though it is paid only when you leave after five years.' },
    ],
  },

  /* ------------------------------------------------------------------ */
  {
    slug: 'gst',
    category: 'business',
    name: 'GST calculator',
    navName: 'GST',
    title: 'GST Calculator — Add or Remove GST at 5%, 12%, 18% and 28%',
    h1: 'GST calculator',
    lede: 'Add GST to a base price or extract it from an inclusive price, with the CGST and SGST split for intra-state sales.',
    meta: 'Calculate GST inclusive and exclusive amounts at 5%, 12%, 18% and 28%, with the CGST and SGST split for intra-state transactions.',
    keywords: ['gst calculator', 'reverse gst calculation', 'cgst sgst calculator'],
    fields: [
      { id: 'amount', label: 'Amount', type: 'number', default: 10000, prefix: '₹', step: 100 },
      { id: 'mode', label: 'Amount is', type: 'select', default: 'exclusive', options: [['exclusive', 'Before GST — add GST'], ['inclusive', 'Including GST — remove GST']] },
      { id: 'rate', label: 'GST rate', type: 'select', default: '18', options: [['5', '5%'], ['12', '12%'], ['18', '18%'], ['28', '28%']] },
      { id: 'supply', label: 'Supply type', type: 'select', default: 'intra', options: [['intra', 'Intra-state — CGST + SGST'], ['inter', 'Inter-state — IGST']] },
    ],
    how: `
      <p>GST is a destination-based tax on the value added at each stage. For a sale within the same state, the rate is split equally between CGST and SGST. For a sale across states, the full rate is charged as IGST and the revenue is apportioned between the two governments.</p>
      <p>Adding GST is straightforward multiplication. Removing it is not — dividing an inclusive price by 1.18 is correct, but subtracting 18% from it is not, and that mistake understates the base by about 3%.</p>
      <p>Businesses with turnover above the threshold must register, charge GST on invoices and file periodic returns. Input tax credit lets them offset GST already paid on purchases against the GST collected on sales.</p>`,
    points: [
      '<strong>Never subtract the rate to reverse GST</strong> — divide by (1 + rate) instead.',
      '<strong>CGST and SGST are equal halves</strong> — each gets 9% on an 18% intra-state sale.',
      '<strong>IGST applies across states</strong> — and on imports.',
      '<strong>Composition scheme</strong> — small businesses can pay a flat rate and skip input credit.',
      '<strong>Input tax credit</strong> — GST paid on business purchases is recoverable against output GST.',
    ],
    faq: [
      { q: 'How do I remove GST from a total?', a: 'Divide the inclusive amount by (1 + rate). For 18%, divide by 1.18. The base is ₹10,000 for an inclusive price of ₹11,800.' },
      { q: 'What is the difference between CGST, SGST and IGST?', a: 'CGST and SGST are the central and state shares of an intra-state sale, each half the rate. IGST is the full rate on an inter-state sale, collected by the centre and shared with the destination state.' },
      { q: 'Which GST rate applies to my product?', a: 'Rates are fixed by HSN classification: 5% for many essentials, 12% and 18% for most goods and services, 28% for luxury items. Check the schedule for your HSN or SAC code.' },
      { q: 'Is GST charged on the discounted price?', a: 'Yes, GST applies to the transaction value after trade discounts shown on the invoice.' },
    ],
  },
];

export const bySlug = Object.fromEntries(calculators.map((c) => [c.slug, c]));
