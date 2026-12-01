// Kamera sungguhan untuk Lapor cepat (FR-INS-181): pratinjau getUserMedia, potret frame ke JPEG, rekam video MediaRecorder,
// ganti kamera depan/belakang, dan flash (torch) bila perangkat mendukung. Izin ditolak → 'denied' (layar LC1b);
// tanpa kamera / browser tidak mendukung → 'none' (prototype kembali ke foto contoh).
import { useCallback, useEffect, useRef, useState } from 'react';

export type CamState = 'starting' | 'live' | 'denied' | 'none';

/** Kandidat format rekaman, urut: MP4 (Safari iOS), lalu WebM (Chrome Android); '' = bawaan browser. */
const mimeCandidates = (): string[] => {
  if (typeof MediaRecorder === 'undefined') return [];
  const list = ['video/mp4', 'video/webm;codecs=vp9', 'video/webm;codecs=vp8', 'video/webm'].filter((t) => MediaRecorder.isTypeSupported?.(t));
  return [...list, ''];
};

export function useLiveCamera(front: boolean, enabled: boolean) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const recRef = useRef<{ r: MediaRecorder; chunks: Blob[]; mime: string } | null>(null);
  const [state, setState] = useState<CamState>('starting');

  useEffect(() => {
    if (!enabled) return;
    let stopped = false;
    const md = typeof navigator !== 'undefined' ? navigator.mediaDevices : undefined;
    if (!md?.getUserMedia) {
      setState('none');
      return;
    }
    setState('starting');
    // [ASUMSI] rekaman tanpa suara: meminta mikrofon menambah satu izin lagi dan tidak diminta PRD
    md.getUserMedia({ video: { facingMode: front ? 'user' : 'environment', width: { ideal: 1920 }, height: { ideal: 1080 } }, audio: false })
      .then((s) => {
        if (stopped) {
          s.getTracks().forEach((t) => t.stop());
          return;
        }
        streamRef.current = s;
        if (videoRef.current) {
          videoRef.current.srcObject = s;
          void videoRef.current.play().catch(() => undefined);
        }
        setState('live');
      })
      .catch((e: DOMException) => setState(e?.name === 'NotAllowedError' || e?.name === 'SecurityError' ? 'denied' : 'none'));
    return () => {
      stopped = true;
      streamRef.current?.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
    };
  }, [front, enabled]);

  /** Potret frame pratinjau ke JPEG (kualitas ±80%). */
  const capture = useCallback(async (): Promise<Blob | null> => {
    const v = videoRef.current;
    if (!v || !v.videoWidth) return null;
    const c = document.createElement('canvas');
    c.width = v.videoWidth;
    c.height = v.videoHeight;
    const ctx = c.getContext('2d');
    if (!ctx) return null;
    if (front) {
      ctx.translate(c.width, 0);
      ctx.scale(-1, 1);
    }
    ctx.drawImage(v, 0, 0);
    return new Promise((res) => c.toBlob((b) => res(b), 'image/jpeg', 0.8));
  }, [front]);

  /** Mulai merekam; false bila MediaRecorder tidak tersedia. */
  const startRecording = useCallback((): boolean => {
    const s = streamRef.current;
    if (!s || typeof MediaRecorder === 'undefined') return false;
    // beberapa browser melaporkan format didukung tetapi gagal saat start: coba kandidat berikutnya
    for (const mime of mimeCandidates()) {
      try {
        // bitrate rendah supaya rekaman kamera kecil (FR-INS-170/171)
        const r = new MediaRecorder(s, { ...(mime ? { mimeType: mime } : {}), videoBitsPerSecond: 600_000 });
        const chunks: Blob[] = [];
        r.ondataavailable = (e) => e.data.size && chunks.push(e.data);
        r.start(250);
        recRef.current = { r, chunks, mime: r.mimeType || mime || 'video/webm' };
        return true;
      } catch {
        /* coba format berikutnya */
      }
    }
    return false;
  }, []);

  const stopRecording = useCallback(
    (): Promise<{ blob: Blob; mime: string } | null> =>
      new Promise((res) => {
        const cur = recRef.current;
        recRef.current = null;
        if (!cur) return res(null);
        cur.r.onstop = () => res({ blob: new Blob(cur.chunks, { type: cur.mime }), mime: cur.mime });
        cur.r.stop();
      }),
    [],
  );

  /** Flash = torch (Chrome Android); diam-diam diabaikan bila tidak didukung. */
  const setTorch = useCallback((on: boolean) => {
    const t = streamRef.current?.getVideoTracks()[0];
    const caps = (t?.getCapabilities?.() ?? {}) as { torch?: boolean };
    if (t && caps.torch) void t.applyConstraints({ advanced: [{ torch: on } as MediaTrackConstraintSet] }).catch(() => undefined);
  }, []);

  return { videoRef, state, capture, startRecording, stopRecording, setTorch };
}
