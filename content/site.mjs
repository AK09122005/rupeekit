// Site-wide settings. Change the brand here and everything follows.
export const site = {
  name: 'RupeeKit',
  domain: 'rupeekit.web.app',
  url: 'https://rupeekit.web.app',
  tagline: 'India\u2019s money calculators',
  description:
    'Free India money and tax calculators \u2014 in-hand salary from CTC, income tax under the new and old regime, HRA exemption, EMI, SIP, FD, gratuity and GST.',
  email: 'uniquegene09@gmail.com',
  rulesLabel: 'FY 2025-26 (AY 2026-27)',
  rulesChecked: 'Income Tax Department, July 2026',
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
  { href: '/about', label: 'About' },
  { href: '/contact', label: 'Contact' },
];
