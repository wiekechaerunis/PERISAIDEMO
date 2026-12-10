// Notifikasi lonceng dari modul Tindak lanjut (TLJ-01 §8 N3, E10–E14, E19; FR-TL-10, 26, 28, 30, 31). Diturunkan dari data TL,
// jadi TL baru ikut memicunya. Tidak dikirim selama Menunggu pemeriksaan (pengingat/eskalasi terlambat) dan berhenti saat final.
import type { FollowUp } from '@/services/types';
import { DEMO_USERS, isSkk, type Role } from '@/lib/rbac';
import { formatDate } from '@/lib/format';
import { tlNow, workingDaysBetween } from '@/services/mock/workflow.followup';
import { deadlineOf, isWorkable } from './followups';

export interface TlNotif { id: string; title: string; body: string; href: string; at: string }
/** Batas pengingat pemeriksaan (Konfigurasi Modul, bawaan 3 hari kerja; FR-TL-26). */
export const REVIEW_REMINDER_DAYS = 3;
/** Eskalasi ke pemberi tugas saat terlambat 3 hari kerja (FR-TL-28). */
export const ESCALATE_DAYS = 3;

export function tlNotifsFor(role: Role, fus: FollowUp[]): TlNotif[] {
  if (isSkk(role)) return [];
  const me = DEMO_USERS[role].name;
  const now = tlNow();
  const out: TlNotif[] = [];
  for (const f of fus) {
    const href = `/tindak-lanjut/${f.no}`;
    const d = deadlineOf(f);
    if (f.pic === me) {
      const reassigned = [...f.history].reverse().find((h) => h.text.startsWith('Mengganti PIC') && h.text.includes(` ke ${me}.`));
      if (reassigned && isWorkable(f)) out.push({ id: `tl-alih-${f.no}-${reassigned.at}`, title: `Tindak lanjut dialihkan ke Anda: ${f.no}`, body: `${f.action} · dari ${reassigned.by}`, href, at: reassigned.at });
      else if (f.status === 'belum-dimulai' && f.createdBy !== me) out.push({ id: `tl-baru-${f.no}`, title: `Tindak lanjut baru: ${f.no}`, body: `${f.action} · tenggat ${formatDate(f.dueAt)} · dari ${f.createdBy}`, href, at: f.createdAt });
      if (d && !d.frozen && isWorkable(f)) {
        if (d.late) out.push({ id: `tl-telat-${f.no}-${f.dueAt}`, title: `Tindak lanjut terlambat ${-d.n} hari: ${f.no}`, body: f.action, href, at: `${f.dueAt.slice(0, 10)}T17:00:00` });
        else if (d.soon) out.push({ id: `tl-ingat-${f.no}-${f.dueAt}`, title: `Tenggat ${f.no} ${d.n === 0 ? 'hari ini' : `${d.n} hari lagi`}`, body: f.action, href, at: now });
      }
      if (f.status === 'dikembalikan' && f.returnedAt) out.push({ id: `tl-kembali-${f.no}-${f.returnedAt}`, title: `Tindak lanjut dikembalikan: ${f.no}`, body: `${f.returnedBy}: ${f.returnReason ?? ''}`, href, at: f.returnedAt });
      if (f.status === 'selesai' && f.verifiedAt && f.verifiedBy !== me) out.push({ id: `tl-selesai-${f.no}`, title: `Tindak lanjut disetujui: ${f.no}`, body: `Diperiksa selesai oleh ${f.verifiedBy}`, href, at: f.verifiedAt });
      if (f.ext && (f.ext.status === 'disetujui' || f.ext.status === 'ditolak') && f.ext.decidedAt && f.ext.decidedBy !== me)
        out.push({ id: `tl-ext-hasil-${f.no}-${f.ext.decidedAt}`, title: `Perpanjangan ${f.ext.status}: ${f.no}`, body: f.ext.status === 'disetujui' ? `Tenggat menjadi ${formatDate(f.ext.approvedDate ?? f.ext.date)}` : f.ext.note ?? '', href, at: f.ext.decidedAt });
    }
    if (f.createdBy === me && f.pic !== me) {
      if (f.status === 'menunggu-pemeriksaan' && f.submittedAt) {
        out.push({ id: `tl-ajukan-${f.no}-${f.submittedAt}`, title: `${f.pic} mengajukan selesai: ${f.no}`, body: f.action, href, at: f.submittedAt });
        const wait = workingDaysBetween(f.submittedAt, now);
        if (wait >= REVIEW_REMINDER_DAYS) out.push({ id: `tl-periksa-${f.no}-${f.submittedAt}`, title: `Pengingat pemeriksaan: ${f.no}`, body: `Menunggu pemeriksaan Anda ${wait} hari kerja.`, href, at: now });
      }
      if (f.ext?.status === 'menunggu') out.push({ id: `tl-ext-${f.no}-${f.ext.at}`, title: `${f.pic} meminta perpanjangan: ${f.no}`, body: `Ke ${formatDate(f.ext.date)} · ${f.ext.reason}`, href, at: f.ext.at });
      if (d && !d.frozen && isWorkable(f) && -d.n >= ESCALATE_DAYS) out.push({ id: `tl-eskalasi-${f.no}-${f.dueAt}`, title: `Eskalasi: ${f.no} terlambat ${-d.n} hari kerja`, body: `${f.action} · PIC ${f.pic}`, href, at: now });
    }
  }
  return out;
}
