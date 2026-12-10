// Data dan aturan murni langkah 2 "Kejadian & dampak" (board I13, S14, S15, S17, S18, S01).
import { DATA_BOCOR_OPTS, MEDIA_OPTS, askTumpahan, korbanLuarBerlaku, type CasualtyKind, type DataBocor, type Media, type OpsImpact, type Severity } from '@/lib/severity';
import { UNKNOWN, type Axis, type ReportDraft } from '../logic/draft';
export { korbanLuarBerlaku };
import type { HandledBy } from '@/services/ai/types';
import { KATEGORI } from '../logic/kategori';

/** [kunci, label, deskripsi, daftar jenis] — 11 kategori ADJ2-01 (abjad, Lainnya terakhir). Label dipakai sebagai nilai `draft.category`. */
export const KAT: [string, string, string, string[]][] = KATEGORI;
export const KAT_LAIN = 'Lainnya';
export const JENIS_LAIN = 'Lainnya';
export const MAX_LAIN = 100;
export const MAX_DAMPAK = 500;
export const MAX_ALASAN = 300;
/** alasan level berbeda dari saran: minimal 10 karakter (prompt 3 Des 2026) */
export const MIN_ALASAN = 10;

/** Daftar jenis turunan kategori (ADJ2-01: Pencurian Minyak, Penyanderaan, Trespassing), urut abjad. */
export const jenisOf = (category: string | null): string[] => KAT.find((k) => k[1] === category)?.[3] ?? [];

export const AXES: [Axis, string][] = [
  ['prop', 'Properti atau operasi'],
  ['man', 'Manusia'],
  ['ling', 'Perhatian media'],
  ['data', 'Data dan informasi'],
];
export const OPS: [OpsImpact, string][] = [
  ['tidak', 'Tidak terganggu'],
  ['sebagian', 'Terganggu sebagian'],
  ['berhenti', 'Berhenti'],
];
/** [kunci, label, level, frasa untuk alasan saran] */
export const KB: [CasualtyKind, string, Severity | null, string][] = [
  ['p3k', 'Luka ringan atau gejala ringan (P3K)', 'sangat-rendah', 'korban luka ringan (P3K)'],
  ['klinik', 'Dibawa ke klinik atau rumah sakit', 'rendah', 'korban dibawa ke klinik'],
  ['berat', 'Luka berat atau cacat tetap', 'sedang', 'korban luka berat atau cacat'],
  ['meninggal', 'Meninggal', 'tinggi', 'korban meninggal'],
  ['belum', 'Belum diketahui', null, 'kondisi korban belum diketahui'],
];
/** Perhatian media (FR-INS-215, menggantikan Sebaran dampak). Label disimpan di `envNote`; "Belum diketahui" terakhir. */
export const SEBARAN = MEDIA_OPTS.map((o) => o[1]);
/** Data dicuri atau bocor (FR-INS-275): label disimpan di `dataNote` */
export const DATA_OPTS = DATA_BOCOR_OPTS.map((o) => o[1]);
/** Nilai lama Sebaran dampak (sebelum 10 Des) → Perhatian media */
const LEGACY_MEDIA: Record<string, Media> = { Setempat: 'setempat', Regional: 'setempat-luas', Nasional: 'nasional', Internasional: 'internasional' };
/** label envNote → kunci media; null bila sumbu tidak dipilih atau kosong */
export const mediaOf = (axes: Axis[], envNote: string | undefined): Media | null => {
  if (!axes.includes('ling') || !envNote) return null;
  return MEDIA_OPTS.find((o) => o[1] === envNote)?.[0] ?? LEGACY_MEDIA[envNote] ?? null;
};
export const dataBocorOf = (axes: Axis[], dataNote: string | undefined): DataBocor | null =>
  axes.includes('data') && dataNote ? (DATA_BOCOR_OPTS.find((o) => o[1] === dataNote)?.[0] ?? null) : null;
/** Lainnya pada "Sudah ada yang menangani?" (B-12): maks. 50 karakter */
export const MAX_LAIN_TIM = 50;
export const MAX_TINDAKAN = 500;
export const TIMS: [HandledBy, string][] = [
  ['belum', 'Belum ada'],
  ['int', 'Security internal'],
  ['bujp', 'BUJP'],
  ['tni', 'TNI'],
  ['polri', 'Polri'],
];

/** Alur pilih-banyak dengan satu opsi eksklusif ("Belum diketahui" / "Belum ada"). */
export function toggleExclusive<T extends string>(list: T[], key: T, exclusive: T): T[] {
  const on = list.includes(key);
  if (key === exclusive) return on ? [] : [exclusive];
  return on ? list.filter((x) => x !== key) : [...list.filter((x) => x !== exclusive), key];
}

export function toggleCasualty(c: ReportDraft['casualties'], k: CasualtyKind): ReportDraft['casualties'] {
  if (k in c) {
    const rest = { ...c };
    delete rest[k];
    return rest;
  }
  if (k === 'belum') return { belum: 0 };
  const rest = { ...c };
  delete rest.belum;
  return { ...rest, [k]: 1 };
}

/** Rincian "Dari dampak: …" untuk kartu keparahan (renderVals board). */
export function severityParts(d: ReportDraft): string[] {
  const parts: string[] = [];
  if (d.axes.includes('prop') && d.opsUnknown) parts.push('kondisi operasi belum diketahui');
  else if (d.axes.includes('prop') && d.ops) {
    if (d.ops === 'berhenti') parts.push(d.opsHours ? `operasi berhenti ${d.opsHours} jam` : 'operasi berhenti (durasi belum diisi)');
    else parts.push(d.ops === 'sebagian' ? 'operasi terganggu sebagian' : 'operasi tidak terganggu');
  }
  if (d.axes.includes('prop') && d.lossUnknown) parts.push('kerugian belum diketahui');
  if (d.axes.includes('man')) KB.filter((x) => x[0] in d.casualties).forEach((x) => parts.push(x[3]));
  if (d.axes.includes('ling')) parts.push(d.envNote === UNKNOWN ? 'perhatian media belum diketahui' : (d.envNote || 'perhatian media').toLowerCase());
  if (d.axes.includes('data')) parts.push(d.dataNote === UNKNOWN ? 'besar data bocor belum diketahui' : `${(d.dataNote || 'Data terbatas').toLowerCase()} bocor`);
  return parts;
}

export type Step2Errors = Partial<Record<
  'category' | 'categoryOther' | 'jenisOther' | 'securityImpact' | 'axes' | 'ops' | 'opsHours' | 'casualties' | 'severityReason' | 'severity' | 'handledOther'
  | 'media' | 'dataNote' | 'sistem' | 'evakuasi' | 'tumpahan' | 'keadaanAlasan' | 'keadaanTime' | 'initialAction',
  string
>>;

/** Validasi langkah 2 (S01, I13ue). `differs` = level beda dari saran; `noLevel` = belum bisa disarankan dan belum dipilih;
 *  `keadaanReason` = pilihan keadaan lebih rendah/kosong dari saran (alasan wajib, FR-INS-208). */
export function validateStep2(d: ReportDraft, differs: boolean, noLevel = false, keadaanReason = false): Step2Errors {
  const e: Step2Errors = {};
  if (noLevel) e.severity = 'Pilih tingkat keparahan dulu sebelum lanjut.';
  if (!d.category) e.category = 'Pilih kategori kejadian.';
  else if (d.category === KAT_LAIN && !d.categoryOther.trim()) e.categoryOther = 'Sebutkan kategori kejadian.';
  if (d.jenis === JENIS_LAIN && !d.jenisOther.trim()) e.jenisOther = 'Sebutkan jenis.';
  if (!d.securityImpact.trim()) e.securityImpact = 'Isi dampak keamanan.';
  if (d.axes.length === 0) e.axes = 'Pilih minimal satu yang terdampak.';
  if (d.axes.includes('prop')) {
    if (d.opsUnknown) {
      // Belum diketahui: durasi tidak diminta (B-11)
    } else if (!d.ops) e.ops = 'Pilih kondisi operasi.';
    else if (d.ops !== 'tidak' && d.opsHours === null) {
      e.opsHours = d.ops === 'berhenti' ? 'Isi berapa jam operasi berhenti.' : 'Isi berapa jam operasi terganggu.';
    }
  }
  if (d.axes.includes('man') && Object.keys(d.casualties).length === 0) e.casualties = 'Pilih kondisi korban.';
  if (d.axes.includes('ling') && !d.envNote) e.media = 'Pilih perhatian media.';
  if (d.axes.includes('data')) {
    if (!d.dataNote) e.dataNote = 'Pilih besar data yang dicuri atau bocor.';
    if (!d.sistem) e.sistem = 'Pilih apakah jaringan atau sistem terganggu.';
  }
  if (d.kind === 'insiden') {
    if (!d.evakuasi) e.evakuasi = 'Pilih evakuasi personel.';
    if (askTumpahan(d.category) && !d.tumpahan) e.tumpahan = 'Pilih tumpahan minyak, gas, atau bahan kimia.';
    // Paritas D-2 (board I13): "Penanganan awal *" wajib, menggantikan "Tindakan awal · opsional"
    if (!(d.initialAction ?? '').trim()) e.initialAction = 'Isi penanganan awal.';
  }
  if (differs && d.severityReason.trim().length < MIN_ALASAN) e.severityReason = 'Tulis alasan memilih level ini (min. 10 karakter).';
  if (keadaanReason && d.keadaanAlasan.trim().length < MIN_ALASAN) e.keadaanAlasan = 'Tulis alasan memilih keadaan ini (min. 10 karakter).';
  if (d.handledOther !== null && !d.handledOther.trim()) e.handledOther = 'Sebutkan siapa yang menangani.';
  return e;
}

/** Gaya input polos di dalam .p-input. */
export const bareInput = {
  flex: 1, border: 0, outline: 0, background: 'none', font: 'inherit', color: 'inherit', minWidth: 0, width: '100%',
} as const;

/** Placeholder "Penanganan awal" (board I13 `paPh`): beda bila belum ada yang menangani. */
export const paPlaceholder = (handledBy: HandledBy[]) =>
  handledBy.length === 0 || (handledBy.length === 1 && handledBy[0] === 'belum')
    ? 'mis. Memantau dari jarak aman, sudah lapor ke Danru, menunggu tim.'
    : 'mis. Area diamankan, panel ditutup sementara, Polsek dihubungi.';
