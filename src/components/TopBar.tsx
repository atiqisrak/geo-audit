import { Github } from 'lucide-react';
import { ExtensionButton } from './ExtensionButton';
import { Logo } from './Logo';

export function TopBar() {
  return (
    <header className="flex flex-wrap items-center gap-x-3 gap-y-2.5 px-4 sm:px-8 lg:px-10 py-3.5 sm:py-[18px] border-b border-hair">
      <a href="/" className="flex items-center gap-3 min-w-0" aria-label="AI GEO home">
        <Logo size={36} />
        <div className="min-w-0">
          <p className="m-0 text-[16px] font-extrabold tracking-[-0.03em] leading-tight">AI GEO</p>
          <p className="m-0 text-[12px] text-soft leading-tight truncate">
            Find out why AI search skips your page, and fix it.
          </p>
        </div>
      </a>
      <nav aria-label="Project links" className="ml-auto flex flex-wrap items-center gap-x-5 sm:gap-x-7 gap-y-1 text-[13px] sm:text-[14px] font-semibold text-ink">
        <a className="hover:underline underline-offset-4" href="/audit/">
          Audit
        </a>
        <a className="hover:underline underline-offset-4" href="/copy/">
          Copy check
        </a>
        <a className="hover:underline underline-offset-4" href="/extension/">
          Extension
        </a>
        <a className="hover:underline underline-offset-4" href="https://atiqisrak.space" target="_blank" rel="noopener noreferrer">
          Built by Atiq Israk
        </a>
        <a className="hover:underline underline-offset-4" href="https://atiqisrak.space/tools" target="_blank" rel="noopener noreferrer">
          All Tools
        </a>
        <a
          className="inline-flex items-center gap-1.5 hover:underline underline-offset-4"
          href="https://github.com/atiqisrak/geo-audit"
          target="_blank"
          rel="noopener noreferrer"
        >
          <Github size={15} aria-hidden /> GitHub
        </a>
        <ExtensionButton />
      </nav>
    </header>
  );
}
