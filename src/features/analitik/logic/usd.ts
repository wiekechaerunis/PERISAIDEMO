// Kerugian di Dashboard insiden selalu dalam US$ (paritas board 10 Des, A-8): kartu wilayah, panel Ringkasan, KPI,
// Tabel insiden, Kategori, Tren. Data dashboard menyimpan kerugian dalam juta Rupiah; kurs dari Konfigurasi
// (dipasang Dashboard.tsx lewat setDashKurs). Format ringkas mengikuti fungsi rp() board: "US$86 rb", "US$1,25 jt", "US$0".

let KURS = 16_000;
/** Kurs Rp per US$ dari Konfigurasi Modul. */
export const setDashKurs = (k: number) => { if (k > 0) KURS = k; };
export const dashKurs = () => KURS;
/** juta Rupiah → US$ (bilangan) */
export const jtToUsd = (jt: number) => (jt * 1_000_000) / KURS;
/** "US$86 rb" dari bilangan US$ */
export function usdShort(u: number): string {
  if (!u) return 'US$0';
  if (u >= 1e6) return 'US$' + (u / 1e6).toFixed(2).replace('.', ',') + ' jt';
  return 'US$' + Math.round(u / 1000) + ' rb';
}
/** "US$86 rb" dari juta Rupiah */
export const usdJt = (jt: number) => usdShort(jtToUsd(jt));
