import type { Metadata } from 'next';
import type { ReactNode } from 'react';

const TITLE = 'Launch copy check | AI GEO';
const DESCRIPTION =
  'Paste your hero copy or README and get a pass/warn/fail on hero clarity, feature sprawl, proof and CTA friction, plus a Product Hunt launch kit. Runs in your browser.';
const URL = 'https://geo.atiqisrak.space/copy/';

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  alternates: { canonical: URL },
  openGraph: {
    title: TITLE,
    description: DESCRIPTION,
    url: URL,
    siteName: 'AI GEO',
    type: 'website',
    images: [{ url: '/brand/social-preview.png', width: 1280, height: 640, alt: 'AI GEO scanner preview' }],
  },
  twitter: {
    card: 'summary_large_image',
    title: TITLE,
    description: DESCRIPTION,
    images: ['/brand/social-preview.png'],
  },
};

export default function CopyLayout({ children }: { children: ReactNode }) {
  return children;
}
