// State machine unggah per media (FR-INS-170, 175, 183). Fungsi murni; pengatur waktu ada di uploadRunner.ts.
// mengompres (video, progres %) → mengunggah (progres) → selesai | menunggu-sinyal | gagal; video > batas → terlalu-besar.
import { LC_CONFIG, type LcConfig } from './config';

export type UpStatus = 'mengompres' | 'mengunggah' | 'selesai' | 'menunggu-sinyal' | 'gagal' | 'terlalu-besar';

export interface UpState {
  status: UpStatus;
  /** 0..100 untuk tahap yang sedang berjalan */
  progress: number;
  /** ukuran setelah kompres (MB); untuk foto = ukuran unggah */
  finalMb: number;
}

export type UpEvent =
  | { t: 'tick'; step: number; online: boolean; failNext?: boolean }
  | { t: 'offline' }
  | { t: 'online' }
  | { t: 'fail' }
  | { t: 'retry' };

/** Awal: video dikompres dulu; foto (sudah dikompres di perangkat, cepat) dan PDF langsung diunggah. */
export function startUpload(kind: 'foto' | 'video' | 'pdf', finalMb: number): UpState {
  return { status: kind === 'video' ? 'mengompres' : 'mengunggah', progress: 0, finalMb };
}

/** Transisi satu event. `selesai` dan `terlalu-besar` adalah akhir. */
export function stepUpload(s: UpState, e: UpEvent, config: LcConfig = LC_CONFIG): UpState {
  switch (e.t) {
    case 'tick': {
      if (s.status === 'mengompres') {
        const p = Math.min(100, s.progress + e.step);
        if (p < 100) return { ...s, progress: p };
        // kompres selesai: lebih dari batas → tidak diunggah (V-1)
        if (s.finalMb > config.maxMb) return { ...s, status: 'terlalu-besar', progress: 100 };
        return { ...s, status: e.online ? 'mengunggah' : 'menunggu-sinyal', progress: 0 };
      }
      if (s.status === 'mengunggah') {
        if (!e.online) return { ...s, status: 'menunggu-sinyal', progress: 0 };
        if (e.failNext) return { ...s, status: 'gagal', progress: 0 };
        const p = Math.min(100, s.progress + e.step);
        return p < 100 ? { ...s, progress: p } : { ...s, status: 'selesai', progress: 100 };
      }
      if (s.status === 'menunggu-sinyal' && e.online) return { ...s, status: 'mengunggah', progress: 0 };
      return s;
    }
    case 'offline':
      // unggah berhenti dan nanti diulang dari awal; kompres tetap jalan di perangkat
      return s.status === 'mengunggah' ? { ...s, status: 'menunggu-sinyal', progress: 0 } : s;
    case 'online':
      return s.status === 'menunggu-sinyal' ? { ...s, status: 'mengunggah', progress: 0 } : s;
    case 'fail':
      return s.status === 'mengunggah' ? { ...s, status: 'gagal', progress: 0 } : s;
    case 'retry':
      return s.status === 'gagal' ? { ...s, status: 'mengunggah', progress: 0 } : s;
  }
}

/** Status yang menahan Ajukan (FR-INS-183): belum selesai atau gagal. */
export const blocksSubmit = (s: UpStatus) => s === 'mengompres' || s === 'mengunggah' || s === 'menunggu-sinyal' || s === 'gagal';

/** Teks status di baris file / thumbnail. */
export function statusText(s: UpState): string {
  switch (s.status) {
    case 'mengompres': return `Mengompres video · ${Math.round(s.progress)}%`;
    case 'mengunggah': return `Mengunggah · ${Math.round(s.progress)}%`;
    case 'menunggu-sinyal': return 'Menunggu sinyal';
    case 'gagal': return 'Gagal diunggah';
    case 'terlalu-besar': return 'Lebih dari 10 MB setelah dikompres. Pendekkan atau rekam ulang.';
    case 'selesai': return 'Terunggah';
  }
}
