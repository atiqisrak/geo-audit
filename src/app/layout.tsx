import type { Metadata, Viewport } from 'next';
import type { ReactNode } from 'react';
import './globals.css';

const SITE = 'https://geo.atiqisrak.space';
const TITLE = 'AI GEO: Free GEO & AI Search Citability Scanner';
const DESCRIPTION =
  'Free, open-source GEO scanner. Score proof density, entity schema, answer extractability and AI-crawler readiness, then copy a ready llms.txt and JSON-LD. Runs in your browser.';

export const metadata: Metadata = {
  metadataBase: new URL(SITE),
  title: TITLE,
  description: DESCRIPTION,
  alternates: { canonical: `${SITE}/` },
  openGraph: {
    title: TITLE,
    description: DESCRIPTION,
    url: `${SITE}/`,
    siteName: 'AI GEO',
    type: 'website',
    locale: 'en_US',
    images: [{ url: '/brand/social-preview.png', width: 1280, height: 640, alt: 'AI GEO scanner preview' }],
  },
  twitter: {
    card: 'summary_large_image',
    title: TITLE,
    description: DESCRIPTION,
    images: ['/brand/social-preview.png'],
  },
};

export const viewport: Viewport = { width: 'device-width', initialScale: 1, themeColor: '#D4F16C' };

const JSON_LD = {
  '@context': 'https://schema.org',
  '@type': 'SoftwareApplication',
  name: 'AI GEO',
  description: DESCRIPTION,
  url: `${SITE}/`,
  image: `${SITE}/brand/social-preview.png`,
  applicationCategory: 'DeveloperApplication',
  operatingSystem: 'Any',
  offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' },
  isAccessibleForFree: true,
  license: 'https://opensource.org/licenses/MIT',
  sameAs: ['https://github.com/atiqisrak/geo-audit'],
  author: { '@type': 'Person', name: 'Atiq Israk', url: 'https://atiqisrak.space' },
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body className="font-sans">
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(JSON_LD) }} />
        <a href="#main" className="skip-link">
          Skip to main content
        </a>
        {children}
      </body>
    </html>
  );
}
