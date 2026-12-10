// Rute /tindak-lanjut/baru.
// - ?insiden=…[&dari=pic|saran][&langkah=…][&tujuan=pencegahan]: halaman Tangani insiden dengan dialog Buat tindak lanjut terbuka.
//   `tujuan=pencegahan` dipakai tombol "Buat tindak lanjut pencegahan" di Dashboard insiden (INS-10).
// - tanpa insiden: daftar Tindak lanjut dengan dialog Arahan SKK terbuka (satu dialog untuk semua sumber manual, FR-TL-05).
import { Navigate, useSearchParams } from 'react-router-dom';
import { PicHandlingPage } from '@/features/insiden/pages/PicHandlingPage';
import { useEnsureIncident } from '@/features/dashboard/useEnsureIncident';

export function TindakLanjutBaruPage() {
  const [params] = useSearchParams();
  const no = params.get('insiden');
  const pending = useEnsureIncident(no);
  if (pending) return null;
  if (!no) return <Navigate to="/tindak-lanjut?tambah=arahan" replace />;
  return <PicHandlingPage mode="tangani" incidentNo={no} tlNew={{ dari: params.get('dari') ?? 'pic', langkah: params.get('langkah') }} />;
}
