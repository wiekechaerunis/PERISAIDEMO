// Detail insiden Ditutup, sama untuk semua peran (lanjutan 3 Des 2026 §3, board P24 KKKS dan P35 SKK, INS-03 FR-INS-57a, ADJ-19,
// audit 25 Nov B-22/B-23). Kolom utama mengikuti board: Ringkasan insiden → Isi laporan → Lampiran laporan awal → Hasil penanganan →
// Tindak lanjut; kanan: kartu status "Insiden ditutup" →
// Info laporan → Lokasi. Semua hanya baca; bedanya di aksi:
// - Pejabat Berwenang: menu Aksi lain "Buka kembali" + Perbarui proses hukum
// - PIC insiden: Perbarui proses hukum
// - Pelapor, pengguna WK lain, SKK: tanpa aksi
import { useState } from 'react';
import { useParams } from 'react-router-dom';
import { demoNow } from '@/services/mock/clock';
import { useDemoStore } from '@/services/mock/store';
import { DEMO_USERS, isSkk } from '@/lib/rbac';
import { formatDate } from '@/lib/format';
import { STATUS_LABEL, STATUS_TAG } from '@/services/types';
import { canReopen, closedAtOf, reopen, reopenLimit } from '@/services/mock/workflow.closure';
import { riwayat } from '../logic/closure';
import { DetailShell, useDetailTab, type ToastMsg } from '../components/detail/DetailShell';
import { RestrictedView } from '../components/detail/StateViews';
import { accessOf } from '../components/detail/detailLogic';
import { IncidentSummaryCard } from '../components/detail/IncidentSummaryCard';
import { LocationCard } from '../components/detail/LocationCard';
import { AuditPanel, RiwayatCard } from '../components/closure/ClosureBlocks';
import { ClosedCard, DecisionSummaryCard, InitialFilesCard, ReportInfoCard, type P22Hl } from '../components/closure/P22Parts';
import { HandlingResultClosed } from '../components/closure/HandlingResultClosed';
import { CorrectionDialog } from '../components/handling/ImpactDialogs';
import { correctClosedData } from '@/services/mock/workflow.impact';
import { KEADAAN_LABEL } from '@/lib/severity';
import { formatDateShort } from '@/lib/format';
import { NoReopenDialog, ReopenDialog } from '../components/closure/ClosureDialogs';
import { UpdateLegalButton } from '../components/closure/ClosureExtraRows';
import { ActionMenu } from './PejabatHandlingPage';
import { TlCard } from '@/features/tindak-lanjut/components/TlCard';
import { useFollowUps } from '@/features/tindak-lanjut/logic/useFollowUps';
import { openFollowUpsOf } from '@/services/mock/workflow.followup';

export function ClosedIncidentPage() {
  const { no = '' } = useParams();
  const role = useDemoStore((s) => s.role);
  const i = useDemoStore((s) => s.incidents.find((x) => x.no === no));
  const kerawanan = useDemoStore((s) => s.kerawanan);
  const decide = useDemoStore((s) => s.decide);
  const tab = useDetailTab();
  const fus = useFollowUps();
  const [hl, setHl] = useState<P22Hl>(null);
  const [toast, setToast] = useState<ToastMsg | null>(null);
  const [dialog, setDialog] = useState<null | 'buka' | 'nobuka' | 'koreksi'>(null);
  const [panel, setPanel] = useState(false);
  if (!i || accessOf(i, role) === 'terbatas') {
    return (
      <DetailShell title="Insiden" crumb={false} bell={false} centered>
        <RestrictedView />
      </DetailShell>
    );
  }
  const me = DEMO_USERS[role].name;
  const openTl = openFollowUpsOf(fus, i.no).length;
  const pejabat = role === 'pejabat';
  const pic = role === 'pic' && i.pic === me;
  const closedAt = closedAtOf(i);
  const doReopen = (reason: string) => {
    const r = decide((s) => reopen(s, i.no, me, reason, demoNow()));
    if (!r.ok && /lebih dari 30 hari/.test(r.reason)) return setDialog('nobuka');
    setDialog(null);
    setToast(r.ok ? { text: `Insiden ${i.no} dibuka kembali. Status Dalam penanganan.` } : { text: r.reason, tone: 'err' });
  };
  const doCorrect = (loss: number, reason: string): string | null => {
    const r = decide((s) => correctClosedData(s, i.no, me, loss, reason));
    if (!r.ok) return r.reason;
    setDialog(null);
    setToast({ text: 'Koreksi data tersimpan. Status tetap Ditutup.' });
    return null;
  };
  const acts = pejabat ? (
    <ActionMenu items={[{ label: 'Buka kembali', icon: 'M3 12a9 9 0 1 0 3-6.7L3 8M3 3v5h5', onClick: () => setDialog(canReopen(i, demoNow()) ? 'buka' : 'nobuka') }]} initialOpen={false} />
  ) : null;
  // D2/D3: tag Keadaan di kepala detail Ditutup: "Keadaan: Mendesak · berakhir {waktu}"
  const tags = (
    <>
      <span className={`p-tag ${STATUS_TAG[i.status]}`}>{STATUS_LABEL[i.status]}</span>
      {i.keadaan && <span className="p-tag t-neutral">Keadaan: {KEADAAN_LABEL[i.keadaan]}{i.keadaanBerakhir ? ` · berakhir ${formatDateShort(i.keadaanBerakhir)}, ${i.keadaanBerakhir.slice(11, 16)}` : ''}</span>}
    </>
  );
  const overlay = (
    <div className="cl-over">
      {dialog === 'buka' && <ReopenDialog incident={i} closedAt={closedAt} onClose={() => setDialog(null)} onConfirm={doReopen} />}
      {dialog === 'nobuka' && <NoReopenDialog incident={i} closedAt={closedAt ?? ''} onClose={() => setDialog(null)} />}
      {dialog === 'koreksi' && <CorrectionDialog incident={i} onClose={() => setDialog(null)} onSave={doCorrect} />}
      {panel && <AuditPanel i={i} onClose={() => setPanel(false)} />}
    </div>
  );
  return (
    <DetailShell title="Detail insiden" tags={tags} acts={acts} toast={toast} onToastClose={() => setToast(null)} overlay={overlay} no={i.no} riwayatCount={riwayat(i).length}>
      {tab === 'riwayat' ? (
        <div className="lk-stack" style={{ maxWidth: 880 }}><RiwayatCard i={i} onAudit={() => setPanel(true)} all /></div>
      ) : (
        <div className="lk-grid">
          <div className="c8 lk-stack">
            {/* urutan board P24/P35: Ringkasan insiden → Isi laporan → Lampiran laporan awal → Hasil penanganan → Tindak lanjut */}
            <DecisionSummaryCard i={i} hl={hl} setHl={setHl} closed />
            <IncidentSummaryCard incident={i} />
            <InitialFilesCard i={i} />
            {/* jalur demo 11 Des D2: Hasil penanganan 3 lapis (P24/P35), Koreksi data hanya Pejabat */}
            <HandlingResultClosed i={i} onCorrect={pejabat ? () => setDialog('koreksi') : undefined} legalAction={pejabat || pic ? <UpdateLegalButton i={i} /> : undefined} />
            {/* Revisi D16 Insiden (3 Des) + keputusan pengguna 3 Des: semua peran melihat daftar tindak lanjut lengkap (menggantikan pola T5) */}
            <TlCard i={i} hideWhenEmpty note={openTl ? `${openTl} tindak lanjut masih berjalan setelah insiden ditutup. Diperiksa PIC insiden saat diajukan selesai.` : undefined} />
          </div>
          <aside className="c4 lk-stack">
            <ClosedCard i={i} closedAt={closedAt} reopenUntil={pejabat && closedAt ? formatDate(reopenLimit(closedAt)) : undefined} />
            <ReportInfoCard i={i} skk={isSkk(role)} krwTitle={kerawanan.find((k) => k.no === i.fromKrw)?.title} />
            <LocationCard incident={i} />
          </aside>
        </div>
      )}
    </DetailShell>
  );
}
