// Store Lapor cepat (INS-08). Media yang belum terunggah HANYA di memori (DL-250, FR-INS-183): store ini sengaja tidak
// di-persist; reload = media yang belum selesai hilang. Media yang selesai diunggah masuk ke draf (`draft.attachments`).
// Pengatur waktu unggah (simulasi) jalan selama ada media aktif; status mengikuti state machine logic/upload.ts.
import { create } from 'zustand';
import { useDraftStore, type Attachment } from '@/features/insiden/logic/draft';
import { LC_CONFIG } from './logic/config';
import type { MediaMeta } from './logic/cekFoto';
import { startUpload, stepUpload, type UpState } from './logic/upload';
import { MSG_VIDEO_BESAR } from './logic/limits';

export interface LcMedia extends MediaMeta {
  id: string;
  name: string;
  /** ukuran unggah setelah kompres (MB) */
  sizeMb: number;
  durationSec?: number;
  tone: 'a' | 'b' | 'c' | 'd';
  caption: string;
  /** objectURL untuk file sungguhan dari Galeri / Pilih file */
  url?: string;
  mime?: string;
  up: UpState;
  /** demo "unggahan gagal" sudah dipakai sekali untuk media ini */
  failedOnce?: boolean;
}

export interface LcToast {
  id: number;
  text: string;
  tone?: 'ok' | 'err';
}

/** Toggle panel Demo (prototype saja). */
export interface DemoFlags {
  offline: boolean;
  aiDown: boolean;
  submitFail: boolean;
  draftFail: boolean;
  uploadFail: boolean;
  /** kamera memakai foto/video contoh, bukan kamera sungguhan (demo metadata, laptop tanpa kamera); diingat di browser */
  sampleCam: boolean;
}

interface LcState {
  media: LcMedia[];
  toast: LcToast | null;
  flags: DemoFlags;
  /** media yang tidak perlu ditanyakan keterangan lagi (Lewati / sudah ditanyakan, FR-INS-195) */
  captionAsked: string[];
  add: (items: Omit<LcMedia, 'id' | 'up' | 'caption'>[]) => void;
  remove: (id: string) => void;
  retry: (id: string) => void;
  setCaption: (id: string, caption: string) => void;
  showToast: (text: string, tone?: 'ok' | 'err') => void;
  clearToast: () => void;
  setFlag: (k: keyof DemoFlags, v: boolean) => void;
  markCaptionAsked: (ids: string[]) => void;
  /** media yang sudah ada di draf (mis. dari draf tersimpan) dimuat sebagai Terunggah */
  hydrateFromDraft: () => void;
  reset: () => void;
}

const revoke = (u: string) => (typeof URL.revokeObjectURL === 'function' ? URL.revokeObjectURL(u) : undefined);
const SAMPLE_CAM_KEY = 'perisai-insiden-demo/lc-kamera-contoh';
function readSampleCam(): boolean {
  try {
    return localStorage.getItem(SAMPLE_CAM_KEY) === '1';
  } catch {
    return false;
  }
}
function writeSampleCam(v: boolean) {
  try {
    if (v) localStorage.setItem(SAMPLE_CAM_KEY, '1');
    else localStorage.removeItem(SAMPLE_CAM_KEY);
  } catch {
    /* abaikan */
  }
}
let seq = 0;
const newId = () => `lc-${Date.now().toString(36)}-${++seq}`;
let toastSeq = 0;

export const toAttachment = (m: LcMedia): Attachment => ({
  id: m.id, name: m.name, sizeKb: Math.max(1, Math.round(m.sizeMb * 1024)), caption: m.caption,
  kind: m.kind, takenAt: m.takenAt ?? null, lat: m.lat ?? null, lng: m.lng ?? null, durationSec: m.durationSec, tone: m.tone,
});

const draftAtt = () => useDraftStore.getState().draft.attachments;
const patchDraft = (attachments: Attachment[]) => useDraftStore.getState().patch({ attachments });

export const useLcStore = create<LcState>()((set, get) => ({
  media: [],
  toast: null,
  flags: { offline: false, aiDown: false, submitFail: false, draftFail: false, uploadFail: false, sampleCam: readSampleCam() },
  captionAsked: [],
  add: (items) => {
    const added = items.map((it) => ({ ...it, id: newId(), caption: '', up: startUpload(it.kind, it.sizeMb) }));
    set((s) => ({ media: [...s.media, ...added] }));
    ensureRunner();
  },
  remove: (id) => {
    const m = get().media.find((x) => x.id === id);
    if (m?.url) revoke(m.url);
    set((s) => ({ media: s.media.filter((x) => x.id !== id) }));
    patchDraft(draftAtt().filter((a) => a.id !== id));
  },
  retry: (id) => {
    set((s) => ({ media: s.media.map((m) => (m.id === id ? { ...m, up: stepUpload(m.up, { t: 'retry' }) } : m)) }));
    ensureRunner();
  },
  setCaption: (id, caption) => {
    const c = caption.slice(0, 200);
    set((s) => ({ media: s.media.map((m) => (m.id === id ? { ...m, caption: c } : m)) }));
    patchDraft(draftAtt().map((a) => (a.id === id ? { ...a, caption: c } : a)));
  },
  showToast: (text, tone) => set({ toast: { id: ++toastSeq, text, tone } }),
  clearToast: () => set({ toast: null }),
  setFlag: (k, v) => {
    set((s) => ({ flags: { ...s.flags, [k]: v } }));
    if (k === 'sampleCam') writeSampleCam(v);
    ensureRunner();
  },
  markCaptionAsked: (ids) => set((s) => ({ captionAsked: Array.from(new Set([...s.captionAsked, ...ids])) })),
  hydrateFromDraft: () => {
    const have = new Set(get().media.map((m) => m.id));
    const extra: LcMedia[] = draftAtt()
      .filter((a) => !have.has(a.id))
      .map((a) => ({
        id: a.id, name: a.name, sizeMb: a.sizeKb / 1024, kind: a.kind ?? (/\.pdf$/i.test(a.name) ? 'pdf' : /\.(mp4|mov|webm)$/i.test(a.name) ? 'video' : 'foto'),
        takenAt: a.takenAt ?? null, lat: a.lat ?? null, lng: a.lng ?? null, durationSec: a.durationSec, tone: a.tone ?? 'b', caption: a.caption,
        up: { status: 'selesai', progress: 100, finalMb: a.sizeKb / 1024 },
      }));
    if (extra.length) set((s) => ({ media: [...extra, ...s.media] }));
  },
  reset: () => {
    get().media.forEach((m) => m.url && revoke(m.url));
    set({ media: [], toast: null, captionAsked: [] });
  },
}));

/**
 * Ada sinyal: toggle demo Offline mati dan browser tidak sedang offline. [ASUMSI] status browser diambil dari event
 * `offline`/`online` selama sesi, bukan nilai awal `navigator.onLine` (beberapa webview/preview melaporkan false sejak awal
 * walau tersambung, sehingga demo tidak bisa mengunggah).
 */
let browserOffline = false;
export const isOnline = () => !browserOffline && !useLcStore.getState().flags.offline;

/** Media yang belum selesai dan masih menahan Ajukan, ditambah yang sudah selesai. */
export const pendingMedia = (media: LcMedia[]) => media.filter((m) => m.up.status !== 'selesai');

/* ------------------------------------------------------------------ runner (simulasi kompres + unggah) */

const TICK_MS = 200;
/** kecepatan simulasi per tick: foto cepat, video kompres ±2,5 detik, unggah sebanding ukuran */
const stepFor = (m: LcMedia) => (m.up.status === 'mengompres' ? 8 : Math.max(6, Math.round(60 / Math.max(1, m.up.finalMb))));

let timer: ReturnType<typeof setInterval> | null = null;
let wasOnline = true;

function tickAll() {
  const st = useLcStore.getState();
  const online = isOnline();
  if (wasOnline && !online && st.media.some((m) => m.up.status === 'mengunggah' || m.up.status === 'mengompres')) {
    st.showToast('Sinyal hilang. Unggahan lanjut otomatis.');
  }
  wasOnline = online;
  const done: LcMedia[] = [];
  let tooBig = false;
  let failed = false;
  const media = st.media.map((m) => {
    if (m.up.status === 'selesai' || m.up.status === 'terlalu-besar' || m.up.status === 'gagal') return m;
    const failNext = st.flags.uploadFail && !m.failedOnce && m.up.status === 'mengunggah' && m.up.progress >= 30;
    const up = stepUpload(m.up, { t: 'tick', step: stepFor(m), online, failNext }, LC_CONFIG);
    if (up.status === 'selesai') done.push({ ...m, up });
    if (up.status === 'terlalu-besar') tooBig = true;
    if (up.status === 'gagal') failed = true;
    return { ...m, up, failedOnce: m.failedOnce || failNext };
  });
  useLcStore.setState({ media });
  if (done.length) {
    const have = new Set(draftAtt().map((a) => a.id));
    patchDraft([...draftAtt(), ...done.filter((m) => !have.has(m.id)).map(toAttachment)]);
  }
  if (tooBig) st.showToast(MSG_VIDEO_BESAR, 'err');
  if (failed) {
    const n = media.filter((m) => m.up.status === 'gagal').length;
    const v = media.filter((m) => m.up.status === 'gagal' && m.kind === 'video').length;
    st.showToast(`${n} ${v === n ? 'video' : 'file'} gagal diunggah. Ketuk untuk coba lagi.`, 'err');
  }
  const active = media.some((m) => m.up.status === 'mengompres' || m.up.status === 'mengunggah' || m.up.status === 'menunggu-sinyal');
  if (!active && timer) {
    clearInterval(timer);
    timer = null;
  }
}

/** Jalankan pengatur waktu bila ada media aktif. */
export function ensureRunner() {
  if (timer) return;
  if (!useLcStore.getState().media.some((m) => m.up.status === 'mengompres' || m.up.status === 'mengunggah' || m.up.status === 'menunggu-sinyal')) return;
  timer = setInterval(tickAll, TICK_MS);
}

if (typeof window !== 'undefined') {
  window.addEventListener('online', () => {
    browserOffline = false;
    ensureRunner();
  });
  window.addEventListener('offline', () => {
    browserOffline = true;
    ensureRunner();
  });
}

/* ------------------------------------------------------------------ panduan (FR-INS-193) */

const GUIDE_KEY = 'perisai-insiden-demo/lc-panduan/v1';
/** Status "panduan sudah dilihat" per akun demo (localStorage boleh: ini bukan media). */
export function guideSeen(account: string): boolean {
  try {
    return (JSON.parse(localStorage.getItem(GUIDE_KEY) ?? '[]') as string[]).includes(account);
  } catch {
    return false;
  }
}
export function setGuideSeen(account: string, seen: boolean) {
  try {
    const cur = new Set(JSON.parse(localStorage.getItem(GUIDE_KEY) ?? '[]') as string[]);
    if (seen) cur.add(account);
    else cur.delete(account);
    localStorage.setItem(GUIDE_KEY, JSON.stringify([...cur]));
  } catch {
    /* penyimpanan diblokir: panduan tampil lagi */
  }
}
export function resetAllGuides() {
  try {
    localStorage.removeItem(GUIDE_KEY);
  } catch {
    /* abaikan */
  }
}
