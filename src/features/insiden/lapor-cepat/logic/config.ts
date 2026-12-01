// Konfigurasi Lapor cepat (INS-08). Di produksi diatur di Konfigurasi Modul (KIN-01) tanpa deploy; di prototype satu objek.

export const LC_CONFIG = {
  /** maks. lampiran per laporan (foto + video + PDF), FR-INS-181 */
  maxFiles: 10,
  /** maks. video per laporan, FR-INS-170 */
  maxVideos: 3,
  /** maks. ukuran per file setelah dikompres (MB), FR-INS-175 */
  maxMb: 10,
  /** cek waktu foto: lebih dari n jam sebelum Waktu kejadian = peringatan (FR-INS-161, DL-252) */
  beforeHours: 6,
  /** cek waktu foto: lebih dari n jam sesudah Waktu kejadian = peringatan */
  afterHours: 72,
  /** cek lokasi foto: lebih dari n km dari titik kejadian = peringatan (FR-INS-162) */
  distKm: 5,
  /** saran Lokasi dari foto hanya bila semua koordinat foto dalam radius ini satu sama lain (FR-INS-186) */
  clusterKm: 1,
  /** maks. pertanyaan Asisten (FR-INS-185) */
  maxQuestions: 5,
  /** [ASUMSI] hasil kompres video galeri disimulasikan 40% ukuran asli */
  videoCompressRatio: 0.4,
  /** [ASUMSI] bitrate rekaman kamera Lapor cepat (MB per detik), ±640 kbps: 2 menit ≈ 9,6 MB */
  recordMbPerSec: 0.08,
  /** tahan tombol potret ≥ n ms = merekam video */
  holdMs: 500,
} as const;

export type LcConfig = { [K in keyof typeof LC_CONFIG]: number };
