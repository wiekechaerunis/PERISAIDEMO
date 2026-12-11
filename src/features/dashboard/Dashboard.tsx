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
import { setDashKurs } from '@/features/analitik/logic/usd';
import { demoNow } from '@/services/mock/clock';
import { penangananOf, keadaanWaktuOf } from '@/features/konfigurasi/logic/values';
import { addDays, membaik, wkStatuses, type BaikInc } from '@/features/analitik/logic/ins10';
import { closedAtOf } from '@/services/mock/workflow.closure';
import { ORG } from '@/services/mock/seed';
import type { UpayaCtx, X10Ctx } from '@/features/analitik/logic/ins10View';
import { aparatOf, personelAparat, suratStatus } from '@/features/insiden/logic/tim';
import { LEGAL_STATUS_LABEL, SECURITY_OUTCOME_LABEL, type Incident, type Kerawanan } from '@/services/types';
import '@/styles/dashboard-ins10.css';
import { Icon } from '@/components/ui/Icon';
import { DEMO_USERS } from '@/lib/rbac';
import { addFollowUp } from '@/services/mock/workflow.followup';
import { AddFollowUpDialog, type AddValues } from '@/features/tindak-lanjut/components/AddFollowUpDialog';
import { markTlBaru } from '@/features/tindak-lanjut/logic/tlBaru';
import { setTdKurs } from '@/analytics/tabelDrill';

/** "Hari ini" dashboard = jam demo bersama DEMO_NOW (jalur demo 11 Des; sebelumnya minimal 3 Des 2026 08.00). */
export const dashRef = () => demoNow();

export type { DashboardProps };

/** status yang dihitung dashboard (insiden disetujui) */
const COUNTED = new Set(['dalam-penanganan', 'minta-ditutup', 'ditutup']);
const areaIdOf = (wk: string, org: string) => {
  const a = (A0 as unknown as unknown[][]).find((x) => x[8] === wk && x[7] === org) ?? (A0 as unknown as unknown[][]).find((x) => x[8] === wk);
  return a ? String(a[0]) : '';
};
/**
 * Upaya & mitigasi dari store (jalur demo 11 Des D0-2, INS-10 FR-ANI-41, 42): Bantuan TNI/Polri dari Tim terlibat; upaya digagalkan =
 * kerawanan berjenis Upaya digagalkan + insiden ditutup dengan Hasil pengamanan Aksi digagalkan/Keduanya; pelaku tertangkap = Hasil
 * pengamanan Pelaku tertangkap/Keduanya; proses hukum = status Proses hukum selain Tidak diproses.
 */
export function upayaOf(incidents: Incident[], kerawanan: Kerawanan[]): UpayaCtx {
  const inc = incidents.filter((i) => COUNTED.has(i.status));
  const ps = inc.filter((i) => aparatOf(i).length).map((i) => {
    const s = suratStatus(i);
    return { no: i.no, personel: personelAparat(i), instansi: aparatOf(i).map((m) => m.nama).join(' · '), surat: s.teks, belum: s.belum };
  });
  const res = (i: Incident) => i.handling?.closure?.result;
  const dgI = inc.filter((i) => i.status === 'ditutup' && (res(i) === 'digagalkan' || res(i) === 'keduanya')).map((i) => {
    const lg = i.handling?.closure?.legal;
    return { no: i.no, jenis: 'I' as const, t: i.title, area: areaIdOf(i.wk, i.org), tgl: i.occurredAt, wk: i.wk, hasil: SECURITY_OUTCOME_LABEL[res(i)!], lp: lg && lg.status !== 'tidak-diproses' ? lg.lpNo || LEGAL_STATUS_LABEL[lg.status] : undefined };
  });
  const dgK = kerawanan.filter((k) => k.kind === 'Upaya digagalkan').map((k) => ({ no: k.no, jenis: 'K' as const, t: k.title, area: areaIdOf(k.wk, k.org), tgl: k.observedAt, wk: k.wk, hasil: 'Upaya digagalkan' }));
  return {
    ps, dg: [...dgI, ...dgK].sort((a, b) => b.tgl.localeCompare(a.tgl)),
    tangkap: inc.filter((i) => res(i) === 'tertangkap' || res(i) === 'keduanya').map((i) => i.no),
    hukum: inc.filter((i) => { const s = i.handling?.closure?.legal?.status; return !!s && s !== 'tidak-diproses'; }).map((i) => i.no),
  };
}

/**
 * Dashboard insiden. Logika di useDashboard; tampilan per bagian (S1-S17) di ./components.
 * Iterasi 2: state tampilan peta (panel ringkasan terbuka, lebar peta) ikut ke rumus zoom.
 */
export function Dashboard(props: DashboardProps) {
  // 3 Des (board): panel Ringkasan tertutup saat halaman dibuka; dibuka lewat tombol Ringkasan, ditutup dengan ›
  // dari "Lihat di dashboard" (Detail insiden, ?sorot=) panel langsung terbuka supaya insiden yang disorot terlihat
  const [panelOpen, setPanelOpen] = useState(!!props.sorot);
  const [mapW, setMapW] = useState(1078);
  const [tlFor, setTlFor] = useState<string | null>(null);
  const [toast, setToast] = useState<string | null>(null);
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
  setTdKurs(config.kursIdrPerUsd);
  const followUps = useDemoStore((s) => s.followUps);
  const [sp] = useSearchParams();
  const ref = dashRef();
  const pn = penangananOf(config);
  const kw = keadaanWaktuOf(config);
  // A-8: semua kerugian di dashboard dalam US$ memakai kurs Konfigurasi
  setDashKurs(config.kursIdrPerUsd);
  const st = useMemo(
    () => wkStatuses({ rows: INC as unknown as unknown[][], areas: A0 as unknown as unknown[][], kerawanan: kerawanan.filter((k) => !k.fromDash).map((k) => ({ wk: k.wk, org: k.org, observedAt: k.observedAt })), ref, waspadaHari: pn.waspadaHari }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [dataV, kerawanan, ref, pn.waspadaHari],
  );
  // 11 Des (FR-ANI-33): tab Membaik = keadaan berakhir / insiden ditutup dalam 7 hari terakhir (store) dan WK yang warnanya turun.
  // Warna 7 hari lalu dihitung ulang dari baris yang sama, dengan keadaan yang berakhir / insiden yang ditutup sesudahnya dianggap masih aktif.
  const baik = useMemo(() => {
    const from = addDays(ref, -7);
    const after = (iso?: string | null) => !!iso && iso.slice(0, 10) > from;
    const byNo = new Map(incidents.map((i) => [i.no, i]));
    const rows0 = (INC as unknown as unknown[][]).map((r) => {
      const i = byNo.get(String(r[0]));
      if (!i) return r;
      const c = [...r];
      if (i.keadaan && after(i.keadaanBerakhir)) c[13] = i.keadaan;
      if (i.status === 'ditutup' && after(closedAtOf(i))) c[4] = 0;
      return c;
    });
    const krw = kerawanan.filter((k) => !k.fromDash).map((k) => ({ wk: k.wk, org: k.org, observedAt: k.observedAt }));
    const prev = wkStatuses({ rows: rows0, areas: A0 as unknown as unknown[][], kerawanan: krw, ref: from + 'T23:59:00', waspadaHari: pn.waspadaHari });
    const incs: BaikInc[] = incidents.filter((i) => i.status !== 'draf').map((i) => ({
      no: i.no, title: i.title, cat: i.category, wk: i.wk, area: i.area, own: i.org === ORG,
      kd: i.keadaanBerakhir ? i.keadaan ?? null : null, kdEnd: i.keadaanBerakhir ?? null,
      closedAt: i.status === 'ditutup' ? closedAtOf(i) : null, onTime: !i.late, active: i.status !== 'ditutup',
    }));
    return membaik({ incs, ref, now: st, prev, areaName: (id) => { const a = (A0 as unknown as unknown[][]).find((x) => x[0] === id); return a ? { wk: String(a[8]), own: a[7] === ORG } : null; } });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [dataV, incidents, kerawanan, ref, st, pn.waspadaHari]);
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
    upaya: upayaOf(incidents, kerawanan),
    baik,
    range: { from: periode.from, to: periode.to },
    openInc: (info: IncInfo) => openInc(info),
    // D4 (board TLF1, P13): dialog Tambah tindak lanjut dibuka di atas Dashboard, Tujuan Pencegahan terisi; tidak pindah halaman
    newTl: (info: IncInfo) => { ensureInc(info); if (info.id) setTlFor(info.id); },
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
  const role = useDemoStore((s) => s.role);
  const decide = useDemoStore((s) => s.decide);
  const tlInc = tlFor ? incidents.find((i) => i.no === tlFor) : undefined;
  const saveTl = (val: AddValues): string | null => {
    if (!tlInc) return 'Insiden tidak ditemukan.';
    const r = decide((s) => addFollowUp(s, {
      incidentNo: tlInc.no, action: val.action, pic: val.pic, dueDate: val.dueDate, expectedEvidence: val.expectedEvidence, source: val.source, sourceLabel: val.sourceLabel,
      tujuan: val.tujuan, jenis: val.jenis, by: DEMO_USERS[role].name,
    }));
    if (!r.ok) return r.reason;
    const no = useDemoStore.getState().followUps[0]?.no ?? '';
    markTlBaru(no);
    setTlFor(null);
    setToast(`Tindak lanjut ${no} ditugaskan ke ${val.pic}.`);
    return null;
  };
  return (
    <>
      <DashboardView v={{ ...v, ui }} />
      <TipLayer />
      {tlInc && (
        <AddFollowUpDialog source={{ kind: 'insiden', incident: tlInc }} me={DEMO_USERS[role].name} initialTujuan="pencegahan" onClose={() => setTlFor(null)} onSave={saveTl} />
      )}
      {toast && (
        <div style={{ position: 'fixed', right: 24, bottom: 24, zIndex: 120 }}>
          <div className="p-toast" role="status">
            <span className="ti"><Icon name="check" size={14} /></span>
            {toast}
            <button type="button" className="p-ibtn ghost" style={{ width: 28, height: 28 }} aria-label="Tutup notifikasi" onClick={() => setToast(null)}>
              <Icon name="close" size={15} />
            </button>
          </div>
        </div>
      )}
    </>
  );
}
