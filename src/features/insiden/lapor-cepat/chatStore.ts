// Percakapan Cerita (LC2) di memori, sama seperti media: tetap ada selama halaman terbuka, hilang saat dimuat ulang.
import { create } from 'zustand';
import type { QKey, Question } from './logic/assistant';

export type Msg =
  | { from: 'me'; text: string }
  | { from: 'ai'; kind: 'text'; text: string }
  | { from: 'ai'; kind: 'summary'; title: string; jenis: string | null; kat?: string | null; lines?: string[]; photo: { k: string; field: 'time' | 'loc'; v: string; src: string }[] }
  | { from: 'ai'; kind: 'q'; q: Question }
  | { from: 'ai'; kind: 'caption'; ids: string[] }
  | { from: 'ai'; kind: 'down' };

export interface Chat {
  msgs: Msg[];
  asked: QKey[];
  /** pertanyaan yang menunggu jawaban */
  pending: Question | null;
  /** cerita pertama sudah diurai */
  started: boolean;
  down: boolean;
  set: (p: Partial<Chat>) => void;
  push: (...m: Msg[]) => void;
  reset: () => void;
}
const INTRO: Msg = { from: 'ai', kind: 'text', text: 'Ceritakan apa yang terjadi: apa, kapan, di mana, dan dampaknya.' };
/** Percakapan di memori (sama seperti media): tetap ada selama halaman terbuka, hilang saat dimuat ulang. */
export const useChat = create<Chat>()((set) => ({
  msgs: [INTRO], asked: [], pending: null, started: false, down: false,
  set: (p) => set(p),
  push: (...m) => set((s) => ({ msgs: [...s.msgs, ...m] })),
  reset: () => set({ msgs: [INTRO], asked: [], pending: null, started: false, down: false }),
}));

