// Transisi penanganan oleh PIC (board P12, P14, P15, P16, P17, PS6). Fungsi murni gaya workflow.ts.
import { akhiriKeadaan, touchKeadaanUpdate } from './workflow.keadaan';
import { keadaanAktif } from '@/features/insiden/logic/keadaan';
import { demoNow } from '@/services/mock/clock';
import { LEGAL_STATUS_LABEL, type LegalProcess, type LegalStatus } from '../types';
import type { Closure, DemoState, HandlingData, Incident } from '../types';
import { isHighOrCritical, type Severity } from '@/lib/severity';
import type { DecisionResult } from './workflow';


type Slice = Pick<DemoState, 'incidents' | 'kerawanan' | 'config'>;

/** Anggota Tim Pengamanan ADR Area 2 (data demo, selaras PIC_GROUPS "4 anggota"). */
export const GROUP_NAME = 'Tim Pengamanan ADR Area 2';
export const GROUP_MEMBERS = ['Andi Pratama', 'Dedi Kurniawan', 'Joko Susilo', 'Rina Wijaya'];

export const MSG_NOT_HANDLING = 'Insiden tidak sedang dalam penanganan.';
export const MAX_NOTE = 1000;
export const MAX_ESCALATION_REASON = 500;

const find = (s: Slice, no: string) => s.incidents.find((i) => i.no === no);
const put = (s: Slice, i: Incident): Slice => ({ ...s, incidents: s.incidents.map((x) => (x.no === i.no ? i : x)) });
const stamp = (by: string, text: string) => ({ at: demoNow(), by, text });
export const handlingOf = (i: Incident): HandlingData => i.handling ?? { notes: [], directives: [] };
export const emptyClosure = (): Closure => ({
  partners: [], casualtiesFinal: {}, lossFinalIdr: null, opsHoursFinal: null, cause: '', actions: '', outcome: '',
});

/** Satu sumber teks Ringkasan penanganan: `actions` (form PIC); `summary`/`outcome` hanya untuk data seed lama. */
export const closureSummary = (c: Closure | undefined): string => (c?.actions || c?.summary || c?.outcome || '').trim();

/** Kelengkapan 6 isian wajib data penutupan; dipakai semua layar (PIC, Pejabat, SKK, dialog Tutup). */
export function closureCompleteness(i: Incident): { done: number; total: number; missing: string[]; complete: boolean } {
  const c = i.handling?.closure;
  const missing = closureMissing(c, i.severity).map((m) => m.label);
  const total = closureTotal(i.severity);
  return { done: total - missing.length, total, missing, complete: missing.length === 0 };
}

/**
 * 6 isian wajib data penutupan (keputusan 19 Nov, INS-03 Tabel F-2): Ringkasan, Tim terlibat, Penyebab utama, Bukti, Hasil pengamanan,
 * dan Penjelasan penyebab (wajib bila keparahan Tinggi/Kritis, `when`). Satu sumber untuk progres, validasi PS6, Ajukan penutupan,
 * dan Kesiapan penutupan di layar Pejabat/SKK. Board P16 masih "5 dari 5" (ASSUMPTIONS A153).
 */
export const CLOSURE_REQUIRED: { key: string; label: string; ok: (c: Closure, sev?: Severity | null) => boolean; when?: (sev?: Severity | null) => boolean }[] = [
  { key: 'actions', label: 'Ringkasan penanganan', ok: (c) => closureSummary(c).length > 0 },
  { key: 'partners', label: 'Tim terlibat', ok: (c) => c.partners.length > 0 },
  { key: 'cause', label: 'Penyebab utama', ok: (c) => c.cause.trim().length > 0 },
  { key: 'causeDetail', label: 'Penjelasan penyebab', ok: (c) => !!c.causeDetail?.trim(), when: (sev) => isHighOrCritical(sev) },
  { key: 'evidence', label: 'Bukti penyelesaian', ok: (c) => (c.evidence?.length ?? 0) > 0 },
  { key: 'result', label: 'Hasil pengamanan', ok: (c) => !!c.result },
];
/** Isian wajib yang berlaku untuk keparahan ini (Penjelasan penyebab hanya Tinggi/Kritis). */
export const closureRequired = (sev?: Severity | null) => CLOSURE_REQUIRED.filter((r) => !r.when || r.when(sev));
export const closureTotal = (sev?: Severity | null) => closureRequired(sev).length;
export const closureMissing = (c: Closure | undefined, sev?: Severity | null) => closureRequired(sev).filter((r) => !r.ok(c ?? emptyClosure(), sev));
export const closureDone = (c: Closure | undefined, sev?: Severity | null) => closureTotal(sev) - closureMissing(c, sev).length;
/** Penjelasan penyebab wajib (ADJ-14): keparahan Tinggi atau Kritis. */
export const causeDetailRequired = (sev?: Severity | null) => isHighOrCritical(sev);

const working = (i?: Incident): string | null =>
  !i ? 'Insiden tidak ditemukan.' : i.status !== 'dalam-penanganan' ? MSG_NOT_HANDLING : null;

const withHandling = (i: Incident, patch: Partial<HandlingData>): HandlingData => ({ ...handlingOf(i), ...patch });

/** Simpan catatan: menambah `handling.notes` dan satu entri timeline. */
export function saveNote(s: Slice, no: string, by: string, text: string): DecisionResult {
  const i = find(s, no);
  const bad = working(i);
  if (bad || !i) return { ok: false, reason: bad ?? '' };
  const t = text.trim();
  if (!t) return { ok: false, reason: 'Tulis catatan dulu.' };
  if (t.length > MAX_NOTE) return { ok: false, reason: `Catatan maksimal ${MAX_NOTE} karakter.` };
  const h = handlingOf(i);
  return {
    ok: true,
    state: put(s, {
      ...i,
      handling: withHandling(i, { notes: [...h.notes, stamp(by, t)] }),
      // INS-09: catatan saat keadaan aktif = update keadaan (ASSUMPTIONS)
      ...touchKeadaanUpdate(i, s.config),
      timeline: [...(i.timeline ?? []), stamp(by, 'Menambah catatan penanganan.')],
    }),
  };
}

/** Ambil alih (PIC grup): anggota pertama menjadi PIC; anggota lain hanya melihat. */
export function takeOver(s: Slice, no: string, by: string): DecisionResult {
  const i = find(s, no);
  const bad = working(i);
  if (bad || !i) return { ok: false, reason: bad ?? '' };
  if (i.picKind !== 'grup') return { ok: false, reason: 'Insiden ini tidak ditangani grup.' };
  if (!GROUP_MEMBERS.includes(by)) return { ok: false, reason: 'Hanya anggota grup yang bisa mengambil alih.' };
  const taken = handlingOf(i).takenBy;
  if (taken) return { ok: false, reason: `Sudah diambil alih ${taken}.` };
  return {
    ok: true,
    state: put(s, {
      ...i,
      handling: withHandling(i, { takenBy: by }),
      timeline: [...(i.timeline ?? []), stamp(by, `Mengambil alih penanganan dari ${i.pic ?? GROUP_NAME}.`)],
    }),
  };
}

export interface EscalateInput {
  to: 'pejabat' | 'skk';
  name: string;
  reason: string;
}

/** Eskalasi manual (P15): alasan wajib; insiden tetap ditangani PIC dan diberi tag Dieskalasi. */
export function escalate(s: Slice, no: string, by: string, a: EscalateInput): DecisionResult {
  const i = find(s, no);
  const bad = working(i);
  if (bad || !i) return { ok: false, reason: bad ?? '' };
  const reason = a.reason.trim();
  if (!reason) return { ok: false, reason: 'Alasan eskalasi wajib diisi.' };
  if (reason.length > MAX_ESCALATION_REASON) return { ok: false, reason: `Alasan maksimal ${MAX_ESCALATION_REASON} karakter.` };
  if (!a.name.trim()) return { ok: false, reason: 'Pilih nama penerima eskalasi.' };
  return {
    ok: true,
    state: put(s, {
      ...i,
      escalated: true,
      handling: withHandling(i, { escalatedTo: a.to, escalatedName: a.name, escalationReason: reason }),
      timeline: [...(i.timeline ?? []), stamp(by, `Eskalasi ke ${a.name}. ${reason}`)],
    }),
  };
}

/** Simpan draf data penutupan (dipanggil tiap perubahan isian). Tidak mengubah status. */
export function saveClosure(s: Slice, no: string, _by: string, patch: Partial<Closure>): DecisionResult {
  const i = find(s, no);
  const bad = working(i);
  if (bad || !i) return { ok: false, reason: bad ?? '' };
  const closure: Closure = { ...emptyClosure(), ...handlingOf(i).closure, ...patch };
  return { ok: true, state: put(s, { ...i, handling: withHandling(i, { closure }) }) };
}

/** Minta ditutup (P16 → P17): hanya bila 6 isian wajib lengkap; selain itu galat (PS6). */
export function requestClosure(s: Slice, no: string, by: string, reviewers?: string[] | null): DecisionResult {
  const i = find(s, no);
  const bad = working(i);
  if (bad || !i) return { ok: false, reason: bad ?? '' };
  const closure = handlingOf(i).closure;
  const missing = closureMissing(closure, i.severity);
  if (missing.length) return { ok: false, reason: `Lengkapi ${missing.map((m) => m.label).join(', ')} sebelum menutup insiden.` };
  // Dampak akhir (keputusan Mino 3 Des): kerugian dan kondisi operasi tidak boleh Belum diketahui saat mengajukan penutupan
  if (i.detail?.lossUnknown || i.detail?.opsUnknown) return { ok: false, reason: 'Kerugian dan kondisi operasi di Dampak akhir tidak boleh Belum diketahui saat mengajukan penutupan.' };
  // ADJ-12: Produksi hilang "Ada" wajib sumber angka dan minimal 1 dokumen
  const lpo = closure?.lpo;
  if (lpo?.choice === 'ada' && (!lpo.source?.trim() || !lpo.files?.length)) return { ok: false, reason: 'Lengkapi Sumber angka dan Dokumen pendukung Produksi hilang sebelum menutup insiden.' };
  // INS-09 FR-INS-250: keadaan aktif diakhiri pada waktu yang diisi saat penutupan diajukan
  let base = i;
  if (keadaanAktif(i)) {
    if (!closure?.keadaanBerakhirAt || !closure.keadaanKeterangan?.trim()) return { ok: false, reason: 'Isi Keadaan berakhir pada dan Keterangan sebelum mengajukan penutupan.' };
    const r = akhiriKeadaan(s, no, by, closure.keadaanBerakhirAt.slice(0, 16), closure.keadaanKeterangan);
    if (!r.ok) return r;
    base = r.state.incidents.find((x) => x.no === no)!;
  }
  const next: Closure = { ...(closure as Closure), requestedAt: demoNow(), returnReason: undefined, reviewers: reviewers ?? null };
  return {
    ok: true,
    state: put(s, {
      ...base,
      status: 'minta-ditutup',
      handling: withHandling(i, { closure: next }),
      timeline: [...(base.timeline ?? []), stamp(by, 'Mengajukan penutupan.')],
    }),
  };
}

/** Tanggapi saran langkah dari pemeriksa: 'done' (Jadikan tindak lanjut), 'ignored' (Abaikan), null (Batalkan). */
export function respondStep(s: Slice, no: string, step: string, as: 'done' | 'ignored' | null, tlNo?: string): DecisionResult {
  const i = find(s, no);
  const bad = working(i);
  if (bad || !i) return { ok: false, reason: bad ?? '' };
  const h = handlingOf(i);
  const rest = (l?: string[]) => (l ?? []).filter((x) => x !== step);
  return {
    ok: true,
    state: put(s, {
      ...i,
      handling: withHandling(i, {
        stepsDone: as === 'done' ? [...rest(h.stepsDone), step] : rest(h.stepsDone),
        stepsIgnored: as === 'ignored' ? [...rest(h.stepsIgnored), step] : rest(h.stepsIgnored),
        stepsTl: tlNo ? { ...h.stepsTl, [step]: tlNo } : h.stepsTl,
      }),
    }),
  };
}

/** F1: waktu operasi pulih tidak boleh sebelum waktu kejadian atau setelah jam demo; galat atau null. */
export function restoredAtError(restoredAt: string | undefined, occurredAt: string, now: string = demoNow()): string | null {
  if (!restoredAt) return null;
  if (restoredAt < occurredAt.slice(0, 16)) return 'Waktu pulih tidak boleh sebelum waktu kejadian.';
  if (restoredAt > now.slice(0, 16)) return 'Waktu pulih tidak boleh setelah waktu sekarang.';
  return null;
}

export const MAX_LP = 50;

/** Perbarui proses hukum (FR-INS-57a): PIC atau Pejabat, tanpa batas waktu, insiden Dalam penanganan sampai Ditutup. Hanya status dan nomor LP yang berubah. */
export function updateLegalProcess(s: Slice, no: string, by: string, patch: { status: LegalStatus; lpNo?: string }): DecisionResult {
  const i = find(s, no);
  if (!i) return { ok: false, reason: 'Insiden tidak ditemukan.' };
  if (!i.handling?.closure) return { ok: false, reason: 'Data penutupan belum ada.' };
  if (patch.lpNo && patch.lpNo.length > MAX_LP) return { ok: false, reason: `Nomor laporan polisi maksimal ${MAX_LP} karakter.` };
  const c = i.handling.closure;
  const before = c.legal?.status;
  const lpNo = patch.status === 'tidak-diproses' ? undefined : patch.lpNo?.trim() || undefined;
  const legal: LegalProcess = { status: patch.status, lpNo, updatedAt: demoNow(), updatedBy: by };
  const from = before ? LEGAL_STATUS_LABEL[before] : 'Belum diisi';
  return {
    ok: true,
    state: put(s, {
      ...i,
      handling: { ...i.handling, closure: { ...c, legal } },
      timeline: [...(i.timeline ?? []), stamp(by, `Proses hukum diperbarui: ${from} → ${LEGAL_STATUS_LABEL[patch.status]}`)],
    }),
  };
}
