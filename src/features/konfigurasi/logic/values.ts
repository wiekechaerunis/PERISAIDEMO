// Nilai Konfigurasi Insiden KIN-02 (5 halaman): bawaan, label, validasi V-1, teks perubahan, dan getter yang dipakai fitur lain.
// Nilai yang belum ada di state lama memakai bawaan di sini (ModuleConfig field opsional).
import { KEADAAN_WAKTU, SEVERITIES, SEV_LABEL, type KeadaanWaktu, type Severity } from '@/lib/severity';
import type { ModuleConfig } from '@/services/types';

/** Pemeriksaan laporan masuk (FR-KIN-31..34). Jam kecuali disebut lain. */
export interface LaporanCfg {
  batasKeadaan: number;
  batasTanpa: number;
  pengingatJam: number;
  gandaRadiusM: number;
  gandaJam: number;
  fotoPeringatanJam: number;
  fotoTolakJam: number;
  fotoJarakKm: number;
}
/** Waktu penanganan (FR-KIN-40..47) selain tenggat (di `deadlines`) dan jadwal update keadaan (di `waktuKeadaan`). */
export interface PenangananCfg {
  picPengingatHari: number;
  grupJamDK: number;
  grupJamLain: number;
  bukaKembaliHari: number;
  arahanSkk: boolean;
  waspadaHari: number;
}

export const LAPORAN_DEFAULT: LaporanCfg = {
  batasKeadaan: 6, batasTanpa: 24, pengingatJam: 1, gandaRadiusM: 1000, gandaJam: 6, fotoPeringatanJam: 6, fotoTolakJam: 72, fotoJarakKm: 5,
};
export const PENANGANAN_DEFAULT: PenangananCfg = {
  picPengingatHari: 3, grupJamDK: 4, grupJamLain: 24, bukaKembaliHari: 30, arahanSkk: true, waspadaHari: 30,
};
/** Tenggat bawaan KIN-02 FR-KIN-40 (hari kerja) */
export const TENGGAT_DEFAULT: Record<Severity, number> = { kritis: 1, tinggi: 3, sedang: 7, rendah: 14, 'sangat-rendah': 14 };

export const laporanOf = (c: ModuleConfig): LaporanCfg => ({ ...LAPORAN_DEFAULT, ...(c.laporan ?? {}), batasKeadaan: c.waktuKeadaan?.batasLaporKeadaan ?? c.laporan?.batasKeadaan ?? LAPORAN_DEFAULT.batasKeadaan, batasTanpa: c.waktuKeadaan?.batasLaporTanpa ?? c.laporan?.batasTanpa ?? LAPORAN_DEFAULT.batasTanpa });
export const penangananOf = (c: ModuleConfig): PenangananCfg => ({ ...PENANGANAN_DEFAULT, ...(c.penanganan ?? {}) });
export const keadaanWaktuOf = (c: ModuleConfig): KeadaanWaktu => c.waktuKeadaan ?? KEADAAN_WAKTU;

/** Label isian (dipakai form, dialog simpan, dan Riwayat) */
export const LAPORAN_FIELDS: { k: keyof LaporanCfg; label: string; unit: string; max: number; group: string }[] = [
  { k: 'batasKeadaan', label: 'Batas lapor bila ada keadaan', unit: 'jam', max: 168, group: 'Batas lapor' },
  { k: 'batasTanpa', label: 'Batas lapor tanpa keadaan', unit: 'jam', max: 168, group: 'Batas lapor' },
  { k: 'pengingatJam', label: 'Pengingat sebelum batas lapor', unit: 'jam', max: 168, group: 'Pengingat mendekati batas' },
  { k: 'gandaRadiusM', label: 'Radius laporan ganda', unit: 'm', max: 100_000, group: 'Deteksi laporan ganda' },
  { k: 'gandaJam', label: 'Jendela waktu laporan ganda', unit: 'jam', max: 168, group: 'Deteksi laporan ganda' },
  { k: 'fotoPeringatanJam', label: 'Selisih waktu foto · peringatan', unit: 'jam', max: 168, group: 'Cek waktu dan lokasi foto' },
  { k: 'fotoTolakJam', label: 'Selisih waktu foto · ditolak', unit: 'jam', max: 168, group: 'Cek waktu dan lokasi foto' },
  { k: 'fotoJarakKm', label: 'Selisih lokasi foto', unit: 'km', max: 500, group: 'Cek waktu dan lokasi foto' },
];
export const PENANGANAN_FIELDS: { k: Exclude<keyof PenangananCfg, 'arahanSkk'>; label: string; unit: string; max: number }[] = [
  { k: 'picPengingatHari', label: 'Pengingat PIC tanpa catatan baru', unit: 'hari kerja', max: 365 },
  { k: 'grupJamDK', label: 'Pengingat PIC grup · Darurat dan Krisis', unit: 'jam', max: 168 },
  { k: 'grupJamLain', label: 'Pengingat PIC grup · Mendesak dan tanpa keadaan', unit: 'jam', max: 168 },
  { k: 'bukaKembaliHari', label: 'Batas buka kembali sejak ditutup', unit: 'hari kalender', max: 365 },
  { k: 'waspadaHari', label: 'Jendela status Waspada di Analitik', unit: 'hari kalender', max: 365 },
];

/** Validasi V-1: jam 1–168, hari 1–365 */
export function rangeError(v: number | null, unit: string, max: number): string | null {
  if (v === null || !Number.isInteger(v) || v < 1) return unit === 'jam' ? 'Isi 1–168 jam.' : unit.startsWith('hari') ? 'Isi 1–365 hari.' : 'Isi angka lebih dari 0.';
  if (v > max) return unit === 'jam' ? 'Isi 1–168 jam.' : unit.startsWith('hari') ? 'Isi 1–365 hari.' : `Maksimal ${max.toLocaleString('id-ID')} ${unit}.`;
  return null;
}

/** Validasi tenggat: level lebih tinggi tidak boleh bertenggat lebih lama (V-1). Urutan Sangat rendah → Kritis. */
export function tenggatErrors(t: Record<Severity, number | null>): Partial<Record<Severity, string>> {
  const e: Partial<Record<Severity, string>> = {};
  SEVERITIES.forEach((s, i) => {
    const v = t[s];
    if (v === null || !Number.isInteger(v) || v < 1) { e[s] = 'Isi bilangan bulat, minimal 1 hari kerja.'; return; }
    const below = SEVERITIES[i - 1];
    const vb = below ? t[below] : null;
    if (below && vb !== null && v > vb) e[s] = `Tenggat ${SEV_LABEL[s]} tidak boleh lebih lama dari ${SEV_LABEL[below]}.`;
  });
  return e;
}

/** Angka berformat ribuan saat diketik (U-1): "10.000" */
export const fmtRibuan = (v: string) => {
  const d = v.replace(/\D/g, '');
  return d ? Number(d).toLocaleString('id-ID') : '';
};
export const parseRibuan = (v: string): number | null => {
  const d = v.replace(/\D/g, '');
  return d ? Number(d) : null;
};
