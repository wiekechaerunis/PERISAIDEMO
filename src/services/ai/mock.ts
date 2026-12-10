import type { AiService } from './types';
import { extractStory } from '@/services/mock/ceritaParser';


// Pengurai cerita dipindah ke modul bersama (form web + Lapor cepat): services/mock/ceritaParser.ts
export { extractStory };

const OOS = /(minggu lalu|kemarin|bulan lalu).*(kejadian|insiden|laporan)|pelakunya siapa|siapa pelaku|buka laporan|laporan (lain|orang)/i;

export const mockAi: AiService = {
  async extract(story, opts) {
    await new Promise((r) => setTimeout(r, 1400));
    return extractStory(story, opts?.now);
  },
  isOutOfScope: (m) => OOS.test(m),
};
