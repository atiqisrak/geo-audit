import type { Metadata } from 'next';
import type { ReactNode } from 'react';

const TITLE = 'Audit a page | AI GEO';
const DESCRIPTION =
  'Paste HTML or load any page to score proof density, entity schema, answer extractability and AI-crawler readiness, and copy a ready llms.txt and JSON-LD.';
const URL = 'https://geo.atiqisrak.space/audit/';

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

export default function AuditLayout({ children }: { children: ReactNode }) {
  return children;
}
