// Alat demo (3 Des 2026): insiden acuan penanda "Berikutnya" di menu peran = insiden yang sedang dibuka,
// atau yang terakhir dibuka/diubah. Disimpan di localStorage supaya bertahan saat muat ulang.
import { create } from 'zustand';
import { useDemoStore } from '@/services/mock/store';

const KEY = 'perisai-insiden-demo/turn/v1';
const read = () => { try { return localStorage.getItem(KEY); } catch { return null; } };

interface TurnFocus {
  no: string | null;
  set: (no: string | null) => void;
}

export const useTurnFocus = create<TurnFocus>((set) => ({
  no: read(),
  set: (no) => {
    try { if (no) localStorage.setItem(KEY, no); else localStorage.removeItem(KEY); } catch { /* abaikan */ }
    set({ no });
  },
}));

/** Nomor insiden dari URL (/insiden/:no…, /tindak-lanjut/:no lewat store). */
export function incidentNoFromPath(path: string): string | null {
  const m = path.match(/^\/insiden\/(?:wa\/)?((?:INS|KRW)-[A-Z]+-\d{4}-\d{4})/);
  if (m) return m[1];
  const t = path.match(/^\/tindak-lanjut\/(TL-[A-Z]+-\d{4}-\d{4})/);
  if (t) return useDemoStore.getState().followUps?.find((f) => f.no === t[1])?.incidentNo ?? null;
  return null;
}

// Insiden yang berubah di store (Ajukan, Setujui, Ajukan penutupan, …) menjadi acuan. Reset data/ganti mode diabaikan.
useDemoStore.subscribe((s, prev) => {
  if (s.incidents === prev.incidents) return;
  const old = new Map(prev.incidents.map((i) => [i.no, i]));
  const changed = s.incidents.filter((i) => old.get(i.no) !== i);
  if (changed.length === 0 || changed.length > 2) {
    if (changed.length > 2) useTurnFocus.getState().set(null);
    return;
  }
  const last = changed.reduce((a, b) => ((a.timeline?.at(-1)?.at ?? '') >= (b.timeline?.at(-1)?.at ?? '') ? a : b));
  useTurnFocus.getState().set(last.no);
});
