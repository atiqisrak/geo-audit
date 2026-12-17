import type { Metadata, Viewport } from 'next';
import type { ReactNode } from 'react';
import './globals.css';

const SITE = 'https://geo.atiqisrak.space';
const TITLE = 'geo-audit: is your page citable by ChatGPT, Perplexity and Claude?';
const DESCRIPTION =
  'Free, open-source GEO scanner. Score proof density, entity schema, answer extractability and AI-crawler readiness, then copy a ready llms.txt and JSON-LD. Runs in your browser.';

export const metadata: Metadata = {
  metadataBase: new URL(SITE),
  title: TITLE,
  description: DESCRIPTION,
  alternates: { canonical: SITE },
  openGraph: { title: TITLE, description: DESCRIPTION, url: SITE, siteName: 'geo-audit', type: 'website' },
  twitter: { card: 'summary', title: TITLE, description: DESCRIPTION },
};

export const viewport: Viewport = { width: 'device-width', initialScale: 1, themeColor: '#D4F16C' };

const JSON_LD = {
  '@context': 'https://schema.org',
  '@type': 'SoftwareApplication',
  name: 'geo-audit',
  description: DESCRIPTION,
  url: SITE,
  applicationCategory: 'DeveloperApplication',
  operatingSystem: 'Any',
  isAccessibleForFree: true,
  license: 'https://opensource.org/licenses/MIT',
  author: { '@type': 'Person', name: 'Atiq Israk', url: 'https://atiqisrak.space' },
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body className="font-sans">
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(JSON_LD) }} />
        <a href="#main" className="skip-link">
          Skip to the audit
        </a>
        {children}
      </body>
    </html>
  );
}
