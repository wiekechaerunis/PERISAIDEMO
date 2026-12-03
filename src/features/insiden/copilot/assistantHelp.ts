// Asisten: pertanyaan pelapor dijawab sebagai bantuan pengisian, bukan dibaca sebagai tambahan cerita (prompt 3 Des 2026 §4).
// Mock deterministik per kata kunci (dampak, keparahan/level, kerugian, lokasi). Asisten tidak pernah memilih keparahan.
import type { Extraction } from '@/services/ai/types';
import type { Suggestion } from './suggestions';

const ASK_WORD = /^(apa|apakah|bagaimana|gimana|berapa|kenapa|mengapa|mana|di ?mana|siapa)\b/i;

/** Diakhiri "?" atau diawali kata tanya. */
export const isQuestion = (msg: string) => {
  const t = msg.trim();
  return t.endsWith('?') || ASK_WORD.test(t);
};

export type HelpTopic = 'dampak' | 'keparahan' | 'kerugian' | 'lokasi' | 'umum';

export function helpTopic(msg: string): HelpTopic {
  const t = msg.toLowerCase();
  // keparahan dicek dulu: "seberapa parah dampaknya?" adalah soal level
  if (/parah|level|tingkat/.test(t)) return 'keparahan';
  if (/dampak|akibat|terdampak/.test(t)) return 'dampak';
  if (/rugi|kerugian|biaya|nilai/.test(t)) return 'kerugian';
  if (/lokasi|titik|patokan|tempat|peta/.test(t)) return 'lokasi';
  return 'umum';
}

export const SEVERITY_HELP =
  "Level disarankan sistem dari dampak yang Anda isi. Anda bisa memilih level lain lewat 'Pilih level lain' dengan alasan.";

export interface HelpReply {
  text: string;
  /** saran isian dengan tombol Pakai; `ex` dipakai applySuggestion */
  card?: { s: Suggestion; ex: Extraction };
}

const KABEL_POMPA = 'Kabel pompa dipotong sehingga operasi sumur berhenti';

/** Dampak dari cerita: contoh demo (kabel pompa) atau hasil pembacaan cerita. */
function impactFromStory(story: string, ex: Extraction | null): { gist: string; value: string } | null {
  const s = story.toLowerCase();
  if (/kabel/.test(s) && /pompa/.test(s)) {
    return { gist: /berhenti|mati/.test(s) ? 'kabel pompa dipotong dan operasi berhenti' : 'kabel pompa dipotong', value: KABEL_POMPA };
  }
  const v = ex?.securityImpact?.value;
  return v ? { gist: v.charAt(0).toLowerCase() + v.slice(1).replace(/\.$/, ''), value: v.replace(/\.$/, '') } : null;
}

/** `impactFilled`: Dampak keamanan sudah terisi di form (tanpa kartu Pakai). */
export function helpAnswer(msg: string, story: string, ex: Extraction | null, impactFilled = false): HelpReply {
  const topic = helpTopic(msg);
  if (topic === 'keparahan') return { text: SEVERITY_HELP };
  if (topic === 'dampak') {
    const base =
      'Dampak keamanan adalah akibat kejadian ini terhadap pengamanan, mis. akses tidak sah, aset dicuri atau rusak, operasi terhenti.';
    const f = impactFromStory(story, ex);
    if (impactFilled) return { text: `${base} Isian Dampak keamanan sudah terisi; ubah langsung di form bila perlu.` };
    if (!f || !ex) return { text: `${base} Ceritakan apa yang rusak, hilang, atau terhenti, nanti saya bantu merumuskannya.` };
    return {
      text: `${base} Dari cerita Anda: ${f.gist}. Mau saya isikan '${f.value}'?`,
      card: {
        s: { key: 'dmp', label: 'DAMPAK KEAMANAN', value: f.value, src: 'Dirumuskan Asisten dari cerita Anda', confidence: 'md' },
        ex: { ...ex, securityImpact: { value: f.value, src: 'Dirumuskan Asisten dari cerita Anda', confidence: 'md' } },
      },
    };
  }
  if (topic === 'kerugian') {
    return {
      text: "Perkiraan kerugian adalah nilai aset yang hilang atau rusak dan biaya akibat operasi terhenti, dalam Rupiah. Perkiraan kasar boleh; bila belum ada angka, pilih 'Belum diketahui' dan perbarui saat penanganan.",
    };
  }
  if (topic === 'lokasi') {
    return {
      text: 'Lokasi diisi dengan memilih titik di peta; wilayah kerja terisi otomatis dari titik itu. Tambahkan patokan yang mudah dikenali, mis. nama sumur atau gerbang.',
    };
  }
  return {
    text: 'Saya bisa menjelaskan isian form, mis. dampak keamanan, keparahan, perkiraan kerugian, atau lokasi. Tanyakan isian yang ingin Anda pahami.',
  };
}
