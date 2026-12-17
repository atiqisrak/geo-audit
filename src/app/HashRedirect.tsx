'use client';

import { useEffect } from 'react';

/** Share links used to live at /#s=...; the workspace is now /audit/, so forward old links with their hash. */
export function HashRedirect() {
  useEffect(() => {
    if (/[#&]s=/.test(window.location.hash)) window.location.replace('/audit/' + window.location.hash);
  }, []);
  return null;
}
