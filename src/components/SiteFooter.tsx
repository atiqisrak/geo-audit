import { ArrowRight, Download, Github, Globe } from 'lucide-react';
import { ExtensionButton } from './ExtensionButton';
import { Logo } from './Logo';

// Centre of each tile as a % of the orbit box. Rotation is cosmetic. `faded` tiles sit lower on the ring.
const TILES = [
  { src: '/chatgpt.svg', x: 26, y: 18, r: -8 },
  { src: '/perplexity.svg', x: 13, y: 38, r: -12 },
  { src: '/claude.svg', x: 8, y: 63, r: 14 },
  { src: '/chatgpt.svg', x: 12, y: 88, r: -10, faded: true },
  { src: '/gemini.svg', x: 74, y: 17, r: 8 },
  { src: '/claude.svg', x: 87, y: 38, r: 12 },
  { src: '/perplexity.svg', x: 92, y: 63, r: -14 },
  { src: '/gemini.svg', x: 88, y: 88, r: 10, faded: true },
] as const;

const COLUMNS = [
  {
    title: 'Product',
    links: [
      ['Audit a page', '/audit/'],
      ['Launch copy check', '/copy/'],
      ['Browser extension', '/extension/'],
      ['Bookmark', '/bookmarklet/'],
    ],
  },
  {
    title: 'Resources',
    links: [
      ['How the score works', 'https://github.com/atiqisrak/geo-audit#the-score-0-100'],
      ['CLI and CI', 'https://github.com/atiqisrak/geo-audit#cli'],
      ['Source code', 'https://github.com/atiqisrak/geo-audit'],
    ],
  },
  {
    title: 'Project',
    links: [
      ['Built by Atiq Israk', 'https://atiqisrak.space'],
      ['All tools', 'https://atiqisrak.space/tools'],
    ],
  },
  {
    title: 'Legal',
    links: [
      ['Privacy', '/privacy/'],
      ['MIT license', 'https://github.com/atiqisrak/geo-audit/blob/main/LICENSE'],
    ],
  },
] as const;

const external = (href: string) => /^https?:/.test(href);

/** Closing call to action + site footer, shared by the landing and extension pages. Sits inside the white app card. */
export function SiteFooter() {
  return (
    <footer
      className="relative overflow-hidden text-white"
      style={{ background: 'radial-gradient(ellipse 80% 60% at 50% 18%, #0b4a35 0%, #06281d 48%, #031a12 100%)' }}
    >
      <section aria-labelledby="closing" className="relative px-4 sm:px-8 pt-14 sm:pt-20 pb-12">
        {/* Phones: a simple row of engines; the orbit needs width. */}
        <div aria-hidden className="sm:hidden flex justify-center gap-3 mb-8">
          {TILES.slice(0, 4).map((t, i) => (
            <span key={i} className="orbit-tile grid place-items-center w-14 h-14 rounded-[18px]" style={{ ['--r' as string]: `${t.r}deg` }}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={t.src} alt="" width={26} height={26} className="w-[26px] h-[26px]" />
            </span>
          ))}
        </div>

        <div className="relative mx-auto w-full max-w-[1100px] sm:min-h-[560px] flex flex-col items-center justify-center text-center">
          <div
            aria-hidden
            className="hidden sm:block absolute inset-x-[5%] -inset-y-[3%] rounded-[50%] border border-dashed border-emerald-200/15"
          />
          {TILES.map((t, i) => (
            <span
              key={i}
              aria-hidden
              className="hidden sm:block absolute -translate-x-1/2 -translate-y-1/2"
              style={{ left: `${t.x}%`, top: `${t.y}%`, opacity: 'faded' in t ? 0.38 : 1 }}
            >
              <span
                className="orbit-tile grid place-items-center w-[84px] h-[84px] lg:w-24 lg:h-24 rounded-[26px]"
                style={{ ['--r' as string]: `${t.r}deg`, animationDelay: `${-(i * 1.3)}s` }}
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={t.src} alt="" width={40} height={40} className="w-9 h-9 lg:w-10 lg:h-10" />
              </span>
            </span>
          ))}

          <div className="relative z-10 flex flex-col items-center gap-6 max-w-[640px]">
            <Logo size={46} />
            <h2 id="closing" className="m-0 text-[38px] sm:text-[64px] leading-[1.02] font-extrabold tracking-[-0.045em]">
              Get cited,
              <span className="block text-[#6f8f84]">not skipped.</span>
            </h2>
            <p className="m-0 max-w-[460px] text-[15px] sm:text-[16px] leading-relaxed text-emerald-50/65">
              One click scores any page the way AI search reads it, then hands you the llms.txt and JSON-LD to fix what
              it missed.
            </p>
            <div className="flex flex-wrap justify-center gap-3">
              <a
                href="/geo-audit-extension.zip"
                download
                className="inline-flex items-center gap-2 h-12 px-7 rounded-full bg-[#12B981] text-[#04261b] text-[15px] font-bold shadow-[0_8px_32px_rgba(18,185,129,0.45)] hover:brightness-110 transition"
              >
                <Download size={16} aria-hidden /> Get the extension
              </a>
              <a
                href="/audit/"
                className="inline-flex items-center gap-2 h-12 px-7 rounded-full border border-emerald-200/25 text-[15px] font-bold hover:bg-white/10 transition"
              >
                Audit a page <ArrowRight size={16} aria-hidden />
              </a>
            </div>
            <p className="m-0 text-[12.5px] text-emerald-100/45">Free, open source, and your page never leaves your browser.</p>
          </div>
        </div>
      </section>

      <div className="relative px-4 sm:px-8 lg:px-14 pb-10">
        <nav aria-label="Footer" className="mx-auto max-w-5xl grid grid-cols-2 sm:grid-cols-4 gap-x-6 gap-y-8">
          {COLUMNS.map((c) => (
            <div key={c.title}>
              <h3 className="m-0 mb-3 text-[12px] font-bold uppercase tracking-[0.12em] text-[#34d399]">{c.title}</h3>
              <ul className="m-0 p-0 list-none flex flex-col gap-2 text-[13px] text-white/70">
                {c.links.map(([label, href]) => (
                  <li key={label}>
                    <a
                      className="hover:text-white"
                      href={href}
                      {...(external(href) ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
                    >
                      {label}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </nav>

        <div className="mx-auto max-w-5xl mt-12 pt-6 border-t border-emerald-100/10 flex flex-wrap items-center justify-between gap-4 text-[12.5px] text-white/60">
          <div className="flex items-center gap-3">
            <Logo size={26} />
            <span>
              <span className="font-bold text-white">AI GEO</span> · MIT licensed. Built by Atiq Israk.
            </span>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <ExtensionButton tone="dark" />
            {[
              ['GitHub', 'https://github.com/atiqisrak/geo-audit', Github],
              ['atiqisrak.space', 'https://atiqisrak.space', Globe],
            ].map(([label, href, Icon]) => {
              const I = Icon as typeof Github;
              return (
                <a
                  key={label as string}
                  href={href as string}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={label as string}
                  className="grid place-items-center w-9 h-9 rounded-lg border border-white/15 hover:bg-white/10 hover:text-white"
                >
                  <I size={16} aria-hidden />
                </a>
              );
            })}
          </div>
        </div>
      </div>

      <p
        aria-hidden
        className="m-0 -mb-[0.28em] text-center text-[34vw] lg:text-[300px] leading-none font-extrabold tracking-[-0.06em] text-emerald-200/[0.06] select-none pointer-events-none"
      >
        GEO
      </p>
    </footer>
  );
}

const FOOT_BG = 'radial-gradient(ellipse 80% 120% at 50% 0%, #0b4a35 0%, #06281d 55%, #031a12 100%)';

/** Slim footer for tool pages (audit, bookmark): same brand, keeps the extension one click away. */
export function MiniFooter() {
  return (
    <footer className="text-white px-4 sm:px-8 lg:px-10 py-6 pb-24 lg:pb-6" style={{ background: FOOT_BG }}>
      <div className="mx-auto max-w-6xl flex flex-wrap items-center justify-between gap-x-8 gap-y-4">
        <div className="flex items-center gap-3 text-[12.5px] text-white/65">
          <Logo size={28} />
          <span>
            <span className="font-bold text-white">AI GEO</span> · MIT licensed. Built by Atiq Israk.
          </span>
        </div>
        <nav aria-label="Footer" className="flex flex-wrap items-center gap-x-5 gap-y-2 text-[13px] text-white/70">
          <a className="hover:text-white" href="/">Home</a>
          <a className="hover:text-white" href="/extension/">Extension</a>
          <a className="hover:text-white" href="/bookmarklet/">Bookmark</a>
          <a className="hover:text-white" href="/privacy/">Privacy</a>
          <a className="hover:text-white" href="https://github.com/atiqisrak/geo-audit" target="_blank" rel="noopener noreferrer">GitHub</a>
        </nav>
        <ExtensionButton tone="dark" />
      </div>
    </footer>
  );
}
