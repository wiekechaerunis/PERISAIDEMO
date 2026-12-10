import { TindakLanjutListPage } from '@/features/tindak-lanjut/pages/TindakLanjutListPage';
import { watchRouteFocus } from '@/lib/routeFocus';
import { TindakLanjutDetailPage } from '@/features/tindak-lanjut/pages/TindakLanjutDetailPage';
import { TindakLanjutBaruPage } from '@/features/tindak-lanjut/pages/TindakLanjutBaruPage';
import { AnalitikPage } from '@/features/analitik/pages/AnalitikPage';
import { LaporanPage } from '@/features/laporan/LaporanPage';
import { createBrowserRouter, RouterProvider, Navigate, useLocation, useParams } from 'react-router-dom';
import { useDemoStore } from '@/services/mock/store';
import { IncidentDetailPage } from '@/features/insiden/pages/IncidentDetailPage';
import { IncidentReviewPage } from '@/features/insiden/pages/IncidentReviewPage';
import { PicHandlingPage } from '@/features/insiden/pages/PicHandlingPage';
import { PejabatHandlingPage } from '@/features/insiden/pages/PejabatHandlingPage';
import { ClosedIncidentPage } from '@/features/insiden/pages/ClosedIncidentPage';
import { SkkIncidentPage } from '@/features/insiden/pages/SkkIncidentPage';
import { isSkk } from '@/lib/rbac';
import { isPicOf } from '@/features/insiden/logic/handling';
import { KerawananDetailPage } from '@/features/insiden/pages/KerawananDetailPage';
import { KerawananRingkasanPage } from '@/features/insiden/pages/KerawananRingkasanPage';
import { Responsive } from '@/mobile/Responsive';
import { TasksPage } from '@/features/insiden/pages/TasksPage';
import { AppShell } from '@/components/layout/AppShell';
import { IncidentListPage } from '@/features/insiden/pages/IncidentListPage';
import { BoardIndex } from '@/dev/BoardIndex';
import { EmailCatalogPage, EmailPreviewPage } from '@/dev/email/EmailPages';
import { ReportStep1Page } from '@/features/insiden/pages/ReportStep1Page';
import { ReportStep3Page } from '@/features/insiden/pages/ReportStep3Page';
import { ReportStep4Page } from '@/features/insiden/pages/ReportStep4Page';
import { ReportKerawananDetailPage } from '@/features/insiden/pages/ReportKerawananDetailPage';
import { ReportStep2Page } from '@/features/insiden/pages/ReportStep2Page';
import { DraftEditRoute, NewReportRoute } from '@/features/insiden/pages/DraftEditRoute';
import { LcEntryRoute } from '@/features/insiden/lapor-cepat/pages/LcGate';
import { LcGuidePage } from '@/features/insiden/lapor-cepat/pages/LcGuidePage';
import { LcCameraPage } from '@/features/insiden/lapor-cepat/pages/LcCameraPage';
import { LcStoryPage } from '@/features/insiden/lapor-cepat/pages/LcStoryPage';
import { JejakAuditPage } from '@/features/insiden/pages/JejakAuditPage';
import { KonfigurasiDaftarPage } from '@/features/konfigurasi/pages/KonfigurasiDaftarPage';
import { MatriksKeparahanPage } from '@/features/konfigurasi/pages/MatriksKeparahanPage';
import { WaktuPenangananPage } from '@/features/konfigurasi/pages/WaktuPenangananPage';
import { PemeriksaanLaporanPage } from '@/features/konfigurasi/pages/PemeriksaanLaporanPage';
import { DaftarInsidenPage } from '@/features/konfigurasi/pages/DaftarInsidenPage';
import { WaSimPanel } from '@/features/whatsapp/sim/WaSimPanel';
import { WaInboxPage } from '@/features/whatsapp/pages/WaInboxPage';
import { WaStep1Page } from '@/features/whatsapp/pages/WaStep1Page';
import { WaStep2Page } from '@/features/whatsapp/pages/WaStep2Page';
import { WaStep3Page } from '@/features/whatsapp/pages/WaStep3Page';
import { WaStep4Page } from '@/features/whatsapp/pages/WaStep4Page';
import { WaMessagePage } from '@/features/whatsapp/pages/WaMessagePage';
import { WaLinksPage } from '@/features/whatsapp/pages/WaLinksPage';
import { WaDetailPage } from '@/features/whatsapp/pages/WaDetailPage';
import { useEnsureIncident } from '@/features/dashboard/useEnsureIncident';

/** Halaman yang belum dibangun: tetap di dalam shell, menunjuk ke board padanannya. */
function Pending() {
  const { pathname } = useLocation();
  return (
    <AppShell nav="insiden" title="Belum dibangun" subtitle="Layar ini dijadwalkan di fase berikutnya.">
      <section className="p-card">
        <p>
          Rute <span className="data-id">{pathname}</span> belum punya padanan React. Lihat daftar board di{' '}
          <a href="/dev/boards">/dev/boards</a>.
        </p>
      </section>
    </AppShell>
  );
}

/** Pejabat membuka insiden Menunggu pemeriksaan di layar review; peran lain di layar detail. */
function IncidentRoute() {
  const { no } = useParams();
  const role = useDemoStore((s) => s.role);
  const inc = useDemoStore((s) => s.incidents.find((i) => i.no === no));
  const location = useLocation();
  // jalur demo 11 Des D0-1: nomor dari data Dashboard dibuat dulu di store (tanpa halaman akses ditolak)
  const pending = useEnsureIncident(no);
  if (pending) return null;
  const status = inc?.status;
  const running = status === 'dalam-penanganan' || status === 'minta-ditutup' || status === 'ditutup';
  // ?detail=1: Detail insiden (mis. tujuan Gabung, ADJ2-09) tanpa dialihkan ke layar pemeriksaan
  if (role === 'pejabat' && status === 'review-internal' && !new URLSearchParams(location.search).has('detail')) return <Navigate to={`/insiden/${no}/review`} replace state={location.state} />;
  // 3 Des §3: insiden Ditutup memakai satu layar untuk semua peran (P24/P35)
  if (status === 'ditutup') return <ClosedIncidentPage />;
  if (inc && isPicOf(inc, role) && running) return <PicHandlingPage />;
  if (role === 'pejabat' && running) return <PejabatHandlingPage />;
  if (isSkk(role) && running) return <SkkIncidentPage />;
  return <IncidentDetailPage />;
}

const router = createBrowserRouter([
  { path: '/', element: <Navigate to="/insiden" replace /> },
  { path: '/insiden', element: <Responsive routeKey="/insiden" desktop={<IncidentListPage />} /> },
  { path: '/insiden/baru', element: <NewReportRoute /> },
  // INS-08 Lapor cepat (mobile saja; layar ≥ 768 px dialihkan ke form langkah 1)
  { path: '/insiden/lapor-cepat', element: <LcEntryRoute /> },
  { path: '/insiden/lapor-cepat/panduan/:n', element: <LcGuidePage /> },
  { path: '/insiden/lapor-cepat/kamera', element: <LcCameraPage /> },
  { path: '/insiden/lapor-cepat/cerita', element: <LcStoryPage /> },
  { path: '/insiden/baru/temuan', element: <Responsive routeKey="/insiden/baru/temuan" desktop={<ReportStep1Page />} /> },
  { path: '/insiden/baru/kejadian', element: <Responsive routeKey="/insiden/baru/kejadian" desktop={<ReportStep2Page />} /> },
  { path: '/insiden/baru/lampiran', element: <Responsive routeKey="/insiden/baru/lampiran" desktop={<ReportStep3Page />} /> },
  { path: '/insiden/baru/ringkasan', element: <Responsive routeKey="/insiden/baru/ringkasan" desktop={<ReportStep4Page />} /> },
  { path: '/insiden/baru/detail', element: <Responsive routeKey="/insiden/baru/detail" desktop={<ReportKerawananDetailPage />} /> },
  { path: '/insiden/wa', element: <WaInboxPage /> },
  { path: '/insiden/wa/temuan', element: <Responsive routeKey="/insiden/wa/temuan" desktop={<WaStep1Page />} /> },
  { path: '/insiden/wa/kejadian', element: <Responsive routeKey="/insiden/wa/kejadian" desktop={<WaStep2Page />} /> },
  { path: '/insiden/wa/lampiran', element: <WaStep3Page /> },
  { path: '/insiden/wa/ringkasan', element: <WaStep4Page /> },
  { path: '/pemantauan-whatsapp', element: <WaInboxPage /> },
  { path: '/pemantauan-whatsapp/pesan/:id', element: <WaMessagePage /> },
  { path: '/insiden/wa/pesan/:id', element: <WaMessagePage /> },
  { path: '/insiden/wa/tautan/:no', element: <WaLinksPage /> },
  { path: '/insiden/wa/:no', element: <Responsive routeKey="/insiden/wa/:no" desktop={<WaDetailPage />} /> },
  { path: '/insiden/:no', element: <Responsive routeKey="/insiden/:no" desktop={<IncidentRoute />} /> },
  { path: '/insiden/:no/review', element: <Responsive routeKey="/insiden/:no/review" desktop={<IncidentReviewPage />} /> },
  { path: '/insiden/:no/tangani', element: <PicHandlingPage mode="tangani" /> },
  { path: '/insiden/:no/ubah', element: <DraftEditRoute /> },
  { path: '/insiden/:no/jejak-audit', element: <JejakAuditPage /> },
  { path: '/kerawanan/ringkasan', element: <KerawananRingkasanPage /> },
  { path: '/kerawanan/:no', element: <KerawananDetailPage /> },
  { path: '/analitik', element: <AnalitikPage /> },
  { path: '/laporan', element: <LaporanPage /> },
  { path: '/tugas', element: <TasksPage /> },
  { path: '/tindak-lanjut', element: <TindakLanjutListPage /> },
  { path: '/tindak-lanjut/baru', element: <TindakLanjutBaruPage /> },
  { path: '/tindak-lanjut/:no', element: <TindakLanjutDetailPage /> },
  { path: '/konfigurasi', element: <KonfigurasiDaftarPage /> },
  { path: '/konfigurasi/matriks-keparahan', element: <MatriksKeparahanPage /> },
  { path: '/konfigurasi/pemeriksaan-laporan', element: <PemeriksaanLaporanPage /> },
  { path: '/konfigurasi/waktu-penanganan', element: <WaktuPenangananPage /> },
  { path: '/konfigurasi/tenggat', element: <Navigate to="/konfigurasi/waktu-penanganan" replace /> },
  { path: '/konfigurasi/kategori-insiden', element: <DaftarInsidenPage kind="kategori" /> },
  { path: '/konfigurasi/penyebab-insiden', element: <DaftarInsidenPage kind="penyebab" /> },
  { path: '/dev/boards', element: <BoardIndex /> },
  { path: '/dev/email', element: <EmailCatalogPage /> },
  { path: '/dev/email/:id', element: <EmailPreviewPage /> },
  { path: '*', element: <Pending /> },
]);

watchRouteFocus((fn) => router.subscribe(fn));

export default function App() {
  return (
    <>
      <RouterProvider router={router} />
      <WaSimPanel />
    </>
  );
}
