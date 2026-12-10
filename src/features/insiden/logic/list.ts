import { ORG } from '@/services/mock/seed';
import { verifiedEntry } from '../components/detail/detailLogic';
import { KATEGORI_NAMES } from './kategori';
import { isEmptyMode } from '@/services/mock/demoMode';
import { remainingLabel } from '@/lib/deadline';
import { demoNow } from '@/services/mock/clock';
import { workingDaysBetween } from '@/lib/workdays';
import { CLOSED_AT, EXTRA_INCIDENTS } from '@/services/mock/seedExtra';
import { DEMO_USERS, isMaker, isSkk, type Role } from '@/lib/rbac';
import { STATUS_LABEL, type Incident } from '@/services/types';
import { SEV_LABEL } from '@/lib/severity';
import { formatDateShort } from '@/lib/format';
import type { FollowUp } from '@/services/types';
import { followUpTasks } from '@/features/tindak-lanjut/logic/tasks';
import { GROUP_MEMBERS } from '@/services/mock/workflow.handling';

const HOUR = 3_600_000;
const DAY = 86_400_000;
const now = () => new Date(demoNow()).getTime();

/**
 * Insiden dalam cakupan suatu peran, tanpa batas waktu. KKKS hanya melihat organisasinya; SKK melihat semua KKKS (tanpa draf dan
 * perlu perbaikan). Daftar Insiden desktop memotongnya dengan filter Periode kejadian (bawaan Semua waktu).
 */
export function scopedIncidents(all: Incident[], role: Role): Incident[] {
  const skk = isSkk(role);
  // Data demo Mulai kosong: tanpa insiden KKKS lain (EXTRA_INCIDENTS)
  const pool = skk && !isEmptyMode() ? [...all, ...EXTRA_INCIDENTS.filter((x) => !all.some((a) => a.no === x.no))] : all;
  return pool.filter((i) => {
    if (i.hiddenFor?.includes(role)) return false;
    if (i.status === 'digabung' || i.status === 'dibatalkan') return false;
    if (skk) return skkCanSee(i);
    // HAK-02: semua insiden di WK dalam cakupan pengguna, ditambah yang ia laporkan atau tangani di luar cakupan
    const u = DEMO_USERS[role];
    return i.org === ORG && (!u.scope || u.scope.includes(i.wk) || i.reporter === u.name || i.pic === u.name);
  });
}

/** INS-09 FR-INS-213/270: SKK hanya melihat insiden yang sudah disetujui (tanpa draf, perlu perbaikan, dan Menunggu pemeriksaan). */
export const skkCanSee = (i: Pick<Incident, 'status'>) => i.status !== 'draf' && i.status !== 'perlu-perbaikan' && i.status !== 'review-internal';

/** Insiden dalam cakupan peran, 30 hari terakhir (dipakai Tugas saya, hitungan lonceng, dan daftar mobile). */
export function visibleIncidents(all: Incident[], role: Role): Incident[] {
  const limit = now() - 30 * DAY;
  return scopedIncidents(all, role).filter((i) => new Date(i.occurredAt).getTime() >= limit);
}

export type TaskKind = 'draf' | 'perbaiki' | 'tangani' | 'periksa' | 'ganda' | 'tutup' | 'eskalasi' | 'tl-kerjakan' | 'tl-verifikasi' | 'tl-perpanjangan';

/** Jenis tugas yang menunggu peran ini pada sebuah insiden (null bila tidak ada). Satu-satunya sumber untuk daftar, Tugas saya, dan hitungan. */
export function taskKind(i: Incident, role: Role): TaskKind | null {
  const me = DEMO_USERS[role].name;
  if (role === 'pelapor') {
    if (i.status === 'draf' && i.reporter === me) return 'draf';
    if (i.status === 'perlu-perbaikan' && i.reporter === me) return 'perbaiki';
  }
  if ((role === 'pelapor' || role === 'pic') && i.status === 'dalam-penanganan' && i.pic === me) return 'tangani';
  if (role === 'pejabat') {
    if (i.status === 'review-internal') return i.possibleDuplicate ? 'ganda' : 'periksa';
    if (i.status === 'minta-ditutup') return 'tutup';
    if (i.status === 'dalam-penanganan' && i.escalated) return 'eskalasi';
  }
  return null;
}

/** Teks tindakan yang menunggu peran ini pada sebuah insiden ('' bila tidak ada). */
export function actionFor(i: Incident, role: Role): string {
  switch (taskKind(i, role)) {
    case 'draf':
      return 'Lanjutkan draf';
    case 'perbaiki':
      return 'Perbaiki laporan';
    case 'tangani':
      return i.handleDueAt ? `Tangani · tenggat ${formatDateShort(i.handleDueAt)}` : 'Tangani';
    case 'periksa':
    case 'ganda':
      return 'Periksa';
    case 'tutup':
      return 'Tinjau penutupan';
    case 'eskalasi':
      return 'Tinjau eskalasi';
    default:
      return '';
  }
}

/** Rute membuka baris: draf bagi maker membuka form langkah 1 mode Ubah (PA-03, I12s); non-maker membuka detail baca saja (ADJ-18). */
export function rowHref(i: Incident, role: Role): string {
  return i.status === 'draf' && isMaker(role) ? `/insiden/${i.no}/ubah` : `/insiden/${i.no}`;
}

export interface RowMenuItem {
  label: string;
  /** tujuan tautan; kosong bila aksi dijalankan di halaman daftar (Hapus draf) */
  to?: string;
  action?: 'hapus-draf';
  danger?: boolean;
}

/**
 * Menu ⋯ per baris (B-15; board Main-Aksi*, V11-Aksi*, P11-AksiAmbil). "Lihat detail" tidak dipakai karena klik baris membuka
 * detail, kecuali draf bagi non-maker (ADJ-18: menu hanya berisi Lihat). Baris tanpa aksi tidak punya ⋯. SKK tanpa ⋯.
 */
export function rowMenu(i: Incident, role: Role): RowMenuItem[] {
  if (isSkk(role)) return [];
  const me = DEMO_USERS[role].name;
  const mine = i.reporter === me;
  const out: RowMenuItem[] = [];
  if (i.status === 'draf') {
    if (!isMaker(role)) return [{ label: 'Lihat draf', to: `/insiden/${i.no}` }];
    out.push({ label: 'Lanjutkan draf', to: `/insiden/${i.no}/ubah` });
    if (mine) out.push({ label: 'Hapus draf', action: 'hapus-draf', danger: true });
    return out;
  }
  if (role === 'pejabat') {
    if (i.status === 'review-internal') out.push({ label: 'Periksa laporan', to: `/insiden/${i.no}/review` });
    if (i.status === 'dalam-penanganan') {
      out.push({ label: 'Ganti PIC', to: `/insiden/${i.no}?dialog=ganti-pic` }, { label: 'Ubah tenggat', to: `/insiden/${i.no}?dialog=tenggat` });
    }
    if (i.status === 'minta-ditutup') out.push({ label: 'Periksa penutupan', to: `/insiden/${i.no}` });
    if (i.status === 'ditutup') out.push({ label: 'Buka kembali', to: `/insiden/${i.no}?dialog=buka` });
    return out;
  }
  if (mine && i.status === 'review-internal') out.push({ label: 'Batalkan pengajuan', to: `/insiden/${i.no}?aksi=batalkan`, danger: true });
  if (mine && i.status === 'perlu-perbaikan' && isMaker(role)) {
    out.push({ label: 'Lihat catatan pemeriksa', to: `/insiden/${i.no}` }, { label: 'Perbaiki laporan', to: `/insiden/${i.no}/ubah` });
  }
  if (i.status === 'dalam-penanganan') {
    if (i.pic === me) out.push({ label: 'Tangani insiden', to: `/insiden/${i.no}/tangani` });
    else if (i.picKind === 'grup' && !i.handling?.takenBy && GROUP_MEMBERS.includes(me)) out.push({ label: 'Ambil alih penanganan', to: `/insiden/${i.no}` });
  }
  return out;
}

export interface QuickDef {
  key: string;
  label: string;
  test: (i: Incident) => boolean;
}

/** Pintasan per peran, mengikuti board Main (Pelapor), V11/P21 (Pejabat), P11 (PIC), I31 (SKK). */
export function quickFilters(role: Role): QuickDef[] {
  const me = DEMO_USERS[role].name;
  const all: QuickDef = { key: 'all', label: 'Semua', test: () => true };
  const act: QuickDef = { key: 'act', label: 'Perlu tindakan saya', test: (i) => !!actionFor(i, role) };
  const rep: QuickDef = { key: 'rep', label: 'Laporan saya', test: (i) => i.reporter === me };
  const mine: QuickDef = { key: 'pic', label: 'Ditangani saya', test: (i) => i.pic === me };
  if (role === 'pelapor' || role === 'pic' || role === 'pic-tl') return [all, act, mine, rep];
  if (role === 'pejabat') {
    return [
      all,
      act,
      rep,
      { key: 'late', label: 'Terlambat', test: (i) => !!i.late },
      { key: 'esc', label: 'Dieskalasi ke saya', test: (i) => !!i.escalated },
    ];
  }
  return [
    all,
    // INS-09 FR-INS-270 / K7: Darurat & Krisis · Mendesak · Dieskalasi (keadaan yang masih aktif)
    { key: 'fast', label: 'Darurat & Krisis', test: (i) => (i.keadaan === 'darurat' || i.keadaan === 'krisis') && !i.keadaanBerakhir },
    { key: 'mdk', label: 'Mendesak', test: (i) => i.keadaan === 'mendesak' && !i.keadaanBerakhir },
    { key: 'esc', label: 'Dieskalasi ke saya', test: (i) => !!i.escalated },
  ];
}

/** Pintasan awal: Pejabat (V11/P21) membuka "Perlu tindakan saya"; peran lain membuka "Semua" (HAK-02: Laporan saya dan Ditangani saya hanya filter tambahan). */
export const defaultQuick = (role: Role) => (role === 'pejabat' ? 'act' : 'all');

export type ListLayout = 'pelapor' | 'verifikasi' | 'penutupan' | 'pic' | 'skk';

/** Susunan kolom daftar. Pejabat memakai V11 (Batas pemeriksaan), atau P21 (PIC + Tenggat) setelah ada permintaan penutupan. */
export function listLayout(role: Role, rows: Incident[]): ListLayout {
  if (isSkk(role)) return 'skk';
  if (role === 'pic' || role === 'pic-tl') return 'pic';
  if (role === 'pejabat') return rows.some((i) => i.status === 'minta-ditutup') ? 'penutupan' : 'verifikasi';
  return 'pelapor';
}

/** Label dan kelas status; SKK melihat Menunggu pemeriksaan sebagai "Belum diperiksa" (I31). */
export function statusText(i: Incident, role: Role): { label: string; override: string | null } {
  if (isSkk(role) && i.status === 'review-internal') return { label: 'Belum diperiksa', override: 't-caution' };
  return { label: STATUS_LABEL[i.status], override: null };
}

const unit = (ms: number) => (ms < DAY ? `${Math.max(1, Math.round(ms / HOUR))} jam` : `${Math.floor(ms / DAY)} hari`);

/** Indikator batas pemeriksaan (V11): "Lewat 5 jam" atau "sisa 20 jam".
 *  P5 (paritas): logika batas tetap; bila lewat ≥ 1 hari kerja, label "Lewat {n} hari kerja" (board V11). */
export function verifyIndicator(iso: string): { late: boolean; text: string } {
  const d = new Date(iso).getTime() - now();
  if (d >= 0) return { late: false, text: `sisa ${unit(d)}` };
  const wd = workingDaysBetween(iso, demoNow());
  return { late: true, text: wd >= 1 ? `Lewat ${wd} hari kerja` : `Lewat ${unit(-d)}` };
}

/** Indikator tenggat penanganan (P11/P21): kelas `in-due ok|soon|late`. */
export function dueIndicator(iso: string): { cls: string; text: string } {
  const r = remainingLabel(iso);
  if (r.late) return { cls: 'in-due late', text: r.text };
  const soon = new Date(iso).getTime() - now() < DAY;
  return { cls: soon ? 'in-due soon' : 'in-due ok', text: r.text };
}

export const closedAtShort = (no: string) => (CLOSED_AT[no] ? formatDateShort(CLOSED_AT[no]) : '');

export interface Task {
  no: string;
  kind: TaskKind;
  title: string;
  desc: string;
  st: string;
  cls: string;
  module: string;
  kkks: string;
  wk: string;
  at: string;
  from: string;
  cta: string;
  href: string;
  old: boolean;
}

const sevTxt = (i: Incident) => (i.severity ? SEV_LABEL[i.severity] : '');
const timeOf = (iso: string) => iso.slice(11, 16);

/** Tugas dari satu insiden untuk peran ini, atau null. Isi mengikuti V10/P10/P20/T4. */
export function taskFor(i: Incident, role: Role, all: Incident[]): Task | null {
  const kind = taskKind(i, role);
  if (!kind) return null;
  const last = i.timeline?.[i.timeline.length - 1];
  let at = last?.at ?? i.occurredAt;
  let from = last ? `dari ${last.by}` : `dari ${i.reporter}`;
  const head = [i.no, sevTxt(i), i.category].filter(Boolean).join(' · ');
  const verifyLate = !!i.verifyDueAt && new Date(i.verifyDueAt).getTime() < now();
  let desc = head;
  let st = '';
  let cls = 't-info';
  let cta = 'Tinjau';
  let late = false;
  switch (kind) {
    case 'draf':
      desc = [i.no, 'Draf', i.category].join(' · ');
      st = 'Draf';
      cls = 't-draft';
      cta = 'Lanjutkan';
      from = 'dari Anda';
      break;
    case 'perbaiki':
      desc = `${head}${i.revisionReason ? ' · ' + i.revisionReason : ''}`;
      st = 'Perlu perbaikan';
      cls = 't-caution';
      cta = 'Perbaiki';
      break;
    case 'tangani': {
      const due = i.handleDueAt ? new Date(i.handleDueAt).getTime() - now() : null;
      late = !!i.late || (due !== null && due < 0);
      desc =
        due !== null && due < 0
          ? `${head} · tenggat penanganan terlewat ${unit(-due)}`
          : `${head}${i.handleDueAt ? ' · batas ' + formatDateShort(i.handleDueAt) : ''}`;
      st = late ? 'Lewat tenggat' : 'Dalam penanganan';
      cls = late ? 't-caution' : 't-info';
      cta = 'Tangani';
      // gladi 3 Des G2: "Masuk … dari" = Pejabat yang menyetujui (yang menugaskan PIC)
      {
        const v = verifiedEntry(i);
        const by = i.verifiedBy ?? v?.by;
        if (by) from = `dari ${by}`;
        const vat = i.verifiedAt ?? v?.at;
        if (vat) at = vat;
      }
      break;
    }
    case 'periksa':
      desc = verifyLate
        ? `${head} · batas periksa terlewat ${unit(now() - new Date(i.verifyDueAt!).getTime())}`
        : `${head}${i.verifyDueAt ? ` · batas ${formatDateShort(i.verifyDueAt)} ${timeOf(i.verifyDueAt)}` : ''}`;
      st = verifyLate ? 'Lewat batas' : 'Menunggu pemeriksaan';
      cls = 't-caution';
      cta = 'Periksa';
      late = verifyLate;
      break;
    case 'ganda': {
      const twin = all.find((x) => x.no !== i.no && x.status === 'review-internal' && x.area === i.area && x.category === i.category);
      desc = [i.no, sevTxt(i), twin ? `kemungkinan ganda dengan ${twin.no}` : 'kemungkinan ganda'].filter(Boolean).join(' · ');
      st = 'Kemungkinan ganda';
      break;
    }
    case 'tutup': {
      desc = `${head}${i.pic ? ' · diajukan ' + i.pic : ''}`;
      st = 'Menunggu penutupan';
      // G2: Menunggu penutupan → dari PIC yang mengajukan
      const c = i.handling?.closure;
      const by = c?.requestedBy ?? i.pic;
      if (by) from = `dari ${by}`;
      if (c?.requestedAt) at = c.requestedAt;
      break;
    }
    case 'eskalasi': {
      const over = i.handleDueAt ? now() - new Date(i.handleDueAt).getTime() : 0;
      desc = `${head}${over > 0 ? ' · tenggat penanganan terlewat ' + unit(over) : ''}`;
      st = 'Dieskalasi';
      cls = 't-caution';
      if (i.handleDueAt) at = i.handleDueAt;
      from = 'dari sistem';
      late = true;
      break;
    }
  }
  const old = late || now() - new Date(at).getTime() > DAY;
  return {
    no: i.no, kind, title: i.title, desc, st, cls, module: 'Insiden', kkks: i.org, wk: i.wk, at, from, cta, old,
    href: kind === 'draf' ? `/insiden/${i.no}/ubah` : `/insiden/${i.no}`,
  };
}

/** Daftar Tugas saya, paling lama menunggu di atas (V10, T4). Tugas modul lain (mis. Pre-WP&B) tidak ada di store. */
export function tasksFor(all: Incident[], role: Role, followUps: FollowUp[] = []): Task[] {
  return [
    ...visibleIncidents(all, role)
      .map((i) => taskFor(i, role, all))
      .filter((t): t is Task => t !== null),
    ...followUpTasks(followUps, all, role),
  ].sort((a, b) => a.at.localeCompare(b.at));
}

/** Hitungan "Tugas saya" (lonceng dan sidebar) = jumlah baris halaman Tugas saya. */
export function taskCount(all: Incident[], role: Role, followUps: FollowUp[] = []): number {
  return tasksFor(all, role, followUps).length;
}

export const STATUS_OPTIONS = ['draf', 'review-internal', 'perlu-perbaikan', 'dalam-penanganan', 'minta-ditutup', 'ditutup', 'dibatalkan'] as const;
export const statusLabel = (s: Incident['status']) => STATUS_LABEL[s];
export const sevLabel = (s: Incident['severity']) => (s ? SEV_LABEL[s] : '');

/** Kategori filter (ADJ2-01, urut abjad, Lainnya terakhir). */
export const KATEGORI_OPTIONS = KATEGORI_NAMES;
