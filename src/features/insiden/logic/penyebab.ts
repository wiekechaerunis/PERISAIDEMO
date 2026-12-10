// Pilihan Penyebab utama dan Faktor pendukung di form penutupan (KIN-02 FR-KIN-55/56, board CFG-PenyebabFaktor).
// Larik hidup: isinya diganti di tempat oleh src/features/konfigurasi/logic/daftarSync.ts setiap daftar di Konfigurasi berubah,
// jadi pemakai lama (ClosureForm, PicWork) langsung membaca nama terbaru tanpa mengganti impor. Isi awal = contoh board (menunggu K-05).
export const CAUSE_OPTS: string[] = ['Celah pengamanan fisik', 'Faktor ekonomi masyarakat', 'Jaringan pelaku terorganisir', 'Kelalaian prosedur', 'Konflik sosial', 'Lainnya'];
export const FACTOR_OPTS: string[] = ['Akses jalan terbuka', 'CCTV tidak menjangkau', 'Celah pagar', 'Cuaca buruk', 'Lemahnya pengawasan malam', 'Penerangan kurang'];
