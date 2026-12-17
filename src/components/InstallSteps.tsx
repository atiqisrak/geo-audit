import { Download } from 'lucide-react';

export const EXTENSION_ZIP = '/geo-audit-extension.zip';

export function DownloadButton({ label = 'Download the extension' }: { label?: string }) {
  return (
    <a href={EXTENSION_ZIP} download className="btn-ink !h-12 !px-6 !text-[15px]">
      <Download size={16} aria-hidden /> {label}
    </a>
  );
}

const STEPS = [
  {
    t: 'Download and unzip',
    d: 'Get geo-audit-extension.zip and extract it to a folder you will keep (the browser reads it from there).',
  },
  {
    t: 'Open your extensions page',
    d: 'Type brave://extensions, chrome://extensions or edge://extensions in the address bar and switch on Developer mode.',
  },
  { t: 'Load unpacked', d: 'Click Load unpacked and choose the unzipped folder (the one containing manifest.json).' },
  { t: 'Pin it and click', d: 'Pin AI GEO from the puzzle-piece menu. On any page, click its icon to audit that page.' },
];

export function InstallSteps() {
  return (
    <ol className="m-0 p-0 list-none flex flex-col">
      {STEPS.map((s, i) => (
        <li key={s.t} className="flex gap-4">
          <div className="flex flex-col items-center">
            <span
              aria-hidden
              className="grid place-items-center shrink-0 w-10 h-10 rounded-full bg-ink text-volt text-[15px] font-extrabold"
            >
              {i + 1}
            </span>
            {i < STEPS.length - 1 && <span aria-hidden className="flex-1 w-0.5 bg-edge/70 mt-1.5" />}
          </div>
          <div className={i < STEPS.length - 1 ? 'pb-7' : ''}>
            <p className="m-0 text-[17px] font-extrabold tracking-[-0.02em]">{s.t}</p>
            <p className="m-0 mt-1.5 text-[14.5px] leading-relaxed text-soft">{s.d}</p>
          </div>
        </li>
      ))}
    </ol>
  );
}
