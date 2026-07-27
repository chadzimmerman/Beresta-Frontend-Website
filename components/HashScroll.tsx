'use client';

import { useEffect } from 'react';

/**
 * Scrolls to the #anchor in the URL after mount. Split out of the homepage
 * so the page itself can stay a server component.
 */
export default function HashScroll() {
  useEffect(() => {
    if (!window.location.hash) return;
    const el = document.querySelector(window.location.hash);
    if (el) el.scrollIntoView({ behavior: 'smooth' });
  }, []);

  return null;
}
