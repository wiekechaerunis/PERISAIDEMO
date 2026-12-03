// Asisten PERISAI di Lapor cepat (FR-INS-184..186, 195): mock deterministik tanpa API. Membaca teks saja; tidak membaca isi
// gambar. Cerita pertama diurai dengan kata kunci, lalu isian Tabel Q-1 yang belum terisi ditanyakan satu per giliran.
import type { Axis, ReportDraft } from '@/features/insiden/logic/draft';
import { KNOWN_SITES, locate } from '@/features/insiden/logic/geo';
import type { CasualtyKind } from '@/lib/severity';
import { LC_CONFIG, type LcConfig } from './config';
import type { LatLng } from './cekFoto';

export type QKey = 'kind' | 'time' | 'loc' | 'axes' | 'ops' | 'casualty';

export interface ParsedStory {
  category: string;
  kind: 'insiden' | 'kerawanan';
  title: string;
  securityImpact: string;
  axes: Axis[];
  /** "jam 1 malam" → "01:00" */
  timeHint: string | null;
}

const KW: [RegExp, string, string][] = [
  // ADJ2-01: sasaran orang → Perampokan; aset hilang → Pencurian; rusak tanpa yang hilang → Perusakan Material
  [/\b(rampok|dirampok|ditodong|menodong|dirampas)/i, 'Perampokan', 'Perampokan'],
  [/\b(solar|minyak|bbm|kondensat)\b/i, 'Pencurian Minyak', 'Pencurian'],
  [/\b(curi|dicuri|mencuri|pencurian|hilang|maling|dibawa kabur)/i, 'Pencurian', 'Pencurian'],
  [/\b(rusak|dirusak|merusak|perusakan|pagar|bakar|dibakar|terbakar)/i, 'Perusakan Material', 'Perusakan'],
  [/\b(hadang|dihadang|blokade|menutup akses|portal)/i, 'Blokade', 'Penghadangan di'],
  [/\b(demo|unjuk rasa|massa|warga berkumpul)/i, 'Unjuk Rasa', 'Unjuk rasa di'],
  [/\b(ancam|diancam|mengancam|ancaman|intimidasi)/i, 'Lainnya', 'Ancaman terhadap'],
];
/** kata yang membuat saran jenis laporan = Insiden (kerugian, korban, operasi berhenti) */
const INSIDEN_KW = /\b(kerugian|rugi|hilang|dicuri|dipotong|korban|luka|meninggal|tewas|mati|berhenti|terhenti|padam|rusak)/i;
const OPS_KW = /\b(pompa mati|mati|berhenti|terhenti|padam|operasi)/i;
const MAN_KW = /\b(korban|luka|meninggal|tewas|cedera)/i;
const OBJ = /\b(kabel|pipa|pagar|pompa|panel|baterai|besi|kendaraan|truk|gudang|cctv|kamera|gerbang|trafo|genset|material)\b[\w\s-]*?(?=\s(?:dipotong|dicuri|hilang|dibakar|terbakar|dirusak|rusak|diambil|di\s)|[,.]|$)/i;
const SITE = /\b[A-Z]{2,4}-\d{2}\b/;

const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

/** Urai cerita pertama. */
export function parseStory(text: string): ParsedStory {
  const hit = KW.find(([re]) => re.test(text));
  const category = hit ? hit[1] : 'Lainnya';
  const prefix = hit ? hit[2] : 'Kejadian';
  const kind = INSIDEN_KW.test(text) ? 'insiden' : 'kerawanan';
  let obj = (text.match(OBJ)?.[0] ?? '').trim().replace(/\s+/g, ' ');
  const site = text.match(SITE)?.[0];
  if (site && !obj.includes(site)) obj = `${obj} ${site}`.trim();
  const title = cap(obj ? `${prefix} ${obj}` : prefix).slice(0, 100);
  const first = text.split(/(?<=[.!?])\s+/)[0]?.trim() ?? text.trim();
  const axes: Axis[] = [];
  if (OPS_KW.test(text) || /\bhilang|dicuri|rusak/i.test(text)) axes.push('prop');
  if (MAN_KW.test(text)) axes.push('man');
  const m = text.match(/\bjam\s+(\d{1,2})(?:[.:](\d{2}))?\s*(pagi|siang|sore|malam)?/i);
  let timeHint: string | null = null;
  if (m) {
    let h = Number(m[1]);
    const part = (m[3] ?? '').toLowerCase();
    if ((part === 'sore' || (part === 'malam' && h >= 6 && h < 12)) && h < 12) h += 12;
    if (part === 'siang' && h < 11) h += 12;
    timeHint = `${String(h % 24).padStart(2, '0')}:${m[2] ?? '00'}`;
  }
  return { category, kind, title, securityImpact: cap(first).slice(0, 500), axes, timeHint };
}

/** Isian yang diisi Asisten dari cerita + saran foto; field AI dan field "Dari foto" dicatat untuk tag. */
export interface Fill {
  patch: Partial<ReportDraft>;
  ai: string[];
  fromPhoto: ('time' | 'loc')[];
}

export function fillFromStory(story: string, p: ParsedStory, photo: { takenAt: string | null; titik: LatLng | null }): Fill {
  const patch: Partial<ReportDraft> = {
    story, kind: p.kind, title: p.title, category: p.category, securityImpact: p.securityImpact,
    hasImpact: p.kind === 'insiden' ? 'ya' : 'tidak', infoSource: 'langsung',
  };
  const ai = ['kind', 'title', 'category', 'securityImpact'];
  const fromPhoto: ('time' | 'loc')[] = [];
  if (photo.takenAt) {
    patch.date = photo.takenAt.slice(0, 10);
    patch.time = photo.takenAt.slice(11, 16);
    ai.push('time');
    fromPhoto.push('time');
  }
  if (photo.titik) {
    Object.assign(patch, locPatch(photo.titik));
    ai.push('patokan');
    fromPhoto.push('loc');
  }
  return { patch, ai, fromPhoto };
}

/** Isian lokasi dari titik (nama titik dikenal terdekat + WK). */
export function locPatch(t: LatLng): Partial<ReportDraft> {
  const l = locate(t.lat, t.lng);
  return { lat: t.lat, lng: t.lng, locationName: l.name, wk: l.wk, patokan: l.name };
}

/** Isian Tabel Q-1 berikutnya yang belum terisi; null = selesai. `asked` = yang sudah ditanyakan (tidak diulang). */
export function nextQuestion(d: Pick<ReportDraft, 'kind' | 'date' | 'time' | 'locationName' | 'axes' | 'ops' | 'casualties'>, asked: QKey[], config: LcConfig = LC_CONFIG): QKey | null {
  if (asked.length >= config.maxQuestions) return null;
  const order: QKey[] = ['kind', 'time', 'loc', 'axes', 'ops', 'casualty'];
  for (const q of order) {
    if (asked.includes(q)) continue;
    if (q === 'kind') continue; // jenis laporan selalu disarankan dari cerita (bertanda AI); diubah lewat form
    if (q === 'time' && d.date && d.time) continue;
    if (q === 'loc' && d.locationName) continue;
    if (d.kind !== 'insiden' && (q === 'axes' || q === 'ops' || q === 'casualty')) continue;
    if (q === 'ops' && (!d.axes.includes('prop') || d.ops)) continue;
    if (q === 'casualty' && (!d.axes.includes('man') || Object.keys(d.casualties).length > 0)) continue;
    return q;
  }
  return null;
}

export const AXIS_CHIPS: [Axis, string][] = [
  ['prop', 'Properti atau operasi'],
  ['man', 'Manusia'],
  ['ling', 'Lingkungan pengamanan'],
  ['data', 'Data dan informasi'],
];
const OPS_CHIPS = ['Masih mati', 'Kurang dari 1 jam', '1–6 jam', 'Lebih dari 6 jam', 'Tidak terganggu'];
const CAS_CHIPS: [CasualtyKind | 'tidak', string][] = [
  ['tidak', 'Tidak ada korban'],
  ['p3k', 'Luka ringan (P3K)'],
  ['klinik', 'Dibawa ke klinik atau rumah sakit'],
  ['berat', 'Luka berat atau cacat'],
  ['meninggal', 'Meninggal dunia'],
  ['belum', 'Belum diketahui'],
];
export const LOKASI_SAYA = 'Lokasi saya sekarang';
export const SEKITAR_FOTO = 'Sekitar waktu foto';
/** [ASUMSI] titik contoh "Lokasi saya sekarang" (dekat Sumur ADR-07). */
export const TITIK_SAYA: LatLng = { lat: KNOWN_SITES[0].lat + 0.0011, lng: KNOWN_SITES[0].lng - 0.0003 };

export interface Question {
  key: QKey;
  text: string;
  chips: string[];
  /** pilih banyak (Apa saja yang terdampak) */
  multi?: boolean;
  /** chip yang disarankan Asisten */
  suggested?: string[];
}

export function questionOf(key: QKey, ctx: { photoTime: string | null; axes: Axis[]; objek?: string }): Question {
  switch (key) {
    case 'kind':
      return { key, text: 'Ini insiden atau kerawanan?', chips: ['Insiden', 'Kerawanan'] };
    case 'time':
      return { key, text: 'Kapan kejadiannya?', chips: [...(ctx.photoTime ? [SEKITAR_FOTO] : []), 'Baru saja', '1–3 jam lalu', 'Kemarin'] };
    case 'loc':
      return { key, text: 'Di mana tepatnya?', chips: [LOKASI_SAYA, ...KNOWN_SITES.slice(0, 3).map((s) => s.name)] };
    case 'axes':
      return { key, text: 'Apa saja yang terdampak?', chips: AXIS_CHIPS.map((a) => a[1]), multi: true, suggested: AXIS_CHIPS.filter((a) => ctx.axes.includes(a[0])).map((a) => a[1]) };
    case 'ops':
      return { key, text: `${ctx.objek ? cap(ctx.objek) : 'Operasi'} berhenti berapa lama, atau masih mati sekarang?`, chips: OPS_CHIPS };
    case 'casualty':
      return { key, text: 'Bagaimana kondisi korban?', chips: CAS_CHIPS.map((c) => c[1]) };
  }
}

const hoursBefore = (now: string, h: number) => {
  const d = new Date(new Date(now + 'Z').getTime() - h * 3_600_000).toISOString();
  return { date: d.slice(0, 10), time: d.slice(11, 16) };
};

/** Terapkan jawaban (label chip atau teks bebas) ke draf. Isian dampak selalu Perlu dicek (ditandai AI). */
export function applyAnswer(key: QKey, answer: string | string[], ctx: { now: string; photoTime: string | null }): { patch: Partial<ReportDraft>; ai: string[] } {
  const a = Array.isArray(answer) ? answer : [answer];
  const one = (a[0] ?? '').trim();
  switch (key) {
    case 'kind':
      return { patch: { kind: /kerawanan/i.test(one) ? 'kerawanan' : 'insiden', hasImpact: /kerawanan/i.test(one) ? 'tidak' : 'ya' }, ai: [] };
    case 'time': {
      if (one === SEKITAR_FOTO && ctx.photoTime) return { patch: { date: ctx.photoTime.slice(0, 10), time: ctx.photoTime.slice(11, 16) }, ai: ['time'] };
      if (/kemarin/i.test(one)) return { patch: hoursBefore(ctx.now, 24), ai: ['time'] };
      if (/1–3 jam/.test(one)) return { patch: hoursBefore(ctx.now, 2), ai: ['time'] };
      const m = one.match(/(\d{1,2})[.:](\d{2})/);
      if (m) return { patch: { date: ctx.now.slice(0, 10), time: `${m[1].padStart(2, '0')}:${m[2]}` }, ai: ['time'] };
      return { patch: hoursBefore(ctx.now, 0), ai: ['time'] };
    }
    case 'loc': {
      const site = KNOWN_SITES.find((s) => s.name.toLowerCase() === one.toLowerCase());
      if (site) return { patch: locPatch(site), ai: ['patokan'] };
      if (one === LOKASI_SAYA) return { patch: locPatch(TITIK_SAYA), ai: ['patokan'] };
      // nama tempat bebas: titik dipilih di peta di langkah 1
      return { patch: { locationName: one, patokan: one }, ai: ['patokan'] };
    }
    case 'axes': {
      const axes = AXIS_CHIPS.filter(([, l]) => a.includes(l)).map(([k]) => k);
      return { patch: { axes }, ai: ['axes'] };
    }
    case 'ops': {
      if (/tidak terganggu/i.test(one)) return { patch: { ops: 'tidak', opsHours: null, ongoing: false }, ai: ['ops'] };
      if (/masih/i.test(one)) return { patch: { ops: 'berhenti', opsHours: null, ongoing: true }, ai: ['ops'] };
      // [ASUMSI] rentang chip disimpan sebagai batas atasnya: < 1 jam = 1, 1–6 jam = 6, > 6 jam = 12
      const h = /kurang dari 1/i.test(one) ? 1 : /1–6/.test(one) ? 6 : /lebih dari 6/i.test(one) ? 12 : Number(one.match(/\d+/)?.[0] ?? 0) || null;
      return { patch: { ops: 'berhenti', opsHours: h, ongoing: false }, ai: ['ops'] };
    }
    case 'casualty': {
      const hit = CAS_CHIPS.find(([, l]) => l === one);
      if (!hit || hit[0] === 'tidak') return { patch: { casualties: {} }, ai: ['casualties'] };
      // [ASUMSI] jumlah orang diketik di form; dari chip dicatat 1 orang
      return { patch: { casualties: hit[0] === 'belum' ? { belum: 0 } : { [hit[0]]: 1 } }, ai: ['casualties'] };
    }
  }
}

/** Objek cerita untuk kalimat pertanyaan operasi ("Pompa berhenti berapa lama…"). */
export function objekOperasi(story: string): string | undefined {
  const m = story.match(/\b(pompa|kompresor|genset|sumur|flowline|stasiun)\b/i);
  return m?.[1].toLowerCase();
}

/** Ringkas teks "{n} isian perlu dicek": isian AI yang belum dibuka pelapor. */
export const PERLU_DICEK_FIELDS = ['time', 'patokan', 'category', 'securityImpact', 'axes', 'ops', 'casualties'];
