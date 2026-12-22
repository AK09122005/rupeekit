// Every calculator: fields, copy, formula explanation, FAQs.
// Copy is country-agnostic: the selected country supplies currency, tax
// brackets, social contributions and default rates at runtime.
//
// Field extras:
//   currency: true    → prefix is replaced by the selected country's symbol
//   defaultKey: '...' → value comes from the country's defaults (falls back to `default`)

export const categories = [
  { id: 'salary', name: 'Salary & take-home' },
  { id: 'tax', name: 'Income tax' },
  { id: 'loans', name: 'Loans & repayments' },
  { id: 'investing', name: 'Investing & saving' },
  { id: 'planning', name: 'Planning' },
];

export const calculators = [
  /* ------------------------------------------------------------------ */
  {
    slug: 'take-home-salary',
    category: 'salary',
    name: 'Take-home salary calculator',
    navName: 'Take-home salary',
    title: 'Take-Home Salary Calculator — Gross to Net Pay After Tax (Worldwide)',
    h1: 'Take-home salary calculator',
    lede: 'Your gross salary is not what reaches your bank account. Pick your country and see the monthly net pay after income tax and social contributions.',
    meta: 'Convert gross salary to monthly take-home pay after income tax and social contributions. National rules for 24 countries, in local currency.',
    keywords: ['take home salary calculator', 'gross to net calculator', 'net pay calculator'],
    fields: [
      { id: 'salary', label: 'Gross annual salary', type: 'number', currency: true, defaultKey: 'salary', default: 75000, step: 1000, help: 'Salary before income tax and employee social contributions.' },
    ],
    how: `
      <p>Take-home pay is gross salary minus the two things almost every tax system deducts from a payslip: personal income tax and the employee's share of social insurance. Income tax is usually progressive — each band of income is taxed at its own rate, so only the income above a threshold pays the higher rate. Most countries also give a standard deduction or personal allowance before any tax is charged.</p>
      <p>Social contributions fund pensions, health care and unemployment insurance. Some are flat percentages of gross pay, some stop at a ceiling, and some are progressive. The breakdown on this page lists each contribution separately so you can see where the money goes.</p>
      <p>Select your country in the header. The calculator switches currency, tax brackets, allowance and social contribution rules to that country's national system, and shows the annual and monthly net pay.</p>`,
    points: [
      '<strong>Gross is not net</strong> — income tax and employee social contributions are both taken out before your salary reaches your account.',
      '<strong>Progressive rates</strong> — moving into a higher tax band does not tax all your income at that rate, only the part inside the band.',
      '<strong>National level only</strong> — state, provincial and local income taxes are not included, because they vary by region.',
      '<strong>Your payslip may differ</strong> — pension top-ups, health insurance premiums, benefits and tax credits change the exact figure.',
      '<strong>Nothing is stored</strong> — the calculation runs entirely in your browser.',
    ],
    faq: [
      { q: 'How is take-home salary calculated?', a: 'Start with gross salary. Subtract the country\'s standard allowance or deduction, apply the income tax brackets to what is left (and any tax credit), then subtract employee social contributions such as pension or health insurance. The result is annual net pay; divide by twelve for the monthly figure.' },
      { q: 'Why is my actual payslip different?', a: 'This calculator uses national rules and a standard single-person model. Employers may deduct extra items such as private pension contributions, health plan premiums or company benefits, and local or state taxes are not included.' },
      { q: 'Does it include state or provincial taxes?', a: 'No. Only national or federal income tax and national employee social contributions are modelled. Countries with significant sub-national taxes — such as the United States, Canada and Australia — will have a lower actual net pay in many regions.' },
      { q: 'What about bonuses and variable pay?', a: 'Enter fixed annual salary only. Bonuses are taxed when paid and can be withheld at a different rate, so including them here would distort the monthly picture.' },
    ],
  },

  /* ------------------------------------------------------------------ */
  {
    slug: 'income-tax',
    category: 'tax',
    name: 'Income tax calculator',
    navName: 'Income tax',
    title: 'Income Tax Calculator — National Rates for 24 Countries',
    h1: 'Income tax calculator',
    lede: 'Work out personal income tax and social contributions on an annual income, using the national brackets and allowance for your country.',
    meta: 'Calculate personal income tax and employee social contributions for 24 countries, with tax brackets, allowances, credits and effective tax rate.',
    keywords: ['income tax calculator', 'tax bracket calculator', 'net income calculator'],
    fields: [
      { id: 'income', label: 'Gross annual income', type: 'number', currency: true, defaultKey: 'salary', default: 75000, step: 1000, help: 'Total income before tax, in local currency.' },
    ],
    how: `
      <p>Income tax is charged on taxable income — gross income minus the standard allowance or deduction — band by band. Each band's slice is multiplied by its own rate and the results are added together. That is why the rate on your last unit of income (the marginal rate) is higher than the average rate you actually pay.</p>
      <p>Many countries then apply a tax credit or rebate that reduces the bill directly, and charge employee social contributions separately on gross pay. The result section shows both, plus your net annual and monthly income and the effective tax rate.</p>
      <p>Choose your country in the header to switch brackets, currency and social contribution rules. The tax rules table on this page updates to show the exact bands being applied.</p>`,
    points: [
      '<strong>Marginal versus average rate</strong> — the marginal rate applies to your next unit of income; the effective rate is total tax divided by gross income, and is always lower.',
      '<strong>Allowances matter</strong> — a standard deduction reduces taxable income before any rate is applied.',
      '<strong>Credits are better than deductions</strong> — a credit reduces tax directly, so each unit of credit is worth a full unit of tax.',
      '<strong>Social contributions are separate</strong> — they are not income tax, but they still leave your pocket.',
      '<strong>National estimates</strong> — regional and local income taxes are excluded.',
    ],
    faq: [
      { q: 'How is income tax calculated?', a: 'Taxable income is gross income minus the standard allowance. Each tax bracket rate is applied only to the slice of income inside that bracket, then the results are added. Any fixed credit or rebate is subtracted from the total.' },
      { q: 'What is an effective tax rate?', a: 'Total tax divided by gross income. Because only the top slice is taxed at the highest rate, the effective rate is always below your marginal rate.' },
      { q: 'Are local or state taxes included?', a: 'No. The calculator applies national or federal rules only. Regional and local income taxes vary widely and are not modelled.' },
      { q: 'Why does the calculator ask for annual income?', a: 'Annual income makes brackets comparable across countries — some systems publish monthly tables, others annual ones, and this tool converts everything to an annual basis.' },
    ],
  },

  /* ------------------------------------------------------------------ */
  {
    slug: 'salary-raise',
    category: 'salary',
    name: 'Salary raise calculator',
    navName: 'Salary raise',
    title: 'Salary Raise Calculator — Percentage Increase and After-Tax Gain',
    h1: 'Salary raise calculator',
    lede: 'Work out the percentage raise between two salaries, and see what the increase is actually worth after tax each month.',
    meta: 'Calculate a salary raise percentage from current and new gross salary, and see the real monthly take-home increase after income tax.',
    keywords: ['salary raise calculator', 'salary increase percentage', 'pay rise calculator'],
    fields: [
      { id: 'oldSalary', label: 'Current annual salary', type: 'number', currency: true, defaultKey: 'salary', default: 75000, step: 1000 },
      { id: 'newSalary', label: 'New annual salary', type: 'number', currency: true, defaultKey: 'salaryRaise', default: 97500, step: 1000 },
    ],
    how: `
      <p>A raise percentage is the increase divided by the old salary: <em>(new − old) ÷ old × 100</em>. Dividing by the new figure understates the raise — going from 75,000 to 98,000 is a 30.7% raise, not 23.5%.</p>
      <p>The number that matters more is the change in take-home pay. Because income tax is progressive, extra income at the top is taxed at your marginal rate plus social contributions. A 30% raise can therefore deliver noticeably less than 30% more cash each month.</p>
      <p>Select your country in the header. Both salaries are run through that country's income tax and social contribution rules, so the monthly difference is a genuine after-tax comparison rather than a ratio of gross figures.</p>`,
    points: [
      '<strong>Always divide by the old salary</strong> — that is what a percentage raise conventionally means.',
      '<strong>Tax is progressive</strong> — the extra income is taxed at your marginal rate, not your average rate.',
      '<strong>Social contributions rise too</strong> — a higher salary means larger pension or insurance deductions.',
      '<strong>Watch variable pay</strong> — a raise loaded into a bonus or commission is not guaranteed monthly cash.',
      '<strong>Check the monthly change</strong> — that is the figure your budget actually feels.',
    ],
    faq: [
      { q: 'How do I calculate a raise percentage?', a: 'Subtract the old salary from the new salary, divide by the old salary, and multiply by 100. From 75,000 to 98,000 is a 30.67% raise.' },
      { q: 'Why is the take-home increase smaller than the raise percentage?', a: 'Income tax is progressive and social contributions rise with gross salary. Extra income near the top is taxed at your marginal rate rather than your average rate, so net pay rises by less than gross pay.' },
      { q: 'Does the calculator include bonuses?', a: 'No. Enter fixed annual salary for both figures. Bonuses are taxed when paid and their withholding can differ.' },
      { q: 'What if the new salary is lower?', a: 'The calculator still works — a negative percentage shows a pay cut and a negative monthly change shows how much take-home falls.' },
    ],
  },

  /* ------------------------------------------------------------------ */
  {
    slug: 'loan',
    category: 'loans',
    name: 'Loan repayment calculator',
    navName: 'Loan repayment',
    title: 'Loan Repayment Calculator (EMI) — Monthly Payment, Interest and Total Cost',
    h1: 'Loan repayment calculator',
    lede: 'The fixed monthly payment for any loan, plus how much of what you pay over the full term is actually interest.',
    meta: 'Calculate the monthly repayment (EMI), total interest and total cost of a loan for any amount, rate and term, in your local currency.',
    keywords: ['loan calculator', 'emi calculator', 'monthly payment calculator', 'loan interest calculator'],
    fields: [
      { id: 'amount', label: 'Loan amount', type: 'number', currency: true, defaultKey: 'loan', default: 300000, step: 1000 },
      { id: 'rate', label: 'Annual interest rate', type: 'number', defaultKey: 'loanRate', default: 6.5, suffix: '%', step: 0.05, help: 'The reducing-balance rate quoted by the lender.' },
      { id: 'years', label: 'Term', type: 'number', default: 20, suffix: 'years', step: 1 },
    ],
    how: `
      <p>A loan repayment is a fixed monthly instalment that clears both interest and principal over the term. Interest is charged on the outstanding balance, so early payments are mostly interest and later payments are mostly principal.</p>
      <p>The formula is <em>M = P × r × (1+r)^n ÷ ((1+r)^n − 1)</em>, where P is the principal, r the monthly interest rate (annual rate ÷ 12 ÷ 100) and n the number of monthly payments.</p>
      <p>Because the payment is fixed while interest is front-loaded, a long term can make total interest approach or exceed the amount borrowed. That is why the term matters at least as much as the interest rate.</p>`,
    points: [
      '<strong>Term drives total cost</strong> — stretching a loan from 15 to 20 years lowers the monthly payment but adds years of interest.',
      '<strong>Interest is front-loaded</strong> — in the first years most of each payment covers interest rather than principal.',
      '<strong>Overpaying helps early</strong> — an extra payment in year one saves far more than the same amount paid in year fifteen.',
      '<strong>Compare the APR, not just the rate</strong> — fees and insurance raise the true cost of borrowing.',
      '<strong>Fixed versus variable</strong> — a variable-rate loan can reprice, changing the payment or the remaining term.',
    ],
    faq: [
      { q: 'What is the loan repayment formula?', a: 'M = P × r × (1+r)^n ÷ ((1+r)^n − 1), where P is the loan amount, r the monthly rate (annual ÷ 12 ÷ 100) and n the number of months.' },
      { q: 'Does a longer term reduce monthly cost?', a: 'Yes, but total interest rises sharply. Doubling the term roughly doubles the interest paid even though the monthly payment falls.' },
      { q: 'Does this include fees or insurance?', a: 'No. Lenders may charge arrangement fees, valuation fees or insurance that are not part of the monthly repayment.' },
      { q: 'Is the rate fixed or variable in this calculation?', a: 'The calculation assumes the quoted annual rate stays unchanged for the whole term. If the loan is variable, the payment will change when rates change.' },
    ],
  },

  /* ------------------------------------------------------------------ */
  {
    slug: 'loan-prepayment',
    category: 'loans',
    name: 'Loan prepayment calculator',
    navName: 'Loan prepayment',
    title: 'Loan Prepayment Calculator — Interest Saved and Time Cut',
    h1: 'Loan prepayment calculator',
    lede: 'See how much interest an extra monthly payment or a lump sum saves, and how many months it takes off your loan.',
    meta: 'Calculate the interest saved and term reduced by overpaying a loan monthly or with a lump sum, in your local currency.',
    keywords: ['loan prepayment calculator', 'overpayment calculator', 'interest saved calculator'],
    fields: [
      { id: 'amount', label: 'Outstanding loan', type: 'number', currency: true, defaultKey: 'loan', default: 300000, step: 1000 },
      { id: 'rate', label: 'Annual interest rate', type: 'number', defaultKey: 'loanRate', default: 6.5, suffix: '%', step: 0.05 },
      { id: 'years', label: 'Years remaining', type: 'number', default: 20, suffix: 'years', step: 1 },
      { id: 'extra', label: 'Extra payment each month', type: 'number', currency: true, defaultKey: 'extraPayment', default: 600, step: 50, help: 'A regular additional payment on top of the instalment.' },
      { id: 'lump', label: 'One-time lump sum today', type: 'number', currency: true, default: 0, step: 500, help: 'Leave as zero to ignore.' },
    ],
    how: `
      <p>Prepayment reduces the principal, and every unit of principal removed stops attracting interest for the rest of the term. The saving therefore compounds: a small regular overpayment early in a long loan can remove years and a large amount of interest.</p>
      <p>The calculator runs the loan twice — once at the original instalment, once with the extra payment — and reports the difference in total interest and in months to closure. A lump sum is applied to the balance before the schedule is rebuilt.</p>
      <p>Whether overpaying is allowed, and whether there is a fee, depends on the lender and the loan type. Check the loan agreement before assuming penalty-free prepayment.</p>`,
    points: [
      '<strong>Early overpayments save the most</strong> — interest is front-loaded, so the same amount does more work in year two than in year fifteen.',
      '<strong>Monthly extras add up</strong> — a modest consistent overpayment can cut years from a long loan.',
      '<strong>Keep the instalment, reduce the term</strong> — lowering the payment instead of the term gives back far less interest saving.',
      '<strong>Check prepayment fees</strong> — some fixed-rate or personal loans charge a fee for early repayment.',
      '<strong>Keep an emergency fund first</strong> — overpaying is irreversible; savings are not.',
    ],
    faq: [
      { q: 'Is it better to overpay monthly or with a lump sum?', a: 'A lump sum reduces the balance immediately and saves the most for a given amount. A monthly overpayment spreads the cost. For the same total amount paid early, the lump sum usually wins.' },
      { q: 'How much does an extra payment save?', a: 'It depends on the rate and remaining term. On long, high-interest loans early overpayments save many times their value in future interest; on short, low-rate loans the saving is modest.' },
      { q: 'What if my lender charges a prepayment fee?', a: 'Compare the fee with the interest saved. If the fee exceeds the saving, or the loan\'s rate is below what your money could earn elsewhere after tax, overpaying may not be the best use of cash.' },
      { q: 'Should I reduce the payment or the term?', a: 'Reducing the term saves more interest. Reducing the payment lowers monthly pressure but gives back most of the interest saving, because the balance stays higher for longer.' },
    ],
  },

  /* ------------------------------------------------------------------ */
  {
    slug: 'monthly-investment',
    category: 'investing',
    name: 'Monthly investment calculator',
    navName: 'Monthly investment',
    title: 'Monthly Investment Calculator — Growth, Returns and Step-Up',
    h1: 'Monthly investment calculator',
    lede: 'What a regular monthly investment becomes over time, and how much of the final value is your money versus investment returns.',
    meta: 'Calculate the future value of a monthly investment at any expected return and term, with optional annual step-up, in your local currency.',
    keywords: ['monthly investment calculator', 'sip calculator', 'systematic investment future value'],
    fields: [
      { id: 'monthly', label: 'Monthly investment', type: 'number', currency: true, defaultKey: 'monthlyInvestment', default: 500, step: 50 },
      { id: 'rate', label: 'Expected annual return', type: 'number', defaultKey: 'investReturn', default: 8, suffix: '%', step: 0.5, help: 'A diversified equity portfolio has historically averaged 7–10% over long periods. Use a lower figure to be conservative.' },
      { id: 'years', label: 'Investment period', type: 'number', default: 15, suffix: 'years', step: 1 },
      { id: 'step', label: 'Annual step-up', type: 'number', default: 0, suffix: '%', step: 1, help: 'Increase the monthly amount every year by this percentage. 5–10% is common.' },
    ],
    how: `
      <p>A regular monthly investment buys assets at a fixed amount every month. When markets fall you buy more units, when they rise you buy fewer, so the average cost per unit smooths out over time.</p>
      <p>The future value is calculated month by month with monthly compounding at the annual return divided by twelve. A step-up is handled properly: the contribution rises once a year and every later month uses the higher amount.</p>
      <p>The split between contributions and gains matters for planning. In the early years almost everything is your own money; over long periods, compounded gains typically exceed everything you contributed.</p>`,
    points: [
      '<strong>Time matters more than timing</strong> — starting early beats trying to pick the perfect entry point.',
      '<strong>Returns are not linear</strong> — an 8% average can include years of −20% and +30%. This shows an average, not a promise.',
      '<strong>Step-up is powerful</strong> — raising contributions with your salary compounds into a much larger final value.',
      '<strong>Fees compound too</strong> — high fund charges reduce the final value just as surely as lower returns.',
      '<strong>Tax depends on the wrapper</strong> — retirement accounts, index funds and savings accounts are taxed differently in each country.',
    ],
    faq: [
      { q: 'What return should I assume?', a: 'For a diversified global equity portfolio, 6–8% a year over ten years or more is a commonly used planning range, lower for bonds or cash. Use a conservative figure and test a lower rate too.' },
      { q: 'Is regular investing better than a lump sum?', a: 'Regular investing reduces timing risk and fits salaried cash flow. A lump sum invested for a long period often does slightly better mathematically, but with much more timing risk.' },
      { q: 'How is the final value calculated?', a: 'Each month the balance grows by the monthly return and the contribution is added. With a step-up, the contribution increases by the chosen percentage at the end of each year.' },
      { q: 'Can I stop a monthly investment anytime?', a: 'Yes, usually without penalty. Existing investments stay invested until you sell or redeem them, and tax applies when you do.' },
    ],
  },

  /* ------------------------------------------------------------------ */
  {
    slug: 'compound-interest',
    category: 'investing',
    name: 'Compound interest calculator',
    navName: 'Compound interest',
    title: 'Compound Interest Calculator — Lump Sum Growth and Maturity',
    h1: 'Compound interest calculator',
    lede: 'See what a lump sum grows to with compound interest, and how much of the final value comes from the interest itself.',
    meta: 'Calculate compound interest on a lump sum with annual, quarterly or monthly compounding, plus the effective annual yield.',
    keywords: ['compound interest calculator', 'lump sum growth calculator', 'savings maturity calculator'],
    fields: [
      { id: 'principal', label: 'Initial amount', type: 'number', currency: true, defaultKey: 'savingsLump', default: 10000, step: 100 },
      { id: 'rate', label: 'Annual interest rate', type: 'number', defaultKey: 'savingsRate', default: 4, suffix: '%', step: 0.05 },
      { id: 'years', label: 'Number of years', type: 'number', default: 10, suffix: 'years', step: 1 },
      { id: 'freq', label: 'Compounding frequency', type: 'select', default: 'annually', options: [['annually', 'Annually'], ['quarterly', 'Quarterly'], ['monthly', 'Monthly']] },
    ],
    how: `
      <p>Compound interest pays interest on your original amount and on interest already earned. The formula is <em>A = P × (1 + r ÷ n)^(n × t)</em>, where P is the initial amount, r the annual rate as a decimal, n the number of compounding periods a year and t the number of years.</p>
      <p>The more often interest is compounded, the higher the effective annual yield compared with the quoted rate. Quarterly compounding is common for term deposits and fixed deposits, while daily or monthly compounding appears on savings accounts.</p>
      <p>Interest is shown before tax. In most countries interest income is taxable each year at your marginal rate, even when it is reinvested, which lowers the real return.</p>`,
    points: [
      '<strong>Compounding frequency matters</strong> — the same quoted rate yields slightly more when compounded more often.',
      '<strong>Effective yield is the number to compare</strong> — it converts the quoted rate into what you actually earn in a year.',
      '<strong>Tax cuts the real return</strong> — interest income is usually taxed at your marginal rate each year.',
      '<strong>Inflation cuts it further</strong> — use the real return after inflation when planning long-term goals.',
      '<strong>Fixed-rate savings carry inflation risk</strong> — a rate fixed for years can fall behind prices.',
    ],
    faq: [
      { q: 'How does compound interest work?', a: 'Each period, interest is calculated on the opening balance and added to it. The next period earns interest on the larger balance, so growth accelerates over time.' },
      { q: 'What is the difference between quoted rate and effective yield?', a: 'The quoted rate is the nominal annual rate. Effective yield is what you actually earn after compounding within the year — slightly higher when compounding is more frequent.' },
      { q: 'Is compound interest taxable?', a: 'In most countries interest earned is taxable at your income tax rate, usually when it accrues, even if paid at maturity. Tax rules vary by country.' },
      { q: 'How is the calculator treating deposits?', a: 'It assumes a single initial amount left untouched for the whole term. For regular monthly deposits, use the monthly investment calculator instead.' },
    ],
  },

  /* ------------------------------------------------------------------ */
  {
    slug: 'vat',
    category: 'tax',
    name: 'VAT / GST / sales tax calculator',
    navName: 'VAT / GST',
    title: 'VAT, GST and Sales Tax Calculator — Add or Remove Tax',
    h1: 'VAT / GST / sales tax calculator',
    lede: 'Add tax to a net price or extract it from a tax-inclusive price, using your country\'s rate as the default.',
    meta: 'Calculate VAT, GST or sales tax on any amount, adding or removing tax at your country\'s standard rate, in local currency.',
    keywords: ['vat calculator', 'gst calculator', 'sales tax calculator', 'reverse vat calculator'],
    fields: [
      { id: 'amount', label: 'Amount', type: 'number', currency: true, defaultKey: 'vatAmount', default: 1000, step: 10 },
      { id: 'mode', label: 'The amount is', type: 'select', default: 'exclusive', options: [['exclusive', 'Before tax — add tax'], ['inclusive', 'Including tax — remove tax']] },
      { id: 'rate', label: 'Tax rate', type: 'number', default: 20, suffix: '%', step: 0.5, help: 'Filled with your country\'s standard rate. Change it for a reduced rate.' },
    ],
    how: `
      <p>Consumption taxes — VAT, GST or sales tax — are charged on the price of most goods and services. The standard rate differs by country, with reduced rates for essentials in many places.</p>
      <p>Adding tax is straightforward: multiply the net price by the rate. Removing tax from an inclusive total is not — divide the total by (1 + rate) instead of subtracting the rate. Subtracting 20% from a tax-inclusive price overstates the base by about 4%.</p>
      <p>The default rate comes from the selected country. Override it to test a reduced or higher rate, or a state or regional sales tax rate.</p>`,
    points: [
      '<strong>Never subtract the rate to remove tax</strong> — divide by (1 + rate) instead.',
      '<strong>Tax-inclusive back-calculation</strong> — base = total ÷ (1 + rate); tax = total − base.',
      '<strong>Reduced rates exist</strong> — many countries apply lower rates to food, books, energy or children\'s goods.',
      '<strong>Cross-border sales differ</strong> — destination rules and reverse charge can change who charges the tax.',
      '<strong>US sales tax varies</strong> — it is set by states and localities and added at checkout, not a national VAT.',
    ],
    faq: [
      { q: 'How do I remove tax from an inclusive price?', a: 'Divide the inclusive amount by (1 + rate). At 20%, divide by 1.20: an inclusive price of 1,200 has a net price of 1,000 and 200 of tax.' },
      { q: 'Why does subtracting the percentage give the wrong answer?', a: 'Because the tax was calculated on the smaller net price, not on the total. Subtracting 20% from 1,200 gives 960 instead of the correct 1,000.' },
      { q: 'Which rate should I use?', a: 'The calculator fills in your country\'s standard rate. Reduced rates apply to specific categories, and US sales tax depends on state and city.' },
      { q: 'What is the difference between VAT and GST?', a: 'Both are multi-stage consumption taxes collected on the value added at each stage. GST is the name used in countries such as India, Australia, Canada and Singapore; VAT is used in the UK, EU and many others. The arithmetic is the same.' },
    ],
  },

  /* ------------------------------------------------------------------ */
  {
    slug: 'savings-goal',
    category: 'planning',
    name: 'Savings goal calculator',
    navName: 'Savings goal',
    title: 'Savings Goal Calculator — How Much to Save Each Month',
    h1: 'Savings goal calculator',
    lede: 'How much you need to set aside each month to reach a target amount by a given date, assuming a return on your savings.',
    meta: 'Calculate the monthly saving needed to reach a financial goal, accounting for money already saved and expected investment return.',
    keywords: ['savings goal calculator', 'monthly saving calculator', 'how much to save calculator'],
    fields: [
      { id: 'target', label: 'Savings goal', type: 'number', currency: true, defaultKey: 'goal', default: 150000, step: 500 },
      { id: 'saved', label: 'Already saved', type: 'number', currency: true, default: 0, step: 500 },
      { id: 'years', label: 'Years to goal', type: 'number', default: 10, suffix: 'years', step: 1 },
      { id: 'rate', label: 'Expected annual return', type: 'number', defaultKey: 'investReturn', default: 8, suffix: '%', step: 0.5, help: 'Use the rate on the account or investments that will hold the savings.' },
    ],
    how: `
      <p>The calculator divides the goal into two parts. Money you have already saved grows at the expected return for the whole period. The shortfall is covered by a fixed monthly contribution that also compounds each month.</p>
      <p>Because the contributions earn returns too, the monthly amount needed is much smaller than the goal divided by the number of months — the longer the horizon and the higher the return, the bigger that gap becomes.</p>
      <p>For a short or safe goal, use a low return or zero to see the plain amount you need to put aside each month.</p>`,
    points: [
      '<strong>Starting early shrinks the monthly amount</strong> — time does more work than the contribution itself.',
      '<strong>Existing savings help twice</strong> — they grow and they reduce the amount you need to add.',
      '<strong>Use a realistic return</strong> — cash savings might earn 3–4%, diversified investments more over long periods, but with volatility.',
      '<strong>Round up the contribution</strong> — markets do not deliver a smooth return, so a small buffer helps.',
      '<strong>Recheck each year</strong> — update the balance, the horizon and the rate as life changes.',
    ],
    faq: [
      { q: 'How is the monthly saving calculated?', a: 'The future value of the amount already saved is subtracted from the goal. The remaining shortfall is converted to a level monthly contribution using the annuity formula at the monthly return rate.' },
      { q: 'What if I set the return to zero?', a: 'Then the calculator simply divides the remaining goal by the number of months — useful for short-term goals held in cash.' },
      { q: 'Should I include inflation?', a: 'The goal is entered in today\'s money, so enter a return net of inflation (the real return) if you want the target to keep its purchasing power.' },
      { q: 'Does this account for taxes on returns?', a: 'No. Taxes on interest, dividends or gains vary by country and account type. Reducing the return assumption is a simple way to allow for them.' },
    ],
  },

  /* ------------------------------------------------------------------ */
  {
    slug: 'inflation',
    category: 'planning',
    name: 'Inflation calculator',
    navName: 'Inflation',
    title: 'Inflation Calculator — Future Cost and Purchasing Power',
    h1: 'Inflation calculator',
    lede: 'What today\'s money will cost in the future, and what a sum set aside today will be worth after years of rising prices.',
    meta: 'Calculate the future cost of goods and the loss of purchasing power caused by inflation, using your country\'s inflation rate as the default.',
    keywords: ['inflation calculator', 'purchasing power calculator', 'future cost calculator'],
    fields: [
      { id: 'amount', label: 'Amount today', type: 'number', currency: true, defaultKey: 'expense', default: 2000, step: 100 },
      { id: 'years', label: 'Years from now', type: 'number', default: 10, suffix: 'years', step: 1 },
      { id: 'rate', label: 'Annual inflation rate', type: 'number', defaultKey: 'inflation', default: 2.5, suffix: '%', step: 0.25, help: 'Filled with your country\'s recent inflation rate. Long-run targets are often around 2%.' },
    ],
    how: `
      <p>Inflation means the same basket of goods costs more over time. The future cost is <em>A = P × (1 + i)^t</em>, where P is today's amount, i the annual inflation rate as a decimal and t the number of years.</p>
      <p>The reverse calculation shows purchasing power: the same sum of money left under the mattress buys less in the future. Dividing by (1 + i)^t gives what today's amount will be worth in today's purchasing power.</p>
      <p>Central banks in many countries target inflation around 2% a year, but actual inflation varies by country and by category of spending.</p>`,
    points: [
      '<strong>Small rates compound</strong> — at 3% inflation, prices rise about 34% in ten years.',
      '<strong>Cash loses value</strong> — money earning below the inflation rate loses purchasing power in real terms.',
      '<strong>Categories differ</strong> — housing, education and healthcare often rise faster than the headline rate.',
      '<strong>Wages can lag</strong> — your real pay falls if inflation outpaces your salary increases.',
      '<strong>Use real returns</strong> — when planning, subtract inflation from the return you expect.',
    ],
    faq: [
      { q: 'How is future cost calculated?', a: 'Multiply today\'s amount by (1 + inflation rate) raised to the number of years. At 3% over ten years, 1,000 becomes about 1,344.' },
      { q: 'What is purchasing power?', a: 'It is the amount of goods and services a sum of money can buy. Inflation reduces purchasing power over time.' },
      { q: 'Which inflation rate should I use?', a: 'The calculator fills in a recent national rate for your selected country. You can change it to a long-run assumption — many central banks target around 2% — or to a category-specific rate.' },
      { q: 'Does inflation affect my savings?', a: 'Yes. If your savings earn less than inflation after tax, their real value falls even though the balance stays the same or grows.' },
    ],
  },
];

export const bySlug = Object.fromEntries(calculators.map((c) => [c.slug, c]));
