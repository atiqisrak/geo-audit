import type { Metadata } from 'next';
import { MiniFooter } from '@/components/SiteFooter';
import { TopBar } from '@/components/TopBar';

const TITLE = 'Privacy | AI GEO';
const DESCRIPTION =
  'AI GEO collects no personal data. What the site and the browser extension read, where it goes, and what is stored.';
const URL = 'https://geo.atiqisrak.space/privacy/';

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
    images: [{ url: '/brand/social-preview.png', width: 1280, height: 640, alt: 'AI GEO privacy overview' }],
  },
  twitter: {
    card: 'summary_large_image',
    title: TITLE,
    description: DESCRIPTION,
    images: ['/brand/social-preview.png'],
  },
};

const SECTIONS: [string, string[]][] = [
  [
    'The short version',
    [
      'AI GEO does not collect, store or transmit personal data. There are no accounts, no analytics, no tracking and no advertising. Your page is analysed in your browser and is never sent to a server.',
    ],
  ],
  [
    'The website (geo.atiqisrak.space)',
    [
      'The site is a static export: it has no server code, no database and loads nothing from third parties. When you audit a page, the analysis runs in JavaScript inside your browser tab.',
      'Drafts and your saved runs are kept in your browser (localStorage) so they are there when you come back. Share links keep the audited text inside the link itself, after the # sign, which browsers never send to a server. Clear them any time from your browser settings.',
      'If you choose the optional AI prompts, you paste your own API key. It is kept in session storage for that tab only, and requests go from your browser straight to the provider you picked.',
      'When you enter a link, your browser fetches that page and its robots.txt and llms.txt directly. AI GEO does not proxy or store them.',
    ],
  ],
  [
    'The browser extension',
    [
      'Nothing runs until you click the toolbar icon. On click, the extension reads the HTML of the current tab (scripts and styles removed, JSON-LD kept) and fetches that site’s /robots.txt and /llms.txt. It opens AI GEO in a new tab and hands the data to that tab inside your browser with window.postMessage. No server receives it.',
      'The extension can only talk to geo.atiqisrak.space, and to localhost if you enter a local address in its options. It loads no remote code.',
      'The only thing it stores is an optional custom AI GEO address in your browser’s sync storage. It is empty by default.',
      'It reads the whole page you click on, which can include content you see when logged in. That content goes only to the AI GEO tab on your own device. Audit pages you are comfortable having on screen, and use "Clear" in the tool when you are done.',
    ],
  ],
  [
    'Open source and contact',
    [
      'All of this can be checked in the source: github.com/atiqisrak/geo-audit (MIT license). Questions or concerns: open an issue at github.com/atiqisrak/geo-audit/issues.',
      'If this policy changes, the new version will be posted on this page.',
    ],
  ],
];

export default function PrivacyPage() {
  return (
    <div className="bg-white rounded-[22px] lg:rounded-3xl lg:min-h-[calc(100dvh-2rem)] flex flex-col overflow-hidden">
      <TopBar />
      <main id="main" className="flex-1 max-w-2xl w-full mx-auto px-4 sm:px-6 py-10 sm:py-16 flex flex-col gap-8">
        <header className="flex flex-col gap-3">
          <p className="eyebrow m-0">Privacy</p>
          <h1 className="m-0 text-[34px] sm:text-[48px] leading-[1.05] font-extrabold tracking-[-0.045em]">
            Your page never leaves your browser.
          </h1>
          <p className="m-0 text-[13px] text-muted">Applies to the AI GEO website and the AI GEO browser extension. Last updated 17 December 2026.</p>
        </header>
        {SECTIONS.map(([title, paras]) => (
          <section key={title} className="flex flex-col gap-3">
            <h2 className="m-0 text-[20px] font-extrabold tracking-[-0.03em]">{title}</h2>
            {paras.map((p) => (
              <p key={p.slice(0, 24)} className="m-0 text-[15px] leading-relaxed text-soft">
                {p}
              </p>
            ))}
          </section>
        ))}
      </main>
      <MiniFooter />
    </div>
  );
}
