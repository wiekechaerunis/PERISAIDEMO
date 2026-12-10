// Transisi tindak lanjut (TLJ-01 v1.5): tambah, mulai, catatan, bukti, ajukan, tarik, setujui, kembalikan, ubah tenggat, ganti PIC,
// batalkan, perpanjangan tenggat. Fungsi murni gaya workflow.ts: menerima Slice (perlu `followUps`), mengembalikan DecisionResult.
import type { FollowUp, FollowUpExtension, FollowUpSource, FollowUpTujuan, Incident, TimelineEntry } from '../types';
import { isEmptyMode } from './demoMode';
import { demoNow } from './clock';
import type { DecisionResult, Slice } from './workflow';
import { addWorkingDays as addWd, WORK_CALENDAR, workingDaysBetween as wdBetween } from '@/lib/workdays';
import { nextNumber } from '@/features/insiden/logic/submit';

/** Waktu "sekarang" layar tindak lanjut: tanggal pengajuan pada board T5/T6 (5 Nov 2026, 09:12). */
export const TL_NOW = '2026-11-05T09:12:00';
/** Waktu pembuatan tindak lanjut baru di dialog Tambah (T1): 30 Okt 2026, 16:05, sehingga 5 hari kerja = 6 Nov 2026. */
export const TL_CREATE_NOW = '2026-10-30T16:05:00';
/** Jam TL dari jam demo bersama (gladi 3 Des H7). Data contoh: tidak lebih awal dari jam seed TL supaya seed tetap konsisten. */
export const tlNow = (): string => (demoNow() > TL_NOW || isEmptyMode() ? demoNow() : TL_NOW);
export const tlCreateNow = (): string => (demoNow() > TL_CREATE_NOW || isEmptyMode() ? demoNow() : TL_CREATE_NOW);
export const MAX_ACTION = 300;
export const MIN_ACTION = 10;
export const MAX_EVIDENCE_HINT = 200;
export const MAX_NOTE_TL = 500;
export const MIN_RETURN_REASON = 10;
export const MAX_REASON = 500;
/** Status insiden yang boleh menerima tindak lanjut baru. */
export const TL_HOST_STATUS: Incident['status'][] = ['dalam-penanganan', 'minta-ditutup', 'ditutup'];

const bad = (reason: string): DecisionResult => ({ ok: false, reason });
const list = (s: Slice): FollowUp[] => s.followUps ?? [];
const put = (s: Slice, f: FollowUp): Slice => ({ ...s, followUps: list(s).map((x) => (x.no === f.no ? f : x)) });
const stamp = (at: string, by: string, text: string): TimelineEntry => ({ at, by, text });
const OPEN: FollowUp['status'][] = ['belum-dimulai', 'berjalan', 'menunggu-verifikasi', 'dikembalikan'];
const WORKABLE: FollowUp['status'][] = ['belum-dimulai', 'berjalan', 'dikembalikan'];

/** Tindak lanjut yang masih berjalan (belum selesai/dibatalkan). */
export const isOpenFollowUp = (f: FollowUp) => OPEN.includes(f.status);
/** Tindak lanjut suatu insiden yang masih berjalan. */
export const openFollowUpsOf = (fus: FollowUp[] | undefined, incidentNo: string): FollowUp[] =>
  (fus ?? []).filter((f) => f.incidentNo === incidentNo && isOpenFollowUp(f));

/** Pemberi tugas = pemeriksa (TLJ-01 Tabel R-1; sumber insiden = PIC insiden saat dibuat). */
// eslint-disable-next-line @typescript-eslint/no-unused-vars
export const verifierOf = (f: FollowUp, _incident?: Incident): string => f.createdBy;

/** Tenggat dari tanggal `YYYY-MM-DD` (jam 17:00). */
export const dueFromDate = (date: string) => `${date.slice(0, 10)}T17:00:00`;

/** Tambah hari kerja (lewati akhir pekan dan libur kalender kerja) ke tanggal ISO; hasil berupa tanggal. */
export function addWorkingDays(iso: string, n: number): string {
  return addWd(iso.slice(0, 10), n);
}
export const workingDaysBetween = wdBetween;

/** Hari kerja (bukan Sabtu, Minggu, atau libur kalender kerja). */
export const isWorkday = (day: string) => {
  const w = new Date(day.slice(0, 10) + 'T00:00:00Z').getUTCDay();
  return w !== 0 && w !== 6 && !WORK_CALENDAR.includes(day.slice(0, 10));
};

/** Satuan durasi tenggat (FR-TL-08). */
export type DurUnit = 'hari' | 'minggu' | 'bulan';
export const DUR_MAX: Record<DurUnit, number> = { hari: 180, minggu: 36, bulan: 8 };
export const DUR_LABEL: Record<DurUnit, string> = { hari: 'hari kerja', minggu: 'minggu', bulan: 'bulan' };

/** Tenggat dari durasi: 1 minggu = 5 hari kerja; 1 bulan = tanggal sama bulan berikutnya, digeser ke hari kerja berikutnya. */
export function dueFromDuration(start: string, n: number, unit: DurUnit): string {
  const day = start.slice(0, 10);
  if (unit === 'hari') return addWd(day, n);
  if (unit === 'minggu') return addWd(day, n * 5);
  const [y, m, d] = day.split('-').map(Number);
  const last = new Date(Date.UTC(y, m - 1 + n + 1, 0)).getUTCDate();
  const iso = new Date(Date.UTC(y, m - 1 + n, Math.min(d, last))).toISOString().slice(0, 10);
  return isWorkday(iso) ? iso : addWd(iso, 1);
}

/** Validasi durasi (V-1). */
export const durationError = (n: number, unit: DurUnit): string | null =>
  !Number.isFinite(n) || n < 1 || n > DUR_MAX[unit] ? `Isi durasi antara 1 dan ${DUR_MAX[unit]} ${DUR_LABEL[unit]}.` : null;

/** Tenggat yang dipakai untuk ketepatan (KPI-06, % tepat waktu): tenggat awal. */
export const originalDue = (f: FollowUp) => f.dueAtOriginal ?? f.dueAt;

/** Terlambat berapa hari kerja saat `at` terhadap tenggat (0 bila belum lewat). */
export const lateDaysAt = (due: string, at: string) => Math.max(0, wdBetween(due, at));

export interface AddInput {
  incidentNo: string;
  action: string;
  pic: string;
  /** YYYY-MM-DD */
  dueDate: string;
  expectedEvidence?: string;
  source?: FollowUpSource;
  sourceLabel?: string;
  tujuan?: FollowUpTujuan;
  jenis?: string;
  by: string;
  at?: string;
}

/** Membangun TL baru tanpa validasi insiden (dipakai addFollowUp dan followUpDirective). */
export function buildFollowUp(existing: FollowUp[], a: AddInput): FollowUp {
  const at = a.at ?? tlCreateNow();
  const source = a.source ?? 'manual';
  const no = nextNumber('TL-SEN', existing.map((f) => f.no));
  const via = source === 'saran-verifikator' ? ' dari saran pemeriksa' : source === 'arahan-skk' ? ' dari arahan SKK' : '';
  return {
    no, incidentNo: a.incidentNo, action: a.action.trim(), pic: a.pic, dueAt: dueFromDate(a.dueDate), status: 'belum-dimulai', source,
    sourceLabel: a.sourceLabel, createdBy: a.by, createdAt: at, expectedEvidence: a.expectedEvidence?.trim() || undefined,
    tujuan: a.tujuan, jenis: a.jenis,
    evidence: [], notes: [], history: [stamp(at, a.by, `Membuat tindak lanjut${via} dan menugaskan ke ${a.pic}.`)],
  };
}

/** Isian bersama Tabel F-1 (V-1). */
function commonErr(a: { action: string; pic: string; dueDate: string; expectedEvidence?: string }, today: string): string | null {
  const action = a.action.trim();
  if (action.length < MIN_ACTION) return 'Tulis tindakan minimal 10 karakter.';
  if (action.length > MAX_ACTION) return `Tindakan maksimal ${MAX_ACTION} karakter.`;
  if (!a.pic) return 'Pilih siapa yang mengerjakan.';
  if (!a.dueDate) return 'Isi tenggat.';
  if (a.dueDate < today) return 'Tanggal tidak boleh sebelum hari ini.';
  if (!isWorkday(a.dueDate)) return 'Bukan hari kerja.';
  if ((a.expectedEvidence ?? '').length > MAX_EVIDENCE_HINT) return `Bukti yang diminta maksimal ${MAX_EVIDENCE_HINT} karakter.`;
  return null;
}

/** Tambah tindak lanjut dari insiden. Tindakan, Tujuan, PIC, tenggat wajib; insiden harus sedang berjalan. */
export function addFollowUp(s: Slice, a: AddInput): DecisionResult {
  const i = s.incidents.find((x) => x.no === a.incidentNo);
  if (!i) return bad('Insiden tidak ditemukan.');
  if (!TL_HOST_STATUS.includes(i.status)) return bad('Tindak lanjut hanya bisa ditambah pada insiden yang sedang berjalan.');
  const at = a.at ?? tlCreateNow();
  if (!a.tujuan) return bad('Pilih tujuan tindak lanjut.');
  const err = commonErr(a, at.slice(0, 10));
  if (err) return bad(err);
  const fu = buildFollowUp(list(s), a);
  const inc: Incident = { ...i, timeline: [...(i.timeline ?? []), stamp(at, a.by, `Menambah tindak lanjut ${fu.no}: ${fu.action}`)] };
  return { ok: true, state: { ...s, incidents: s.incidents.map((x) => (x.no === inc.no ? inc : x)), followUps: [fu, ...list(s)] } };
}

const findFu = (s: Slice, no: string) => list(s).find((f) => f.no === no);

/** Gugurkan permintaan perpanjangan yang masih menunggu (FR-TL-32, E-02); hasilnya membawa riwayat baru. */
function voidExt(f: FollowUp, at: string, sebab: string): Partial<FollowUp> {
  if (f.ext?.status !== 'menunggu') return {};
  const ext: FollowUpExtension = { ...f.ext, status: 'gugur', decidedAt: at, note: sebab };
  return { ext, history: [...f.history, stamp(at, 'Sistem', `Permintaan perpanjangan gugur karena ${sebab}.`)] };
}
/** Tambah satu entri riwayat ke patch (patch boleh sudah membawa riwayat gugur). */
const withHist = (f: FollowUp, patch: Partial<FollowUp>, entry: TimelineEntry): Partial<FollowUp> => ({ ...patch, history: [...(patch.history ?? f.history), entry] });

/** Catatan pertama memulai pekerjaan: Belum dimulai → Dikerjakan (FR-TL-19). */
const startPatch = (f: FollowUp, by: string, at: string): Partial<FollowUp> =>
  f.status === 'belum-dimulai' ? { status: 'berjalan', history: [...f.history, stamp(at, by, 'Mulai dikerjakan.')] } : {};

/** Tombol "Mulai kerjakan": tanpa konfirmasi dan tanpa notifikasi ke pemberi tugas. */
export function startFollowUp(s: Slice, no: string, by: string, at: string = tlNow()): DecisionResult {
  const f = findFu(s, no);
  if (!f) return bad('Tindak lanjut tidak ditemukan.');
  if (f.status !== 'belum-dimulai') return bad('Tindak lanjut ini sudah dimulai.');
  if (by !== f.pic) return bad('Hanya PIC tindak lanjut yang bisa memulai.');
  return { ok: true, state: put(s, { ...f, ...startPatch(f, by, at) }) };
}

/** Catatan progres oleh PIC TL (Belum dimulai, Dikerjakan, Menunggu pemeriksaan; FR-TL-20). */
export function addFollowUpNote(s: Slice, no: string, by: string, text: string, at: string = tlNow(), photos = 0): DecisionResult {
  const f = findFu(s, no);
  if (!f) return bad('Tindak lanjut tidak ditemukan.');
  if (!OPEN.includes(f.status)) return bad('Catatan tidak bisa ditambah pada status ini.');
  if (by !== f.pic) return bad('Hanya PIC tindak lanjut yang bisa menambah catatan.');
  if (!text.trim()) return bad('Tulis catatan progres.');
  if (text.length > MAX_NOTE_TL) return bad(`Catatan maksimal ${MAX_NOTE_TL} karakter.`);
  return { ok: true, state: put(s, { ...f, ...startPatch(f, by, at), notes: [{ ...stamp(at, by, text.trim()), ...(photos > 0 ? { photos } : {}) }, ...f.notes] }) };
}

/** Hapus bukti yang belum diajukan: hanya PIC, selama Belum dimulai atau Dikerjakan. */
export function removeEvidence(s: Slice, no: string, by: string, name: string): DecisionResult {
  const f = findFu(s, no);
  if (!f) return bad('Tindak lanjut tidak ditemukan.');
  if (!WORKABLE.includes(f.status)) return bad('Bukti terkunci.');
  if (by !== f.pic) return bad('Hanya PIC tindak lanjut yang bisa menghapus bukti.');
  return { ok: true, state: put(s, { ...f, evidence: f.evidence.filter((e) => e.name !== name) }) };
}

/** Tambah bukti (mock) sebagai belum diajukan: TIDAK mengubah status (FR-TL-20, DL-170). */
export function addEvidence(s: Slice, no: string, by: string, file: { name: string; sizeKb: number }): DecisionResult {
  const f = findFu(s, no);
  if (!f) return bad('Tindak lanjut tidak ditemukan.');
  if (!WORKABLE.includes(f.status)) return bad('Bukti terkunci.');
  if (by !== f.pic) return bad('Hanya PIC tindak lanjut yang bisa menambah bukti.');
  return { ok: true, state: put(s, { ...f, evidence: [...f.evidence, { ...file, at: tlNow() }] }) };
}

export const MSG_ONLY_PIC = 'Hanya PIC tindak lanjut yang bisa mengajukan selesai.';

/**
 * Ajukan selesai (PIC TL): Belum dimulai/Dikerjakan → Menunggu pemeriksaan. Bukti terkunci, tanggal pengajuan tercatat.
 * Diperiksa sendiri juga lewat Menunggu pemeriksaan (SK-06). Permintaan perpanjangan yang menunggu gugur (FR-TL-32).
 */
export function submitDone(s: Slice, no: string, by: string, note?: string, at: string = tlNow()): DecisionResult {
  const f = findFu(s, no);
  if (!f) return bad('Tindak lanjut tidak ditemukan.');
  if (!WORKABLE.includes(f.status)) return bad('Tindak lanjut ini tidak bisa diajukan selesai.');
  if (by !== f.pic) return bad(MSG_ONLY_PIC);
  if (f.evidence.length === 0) return bad('Lampirkan minimal satu bukti untuk mengajukan selesai.');
  if ((note ?? '').length > MAX_NOTE_TL) return bad(`Catatan penyelesaian maksimal ${MAX_NOTE_TL} karakter.`);
  const late = lateDaysAt(f.dueAt, at);
  const base = voidExt(f, at, 'PIC mengajukan selesai');
  return {
    ok: true,
    state: put(s, {
      ...f, ...withHist(f, base, stamp(at, by, `Mengajukan selesai.${late ? ` Terlambat ${late} hari kerja.` : ''}`)),
      status: 'menunggu-verifikasi', submittedAt: at, completionNote: note?.trim() || undefined,
    }),
  };
}

/** Tarik pengajuan (PIC TL): Menunggu pemeriksaan → Dikerjakan; kalah cepat bila pemberi tugas sudah memutuskan (FR-TL-22). */
export function withdrawSubmission(s: Slice, no: string, by: string, at: string = tlNow()): DecisionResult {
  const f = findFu(s, no);
  if (!f) return bad('Tindak lanjut tidak ditemukan.');
  if (f.status === 'selesai') return bad(`Pengajuan sudah diperiksa oleh ${f.verifiedBy ?? f.createdBy} dan tidak bisa ditarik.`);
  if (f.status === 'dikembalikan') return bad(`Pengajuan sudah diperiksa oleh ${f.returnedBy ?? f.createdBy} dan tidak bisa ditarik.`);
  if (f.status !== 'menunggu-verifikasi') return bad('Tidak ada pengajuan yang bisa ditarik.');
  if (by !== f.pic) return bad('Hanya PIC tindak lanjut yang bisa menarik pengajuan.');
  return { ok: true, state: put(s, { ...f, status: 'berjalan', submittedAt: undefined, history: [...f.history, stamp(at, by, 'Menarik pengajuan.')] }) };
}

function verifyGuard(s: Slice, no: string, by: string): { f: FollowUp } | { err: DecisionResult } {
  const f = findFu(s, no);
  if (!f) return { err: bad('Tindak lanjut tidak ditemukan.') };
  if (f.status !== 'menunggu-verifikasi') return { err: bad(`Item ini sudah diproses oleh ${f.verifiedBy ?? f.returnedBy ?? f.pic}.`) };
  const v = verifierOf(f, s.incidents.find((i) => i.no === f.incidentNo));
  if (by !== v) return { err: bad(`Hanya ${v}, pemberi tugas, yang bisa memeriksa.`) };
  return { f };
}

/** Setujui (pemberi tugas): → Selesai (final). Tanggal selesai = tanggal pengajuan, bukti menjadi resmi. */
export function approveDone(s: Slice, no: string, by: string, at: string = tlNow()): DecisionResult {
  const g = verifyGuard(s, no, by);
  if ('err' in g) return g.err;
  const f = g.f;
  const self = f.pic === f.createdBy;
  return {
    ok: true,
    state: put(s, {
      ...f, status: 'selesai', verifiedAt: at, verifiedBy: by, finishedAt: f.submittedAt ?? at,
      history: [...f.history, stamp(at, by, self ? 'Diperiksa selesai. Dikerjakan dan diperiksa sendiri.' : 'Diperiksa selesai.')],
    }),
  };
}

export const reasonErr = (reason: string): string | null =>
  reason.trim().length < MIN_RETURN_REASON ? 'Tulis alasan minimal 10 karakter.' : reason.trim().length > MAX_REASON ? `Alasan maksimal ${MAX_REASON} karakter.` : null;

/** Kembalikan ke PIC TL: alasan 10–500 karakter; Dikerjakan + tag Dikembalikan sampai diajukan lagi; hitungan terlambat berjalan lagi. */
export function returnFollowUp(s: Slice, no: string, by: string, reason: string, at: string = tlNow()): DecisionResult {
  const g = verifyGuard(s, no, by);
  if ('err' in g) return g.err;
  const err = reasonErr(reason);
  if (err) return bad(err);
  const f = g.f;
  return {
    ok: true,
    state: put(s, {
      ...f, status: 'dikembalikan', returnReason: reason.trim(), returnedAt: at, returnedBy: by, submittedAt: undefined,
      history: [...f.history, stamp(at, by, `Mengembalikan: ${reason.trim()}`)],
    }),
  };
}

/** Batalkan semua tindak lanjut berjalan suatu insiden (dipakai Tutup › Batalkan semua dan Gabung). */
export function cancelOpenFollowUps(fus: FollowUp[], incidentNo: string, reason: string, by: string, at: string = tlNow()): FollowUp[] {
  return fus.map((f) => {
    if (f.incidentNo !== incidentNo || !isOpenFollowUp(f)) return f;
    const base = voidExt(f, at, 'tindak lanjut dibatalkan');
    return { ...f, ...withHist(f, base, stamp(at, by, `Dibatalkan: ${reason}`)), status: 'dibatalkan' as const, cancelReason: reason, cancelledAt: at, cancelledBy: by };
  });
}

/** Insiden sumber digabung ke `parentNo`: tindak lanjut berjalan dibatalkan otomatis oleh sistem (T9). */
export function cancelForMerge(s: Slice, incidentNo: string, parentNo: string, at: string = tlNow()): DecisionResult {
  const reason = `Insiden sumber ${incidentNo} digabung ke ${parentNo}.`;
  return { ok: true, state: { ...s, followUps: cancelOpenFollowUps(list(s), incidentNo, reason, 'Sistem', at) } };
}

/** Tepat waktu bila diajukan pada atau sebelum tenggat AWAL (FR-TL-27, FR-TL-33; pemeriksaan setelah tenggat tidak dihitung). */
export const isOnTime = (f: FollowUp): boolean => {
  const t = f.submittedAt ?? f.finishedAt;
  return !t || t.slice(0, 10) <= originalDue(f).slice(0, 10);
};
/** Terlambat berapa hari kerja saat diajukan, terhadap tenggat awal. */
export const lateAtFinish = (f: FollowUp): number => {
  const t = f.submittedAt ?? f.finishedAt;
  return t ? lateDaysAt(originalDue(f), t) : 0;
};

const isGiver = (f: FollowUp, by: string) => f.createdBy === by;

/** Ubah tenggat (pemberi tugas, semua status kecuali Selesai dan Dibatalkan; FR-TL-29). Tenggat awal tetap tersimpan. */
export function changeFollowUpDue(s: Slice, no: string, by: string, date: string, reason: string, at: string = tlNow()): DecisionResult {
  const f = findFu(s, no);
  if (!f) return bad('Tindak lanjut tidak ditemukan.');
  if (f.status === 'selesai' || f.status === 'dibatalkan') return bad('Tenggat tidak bisa diubah pada status ini.');
  if (!isGiver(f, by)) return bad('Hanya pemberi tugas yang bisa mengubah tenggat.');
  if (!date) return bad('Pilih tanggal tenggat baru.');
  if (date.slice(0, 10) < at.slice(0, 10)) return bad('Tenggat baru tidak boleh sebelum hari ini.');
  if (!isWorkday(date)) return bad('Bukan hari kerja.');
  const err = reasonErr(reason);
  if (err) return bad(err);
  const due = dueFromDate(date);
  const base = voidExt(f, at, 'tenggat diubah langsung');
  return {
    ok: true,
    state: put(s, {
      ...f, ...withHist(f, base, stamp(at, by, `Mengubah tenggat dari ${f.dueAt.slice(0, 10)} menjadi ${due.slice(0, 10)}. Alasan: ${reason.trim()}`)),
      dueAtOriginal: f.dueAtOriginal ?? f.dueAt, dueAt: due,
    }),
  };
}

/** Ganti PIC (pemberi tugas, status Belum dimulai atau Dikerjakan; FR-TL-34). Permintaan perpanjangan yang menunggu gugur (E-02). */
export function reassignFollowUp(s: Slice, no: string, by: string, pic: string, reason: string, at: string = tlNow()): DecisionResult {
  const f = findFu(s, no);
  if (!f) return bad('Tindak lanjut tidak ditemukan.');
  if (!WORKABLE.includes(f.status)) return bad('PIC hanya bisa diganti saat Belum dimulai atau Dikerjakan.');
  if (!isGiver(f, by)) return bad('Hanya pemberi tugas yang bisa mengganti PIC.');
  if (!pic || pic === f.pic) return bad('Pilih siapa yang mengerjakan.');
  const err = reasonErr(reason);
  if (err) return bad(err);
  const base = voidExt(f, at, 'PIC diganti');
  return { ok: true, state: put(s, { ...f, ...withHist(f, base, stamp(at, by, `Mengganti PIC dari ${f.pic} ke ${pic}. Alasan: ${reason.trim()}`)), pic }) };
}

/** Batalkan (pemberi tugas, semua status kecuali Selesai; FR-TL-35). Tidak tersedia untuk sumber Rencana mitigasi (FR-TL-37). */
export function cancelFollowUp(s: Slice, no: string, by: string, reason: string, at: string = tlNow()): DecisionResult {
  const f = findFu(s, no);
  if (!f) return bad('Tindak lanjut tidak ditemukan.');
  if (f.status === 'selesai' || f.status === 'dibatalkan') return bad('Tindak lanjut ini tidak bisa dibatalkan.');
  if (f.sourceKind === 'mitigasi') return bad('Untuk menghentikannya, lakukan penilaian ulang risiko.');
  if (!isGiver(f, by)) return bad('Hanya pemberi tugas yang bisa membatalkan.');
  const err = reasonErr(reason);
  if (err) return bad(err);
  const base = voidExt(f, at, 'tindak lanjut dibatalkan');
  return {
    ok: true,
    state: put(s, { ...f, ...withHist(f, base, stamp(at, by, `Membatalkan: ${reason.trim()}`)), status: 'dibatalkan', cancelReason: reason.trim(), cancelledAt: at, cancelledBy: by }),
  };
}

// ---- Perpanjangan tenggat (FR-TL-30 s.d. 33) ----

const BLN = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];
const fmtDay = (iso: string) => {
  const [y, m, d] = iso.slice(0, 10).split('-').map(Number);
  return `${d} ${BLN[m - 1]} ${y}`;
};

/** Validasi tanggal perpanjangan (V-1, E-04, E-06): setelah tenggat berlaku, tidak sebelum hari ini, hari kerja, maks. +180 hari kerja. */
export function extDateErr(f: FollowUp, date: string, at: string = tlNow()): string | null {
  if (!date || date.slice(0, 10) <= f.dueAt.slice(0, 10)) return `Pilih tanggal setelah ${fmtDay(f.dueAt)}.`;
  if (date.slice(0, 10) < at.slice(0, 10)) return 'Tenggat baru tidak boleh sebelum hari ini.';
  if (!isWorkday(date)) return 'Bukan hari kerja.';
  if (date.slice(0, 10) > addWd(f.dueAt.slice(0, 10), 180)) return 'Perpanjangan maksimal 180 hari kerja.';
  return null;
}

/** PIC meminta perpanjangan: Belum dimulai atau Dikerjakan, PIC ≠ pemberi tugas, satu permintaan menunggu. */
export function requestExtension(s: Slice, no: string, by: string, date: string, reason: string, at: string = tlNow()): DecisionResult {
  const f = findFu(s, no);
  if (!f) return bad('Tindak lanjut tidak ditemukan.');
  if (!WORKABLE.includes(f.status)) return bad('Perpanjangan hanya bisa diminta saat Belum dimulai atau Dikerjakan.');
  if (by !== f.pic) return bad('Hanya PIC tindak lanjut yang bisa meminta perpanjangan.');
  if (f.pic === f.createdBy) return bad('Anda juga pemberi tugas. Pakai Ubah tenggat.');
  if (f.ext?.status === 'menunggu') return bad('Masih ada permintaan perpanjangan yang menunggu.');
  const err = extDateErr(f, date, at) ?? reasonErr(reason);
  if (err) return bad(err);
  const ext: FollowUpExtension = { at, by, date, reason: reason.trim(), status: 'menunggu' };
  return { ok: true, state: put(s, { ...f, ext, history: [...f.history, stamp(at, by, `Meminta perpanjangan ke ${date}. Alasan: ${reason.trim()}`)] }) };
}

/** PIC membatalkan permintaan yang masih menunggu. */
export function withdrawExtension(s: Slice, no: string, by: string, at: string = tlNow()): DecisionResult {
  const f = findFu(s, no);
  if (!f) return bad('Tindak lanjut tidak ditemukan.');
  if (f.ext?.status !== 'menunggu') return bad(f.ext?.decidedBy ? `Permintaan sudah diputus oleh ${f.ext.decidedBy}.` : 'Tidak ada permintaan yang menunggu.');
  if (by !== f.pic) return bad('Hanya PIC yang bisa membatalkan permintaan.');
  return { ok: true, state: put(s, { ...f, ext: { ...f.ext, status: 'ditarik', decidedAt: at }, history: [...f.history, stamp(at, by, 'Membatalkan permintaan perpanjangan.')] }) };
}

/** Pemberi tugas memutus: setujui (boleh mengubah tanggal) atau tolak dengan alasan. Tenggat awal tetap tersimpan. */
export function decideExtension(
  s: Slice, no: string, by: string, d: { approve: true; date?: string } | { approve: false; reason: string }, at: string = tlNow(),
): DecisionResult {
  const f = findFu(s, no);
  if (!f) return bad('Tindak lanjut tidak ditemukan.');
  if (f.ext?.status !== 'menunggu') return bad('Tidak ada permintaan perpanjangan yang menunggu.');
  if (!isGiver(f, by)) return bad('Hanya pemberi tugas yang bisa memutus perpanjangan.');
  if (!d.approve) {
    const err = reasonErr(d.reason);
    if (err) return bad(err);
    return {
      ok: true,
      state: put(s, { ...f, ext: { ...f.ext, status: 'ditolak', decidedAt: at, decidedBy: by, note: d.reason.trim() }, history: [...f.history, stamp(at, by, `Menolak perpanjangan. Alasan: ${d.reason.trim()}`)] }),
    };
  }
  const date = d.date || f.ext.date;
  const err = extDateErr(f, date, at);
  if (err) return bad(err);
  return {
    ok: true,
    state: put(s, {
      ...f, ext: { ...f.ext, status: 'disetujui', decidedAt: at, decidedBy: by, approvedDate: date },
      dueAtOriginal: f.dueAtOriginal ?? f.dueAt, dueAt: dueFromDate(date),
      history: [...f.history, stamp(at, by, `Menyetujui perpanjangan ke ${date}.`)],
    }),
  };
}

// ---- Arahan SKK (FR-TL-04, Tabel F-2) ----

export interface ArahanInput {
  /** tanggal arahan YYYY-MM-DD (tidak boleh di masa depan) */
  date: string;
  channel: string;
  giver: string;
  action: string;
  pic: string;
  dueDate: string;
  jenis?: string;
  expectedEvidence?: string;
  doc?: string;
  by: string;
  at?: string;
}
export const ARAHAN_CHANNELS = ['Rapat', 'Surat', 'Kunjungan lapangan', 'Lisan', 'Lainnya'];

/** Tambah tindak lanjut bersumber Arahan SKK: satu poin arahan = satu tindak lanjut; pembuat = pemberi tugas dan pemeriksa. */
export function addArahanFollowUp(s: Slice, a: ArahanInput): DecisionResult {
  const at = a.at ?? tlNow();
  if (!a.date) return bad('Pilih tanggal arahan.');
  if (a.date > at.slice(0, 10)) return bad('Tanggal arahan tidak boleh setelah hari ini.');
  if (!ARAHAN_CHANNELS.includes(a.channel)) return bad('Pilih cara penyampaian.');
  if (!a.giver.trim()) return bad('Tulis pemberi arahan.');
  if (a.giver.length > 120) return bad('Pemberi arahan maksimal 120 karakter.');
  const err = commonErr(a, at.slice(0, 10));
  if (err) return bad(err);
  const no = nextNumber('TL-SEN', list(s).map((f) => f.no));
  const fu: FollowUp = {
    no, incidentNo: '', sourceKind: 'arahan', source: 'arahan-skk', action: a.action.trim(), pic: a.pic, dueAt: dueFromDate(a.dueDate), status: 'belum-dimulai',
    createdBy: a.by, createdAt: at, expectedEvidence: a.expectedEvidence?.trim() || undefined, jenis: a.jenis, evidence: [], notes: [],
    arahan: { date: a.date, channel: a.channel, giver: a.giver.trim(), title: `Arahan SKK melalui ${a.channel.toLowerCase()}`, doc: a.doc },
    history: [stamp(at, a.by, `Membuat tindak lanjut dari arahan SKK dan menugaskan ke ${a.pic}.`)],
  };
  return { ok: true, state: { ...s, followUps: [fu, ...list(s)] } };
}
