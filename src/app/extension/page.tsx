import type { Metadata } from 'next';
import { Plus } from 'lucide-react';
import { Logo } from '@/components/Logo';
import { DownloadButton, InstallSteps } from '@/components/InstallSteps';
import { Platforms } from '@/components/Platforms';
import { SiteFooter } from '@/components/SiteFooter';
import { TopBar } from '@/components/TopBar';
import manifest from '../../../extension/manifest.json';

const TITLE = 'AI GEO browser extension: audit any page for AI citability';
const DESCRIPTION =
  'One-click Chrome, Edge and Brave extension. Reads the page you are viewing, including logged-in pages, and scores it for ChatGPT, Perplexity and Claude. Nothing is uploaded.';
const URL = 'https://geo.atiqisrak.space/extension/';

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
    images: [{ url: '/brand/social-preview.png', width: 1280, height: 640, alt: 'AI GEO browser extension preview' }],
  },
  twitter: {
    card: 'summary_large_image',
    title: TITLE,
    description: DESCRIPTION,
    images: ['/brand/social-preview.png'],
  },
};

const PERMS = [
  ['activeTab + scripting', 'Read the page you click the icon on. Nothing runs until you click, and nothing runs on other tabs.'],
  ['storage', 'Remember an optional custom AI GEO address (a developer setting). Empty by default.'],
  ['geo.atiqisrak.space, localhost', 'Hand the page to the AI GEO tab. These are the only sites the extension can talk to.'],
];

const FAQ = [
  ['Nothing happens when I click the icon.', 'Pages like chrome://, brave://, the Web Store and PDFs cannot be read by any extension. On a normal http(s) page, allow pop-ups/new tabs for the extension and try again.'],
  ['The score says robots.txt or llms.txt was not found.', 'The extension fetches them from the same site. If the site does not serve them, or blocks the request, AI GEO marks that category as not checked rather than failing it.'],
  ['Can I use my local copy of AI GEO?', 'Yes. Right-click the icon, open Options and enter http://localhost:3073 (any localhost port works).'],
  ['How do I update it?', 'Download the new zip, replace the folder contents, and click the reload icon on the extension card.'],
];

export default function ExtensionPage() {
  const faqJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: FAQ.map(([q, a]) => ({
      '@type': 'Question',
      name: q,
      acceptedAnswer: { '@type': 'Answer', text: a },
    })),
  };

  return (
    <div className="bg-white rounded-[22px] lg:rounded-[28px] lg:min-h-[calc(100dvh-2rem)] flex flex-col overflow-hidden">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd) }} />
      <TopBar />
      <main id="main" className="flex-1 w-full max-w-[1280px] mx-auto px-4 sm:px-8 lg:px-14 pt-10 sm:pt-14 pb-16 flex flex-col gap-16 sm:gap-20">
        <section className="grid lg:grid-cols-2 gap-10 items-center">
          <div className="flex flex-col items-start gap-6">
            <p className="inline-flex items-center gap-2 rounded-full bg-mist px-3.5 py-2 text-[11.5px] font-bold uppercase tracking-[0.08em] m-0">
              <span className="w-2 h-2 rounded-full bg-ink" aria-hidden /> Browser extension · v{manifest.version}
            </p>
            <h1 className="m-0 text-[40px] sm:text-[60px] leading-[1] font-extrabold tracking-[-0.045em]">
              AI GEO for Chrome, Edge and Brave
            </h1>
            <p className="m-0 text-[17px] leading-relaxed text-soft max-w-xl">
              Click the icon on any page and see how citable it is to AI search. It reads the page you are viewing, so it
              works on sites that block pasted URLs, and on pages behind a login.
            </p>
            <div className="flex flex-wrap items-center gap-4">
              <DownloadButton />
              <p className="m-0 text-[13px] leading-snug text-muted max-w-[16rem]">
                Free, MIT licensed. Not yet on the Chrome Web Store: install it unpacked in a minute.
              </p>
            </div>
          </div>
          <div className="rounded-[32px] bg-volt p-6 sm:p-9 flex flex-col gap-5">
            <div className="relative h-40 sm:h-48 rounded-[22px] overflow-hidden bg-mist">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/images/extension-any-page.jpg"
                width={1600}
                height={800}
                alt="Four printed web pages fanned out, the top one marked with a lime check sticker"
                loading="lazy"
                decoding="async"
                className="absolute inset-0 w-full h-full object-cover"
              />
              <p className="absolute left-3 bottom-3 m-0 rounded-full bg-white/90 px-3.5 py-1.5 text-[12.5px] font-bold">
                Works on the page you are already reading
              </p>
            </div>
            <div aria-hidden>
            <div className="rounded-[18px] bg-white border-[1.5px] border-ink overflow-hidden">
              <div className="flex items-center gap-2 px-4 py-3 bg-mist border-b-[1.5px] border-ink">
                <span className="w-2.5 h-2.5 rounded-full bg-edge" />
                <span className="w-2.5 h-2.5 rounded-full bg-edge" />
                <span className="w-2.5 h-2.5 rounded-full bg-edge" />
                <span className="ml-3 flex-1 rounded-full bg-white px-3.5 py-1.5 text-[12px] text-soft">acme.com/pricing</span>
                <Logo size={26} />
              </div>
              <div className="p-5 sm:p-6 flex gap-5 items-center">
                <div className="flex-1 flex flex-col gap-2.5">
                  <span className="h-3 rounded-md bg-mist w-4/5" />
                  <span className="h-3 rounded-md bg-mist" />
                  <span className="h-3 rounded-md bg-mist w-3/5" />
                  <span className="h-3 rounded-md bg-mist w-[90%]" />
                </div>
                <div className="rounded-2xl bg-ink text-white px-5 py-4 text-center shrink-0">
                  <p className="m-0 text-[38px] leading-none font-extrabold tracking-[-0.05em] text-volt">68</p>
                  <p className="m-0 mt-1 text-[12px] font-bold">Likely cited</p>
                </div>
              </div>
            </div>
            </div>
          </div>
        </section>

        <section aria-labelledby="platforms" className="flex flex-col gap-6">
          <h2 id="platforms" className="m-0 text-[32px] sm:text-[40px] font-extrabold tracking-[-0.04em] leading-none">Available for</h2>
          <Platforms />
        </section>

        <div className="grid lg:grid-cols-2 gap-12 lg:gap-16">
          <section aria-labelledby="install" className="flex flex-col gap-6">
            <h2 id="install" className="m-0 text-[32px] sm:text-[40px] font-extrabold tracking-[-0.04em] leading-none">Install</h2>
            <InstallSteps />
          </section>

          <section aria-labelledby="sends" className="flex flex-col gap-5">
            <h2 id="sends" className="m-0 text-[32px] sm:text-[40px] font-extrabold tracking-[-0.04em] leading-[1.05]">What it reads, and where it goes</h2>
            <p className="m-0 text-[15px] leading-relaxed text-soft">
              On click, the extension copies the page&apos;s HTML (scripts and styles removed, JSON-LD kept) and fetches that
              site&apos;s <code>/robots.txt</code> and <code>/llms.txt</code>. It opens AI GEO in a new tab and passes the
              data to it directly, in your browser. No server receives your page, and AI GEO accepts the data only from
              its own tab.
            </p>
            <ul className="m-0 p-0 list-none grid gap-3">
              {PERMS.map(([p, d]) => (
                <li key={p} className="rounded-[20px] bg-mist p-5 flex flex-col items-start gap-2">
                  <code className="rounded-lg bg-volt px-2.5 py-1 font-mono text-[12.5px] font-bold">{p}</code>
                  <span className="text-[14px] leading-relaxed text-soft">{d}</span>
                </li>
              ))}
            </ul>
          </section>
        </div>

        <section aria-labelledby="faq" className="flex flex-col gap-5 max-w-3xl">
          <h2 id="faq" className="m-0 text-[32px] sm:text-[40px] font-extrabold tracking-[-0.04em] leading-none">Troubleshooting</h2>
          <div className="flex flex-col gap-2.5">
            {FAQ.map(([q, a]) => (
              <details key={q} className="group rounded-[18px] bg-mist">
                <summary className="flex items-center justify-between gap-4 cursor-pointer list-none [&::-webkit-details-marker]:hidden px-5 min-h-[56px] py-3 text-[15.5px] font-bold">
                  {q}
                  <Plus size={18} className="shrink-0 transition-transform group-open:rotate-45" aria-hidden />
                </summary>
                <p className="m-0 px-5 pb-5 text-[14px] leading-relaxed text-soft">{a}</p>
              </details>
            ))}
          </div>
        </section>

        <div className="flex flex-wrap gap-3">
          <a href="/audit/" className="btn-ink !h-12 !px-6 !text-[15px]">Open the web tool</a>
          <a href="/" className="btn-outline !h-12 !px-6 !text-[15px] !border-ink hover:!bg-white">Back to home</a>
        </div>
      </main>
      <SiteFooter />
    </div>
  );
}
