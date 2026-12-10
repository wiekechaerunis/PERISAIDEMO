// Board: I15 (Pelapor, setelah diajukan), I23 (dari WhatsApp), I32 (SKK, belum diperiksa), V14 (disetujui),
// S07 (Batalkan pengajuan, ADJ-17), S12 (Terbatas). B-18: tab Detail | Riwayat (n). B-19/B-20: Ringkasan + kartu Lokasi terpisah.
// ?state=memuat|gagal menampilkan state Memuat / Gagal dimuat (bentuk detail dari S08/S11).
import { skkCanSee } from '@/features/insiden/logic/list';
import { TlCard } from '@/features/tindak-lanjut/components/TlCard';
import { HandlingResultCard } from '../components/closure/P22Parts';
import { useState } from 'react';
import { LocationCard } from '../components/detail/LocationCard';
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { useDemoStore } from '@/services/mock/store';
import { withdraw } from '@/services/mock/workflow';
import { DEMO_USERS, isSkk } from '@/lib/rbac';
import { formatWibFull } from '@/lib/format';
import { STATUS_LABEL, STATUS_TAG, type Incident } from '@/services/types';
import { DetailShell, useDetailTab, type ToastMsg } from '../components/detail/DetailShell';
import { Ic } from '../components/detail/Ic';
import { IncidentSummaryCard } from '../components/detail/IncidentSummaryCard';
import { AttachmentsCard } from '../components/detail/AttachmentsCard';
import { HistoryCard } from '../components/detail/HistoryCard';
import { SummaryAside, variantOf } from '../components/detail/SummaryAside';
import { WaitingReviewCard } from '../components/detail/WaitingReviewCard';
import { WithdrawDialog } from '../components/detail/WithdrawDialog';
import { useWaSource } from '@/features/whatsapp/logic/source';
import { LoadFailedView, LoadingView, RestrictedView } from '../components/detail/StateViews';
import { A0 } from '@/data/dashboard';
import { LATE_TAG, reportedLate } from '../logic/late';
import {
  accessOf, buildTimeline, detailOf, isOwner, similarTo,
} from '../components/detail/detailLogic';

/** ADJ-17: toast berhasil Batalkan pengajuan */
const TOAST_WITHDRAWN = 'Pengajuan dibatalkan. Insiden kembali menjadi draf.';

export function IncidentDetailPage() {
  const { no = '' } = useParams();
  const [params, setParams] = useSearchParams();
  const navigate = useNavigate();
  const role = useDemoStore((s) => s.role);
  const all = useDemoStore((s) => s.incidents);
  const [confirm, setConfirm] = useState(params.get('aksi') === 'batalkan');
  const tab = useDetailTab();
  const [toast, setToast] = useState<ToastMsg | null>(null);

  // INS-09 FR-INS-270: SKK tidak melihat insiden yang belum disetujui, termasuk lewat tautan langsung
  const incident = all.find((i) => i.no === no && (!isSkk(role) || skkCanSee(i)));
  const WA_SOURCE = useWaSource(incident);
  const me = DEMO_USERS[role].name;
  const view = params.get('state');

  if (view === 'memuat') {
    return (
      <DetailShell title="Detail insiden" busy>
        <LoadingView />
      </DetailShell>
    );
  }
  if (view === 'gagal') {
    const retry = () => {
      const p = new URLSearchParams(params);
      p.delete('state');
      setParams(p, { replace: true });
    };
    return (
      <DetailShell title="Detail insiden" centered>
        <LoadFailedView onRetry={retry} />
      </DetailShell>
    );
  }
  if (!incident || accessOf(incident, role) === 'terbatas') {
    return (
      <DetailShell title="Insiden" crumb={false} bell={false} centered>
        <RestrictedView />
      </DetailShell>
    );
  }

  const i: Incident = incident;
  const d = detailOf(i);
  const skkRole = isSkk(role);
  const owner = isOwner(i, role);
  // Paritas D-1 (board I15): pelapor melihat kartu status "Menunggu pemeriksaan"
  const waiting = owner && i.status === 'review-internal';
  const isWa = i.source === 'wa';
  const inReview = i.status === 'review-internal';
  const similar = similarTo(i, all);
  const dup = similar[0];
  const official = ['dalam-penanganan', 'minta-ditutup', 'ditutup'].includes(i.status);
  const variant = variantOf(i, skkRole);
  const showDialog = confirm && owner && inReview;

  // PA-03: draf dan Perlu perbaikan dibuka di form langkah 1 mode "Ubah insiden"
  const continueDraft = () => navigate(`/insiden/${i.no}/ubah`);
  const doWithdraw = (reason: string) => {
    const r = useDemoStore.getState().decide((s) => withdraw(s, i.no, me, reason));
    setConfirm(false);
    if (r.ok) {
      setToast({ text: TOAST_WITHDRAWN });
    } else {
      setToast({ text: r.reason, tone: 'err' });
    }
  };

  const statusTag =
    skkRole && inReview ? (
      <span className="p-tag t-caution">Belum diperiksa</span>
    ) : (
      <span className={`p-tag ${STATUS_TAG[i.status]}`}>{STATUS_LABEL[i.status]}</span>
    );
  // B-18: header hanya menampilkan status; ADJ2-07 (usulan): tag Dilaporkan > 24 jam
  const tags = reportedLate(i) ? <>{statusTag}<span className="p-tag t-caution">{LATE_TAG}</span></> : statusTag;

  let acts = null;
  if (owner && inReview) {
    acts = (
      <button type="button" className="p-btn p-btn-secondary" onClick={() => setConfirm(true)}>
        <Ic d="undo" size={16} />
        Batalkan pengajuan
      </button>
    );
  } else if (owner && i.status === 'perlu-perbaikan') {
    acts = <button type="button" className="p-btn p-btn-primary" onClick={continueDraft}>Perbaiki laporan</button>;
  } else if (owner && i.status === 'draf') {
    acts = <button type="button" className="p-btn p-btn-primary" onClick={continueDraft}>Lanjutkan draf</button>;
  } else if (role === 'pejabat' && i.status === 'dalam-penanganan') {
    acts = (
      <button type="button" className="p-btn p-btn-secondary" aria-haspopup="menu">
        <Ic d="more" size={16} />
        Aksi lain
      </button>
    );
  }

  // P0-3 [USULAN demo]: insiden yang sudah diperiksa bisa dilihat di Dashboard (zoom titik ke lokasinya, baris disorot)
  const dashArea = official ? (A0 as unknown as unknown[][]).find((a) => a[8] === i.wk && a[7] === i.org) ?? (A0 as unknown as unknown[][]).find((a) => a[8] === i.wk) : undefined;
  if (dashArea) {
    acts = (
      <>
        {acts}
        <Link to={`/analitik?lokasi=${String(dashArea[0])}&sorot=${encodeURIComponent(i.no)}`} className="p-btn p-btn-secondary">Lihat di dashboard</Link>
      </>
    );
  }

  // ADJ2-09: laporan lain yang digabung ke insiden ini
  const mergedHere = all.filter((x) => x.mergedInto === i.no);
  const history = buildTimeline(i, dup);
  const files = d.attachments;

  return (
    <DetailShell
      title="Detail insiden"
      tags={tags}
      acts={acts}
      no={i.no}
      riwayatCount={history.length}
      toast={toast}
      onToastClose={() => setToast(null)}
      overlay={showDialog ? <WithdrawDialog no={i.no} skkNotified={false} onCancel={() => setConfirm(false)} onConfirm={doWithdraw} /> : null}
    >
      {i.status === 'dibatalkan' && !i.mergedInto && (
        <div className="in-bn err" role="status">
          <Ic d="warn" size={18} />
          <div className="body"><b>Insiden dibatalkan.</b> {i.cancelReason}</div>
        </div>
      )}
      {i.mergedInto && (
        <div className="in-bn info" role="status">
          <Ic d="info" size={18} />
          <div className="body">
            <b>Digabung ke {i.mergedInto}.</b> Foto dan pesan sudah pindah ke sana; perkembangannya dicatat di insiden itu.
            <div className="acts"><Link to={`/insiden/${i.mergedInto}`} className="p-btn p-btn-secondary p-btn-sm">Buka {i.mergedInto}</Link></div>
          </div>
        </div>
      )}
      {!skkRole && i.possibleDuplicate && dup && (
        <div className="in-bn caution">
          <Ic d="warn" size={18} />
          <div className="body">
            <b>Kemungkinan sama</b> dengan <Link to={`/insiden/${dup.no}`}>{dup.no}</Link>. Pejabat Berwenang akan memutuskan saat pemeriksaan.
          </div>
        </div>
      )}
      {tab === 'riwayat' ? (
        <div className="lk-stack" style={{ maxWidth: 880 }}>
          <HistoryCard items={history} />
        </div>
      ) : (
      <div className="lk-grid">
        <div className="c8 lk-stack">
          {/* prompt gladi F2: Menunggu penutupan → Data penutupan sama untuk semua peran (Hasil pengamanan, Proses hukum + LP, Dampak akhir) */}
          {i.status === 'minta-ditutup' && <HandlingResultCard i={i} hl={null} setHl={() => {}} />}
          <IncidentSummaryCard incident={i} />
          {mergedHere.length > 0 && (
            <section className="p-card in-sec" aria-label="Laporan yang digabung">
              <h2 className="in-h">Laporan yang digabung · {mergedHere.length}</h2>
              {mergedHere.map((m) => (
                <div key={m.no} style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                  <span><Link to={`/insiden/${m.no}`} className="p-mono">{m.no}</Link> <span className="p-tag t-draft" style={{ height: 20, fontSize: 11 }}>Dibatalkan</span></span>
                  <b>{m.title}</b>
                  <span className="p-cap">{m.reporter}{m.detail?.infoSource === 'pihak-lain' && m.detail.reportedBy ? `, dilaporkan oleh ${m.detail.reportedBy}` : ''} · kejadian {formatWibFull(m.occurredAt)}</span>
                </div>
              ))}
              <span className="p-cap">Dihitung sebagai satu insiden di statistik dan analitik.</span>
            </section>
          )}
          {isWa && (
            <section className="p-card in-sec">
              <h2 className="in-h">Sumber WhatsApp</h2>
              <div className="in-wa">
                <span className="who">Grup <b>{WA_SOURCE.group}</b> · {WA_SOURCE.sender}</span>
                <div className="bub">{WA_SOURCE.text}</div>
                <span className="who">{formatWibFull(WA_SOURCE.at)} · {WA_SOURCE.photos} foto ikut dilampirkan</span>
              </div>
              {(() => {
                // WA 10 Des K5: kabar lanjutan dari pesan yang ditautkan, membuka tab Riwayat
                const lanjut = (i.timeline ?? []).filter((e) => e.text.startsWith('Pesan ditautkan'));
                return lanjut.length > 0 ? (
                  <Link to={`/insiden/${i.no}?tab=riwayat&dari=wa`} className="lk-alink">
                    +{lanjut.length} kabar lanjutan dari WhatsApp · terakhir {formatWibFull(lanjut[lanjut.length - 1].at)}
                  </Link>
                ) : null;
              })()}
              <a href="#whatsapp" className="lk-alink" onClick={(e) => e.preventDefault()}>Buka di Pemantauan WhatsApp</a>
            </section>
          )}
          {!isWa && files.length > 0 && <AttachmentsCard files={files} locked={inReview && !skkRole && role !== 'pejabat'} />}
          {skkRole && similar.length > 0 && (
            <section className="p-card in-sec">
              <h2 className="in-h">Laporan lain yang mungkin sama</h2>
              {similar.map((o) => (
                <SimilarItem key={o.no} o={o} />
              ))}
            </section>
          )}
          {official && (
            <section className="p-card in-sec">
              <h2 className="in-h">Penanganan</h2>
              <dl className="lk-kv1" style={{ gridTemplateColumns: '110px minmax(0, 1fr)' }}>
                <dt>PIC</dt><dd>{i.pic ?? 'Belum ditunjuk'}</dd>
                {i.handleDueAt && (<><dt>Tenggat</dt><dd>{formatWibFull(i.handleDueAt)}</dd></>)}
              </dl>
              {i.forwardedSteps && i.forwardedSteps.length > 0 && (
                <div>
                  <h3 className="p-lbl" style={{ margin: '0 0 6px 0' }}>Saran langkah dari insiden serupa</h3>
                  <ul style={{ margin: 0, paddingLeft: 18 }}>{i.forwardedSteps.map((s) => <li key={s}>{s}</li>)}</ul>
                </div>
              )}
              {/* T9: hanya untuk pengguna yang bukan pelapor, bukan PIC, dan bukan Pejabat Berwenang */}
              {!owner && !skkRole && role !== 'pejabat' && i.pic !== DEMO_USERS[role].name && (
                <span className="p-cap">Anda melihat insiden ini sebagai pengguna di wilayah kerja Anda. Penanganan dilakukan oleh {i.pic ?? 'PIC yang ditunjuk'}.</span>
              )}
            </section>
          )}
          {official && <TlCard i={i} hideWhenEmpty />}
        </div>
        <aside className="c4 lk-stack">
          {i.status === 'perlu-perbaikan' && (
            <section className="p-card in-sec" style={{ gap: 12, background: 'color-mix(in srgb, var(--caution-bg) 45%, var(--surface))' }}>
              <h2 className="p-h2" style={{ display: 'flex', alignItems: 'center', gap: 8 }}><Ic d="warn" size={18} />Pemeriksa meminta perbaikan</h2>
              <div style={{ padding: '10px 12px', borderRadius: 'var(--radius-lg)', background: 'var(--surface)' }}>
                <span style={{ fontSize: 14, lineHeight: '21px' }}>“{i.revisionReason}”</span>
              </div>
              <span className="p-cap">Waktu registrasi tetap. Laporan mirip hanya dicek ulang bila lokasi, waktu kejadian, atau kategori berubah.</span>
              {owner && <button type="button" className="p-btn p-btn-primary" style={{ justifyContent: 'center' }} onClick={continueDraft}>Perbaiki laporan</button>}
            </section>
          )}
          {waiting && <WaitingReviewCard incident={i} />}
          <SummaryAside incident={i} variant={variant} hideReview={waiting} />
          <LocationCard incident={i} />
        </aside>
      </div>
      )}
    </DetailShell>
  );
}

function SimilarItem({ o }: { o: Incident }) {
  const sub = o.timeline?.find((t) => t.text.startsWith('Mengajukan laporan'))?.at ?? o.occurredAt;
  return (
    <Link to={`/insiden/${o.no}`} className="in-dup" style={{ textDecoration: 'none' }}>
      <span className="in-mi"><Ic d="warn" size={16} /></span>
      <span className="t">
        <b>{o.title}</b>
        <span className="m"><span className="p-mono">{o.no}</span><span>· diajukan {sub.slice(11, 16)} WIB</span></span>
      </span>
      <span className={`p-tag ${o.status === 'review-internal' ? 't-caution' : STATUS_TAG[o.status]}`}>
        {o.status === 'review-internal' ? 'Belum diperiksa' : STATUS_LABEL[o.status]}
      </span>
    </Link>
  );
}
