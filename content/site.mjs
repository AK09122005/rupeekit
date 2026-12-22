// Site-wide settings. Change the brand here and everything follows.
export const site = {
  name: 'MoneyKit',
  domain: 'rupeekit.web.app',
  url: 'https://rupeekit.web.app',
  tagline: 'Money calculators for the world',
  description:
    'Free money calculators for 24 major economies — take-home salary, income tax, loan repayments, investing, savings, inflation and VAT, in your own currency.',
  email: 'uniquegene09@gmail.com',
  builtLabel: 'December 2026',

  // AdSense — deliberately OFF. When Google is ready for this property, set
  // both fields below and rebuild: every page then gets the AdSense script,
  // the google-adsense-account meta tag, and ads.txt is written to dist/.
  adsense: '',
  adsensePub: '',
};

export const nav = [
  { href: '/', label: 'Home' },
  { href: '/calculators', label: 'All calculators' },
  { href: '/countries', label: 'Countries' },
  { href: '/about', label: 'About' },
  { href: '/contact', label: 'Contact' },
];
