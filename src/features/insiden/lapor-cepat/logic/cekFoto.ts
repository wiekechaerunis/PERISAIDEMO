// Cek waktu dan lokasi foto dari metadata (FR-INS-160..166). Fungsi murni: hanya peringatan, tidak pernah memblokir.
import { distanceKm } from '@/features/insiden/logic/geo';
import { LC_CONFIG, type LcConfig } from './config';

export interface LatLng {
  lat: number;
  lng: number;
}

/** Metadata satu media yang dibaca dari file asli sebelum kompres (FR-INS-160). */
export interface MediaMeta {
  kind: 'foto' | 'video' | 'pdf';
  /** waktu ambil, ISO lokal WIB tanpa zona (mis. "2026-10-28T12:30:00"); kosong = tidak ada */
  takenAt?: string | null;
  lat?: number | null;
  lng?: number | null;
}

export type HasilCek = 'lolos' | 'waktu' | 'lokasi' | 'dilewati';

export interface CekFotoResult {
  /** hasil utama: waktu didahulukan bila keduanya melewati ambang */
  hasil: HasilCek;
  /** peringatan waktu: selisih jam (positif) dan arah */
  waktu?: { jam: number; arah: 'sebelum' | 'sesudah' };
  /** peringatan lokasi: jarak km */
  lokasi?: { km: number };
}

/** Jarak garis lurus (haversine), km. */
export const haversineKm = (a: LatLng, b: LatLng): number => distanceKm(a, b);

const ms = (iso: string) => new Date(iso + (iso.length <= 19 ? 'Z' : '')).getTime();

/**
 * Cek satu foto terhadap Waktu kejadian dan titik Lokasi kejadian.
 * Foto tanpa waktu dan tanpa koordinat → `dilewati` (tanpa tanda apa pun, FR-INS-163). Video dan PDF tidak dicek.
 */
export function cekFoto(foto: MediaMeta, waktuKejadian: string | null, titik: LatLng | null, config: LcConfig = LC_CONFIG): CekFotoResult {
  if (foto.kind !== 'foto') return { hasil: 'dilewati' };
  const punyaWaktu = !!foto.takenAt;
  const punyaTitik = foto.lat != null && foto.lng != null;
  if (!punyaWaktu && !punyaTitik) return { hasil: 'dilewati' };
  const out: CekFotoResult = { hasil: 'lolos' };
  let dicek = false;
  if (punyaWaktu && waktuKejadian) {
    dicek = true;
    const jam = (ms(foto.takenAt!) - ms(waktuKejadian)) / 3_600_000;
    if (jam < -config.beforeHours) out.waktu = { jam: -jam, arah: 'sebelum' };
    else if (jam > config.afterHours) out.waktu = { jam, arah: 'sesudah' };
  }
  if (punyaTitik && titik) {
    dicek = true;
    const km = haversineKm({ lat: foto.lat!, lng: foto.lng! }, titik);
    if (km > config.distKm) out.lokasi = { km };
  }
  if (!dicek) return { hasil: 'dilewati' };
  out.hasil = out.waktu ? 'waktu' : out.lokasi ? 'lokasi' : 'lolos';
  return out;
}

/** "5 hari" / "8 jam" (selisih dibulatkan; ≥ 24 jam ditulis hari). */
export function selisihText(jam: number): string {
  if (jam >= 24) return `${Math.round(jam / 24)} hari`;
  return `${Math.max(1, Math.round(jam))} jam`;
}
/** "8,4" */
export const kmText = (km: number) => km.toFixed(1).replace('.', ',');

/** Tag caution di kartu lampiran. */
export function tagOf(r: CekFotoResult): string[] {
  const t: string[] = [];
  if (r.waktu) t.push('Waktu foto tidak sesuai');
  if (r.lokasi) t.push('Lokasi foto jauh');
  return t;
}

/** Pesan Tabel V-1 untuk pelapor (kartu lampiran). */
export function pesanPelapor(r: CekFotoResult): string[] {
  const p: string[] = [];
  if (r.waktu) p.push(`Waktu foto tidak sesuai: diambil ${selisihText(r.waktu.jam)} ${r.waktu.arah} waktu kejadian.`);
  if (r.lokasi) p.push(`Lokasi foto ± ${kmText(r.lokasi.km)} km dari titik kejadian.`);
  return p;
}

/** Pembanding untuk Pejabat Berwenang (FR-INS-165); koordinat mentah tidak ditampilkan. */
export function pembanding(r: CekFotoResult, takenAtText: string): string[] {
  const p: string[] = [];
  if (r.waktu) p.push(`Diambil ${takenAtText} · ${selisihText(r.waktu.jam)} ${r.waktu.arah} waktu kejadian`);
  if (r.lokasi) p.push(`± ${kmText(r.lokasi.km)} km dari titik kejadian`);
  return p;
}

export const adaPeringatan = (r: CekFotoResult) => r.hasil === 'waktu' || r.hasil === 'lokasi';

/**
 * Saran Waktu dan Lokasi dari foto (FR-INS-186). Waktu = waktu ambil paling awal; Lokasi = koordinat foto pertama bila
 * semua koordinat berada dalam radius `clusterKm` satu sama lain.
 */
export function saranDariFoto(media: MediaMeta[], config: LcConfig = LC_CONFIG, now?: string): { takenAt: string | null; titik: LatLng | null; nTitik: number } {
  const foto = media.filter((m) => m.kind === 'foto');
  const all = foto.map((f) => f.takenAt).filter((t): t is string => !!t).sort();
  // [ASUMSI] foto lama dari galeri (lebih dari `afterHours` sebelum jam sekarang) tidak dipakai sebagai saran Waktu kejadian,
  // supaya foto itu tetap bisa ditandai (SK-151). Bila semua foto lama, yang paling awal tetap dipakai.
  const recent = now ? all.filter((t) => (ms(now) - ms(t)) / 3_600_000 <= config.afterHours) : all;
  const times = recent.length ? recent : all;
  const pts = foto.filter((f) => f.lat != null && f.lng != null).map((f) => ({ lat: f.lat!, lng: f.lng! }));
  let titik: LatLng | null = null;
  if (pts.length > 0 && pts.every((a) => pts.every((b) => haversineKm(a, b) <= config.clusterKm))) titik = pts[0];
  return { takenAt: times[0] ?? null, titik, nTitik: titik ? pts.length : 0 };
}
