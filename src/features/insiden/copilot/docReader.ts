// Asisten membaca dokumen PDF/DOCX (INS-09 4.5, mock deterministik). Hasil baca tetap per nama file; kasus tepi dipicu nama file
// (pola prototype WP&B): "sandi" = dilindungi sandi, "gagal" = AI gagal, "kosong" = teks tidak terbaca, "scan" = dibaca dengan OCR.
// Teks dokumen sudah disamarkan (nama/NIK diganti peran) sebelum dikirim ke pembaca cerita.

export const DOC_MAX_MB = 10;
export const DOC_MAX_COUNT = 3;

export type DocCheck = { ok: true } | { ok: false; reason: string };

/** Validasi Tabel V-1 (FR-INS-223, 230, 240) */
export function checkDoc(name: string, sizeBytes: number, readSoFar: number): DocCheck {
  const ext = (name.split('.').pop() ?? '').toLowerCase();
  if (ext !== 'pdf' && ext !== 'docx') return { ok: false, reason: `File .${ext} belum bisa dibaca. Unggah PDF atau DOCX.` };
  const mb = sizeBytes / 1_048_576;
  if (mb > DOC_MAX_MB) return { ok: false, reason: `Ukuran ${Math.ceil(mb)} MB melebihi batas ${DOC_MAX_MB} MB.` };
  if (readSoFar >= DOC_MAX_COUNT) return { ok: false, reason: 'Maksimal 3 dokumen per laporan. File tetap dilampirkan tanpa dibaca Asisten.' };
  return { ok: true };
}

export interface DocResult {
  /** langkah progres FR-INS-232 */
  steps: string[];
  /** teks tersamar yang dibaca pembaca cerita; null = tidak ada saran */
  text: string | null;
  /** pesan Asisten bila tidak ada saran (kasus tepi S30) */
  note?: string;
  halaman: number;
}

const POLSEK = 'Pada hari Rabu 28 Oktober 2026 sekitar pukul 02.00 WIB telah terjadi pencurian kabel listrik pompa di Sumur ADR-07, Kabupaten Musi Banyuasin. Kabel sepanjang 40 meter dipotong orang tak dikenal sehingga pompa berhenti. Kerugian ditaksir 18,5 juta rupiah. Pelapor [ORANG_1] (Danru BUJP) melapor ke Polsek.';

/** Baca dokumen (mock). Nama file menentukan isi dan kasus tepi. */
export function readDoc(name: string): DocResult {
  const n = name.toLowerCase();
  const base = ['Terunggah'];
  if (n.includes('sandi')) return { steps: base, text: null, halaman: 0, note: 'Dokumen ini dilindungi sandi, jadi isinya tidak bisa saya baca. File tetap dilampirkan.' };
  if (n.includes('kosong')) return { steps: [...base, 'Teks dibaca hal. 1–1'], text: null, halaman: 1, note: 'Teks di dokumen ini tidak terbaca. File tetap dilampirkan; isi form secara manual.' };
  if (n.includes('gagal')) return { steps: [...base, 'Teks dibaca hal. 1–2'], text: null, halaman: 2, note: 'Asisten sedang tidak bisa membaca dokumen. File tetap dilampirkan; coba lagi nanti.' };
  const halaman = n.includes('mingguan') ? 6 : 2;
  const ocr = n.includes('scan') ? ' (dengan OCR)' : '';
  return {
    steps: [...base, `Teks dibaca hal. 1–${halaman}${ocr}`, 'Menyamarkan nama dan nomor identitas', 'Menyusun saran'],
    text: POLSEK,
    halaman,
  };
}
