// Lonceng notifikasi in-app (demo 4 Des 2026, P0-4 dan P1-4). Notifikasi diturunkan dari data insiden, jadi insiden baru
// ikut memicunya, bukan hanya seed:
// - Pengawas SKK: insiden Tinggi/Kritis yang sudah disetujui Pejabat (INS-ADJ2 "tidak butuh adjustment", INS-08 DL-261).
// - Pengawas SKK (gladi 3 Des G1): laporan Tinggi/Kritis yang baru diajukan (jalur cepat, belum diperiksa KKKS), dan keparahan yang naik
//   menjadi Tinggi/Kritis selama penanganan (Dampak akhir).
// - Pejabat Berwenang: keparahan berubah selama penanganan (naik langsung berlaku; turun menunggu konfirmasi).
// - PIC: pengingat "Perbarui perkembangan insiden" (EI19, ADJ2-07 usulan) untuk seed INS-SEN-2026-0002.
// PRODUKSI: notifikasi dari layanan notifikasi; status dibaca per pengguna.
import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { useDemoStore } from '@/services/mock/store';
import { DEMO_USERS, type Role } from '@/lib/rbac';
import { SEV_LABEL, isHighOrCritical } from '@/lib/severity';
import { submittedAt } from '@/features/insiden/logic/late';
import type { Incident } from '@/services/types';
import { Icon } from '../ui/Icon';
import { tlNotifsFor } from '@/features/tindak-lanjut/logic/notifs';
import { useFollowUps } from '@/features/tindak-lanjut/logic/useFollowUps';

export interface NotifItem {
  id: string;
  title: string;
  body: string;
  href: string;
  at: string;
}

const COUNTED = ['dalam-penanganan', 'minta-ditutup', 'ditutup'];
export const PERKEMBANGAN_NO = 'INS-SEN-2026-0002';

export function notifsFor(role: Role, incidents: Incident[]): NotifItem[] {
  const out: NotifItem[] = [];
  if (role === 'pengawas' || role === 'pimpinan') {
    // jalur cepat: laporan Tinggi/Kritis yang baru diajukan, belum diperiksa KKKS
    incidents
      .filter((i) => i.status === 'review-internal' && (isHighOrCritical(i.severity) || i.skkNotified))
      .forEach((i) => out.push({
        id: `skk-baru-${i.no}`,
        title: `${i.no} · ${i.title} · ${i.severity ? SEV_LABEL[i.severity] : '—'} · belum diperiksa KKKS`,
        body: i.org,
        href: `/insiden/${i.no}`,
        at: submittedAt(i) ?? i.occurredAt,
      }));
    // keparahan naik ke Tinggi/Kritis selama penanganan
    incidents
      .filter((i) => i.levelChange?.dir === 'up' && isHighOrCritical(i.levelChange.to) && !isHighOrCritical(i.levelChange.from))
      .forEach((i) => out.push({
        id: `skk-naik-${i.no}-${i.levelChange!.at}`,
        title: `Keparahan naik ke ${SEV_LABEL[i.levelChange!.to]}: ${i.no}`,
        body: `${i.title} · ${i.org}`,
        href: `/insiden/${i.no}`,
        at: i.levelChange!.at,
      }));
    incidents
      .filter((i) => i.skkNotified && (i.severity === 'tinggi' || i.severity === 'kritis') && COUNTED.includes(i.status))
      .forEach((i) => out.push({
        id: `skk-${i.no}`,
        title: `Insiden ${SEV_LABEL[i.severity!]} disetujui: ${i.no}`,
        body: `${i.title} · ${i.org}`,
        href: `/insiden/${i.no}`,
        at: i.verifiedAt ?? i.occurredAt,
      }));
  }
  if (role === 'pejabat') {
    incidents
      .filter((i) => i.levelChange && i.status === 'dalam-penanganan')
      .forEach((i) => {
        const lc = i.levelChange!;
        out.push({
          id: `pjb-lv-${i.no}-${lc.at}`,
          title: lc.dir === 'up' ? `Keparahan ${i.no} naik ke ${SEV_LABEL[lc.to]}` : `Keparahan ${i.no} turun ke ${SEV_LABEL[lc.to]} · menunggu konfirmasi`,
          body: `Diperbarui ${lc.by} di Dampak akhir · ${i.title}`,
          href: `/insiden/${i.no}`,
          at: lc.at,
        });
      });
  }
  if (role === 'pic') {
    const i = incidents.find((x) => x.no === PERKEMBANGAN_NO && x.status === 'dalam-penanganan');
    if (i) out.push({ id: `pkb-${i.no}`, title: 'Perbarui perkembangan insiden', body: `${i.no} · ${i.title}. Sudah 3 hari kerja tanpa catatan baru.`, href: `/insiden/${i.no}/tangani`, at: '2026-10-30T08:00:00' });
  }
  return out.sort((a, b) => b.at.localeCompare(a.at));
}

/** Tombol lonceng + panel notifikasi. `tasks` = hitungan Tugas saya yang sudah tampil di lonceng sebelumnya. */
export function NotifBell({ tasks = 0, className = 'p-ibtn ghost p-bell', size = 20 }: { tasks?: number; className?: string; size?: number }) {
  const role = useDemoStore((s) => s.role);
  const incidents = useDemoStore((s) => s.incidents);
  const read = useDemoStore((s) => s.notifRead) ?? [];
  const markRead = useDemoStore((s) => s.markNotifRead);
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  // TLJ-01 v1.5: notifikasi tindak lanjut (N3, E10–E14, E19) ikut di lonceng yang sama.
  const fus = useFollowUps();
  const items = [...notifsFor(role, incidents), ...tlNotifsFor(role, fus)].sort((a, b) => b.at.localeCompare(a.at));
  const unread = items.filter((n) => !read.includes(n.id)).length;
  const count = tasks + unread;
  useEffect(() => {
    if (!open) return;
    const close = (e: MouseEvent) => { if (!ref.current?.contains(e.target as Node)) setOpen(false); };
    const esc = (e: KeyboardEvent) => { if (e.key === 'Escape') setOpen(false); };
    document.addEventListener('mousedown', close);
    document.addEventListener('keydown', esc);
    return () => { document.removeEventListener('mousedown', close); document.removeEventListener('keydown', esc); };
  }, [open]);
  return (
    <div ref={ref} style={{ position: 'relative' }}>
      <button type="button" className={className} aria-label={count ? `Notifikasi, ${count} belum dibaca` : 'Notifikasi'} aria-expanded={open} aria-haspopup="dialog" onClick={() => setOpen(!open)}>
        <Icon name="bell" size={size} />
        {count > 0 && <span className="p-count">{count}</span>}
      </button>
      {open && (
        <div className="p-pop notif-pop" role="dialog" aria-label="Notifikasi">
          <div className="notif-hd">Notifikasi · {DEMO_USERS[role].name}</div>
          {items.length === 0 && <p className="notif-empty">Belum ada notifikasi baru.{tasks ? ` Ada ${tasks} tugas di Tugas saya.` : ''}</p>}
          <ul>
            {items.map((n) => (
              <li key={n.id}>
                <Link to={n.href} className={read.includes(n.id) ? 'notif-it' : 'notif-it unread'} onClick={() => { markRead(n.id); setOpen(false); }}>
                  <b>{n.title}</b>
                  <span>{n.body}</span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
