// Penanda "baru" untuk tindak lanjut yang dibuat di sesi demo ini (board TLF1 langkah 4: "TL-SEN-2026-0041 · baru").
// Disimpan di sessionStorage supaya tetap terlihat setelah pindah halaman, hilang saat tab ditutup. Khusus prototype.
const KEY = 'perisai-insiden-demo/tl-baru/v1';

const read = (): string[] => {
  try {
    return JSON.parse(sessionStorage.getItem(KEY) ?? '[]') as string[];
  } catch {
    return [];
  }
};

export const isTlBaru = (no: string | undefined | null) => !!no && read().includes(no);
export function markTlBaru(no: string) {
  if (!no) return;
  try {
    sessionStorage.setItem(KEY, JSON.stringify([...new Set([no, ...read()])].slice(0, 20)));
  } catch {
    /* tanpa sessionStorage (uji) */
  }
}
