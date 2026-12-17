'use client';

import { useEffect, useRef } from 'react';
import { HANDOFF_ACK, parseHandoff, type Handoff } from '@/lib/handoff';

/**
 * Listens for the bookmarklet's / extension's postMessage from trusted senders only; the payload is validated and clamped by parseHandoff.
 */
export function useHandoff(enabled: boolean, onReceive: (h: Handoff) => void) {
  const cb = useRef(onReceive);
  cb.current = onReceive;

  useEffect(() => {
    if (!enabled) return;
    function onMessage(e: MessageEvent) {
      // Trusted senders: the page that opened this tab (bookmarklet) or this window itself, same origin
      // (the browser extension injects into this tab). Anything else is ignored.
      const fromOpener = !!window.opener && e.source === window.opener;
      const fromSelf = e.source === window && e.origin === window.location.origin;
      if (!fromOpener && !fromSelf) return;
      const h = parseHandoff(e.data);
      if (!h) return;
      try {
        (e.source as Window).postMessage(HANDOFF_ACK, e.origin);
      } catch {
        /* opener went away */
      }
      cb.current(h);
    }
    window.addEventListener('message', onMessage);
    return () => window.removeEventListener('message', onMessage);
  }, [enabled]);
}
