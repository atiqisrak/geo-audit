/** Primary extension call to action: stacked browser marks + label. Links to the install page. */
const BROWSERS = [
  { name: 'Chrome', src: '/browsers/chrome-icon.svg' },
  { name: 'Edge', src: '/browsers/edge.png' },
  { name: 'Brave', src: '/browsers/brave-icon.png' },
];

export function ExtensionButton({ tone = 'light', className = '' }: { tone?: 'light' | 'dark'; className?: string }) {
  const surface =
    tone === 'light'
      ? 'bg-ink text-white hover:bg-black [--ring:#111111]'
      : 'bg-white text-ink hover:bg-[#f0f0ee] [--ring:#ffffff]';
  return (
    <a
      href="/extension/"
      aria-label="Get the AI GEO browser extension for Chrome, Edge and Brave"
      className={`inline-flex items-center gap-2.5 h-11 pl-2.5 pr-5 rounded-full text-[14px] font-bold whitespace-nowrap transition-colors ${surface} ${className}`}
    >
      <span aria-hidden className="flex items-center">
        {BROWSERS.map((b, i) => (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            key={b.name}
            src={b.src}
            alt=""
            width={24}
            height={24}
            className={`w-6 h-6 rounded-full bg-white object-contain p-[2px] ring-2 ring-[var(--ring)] ${i ? '-ml-2' : ''}`}
          />
        ))}
      </span>
      Get the extension
    </a>
  );
}
