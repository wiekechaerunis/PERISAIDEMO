// Detail insiden disetujui untuk SKK (Pengawas/Pimpinan). Board: P31 (dieskalasi, Beri arahan), P32 (dialog), P35 (ditutup, hanya baca),
// P36 (persetujuan penutupan SKK bila dikonfigurasi; `?persetujuan=skk`, DL-74), PS1 (bagian SKK: eskalasi otomatis lewat tenggat).
// SKK hanya membaca selain arahan dan persetujuan penutupan; tanpa tombol Setujui/Tutup bawaan Pejabat.
import { KeadaanPicCard } from '../components/handling/KeadaanPicCard';
import { useState } from 'react';
import { useFollowUps } from '@/features/tindak-lanjut/logic/useFollowUps';
import { useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { useDemoStore } from '@/services/mock/store';
import { approveClosureBySkk, giveDirective, rejectClosureBySkk, TOAST_DIRECTIVE } from '@/services/mock/workflow.skk';
import { DEMO_USERS } from '@/lib/rbac';
import { formatWib } from '@/lib/format';
import { demoNow } from '@/services/mock/clock';
import { SEV_LABEL } from '@/lib/severity';
import { STATUS_LABEL, STATUS_TAG } from '@/services/types';
import { DetailShell, useDetailTab, type ToastMsg } from '../components/detail/DetailShell';
import { LocationCard } from '../components/detail/LocationCard';
import { TimCard } from '../components/detail/TimCard';
import { RequestCard, dueRow } from '../components/closure/RequestCard';
import { ClosedCard, DecisionSummaryCard, HandlingResultCard, InitialFilesCard, ReportInfoCard, SkkFollowUpsCard, type P22Hl } from '../components/closure/P22Parts';
import { IncidentSummaryCard } from '../components/detail/IncidentSummaryCard';
import { AttachmentsCard } from '../components/detail/AttachmentsCard';
import { RestrictedView } from '../components/detail/StateViews';
import { detailOf } from '../components/detail/detailLogic';
import { DirectiveDialog } from '../components/skk/DirectiveDialog';
import { EscalationBanner } from '../components/skk/EscalationCard';
import { RiwayatCard } from '../components/skk/RiwayatCard';
import { ClosureDecision, ReturnDialog, type Focus } from '../components/skk/ClosureDecision';
import { ClosureDataCard, DueCard, Fold, FollowUpsCard, NextStep, RelatedCard, SkkSummaryCard } from '../components/skk/Cards';
import { closedInfo, escalationOf, isSkkStatus, nextStepMeta, withoutDirectiveEntries } from '../components/skk/skkLogic';
import { riwayat, timeShort } from '../logic/closure';

const TOAST_APPROVED = 'Penutupan disetujui. Insiden ditutup.';
const TOAST_RETURNED = 'Insiden dikembalikan ke PIC.';

export function SkkIncidentPage() {
  const { no = '' } = useParams();
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const role = useDemoStore((s) => s.role);
  const all = useDemoStore((s) => s.incidents);
  const kerawanan = useDemoStore((s) => s.kerawanan);
  const fus = useFollowUps();
  const [dialog, setDialog] = useState<'arahan' | 'kembali' | null>(null);
  const [toast, setToast] = useState<ToastMsg | null>(null);
  const [focus, setFocus] = useState<Focus>(null);
  const tab = useDetailTab();
  const [hl, setHl] = useState<P22Hl>(null);

  const i = all.find((x) => x.no === no);
  const me = DEMO_USERS[role].name;
  if (!i || i.restricted || !isSkkStatus(i.status)) {
    return (
      <DetailShell title="Insiden" crumb={false} bell={false} centered>
        <RestrictedView />
      </DetailShell>
    );
  }

  const closed = i.status === 'ditutup';
  const approval = params.get('persetujuan') === 'skk' && i.status === 'minta-ditutup';
  const esc = escalationOf(i);
  const d = detailOf(i);
  const ci = closedInfo(i, fus);
  const log = riwayat(withoutDirectiveEntries(i));

  const give = (text: string): string | undefined => {
    const r = useDemoStore.getState().decide((s) => giveDirective(s, i.no, me, text));
    if (!r.ok) return r.reason;
    setDialog(null);
    setToast({ text: TOAST_DIRECTIVE });
    return undefined;
  };
  const approve = (note: string) => {
    const r = useDemoStore.getState().decide((s) => approveClosureBySkk(s, i.no, me, note));
    if (r.ok) navigate(`/insiden/${i.no}`, { state: { toast: TOAST_APPROVED } });
    else setToast({ text: r.reason, tone: 'err' });
  };
  const sendBack = (reason: string): string | undefined => {
    const r = useDemoStore.getState().decide((s) => rejectClosureBySkk(s, i.no, me, reason));
    if (!r.ok) return r.reason;
    setDialog(null);
    navigate(`/insiden/${i.no}`, { state: { toast: TOAST_RETURNED } });
    return undefined;
  };

  const tags = (
    <>
      <span className={`p-tag ${approval ? 't-info' : STATUS_TAG[i.status]}`}>{approval ? 'Dalam penanganan' : STATUS_LABEL[i.status]}</span>
      {approval && <span className="p-tag t-caution">Menunggu persetujuan SKK</span>}
      {/* Paritas D-9 (board P31): tag Dieskalasi di header */}
      {esc && !closed && <span className="p-tag t-caution">Dieskalasi</span>}
    </>
  );

  const overlay =
    dialog === 'arahan' ? <DirectiveDialog onCancel={() => setDialog(null)} onSubmit={give} />
    : dialog === 'kembali' ? <ReturnDialog onCancel={() => setDialog(null)} onSubmit={sendBack} />
    : null;

  const reportFold = (
    <Fold title="Isi laporan & lampiran" caption={`${i.title} · ${i.severity ? SEV_LABEL[i.severity] : 'Belum ditentukan'} · ${d.attachments.length} file`}>
      <IncidentSummaryCard incident={i} />
      {d.attachments.length > 0 && <AttachmentsCard files={d.attachments} />}
    </Fold>
  );
  const last = log[0];
  const historyFold = (
    <Fold title={`Riwayat · ${log.length}`} caption={last ? `Terakhir: ${last.bold}${last.by ? ` oleh ${last.by}` : ''}, ${timeShort(last.at)}` : 'Belum ada entri'}>
      <RiwayatCard incident={i} />
    </Fold>
  );

  // B-18: tab Riwayat menampilkan Riwayat penuh
  const shell = (body: React.ReactNode) => (
    <DetailShell title="Detail insiden" tags={tags} toast={toast} onToastClose={() => setToast(null)} overlay={overlay} no={i.no} riwayatCount={log.length}>
      {tab === 'riwayat' ? <div className="lk-stack" style={{ maxWidth: 880 }}><RiwayatCard incident={i} /></div> : body}
    </DetailShell>
  );
  void reportFold;
  void historyFold;
  const report = (
    <>
      <IncidentSummaryCard incident={i} />
      <InitialFilesCard i={i} />
    </>
  );

  // P36: persetujuan penutupan SKK (hanya bila dikonfigurasi; ADJ-05: bawaan SKK cukup notifikasi)
  if (approval) {
    return (
      shell(
        <div className="lk-grid">
          <div className="c7 lk-stack">
            <ClosureDataCard incident={i} hl={focus === 'dp'} hlFiles={focus === 'bk'} />
            <FollowUpsCard incident={i} hl={focus === 'tl'} />
            {report}
          </div>
          <aside className="c5 lk-stack">
            <ClosureDecision incident={i} focus={focus} onFocus={setFocus} onApprove={approve} onReturn={() => setDialog('kembali')} />
            <SkkSummaryCard incident={i} kerawanan={kerawanan} />
            <LocationCard incident={i} />
          </aside>
        </div>,
      )
    );
  }

  // P35: insiden ditutup, hanya baca. Board P35: Ringkasan insiden → Isi laporan → Lampiran laporan awal → Hasil penanganan →
  // Tindak lanjut (yang selesai); kanan: Ditutup → Info laporan (KKKS) → Lokasi.
  if (closed) {
    const closedAt = i.handling?.closure?.closedAt ?? ci?.at ?? null;
    return shell(
      <div className="lk-grid">
        <div className="c8 lk-stack">
          <DecisionSummaryCard i={i} hl={hl} setHl={setHl} closed />
          {report}
          <HandlingResultCard i={i} hl={hl} setHl={setHl} closed />
          <SkkFollowUpsCard i={i} />
        </div>
        <aside className="c4 lk-stack">
          {i.keadaan && <KeadaanPicCard i={i} me="" canEdit={false} />}
          <ClosedCard i={i} closedAt={closedAt} />
          <ReportInfoCard i={i} skk />
          <LocationCard incident={i} />
        </aside>
      </div>,
    );
  }

  // P31: PIC mengeskalasi ke SKK. Board: Isi laporan → Lampiran → Tindak lanjut; kanan: "Diminta arahan dari Anda" (memuat Tenggat)
  // → Lokasi (S-35, di bawah Tenggat) → Info laporan.
  if (esc?.toSkk) {
    return shell(
      <div className="lk-grid">
        <div className="c8 lk-stack">
          <IncidentSummaryCard incident={i} />
          {d.attachments.length > 0 && <AttachmentsCard files={d.attachments} />}
          <FollowUpsCard incident={i} />
        </div>
        <aside className="c4 lk-stack">
          {i.keadaan && <KeadaanPicCard i={i} me="" canEdit={false} />}
          <RequestCard
            tone="caution" title="Diminta arahan dari Anda" quote={esc.reason || 'Tanpa keterangan.'} cite={`${esc.by} (PIC) · ${formatWib(esc.at)} WIB`}
            rows={[dueRow(i.handleDueAt, demoNow()), { k: 'Penanganan', v: 'Tetap di KKKS' }]}
            action="Beri arahan" actionIcon="M4 22V4a1 1 0 0 1 1-1h12l-2 4 2 4H5" onAction={() => setDialog('arahan')}
          />
          <TimCard i={i} />
          <ReportInfoCard i={i} full me={me} krwTitle={kerawanan.find((k) => k.no === i.fromKrw)?.title} />
          <LocationCard incident={i} />
        </aside>
      </div>,
    );
  }

  // PS1 (lewat tenggat, eskalasi otomatis ke Pejabat), insiden berjalan
  return (
    shell(
      <div className="lk-grid">
        <div className="c8 lk-stack">
          {esc && <EscalationBanner e={esc} />}
          {i.status === 'minta-ditutup' && <HandlingResultCard i={i} hl={hl} setHl={setHl} />}
          <IncidentSummaryCard incident={i} />
          {d.attachments.length > 0 && <AttachmentsCard files={d.attachments} />}
          {!esc && <NextStep meta={nextStepMeta(esc)} onGive={() => setDialog('arahan')} />}
        </div>
        <aside className="c4 lk-stack">
          {i.keadaan && <KeadaanPicCard i={i} me="" canEdit={false} />}
          {esc ? (
            <>
              {/* Paritas D-9: eskalasi otomatis tanpa permintaan PIC → alasan eskalasi otomatis menggantikan kutipan */}
              <RequestCard
                tone="caution" title="Diminta arahan dari Anda" quote={esc.reason || `Dieskalasi otomatis ke ${esc.to}.`} cite={`${esc.auto ? 'Sistem (eskalasi otomatis)' : esc.by} · ${formatWib(esc.at)} WIB`}
                rows={[dueRow(i.handleDueAt, demoNow()), { k: 'Penanganan', v: 'Tetap di KKKS' }]}
                action="Beri arahan" actionIcon="M4 22V4a1 1 0 0 1 1-1h12l-2 4 2 4H5" onAction={() => setDialog('arahan')}
              />
              <TimCard i={i} />
              <ReportInfoCard i={i} full me={me} krwTitle={kerawanan.find((k) => k.no === i.fromKrw)?.title} />
            </>
          ) : (
            <>
              <DueCard incident={i} />
              <TimCard i={i} />
            </>
          )}
          <LocationCard incident={i} />
          {!esc && <SkkSummaryCard incident={i} kerawanan={kerawanan} />}
          <FollowUpsCard incident={i} />
          <RelatedCard incident={i} kerawanan={kerawanan} />
        </aside>
      </div>,
    )
  );
}
