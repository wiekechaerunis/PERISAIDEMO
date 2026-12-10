// Detail Tindak lanjut (TLJ-01 v1.5 §4.4–4.7; board T14N/PgKartu PIC, T17 pemeriksaan, TLS1 SKK, TLP1 perpanjangan, T25/T17K dialog,
// mobile TL-M1..M3, TLM5..TLM11). Rute /tindak-lanjut/:no, `?tab=riwayat` membuka tab Riwayat (D-02).
// Desktop: kolom utama 8/12 (kartu judul + baris meta, kartu Pengerjaan / Hasil yang diajukan / Hasil, catatan progres) + kanan 4/12
// (Sumber, Arahan SKK, Rincian; D-01).
// Mobile (< 768 px): kepala dengan tahap + tiga fakta berikon, satu tombol utama di kaki, aksi jarang di menu ⋯ (D-11).
// `?aksi=setujui|kembalikan|ajukan` membuka dialog (tautan dari Tugas saya).
import { useEffect, useState, type ReactNode } from 'react';
import { Link, useParams, useSearchParams } from 'react-router-dom';
import { FileRows } from '@/components/ui/FileViewer';
import { DateField } from '@/components/ui/DateField';
import { tickWorkDay } from '@/services/mock/clock';
import { rememberFile } from '@/services/mock/fileUrls';
import { useDemoStore } from '@/services/mock/store';
import { DEMO_USERS, isSkk } from '@/lib/rbac';
import { formatDate, formatWibFull } from '@/lib/format';
import { STATUS_LABEL, type FollowUp, type Incident } from '@/services/types';
import {
  addEvidence, addFollowUpNote, approveDone, cancelFollowUp, changeFollowUpDue, decideExtension, extDateErr, isOnTime, isWorkday, lateAtFinish, lateDaysAt,
  originalDue, reasonErr as reasonErrOf, reassignFollowUp, removeEvidence, requestExtension, returnFollowUp, startFollowUp, submitDone, tlNow, verifierOf,
  withdrawExtension, withdrawSubmission, MAX_REASON,
} from '@/services/mock/workflow.followup';
import { closedAtOf } from '@/services/mock/workflow.closure';
import { Ic } from '@/features/insiden/components/review/parts';
import type { ToastMsg } from '@/features/insiden/components/detail/DetailShell';
import { TlShell } from '../components/TlShell';
import { FollowUpWorkCard } from '../components/FollowUpWorkCard';
import { ProgressNotes } from '../components/ProgressNotes';
import { DeadlineMarker } from '../components/DeadlineMarker';
import { TlDialog, TlSheet } from '../components/TlDialog';
import { SrcIc } from '../components/SrcIc';
import { SourceCell } from './TindakLanjutListPage';
import {
  ASAL_LABEL, MOD_LABEL, MOD_TAG, SOURCE_LABEL, asalNote, asalOf, canTarik, canWork, deadlineOf, deadlineShort, formatDay, isFinal, isReturned, isSelfCheck,
  isWorkable, orgOf, sourceId, sourceKindOf, tujuanText,
} from '../logic/followups';
import { useFollowUps } from '../logic/useFollowUps';
import { useTlMobile } from '../logic/useTlMobile';
import { useEnsureIncident } from '@/features/dashboard/useEnsureIncident';
import { riwayatOf } from '../logic/riwayat';
import { activeCount, picOptions, userTitle } from '../logic/users';

const D = {
  check: 'M20 6 9 17l-5-5',
  undo: 'M3 7v6h6M21 17a9 9 0 0 0-15-6.7L3 13',
  info: 'M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20zM12 16v-4M12 8h.01',
  close: 'M18 6 6 18M6 6l12 12',
  cal: 'M3 5h18v16H3zM16 3v4M8 3v4M3 10h18',
  user: 'M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM4 21a8 8 0 0 1 16 0',
  org: 'M3 21h18M5 21V7l7-4 7 4v14M9 9h1M14 9h1M9 13h1M14 13h1M9 17h1M14 17h1',
  more: 'M12 13a1 1 0 1 0 0-2 1 1 0 0 0 0 2zM19 13a1 1 0 1 0 0-2 1 1 0 0 0 0 2zM5 13a1 1 0 1 0 0-2 1 1 0 0 0 0 2z',
  chev: 'm9 18 6-6-6-6',
  alert: 'M12 9v4M12 17h.01M10.3 3.9 1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0z',
};
const STEPS = ['Belum dimulai', 'Dikerjakan', 'Menunggu pemeriksaan', 'Selesai'];
const stepOf = (f: FollowUp) => (f.status === 'belum-dimulai' ? 1 : f.status === 'menunggu-pemeriksaan' ? 3 : f.status === 'selesai' ? 4 : 2);
/** Format bukti yang diterima (C-7): foto, video MP4/MOV/WEBM, PDF, DOCX, XLSX; maks. 10 MB per file. */
const EVIDENCE_EXT = /\.(jpe?g|png|heic|heif|gif|webp|mp4|mov|webm|pdf|docx|xlsx)$/i;
const MAX_FILE = 10 * 1024 * 1024;

const Btn = ({ children, onClick, kind = 'secondary', disabled, sm }: { children: ReactNode; onClick: () => void; kind?: 'primary' | 'secondary' | 'destructive'; disabled?: boolean; sm?: boolean }) => (
  <button type="button" className={`p-btn p-btn-${kind}${sm ? ' p-btn-sm' : ''}`} onClick={onClick} disabled={disabled} aria-disabled={disabled || undefined}>{children}</button>
);
const Chip = ({ d, children }: { d?: string; children: ReactNode }) => (
  <span className="lk-meta">{d && <svg className="p-ic" viewBox="0 0 24 24" aria-hidden="true"><path d={d} /></svg>}{children}</span>
);

function StatusPage({ title, text }: { title: string; text: string }) {
  return (
    <TlShell title="Detail tindak lanjut">
      <section className="p-card"><div className="lk-es es" role="status"><b>{title}</b><span className="p-cap">{text}</span><Link to="/tindak-lanjut" className="p-btn p-btn-secondary p-btn-sm">Kembali ke Tindak lanjut</Link></div></section>
    </TlShell>
  );
}

/** Daftar bukti (D-06, board T17/TLS1): "Bukti · {n}" + Unduh semua, nama, ukuran, pengunggah, waktu, Pratinjau; tag per file. */
function Evidence({ f, tag, newSince, label = 'Bukti' }: { f: FollowUp; tag?: { text: string; cls: string }; newSince?: string; label?: string }) {
  if (f.evidence.length === 0) return <span className="p-cap">Belum ada bukti.</span>;
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
      <div className="p-row" style={{ justifyContent: 'space-between' }}>
        <span className="p-lbl">{label} · {f.evidence.length}</span>
        <button type="button" className="lk-alink tl-btnlink">Unduh semua</button>
      </div>
      <FileRows
        files={f.evidence.map((e) => ({ ...e, at: e.at ?? f.submittedAt ?? f.createdAt, by: f.pic }))} label={label}
        extra={(e) => (
          <span style={{ display: 'inline-flex', gap: 4 }}>
            {newSince && e.at && e.at > newSince && <span className="p-tag t-info">Baru</span>}
            {tag && <span className={`p-tag ${tag.cls}`}>{tag.text}</span>}
          </span>
        )}
      />
    </div>
  );
}

type Dlg = 'ajukan' | 'setujui' | 'kembalikan' | 'tenggat' | 'pic' | 'batal' | 'ext' | 'ext-ok' | 'ext-no' | 'tarik' | 'menu' | null;

/** Peran pemberi tugas di sumbernya (Rincian, board T14N/T17): PIC insiden, Pejabat Berwenang, atau jabatan. */
function giverRole(giver: string, inc?: Incident): string {
  if (inc?.pic && inc.pic === giver) return 'PIC insiden';
  if (giver === DEMO_USERS.pejabat.name) return 'Pejabat Berwenang';
  return userTitle(giver);
}

export function TindakLanjutDetailPage() {
  const { no = '' } = useParams();
  const [params, setParams] = useSearchParams();
  const role = useDemoStore((s) => s.role);
  const incidents = useDemoStore((s) => s.incidents);
  const decide = useDemoStore((s) => s.decide);
  const all = useFollowUps();
  const f = all.find((x) => x.no === no);
  // demo 11 Des: sumber TL KKKS lain bisa insiden Dashboard yang belum ada di store; dibuat sekali agar kartu Sumber lengkap
  useEnsureIncident(f?.incidentNo);
  const mobile = useTlMobile();
  const [toast, setToast] = useState<ToastMsg | null>(null);
  const [dlg, setDlg] = useState<Dlg>(null);
  const [dlgErr, setDlgErr] = useState<string | null>(null);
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
  const verify = isGiver && f.status === 'menunggu-pemeriksaan';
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
  const dl = deadlineOf(f);
  const dlShort = deadlineShort(dl);
  const dlTone = dl?.late ? 'late' : dl?.soon ? 'soon' : '';
  const srcText = kind === 'arahan' ? 'Arahan SKK' : `${SOURCE_LABEL[kind]} ${sourceId(f)}`;

  const run = (r: { ok: true } | { ok: false; reason: string }, text: string | null) => {
    if (r.ok) {
      setToast(text ? { text } : null);
      setDlg(null);
      setDlgErr(null);
      setTried(false);
      return true;
    }
    // U-1 #20: gagal saat dialog terbuka tampil sebagai banner di atas isi dialog; isian tidak hilang
    if (dlg && dlg !== 'menu') setDlgErr(r.reason);
    else setToast({ text: r.reason, tone: 'err' });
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
  /** Unggah bukti (C-7): foto, video MP4/MOV/WEBM, PDF, DOCX, XLSX, maks. 10 MB; file disimpan sebagai object URL untuk pratinjau. */
  const doFile = (file: File) => {
    if (!EVIDENCE_EXT.test(file.name)) { setToast({ text: 'Format file tidak didukung. Pakai foto, video (MP4, MOV, WEBM), PDF, DOCX, atau XLSX.', tone: 'err' }); return; }
    if (file.size > MAX_FILE) { setToast({ text: `${file.name} lebih dari 10 MB. Pilih file yang lebih kecil.`, tone: 'err' }); return; }
    const meta = { name: file.name, sizeKb: Math.max(1, Math.round(file.size / 1024)) };
    if (f.evidence.some((e) => e.name === meta.name)) { setToast({ text: `${file.name} sudah ada di daftar bukti.`, tone: 'err' }); return; }
    if (run(decide((s) => addEvidence(s, f.no, me, meta)), 'Bukti ditambahkan.')) rememberFile(meta, file);
  };
  const doTenggat = () => {
    setTried(true);
    if (!newDue || reasonErr || (newDue && !isWorkday(newDue))) return;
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

  const open = (d: Dlg) => { setTried(false); setDlgErr(null); setReason(''); setNewDue(''); setNewPic(''); setDlg(d); };
  const closeDlg = () => { setDlg(null); setTried(false); setDlgErr(null); setReason(''); };
  /** Isian alasan semua dialog (T25, T17K, TLP1): bantuan "Wajib, minimal 10 karakter" + penghitung; galat di atasnya. */
  const reasonField = (label = 'Alasan') => (
    <div className="p-field">
      <span className="p-lbl" style={{ color: 'var(--ink)' }}>{label}<span className="p-req">*</span></span>
      <textarea className={'p-input p-area tl-field tl-area' + (tried && reasonErr ? ' err' : '')} aria-label={label} aria-invalid={tried && !!reasonErr} maxLength={MAX_REASON} value={reason} onChange={(e) => setReason(e.target.value)} style={{ minHeight: 72 }} />
      {tried && reasonErr && <span className="p-help err" role="alert">{reasonErr}</span>}
      <span className="p-help row"><span>Wajib, minimal 10 karakter</span><span>{reason.length}/{MAX_REASON}</span></span>
    </div>
  );
  /** Tanggal pakai komponen DS (bukan input tanggal bawaan browser), teks "Jumat, 13 Nov 2026". */
  const dateField = (label: string, err: string | null, min: string, help?: string, value = newDue) => (
    <div className="p-field tl-datef">
      <span className="p-lbl" style={{ color: 'var(--ink)' }}>{label}<span className="p-req">*</span></span>
      <DateField label={label} value={value} onChange={setNewDue} min={min} today={tlNow().slice(0, 10)} invalid={!!(tried && err)} format={formatDay} />
      {tried && err ? <span className="p-help err" role="alert">{err}</span> : help && <span className="p-help row"><span>{help}</span></span>}
    </div>
  );
  const errBanner = dlgErr && (
    <div className="in-bn err" role="alert">
      <Ic d={D.alert} size={18} />
      <div className="body">
        {dlg === 'ext' ? 'Permintaan belum terkirim. Coba lagi beberapa saat lagi.' : <><b>Keputusan gagal disimpan.</b> {dlgErr}</>}
      </div>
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
      {skk && <span className="p-tag t-neutral">Hanya baca</span>}
    </>
  );
  const acts = mobile || skk ? (
    !skk && (canAskExt || manage) ? <button type="button" className="p-ibtn" aria-label="Aksi lain" onClick={() => open('menu')}><Ic d={D.more} size={18} /></button> : null
  ) : (
    <>
      {pull && <Btn sm onClick={() => open('tarik')}>Tarik pengajuan</Btn>}
      {canAskExt && (extPending ? <Btn sm onClick={doExtCancel}>Batalkan permintaan</Btn> : <Btn sm onClick={() => open('ext')}><Ic d={D.cal} size={15} />Minta perpanjangan</Btn>)}
      {manage && <Btn sm onClick={() => open('tenggat')}>Ubah tenggat</Btn>}
      {manage && isWorkable(f) && <Btn sm onClick={() => open('pic')}>Ganti PIC</Btn>}
      {canCancel && <Btn sm onClick={() => open('batal')}>Batalkan</Btn>}
    </>
  );
  const tabs = mobile ? null : (
    <nav className="p-tabs" role="tablist" aria-label="Detail dan riwayat">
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
          <div className="body"><b>Dikembalikan oleh {f.returnedBy} · {f.returnedAt ? formatWibFull(f.returnedAt) : ''}</b><br />{f.returnReason}<br /><span className="p-cap">Hitungan terlambat berjalan lagi sejak dikembalikan.</span></div>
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

  const srcLink = kind === 'insiden' ? `/insiden/${f.incidentNo}` : kind === 'kerawanan' && !skk ? `/kerawanan/${f.krwNo}` : null;
  const submitWhen = f.submittedAt
    ? (isOnTime({ ...f, dueAtOriginal: undefined }) ? 'sebelum tenggat' : `terlambat ${lateDaysAt(f.dueAt, f.submittedAt)} hari kerja`)
    : '';
  /** Baris meta di bawah judul (C-7, T14N): "Tenggat {tanggal} · {n} hari lagi · dari {Sumber} {nomor}". */
  const metaLine = (withSrc: boolean) => (
    <span className="tl-meta">
      {f.status === 'selesai' ? <>Selesai {finalDate ? formatDate(finalDate) : ''}</>
        : f.status === 'dibatalkan' ? <>Dibatalkan {f.cancelledAt ? formatDate(f.cancelledAt) : ''}</>
        : <>Tenggat {formatDate(f.dueAt)}{dlShort && <> · <span className={dlTone ? `tl-tone ${dlTone}` : undefined}>{dlShort}</span></>}</>}
      {withSrc && <> · dari {srcText}</>}
    </span>
  );
  const chips = (withPic: boolean) => (
    <div className="tl-chips">
      {skk && inc && <Chip d={D.org}>{orgOf(f, incidents)}</Chip>}
      <span className="lk-meta"><SrcIc k={kind} size={14} />{srcText}</span>
      {withPic && <Chip d={D.user}>PIC: {f.pic}</Chip>}
      <Chip d={D.cal}>Tenggat {formatDate(f.dueAt)}</Chip>
    </div>
  );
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
        <li><SrcIc k={kind} size={16} />{srcLink && !skk ? <Link to={srcLink} className="tl-link">{srcText}</Link> : <span>{srcText}</span>}</li>
      </ul>
    </section>
  ) : (
    <section className="p-card in-sec tl-head" aria-label="Ringkasan tindak lanjut">
      <span className="p-mono" style={{ fontSize: 12, color: 'var(--ink-muted)' }}>{f.no}</span>
      <h2 className="in-h" style={{ fontSize: 22, lineHeight: '30px' }}>{f.action}</h2>
      {verify ? (
        <><span className="tl-meta">Diajukan oleh {f.pic} · {f.submittedAt ? formatWibFull(f.submittedAt) : ''} · {submitWhen}</span>{chips(true)}</>
      ) : skk ? (
        <>
          {f.status === 'menunggu-pemeriksaan' && f.submittedAt
            ? <span className="tl-meta">Diajukan selesai {formatDate(f.submittedAt)} · menunggu pemeriksaan {giver}</span>
            : metaLine(false)}
          {chips(false)}
        </>
      ) : metaLine(true)}
    </section>
  );

  /** Pemeriksaan (T17): kartu "Hasil yang diajukan" + "Catatan progres · {n}" + bar keputusan di kaki. */
  const pemeriksaan = verify && (
    <>
      <section className="p-card in-sec" aria-label="Hasil yang diajukan">
        <h2 className="in-h">Hasil yang diajukan</h2>
        {f.returnedAt && (
          <div className="tl-callout" role="note" aria-label="Dikembalikan sebelumnya">
            <b>Dikembalikan sebelumnya</b>
            <span>{f.returnReason}</span>
            <span className="p-cap">{f.returnedBy} · {formatWibFull(f.returnedAt)}</span>
          </div>
        )}
        {f.expectedEvidence && <div className="tl-kvcol"><span className="p-cap">Bukti yang diminta</span><span>{f.expectedEvidence}</span></div>}
        {f.completionNote && <div className="tl-kvcol"><span className="p-lbl">Catatan penyelesaian</span><p style={{ margin: 0 }}>{f.completionNote}</p></div>}
        <Evidence f={f} newSince={f.returnedAt} />
      </section>
      <section className="p-card in-sec" aria-label="Catatan progres">
        <h2 className="in-h">Catatan progres · {f.notes.length}</h2>
        <ProgressNotes notes={f.notes} />
      </section>
      <div className="tl-decide" role="region" aria-label="Keputusan pemeriksaan">
        {!mobile && <div className="tl-decide-t"><b>Periksa hasil ini</b><span className="p-cap">Anda pemberi tugas · keputusan dicatat di jejak audit</span></div>}
        <Btn onClick={() => open('kembalikan')}>Kembalikan</Btn>
        <Btn kind="primary" onClick={() => open('setujui')}>Setujui selesai</Btn>
      </div>
    </>
  );

  /** SKK (TLS1): kartu "Pengerjaan" hanya baca: bukti yang diminta, catatan penyelesaian, diajukan, bukti + status per file. */
  const skkKerja = skk && !isFinal(f) && (
    <section className="p-card in-sec" aria-label="Pengerjaan">
      <h2 className="in-h">Pengerjaan</h2>
      <dl className="lk-kv1">
        <dt>Bukti yang diminta</dt><dd>{f.expectedEvidence || '—'}</dd>
        {f.status === 'menunggu-pemeriksaan' && (
          <>
            <dt>Catatan penyelesaian</dt><dd>{f.completionNote || '—'}</dd>
            <dt>Diajukan</dt><dd>{f.pic}{f.submittedAt ? ` · ${formatWibFull(f.submittedAt)}` : ''}</dd>
          </>
        )}
      </dl>
      {f.status === 'menunggu-pemeriksaan' && f.evidence.length > 0 ? (
        <>
          <Evidence f={f} tag={{ text: 'Belum diperiksa', cls: 't-caution' }} />
          <span className="p-cap">Klik nama file atau ikon mata untuk pratinjau di panel samping.</span>
        </>
      ) : (
        // demo 11 Des ASSUMPTIONS A303: teks usulan, menunggu konfirmasi PM
        <span className="p-cap">Bukti tampil di sini setelah {f.pic} mengajukan selesai.</span>
      )}
      <p className="p-cap" style={{ margin: 0 }}>Catatan progres dan draf bukti tidak ditampilkan untuk SKK.</p>
    </section>
  );

  const hasil = f.status === 'selesai' && (
    <section className="p-card in-sec tl-verif" aria-label="Hasil">
      <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}><h2 className="in-h" style={{ flex: 1 }}>Hasil</h2><span className="p-tag t-ok">Selesai</span></div>
      <span className="p-cap">{self ? 'Dikerjakan dan diperiksa sendiri oleh' : 'Diperiksa oleh'} {f.verifiedBy} · {f.verifiedAt ? formatWibFull(f.verifiedAt) : ''}</span>
      {f.verifyNote && <div className="tl-kvcol"><span className="p-cap">Catatan pemeriksa</span><span>{f.verifyNote}</span></div>}
      {f.expectedEvidence && <div className="tl-kvcol"><span className="p-cap">Bukti yang diminta</span><span>{f.expectedEvidence}</span></div>}
      {f.completionNote && <div className="tl-kvcol"><span className="p-lbl">Catatan penyelesaian</span><p style={{ margin: 0 }}>{f.completionNote}</p></div>}
      <Evidence f={f} tag={{ text: 'Resmi', cls: 't-neutral' }} />
    </section>
  );
  const batal = f.status === 'dibatalkan' && (
    <section className="p-card in-sec" aria-label="Pembatalan">
      <div className="in-bn err" role="note"><Ic d={D.close} size={18} /><div className="body"><b>Dibatalkan oleh {f.cancelledBy === 'Sistem' ? 'sistem' : f.cancelledBy} · {f.cancelledAt ? formatWibFull(f.cancelledAt) : ''}</b><br />{f.cancelReason}<br /><span className="p-cap">Tidak dihitung terlambat.</span></div></div>
      {f.evidence.length > 0 && <Evidence f={f} tag={{ text: 'Tidak diajukan', cls: 't-neutral' }} />}
    </section>
  );
  const notesCard = !skk && isFinal(f) && (
    <section className="p-card in-sec" aria-label="Catatan progres">
      <h2 className="in-h">Catatan progres · {f.notes.length}</h2>
      <ProgressNotes notes={f.notes} />
    </section>
  );

  const riwayat = (
    <section className="p-card in-sec" aria-label="Riwayat">
      <h2 className="in-h">Riwayat · {f.history.length}</h2>
      <ol className="p-tl" aria-label="Riwayat tindak lanjut">
        {f.status === 'menunggu-pemeriksaan' && (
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

  // Kartu Sumber tampil untuk semua peran (PRD TLJ-01 D-01 menang atas board T14N yang memindahkan sumber ke Rincian).
  const role2 = giverRole(giver, inc);
  const rincian = (
    <section className="p-card in-sec" aria-label="Rincian">
      <h2 className="in-h">Rincian</h2>
      <dl className="lk-kv1 tl-rincian">
        {skk && <><dt>KKKS</dt><dd>{orgOf(f, incidents)}</dd></>}
        <dt>Jenis tindakan</dt><dd>{f.jenis ?? 'Lainnya'}</dd>
        {kind === 'insiden' && <><dt>Tujuan</dt><dd>{tujuanText(f.tujuan)}</dd></>}
        <dt>Asal</dt><dd>{ASAL_LABEL[asal]}</dd>
        <dt>PIC</dt><dd>{f.pic}</dd>
        <dt>Pemberi tugas</dt>
        <dd>
          {skk ? giver : `${giver}${role2 ? ` (${role2})` : ''}${!isGiver ? ' · juga pemeriksa' : ''}`}
          {self && <div><span className="p-tag t-neutral">Diperiksa sendiri</span></div>}
        </dd>
        <dt>Tenggat</dt>
        <dd>
          {formatDate(f.dueAt)}
          {f.status === 'dibatalkan' ? <div className="sub">Tidak dihitung terlambat</div> : dlShort && <div className={'sub' + (dlTone ? ` tl-tone ${dlTone}` : '')}>{dlShort}</div>}
        </dd>
        <dt>Tenggat awal</dt><dd>{origDiff ? <>{formatDate(originalDue(f))}<div className="sub">Dipakai untuk ketepatan</div></> : 'Sama dengan tenggat'}</dd>
        {f.status === 'selesai' && <><dt>Tanggal selesai</dt><dd>{finalDate ? formatDate(finalDate) : '-'} · {isOnTime(f) ? 'Tepat waktu' : `Terlambat ${lateAtFinish(f)} hari kerja`}<div className="sub">Tanggal selesai = tanggal pengajuan.</div></dd></>}
      </dl>
    </section>
  );
  const incStatus = inc && (inc.status === 'ditutup' && closedAtOf(inc) ? `Ditutup ${formatDate(closedAtOf(inc)!)}` : STATUS_LABEL[inc.status]);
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
          <dl className="lk-kv1">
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
          <div className="tl-srchd">
            <SrcIc k={kind} size={20} />
            <div>
              <span className="p-cap">Insiden · <span className="p-mono">{f.incidentNo}</span></span>
              {inc && <b>{inc.title}</b>}
              {asalNote(f) && <span className="p-cap">{asalNote(f)}</span>}
            </div>
          </div>
          {inc && (
            <dl className="lk-kv1">
              <dt>Kategori</dt><dd>{inc.category}</dd>
              {skk && <><dt>Status insiden</dt><dd>{incStatus}</dd></>}
              <dt>PIC insiden</dt><dd>{inc.pic ?? '—'}</dd>
            </dl>
          )}
        </>
      )}
    </section>
  );
  const arahanCard = asal === 'arahan' && kind === 'insiden' && (
    <section className="p-card in-sec" aria-label="Arahan SKK">
      <h2 className="in-h">Arahan SKK</h2>
      <dl className="lk-kv1">
        <dt>Isi arahan</dt><dd>“{(directive?.text ?? f.action).replace(/[“”]/g, '')}”</dd>
        <dt>Pemberi arahan</dt><dd>{f.sourceLabel ?? '—'}{f.sourceLabel === DEMO_USERS.pengawas.name ? ` · ${DEMO_USERS.pengawas.roleLabel}` : userTitle(f.sourceLabel ?? '') ? '' : ' · SKK Migas'}</dd>
        <dt>Disampaikan</dt><dd>{directive ? formatWibFull(directive.at) : formatWibFull(f.createdAt)} · di Detail insiden</dd>
      </dl>
    </section>
  );

  const mainDetail = (
    <>
      {banners}
      {titleCard}
      {pemeriksaan}
      {skkKerja}
      {!verify && !isFinal(f) && !skk && (
        <FollowUpWorkCard
          f={f} giver={giver} work={work} pull={pull}
          note={note} onNote={setNote} notePhotos={notePhotos} onAttachPhoto={() => setNotePhotos(notePhotos + 1)}
          doneNote={doneNote} onDoneNote={setDoneNote}
          onStart={doStart} onAddNote={doNote} onPickFile={doFile} onRemoveFile={doRemove} onSubmit={() => setDlg('ajukan')} onWithdraw={() => open('tarik')}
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
      : pull ? <Btn onClick={() => open('tarik')}>Tarik pengajuan</Btn>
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
              {errBanner}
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
          {dlg === 'tarik' && (
            <TlDialog title="Tarik pengajuan?" width={480} full={mobile} onClose={closeDlg} footer={footer('Tarik pengajuan', doTarik)}>
              {errBanner}
              <span>Status kembali Dikerjakan dan bukti bisa diubah lagi.</span>
            </TlDialog>
          )}
          {dlg === 'setujui' && (
            <TlDialog title={self ? 'Periksa pekerjaan Anda sendiri?' : 'Setujui penyelesaian?'} width={480} full={mobile} onClose={closeDlg} footer={footer('Setujui', doSetujui)}>
              {errBanner}
              <span>Tindak lanjut menjadi Selesai dan bukti menjadi resmi. Status ini tidak bisa dibuka kembali.</span>
              {self && <span className="p-cap">Anda juga PIC. Riwayat mencatat "Dikerjakan dan diperiksa sendiri".</span>}
            </TlDialog>
          )}
          {dlg === 'kembalikan' && (
            <TlDialog title="Kembalikan ke PIC" width={480} full={mobile} onClose={closeDlg} footer={footer('Kembalikan', doKembalikan)}>
              {errBanner}
              <span>{f.pic} menerima alasan Anda, lalu bisa mengganti bukti dan mengajukan selesai lagi. Hitungan terlambat berjalan lagi sejak dikembalikan.</span>
              {reasonField()}
            </TlDialog>
          )}
          {dlg === 'tenggat' && (
            <TlDialog title="Ubah tenggat" width={480} full={mobile} onClose={closeDlg} footer={footer('Ubah tenggat', doTenggat)}>
              {errBanner}
              <span>Tenggat awal {formatDate(originalDue(f))} tetap tercatat.</span>
              {dateField('Tenggat baru', !newDue ? 'Pilih tanggal tenggat baru.' : !isWorkday(newDue) ? 'Bukan hari kerja.' : null, tlNow().slice(0, 10))}
              {extPending && <span className="p-cap">Permintaan perpanjangan dari {f.pic} akan gugur.</span>}
              {reasonField()}
            </TlDialog>
          )}
          {dlg === 'pic' && (
            <TlDialog title="Ganti PIC" width={480} full={mobile} onClose={closeDlg} footer={footer('Ganti PIC', doPic)}>
              {errBanner}
              <span>PIC lama dan PIC baru diberi tahu.</span>
              <div className="p-field">
                <span className="p-lbl" style={{ color: 'var(--ink)' }}>PIC baru<span className="p-req">*</span></span>
                <select className={'p-input' + (tried && !newPic ? ' err' : '')} aria-label="PIC baru" value={newPic} onChange={(e) => setNewPic(e.target.value)}>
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
              {errBanner}
              <span>Tindak lanjut <span className="p-mono">{f.no}</span> tidak berlaku lagi dan PIC diberi tahu. Data tidak dihapus.</span>
              {reasonField()}
            </TlDialog>
          )}
          {dlg === 'ext' && (
            <TlDialog title="Minta perpanjangan tenggat" width={480} full={mobile} onClose={closeDlg} footer={footer('Kirim permintaan', doExt)}>
              <dl className="tl-extinfo">
                <dt>Tenggat berlaku</dt><dd><b>{formatDay(f.dueAt)}</b></dd>
                <dt>Tenggat awal</dt><dd>{formatDay(originalDue(f))}</dd>
                <dt>Diputus oleh</dt><dd>{giver} (pemberi tugas)</dd>
              </dl>
              {dateField('Tenggat baru', extErr, f.dueAt.slice(0, 10), 'Setelah tenggat berlaku, maks. 180 hari kerja')}
              {errBanner}
              {reasonField()}
              <span className="p-cap">Ketepatan waktu tetap dihitung dari tenggat awal.</span>
            </TlDialog>
          )}
          {dlg === 'ext-ok' && f.ext && (
            <TlDialog title="Setujui perpanjangan?" width={480} full={mobile} onClose={closeDlg} footer={footer('Setujui', doExtOk)}>
              {errBanner}
              <span>{f.ext.by} meminta tenggat diundur ke {formatDate(f.ext.date)}: {f.ext.reason}</span>
              <span className="p-cap">Anda boleh mengubah tanggal sebelum menyetujui. Tenggat awal {formatDate(originalDue(f))} tetap dipakai untuk ketepatan.</span>
              {dateField('Tenggat yang disetujui', extDateErr(f, newDue || f.ext.date), f.dueAt.slice(0, 10), undefined, newDue || f.ext.date)}
            </TlDialog>
          )}
          {dlg === 'ext-no' && f.ext && (
            <TlDialog title="Tolak perpanjangan?" width={480} full={mobile} onClose={closeDlg} footer={footer('Tolak', doExtNo)}>
              {errBanner}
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
