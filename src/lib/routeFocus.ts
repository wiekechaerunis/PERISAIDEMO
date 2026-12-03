// 3 Des 2026: setelah pindah halaman (Ajukan, Setujui, Ajukan penutupan, Tutup, dsb.) fokus dipindah ke judul halaman (h1, tabIndex=-1),
// supaya fokus tidak jatuh ke elemen acak (mis. tombol ⓘ) dan pembaca layar mengumumkan halaman baru.
// Fokus tidak direbut dari isian, dialog, atau elemen yang sengaja difokuskan halaman baru.
const KEEP = 'input, textarea, select, [contenteditable="true"], [role="dialog"] *, [role="alertdialog"] *, [role="menu"] *';

export function focusPageTitle(doc: Document = document) {
  const a = doc.activeElement as HTMLElement | null;
  if (a && a !== doc.body && a.isConnected && a.matches(KEEP)) return;
  const h = doc.querySelector<HTMLElement>('main h1, .lk-main h1, h1');
  if (!h) return;
  if (!h.hasAttribute('tabindex')) h.setAttribute('tabindex', '-1');
  h.focus({ preventScroll: true });
}

/** Panggil focusPageTitle setiap pathname berubah (setelah halaman baru dirender). */
export function watchRouteFocus(subscribe: (fn: (st: { location: { pathname: string } }) => void) => () => void) {
  let last = typeof window !== 'undefined' ? window.location.pathname : '';
  return subscribe((st) => {
    if (st.location.pathname === last) return;
    last = st.location.pathname;
    requestAnimationFrame(() => requestAnimationFrame(() => focusPageTitle()));
  });
}
