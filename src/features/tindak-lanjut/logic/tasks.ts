// Tugas saya dari modul Tindak lanjut (TLJ-01 TL-K5; FR-TL-26, 30): PIC mengerjakan, pemberi tugas memeriksa dan memutus perpanjangan.
// "PIC tindak lanjut nonaktif" dan "Pemberi tugas nonaktif" belum tampil: persona demo tidak punya pengguna nonaktif (catatan P1).
import { demoNow } from '@/services/mock/clock';
import type { FollowUp, Incident } from '@/services/types';
import { DEMO_USERS, isSkk, type Role } from '@/lib/rbac';
import { ORG } from '@/services/mock/seed';
import { tlNow, verifierOf, workingDaysBetween } from '@/services/mock/workflow.followup';
import { formatDateShort } from '@/lib/format';
import type { Task } from '@/features/insiden/logic/list';
import { isWorkable, lowerFirst, sourceId } from './followups';

const DAY = 86_400_000;

/** Tugas TL untuk peran ini. Hitungan sidebar/lonceng memakai daftar yang sama dengan halaman Tugas saya. */
export function followUpTasks(fus: FollowUp[], incidents: Incident[], role: Role): Task[] {
  if (isSkk(role)) return [];
  const me = DEMO_USERS[role].name;
  const out: Task[] = [];
  const old = (at: string) => new Date(demoNow()).getTime() - new Date(at).getTime() > DAY;
  for (const f of fus) {
    const inc = incidents.find((i) => i.no === f.incidentNo);
    const base = { no: f.no, title: f.action, module: 'Tindak lanjut', kkks: inc?.org ?? ORG, wk: inc?.wk ?? '', href: `/tindak-lanjut/${f.no}` };
    const batas = formatDateShort(f.dueAt);
    if (f.pic === me && isWorkable(f)) {
      const back = f.status === 'dikembalikan';
      const at = (back ? f.returnedAt : f.createdAt) ?? f.createdAt;
      out.push({
        ...base, kind: 'tl-kerjakan', at, cta: 'Kerjakan', st: back ? 'Dikembalikan' : 'Perlu dikerjakan', cls: back ? 't-caution' : 't-info',
        desc: back && f.returnReason ? `${f.no} · ${sourceId(f)} · ${lowerFirst(f.returnReason)}` : `${f.no} · ${sourceId(f)} · batas ${batas}`,
        from: `dari ${(back ? f.returnedBy : f.createdBy) ?? f.createdBy}`, old: back || old(at),
      });
    }
    if (f.status === 'menunggu-verifikasi' && verifierOf(f, inc) === me) {
      const at = f.submittedAt ?? f.createdAt;
      const wait = Math.max(0, workingDaysBetween(at, tlNow()));
      out.push({
        ...base, kind: 'tl-verifikasi', at, cta: 'Periksa', st: 'Periksa tindak lanjut', cls: 't-caution',
        desc: `${f.no} · ${sourceId(f)} · diajukan selesai · menunggu ${wait} hari kerja`, from: `dari ${f.pic}`, old: old(at),
      });
    }
    if (f.ext?.status === 'menunggu' && f.createdBy === me && isWorkable(f)) {
      out.push({
        ...base, kind: 'tl-perpanjangan', at: f.ext.at, cta: 'Putuskan', st: 'Perpanjangan tenggat', cls: 't-caution',
        desc: `${f.no} · minta tenggat ${formatDateShort(f.ext.date)} · ${lowerFirst(f.ext.reason)}`, from: `dari ${f.pic}`, old: old(f.ext.at),
      });
    }
  }
  return out;
}
