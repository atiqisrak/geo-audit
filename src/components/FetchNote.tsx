import { CORS_MESSAGE } from '@/lib/remote';

/** Shown when a direct URL fetch fails. The common cause (CORS) has a better answer than "try again": the extension. */
export function FetchNote({ error, onPaste }: { error: string; onPaste?: () => void }) {
  const blocked = error === CORS_MESSAGE;
  return (
    <div role="alert" className="rounded-[18px] bg-mist p-4 text-[13.5px] text-left flex flex-col gap-2">
      <p className="m-0 font-semibold">
        {blocked ? 'That site does not let other websites read it.' : error}
      </p>
      <p className="m-0 text-soft">
        {blocked ? 'This is a browser rule, not a problem with the page. ' : ''}
        The{' '}
        <a href="/extension/" className="underline font-semibold">
          browser extension
        </a>{' '}
        reads any page you can open
        {onPaste && (
          <>
            , or{' '}
            <button type="button" onClick={onPaste} className="underline font-semibold bg-transparent border-0 p-0 cursor-pointer">
              paste the page source
            </button>
          </>
        )}
        .
      </p>
    </div>
  );
}
