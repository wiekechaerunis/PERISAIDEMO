import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useDemoStore } from '@/services/mock/store';
import { useDashboard, type DashboardProps } from './useDashboard';
import { DashboardView } from './DashboardView';
import { TipLayer } from './TipLayer';
import { incidentFromDashboard, incidentFromPres, kerawananFromPres, type IncInfo, type PresRow } from './openIncident';
import { useDashPeriod } from './dashPeriod';
import { useBreakpoint } from '@/components/layout/sidebarState';
import { DASH_LIVE, initDashPrev, syncDashboard, syncPrestasi } from '@/data/dashboardLive';
import { seedState } from '@/services/mock/seed';

export type { DashboardProps };

/**
 * Dashboard insiden. Logika di useDashboard; tampilan per bagian (S1-S17) di ./components.
 * Iterasi 2: state tampilan peta (panel ringkasan terbuka, lebar peta) ikut ke rumus zoom.
 */
export function Dashboard(props: DashboardProps) {
  // 3 Des (board): panel Ringkasan tertutup saat halaman dibuka; dibuka lewat tombol Ringkasan, ditutup dengan ›
  // dari "Lihat di dashboard" (Detail insiden, ?sorot=) panel langsung terbuka supaya insiden yang disorot terlihat
  const [panelOpen, setPanelOpen] = useState(!!props.sorot);
  const [mapW, setMapW] = useState(1078);
  // Periode dari tombol Periode (URL); rentang penuh Jan–Jun 2026 = angka semester apa adanya
  const { info: periode } = useDashPeriod();
  // P0-1: satu sumber data. Insiden store (seed Daftar + perubahan saat demo) digabung ke data dashboard setiap render.
  const incidents = useDemoStore((s) => s.incidents);
  const baru = useDemoStore((s) => s.demoBaru);
  initDashPrev(() => seedState().incidents);
  const kerawanan = useDemoStore((s) => s.kerawanan);
  syncDashboard(incidents, baru ?? []);
  // 3 Des: Prestasi pengamanan ikut data store (selisih terhadap seed)
  syncPrestasi(incidents, kerawanan, () => { const sd = seedState(); return { incidents: sd.incidents, kerawanan: sd.kerawanan }; });
  const dataV = DASH_LIVE.version;
  const navigate = useNavigate();
  // Mobile: panel ringkasan ada di bawah peta (responsive.css), jadi tidak mengurangi lebar area peta di rumus zoom.
  const bp = useBreakpoint();
  const panelCovers = panelOpen && bp !== 'mobile';
  const v = useDashboard({ ...props, panelOpen: panelCovers, mapW, periode, dataV, nav: (to: string) => navigate(to) });
  // Iterasi 3 membuka panel otomatis saat zoom; sejak board 3 Des panel hanya dibuka pengguna (tidak ikut berubah saat zoom).

  // Klik titik insiden atau baris insiden di panel: buka halaman Detail insiden aplikasi.
  // Insiden yang belum ada di data aplikasi dibuat dulu dari data dashboard (lihat openIncident.ts).
  const addIncident = useDemoStore((s) => s.addIncident);
  const openInc = (info: IncInfo) => {
    if (!info.id) return;
    const all = useDemoStore.getState().incidents;
    if (!all.some((i) => i.no === info.id)) {
      const inc = incidentFromDashboard({ ...info, id: info.id }, all);
      if (inc) addIncident(inc);
    }
    navigate(`/insiden/${info.id}`);
  };

  // Rincian Prestasi pengamanan: baris contoh board (PRL) belum ada di store; dibuat sekali lalu Detail dibuka (pola openInc)
  const openPres = (r: PresRow) => {
    const st = useDemoStore.getState();
    if (r.jenis === 'K') {
      if (!st.kerawanan.some((k) => k.no === r.no)) st.addKerawanan(kerawananFromPres(r));
      navigate(`/kerawanan/${r.no}`);
      return;
    }
    if (!st.incidents.some((i) => i.no === r.no)) {
      const inc = incidentFromPres(r, st.incidents);
      if (inc) addIncident(inc);
    }
    navigate(`/insiden/${r.no}`);
  };

  const ui = {
    openPres,
    panelOpen,
    panelCovers,
    setPanelOpen,
    mapW,
    setMapW: (w: number) => setMapW((o) => (Math.abs(o - w) > 1 ? w : o)),
    /** E1/E4: klik kartu angka atau bar tren membuka Daftar insiden dengan filter */
    go: (to: string) => navigate(to),
    openInc,
  };
  return (
    <>
      <DashboardView v={{ ...v, ui }} />
      <TipLayer />
    </>
  );
}
