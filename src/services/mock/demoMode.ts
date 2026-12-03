// Pilihan data demo (3 Des 2026, lanjutan): "Data contoh" (seed + data dasar dashboard) atau "Mulai kosong" (tanpa insiden,
// kerawanan, draf, tindak lanjut, notifikasi, dan pesan WhatsApp; pengguna, organisasi, WK, dan konfigurasi tetap).
// Pilihan tersimpan di localStorage dan bisa dipaksa lewat URL ?demo=kosong / ?demo=contoh. Khusus prototype.
export type DemoMode = 'contoh' | 'kosong';

export const MODE_KEY = 'perisai-insiden-demo/mode/v1';
/** kunci store demo (lihat store.ts); dihapus saat mode dipaksa lewat URL supaya store dibangun ulang dari isi awal mode */
const STORE_KEY = 'perisai-insiden-demo/insiden/v3';
const DRAFT_KEY = 'perisai-insiden-demo/draft/v1';

const read = (): DemoMode => {
  try {
    return localStorage.getItem(MODE_KEY) === 'kosong' ? 'kosong' : 'contoh';
  } catch {
    return 'contoh';
  }
};

let mode: DemoMode = read();

// ?demo=kosong|contoh dibaca sekali saat modul dimuat, sebelum store dibuat
try {
  const q = new URLSearchParams(window.location.search).get('demo');
  const want: DemoMode | null = q === 'kosong' ? 'kosong' : q === 'contoh' ? 'contoh' : null;
  if (want && want !== mode) {
    mode = want;
    localStorage.setItem(MODE_KEY, want);
    localStorage.removeItem(STORE_KEY);
    localStorage.removeItem(DRAFT_KEY);
  }
} catch {
  /* tanpa window/localStorage (uji) */
}

export const demoMode = (): DemoMode => mode;
export const isEmptyMode = () => mode === 'kosong';

/** Ganti mode; pemanggil mereset store sesudahnya. */
export function setDemoMode(m: DemoMode) {
  mode = m;
  try {
    localStorage.setItem(MODE_KEY, m);
    localStorage.removeItem(DRAFT_KEY);
  } catch {
    /* abaikan */
  }
}

/** Uji: paksa mode tanpa menyentuh localStorage. */
export function __setModeForTest(m: DemoMode) {
  mode = m;
}
