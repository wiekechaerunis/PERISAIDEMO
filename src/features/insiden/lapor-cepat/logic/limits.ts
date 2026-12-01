// Aturan batas file dan video (FR-INS-170, 175, 181). Fungsi murni.
import { LC_CONFIG, type LcConfig } from './config';

export interface Counted {
  kind: 'foto' | 'video' | 'pdf';
}

export const countVideos = (m: Counted[]) => m.filter((x) => x.kind === 'video').length;

/** Ketuk potret boleh selama total < batas file. */
export const canShoot = (m: Counted[], c: LcConfig = LC_CONFIG) => m.length < c.maxFiles;
/** Tahan untuk merekam boleh selama total < batas dan video < batas video. */
export const canRecord = (m: Counted[], c: LcConfig = LC_CONFIG) => m.length < c.maxFiles && countVideos(m) < c.maxVideos;

/** Teks bantu kamera (FR-INS-181). */
export function cameraHint(m: Counted[], recording: boolean, c: LcConfig = LC_CONFIG): string {
  if (recording) return 'Lepas untuk berhenti · video dikompres otomatis sebelum diunggah';
  if (m.length >= c.maxFiles) return `Batas ${c.maxFiles} file tercapai. Hapus salah satu untuk menambah.`;
  if (countVideos(m) >= c.maxVideos) return `Batas ${c.maxVideos} video tercapai. Ketuk untuk memotret.`;
  return 'Ketuk untuk memotret · tahan untuk merekam video';
}

/** Penghitung "{n} dari {batas}", plus jumlah video saat batas video tercapai (board LC1v). */
export function counterText(m: Counted[], c: LcConfig = LC_CONFIG): { text: string; caution: boolean } {
  const v = countVideos(m);
  const full = m.length >= c.maxFiles;
  const vFull = v >= c.maxVideos;
  return { text: `${m.length} dari ${c.maxFiles}` + (vFull && !full ? ` · ${v} video` : ''), caution: full || vFull };
}

/**
 * Pilih dari Galeri (FR-INS-181): hanya yang muat ditambahkan, urut pilihan. Video ke-4 dan seterusnya dilewati.
 * Mengembalikan indeks yang diterima dan toast bila ada yang tidak muat.
 */
export function acceptFromGallery(current: Counted[], incoming: Counted[], c: LcConfig = LC_CONFIG): { accepted: number[]; toast: string | null } {
  let n = current.length;
  let v = countVideos(current);
  const accepted: number[] = [];
  let overFiles = false;
  let overVideos = false;
  incoming.forEach((f, i) => {
    if (n >= c.maxFiles) {
      overFiles = true;
      return;
    }
    if (f.kind === 'video' && v >= c.maxVideos) {
      overVideos = true;
      return;
    }
    accepted.push(i);
    n += 1;
    if (f.kind === 'video') v += 1;
  });
  let toast: string | null = null;
  if (overFiles) toast = `${accepted.length} file ditambahkan. Batas ${c.maxFiles} file per laporan.`;
  else if (overVideos) toast = `Maks. ${c.maxVideos} video per laporan.`;
  return { accepted, toast };
}

/** PDF tidak dikompres; lebih dari batas ditolak (FR-INS-175, V-1). */
export const pdfTooBig = (sizeMb: number, c: LcConfig = LC_CONFIG) => sizeMb > c.maxMb;
export const MSG_PDF_BESAR = 'File lebih dari 10 MB.';
export const MSG_VIDEO_BESAR = 'Video lebih dari 10 MB setelah dikompres. Pendekkan atau rekam ulang.';
export const MSG_MAKS_VIDEO = 'Maks. 3 video per laporan.';

/** Jenis media dari nama file / tipe MIME. */
export function kindOf(name: string, type = ''): 'foto' | 'video' | 'pdf' | null {
  const ext = name.includes('.') ? name.split('.').pop()!.toLowerCase() : '';
  if (type.startsWith('video/') || ['mp4', 'mov', 'webm'].includes(ext)) return 'video';
  if (type.startsWith('image/') || ['jpg', 'jpeg', 'png', 'heic'].includes(ext)) return 'foto';
  if (type === 'application/pdf' || ext === 'pdf') return 'pdf';
  return null;
}
