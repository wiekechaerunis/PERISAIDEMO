import { useSyncExternalStore } from 'react';

/** Mobile modul Tindak lanjut: < 768 px (TLJ-01 NFR-TL-07, DS D11). `?m=1` memaksa mobile (demo/Playwright). */
const Q = '(max-width: 767px)';
const forced = () => typeof window !== 'undefined' && new URLSearchParams(window.location.search).get('m') === '1';
function subscribe(cb: () => void) {
  const mq = typeof window !== 'undefined' && window.matchMedia ? window.matchMedia(Q) : null;
  mq?.addEventListener?.('change', cb);
  return () => mq?.removeEventListener?.('change', cb);
}
const snap = () => forced() || (typeof window !== 'undefined' && !!window.matchMedia?.(Q).matches);
export const useTlMobile = () => useSyncExternalStore(subscribe, snap, () => false);
