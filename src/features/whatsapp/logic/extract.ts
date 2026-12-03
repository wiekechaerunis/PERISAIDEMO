// Saran AI dari pesan WhatsApp (board I20, I21, I21b). Memakai `ai.extract` (mock) lalu menambah aturan khusus pesan sitrep:
// pengirim = sumber saran "Sudah menangani", tanggal = tanggal pesan, lokasi tidak ada di pesan (Pelapor memilih titik).
import { ai } from '@/services/ai';
import type { Extraction } from '@/services/ai/types';
import type { WaAiField, WaMessage } from '@/services/types';
import { emptyDraft, type Attachment, type ReportDraft } from '@/features/insiden/logic/draft';
import { SITES } from './sites';

export interface WaSuggestion {
  form: ReportDraft;
  ai: Record<string, WaAiField>;
  aiState: 'ok' | 'gagal';
}

const field = (src: string, confidence: 'hi' | 'md', needsCheck = confidence === 'md'): WaAiField => ({ src, confidence, needsCheck });
const cap1 = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

/** Teks lengkap pesan: bubble pertama dan semua bubble lanjutan (dibaca AI bersama-sama). */
export const fullText = (m: WaMessage): string => [m.text, ...(m.bubbles ?? []).map((b) => b.text)].join(' ');

/** Foto pesan ikut terlampir otomatis (id berawalan `wa:`, ditandai "Dari WhatsApp"; board I21b). */
export const WA_PREFIX = 'wa:';
export const photoAttachments = (m: WaMessage): Attachment[] => m.photos.map((p) => ({ id: WA_PREFIX + p.id, name: p.name, sizeKb: p.sizeKb, caption: '' }));

/** Sumber informasi draf WhatsApp [USULAN, keputusan PM belum final]: Laporan pihak lain, Dilaporkan oleh = pengirim. */
export const waReporter = (m: WaMessage) => `${m.sender} (${m.senderRole})`;

/** Obrolan tanpa informasi kejadian ("Waduw", "Dimana?", "Siap") tidak ikut dirangkum. */
const CHATTER = /^(wa+du+[hw]*|waduh|dimana|di mana|siap|ok(e|ey)?|noted|mantap|baik|copy|86|terima kasih|makasih)[\s!?.,]*$/i;

/**
 * ADJ2-10 (DL-275): ringkasan kronologi dari pesan dan balasannya, bukan salinan chat. Tanpa jam per baris dan nama pengirim;
 * obrolan kosong dibuang; sapaan dan permintaan petunjuk dihapus. Maks. 1.000 karakter.
 * PRODUKSI: dirangkum model AI dari utas pesan.
 */
export function waChronology(m: WaMessage): { text: string; used: string[] } {
  const all = [m.text, ...(m.bubbles ?? []).map((b) => b.text)];
  const used = all.filter((t) => t.trim().length > 0 && !CHATTER.test(t.trim()));
  const clean = used.map((t) => t
    .replace(/^(lapor|izin|ijin|selamat (pagi|siang|sore|malam))\s*(ndan|komandan|pak|bu)?[,.!]?\s*/i, '')
    .replace(/\s*mohon (petunjuk|arahan)[^.]*\.?/gi, '')
    .replace(/\s*foto[^.]*terlampir\.?/gi, '')
    .replace(/,?\s*\bndan\b\.?/gi, '')
    .replace(/\bjam (\d{1,2}[.:]\d{2}) tadi\b/gi, 'sekitar pukul $1')
    .replace(/\bjam (\d{1,2}[.:]\d{2})\b/gi, 'pukul $1')
    .replace(/\bsdh\b/gi, 'sudah').replace(/\byg\b/gi, 'yang').replace(/\borg\b/gi, 'orang').replace(/\bdg\b/gi, 'dengan')
    .replace(/\bsudah kami lapor(kan)? ke\b/gi, 'sudah dilaporkan ke')
    .trim())
    .filter(Boolean)
    .map((t) => t.charAt(0).toUpperCase() + t.slice(1))
    .map((t) => (/[.!?]$/.test(t) ? t : t + '.'));
  return { text: clean.join(' ').slice(0, 1000), used };
}

/** Draf kosong bila saran AI tidak tersedia: isian otomatis (waktu pesan) tetap terisi; "Apa yang terjadi?" berisi teks asli. */
export function manualSuggestion(m: WaMessage): WaSuggestion {
  const form: ReportDraft = {
    ...emptyDraft(), hasImpact: 'ya', kind: 'insiden', date: m.at.slice(0, 10), time: m.at.slice(11, 16), attachments: photoAttachments(m),
    story: fullText(m).slice(0, 1000), infoSource: 'pihak-lain', reportedBy: waReporter(m),
  };
  return { form, ai: {}, aiState: 'gagal' };
}

/** Nama lokasi yang disebut pesan, mis. "ADR-07"; null bila tidak ada. */
export const locationHint = (text: string): string | null => text.match(/\bADR-\d+\b/i)?.[0].toUpperCase() ?? null;
/** Lokasi contoh yang cocok dengan sebutan di pesan (dipakai membuka peta di area itu). */
export const siteForHint = (hint: string | null) => (hint ? SITES.find((s) => s.name.toUpperCase().includes(hint)) : undefined);

/** Bentuk saran dari hasil ekstraksi (murni, tanpa jaringan). */
export function buildSuggestion(m: WaMessage, ex: Extraction): WaSuggestion {
  const text = fullText(m);
  const aiMap: Record<string, WaAiField> = {};
  const form: ReportDraft = { ...emptyDraft(), hasImpact: 'ya', kind: 'insiden', date: m.at.slice(0, 10), time: m.at.slice(11, 16), attachments: photoAttachments(m) };

  // Jenis laporan: pesan sitrep selalu disarankan Insiden; keyakinan sedang bila dasarnya hanya kata dampak.
  const impactWord = text.match(/pompa mati|berhenti|hilang|dicuri|luka|korban|kerugian/i)?.[0];
  const cut = text.match(/kabel[^.]*?(dipotong|dicuri|hilang)/i)?.[0];
  aiMap.kind = field([cut ? cut.replace(/\s+listrik.*?(?=dipotong)/i, ' … ').replace(/\s+/g, ' ') : null, impactWord ? cap1(impactWord) : null].filter(Boolean).join(' … ') || 'isi pesan', 'md');

  // Waktu kejadian
  if (ex.time) {
    form.time = ex.time.value.time;
    aiMap.time = field(ex.time.src, 'hi');
  } else {
    aiMap.time = field('waktu pesan masuk', 'md');
  }

  // Judul dan patokan lokasi
  const hint = locationHint(text);
  const pompa = hint ? text.match(new RegExp(`pompa ${hint}`, 'i'))?.[0] : null;
  if (cut && hint) {
    const body = cut.replace(/\s+listrik/i, '');
    form.title = cap1(body.replace(/^kabel\s+/i, 'Kabel ')).slice(0, 120);
    aiMap.title = field(cut, 'hi');
    form.securityImpact = `${cap1(cut)}${/hilang/i.test(cut) ? '' : ' dan hilang'}.`;
    aiMap.securityImpact = field(cut, 'hi', true);
  } else if (ex.title) {
    form.title = ex.title.value;
    aiMap.title = field(ex.title.src, ex.title.confidence);
    if (ex.securityImpact) {
      form.securityImpact = ex.securityImpact.value;
      aiMap.securityImpact = field(ex.securityImpact.src, ex.securityImpact.confidence, true);
    }
  }
  if (pompa) {
    form.patokan = `Pompa sumur ${hint}`;
    aiMap.patokan = field(pompa, 'hi');
  } else if (ex.patokan) {
    form.patokan = ex.patokan.value;
    aiMap.patokan = field(ex.patokan.src, ex.patokan.confidence);
  }

  // Kategori
  if (ex.category) {
    form.category = ex.category.value;
    aiMap.category = field(cut ?? ex.category.src, 'md');
  }

  // Yang terdampak dan kondisi operasi
  const ops = ex.ops;
  if (ops || /pompa|kabel/i.test(text)) {
    form.axes = ['prop'];
    aiMap.axes = field(ops?.src ?? 'pompa', 'hi', false);
    if (ops) {
      form.ops = ops.value.state;
      form.opsHours = ops.value.hours;
    }
  }

  // Kerugian, korban, dan kronologi dari bubble lanjutan (isian ini tidak perlu dicek ulang)
  if (ex.lossIdr) {
    form.lossIdr = ex.lossIdr.value;
    aiMap.lossIdr = field(ex.lossIdr.src, 'hi', false);
  }
  if (ex.casualty && ex.casualty.value.kind !== 'none') {
    form.casualties = { [ex.casualty.value.kind]: ex.casualty.value.count };
    if (!form.axes.includes('man')) form.axes = [...form.axes, 'man'];
    aiMap.casualties = field(ex.casualty.src, 'hi', false);
  }
  // ADJ2-10: "Apa yang terjadi?" = ringkasan kronologi AI dari pesan + balasan (bukan salinan chat)
  const kr = waChronology(m);
  if (kr.text) {
    form.story = kr.text;
    aiMap.story = field(`Ringkasan kronologi oleh AI dari ${kr.used.length} pesan · obrolan tanpa informasi kejadian tidak dipakai`, 'hi', false);
    // bagian pesan yang dipakai AI, untuk sorotan di Bandingkan dengan pesan asli
    kr.used.forEach((t, i) => { aiMap[`story:${i}`] = field(t, 'hi', false); });
  }
  form.infoSource = 'pihak-lain';
  form.reportedBy = waReporter(m);

  // Sudah menangani: dari peran pengirim, selalu "Perlu dicek" ("Sdh lapor polsek" belum tentu Polri ikut menangani)
  const role = m.senderRole.toLowerCase();
  if (role.includes('bujp')) {
    form.handledBy = ['bujp'];
    aiMap.handledBy = field(`pengirim pesan ${m.senderRole}`, 'md', true);
  } else if (role.includes('security')) {
    form.handledBy = ['int'];
    aiMap.handledBy = field(`pengirim pesan ${m.senderRole}`, 'md', true);
  } else if (ex.handledBy) {
    form.handledBy = [ex.handledBy.value];
    aiMap.handledBy = field(ex.handledBy.src, 'md', true);
  }

  form.aiFilled = Object.keys(aiMap).filter((k) => !k.startsWith('story:'));
  return { form, ai: aiMap, aiState: 'ok' };
}

/** Baca pesan lewat ai.extract. `fail` memaksa gagal (demo MS04, ?state=ai-gagal). */
export async function suggestFromMessage(m: WaMessage, opts: { fail?: boolean } = {}): Promise<WaSuggestion> {
  if (opts.fail) return manualSuggestion(m);
  try {
    return buildSuggestion(m, await ai.extract(fullText(m)));
  } catch {
    return manualSuggestion(m);
  }
}
