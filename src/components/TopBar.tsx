import { Github } from 'lucide-react';

export function TopBar() {
  return (
    <header className="flex flex-wrap items-center gap-x-3 gap-y-2.5 px-4 sm:px-5 py-3 sm:py-3.5 border-b border-hair">
      <div className="flex items-center gap-3 min-w-0">
        <span aria-hidden className="grid place-items-center w-8 h-8 rounded-full bg-ink text-volt text-[13px] font-extrabold">
          G
        </span>
        <div className="min-w-0">
          <p className="m-0 text-[15px] font-extrabold tracking-[-0.03em] leading-tight">geo-audit</p>
          <p className="m-0 text-[12px] text-soft leading-tight truncate">
            Find out why AI search skips your page, and fix it.
          </p>
        </div>
      </div>
      <nav aria-label="Project links" className="ml-auto flex flex-wrap items-center gap-x-4 gap-y-1 text-[12.5px] font-semibold text-soft">
        <a className="hover:text-ink" href="https://atiqisrak.space" target="_blank" rel="noopener noreferrer">
          Built by Atiq Israk
        </a>
        <a className="hover:text-ink" href="https://atiqisrak.space/tools" target="_blank" rel="noopener noreferrer">
          All Tools
        </a>
        <a
          className="inline-flex items-center gap-1.5 hover:text-ink"
          href="https://github.com/atiqisrak/geo-audit"
          target="_blank"
          rel="noopener noreferrer"
        >
          <Github size={14} aria-hidden /> GitHub
        </a>
      </nav>
    </header>
  );
}
