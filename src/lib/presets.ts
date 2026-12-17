import type { ShareState } from './url-state';

export interface Preset {
  id: string;
  label: string;
  blurb: string;
  state: ShareState;
}

const FLUFFY_HTML = `<!doctype html>
<html><head><title>Acme</title></head>
<body>
<h1>The revolutionary next-gen platform</h1>
<p>Acme delivers a seamless, world-class experience powered by cutting-edge technology.</p>
<p>Our revolutionary approach creates synergy across your entire organization.</p>
<h2>Why Acme</h2>
<p>We are passionate about innovation and dedicated to your success. Our seamless solution is trusted by everyone.</p>
</body></html>`;

const STRONG_HTML = `<!doctype html>
<html lang="en"><head>
<title>LedgerLoop: invoice reconciliation for finance teams</title>
<meta name="description" content="LedgerLoop matches bank feeds to invoices automatically, cutting month-end close from 5 days to 9 hours for teams under 200 people.">
<link rel="canonical" href="https://ledgerloop.example/">
<script type="application/ld+json">{"@context":"https://schema.org","@type":"SoftwareApplication","name":"LedgerLoop","description":"Invoice reconciliation for finance teams","url":"https://ledgerloop.example/","sameAs":["https://github.com/ledgerloop","https://www.linkedin.com/company/ledgerloop"]}</script>
</head><body>
<h1>LedgerLoop</h1>
<p>LedgerLoop is an invoice reconciliation tool for finance teams that cuts month-end close from 5 days to 9 hours.</p>
<p>Verified by an independent audit in 2025: 98.7% match accuracy across 1.2M transactions, p95 sync latency of 800 ms. Customers like Northwind Freight reduced manual matching by 64% in 6 weeks.</p>
<h2>What does LedgerLoop reconcile?</h2>
<p>LedgerLoop reconciles bank feeds, card statements and invoices from Stripe, QuickBooks and Xero, matching on amount, date and reference, then routes the 2% of unmatched items to a review queue with a suggested fix for each line.</p>
<h2>How long does setup take?</h2>
<p>Most teams connect their bank and accounting system in under 20 minutes, and the first reconciliation runs the same day, with historical data back-filled for up to 12 months without any manual import work.</p>
<h2>How much does it cost?</h2>
<p>Plans start at $49 per month for up to 500 transactions, with the Team plan at $199 per month covering 10,000 transactions, and there are no per-seat charges or setup fees at any tier of the product.</p>
<h2>Is my data secure?</h2>
<p>LedgerLoop is SOC 2 Type II certified and encrypts all data in transit and at rest, with read-only bank access, a 30-day audit log on every plan, and the option to delete all stored data on request within 24 hours.</p>
<h2>How does it compare?</h2>
<table><tr><th>Tool</th><th>Close time</th><th>Price</th></tr>
<tr><td>LedgerLoop</td><td>9 hours</td><td>$49/mo</td></tr>
<tr><td>Spreadsheets</td><td>5 days</td><td>$0</td></tr></table>
<h2>FAQ</h2>
<p>Email support@ledgerloop.example for anything else.</p>
</body></html>`;

const MIXED_MD = `# Plainbook

Plainbook is a notes app. We help teams work better with a modern, seamless workflow.

## Why teams switch

Teams cut meeting notes time by 40% in the first month, and 12,000 teams use Plainbook daily.

## What does it cost?

Free for individuals. Teams pay $8 per user per month.
`;

const ROBOTS_OPEN = `User-agent: *
Allow: /
`;

const ROBOTS_BLOCKING = `User-agent: GPTBot
Disallow: /

User-agent: ClaudeBot
Disallow: /

User-agent: *
Allow: /
`;

export const PRESETS: Preset[] = [
  {
    id: 'fluffy',
    label: 'Fluffy landing page',
    blurb: 'Superlatives with no proof, no schema, AI bots blocked.',
    state: { v: 1, content: FLUFFY_HTML, robotsTxt: ROBOTS_BLOCKING, llmsTxt: '', url: '' },
  },
  {
    id: 'strong',
    label: 'Citable product page',
    blurb: 'Quantified proof, JSON-LD, direct answers, comparison table.',
    state: {
      v: 1,
      content: STRONG_HTML,
      robotsTxt: ROBOTS_OPEN,
      llmsTxt: '# LedgerLoop\n\n> Invoice reconciliation for finance teams.\n',
      url: 'https://ledgerloop.example/',
    },
  },
  {
    id: 'mixed',
    label: 'Markdown README',
    blurb: 'Some numbers, one fluff line, short answers.',
    state: { v: 1, content: MIXED_MD, robotsTxt: '', llmsTxt: '', url: '' },
  },
];
