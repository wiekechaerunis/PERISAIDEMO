// Saklar demo. SKIP_WAJIB: form Buat laporan (Temuan, Kejadian, Ringkasan, Detail kerawanan) tidak menahan Lanjut/Ajukan
// karena isian wajib kosong, supaya demo bisa next-next. Pesan "wajib" tetap tampil di Ringkasan sebagai informasi.
// Tetap aktif saat tes (MODE 'test'). Nyalakan lagi validasi dengan VITE_WAJIB_ISIAN=1. PRODUKSI: hapus saklar ini.
export const SKIP_WAJIB = import.meta.env.MODE !== 'test' && import.meta.env.VITE_WAJIB_ISIAN !== '1';
