// Object URL berkas yang diunggah saat demo (gladi 3 Des D). Disimpan di memori per tab supaya tetap bisa dibuka setelah ganti peran;
// daftar nama berkas yang pernah diunggah disimpan di sessionStorage, jadi setelah muat ulang layar tahu URL-nya hilang (bukan berkas seed).
const urls = new Map<string, string>();
const KEY = 'perisai-insiden-demo/uploads/v1';

const keyOf = (f: { name: string; sizeKb: number }) => `${f.name}|${f.sizeKb}`;
const readUploaded = (): string[] => {
  try { return JSON.parse(sessionStorage.getItem(KEY) ?? '[]') as string[]; } catch { return []; }
};

/** Catat object URL berkas unggahan (dipanggil saat file dipilih). */
export function rememberFile(f: { name: string; sizeKb: number }, file: Blob) {
  if (typeof URL.createObjectURL !== 'function') return;
  const k = keyOf(f);
  urls.set(k, URL.createObjectURL(file));
  try {
    const up = readUploaded();
    if (!up.includes(k)) sessionStorage.setItem(KEY, JSON.stringify([...up, k]));
  } catch { /* abaikan */ }
}

export const fileUrl = (f: { name: string; sizeKb: number }): string | undefined => urls.get(keyOf(f));
/** Berkas pernah diunggah di tab ini tetapi URL-nya sudah tidak ada (halaman dimuat ulang). */
export const wasUploaded = (f: { name: string; sizeKb: number }): boolean => readUploaded().includes(keyOf(f));
