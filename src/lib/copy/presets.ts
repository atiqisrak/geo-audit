import type { TeardownInput } from './types';

export interface Preset {
  id: string;
  label: string;
  expect: 'pass' | 'fail';
  input: TeardownInput;
}

// Illustrative examples, not real products.
export const PRESETS: Preset[] = [
  {
    id: 'wrapper',
    label: 'Bloated AI Wrapper (Fails)',
    expect: 'fail',
    input: {
      headline: 'The all-in-one AI-powered platform to supercharge and transform your business with next-generation intelligence and unlock limitless synergy across every team',
      subheadline: 'Leverage cutting-edge AI to empower seamless, robust, innovative experiences.',
      cta: 'Join the waitlist',
      body: [
        '- Chat with any document',
        '- Summarize meetings and emails',
        '- Translate 90 languages',
        '- Generate images and video',
        '- Review code automatically',
        '- Build analytics dashboards',
        '- Automate sales outreach',
        '- Manage your calendar',
      ].join('\n'),
    },
  },
  {
    id: 'b2b',
    label: 'Sharp B2B Workflow Wedge (Passes)',
    expect: 'pass',
    input: {
      headline: 'Cut retail stock counts from 2 days to 3 hours',
      subheadline: 'For store ops managers who lose revenue to unseen stockouts. Scan shelves with a phone and see variances instantly.',
      cta: 'Run a free stock count',
      body: [
        'Store managers at 14 retailers count stock in 3 hours instead of 2 days.',
        '- Scan shelves with any phone camera',
        '- See variances against POS stock before you leave the aisle',
        '- Export the count to your inventory sheet',
        'Inventory accuracy rose from 85% to 98% in a 30-day pilot.',
        'Try the interactive demo: https://example.com/demo',
      ].join('\n'),
    },
  },
  {
    id: 'cli',
    label: 'Developer Open-Source CLI (Passes)',
    expect: 'pass',
    input: {
      headline: 'Lint your commit messages in one command',
      subheadline: 'For developers who are tired of broken changelogs. Zero dependencies, runs in 40ms.',
      cta: 'npx commit-lint',
      body: [
        '- Checks every commit against Conventional Commits',
        '- Fails CI with a clear fix for each violation',
        '- Generates the changelog from passing commits',
        '2,300 stars on GitHub. Benchmarked at 40ms on 1,000 commits.',
        'Try it live: https://example.com/playground',
      ].join('\n'),
    },
  },
];
