'use client';

import { useEffect, useRef } from 'react';
import { Bookmark, ClipboardPaste } from 'lucide-react';
import { buildBookmarklet } from '@/lib/handoff';
import { MiniFooter } from '@/components/SiteFooter';
import { TopBar } from '@/components/TopBar';

export default function BookmarkletPage() {
  const link = useRef<HTMLAnchorElement>(null);

  // React refuses to render javascript: hrefs, and the origin is only known in the browser.
  useEffect(() => {
    link.current?.setAttribute('href', buildBookmarklet(window.location.origin));
  }, []);

  return (
    <div className="bg-white rounded-[22px] lg:rounded-3xl lg:min-h-[calc(100dvh-2rem)] flex flex-col overflow-hidden">
      <TopBar />
      <main id="main" className="flex-1 max-w-2xl w-full mx-auto p-4 sm:p-6 flex flex-col gap-6">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/images/bookmarklet.jpg"
          alt="An open notebook with a lime ribbon bookmark"
          width={1600}
          height={800}
          decoding="async"
          className="w-full aspect-[2/1] object-cover rounded-[24px] bg-mist"
        />
        <div>
          <p className="eyebrow m-0">Any website</p>
          <h1 className="m-0 text-2xl font-extrabold tracking-[-0.03em]">Audit any page with a bookmark</h1>
          <p className="mt-2 mb-0 text-[14px] text-soft">
            Most sites block other websites from reading them, so a pasted URL often fails. This bookmark runs inside the
            page you are looking at instead, so it works on any page you can open, including logged-in and
            JavaScript-rendered ones.
          </p>
        </div>

        <ol className="m-0 p-0 list-none flex flex-col gap-3">
          <li className="rounded-[18px] bg-mist p-4 flex flex-col gap-3">
            <p className="m-0 text-[13.5px] font-semibold">1. Drag this button to your bookmarks bar</p>
            <a
              ref={link}
              href="#"
              onClick={(e) => {
                if (e.currentTarget.getAttribute('href') === '#') return;
                e.preventDefault();
                alert('Drag this button to your bookmarks bar, then click it while on the page you want to audit.');
              }}
              className="btn-ink self-start cursor-grab"
              draggable
            >
              <Bookmark size={14} aria-hidden /> Audit with AI GEO
            </a>
            <p className="m-0 text-[12.5px] text-soft">
              Bookmarks bar hidden? Press Ctrl+Shift+B (Cmd+Shift+B on Mac). On mobile, copy the page source instead.
            </p>
          </li>
          <li className="rounded-[18px] bg-mist p-4 text-[13.5px]">
            <span className="font-semibold">2.</span> Open the page you want to check and click the bookmark.
          </li>
          <li className="rounded-[18px] bg-mist p-4 text-[13.5px]">
            <span className="font-semibold">3.</span> AI GEO opens in a new tab with the page, its robots.txt and its
            llms.txt already loaded and scored.
          </li>
        </ol>

        <section aria-labelledby="ext" className="flex flex-col gap-2">
          <h2 id="ext" className="m-0 text-[15px] font-extrabold">Bookmark not working? Use the extension</h2>
          <p className="m-0 text-[13px] text-soft">
            A one-click Chrome / Edge / Brave extension does the same job and is not affected by a page&apos;s security
            policy. See the{' '}
            <a className="underline font-semibold" href="/extension/">
              extension page
            </a>{' '}
            to download and install it.
          </p>
        </section>

        <section aria-labelledby="privacy" className="flex flex-col gap-2">
          <h2 id="privacy" className="m-0 text-[15px] font-extrabold">What it sends, and where</h2>
          <p className="m-0 text-[13px] text-soft">
            The bookmark reads the page&apos;s HTML (scripts and styles removed) plus its robots.txt and llms.txt, and
            hands them to the AI GEO tab it opens, directly browser to browser. Nothing goes to a server. It only
            talks to this site, and AI GEO accepts the data only from the tab that opened it.
          </p>
        </section>

        <section aria-labelledby="fallback" className="flex flex-col gap-2">
          <h2 id="fallback" className="m-0 text-[15px] font-extrabold">If it does not work</h2>
          <ul className="m-0 pl-5 list-disc text-[13px] text-soft flex flex-col gap-1">
            <li>Pop-up blocked: allow pop-ups for that site and click the bookmark again.</li>
            <li>
              Some sites block bookmarks with a strict Content-Security-Policy. If nothing happens, press Ctrl+U on the
              page, copy the source and paste it in the editor.
            </li>
            <li>
              If the tab cannot be reached, the bookmark copies the page source to your clipboard for you to paste
              (<ClipboardPaste size={12} className="inline" aria-hidden /> Ctrl+V).
            </li>
            <li>
              Or run <code>npx @atiqisrak/geo-audit &lt;url&gt;</code> in a terminal, which has no such limits.
            </li>
          </ul>
        </section>

        <a href="/audit/" className="btn-outline self-start">Back to AI GEO</a>
      </main>
      <MiniFooter />
    </div>
  );
}
