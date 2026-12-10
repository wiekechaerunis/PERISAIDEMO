// Turunan data murni modul Tindak lanjut (TLJ-01 v1.5): izin aksi, penanda tenggat, cakupan, filter + URL, strip ringkasan, urutan.
import type { FollowUp, FollowUpStatus, FollowUpTujuan, Incident, Kerawanan } from '@/services/types';
import { FOLLOWUP_LABEL, TUJUAN_LABEL } from '@/services/types';
import { DEMO_USERS, isSkk, type Role } from '@/lib/rbac';
import { ORG } from '@/services/mock/seed';
import { dashOrgOf, dashWkOf } from '@/features/dashboard/openIncident';
import { formatDate, formatDateShort } from '@/lib/format';
import { isOnTime, lateAtFinish, originalDue, tlNow, verifierOf, workingDaysBetween } from '@/services/mock/workflow.followup';

export const EMPTY_FU: FollowUp[] = [];

/** Label status di judul halaman: `dikembalikan` tampil "Dikerjakan" + Tag "Dikembalikan" (Tabel S-1). */
export const headerLabel = (s: FollowUpStatus) => (s === 'dikembalikan' ? FOLLOWUP_LABEL.berjalan : FOLLOWUP_LABEL[s]);

export const isWorkable = (f: FollowUp) => f.status === 'berjalan' || f.status === 'belum-dimulai' || f.status === 'dikembalikan';

/** PIC tindak lanjut boleh mengerjakan (catatan, bukti, ajukan selesai) bila namanya sama dengan PIC. */
export const canWork = (f: FollowUp, role: Role) => isWorkable(f) && DEMO_USERS[role].name === f.pic && !isSkk(role);
export const canTarik = (f: FollowUp, role: Role) => f.status === 'menunggu-pemeriksaan' && DEMO_USERS[role].name === f.pic && !isSkk(role);
/** Pemberi tugas memeriksa. */
export const canVerify = (f: FollowUp, incident: Incident | undefined, role: Role) =>
  f.status === 'menunggu-pemeriksaan' && !isSkk(role) && DEMO_USERS[role].name === verifierOf(f, incident);
/** Izin "Buat tindak lanjut Arahan SKK" (bawaan R-04, R-05, R-06): persona Pejabat, PIC insiden, Admin KKKS. */
export const canCreateArahan = (role: Role) => role === 'pejabat' || role === 'pic' || role === 'admin-kkks';

export const lowerFirst = (t: string) => t.replace(/\.$/, '').replace(/^(.)/, (c) => c.toLowerCase());
export const dueShort = (f: FollowUp) => formatDateShort(f.dueAt);
export const dueFull = (f: FollowUp) => formatDate(f.dueAt);
const HARI = ['Minggu', 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'];
/** "Jumat, 6 Nov 2026" (dialog tenggat, board TLP1/TLF1). */
export const formatDay = (iso: string) => {
  const [y, m, d] = iso.slice(0, 10).split('-').map(Number);
  return `${HARI[new Date(Date.UTC(y, m - 1, d)).getUTCDay()]}, ${formatDate(iso)}`;
};

/** Label dan warna tag status di modul: "Dikembalikan" bukan status, tampil Dikerjakan (Tabel S-1). */
export const MOD_LABEL: Record<FollowUpStatus, string> = {
  'belum-dimulai': 'Belum dimulai', berjalan: 'Dikerjakan', dikembalikan: 'Dikerjakan',
  'menunggu-pemeriksaan': 'Menunggu pemeriksaan', selesai: 'Selesai', dibatalkan: 'Dibatalkan',
};
export const MOD_TAG: Record<FollowUpStatus, string> = {
  'belum-dimulai': 't-neutral', berjalan: 't-info', dikembalikan: 't-info', 'menunggu-pemeriksaan': 't-caution', selesai: 't-ok', dibatalkan: 't-muted',
};
export const isFinal = (f: Pick<FollowUp, 'status'>) => f.status === 'selesai' || f.status === 'dibatalkan';
export type SourceKind = 'insiden' | 'kerawanan' | 'arahan' | 'mitigasi';
export const SOURCE_LABEL: Record<SourceKind, string> = { insiden: 'Insiden', kerawanan: 'Kerawanan', arahan: 'Arahan SKK', mitigasi: 'Rencana mitigasi' };
export const sourceKindOf = (f: FollowUp): SourceKind => f.sourceKind ?? (f.source === 'arahan-skk' && !f.incidentNo ? 'arahan' : 'insiden');
export const sourceId = (f: FollowUp): string => f.incidentNo || f.krwNo || f.risk?.no || 'Arahan SKK';
export const isSelfCheck = (f: FollowUp) => f.pic === f.createdBy;

/** Asal = cara tugas muncul (A-7). */
export type Asal = 'langsung' | 'saran' | 'arahan';
export const ASAL_LABEL: Record<Asal, string> = { langsung: 'Ditugaskan langsung', saran: 'Saran pemeriksa', arahan: 'Arahan SKK' };
export const asalOf = (f: FollowUp): Asal => (f.source === 'saran-verifikator' ? 'saran' : f.source === 'arahan-skk' ? 'arahan' : 'langsung');
/** Label di bawah kartu/kolom sumber bila asal bukan Ditugaskan langsung. */
export const asalNote = (f: FollowUp): string | null => (asalOf(f) === 'saran' ? 'Dari saran pemeriksa' : asalOf(f) === 'arahan' && sourceKindOf(f) !== 'arahan' ? 'Dari arahan SKK' : null);
export const tujuanText = (t?: FollowUpTujuan) => (t ? TUJUAN_LABEL[t] : '—');

// ---- Penanda tenggat (FR-TL-15, A-8) ----
export interface Deadline {
  /** hari kerja: positif = sisa, negatif = terlambat */
  n: number;
  late: boolean;
  /** sisa ≤ 3 hari kerja */
  soon: boolean;
  /** hitungan berhenti di tanggal pengajuan */
  frozen: boolean;
}
type DueLike = { dueAt: string; status: FollowUpStatus; submittedAt?: string };
/** Hitungan tenggat; null bila final. Menunggu pemeriksaan: berhenti di tanggal pengajuan (FR-TL-27). */
export function deadlineOf(f: DueLike, now: string = tlNow()): Deadline | null {
  if (isFinal(f)) return null;
  const frozen = f.status === 'menunggu-pemeriksaan' && !!f.submittedAt;
  const n = workingDaysBetween(frozen ? f.submittedAt! : now, f.dueAt);
  if (frozen) return { n, late: n < 0, soon: false, frozen };
  return { n, late: n < 0, soon: n >= 0 && n <= 3, frozen };
}
/** Teks pendek (kartu, Detail, mobile). */
export const deadlineShort = (d: Deadline | null) =>
  !d ? '' : d.late ? `Terlambat ${-d.n} hari` : d.frozen ? 'Diajukan sebelum tenggat' : d.n === 0 ? 'Hari ini' : `${d.n} hari lagi`;
/** Teks tooltip (tabel desktop). */
export const deadlineLong = (d: Deadline | null) =>
  !d ? '' : d.late ? `Terlambat ${-d.n} hari kerja${d.frozen ? ' saat diajukan' : ''}` : d.frozen ? 'Diajukan sebelum tenggat' : d.n === 0 ? 'Jatuh tempo hari ini' : `${d.n} hari kerja lagi`;

export const daysLeft = (f: FollowUp): number => workingDaysBetween(tlNow(), f.dueAt);
/** Terlambat = Tag hitungan (bukan status); termasuk Menunggu pemeriksaan yang diajukan setelah tenggat. */
export const isLate = (f: FollowUp) => !!deadlineOf(f)?.late;
export const isReturned = (f: FollowUp) => f.status === 'dikembalikan';

/** Wilayah kerja tindak lanjut: dari insiden atau kerawanan sumber. */
export function wkOf(f: FollowUp, incidents: Incident[], kerawanan: Kerawanan[] = []): string {
  if (f.incidentNo) return incidents.find((i) => i.no === f.incidentNo)?.wk ?? dashWkOf(f.incidentNo) ?? '';
  if (f.krwNo) return kerawanan.find((k) => k.no === f.krwNo)?.wk ?? '';
  return '';
}
// demo 11 Des: sumber TL KKKS lain bisa insiden Dashboard yang belum dibuat di store; KKKS-nya dibaca dari baris Dashboard
export const orgOf = (f: FollowUp, incidents: Incident[]) => incidents.find((i) => i.no === f.incidentNo)?.org ?? dashOrgOf(f.incidentNo) ?? ORG;

/**
 * TL yang boleh dilihat peran ini (FR-TL-16, K1): KKKS = organisasinya; SKK = TL bersumber Insiden semua status (insiden sudah
 * disetujui, disaring useFollowUps) + TL sumber lain yang sudah final.
 */
export function visibleFollowUps(fus: FollowUp[], incidents: Incident[], role: Role): FollowUp[] {
  if (isSkk(role)) return fus.filter((f) => sourceKindOf(f) === 'insiden' || isFinal(f));
  return fus.filter((f) => orgOf(f, incidents) === ORG);
}

// ---- Pintasan (FR-TL-11) ----
export type Scope = 'mine' | 'given' | 'all';
export const SCOPES: [Scope, string][] = [['mine', 'Ditugaskan ke saya'], ['given', 'Saya tugaskan'], ['all', 'Semua']];
export const inScope = (f: FollowUp, scope: Scope, me: string) => scope === 'all' || (scope === 'mine' ? f.pic === me : f.createdBy === me);
const scopeKey = (me: string) => `perisai-tl-pintasan/${me}`;
export function loadScope(me: string): Scope {
  try {
    const v = localStorage.getItem(scopeKey(me));
    return v === 'given' || v === 'all' ? v : 'mine';
  } catch { return 'mine'; }
}
export function saveScope(me: string, s: Scope) {
  try { localStorage.setItem(scopeKey(me), s); } catch { /* tanpa penyimpanan */ }
}

export type PerluLabel = 'Perlu Anda kerjakan' | 'Perlu Anda periksa' | 'Perpanjangan diminta';
/** Label baris yang menunggu tindakan pengguna (FR-TL-14; board TLD1/TLD2). Perpanjangan yang menunggu keputusan Anda: "Perpanjangan diminta". */
export function perluAnda(f: FollowUp, me: string): PerluLabel | null {
  if (f.createdBy === me && f.status === 'menunggu-pemeriksaan') return 'Perlu Anda periksa';
  if (f.createdBy === me && f.pic !== me && f.ext?.status === 'menunggu' && isWorkable(f)) return 'Perpanjangan diminta';
  if (f.pic === me && isWorkable(f)) return 'Perlu Anda kerjakan';
  return null;
}

// ---- Filter (FR-TL-12), tersimpan di URL ----
export interface TlFilter {
  status: FollowUpStatus[];
  due: 'late' | 'week' | null;
  source: SourceKind[];
  asal: Asal[];
  tujuan: FollowUpTujuan[];
  pic: string;
  giver: string;
  wk: string;
  self: boolean;
  showCancelled: boolean;
  /** SKK */
  kkks: string[];
  tepat: 'tepat' | 'late' | null;
  periode: '' | '30' | '90';
}
export const EMPTY_TL_FILTER: TlFilter = {
  status: [], due: null, source: [], asal: [], tujuan: [], pic: '', giver: '', wk: '', self: false, showCancelled: false, kkks: [], tepat: null, periode: '',
};
export const filterCount = (x: TlFilter) =>
  [x.status.length, x.due, x.source.length, x.asal.length, x.tujuan.length, x.pic, x.giver, x.wk, x.self, x.showCancelled, x.kkks.length, x.tepat, x.periode].filter(Boolean).length;

const csv = (v: string | null) => (v ? v.split(',').filter(Boolean) : []);
export function filterFromParams(p: URLSearchParams): TlFilter {
  const due = p.get('tenggat');
  const tepat = p.get('ketepatan');
  const per = p.get('periode');
  return {
    status: csv(p.get('status')) as FollowUpStatus[], due: due === 'late' || due === 'week' ? due : null,
    source: csv(p.get('sumber')) as SourceKind[], asal: csv(p.get('asal')) as Asal[], tujuan: csv(p.get('tujuan')) as FollowUpTujuan[],
    pic: p.get('pic') ?? '', giver: p.get('pemberi') ?? '', wk: p.get('wk') ?? '', self: p.get('sendiri') === '1', showCancelled: p.get('batal') === '1',
    kkks: csv(p.get('kkks')), tepat: tepat === 'tepat' || tepat === 'late' ? tepat : null, periode: per === '30' || per === '90' ? per : '',
  };
}
/** Tulis filter ke URL (parameter lain seperti q, cakupan, hal dipertahankan oleh pemanggil). */
export function filterToParams(x: TlFilter, base: URLSearchParams): URLSearchParams {
  const p = new URLSearchParams(base);
  const set = (k: string, v: string | false | null) => (v ? p.set(k, v) : p.delete(k));
  set('status', x.status.join(','));
  set('tenggat', x.due);
  set('sumber', x.source.join(','));
  set('asal', x.asal.join(','));
  set('tujuan', x.tujuan.join(','));
  set('pic', x.pic);
  set('pemberi', x.giver);
  set('wk', x.wk);
  set('sendiri', x.self && '1');
  set('batal', x.showCancelled && '1');
  set('kkks', x.kkks.join(','));
  set('ketepatan', x.tepat);
  set('periode', x.periode);
  p.delete('hal');
  return p;
}

export interface Ctx { incidents: Incident[]; kerawanan?: Kerawanan[] }
/** Status chip "Dikerjakan" mencakup yang dikembalikan. Beberapa filter = DAN. */
export const matchesTl = (f: FollowUp, x: TlFilter, c?: Ctx): boolean => {
  if (f.status === 'dibatalkan' && !x.showCancelled && !x.status.includes('dibatalkan')) return false;
  if (x.status.length && !x.status.some((s) => s === f.status || (s === 'berjalan' && f.status === 'dikembalikan'))) return false;
  if (x.due === 'late' && !isLate(f)) return false;
  if (x.due === 'week' && (isFinal(f) || f.status === 'menunggu-pemeriksaan' || daysLeft(f) < 0 || daysLeft(f) > 5)) return false;
  if (x.source.length && !x.source.includes(sourceKindOf(f))) return false;
  if (x.asal.length && !x.asal.includes(asalOf(f))) return false;
  if (x.tujuan.length && (!f.tujuan || !x.tujuan.includes(f.tujuan))) return false;
  if (x.pic && !f.pic.toLowerCase().includes(x.pic.toLowerCase())) return false;
  if (x.giver && !f.createdBy.toLowerCase().includes(x.giver.toLowerCase())) return false;
  if (x.wk && c && wkOf(f, c.incidents, c.kerawanan) !== x.wk) return false;
  if (x.self && !isSelfCheck(f)) return false;
  if (x.kkks.length && c && !x.kkks.includes(orgOf(f, c.incidents))) return false;
  if (x.tepat && (f.status !== 'selesai' || (x.tepat === 'tepat') !== isOnTime(f))) return false;
  if (x.periode) {
    if (f.status !== 'selesai' || !f.finishedAt) return false;
    const days = (new Date(tlNow().slice(0, 10)).getTime() - new Date(f.finishedAt.slice(0, 10)).getTime()) / 86_400_000;
    if (days > Number(x.periode)) return false;
  }
  return true;
};
export const matchesSearch = (f: FollowUp, q: string) => !q.trim() || [f.no, f.action].some((v) => v.toLowerCase().includes(q.trim().toLowerCase()));

/** Urut bawaan (FR-TL-14): terlambat (paling lama di atas), lalu tenggat terdekat; Selesai dan Dibatalkan paling bawah. */
export const sortTlList = (a: FollowUp, b: FollowUp) => {
  const fa = Number(isFinal(a)), fb = Number(isFinal(b));
  if (fa !== fb) return fa - fb;
  const la = isLate(a), lb = isLate(b);
  if (la !== lb) return Number(lb) - Number(la);
  return a.dueAt.localeCompare(b.dueAt);
};
export type SortKey = 'nomor' | 'tenggat' | 'status' | 'selesai';
const STATUS_ORDER: FollowUpStatus[] = ['belum-dimulai', 'berjalan', 'dikembalikan', 'menunggu-pemeriksaan', 'selesai', 'dibatalkan'];
export function sortBy(key: SortKey | null, dir: 'asc' | 'desc') {
  if (!key) return sortTlList;
  const k = dir === 'asc' ? 1 : -1;
  return (a: FollowUp, b: FollowUp) =>
    k * (key === 'nomor' ? a.no.localeCompare(b.no)
      : key === 'tenggat' ? a.dueAt.localeCompare(b.dueAt)
      : key === 'selesai' ? (a.finishedAt ?? '').localeCompare(b.finishedAt ?? '')
      : STATUS_ORDER.indexOf(a.status) - STATUS_ORDER.indexOf(b.status));
}

// ---- Strip ringkasan (FR-TL-13): satu himpunan dengan tabel ----
export interface StripItem {
  key: string; label: string; value: string; apply?: Partial<TlFilter>; tone?: 'late';
  /** teks kecil di sebelah angka ("7 dari 9", "perlu Anda periksa") */
  sub?: string;
}
const pct = (rows: FollowUp[]): Pick<StripItem, 'value' | 'sub'> => {
  const done = rows.filter((f) => f.status === 'selesai');
  if (!done.length) return { value: '—' };
  const ok = done.filter(isOnTime).length;
  return { value: `${Math.round((ok / done.length) * 100)}%`, sub: `${ok} dari ${done.length}` };
};
/** KKKS (board TLD1–TLD3): Belum dimulai · Dikerjakan · Menunggu pemeriksaan · Selesai · Terlambat · % tepat waktu. */
export function stripKkks(rows: FollowUp[], scope?: Scope): StripItem[] {
  const n = (p: (f: FollowUp) => boolean) => String(rows.filter(p).length);
  return [
    { key: 'belum', label: 'Belum dimulai', value: n((f) => f.status === 'belum-dimulai'), apply: { status: ['belum-dimulai'] } },
    { key: 'kerja', label: 'Dikerjakan', value: n((f) => f.status === 'berjalan' || f.status === 'dikembalikan'), apply: { status: ['berjalan'] } },
    {
      key: 'periksa', label: 'Menunggu pemeriksaan', value: n((f) => f.status === 'menunggu-pemeriksaan'), apply: { status: ['menunggu-pemeriksaan'] },
      sub: scope === 'given' ? 'perlu Anda periksa' : undefined,
    },
    { key: 'selesai', label: 'Selesai', value: n((f) => f.status === 'selesai'), apply: { status: ['selesai'] } },
    { key: 'late', label: 'Terlambat', value: n(isLate), apply: { due: 'late' }, tone: 'late' },
    { key: 'pct', label: '% tepat waktu', ...pct(rows) },
  ];
}
/** SKK: hanya menghitung yang final (A-6; board TLD4): Selesai · Dibatalkan · Terlambat saat selesai · % tepat waktu. */
export function stripSkk(rows: FollowUp[]): StripItem[] {
  const fin = rows.filter(isFinal);
  return [
    { key: 'selesai', label: 'Selesai', value: String(fin.filter((f) => f.status === 'selesai').length), apply: { status: ['selesai'] } },
    { key: 'batal', label: 'Dibatalkan', value: String(fin.filter((f) => f.status === 'dibatalkan').length), apply: { status: ['dibatalkan'] } },
    { key: 'late', label: 'Terlambat saat selesai', value: String(fin.filter((f) => f.status === 'selesai' && !isOnTime(f)).length), apply: { tepat: 'late' }, tone: 'late' },
    { key: 'pct', label: '% tepat waktu', ...pct(fin) },
  ];
}

/** Baris unduhan Excel (FR-TL-17): kolom tabel + Jenis tindakan, Tujuan, Tenggat awal, Tanggal pengajuan, Tanggal selesai, Ketepatan, Diperiksa sendiri. */
export function excelRows(rows: FollowUp[], c: Ctx, skk: boolean): (string | number)[][] {
  const d = (iso?: string) => (iso ? formatDate(iso) : '');
  const head = [
    ...(skk ? ['KKKS'] : []), 'Nomor', 'Tindakan', 'Sumber', 'Asal', 'PIC', 'Pemberi tugas', 'Tenggat', 'Status',
    'Jenis tindakan', 'Tujuan', 'Tenggat awal', 'Tanggal pengajuan', 'Tanggal selesai', 'Ketepatan', 'Diperiksa sendiri',
  ];
  return [head, ...rows.map((f) => [
    ...(skk ? [orgOf(f, c.incidents)] : []), f.no, f.action, `${SOURCE_LABEL[sourceKindOf(f)]} ${sourceKindOf(f) === 'arahan' ? '' : sourceId(f)}`.trim(),
    ASAL_LABEL[asalOf(f)], f.pic, f.createdBy, d(f.dueAt), MOD_LABEL[f.status], f.jenis ?? '', f.tujuan ? TUJUAN_LABEL[f.tujuan] : '',
    d(originalDue(f)), d(f.submittedAt), f.status === 'selesai' ? d(f.finishedAt) : '',
    f.status === 'selesai' ? (isOnTime(f) ? 'Tepat waktu' : `Terlambat ${lateAtFinish(f)} hari kerja`) : '', isSelfCheck(f) ? 'Ya' : 'Tidak',
  ])];
}
