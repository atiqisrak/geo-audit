import { ArrowUpRight } from 'lucide-react';

/**
 * Store listing URLs. Leave a value empty until the listing is live: the card then renders as
 * "coming soon" instead of a store badge that links nowhere. Paste the URL here to switch it on.
 */
export const STORE_LINKS = {
  chrome: '', // https://chromewebstore.google.com/detail/...
  firefox: '', // https://addons.mozilla.org/firefox/addon/...
  npm: '', // https://www.npmjs.com/package/geo-audit
};

type Card = {
  id: string;
  name: string;
  note: string;
  status: 'now' | 'soon';
  href?: string;
  image: { src: string; w: number; h: number; className: string };
};

const CARDS: Card[] = [
  {
    id: 'brave',
    name: 'Brave',
    note: 'Load unpacked from brave://extensions',
    status: 'now',
    href: '/extension/#install',
    image: { src: '/browsers/brave.png', w: 480, h: 149, className: 'h-11 w-auto' },
  },
  {
    id: 'edge',
    name: 'Microsoft Edge',
    note: 'Load unpacked from edge://extensions',
    status: 'now',
    href: '/extension/#install',
    image: { src: '/browsers/edge.png', w: 256, h: 256, className: 'h-14 w-14' },
  },
  {
    id: 'chrome',
    name: 'Google Chrome',
    note: STORE_LINKS.chrome ? 'Install from the Chrome Web Store' : 'Works today unpacked. Store listing coming soon.',
    status: STORE_LINKS.chrome ? 'now' : 'soon',
    href: STORE_LINKS.chrome || undefined,
    image: { src: '/browsers/chrome-webstore-badge.png', w: 496, h: 150, className: 'h-16 w-auto' },
  },
  {
    id: 'firefox',
    name: 'Firefox',
    note: STORE_LINKS.firefox ? 'Install from Firefox Add-ons' : 'Firefox build is on the way.',
    status: STORE_LINKS.firefox ? 'now' : 'soon',
    href: STORE_LINKS.firefox || undefined,
    image: { src: '/browsers/firefox-addons-badge.png', w: 600, h: 315, className: 'h-[72px] w-auto rounded-lg' },
  },
  {
    id: 'npm',
    name: 'npm CLI',
    note: STORE_LINKS.npm ? 'npx @atiqisrak/geo-audit <url>' : 'The CLI package is coming to npm.',
    status: STORE_LINKS.npm ? 'now' : 'soon',
    href: STORE_LINKS.npm || undefined,
    image: { src: '/browsers/npm.png', w: 128, h: 128, className: 'h-14 w-14' },
  },
];

function Body({ c }: { c: Card }) {
  const live = c.status === 'now';
  return (
    <>
      <div className={`h-[72px] flex items-center ${live ? '' : 'opacity-80'}`}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={c.image.src} alt={`${c.name} logo`} width={c.image.w} height={c.image.h} className={c.image.className} />
      </div>
      <div className="flex flex-col gap-1.5 items-start">
        <p className="m-0 text-[15px] font-extrabold tracking-[-0.02em]">{c.name}</p>
        <span
          className={`inline-flex items-center rounded-full px-2.5 h-6 text-[11px] font-bold uppercase tracking-[0.08em] ${
            live ? 'bg-volt text-ink' : 'bg-white text-muted border border-edge'
          }`}
        >
          {live ? 'Available now' : 'Coming soon'}
        </span>
        <p className="m-0 text-[12.5px] leading-snug text-soft">{c.note}</p>
      </div>
    </>
  );
}

export function Platforms() {
  return (
    <ul className="m-0 p-0 list-none grid sm:grid-cols-2 lg:grid-cols-5 gap-3">
      {CARDS.map((c) => (
        <li key={c.id} className="h-full">
          {c.href ? (
            <a
              href={c.href}
              {...(/^https?:/.test(c.href) ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
              className="group relative h-full rounded-[22px] bg-mist p-5 flex flex-col gap-4 hover:bg-[#ebebe7] transition-colors"
            >
              <Body c={c} />
              <ArrowUpRight size={16} aria-hidden className="absolute top-4 right-4 text-muted group-hover:text-ink" />
            </a>
          ) : (
            <div className="h-full rounded-[22px] bg-mist p-5 flex flex-col gap-4">
              <Body c={c} />
            </div>
          )}
        </li>
      ))}
    </ul>
  );
}
