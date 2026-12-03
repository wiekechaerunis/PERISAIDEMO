// Alat demo (3 Des 2026): penanda "Berikutnya" di menu peran, supaya PM tahu peran mana yang bertindak berikutnya.
// Bukan fitur produk (ASSUMPTIONS A148). Dihitung dari insiden yang sedang dibuka atau terakhir diubah.
import { DEMO_USERS, type Role } from '@/lib/rbac';
import { isHighOrCritical } from '@/lib/severity';
import type { FollowUp, Incident } from '@/services/types';
import { isPicOf } from './handling';

export interface TurnMark {
  /** next = giliran bertindak (tag info "Berikutnya"); notified = hanya diberi tahu (tag netral "Diberi tahu") */
  kind: 'next' | 'notified';
  text: string;
}
export type TurnMarks = Partial<Record<Role, TurnMark>>;

const ROLES = Object.keys(DEMO_USERS) as Role[];
const roleOf = (name: string | null | undefined): Role | undefined => ROLES.find((r) => DEMO_USERS[r].name === name);
const SARI = DEMO_USERS.pejabat.name;
const isFinalFu = (f: FollowUp) => f.status === 'selesai' || f.status === 'dibatalkan';

export function turnMarks(i: Incident | undefined, followUps: FollowUp[]): TurnMarks {
  const m: TurnMarks = {};
  if (!i) return m;
  const next = (r: Role | undefined, text: string) => { if (r && !m[r]) m[r] = { kind: 'next', text }; };
  const picRoles = ROLES.filter((r) => isPicOf(i, r));
  // Tindak lanjut insiden yang sudah disetujui (gladi 3 Des): diajukan selesai → PIC insiden memeriksa; Belum dimulai/Dikerjakan → PIC TL. Didahulukan: lebih spesifik dari "Tangani".
  if (['dalam-penanganan', 'minta-ditutup', 'ditutup'].includes(i.status)) {
    const fus = followUps.filter((f) => f.incidentNo === i.no && !isFinalFu(f));
    for (const f of fus) if (f.status === 'menunggu-verifikasi') picRoles.forEach((r) => next(r, `Periksa TL ${f.no}`));
    for (const f of fus) if (f.status !== 'menunggu-verifikasi') next(roleOf(f.pic), `Kerjakan ${f.no}`);
  }
  switch (i.status) {
    case 'draf':
      next(roleOf(i.reporter), `Lanjutkan draf ${i.no}`);
      break;
    case 'review-internal':
      if (!i.reviewers || i.reviewers.includes(SARI)) next('pejabat', `Periksa ${i.no}`);
      if (isHighOrCritical(i.severity) || i.skkNotified) m.pengawas = { kind: 'notified', text: `Lihat ${i.no} · belum diperiksa` };
      break;
    case 'perlu-perbaikan':
      next(roleOf(i.reporter), `Perbaiki ${i.no}`);
      break;
    case 'dalam-penanganan':
      picRoles.forEach((r) => next(r, `Tangani ${i.no}`));
      break;
    case 'minta-ditutup': {
      // Disetujui oleh (modal Ajukan penutupan): null = semua Pejabat Berwenang
      const rv = i.handling?.closure?.reviewers;
      if (!rv || rv.includes(SARI)) next('pejabat', `Periksa penutupan ${i.no}`);
      break;
    }
    default:
      break;
  }
  return m;
}
