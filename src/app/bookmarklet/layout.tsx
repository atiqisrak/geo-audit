import type { Metadata } from 'next';
import type { ReactNode } from 'react';

const TITLE = 'Audit a page with a bookmarklet | AI GEO';
const DESCRIPTION =
  'Drag-and-drop bookmarklet to score any open web page for AI citability (ChatGPT, Perplexity, Claude), including logged-in and JS-rendered pages. Runs browser-to-browser.';
const URL = 'https://geo.atiqisrak.space/bookmarklet/';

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

export default function BookmarkletLayout({ children }: { children: ReactNode }) {
  return children;
}
