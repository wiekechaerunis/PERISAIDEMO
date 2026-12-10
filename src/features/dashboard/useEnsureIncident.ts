// Resolver rute insiden (jalur demo 11 Des D0-1): nomor yang ada di data Dashboard tetapi belum ada di store dibuat sekali dari baris
// dashboard (isi sendiri, lihat incidentFromDashboard) sebelum halaman Detail dirender. Tautan dari Dashboard, URL langsung, muat ulang,
// dan tab baru jadi tidak pernah jatuh ke "Anda tidak punya akses ke insiden ini." untuk persona yang melihat Dashboard.
// Hak akses tetap dari accessOf (KKKS hanya organisasinya sendiri).
import { useEffect } from 'react';
import { useDemoStore } from '@/services/mock/store';
import { dashInfoOf, incidentFromDashboard } from './openIncident';

/** true selama insiden sedang dibuat (halaman menunggu satu render). */
export function useEnsureIncident(no: string | undefined | null): boolean {
  const exists = useDemoStore((s) => !!no && s.incidents.some((i) => i.no === no));
  const info = !exists && no ? dashInfoOf(no) : null;
  const pending = !!info;
  useEffect(() => {
    if (!no || exists) return;
    const inf = dashInfoOf(no);
    if (!inf) return;
    const st = useDemoStore.getState();
    const inc = incidentFromDashboard(inf, st.incidents);
    if (inc) st.addIncident(inc);
  }, [no, exists]);
  return pending;
}
