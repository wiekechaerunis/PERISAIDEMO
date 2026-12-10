import { useMemo, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { useDemoStore } from '@/services/mock/store';
import { useDashboard, type DashboardProps } from './useDashboard';
import { DashboardView } from './DashboardView';
import { TipLayer } from './TipLayer';
import { incidentFromDashboard, incidentFromPres, kerawananFromPres, type IncInfo, type PresRow } from './openIncident';
import { useDashPeriod } from './dashPeriod';
import { useBreakpoint } from '@/components/layout/sidebarState';
import { DASH_LIVE, initDashPrev, syncDashboard, syncPrestasi } from '@/data/dashboardLive';
import { seedState } from '@/services/mock/seed';
import { A0, INC } from '@/data/dashboard';
import { NIHIL_AREAS } from '@/data/dashboardBoard';
import { setDashKurs } from '@/features/analitik/logic/usd';
import { demoNow } from '@/services/mock/clock';
import { penangananOf, keadaanWaktuOf } from '@/features/konfigurasi/logic/values';
import { wkStatuses } from '@/features/analitik/logic/ins10';
import type { X10Ctx } from '@/features/analitik/logic/ins10View';
import '@/styles/dashboard-ins10.css';

/** "Hari ini" dashboard: data per 9 Des 2026 08.00 WIB seperti board (paritas 10 Des), atau jam demo bila sudah lewat (INS-10 FR-ANI-13). */
const DATA_ASOF = '2026-12-09T08:00:00';
export const dashRef = () => (demoNow() > DATA_ASOF ? demoNow() : DATA_ASOF);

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
  // INS-10 (P2): warna status WK (Tabel W-1), jendela Waspada dari Konfigurasi, TL Pencegahan, tautan ke Daftar insiden
  const config = useDemoStore((s) => s.config);
  const followUps = useDemoStore((s) => s.followUps);
  const [sp] = useSearchParams();
  const ref = dashRef();
  const pn = penangananOf(config);
  const kw = keadaanWaktuOf(config);
  // A-8: semua kerugian di dashboard dalam US$ memakai kurs Konfigurasi
  setDashKurs(config.kursIdrPerUsd);
  const st = useMemo(
    () => wkStatuses({ rows: INC as unknown as unknown[][], areas: A0 as unknown as unknown[][], kerawanan: kerawanan.filter((k) => !k.fromDash).map((k) => ({ wk: k.wk, org: k.org, observedAt: k.observedAt })), ref, waspadaHari: pn.waspadaHari, nihil: NIHIL_AREAS }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [dataV, kerawanan, ref, pn.waspadaHari],
  );
  const periodeQs: Record<string, string> = sp.get('dari') && sp.get('sampai') ? { dari: sp.get('dari')!, sampai: sp.get('sampai')! } : sp.get('periode') === 'semua' ? {} : { periode: sp.get('periode') ?? 'tahun' };
  // Mobile: panel ringkasan ada di bawah peta (responsive.css), jadi tidak mengurangi lebar area peta di rumus zoom.
  const bp = useBreakpoint();
  const panelCovers = panelOpen && bp !== 'mobile';
  const x10: X10Ctx = {
    ref, st, waspadaHari: pn.waspadaHari,
    staleH: { mendesak: kw.update.mendesak, darurat: kw.update.darurat, krisis: kw.update.krisis, tanpa: pn.picPengingatHari * 24 },
    fus: followUps.map((f) => ({ no: f.no, incidentNo: f.incidentNo, tujuan: f.tujuan, status: f.status, dueAt: f.dueAt, action: f.action })),
    krw: [], kurs: config.kursIdrPerUsd, periode: periodeQs,
    place: Object.fromEntries(incidents.map((i) => [i.no, i.detail?.patokan || i.location])),
    openInc: (info: IncInfo) => openInc(info),
    newTl: (info: IncInfo) => { ensureInc(info); navigate(`/tindak-lanjut/baru?insiden=${info.id}&tujuan=pencegahan`); },
  };
  const v = useDashboard({ ...props, panelOpen: panelCovers, mapW, periode, dataV, x10, nav: (to: string) => navigate(to) });
  // Iterasi 3 membuka panel otomatis saat zoom; sejak board 3 Des panel hanya dibuka pengguna (tidak ikut berubah saat zoom).

  // Klik titik insiden atau baris insiden di panel: buka halaman Detail insiden aplikasi.
  // Insiden yang belum ada di data aplikasi dibuat dulu dari data dashboard (lihat openIncident.ts).
  const addIncident = useDemoStore((s) => s.addIncident);
  // Insiden dari data dashboard tidak membawa keadaan contoh (keadaan hanya dari laporan sungguhan; P2)
  function ensureInc(info: IncInfo) {
    if (!info.id) return;
    const all = useDemoStore.getState().incidents;
    if (!all.some((i) => i.no === info.id)) {
      const inc = incidentFromDashboard({ ...info, id: info.id }, all);
      if (inc) addIncident({ ...inc, keadaan: null, keadaanSaran: null, keadaanMulai: undefined, keadaanBerakhir: undefined, skkKeadaanNotifiedAt: undefined });
    }
  }
  function openInc(info: IncInfo) {
    if (!info.id) return;
    ensureInc(info);
    navigate(`/insiden/${info.id}`);
  }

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
