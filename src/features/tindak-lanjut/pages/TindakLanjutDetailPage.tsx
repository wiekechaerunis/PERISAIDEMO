// Detail Tindak lanjut (TLJ-01 v1.5 §4.4–4.7; board T13..T18, T23, T24, T25, T30, T31, T17/T17U/T17K, TL-K1, TL-P1/P2, TL-S1, T27*,
// mobile TL-M1..M3, TLM5..TLM11). Rute /tindak-lanjut/:no, `?tab=riwayat` membuka tab Riwayat (D-02).
// Desktop: kolom utama 8/12 (kartu judul, kartu kerja/pemeriksaan/hasil, catatan progres) + kanan 4/12 (Sumber, Arahan SKK, Rincian).
// Mobile (< 768 px): kepala dengan tahap + tiga fakta berikon, satu tombol utama di kaki, aksi jarang di menu ⋯ (D-11).
// `?aksi=setujui|kembalikan|ajukan` membuka dialog (tautan dari Tugas saya).
import { useEffect, useState, type ReactNode } from 'react';
import { Link, useParams, useSearchParams } from 'react-router-dom';
import { FileRows } from '@/components/ui/FileViewer';
import { tickWorkDay } from '@/services/mock/clock';
import { useDemoStore } from '@/services/mock/store';
import { DEMO_USERS, isSkk } from '@/lib/rbac';
import { formatDate, formatWibFull } from '@/lib/format';
import { STATUS_LABEL, STATUS_TAG, type FollowUp, type Incident } from '@/services/types';
import {
  addEvidence, addFollowUpNote, approveDone, cancelFollowUp, changeFollowUpDue, decideExtension, extDateErr, isOnTime, isWorkday, lateAtFinish, lateDaysAt,
  originalDue, reasonErr as reasonErrOf, reassignFollowUp, removeEvidence, requestExtension, returnFollowUp, startFollowUp, submitDone, tlNow, verifierOf,
  withdrawExtension, withdrawSubmission,
} from '@/services/mock/workflow.followup';
import { closedAtOf } from '@/services/mock/workflow.closure';
import { Ic } from '@/features/insiden/components/review/parts';
import type { ToastMsg } from '@/features/insiden/components/detail/DetailShell';
import { initialsOf } from '@/features/insiden/logic/handling';
import { TlShell } from '../components/TlShell';
import { FollowUpWorkCard } from '../components/FollowUpWorkCard';
import { ProgressNotes } from '../components/ProgressNotes';
import { DeadlineMarker } from '../components/DeadlineMarker';
import { TlDialog, TlSheet } from '../components/TlDialog';
import { SrcIc } from '../components/SrcIc';
import { SourceCell } from './TindakLanjutListPage';
import {
  ASAL_LABEL, MOD_LABEL, MOD_TAG, SOURCE_LABEL, asalOf, canTarik, canWork, isFinal, isReturned, isSelfCheck, isWorkable, sourceId, sourceKindOf, tujuanText,
} from '../logic/followups';
import { useFollowUps } from '../logic/useFollowUps';
import { useTlMobile } from '../logic/useTlMobile';
import { riwayatOf } from '../logic/riwayat';
import { activeCount, picOptions, userTitle } from '../logic/users';

const D = {
  check: 'M20 6 9 17l-5-5',
  undo: 'M3 7v6h6M21 17a9 9 0 0 0-15-6.7L3 13',
  info: 'M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20zM12 16v-4M12 8h.01',
  close: 'M18 6 6 18M6 6l12 12',
  cal: 'M3 5h18v16H3zM16 3v4M8 3v4M3 10h18',
  user: 'M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM4 21a8 8 0 0 1 16 0',
  more: 'M12 13a1 1 0 1 0 0-2 1 1 0 0 0 0 2zM19 13a1 1 0 1 0 0-2 1 1 0 0 0 0 2zM5 13a1 1 0 1 0 0-2 1 1 0 0 0 0 2z',
  chev: 'm9 18 6-6-6-6',
  dl: 'M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4M7 10l5 5 5-5M12 15V3',
};
const STEPS = ['Belum dimulai', 'Dikerjakan', 'Menunggu pemeriksaan', 'Selesai'];
const stepOf = (f: FollowUp) => (f.status === 'belum-dimulai' ? 1 : f.status === 'menunggu-verifikasi' ? 3 : f.status === 'selesai' ? 4 : 2);

const srcTag = (i: Incident) => (i.status === 'ditutup' || i.status === 'digabung' || i.status === 'dibatalkan' ? 't-muted' : STATUS_TAG[i.status]);
const Av = ({ name }: { name: string }) => <span className="in-av" style={{ width: 20, height: 20, fontSize: 9 }}>{initialsOf(name)}</span>;
const Btn = ({ children, onClick, kind = 'secondary', disabled, sm }: { children: ReactNode; onClick: () => void; kind?: 'primary' | 'secondary' | 'destructive'; disabled?: boolean; sm?: boolean }) => (
  <button type="button" className={`p-btn p-btn-${kind}${sm ? ' p-btn-sm' : ''}`} onClick={onClick} disabled={disabled} aria-disabled={disabled || undefined}>{children}</button>
);

function StatusPage({ title, text }: { title: string; text: string }) {
  return (
    <TlShell title="Detail tindak lanjut">
      <section className="p-card"><div className="lk-es es" role="status"><b>{title}</b><span className="p-cap">{text}</span><Link to="/tindak-lanjut" className="p-btn p-btn-secondary p-btn-sm">Kembali ke Tindak lanjut</Link></div></section>
    </TlShell>
  );
}

/** Daftar bukti (D-06): jenis, nama, ukuran, pengunggah, waktu, Pratinjau; tag per file (Baru, Belum diperiksa, Resmi). */
function Evidence({ f, tag, newSince, label = 'Bukti' }: { f: FollowUp; tag?: string; newSince?: string; label?: string }) {
  if (f.evidence.length === 0) return <span className="p-cap">Belum ada bukti.</span>;
  return (
    <>
      <div className="p-row" style={{ justifyContent: 'space-between' }}>
        <span className="p-lbl">{label} · {f.evidence.length} file</span>
        <button type="button" className="p-btn p-btn-ghost p-btn-sm"><Ic d={D.dl} size={14} />Unduh semua</button>
      </div>
      <FileRows
        files={f.evidence.map((e) => ({ ...e, at: e.at ?? f.submittedAt ?? f.createdAt, by: f.pic }))} label={label}
        extra={(e) => (
          <span style={{ display: 'inline-flex', gap: 4 }}>
            {newSince && e.at && e.at > newSince && <span className="p-tag t-info">Baru</span>}
            {tag && <span className="p-tag t-neutral">{tag}</span>}
          </span>
        )}
      />
    </>
  );
}

type Dlg = 'ajukan' | 'setujui' | 'kembalikan' | 'tenggat' | 'pic' | 'batal' | 'ext' | 'ext-ok' | 'ext-no' | 'menu' | null;

export function TindakLanjutDetailPage() {
  const { no = '' } = useParams();
  const [params, setParams] = useSearchParams();
  const role = useDemoStore((s) => s.role);
  const incidents = useDemoStore((s) => s.incidents);
  const decide = useDemoStore((s) => s.decide);
  const all = useFollowUps();
  const f = all.find((x) => x.no === no);
  const mobile = useTlMobile();
  const [toast, setToast] = useState<ToastMsg | null>(null);
  const [dlg, setDlg] = useState<Dlg>(null);
  const [hide, setHide] = useState<string[]>([]);
  const [note, setNote] = useState('');
  const [doneNote, setDoneNote] = useState('');
  const [notePhotos, setNotePhotos] = useState(0);
  const [reason, setReason] = useState('');
  const [newDue, setNewDue] = useState('');
  const [newPic, setNewPic] = useState('');
  const [tried, setTried] = useState(false);
  const aksi = params.get('aksi');
  const tab = params.get('tab') === 'riwayat' ? 'riwayat' : 'detail';

  useEffect(() => {
    if (aksi === 'setujui' || aksi === 'kembalikan' || aksi === 'ajukan') {
      setDlg(aksi);
      setParams({}, { replace: true });
    }
  }, [aksi, setParams]);

  if (!f) return <StatusPage title="Anda tidak punya akses ke tindak lanjut ini." text="Tindak lanjut hanya bisa dibuka pengguna yang cakupannya meliputi lokasi sumbernya. Hubungi Admin KKKS bila Anda perlu akses." />;
  const skk = isSkk(role);
  const kind = sourceKindOf(f);
  // FR-TL-16 (A-6, K1): SKK melihat TL bersumber Insiden di semua status; sumber lain hanya yang final.
  if (skk && kind !== 'insiden' && !isFinal(f)) {
    return <StatusPage title="Tindak lanjut ini belum tersedia" text="Tindak lanjut dari sumber ini tampil bagi SKK Migas setelah selesai diperiksa atau dibatalkan." />;
  }

  const me = DEMO_USERS[role].name;
  const inc = incidents.find((i) => i.no === f.incidentNo);
  const giver = verifierOf(f, inc);
  const work = canWork(f, role);
  const pull = canTarik(f, role);
  const isPic = !skk && f.pic === me;
  const isGiver = !skk && giver === me;
  const self = isSelfCheck(f);
  const verify = isGiver && f.status === 'menunggu-verifikasi';
  const manage = isGiver && !isFinal(f);
  const canCancel = manage && kind !== 'mitigasi';
  const extPending = f.ext?.status === 'menunggu';
  const canAskExt = isPic && isWorkable(f) && !self;
  const finalDate = f.finishedAt ?? f.submittedAt;
  const closedSrc = inc?.status === 'ditutup' && !isFinal(f);
  const origDiff = originalDue(f) !== f.dueAt;
  const reasonErr = reasonErrOf(reason) ?? '';
  const asal = asalOf(f);
  const directive = asal === 'arahan' && kind === 'insiden' ? inc?.handling?.directives?.find((d) => d.by === f.sourceLabel) : undefined;

  const run = (r: { ok: true } | { ok: false; reason: string }, text: string | null) => {
    if (r.ok) {
      setToast(text ? { text } : null);
      setDlg(null);
      setTried(false);
      return true;
    }
    setToast({ text: r.reason, tone: 'err' });
    return false;
  };
  // gladi 3 Des H7: Mulai kerjakan dan Ajukan selesai memajukan jam demo 1 hari kerja. U-1 #6: Mulai kerjakan tanpa toast.
  const doStart = () => { tickWorkDay(); return run(decide((s) => startFollowUp(s, f.no, me, tlNow())), null); };
  const doAjukan = () => {
    if (f.evidence.length === 0) { setToast({ text: 'Lampirkan minimal satu bukti untuk mengajukan selesai.', tone: 'err' }); setDlg(null); return; }
    tickWorkDay();
    if (run(decide((s) => submitDone(s, f.no, me, doneNote, tlNow())), 'Tindak lanjut diajukan untuk diperiksa.')) setDoneNote('');
  };
  const doTarik = () => run(decide((s) => withdrawSubmission(s, f.no, me, tlNow())), 'Pengajuan ditarik.');
  const doSetujui = () => run(decide((s) => approveDone(s, f.no, me, tlNow())), `Tindak lanjut ${f.no} selesai.`);
  const doKembalikan = () => {
    setTried(true);
    if (reasonErr) return;
    if (run(decide((s) => returnFollowUp(s, f.no, me, reason, tlNow())), `Tindak lanjut dikembalikan ke ${f.pic}.`)) setReason('');
  };
  const doNote = () => { if (run(decide((s) => addFollowUpNote(s, f.no, me, note, tlNow(), notePhotos)), 'Catatan ditambahkan.')) { setNote(''); setNotePhotos(0); } };
  const doRemove = (name: string) => { run(decide((s) => removeEvidence(s, f.no, me, name)), 'Bukti dihapus.'); };
  const doFile = () => {
    const n = f.evidence.length + 1;
    run(decide((s) => addEvidence(s, f.no, me, { name: `bukti-${f.no.slice(-4)}-${n}.jpg`, sizeKb: 2048 })), 'Bukti ditambahkan.');
  };
  const doTenggat = () => {
    setTried(true);
    if (!newDue || reasonErr) return;
    if (run(decide((s) => changeFollowUpDue(s, f.no, me, newDue, reason, tlNow())), `Tenggat diubah menjadi ${formatDate(newDue)}.`)) { setReason(''); setNewDue(''); }
  };
  const doPic = () => {
    setTried(true);
    if (!newPic || reasonErr) return;
    if (run(decide((s) => reassignFollowUp(s, f.no, me, newPic, reason, tlNow())), `PIC diganti ke ${newPic}.`)) { setReason(''); setNewPic(''); }
  };
  const doBatal = () => {
    setTried(true);
    if (reasonErr) return;
    if (run(decide((s) => cancelFollowUp(s, f.no, me, reason, tlNow())), `Tindak lanjut ${f.no} dibatalkan.`)) setReason('');
  };
  const extErr = extDateErr(f, newDue);
  const doExt = () => {
    setTried(true);
    if (extErr || reasonErr) return;
    if (run(decide((s) => requestExtension(s, f.no, me, newDue, reason, tlNow())), `Permintaan perpanjangan dikirim ke ${giver}.`)) { setReason(''); setNewDue(''); }
  };
  const doExtCancel = () => run(decide((s) => withdrawExtension(s, f.no, me, tlNow())), 'Permintaan perpanjangan dibatalkan.');
  const doExtOk = () => {
    setTried(true);
    if (extDateErr(f, newDue || f.ext!.date)) return;
    if (run(decide((s) => decideExtension(s, f.no, me, { approve: true, date: newDue || f.ext!.date }, tlNow())), `Perpanjangan disetujui. Tenggat menjadi ${formatDate(newDue || f.ext!.date)}.`)) setNewDue('');
  };
  const doExtNo = () => {
    setTried(true);
    if (reasonErr) return;
    if (run(decide((s) => decideExtension(s, f.no, me, { approve: false, reason }, tlNow())), 'Perpanjangan ditolak.')) setReason('');
  };

  const open = (d: Dlg) => { setTried(false); setReason(''); setNewDue(''); setNewPic(''); setDlg(d); };
  const closeDlg = () => { setDlg(null); setTried(false); setReason(''); };
  const reasonField = (label = 'Alasan') => (
    <div className="p-field">
      <span className="p-lbl" style={{ color: 'var(--ink)' }}>{label}<span className="p-req">*</span></span>
      <textarea className={'p-input p-area tl-field tl-area' + (tried && reasonErr ? ' err' : '')} aria-label={label} aria-invalid={tried && !!reasonErr} maxLength={500} value={reason} onChange={(e) => setReason(e.target.value)} style={{ minHeight: 88 }} />
      <span className="p-help row"><span>{tried && reasonErr ? reasonErr : '10–500 karakter.'}</span><span>{reason.length}/500</span></span>
    </div>
  );
  const dateField = (label: string, err: string | null, min: string) => (
    <div className="p-field">
      <span className="p-lbl" style={{ color: 'var(--ink)' }}>{label}<span className="p-req">*</span></span>
      <input type="date" className="p-input" aria-label={label} value={newDue} onChange={(e) => setNewDue(e.target.value)} min={min} />
      {newDue && !isWorkday(newDue) ? <span className="p-help err" role="alert">Bukan hari kerja.</span> : tried && err && <span className="p-help err" role="alert">{err}</span>}
    </div>
  );
  const footer = (label: string, onOk: () => void, kind: 'primary' | 'destructive' = 'primary') => (
    <><Btn onClick={closeDlg}>Batal</Btn><Btn kind={kind} onClick={onOk}>{label}</Btn></>
  );

  const tags = (
    <>
      <span className={`p-tag ${MOD_TAG[f.status]}`}>{MOD_LABEL[f.status]}</span>
      {isReturned(f) && <span className="p-tag t-caution">Dikembalikan</span>}
      {self && <span className="p-tag t-neutral">Diperiksa sendiri</span>}
    </>
  );
  const acts = mobile || skk ? (
    !skk && (canAskExt || manage) ? <button type="button" className="p-ibtn" aria-label="Aksi lain" onClick={() => open('menu')}><Ic d={D.more} size={18} /></button> : null
  ) : (
    <>
      {pull && <Btn sm onClick={doTarik}>Tarik pengajuan</Btn>}
      {canAskExt && (extPending ? <Btn sm onClick={doExtCancel}>Batalkan permintaan</Btn> : <Btn sm onClick={() => open('ext')}>Minta perpanjangan</Btn>)}
      {manage && <Btn sm onClick={() => open('tenggat')}>Ubah tenggat</Btn>}
      {manage && isWorkable(f) && <Btn sm onClick={() => open('pic')}>Ganti PIC</Btn>}
      {canCancel && <Btn sm onClick={() => open('batal')}>Batalkan</Btn>}
    </>
  );
  const tabs = mobile ? null : (
    <nav className="p-tabs" role="tablist" aria-label="Detail dan riwayat tindak lanjut">
      <Link to="?" role="tab" aria-selected={tab === 'detail'} replace>Detail</Link>
      <Link to="?tab=riwayat" role="tab" aria-selected={tab === 'riwayat'} replace>
        Riwayat <span className="p-count" style={tab === 'riwayat' ? { background: 'var(--action)', color: 'var(--on-action)' } : { background: 'var(--surface-sunken)', color: 'var(--ink-muted)' }}>{f.history.length}</span>
      </Link>
    </nav>
  );

  // ---- bagian halaman ----
  const banners = (
    <>
      {closedSrc && (
        <div className="in-bn info"><Ic d={D.info} size={18} /><div className="body">Insiden sumber sudah ditutup{closedAtOf(inc!) ? ` ${formatDate(closedAtOf(inc!)!)}` : ''}. Tindak lanjut ini tetap berjalan sampai diperiksa.</div></div>
      )}
      {kind === 'mitigasi' && manage && (
        <div className="in-bn info"><Ic d={D.info} size={18} /><div className="body">Tindak lanjut dari rencana mitigasi tidak bisa dibatalkan langsung. Untuk menghentikannya, lakukan penilaian ulang risiko.</div></div>
      )}
      {isReturned(f) && isPic && f.returnReason && !hide.includes('ret') && (
        <div className="in-bn caution" role="status">
          <Ic d={D.undo} size={18} />
          <div className="body"><b>Dikembalikan oleh {f.returnedBy} · {f.returnedAt ? formatWibFull(f.returnedAt) : ''}</b><br />{f.returnReason}<br /><span className="p-cap">Keterlambatan dihitung lagi sejak dikembalikan.</span></div>
          <button type="button" className="p-ibtn ghost" style={{ width: 24, height: 24 }} aria-label="Tutup pesan" onClick={() => setHide([...hide, 'ret'])}><Ic d={D.close} size={14} /></button>
        </div>
      )}
      {extPending && isGiver && (
        <div className="in-bn caution" role="region" aria-label="Permintaan perpanjangan">
          <Ic d={D.cal} size={18} />
          <div className="body" style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            <span><b>{f.ext!.by} meminta tenggat diundur ke {formatDate(f.ext!.date)}:</b> {f.ext!.reason}</span>
            <span className="p-cap">Tenggat berlaku {formatDate(f.dueAt)} · tenggat awal {formatDate(originalDue(f))} tetap dipakai untuk ketepatan.</span>
            <span className="p-row" style={{ gap: 8 }}><Btn sm onClick={() => open('ext-no')}>Tolak</Btn><Btn sm kind="primary" onClick={() => open('ext-ok')}>Setujui</Btn></span>
          </div>
        </div>
      )}
      {extPending && isPic && (
        <div className="in-bn info" role="status">
          <Ic d={D.cal} size={18} />
          <div className="body">Permintaan perpanjangan ke <b>{formatDate(f.ext!.date)}</b> menunggu keputusan {giver}.{mobile && <> <button type="button" className="p-link" onClick={doExtCancel}>Batalkan permintaan</button></>}</div>
        </div>
      )}
      {isPic && !isFinal(f) && (f.ext?.status === 'disetujui' || f.ext?.status === 'ditolak') && !hide.includes('ext') && (
        <div className={'in-bn ' + (f.ext.status === 'disetujui' ? 'info' : 'caution')} role="status">
          <Ic d={D.cal} size={18} />
          <div className="body">
            {f.ext.status === 'disetujui'
              ? <>Perpanjangan disetujui {f.ext.decidedBy}. Tenggat menjadi <b>{formatDate(f.ext.approvedDate ?? f.ext.date)}</b>; tenggat awal {formatDate(originalDue(f))} tetap dipakai untuk ketepatan.</>
              : <>Perpanjangan ditolak {f.ext.decidedBy}: {f.ext.note}</>}
          </div>
          <button type="button" className="p-ibtn ghost" style={{ width: 24, height: 24 }} aria-label="Tutup pesan" onClick={() => setHide([...hide, 'ext'])}><Ic d={D.close} size={14} /></button>
        </div>
      )}
    </>
  );

  const srcLink = kind === 'insiden' && !skk ? `/insiden/${f.incidentNo}` : kind === 'kerawanan' && !skk ? `/kerawanan/${f.krwNo}` : null;
  const titleCard = mobile ? (
    <section className="p-card in-sec tl-mhead" aria-label="Ringkasan tindak lanjut">
      <span className="p-row" style={{ justifyContent: 'space-between' }}><span className="p-mono" style={{ fontSize: 12, color: 'var(--ink-muted)' }}>{f.no}</span>{tags}</span>
      <h2 className="in-h" style={{ fontSize: 18, lineHeight: '26px' }}>{f.action}</h2>
      {f.status !== 'dibatalkan' && (
        <>
          <div className="tl-seg" aria-hidden="true">{STEPS.map((s, i) => <span key={s} className={i < stepOf(f) ? 'on' : ''} />)}</div>
          <span className="p-cap">Tahap {stepOf(f)} dari 4 · {STEPS[stepOf(f) - 1]}</span>
        </>
      )}
      <ul className="tl-facts">
        <li><svg className="p-ic" viewBox="0 0 24 24" aria-hidden="true"><path d={D.cal} /></svg><span>Tenggat <DeadlineMarker f={f} /></span></li>
        <li><svg className="p-ic" viewBox="0 0 24 24" aria-hidden="true"><path d={D.user} /></svg><span>PIC {f.pic}</span></li>
        <li><SrcIc k={kind} size={16} />{srcLink ? <Link to={srcLink} className="tl-link">{SOURCE_LABEL[kind]} {sourceId(f)}</Link> : <span>{SOURCE_LABEL[kind]}{kind !== 'arahan' ? ` ${sourceId(f)}` : ''}</span>}</li>
      </ul>
    </section>
  ) : (
    <section className="p-card in-sec" aria-label="Ringkasan tindak lanjut">
      <span className="p-mono" style={{ fontSize: 12, color: 'var(--ink-muted)' }}>{f.no}</span>
      <h2 className="in-h" style={{ fontSize: 22, lineHeight: '30px' }}>{f.action}</h2>
      <div className="lk-meta" style={{ display: 'flex', gap: 12, flexWrap: 'wrap', alignItems: 'center' }}>
        <SourceCell f={f} link={!skk} />
        <span className="p-row" style={{ gap: 6 }}><Av name={f.pic} />{f.pic}</span>
        {f.status === 'selesai' ? <span>Selesai {finalDate ? formatDate(finalDate) : ''}</span> : f.status === 'dibatalkan' ? <span>Dibatalkan {f.cancelledAt ? formatDate(f.cancelledAt) : ''}</span> : <span>Tenggat <DeadlineMarker f={f} /></span>}
      </div>
    </section>
  );

  const pemeriksaan = verify && (
    <section className="p-card in-sec" aria-label="Pemeriksaan">
      <h2 className="in-h">Periksa hasil tindak lanjut</h2>
      <span className="p-cap">Diajukan {f.pic} · {f.submittedAt ? formatWibFull(f.submittedAt) : ''} · {isOnTime({ ...f, dueAtOriginal: undefined }) ? 'diajukan tepat waktu' : `diajukan terlambat ${lateDaysAt(f.dueAt, f.submittedAt ?? tlNow())} hari kerja`}</span>
      {f.returnedAt && (
        <div className="tl-callout" role="note" aria-label="Dikembalikan sebelumnya">
          <b>Dikembalikan sebelumnya</b>
          <span>{f.returnReason}</span>
          <span className="p-cap">{f.returnedBy} · {formatWibFull(f.returnedAt)}</span>
        </div>
      )}
      {f.expectedEvidence && <div className="tl-req"><span className="p-lbl">Bukti yang diminta</span><div>{f.expectedEvidence}</div></div>}
      {f.completionNote && <div><span className="p-lbl">Catatan penyelesaian</span><p style={{ margin: '4px 0 0' }}>{f.completionNote}</p></div>}
      <Evidence f={f} newSince={f.returnedAt} tag="Terkunci" />
      <span className="p-lbl">Catatan progres</span>
      <ProgressNotes notes={f.notes} />
      <div className="tl-decide" role="group" aria-label="Keputusan pemeriksaan">
        {!mobile && <span className="p-cap" style={{ flex: 1 }}>Keputusan dicatat atas nama Anda.</span>}
        <Btn onClick={() => open('kembalikan')}><Ic d={D.undo} size={16} />Kembalikan</Btn>
        <Btn kind="primary" onClick={() => open('setujui')}><Ic d={D.check} size={16} />Setujui selesai</Btn>
      </div>
    </section>
  );

  const skkBukti = skk && !isFinal(f) && (
    <section className="p-card in-sec" aria-label="Bukti tindak lanjut">
      <h2 className="in-h">Bukti</h2>
      {f.submittedAt && f.status === 'menunggu-verifikasi' ? (
        <>
          <span className="p-cap">Diajukan {f.pic} · {formatWibFull(f.submittedAt)}</span>
          <Evidence f={f} tag="Belum diperiksa" />
          {f.completionNote && (<><span className="p-lbl">Catatan penyelesaian</span><div className="tl-quote">{f.completionNote}</div></>)}
        </>
      ) : (
        <span className="p-cap">Belum ada bukti yang diajukan.</span>
      )}
      <span className="p-cap">Hanya baca.</span>
    </section>
  );

  const hasil = f.status === 'selesai' && (
    <section className="p-card in-sec tl-verif" aria-label="Hasil">
      <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}><h2 className="in-h" style={{ flex: 1 }}>Hasil</h2><span className="p-tag t-ok">Selesai</span></div>
      <span className="p-cap">{self ? 'Dikerjakan dan diperiksa sendiri oleh' : 'Diperiksa oleh'} {f.verifiedBy} · {f.verifiedAt ? formatWibFull(f.verifiedAt) : ''}</span>
      {f.expectedEvidence && <div className="tl-req"><span className="p-lbl">Bukti yang diminta</span><div>{f.expectedEvidence}</div></div>}
      {f.completionNote && <div><span className="p-lbl">Catatan penyelesaian</span><p style={{ margin: '4px 0 0' }}>{f.completionNote}</p></div>}
      <Evidence f={f} tag="Resmi" />
    </section>
  );
  const batal = f.status === 'dibatalkan' && (
    <section className="p-card in-sec" aria-label="Pembatalan">
      <div className="in-bn err" role="note"><Ic d={D.close} size={18} /><div className="body"><b>Dibatalkan oleh {f.cancelledBy === 'Sistem' ? 'sistem' : f.cancelledBy} · {f.cancelledAt ? formatWibFull(f.cancelledAt) : ''}</b><br />{f.cancelReason}<br /><span className="p-cap">Tidak dihitung terlambat.</span></div></div>
      {f.evidence.length > 0 && <Evidence f={f} tag="Tidak diajukan" />}
    </section>
  );
  const notesCard = !skk && isFinal(f) && (
    <section className="p-card in-sec" aria-label="Catatan progres">
      <h2 className="in-h">Catatan progres</h2>
      <ProgressNotes notes={f.notes} />
    </section>
  );

  const riwayat = (
    <section className="p-card in-sec" aria-label="Riwayat">
      <h2 className="in-h">Riwayat · {f.history.length}</h2>
      <ol className="p-tl" aria-label="Riwayat tindak lanjut">
        {f.status === 'menunggu-verifikasi' && (
          <li className="next"><span className="nd next" aria-hidden="true"></span><div><div className="hd"><b>Menunggu pemeriksaan · {giver}</b></div></div></li>
        )}
        {[...f.history].reverse().map((h, i) => {
          const r = riwayatOf(h.text, h.by);
          const tone = r.tone || (i === 0 ? 'now' : '');
          return (
            <li key={h.at + h.text + i}>
              <span className={'nd' + (tone ? ` ${tone}` : '')} aria-hidden="true"><Ic d={r.icon} size={12} /></span>
              <div>
                <div className="hd">{r.full ? <b>{r.full}</b> : <><b>{r.label}</b> oleh {h.by}</>}{r.self && <> <span className="p-tag t-neutral">Diperiksa sendiri</span></>}{r.late ? <> <span className="p-tag t-err">Terlambat {r.late} hari kerja</span></> : null}</div>
                {r.detail && <div className="dt p-cap">{r.detail}</div>}
                <div className="tm">{formatWibFull(h.at)}</div>
                {r.note && <div className={'note' + (r.tone === 'warn' || r.tone === 'err' ? ` ${r.tone}` : '')}>{r.note}</div>}
              </div>
            </li>
          );
        })}
      </ol>
    </section>
  );

  const rincian = (
    <section className="p-card in-sec" aria-label="Rincian">
      <h2 className="in-h">Rincian</h2>
      <dl className="tl-kv">
        <dt>Jenis tindakan</dt><dd>{f.jenis ?? 'Lainnya'}</dd>
        {kind === 'insiden' && <><dt>Tujuan</dt><dd>{tujuanText(f.tujuan)}</dd></>}
        <dt>Asal</dt><dd>{ASAL_LABEL[asal]}</dd>
        <dt>PIC</dt><dd style={{ display: 'flex', gap: 6, alignItems: 'center' }}><Av name={f.pic} />{f.pic}</dd>
        <dt>Pemberi tugas</dt><dd>{giver}{userTitle(giver) ? ` · ${userTitle(giver)}` : ''}{self && <div><span className="p-tag t-neutral">Diperiksa sendiri</span></div>}</dd>
        <dt>Tenggat</dt><dd>{isFinal(f) ? formatDate(f.dueAt) : <DeadlineMarker f={f} />}{f.status === 'dibatalkan' && <div className="p-cap">Tidak dihitung terlambat</div>}</dd>
        {origDiff && <><dt>Tenggat awal</dt><dd>{formatDate(originalDue(f))}<div className="p-cap">Dipakai untuk ketepatan</div></dd></>}
        {f.status === 'selesai' && <><dt>Tanggal selesai</dt><dd>{finalDate ? formatDate(finalDate) : '-'} · {isOnTime(f) ? 'Tepat waktu' : `Terlambat ${lateAtFinish(f)} hari kerja`}<div className="p-cap">Tanggal selesai = tanggal pengajuan.</div></dd></>}
        {f.status === 'menunggu-verifikasi' && <><dt>Diajukan</dt><dd>{f.submittedAt ? formatWibFull(f.submittedAt) : ''}</dd></>}
      </dl>
    </section>
  );
  const sumber = (
    <section className="p-card in-sec tl-src-card" aria-label="Sumber">
      <div className="lk-card-head" style={{ marginBottom: 0 }}>
        <h2 className="in-h">Sumber</h2>
        {srcLink && <Link to={srcLink} className="lk-alink">Buka {SOURCE_LABEL[kind].toLowerCase()}</Link>}
      </div>
      {kind === 'arahan' && f.arahan ? (
        <>
          <span className="p-cap">Arahan SKK · di luar PERISAI</span>
          <b>{f.arahan.title}</b>
          <dl className="tl-kv">
            <dt>Tanggal arahan</dt><dd>{formatDate(f.arahan.date)}</dd>
            <dt>Cara penyampaian</dt><dd>{f.arahan.channel}</dd>
            <dt>Pemberi arahan</dt><dd>{f.arahan.giver}</dd>
            {f.arahan.doc && <><dt>Dokumen</dt><dd>{f.arahan.doc}</dd></>}
          </dl>
        </>
      ) : kind === 'mitigasi' ? (
        <>
          <span className="p-cap">Rencana mitigasi · <span className="p-mono">{f.risk?.no}</span></span>
          <b>{f.risk?.title}</b>
        </>
      ) : kind === 'kerawanan' ? (
        <>
          <span className="p-cap">Kerawanan · <span className="p-mono">{f.krwNo}</span></span>
          <SourceCell f={f} link={!skk} />
        </>
      ) : (
        <>
          <div className="r">
            <span className="p-mono" style={{ fontSize: 12, color: 'var(--ink-muted)' }}>{f.incidentNo}</span>
            {inc && <span className={`p-tag ${srcTag(inc)}`} style={{ height: 20, fontSize: 11 }}>{STATUS_LABEL[inc.status]}</span>}
          </div>
          {inc && (skk ? <b>{inc.title}</b> : <Link to={`/insiden/${inc.no}`} className="tl-link">{inc.title}</Link>)}
          {inc && (
            <dl className="tl-kv">
              {skk && <><dt>KKKS</dt><dd>{inc.org}</dd></>}
              <dt>PIC insiden</dt><dd>{inc.pic ?? '-'}</dd>
              <dt>Lokasi</dt><dd>{inc.location.split(' · ')[0]} · {inc.wk}</dd>
            </dl>
          )}
        </>
      )}
      {asal !== 'langsung' && kind !== 'arahan' && <span className="tl-asal">{asal === 'saran' ? 'Dari saran pemeriksa' : 'Dari arahan SKK'}</span>}
    </section>
  );
  const arahanCard = asal === 'arahan' && kind === 'insiden' && (
    <section className="p-card in-sec" aria-label="Arahan SKK">
      <h2 className="in-h">Arahan SKK</h2>
      <p style={{ margin: 0 }}>{directive?.text ?? f.action}</p>
      <dl className="tl-kv">
        <dt>Pemberi arahan</dt><dd>{f.sourceLabel ?? '-'}{userTitle(f.sourceLabel ?? '') ? '' : ' · SKK Migas'}</dd>
        <dt>Disampaikan</dt><dd>{directive ? formatWibFull(directive.at) : formatWibFull(f.createdAt)}</dd>
      </dl>
    </section>
  );

  const mainDetail = (
    <>
      {banners}
      {titleCard}
      {pemeriksaan}
      {skkBukti}
      {!verify && !isFinal(f) && !skk && (
        <FollowUpWorkCard
          f={f} giver={giver} work={work} pull={pull}
          note={note} onNote={setNote} notePhotos={notePhotos} onAttachPhoto={() => setNotePhotos(notePhotos + 1)}
          doneNote={doneNote} onDoneNote={setDoneNote}
          onStart={doStart} onAddNote={doNote} onPickFile={doFile} onRemoveFile={doRemove} onSubmit={() => setDlg('ajukan')} onWithdraw={doTarik}
        />
      )}
      {hasil}
      {batal}
      {notesCard}
      {mobile && (
        <Link to="?tab=riwayat" className="p-card in-sec" style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', textDecoration: 'none', color: 'inherit', minHeight: 48 }}>
          <b>Riwayat · {f.history.length}</b><Ic d={D.chev} size={18} />
        </Link>
      )}
    </>
  );
  const footPrimary = mobile && !skk && tab === 'detail' && (
    work && f.status === 'belum-dimulai' ? <Btn kind="primary" onClick={doStart}>Mulai kerjakan</Btn>
      : work ? <Btn kind="primary" disabled={f.evidence.length === 0} onClick={() => setDlg('ajukan')}>Ajukan selesai</Btn>
      : pull ? <Btn onClick={doTarik}>Tarik pengajuan</Btn>
      : null
  );

  const menuItems: [string, string, () => void, boolean?][] = [
    ...(canAskExt && !extPending ? [['Minta perpanjangan', 'Pemberi tugas memutuskan tanggal baru.', () => open('ext')] as [string, string, () => void]] : []),
    ...(canAskExt && extPending ? [['Batalkan permintaan', 'Permintaan perpanjangan ditarik.', () => { setDlg(null); doExtCancel(); }] as [string, string, () => void]] : []),
    ...(manage ? [['Ubah tenggat', 'Tenggat awal tetap tercatat. PIC diberi tahu.', () => open('tenggat')] as [string, string, () => void]] : []),
    ...(manage && isWorkable(f) ? [['Ganti PIC', 'PIC lama dan baru diberi tahu.', () => open('pic')] as [string, string, () => void]] : []),
    ...(canCancel ? [['Batalkan', 'Tidak berlaku lagi; data tetap tersimpan.', () => open('batal'), true] as [string, string, () => void, boolean]] : []),
  ];

  return (
    <TlShell
      title="Detail tindak lanjut" tags={mobile ? undefined : tags} crumbNo={f.no} acts={acts || null} tabs={tabs} toast={toast} onToastClose={() => setToast(null)}
      overlay={
        <>
          {dlg === 'menu' && (
            <TlSheet title="Aksi lain" onClose={() => setDlg(null)}>
              <div className="tl-sheet-list">
                {menuItems.map(([l, d, fn, danger]) => <button key={l} type="button" className={danger ? 'danger' : undefined} onClick={fn}><b>{l}</b><span className="p-cap">{d}</span></button>)}
              </div>
            </TlSheet>
          )}
          {dlg === 'ajukan' && (
            <TlDialog title="Ajukan selesai?" width={520} full={mobile} onClose={closeDlg} footer={footer('Ajukan selesai', doAjukan)}>
              <span>Bukti dikunci dan {self ? 'Anda' : giver} akan memeriksa.</span>
              {mobile && (
                <div className="p-field">
                  <span className="p-lbl" style={{ color: 'var(--ink)' }}>Catatan penyelesaian <span style={{ fontWeight: 500, color: 'var(--ink-muted)' }}>· opsional</span></span>
                  <textarea className="p-input p-area tl-field tl-area" aria-label="Catatan penyelesaian" maxLength={500} value={doneNote} onChange={(e) => setDoneNote(e.target.value)} style={{ minHeight: 72 }} />
                </div>
              )}
              <dl className="tl-kv">
                <dt>Bukti</dt><dd>{f.evidence.map((e) => e.name).join(', ')}</dd>
                <dt>Diajukan</dt><dd>{formatDate(tlNow())}</dd>
                <dt>Tenggat</dt><dd>{formatDate(f.dueAt)}</dd>
              </dl>
              {!mobile && doneNote.trim() && (<><span className="p-lbl">Catatan penyelesaian</span><div className="tl-quote">{doneNote.trim()}</div></>)}
              {extPending && <span className="p-cap">Permintaan perpanjangan yang menunggu akan gugur.</span>}
            </TlDialog>
          )}
          {dlg === 'setujui' && (
            <TlDialog title={self ? 'Periksa pekerjaan Anda sendiri?' : 'Setujui penyelesaian?'} width={480} full={mobile} onClose={closeDlg} footer={footer('Setujui', doSetujui)}>
              <span>Tindak lanjut menjadi Selesai dan bukti menjadi resmi. Status ini tidak bisa dibuka kembali.</span>
              {self && <span className="p-cap">Anda juga PIC. Riwayat mencatat "Dikerjakan dan diperiksa sendiri".</span>}
            </TlDialog>
          )}
          {dlg === 'kembalikan' && (
            <TlDialog title="Kembalikan ke PIC" width={480} full={mobile} onClose={closeDlg} footer={footer('Kembalikan', doKembalikan)}>
              <span>{f.pic} menerima alasan Anda, lalu bisa mengganti bukti dan mengajukan selesai lagi. Keterlambatan dihitung lagi sejak dikembalikan.</span>
              {reasonField()}
            </TlDialog>
          )}
          {dlg === 'tenggat' && (
            <TlDialog title="Ubah tenggat" width={480} full={mobile} onClose={closeDlg} footer={footer('Ubah tenggat', doTenggat)}>
              <span>Tenggat awal {formatDate(originalDue(f))} tetap tercatat dan dipakai untuk ketepatan. PIC diberi tahu.</span>
              {dateField('Tenggat baru', !newDue ? 'Pilih tanggal tenggat baru.' : newDue < tlNow().slice(0, 10) ? 'Tenggat baru tidak boleh sebelum hari ini.' : null, tlNow().slice(0, 10))}
              {extPending && <span className="p-cap">Permintaan perpanjangan dari {f.pic} akan gugur.</span>}
              {reasonField()}
            </TlDialog>
          )}
          {dlg === 'pic' && (
            <TlDialog title="Ganti PIC" width={480} full={mobile} onClose={closeDlg} footer={footer('Ganti PIC', doPic)}>
              <span>PIC lama dan PIC baru diberi tahu. Bukti yang belum diajukan tetap tersimpan.</span>
              <div className="p-field">
                <span className="p-lbl" style={{ color: 'var(--ink)' }}>PIC baru<span className="p-req">*</span></span>
                <select className="p-input" aria-label="PIC baru" value={newPic} onChange={(e) => setNewPic(e.target.value)}>
                  <option value="">Pilih PIC</option>
                  {picOptions(inc?.wk).filter((u) => u.name !== f.pic).map((u) => <option key={u.name} value={u.name}>{u.name} · {u.title} · {activeCount(all, u.name)} aktif</option>)}
                </select>
                {tried && !newPic && <span className="p-help err" role="alert">Pilih siapa yang mengerjakan.</span>}
              </div>
              {extPending && <span className="p-cap">Permintaan perpanjangan yang menunggu akan gugur.</span>}
              {reasonField()}
            </TlDialog>
          )}
          {dlg === 'batal' && (
            <TlDialog title="Batalkan tindak lanjut?" width={480} full={mobile} onClose={closeDlg} footer={footer('Batalkan tindak lanjut', doBatal, 'destructive')}>
              <span>Tindak lanjut {f.no} tidak berlaku lagi dan PIC diberi tahu. Data tidak dihapus dan tidak dihitung terlambat.</span>
              {reasonField()}
            </TlDialog>
          )}
          {dlg === 'ext' && (
            <TlDialog title="Minta perpanjangan" width={480} full={mobile} onClose={closeDlg} footer={footer('Kirim permintaan', doExt)}>
              <span>{giver} memutuskan permintaan ini. Tenggat awal {formatDate(originalDue(f))} tetap dipakai untuk ketepatan.</span>
              {dateField('Tenggat baru', extErr, f.dueAt.slice(0, 10))}
              {reasonField()}
            </TlDialog>
          )}
          {dlg === 'ext-ok' && f.ext && (
            <TlDialog title="Setujui perpanjangan?" width={480} full={mobile} onClose={closeDlg} footer={footer('Setujui', doExtOk)}>
              <span>{f.ext.by} meminta tenggat diundur ke {formatDate(f.ext.date)}: {f.ext.reason}</span>
              <span className="p-cap">Anda boleh mengubah tanggal sebelum menyetujui. Tenggat awal {formatDate(originalDue(f))} tetap dipakai untuk ketepatan.</span>
              <div className="p-field">
                <span className="p-lbl" style={{ color: 'var(--ink)' }}>Tenggat yang disetujui<span className="p-req">*</span></span>
                <input type="date" className="p-input" aria-label="Tenggat yang disetujui" value={newDue || f.ext.date} min={f.dueAt.slice(0, 10)} onChange={(e) => setNewDue(e.target.value)} />
                {(() => { const e = extDateErr(f, newDue || f.ext.date); return (tried || newDue) && e ? <span className="p-help err" role="alert">{e}</span> : null; })()}
              </div>
            </TlDialog>
          )}
          {dlg === 'ext-no' && f.ext && (
            <TlDialog title="Tolak perpanjangan?" width={480} full={mobile} onClose={closeDlg} footer={footer('Tolak', doExtNo)}>
              <span>Tenggat tetap {formatDate(f.dueAt)}. {f.ext.by} diberi tahu beserta alasan Anda.</span>
              {reasonField()}
            </TlDialog>
          )}
        </>
      }
    >
      {mobile ? (
        <div className="lk-stack">
          {tab === 'riwayat' ? (<><Link to="?" className="lk-alink">Kembali ke detail</Link>{riwayat}</>) : (<>{mainDetail}{sumber}{arahanCard}{rincian}</>)}
          {footPrimary && <div className="tl-mfoot">{footPrimary}</div>}
        </div>
      ) : (
        <div className="lk-grid">
          <div className="c8 lk-stack">{tab === 'riwayat' ? riwayat : mainDetail}</div>
          <aside className="c4 lk-stack">{sumber}{arahanCard}{rincian}</aside>
        </div>
      )}
    </TlShell>
  );
}
