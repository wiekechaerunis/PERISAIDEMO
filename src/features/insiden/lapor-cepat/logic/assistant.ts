// Asisten PERISAI di Lapor cepat (FR-INS-184..186, 195): mock deterministik tanpa API. Membaca teks saja; tidak membaca isi
// gambar. Cerita pertama diurai dengan pengurai bersama form web (services/mock/ceritaParser), lalu isian Tabel Q-1 yang masih kosong
// ditanyakan satu per giliran (prompt 3 Des Lapor cepat R1–R5).
import type { Axis, ReportDraft } from '@/features/insiden/logic/draft';
import type { Extraction } from '@/services/ai/types';
import { demoNow } from '@/services/mock/clock';
import { extractStory, handledLine, parseStoryTime } from '@/services/mock/ceritaParser';
import { KNOWN_SITES, locate } from '@/features/insiden/logic/geo';
import type { CasualtyKind } from '@/lib/severity';
import { LC_CONFIG, type LcConfig } from './config';
import type { LatLng } from './cekFoto';

export type QKey = 'kind' | 'time' | 'loc' | 'category' | 'axes' | 'ops' | 'casualty';

export interface ParsedStory {
  /** null = tidak ada kata kategori yang cocok (ditanyakan, R2) */
  category: string | null;
  kind: 'insiden' | 'kerawanan' | null;
  title: string;
  securityImpact: string;
  axes: Axis[];
  /** "jam 1 malam" → "01:00" */
  timeHint: string | null;
  /** hasil pengurai bersama (sama dengan form web) */
  ex: Extraction;
}

const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

/** Urai cerita pertama memakai pengurai bersama form web (prompt 3 Des Lapor cepat R1). */
export function parseStory(text: string, now: string = demoNow()): ParsedStory {
  const ex = extractStory(text, now);
  const first = text.split(/(?<=[.!?])\s+/)[0]?.trim() ?? text.trim();
  // judul tanpa kata "Kejadian": dari pengurai; bila tidak ada kategori, potongan pertama cerita
  const title = (ex.title?.value ? cap(ex.title.value) : cap(first.replace(/[.!?]$/, '')).slice(0, 80)).slice(0, 100);
  return {
    category: ex.category?.value ?? null,
    kind: ex.kind?.value ?? null,
    title,
    securityImpact: cap(ex.securityImpact?.value ?? first).slice(0, 500),
    axes: (ex.axes?.value ?? []) as Axis[],
    timeHint: ex.time?.value.time ?? null,
    ex,
  };
}

/** Isian yang diisi Asisten dari cerita + saran foto; field AI, "Dari foto", dan "Dari cerita" dicatat untuk tag. */
export interface Fill {
  patch: Partial<ReportDraft>;
  ai: string[];
  fromPhoto: ('time' | 'loc')[];
  fromStory: 'time'[];
  /** baris ringkasan "Saya isi:" (R5); baris yang tidak terbaca tidak ada */
  lines: string[];
}

const hourDiff = (a: string, b: string) => Math.abs(new Date(a + 'Z').getTime() - new Date(b + 'Z').getTime()) / 3_600_000;
const jt = (n: number) => `Rp${String(Math.round(n / 100_000) / 10).replace('.', ',')} jt`;
const MON = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];
const wib = (date: string, time: string) => `${Number(date.slice(8, 10))} ${MON[Number(date.slice(5, 7)) - 1]} ${date.slice(0, 4)}, ${time} WIB`;

export function fillFromStory(story: string, p: ParsedStory, photo: { takenAt: string | null; titik: LatLng | null }, now: string = demoNow()): Fill {
  const ex = p.ex;
  const patch: Partial<ReportDraft> = { story, title: p.title, securityImpact: p.securityImpact };
  const ai = ['title', 'securityImpact'];
  const lines: string[] = [];
  if (p.kind) { patch.kind = p.kind; patch.hasImpact = p.kind === 'insiden' ? 'ya' : 'tidak'; ai.push('kind'); }
  if (p.category) { patch.category = p.category; ai.push('category'); }
  if (ex.reportedBy) { patch.infoSource = 'pihak-lain'; patch.reportedBy = ex.reportedBy.value; } else patch.infoSource = 'langsung';
  const fromPhoto: ('time' | 'loc')[] = [];
  const fromStory: 'time'[] = [];
  // waktu: dari cerita dipakai (bertanda "Dari cerita · Perlu dicek"); foto hanya bila cerita tidak menyebut waktu (R3)
  if (ex.time) {
    patch.date = ex.time.value.date;
    patch.time = ex.time.value.time;
    fromStory.push('time');
    ai.push('time');
    if (photo.takenAt && hourDiff(`${ex.time.value.date}T${ex.time.value.time}:00`, photo.takenAt) > 2) patch.photoTakenAt = photo.takenAt.slice(0, 16);
    lines.push(`Waktu: ${wib(ex.time.value.date, ex.time.value.time)} · dari cerita, perlu dicek`);
  } else if (photo.takenAt) {
    patch.date = photo.takenAt.slice(0, 10);
    patch.time = photo.takenAt.slice(11, 16);
    ai.push('time');
    fromPhoto.push('time');
  }
  // patokan dari nama tempat di cerita; titik tetap ditanyakan supaya WK tepat (R4)
  if (ex.patokan) { patch.patokan = ex.patokan.value; patch.locationName = ex.locationName ?? ex.patokan.value; ai.push('patokan'); }
  if (photo.titik) {
    Object.assign(patch, locPatch(photo.titik), ex.patokan ? { patokan: ex.patokan.value } : {});
    if (!ai.includes('patokan')) ai.push('patokan');
    fromPhoto.push('loc');
  }
  if (p.kind === 'insiden') {
    patch.axes = p.axes;
    if (p.axes.length) ai.push('axes');
    if (ex.ops) {
      patch.ops = ex.ops.value.state;
      patch.opsHours = ex.ops.value.hours;
      patch.ongoing = !!ex.ops.value.ongoing;
      ai.push('ops');
      lines.push(ex.ops.value.ongoing ? 'Operasi: berhenti, masih berlangsung saat melapor' : ex.ops.value.state === 'berhenti' ? `Operasi: berhenti${ex.ops.value.hours ? ` sekitar ${ex.ops.value.hours} jam` : ''}` : ex.ops.value.state === 'sebagian' ? `Operasi: terganggu sebagian${ex.ops.value.hours ? ` sekitar ${ex.ops.value.hours} jam` : ''}` : 'Operasi: tidak terganggu');
    }
    if (ex.lossIdr) { patch.lossIdr = ex.lossIdr.value; patch.lossUnknown = false; ai.push('lossIdr'); lines.push(`Kerugian: ${jt(ex.lossIdr.value)} (perkiraan)`); }
    else if (ex.lossUnknown) { patch.lossIdr = null; patch.lossUnknown = true; lines.push('Kerugian: belum diketahui, masih dihitung'); }
    if (ex.casualty && ex.casualty.value.kind !== 'none') { patch.casualties = { [ex.casualty.value.kind]: ex.casualty.value.count } as ReportDraft['casualties']; ai.push('casualties'); }
    if (ex.statusAwal) { patch.statusAwal = ex.statusAwal.value; ai.push('statusAwal'); }
  }
  if (ex.handledBy) { patch.handledBy = [ex.handledBy.value]; ai.push('handledBy'); }
  const hl = handledLine(story);
  if (hl) lines.push(`Sudah menangani: ${hl}`);
  if (patch.statusAwal) lines.push(`Status: ${patch.statusAwal === 'tertangani' ? 'sudah tertangani' : 'belum selesai'}`);
  void now;
  return { patch, ai, fromPhoto, fromStory, lines };
}

/** Isian lokasi dari titik (nama titik dikenal terdekat + WK). */
export function locPatch(t: LatLng): Partial<ReportDraft> {
  const l = locate(t.lat, t.lng);
  return { lat: t.lat, lng: t.lng, locationName: l.name, wk: l.wk, patokan: l.name };
}

/** Isian Tabel Q-1 berikutnya yang masih kosong (R4): Waktu → Lokasi titik → Jenis → Kategori → Dampak; maks. 5, satu per giliran. */
export function nextQuestion(d: Pick<ReportDraft, 'kind' | 'hasImpact' | 'category' | 'date' | 'time' | 'lat' | 'axes' | 'ops' | 'casualties'> & Partial<Pick<ReportDraft, 'opsHours' | 'ongoing'>>, asked: QKey[], config: LcConfig = LC_CONFIG): QKey | null {
  if (asked.length >= config.maxQuestions) return null;
  const order: QKey[] = ['time', 'loc', 'kind', 'category', 'axes', 'ops', 'casualty'];
  for (const q of order) {
    if (asked.includes(q)) continue;
    if (q === 'time' && d.date && d.time) continue;
    if (q === 'loc' && d.lat !== null) continue;
    if (q === 'kind' && d.hasImpact !== null) continue;
    if (q === 'category' && d.category) continue;
    if (d.kind !== 'insiden' && (q === 'axes' || q === 'ops' || q === 'casualty')) continue;
    if (q === 'axes' && d.axes.length) continue;
    // operasi: ditanya bila kosong, atau berhenti/terganggu tanpa durasi dan tidak sedang berlangsung
    if (q === 'ops' && (!d.axes.includes('prop') || (d.ops && (d.ops === 'tidak' || d.opsHours != null || d.ongoing)))) continue;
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
export const PILIH_PETA = 'Pilih di peta';
export const PILIH_WAKTU = 'Pilih tanggal & jam';
const KAT_CHIPS = ['Pencurian', 'Perusakan Material', 'Blokade', 'Trespassing', 'Lainnya'];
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

export function questionOf(key: QKey, ctx: { photoTime: string | null; axes: Axis[]; objek?: string; patokan?: string }): Question {
  switch (key) {
    case 'kind':
      return { key, text: 'Ini insiden atau kerawanan?', chips: ['Insiden', 'Kerawanan'] };
    case 'time':
      return { key, text: 'Kapan kejadiannya?', chips: [...(ctx.photoTime ? [SEKITAR_FOTO] : []), 'Baru saja', 'Tadi malam', 'Tadi pagi', 'Kemarin', PILIH_WAKTU] };
    case 'loc':
      return ctx.patokan
        ? { key, text: `Cerita menyebut ${ctx.patokan}. Pilih titiknya di peta supaya wilayah kerjanya tepat.`, chips: [LOKASI_SAYA, PILIH_PETA] }
        : { key, text: 'Di mana tepatnya?', chips: [LOKASI_SAYA, PILIH_PETA, ...KNOWN_SITES.slice(0, 2).map((s) => s.name)] };
    case 'category':
      return { key, text: 'Kejadiannya termasuk apa?', chips: KAT_CHIPS };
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
export function applyAnswer(key: QKey, answer: string | string[], ctx: { now: string; photoTime: string | null; patokan?: string }): { patch: Partial<ReportDraft>; ai: string[]; ask?: string } {
  const a = Array.isArray(answer) ? answer : [answer];
  const one = (a[0] ?? '').trim();
  switch (key) {
    case 'kind':
      return { patch: { kind: /kerawanan/i.test(one) ? 'kerawanan' : 'insiden', hasImpact: /kerawanan/i.test(one) ? 'tidak' : 'ya' }, ai: [] };
    case 'time': {
      if (one === SEKITAR_FOTO && ctx.photoTime) return { patch: { date: ctx.photoTime.slice(0, 10), time: ctx.photoTime.slice(11, 16) }, ai: ['time'] };
      if (one === PILIH_WAKTU) return { patch: {}, ai: [], ask: 'Ketik tanggal dan jamnya, mis. "28 Okt jam 01.00" atau "tadi malam jam 10".' };
      // chip: Tadi malam = kemarin 22:00, Tadi pagi = hari ini 07:00 (Perlu dicek); jawaban bebas diurai dengan aturan R3
      const t = parseStoryTime(one === 'Tadi malam' ? 'tadi malam' : one === 'Tadi pagi' ? 'tadi pagi' : one === 'Baru saja' ? 'baru saja' : one, ctx.now);
      if (t) return { patch: { date: t.date, time: t.time }, ai: ['time'] };
      if (/kemarin/i.test(one)) return { patch: hoursBefore(ctx.now, 24), ai: ['time'] };
      const m = one.match(/(\d{1,2})[.:](\d{2})/);
      if (m) return { patch: { date: ctx.now.slice(0, 10), time: `${m[1].padStart(2, '0')}:${m[2]}` }, ai: ['time'] };
      return { patch: {}, ai: [], ask: 'Saya belum bisa membaca waktunya. Ketik tanggal dan jam, mis. "28 Okt jam 01.00".' };
    }
    case 'loc': {
      const site = KNOWN_SITES.find((s) => s.name.toLowerCase() === one.toLowerCase());
      if (site) return { patch: locPatch(site), ai: ['patokan'] };
      if (one === LOKASI_SAYA) return { patch: { ...locPatch(TITIK_SAYA), ...(ctx.patokan ? { patokan: ctx.patokan } : {}) }, ai: ['patokan'] };
      // [ASUMSI A169] "Pilih di peta" di prototype: titik tempat yang disebut cerita (bila dikenal), selain itu titik contoh
      if (one === PILIH_PETA) {
        const known = KNOWN_SITES.find((s) => ctx.patokan && ctx.patokan.toLowerCase().includes(s.name.toLowerCase()));
        return { patch: { ...locPatch(known ?? TITIK_SAYA), ...(ctx.patokan ? { patokan: ctx.patokan } : {}) }, ai: ['patokan'] };
      }
      // nama tempat bebas: titik dipilih di peta di langkah 1
      return { patch: { locationName: one, patokan: one }, ai: ['patokan'] };
    }
    case 'category':
      return { patch: { category: one }, ai: ['category'] };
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
