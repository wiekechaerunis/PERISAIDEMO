// Media contoh untuk kamera prototype (tidak membuka kamera sungguhan). Waktu dibuat relatif terhadap jam demo.
import { KNOWN_SITES } from '@/features/insiden/logic/geo';
import type { MediaMeta } from './cekFoto';

export interface SampleMedia extends MediaMeta {
  /** nama file */
  name: string;
  /** ukuran asli (MB); video galeri dikompres ke 40% (config) */
  rawMb: number;
  /** ukuran unggah; bila diisi, dipakai apa adanya (rekaman kamera / foto) */
  finalMb?: number;
  durationSec?: number;
  /** gradien thumbnail board (.th a|b|c|d) */
  tone: 'a' | 'b' | 'c' | 'd';
  /** catatan demo (tidak tampil) */
  note: string;
}

const shift = (iso: string, minutes: number) => new Date(new Date(iso + 'Z').getTime() + minutes * 60_000).toISOString().slice(0, 19);
const ADR = KNOWN_SITES[0];

/**
 * Set contoh: dua foto sesuai, foto 5 hari sebelumnya, foto ± 8,4 km, screenshot tanpa metadata, video kecil (6,2 MB
 * setelah kompres) dan video besar (> 10 MB setelah kompres). `now` = jam demo.
 */
export function sampleSet(now: string): SampleMedia[] {
  return [
    { kind: 'foto', name: 'IMG_2041.jpg', rawMb: 3.1, finalMb: 3.1, takenAt: shift(now, -48), lat: ADR.lat + 0.0004, lng: ADR.lng + 0.0002, tone: 'a', note: 'sesuai' },
    { kind: 'foto', name: 'IMG_2043.jpg', rawMb: 2.8, finalMb: 2.8, takenAt: shift(now, -44), lat: ADR.lat + 0.0006, lng: ADR.lng - 0.0003, tone: 'b', note: 'sesuai' },
    { kind: 'foto', name: 'IMG_1988.jpg', rawMb: 2.7, finalMb: 2.7, takenAt: shift(now, -5 * 24 * 60), lat: ADR.lat + 0.0005, lng: ADR.lng + 0.0001, tone: 'd', note: '5 hari sebelum' },
    // ± 8,4 km ke utara dari titik Sumur ADR-07 (0,0755° lintang)
    { kind: 'foto', name: 'IMG_2050.jpg', rawMb: 2.9, finalMb: 2.9, takenAt: shift(now, -40), lat: ADR.lat + 0.0755, lng: ADR.lng, tone: 'b', note: '8,4 km' },
    { kind: 'foto', name: 'Screenshot_0412.png', rawMb: 0.8, finalMb: 0.8, takenAt: null, lat: null, lng: null, tone: 'a', note: 'tanpa metadata' },
    { kind: 'video', name: 'VID_2042.mp4', rawMb: 15.5, durationSec: 20, tone: 'c', note: 'video kecil, 6,2 MB setelah kompres' },
    { kind: 'video', name: 'VID_2047.mp4', rawMb: 31, durationSec: 370, tone: 'c', note: 'video besar, 12,4 MB setelah kompres' },
  ];
}

/** Urutan foto saat tombol potret diketuk: dua foto sesuai dulu, lalu yang berperingatan, lalu tanpa metadata. */
export const SHOT_ORDER = [0, 1, 2, 3, 4];

/** "0:20" / "6:10" */
export const durText = (sec: number) => `${Math.floor(sec / 60)}:${String(Math.floor(sec % 60)).padStart(2, '0')}`;
