import type { Metadata } from 'next';
import type { ReactNode } from 'react';

const DESCRIPTION =
  'Paste your hero copy or README and get a pass/warn/fail on hero clarity, feature sprawl, proof and CTA friction, plus a Product Hunt launch kit. Runs in your browser.';

export const metadata: Metadata = {
  title: 'Launch copy check | AI GEO',
  description: DESCRIPTION,
  alternates: { canonical: 'https://geo.atiqisrak.space/copy/' },
};

export default function CopyLayout({ children }: { children: ReactNode }) {
  return children;
}
