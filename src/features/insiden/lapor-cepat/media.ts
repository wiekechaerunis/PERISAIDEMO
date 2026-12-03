// Membuat item media dari file sungguhan (Galeri / Pilih file), media contoh, dan rekaman kamera prototype.
// Metadata foto dibaca dari file asli dengan exifr SEBELUM "kompres" (FR-INS-160); gagal membaca tidak menggagalkan.
import exifr from 'exifr';
import { LC_CONFIG } from './logic/config';
import { kindOf, MSG_PDF_BESAR, pdfTooBig } from './logic/limits';
import type { SampleMedia } from './logic/samples';
import type { LcMedia } from './lcStore';
import { demoNow } from '@/services/mock/clock';
import { TITIK_SAYA } from './logic/assistant';

export type NewMedia = Omit<LcMedia, 'id' | 'up' | 'caption'>;
export interface Rejected {
  name: string;
  reason: string;
}

const pad = (n: number) => String(n).padStart(2, '0');
/** Date (zona perangkat) → ISO lokal tanpa zona. [ASUMSI] demo dianggap berjalan di WIB. */
const localIso = (d: Date) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}`;

const TONES: NewMedia['tone'][] = ['a', 'b', 'd', 'c'];
let toneSeq = 0;

/** [ASUMSI] foto dikompres di perangkat ke sisi 2560 px, kualitas ±80%: ukuran ≈ 50% asli, maks. 4 MB. */
export const compressedPhotoMb = (rawMb: number) => Math.min(rawMb, Math.max(0.3, Math.min(4, rawMb * 0.5)));

export async function readMeta(file: File): Promise<{ takenAt: string | null; lat: number | null; lng: number | null }> {
  try {
    const t = await exifr.parse(file, { pick: ['DateTimeOriginal', 'CreateDate', 'latitude', 'longitude'], gps: true });
    const when = (t?.DateTimeOriginal ?? t?.CreateDate) as Date | undefined;
    return {
      takenAt: when instanceof Date && !isNaN(when.getTime()) ? localIso(when) : null,
      lat: typeof t?.latitude === 'number' ? t.latitude : null,
      lng: typeof t?.longitude === 'number' ? t.longitude : null,
    };
  } catch {
    return { takenAt: null, lat: null, lng: null };
  }
}

/** objectURL untuk pratinjau; tidak tersedia di semua lingkungan (mis. jsdom). */
const objectUrl = (f: File) => (typeof URL.createObjectURL === 'function' ? URL.createObjectURL(f) : undefined);

/** gladi 3 Des C4: durasi video dari metadata file; undefined bila tidak terbaca (≤ 1,5 detik), lalu durasi disembunyikan. */
function videoDuration(url: string | undefined): Promise<number | undefined> {
  if (!url || typeof document === 'undefined') return Promise.resolve(undefined);
  return new Promise((done) => {
    const v = document.createElement('video');
    const t = setTimeout(() => done(undefined), 1500);
    v.preload = 'metadata';
    v.onloadedmetadata = () => { clearTimeout(t); done(Number.isFinite(v.duration) && v.duration > 0 ? Math.round(v.duration) : undefined); };
    v.onerror = () => { clearTimeout(t); done(undefined); };
    v.src = url;
  });
}

/** File pilihan pengguna → item media (dan yang ditolak: format / PDF > 10 MB). */
export async function itemsFromFiles(files: File[]): Promise<{ items: NewMedia[]; rejected: Rejected[] }> {
  const items: NewMedia[] = [];
  const rejected: Rejected[] = [];
  for (const f of files) {
    const kind = kindOf(f.name, f.type);
    const rawMb = f.size / (1024 * 1024);
    if (!kind) {
      rejected.push({ name: f.name, reason: 'Format tidak didukung. Pakai JPG, PNG, HEIC, PDF, MP4, MOV, atau WebM.' });
      continue;
    }
    if (kind === 'pdf' && pdfTooBig(rawMb)) {
      rejected.push({ name: f.name, reason: MSG_PDF_BESAR });
      continue;
    }
    const meta = kind === 'foto' ? await readMeta(f) : { takenAt: null, lat: null, lng: null };
    const url = objectUrl(f);
    const durationSec = kind === 'video' ? await videoDuration(url) : undefined;
    items.push({
      kind, name: f.name, ...meta, url, mime: f.type, durationSec, tone: kind === 'video' ? 'c' : TONES[toneSeq++ % 3],
      sizeMb: kind === 'video' ? rawMb * LC_CONFIG.videoCompressRatio : kind === 'foto' ? compressedPhotoMb(rawMb) : rawMb,
    });
  }
  return { items, rejected };
}

export const itemFromSample = (s: SampleMedia): NewMedia => ({
  kind: s.kind, name: s.name, takenAt: s.takenAt ?? null, lat: s.lat ?? null, lng: s.lng ?? null, durationSec: s.durationSec, tone: s.tone,
  sizeMb: s.finalMb ?? s.rawMb * LC_CONFIG.videoCompressRatio,
});

let vidSeq = 2052;
let imgSeq = 2060;
/** Rekaman kamera prototype: ukuran dari durasi (bitrate rendah), dikompres singkat lalu diunggah. */
export const itemFromRecording = (durationSec: number): NewMedia => ({
  kind: 'video', name: `VID_${vidSeq++}.mp4`, takenAt: null, lat: null, lng: null, durationSec, tone: 'c', sizeMb: durationSec * LC_CONFIG.recordMbPerSec,
});
/**
 * Foto dari kamera sungguhan. [ASUMSI] waktu ambil = jam demo dan titik = lokasi contoh dekat Sumur ADR-07, karena data
 * demo hanya punya WK contoh; di produksi waktu dan GPS dibaca dari perangkat (FR-INS-160).
 */
export const itemFromCapture = (blob: Blob): NewMedia => ({
  kind: 'foto', name: nextImgName(), takenAt: demoNow(), lat: TITIK_SAYA.lat, lng: TITIK_SAYA.lng, tone: 'a',
  url: typeof URL.createObjectURL === 'function' ? URL.createObjectURL(blob) : undefined, mime: 'image/jpeg', sizeMb: blob.size / (1024 * 1024),
});
/** Video dari kamera sungguhan (MediaRecorder, bitrate rendah). */
export const itemFromLiveVideo = (blob: Blob, mime: string, durationSec: number): NewMedia => ({
  kind: 'video', name: `VID_${vidSeq++}.${mime.includes('mp4') ? 'mp4' : 'webm'}`, takenAt: null, lat: null, lng: null, durationSec, tone: 'c',
  url: typeof URL.createObjectURL === 'function' ? URL.createObjectURL(blob) : undefined, mime, sizeMb: blob.size / (1024 * 1024),
});
/** Nama berikutnya untuk foto contoh yang dipotret ulang (nama file tidak boleh kembar). */
export const nextImgName = () => `IMG_${imgSeq++}.jpg`;
