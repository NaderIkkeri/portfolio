'use client';

import { useEffect } from 'react';

/**
 * Links glide to their section, but only once the fonts are in. A page opened at /#erp goes straight
 * there instead: the fonts change the height of the page, and a glide would end where ERP used to be.
 * The sheets are held from that moment on too (globals.css).
 */
export default function SmoothLinks() {
  useEffect(() => {
    document.fonts.ready.then(() => document.documentElement.classList.add('smooth'));
  }, []);
  return null;
}
