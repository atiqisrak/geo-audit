import { ClipboardPaste, Gauge, Wrench } from 'lucide-react';

export type MobileTab = 'input' | 'score' | 'fixes';

const TABS = [
  { id: 'input', label: 'Input', Icon: ClipboardPaste },
  { id: 'score', label: 'Score', Icon: Gauge },
  { id: 'fixes', label: 'Fixes', Icon: Wrench },
] as const;

export function BottomNav({ tab, onTab }: { tab: MobileTab; onTab: (t: MobileTab) => void }) {
  return (
    <nav
      aria-label="Sections"
      className="lg:hidden fixed inset-x-0 bottom-0 z-40 bg-white border-t border-hair bottom-nav-safe pt-1.5 px-2 flex justify-around"
    >
      {TABS.map(({ id, label, Icon }) => (
        <button
          key={id}
          type="button"
          aria-current={tab === id ? 'page' : undefined}
          onClick={() => onTab(id)}
          className={`nav-tab touch-manipulation flex flex-col items-center gap-0.5 min-w-[64px] min-h-[44px] bg-transparent border-0 text-[11px] font-semibold cursor-pointer ${
            tab === id ? 'nav-tab-active' : ''
          }`}
        >
          <span className="nav-tab-pill">
            <Icon size={18} aria-hidden />
          </span>
          {label}
        </button>
      ))}
    </nav>
  );
}
