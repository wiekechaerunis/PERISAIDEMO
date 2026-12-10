// Halaman kerja PIC penanganan. Board: P12 (detail PIC), P12g/P12h (PIC grup), P14 (Tangani), P15 (Eskalasi), P16 (Data penutupan),
// P17 (Menunggu penutupan), PS1 (Lewat tenggat), PS2/PS3 (Kronologi kosong/gagal), PS4 (Catatan gagal), PS6 (Data belum lengkap),
// PS9 (Memuat), PS11 (Dikembalikan). `?state=lewat-tenggat|kronologi-kosong|kronologi-gagal|catatan-gagal|belum-lengkap|memuat|dikembalikan`.
// Rute: /insiden/:no (detail) dan /insiden/:no/tangani (halaman kerja); mode dibaca dari path.
import { KeadaanPicCard } from '../components/handling/KeadaanPicCard';
import { demoNow } from '@/services/mock/clock';
import { HandlingResultCard } from '../components/closure/P22Parts';
import { TidyBar } from '../components/handling/TidyBar';
import { reviewerBy, reviewerOptions, reviewerTarget } from '@/lib/rbac';
import { useEffect, useState } from 'react';
import { Link, Navigate, useLocation, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { useDemoStore } from '@/services/mock/store';
import { DEMO_USERS } from '@/lib/rbac';
import { SEV_LABEL, SEV_TAG_CLS } from '@/lib/severity';
import { formatDateShort } from '@/lib/format';
import { STATUS_LABEL, STATUS_TAG, type Closure, type Incident } from '@/services/types';
import {
  closureDone, emptyClosure, escalate, handlingOf, requestClosure, respondStep, saveClosure, saveNote, takeOver, MAX_NOTE, closureTotal,
} from '@/services/mock/workflow.handling';
import { DetailShell, useDetailTab, type ToastMsg } from '../components/detail/DetailShell';
import { LocationCard } from '../components/detail/LocationCard';
import { ClosureStatusCard } from '../components/closure/SyncParts';
import { lpoMissing } from '../components/handling/LpoSection';
import { MIN_IMPACT_REASON, lossLine, opsLine, updateImpact, type ImpactPatch } from '@/services/mock/workflow.impact';
import { ClosureSubmitModal } from '../components/handling/ClosureSubmitModal';
import { ImpactDialog } from '../components/handling/ImpactDialogs';
import { IncidentSummaryCard } from '../components/detail/IncidentSummaryCard';
import { AttachmentsCard } from '../components/detail/AttachmentsCard';
import { RestrictedView } from '../components/detail/StateViews';
import { detailOf, accessOf } from '../components/detail/detailLogic';
import { HandlingLoading, HandlingShell } from '../components/handling/HandlingShell';
import {
  AuditPanel, ClosureReadonly, D, DueCard, EscalateDialog, EscalationCard, HistoryCard, HistoryItem, NextStepCard, PicSummaryCard, SaranCard,
  type HFilter,
} from '../components/handling/parts';
import { ClosureForm } from '../components/handling/ClosureForm';
import { Ic as P } from '../components/review/parts';
import { collapseHistory, effectiveDue, historyEntries, isOverdue, isPicOf, parseState, picMode, PEJABAT_NAME, DEMO_RETURN, SAMPLE_CLOSURE, typesOf, dueBadge, type HandlingState } from '../logic/handling';

import { TlCard } from '@/features/tindak-lanjut/components/TlCard';
import { TeamSection } from '../components/handling/TeamSection';
import { HUKUM_PREFIX, TAHAP_HUKUM, lastTahap, teamOf, teamPatch } from '../logic/team';
import { useDismiss } from '@/components/ui/useDismiss';
import { useRef } from 'react';
import type { TeamMember } from '@/services/types';
import { AddTlHost } from '@/features/tindak-lanjut/components/AddTlHost';

const SAMPLE_NOTE = 'Gembok panel diganti tipe anti potong. Kunci dipegang Danru.';
const ERR_NOTE = 'Catatan belum tersimpan. Teks Anda masih ada; coba lagi.';

const PREVIEW_CLOSURE: Closure = {
  ...emptyClosure(), ...SAMPLE_CLOSURE, cause: 'Celah pengamanan fisik',
  partnerNames: ['PT Garda Nusantara Sejahtera · BUJP', 'Polres Musi Banyuasin · Polri'], partners: ['bujp', 'polri'],
  evidence: [{ name: 'pompa-menyala.jpg', sizeKb: 2150, caption: 'Kondisi akhir pompa' }, { name: 'berita-acara-penggantian.pdf', sizeKb: 640, caption: 'Berita acara penggantian kabel' }],
  lossFinalIdr: 21_400_000, result: 'tidak-ada',
};

/** `incidentNo` dan `tlNew` dipakai rute /tindak-lanjut/baru (T1/T1b): halaman Tangani dengan dialog Tambah tindak lanjut terbuka. */
export function PicHandlingPage({ mode, incidentNo, tlNew }: { mode?: 'detail' | 'tangani'; incidentNo?: string; tlNew?: { dari: string | null; langkah: string | null } }) {
  const { no: routeNo = '' } = useParams();
  const no = incidentNo ?? routeNo;
  const { pathname } = useLocation();
  const [params, setParams] = useSearchParams();
  const role = useDemoStore((s) => s.role);
  const all = useDemoStore((s) => s.incidents);
  const incident = all.find((i) => i.no === no);
  const st = parseState(params.get('state'));
  const clearState = () => {
    const p = new URLSearchParams(params);
    p.delete('state');
    setParams(p, { replace: true });
  };
  const m = mode ?? (pathname.endsWith('/tangani') ? 'tangani' : 'detail');

  if (st === 'memuat') {
    return (
      <HandlingShell title={m === 'tangani' ? 'Tangani insiden' : 'Detail insiden'} busy><HandlingLoading /></HandlingShell>
    );
  }
  if (!incident || accessOf(incident, role) === 'terbatas' || !isPicOf(incident, role)) {
    return (
      <DetailShell title="Insiden" crumb={false} bell={false} centered><RestrictedView /></DetailShell>
    );
  }
  const tlSpec = tlNew ?? (params.get('tl') ? { dari: params.get('tl'), langkah: params.get('langkah') } : null);
  return (
    <>
      {m === 'tangani' ? <WorkView i={incident} st={st} clearState={clearState} /> : <DetailView i={incident} st={st} clearState={clearState} />}
      {tlSpec && <AddTlHost incident={incident} dari={tlSpec.dari} langkah={tlSpec.langkah} fromRoute={!!tlNew} />}
    </>
  );
}

export const PicWorkPage = () => <PicHandlingPage mode="tangani" />;

const statusTags = (i: Incident, escalated: boolean) => (
  <>
    {i.status === 'minta-ditutup' ? (
      <>
        <span className="p-tag t-info">Dalam penanganan</span>
        <span className="p-tag t-caution">Menunggu penutupan</span>
      </>
    ) : (
      <span className={`p-tag ${STATUS_TAG[i.status]}`}>{STATUS_LABEL[i.status]}</span>
    )}
    {escalated && <span className="p-tag t-caution">Dieskalasi</span>}
  </>
);

/* ============================ Detail (P12 ...) ============================ */

function DetailView({ i, st, clearState }: { i: Incident; st: HandlingState | null; clearState: () => void }) {
  const role = useDemoStore((s) => s.role);
  const kerawanan = useDemoStore((s) => s.kerawanan);
  const me = DEMO_USERS[role].name;
  const h = handlingOf(i);
  const mode = picMode(i, me);
  const due = effectiveDue(i, st);
  const overdue = isOverdue(due);
  const manual = !!h.escalatedTo;
  const escalated = manual || overdue || !!i.escalated;
  const working = i.status === 'dalam-penanganan';
  const d = detailOf(i);

  const [filter, setFilter] = useState<HFilter>('semua');
  const [expanded, setExpanded] = useState(false);
  const [audit, setAudit] = useState(false);
  const [dlg, setDlg] = useState(false);
  const [toast, setToast] = useState<ToastMsg | null>(null);

  const hideNotes = st === 'kronologi-kosong';
  const entries = historyEntries(i, due, hideNotes);
  const noteCount = hideNotes ? 0 : h.notes.length;
  const filtered = entries.filter((e) => (filter === 'catatan' ? e.kind === 'note' || e.kind === 'wa' : filter === 'perubahan' ? e.kind === 'sys' || e.kind === 'esc' : true));
  const { shown, hidden } = collapseHistory(filtered, expanded);

  const stored = h.closure;
  const returnedReason = working && stored?.returnReason ? { text: stored.returnReason, by: PEJABAT_NAME, at: stored.requestedAt ?? demoNow() } : st === 'dikembalikan' ? DEMO_RETURN : null;
  const closure = stored && closureDone(stored, i.severity) === closureTotal(i.severity) ? stored : st === 'dikembalikan' ? PREVIEW_CLOSURE : undefined;
  const krw = i.fromKrw ? kerawanan.find((k) => k.no === i.fromKrw) : undefined;

  const escalatedLine = manual ? `dieskalasi ke ${h.escalatedName ?? h.escalatedTo}` : overdue || i.escalated ? `dieskalasi otomatis ke ${PEJABAT_NAME}` : 'belum dieskalasi';
  const decide = useDemoStore.getState().decide;

  const doTake = () => {
    const r = decide((s) => takeOver(s, i.no, me));
    setToast(r.ok ? { text: 'Anda mengambil alih penanganan. Anggota lain diberi tahu.' } : { text: r.reason, tone: 'err' });
  };
  const [impact, setImpact] = useState(false);
  // permintaan pengguna 3 Des (menimpa gladi E3): PIC tetap bisa Perbarui dampak dari Detail kapan saja selama Dalam penanganan
  const doImpact = (p: ImpactPatch): string | null => {
    const r = decide((s) => updateImpact(s, i.no, me, p, false));
    if (!r.ok) return r.reason;
    setImpact(false);
    const x = useDemoStore.getState().incidents.find((y) => y.no === i.no);
    const lc = x?.levelChange;
    setToast({ text: lc?.dir === 'down' ? `Dampak diperbarui. Turun ke ${SEV_LABEL[lc.to]} menunggu konfirmasi Pejabat Berwenang.` : x?.severity && x.severity !== i.severity ? `Dampak diperbarui. Keparahan naik ke ${SEV_LABEL[x.severity]}.` : 'Dampak diperbarui. Tercatat di Riwayat.' });
    return null;
  };
  const [, setSp] = useSearchParams();
  const doStep = (step: string, as: 'done' | 'ignored' | null) => {
    // Jadikan tindak lanjut: buka form T1b dengan isi dari saran; langkah baru ditandai selesai setelah disimpan.
    if (as === 'done') {
      setSp((p) => {
        const n = new URLSearchParams(p);
        n.set('tl', 'saran');
        n.set('langkah', step);
        return n;
      });
      return;
    }
    decide((s) => respondStep(s, i.no, step, as));
  };
  const doEscalate = (a: { to: 'pejabat' | 'skk'; name: string; reason: string }): string | null => {
    const r = decide((s) => escalate(s, i.no, me, a));
    if (!r.ok) return r.reason;
    setDlg(false);
    setToast({ text: `Insiden dieskalasi ke ${a.name.split(' · ')[0]}.` });
    return null;
  };

  const tangani = (
    <Link to={`/insiden/${i.no}/tangani`} className="p-btn p-btn-primary">
      {returnedReason ? 'Perbaiki data penutupan' : 'Tangani insiden'}<P d={D.arrow} size={16} />
    </Link>
  );
  const acts = working || i.status === 'minta-ditutup'
    ? mode === 'grup-lain' ? null : (
      <button type="button" className="p-btn p-btn-secondary" onClick={() => setDlg(true)}><P d={D.esc} size={16} />Eskalasi</button>
    ) : null;

  const history = (
    <HistoryCard
      entries={entries} shown={shown} hidden={hidden} expanded={expanded} onToggle={() => setExpanded((v) => !v)} filter={filter}
      onFilter={(f) => { setFilter(f); setExpanded(false); }} onAudit={() => setAudit(true)} failed={st === 'kronologi-gagal'} onRetry={clearState}
      empty={noteCount === 0 && st !== 'kronologi-gagal'} incidentNo={i.no}
    />
  );
  const files = d.attachments;
  const tab = useDetailTab();
  const riwayatTab = <div className="lk-stack" style={{ maxWidth: 880 }}>{history}</div>;

  /* P17: menunggu penutupan */
  if (i.status === 'minta-ditutup' && stored) {
    const req = stored.requestedAt ?? demoNow();
    return (
      <HandlingShell title="Detail insiden" tags={statusTags(i, escalated)} acts={acts} toast={toast} onToastClose={() => setToast(null)} riwayatCount={entries.length}
        overlay={<>{dlg && <EscalateDialog onClose={() => setDlg(false)} onConfirm={doEscalate} />}{audit && <AuditPanel incident={i} due={due} onClose={() => setAudit(false)} />}</>}>
        {tab === 'riwayat' ? riwayatTab : (
        <div className="lk-grid">
          <div className="c8 lk-stack">
            {/* B-23 (P17): Data penutupan → Isi laporan → Lampiran; prompt gladi F2: kartu yang sama untuk semua peran (P22 Hasil penanganan) */}
            <HandlingResultCard i={i} hl={null} setHl={() => {}} />
            <IncidentSummaryCard incident={i} />
            {files.length > 0 && <AttachmentsCard files={files} />}
          </div>
          <aside className="c4 lk-stack">
            <ClosureStatusCard i={i} by={reviewerBy(stored.reviewers)}>
              <span className="p-cap">Batas tinjau 2 hari kerja sejak diajukan {formatDateShort(req)}, {req.slice(11, 16)}. Tenggat dinilai saat Anda mengajukan penutupan.</span>
            </ClosureStatusCard>
            <DueCard i={i} due={due} />
            {i.keadaan && <KeadaanPicCard i={i} me={me} canEdit={false} />}
            <TlCard i={i} canAdd={(i.status as string) === 'dalam-penanganan' || (i.status as string) === 'minta-ditutup'} />
            <PicSummaryCard i={i} mode={mode} closureNames={stored.partnerNames} />
            <LocationCard incident={i} />
          </aside>
        </div>
        )}
      </HandlingShell>
    );
  }

  return (
    <HandlingShell title="Detail insiden" tags={statusTags(i, escalated)} acts={acts} toast={toast} onToastClose={() => setToast(null)} riwayatCount={entries.length}
      overlay={<>{dlg && <EscalateDialog onClose={() => setDlg(false)} onConfirm={doEscalate} />}{impact && <ImpactDialog incident={i} byPejabat={false} onClose={() => setImpact(false)} onSave={doImpact} />}{audit && <AuditPanel incident={i} due={due} onClose={() => setAudit(false)} />}</>}>
      {tab === 'riwayat' ? riwayatTab : (
      <div className="lk-grid">
        <div className="c8 lk-stack">
          {mode === 'grup-lain' && (
            <div className="in-bn info sm" style={{ alignSelf: 'stretch' }}>
              <P d={D.eye} size={16} />
              <div className="body">Penanganan sudah diambil alih <b>{h.takenBy}</b> dari {i.pic ?? 'grup'}, {takenAt(i)}. Anda hanya bisa melihat.</div>
            </div>
          )}
          <IncidentSummaryCard incident={i} onUpdateImpact={working && (mode === 'solo' || mode === 'grup-saya') ? () => setImpact(true) : undefined} />
          {files.length > 0 && <AttachmentsCard files={files} />}
          {closure && returnedReason && <ClosureReadonly c={closure} reported={d.lossIdr} />}
          {/* Paritas D-7 (board P12): Riwayat sebaris di tab Detail (filter Semua · Catatan · Perubahan + Jejak audit lengkap) */}
          {history}
        </div>
        <aside className="c4 lk-stack">
          {mode === 'grup-lain' ? (
            <DueCard i={i} due={due} />
          ) : working ? (
            <NextStepCard
              i={i} mode={mode} due={due} escalatedLine={escalatedLine} notesCount={noteCount}
              closure={stored ?? (st === 'dikembalikan' ? PREVIEW_CLOSURE : undefined)} returned={returnedReason}
              onTake={doTake} onStep={doStep} onTangani={tangani}
            />
          ) : (
            <DueCard i={i} due={due} />
          )}
          {(i.keadaan || working) && <KeadaanPicCard i={i} me={me} canEdit={working && (mode === 'solo' || mode === 'grup-saya')} onToast={(text, err) => setToast(err ? { text, tone: 'err' } : { text })} />}
          {mode !== 'grup-lain' && mode !== 'grup-belum' && <TlCard i={i} canAdd={(i.status as string) === 'dalam-penanganan' || (i.status as string) === 'minta-ditutup'} />}
          {/* Paritas D-7: Ringkasan menampilkan Tim terlibat (dari bagian 2 Tangani insiden) */}
          <PicSummaryCard i={i} mode={mode} closureNames={(returnedReason ? (closure ?? stored) : stored)?.partnerNames} />
          {escalated && mode !== 'grup-lain' && <EscalationCard i={i} due={due} auto={!manual} />}
          {krw && (
            <section className="p-card in-sec">
              <h2 className="in-h">Tautan</h2>
              <a href="#krw" className="in-dup" style={{ textDecoration: 'none' }} onClick={(e) => e.preventDefault()}>
                <span className="in-mi"><P d={D.doc} size={16} /></span>
                <span className="t"><b>{krw.title}</b><span className="p-mono" style={{ fontSize: 12, color: 'var(--ink-muted)' }}>{krw.no} · Kerawanan</span></span>
              </a>
            </section>
          )}
          <LocationCard incident={i} />
        </aside>
      </div>
      )}
    </HandlingShell>
  );
}

function takenAt(i: Incident): string {
  const e = (i.timeline ?? []).find((t) => t.text.startsWith('Mengambil alih'));
  return e ? `${formatDateShort(e.at)} ${e.at.slice(11, 16)}` : 'baru saja';
}

/* ============================ Tangani (P14, P16, PS4, PS6) ============================ */

function WorkView({ i, st, clearState }: { i: Incident; st: HandlingState | null; clearState: () => void }) {
  const role = useDemoStore((s) => s.role);
  const me = DEMO_USERS[role].name;
  const navigate = useNavigate();
  const h = handlingOf(i);
  const mode = picMode(i, me);
  const d = detailOf(i);
  const due = effectiveDue(i, st);
  const decide = useDemoStore.getState().decide;

  const initial: Closure = h.closure ?? (st === 'belum-lengkap' ? { ...emptyClosure(), ...SAMPLE_CLOSURE, partners: typesOf(SAMPLE_CLOSURE.partnerNames) } : emptyClosure());
  const [form, setForm] = useState<Closure>(initial);
  // Bagian 2 bisa dibuka kapan saja selama Dalam penanganan (P16): terbuka sejak awal
  const [open, setOpen] = useState(true);
  const [rev, setRev] = useState<string[] | null>(null);
  const [showErrors, setShowErrors] = useState(st === 'belum-lengkap');
  const [note, setNote] = useState(st === 'catatan-gagal' ? SAMPLE_NOTE : '');
  const [noteErr, setNoteErr] = useState(st === 'catatan-gagal');
  // Paritas D-8 (board P14): "Hasil tindakan sebelumnya" dihapus; diganti "Ada perkembangan proses hukum?" (tersimpan di teks catatan)
  const [tahap, setTahap] = useState<string | null>(null);
  const [impEdit, setImpEdit] = useState(false);
  const [thOpen, setThOpen] = useState(false);
  const thRef = useRef<HTMLDivElement>(null);
  useDismiss(thOpen, thRef, () => setThOpen(false));
  const [, setSp] = useSearchParams();
  const [toast, setToast] = useState<ToastMsg | null>(st === 'catatan-gagal' ? { text: ERR_NOTE, tone: 'err' } : null);
  const [detail, setDetail] = useState(false);
  const [dlg, setDlg] = useState(false);
  const [ask, setAsk] = useState(false);
  const [askErr, setAskErr] = useState<string | null>(null);
  // Dampak akhir (keputusan Mino 3 Des): terisi dari dampak terakhir; disimpan lewat Simpan draf / Ajukan penutupan
  // isian sama dengan Perbarui dampak; mengikuti dampak terbaru (mis. sesudah PIC memperbarui dari Detail)
  const impactOf = (): ImpactPatch => ({ ops: d.ops, opsHours: d.opsHours, ongoing: d.ongoing, opsUnknown: !!d.opsUnknown, casualties: { ...d.casualties }, lossIdr: d.lossIdr, lossUnknown: !!d.lossUnknown, reason: '' });
  const [imp, setImp] = useState<ImpactPatch>(impactOf);
  const [impErr, setImpErr] = useState<string | null>(null);
  const impKey = JSON.stringify([d.ops, d.opsHours, d.ongoing, d.opsUnknown, d.casualties, d.lossIdr, d.lossUnknown]);
  useEffect(() => { setImp(impactOf()); setImpErr(null); }, [impKey]); // eslint-disable-line react-hooks/exhaustive-deps
  const impChanged = opsLine(imp) !== opsLine(d) || lossLine(imp) !== lossLine(d) || JSON.stringify(imp.casualties) !== JSON.stringify(d.casualties) || imp.ongoing !== d.ongoing;

  if (i.status !== 'dalam-penanganan' || mode === 'grup-belum' || mode === 'grup-lain') return <Navigate to={`/insiden/${i.no}`} replace />;

  const entries = historyEntries(i, due, false);
  const recent = entries.filter((e) => e.kind === 'note' || e.kind === 'wa').slice(0, 3);
  const done = closureDone(form, i.severity);
  // ADJ-14: 5 isian wajib; ADJ-12: LPO "Ada" wajib sumber angka + dokumen
  const complete = done === closureTotal(i.severity) && lpoMissing(form.lpo).length === 0;
  const badge = due ? dueBadge(due) : null;

  const update = (patch: Partial<Closure>) => {
    setForm((f) => ({ ...f, ...patch }));
    decide((s) => saveClosure(s, i.no, me, patch));
  };
  const save = () => {
    if (!note.trim()) return;
    const text = tahap ? `${note.trim()}\n${HUKUM_PREFIX}${tahap}` : note;
    const r = decide((s) => saveNote(s, i.no, me, text));
    if (r.ok) {
      setNote('');
      setTahap(null);
      setNoteErr(false);
      if (st === 'catatan-gagal') clearState();
      setToast({ text: 'Catatan ditambahkan ke Riwayat' });
    } else {
      setNoteErr(true);
      setToast({ text: ERR_NOTE, tone: 'err' });
    }
  };
  const submit = () => {
    if (!complete) {
      setShowErrors(true);
      return;
    }
    // isi form yang tampil (mis. data contoh ?state=belum-lengkap) dan Dampak akhir disimpan dulu, lalu diajukan
    if (saveImpact() === false) { setAsk(false); return; }
    decide((s) => saveClosure(s, i.no, me, closureWithImpact()));
    const r = decide((s) => requestClosure(s, i.no, me, rev));
    if (r.ok) navigate(`/insiden/${i.no}`, { state: { toast: `Penutupan diajukan ke ${reviewerTarget(rev, reviewerOptions(me))}` } });
    else setAskErr(r.reason);
  };
  /** Simpan Dampak akhir bila berubah: alasan wajib; keparahan dihitung ulang (naik langsung berlaku, turun menunggu konfirmasi). */
  const saveImpact = (): string | null | false => {
    if (!impChanged) return null;
    if (imp.reason.trim().length < MIN_IMPACT_REASON) {
      setImpErr(`Tulis alasan atau sumber info, minimal ${MIN_IMPACT_REASON} karakter.`);
      document.getElementById('dampak-akhir')?.scrollIntoView({ behavior: 'smooth', block: 'center' });
      return false;
    }
    setImpErr(null);
    const r = decide((s) => updateImpact(s, i.no, me, imp, false, 'dampak-akhir'));
    if (!r.ok) { setImpErr(r.reason); return false; }
    const x = useDemoStore.getState().incidents.find((y) => y.no === i.no);
    const lc = x?.levelChange;
    return lc?.dir === 'down' ? `Dampak diperbarui. Turun ke ${SEV_LABEL[lc.to]} menunggu konfirmasi Pejabat Berwenang.` : x?.severity && x.severity !== i.severity ? `Dampak diperbarui. Keparahan naik ke ${SEV_LABEL[x.severity]}.` : 'Dampak diperbarui. Tercatat di Riwayat.';
  };
  /** Data penutupan ikut memakai Dampak akhir (kerugian, korban, durasi) supaya layar lain membaca angka yang sama. */
  const closureWithImpact = (): Partial<Closure> => ({ ...form, lossFinalIdr: imp.lossUnknown ? null : imp.lossIdr, casualtiesFinal: imp.casualties, opsHoursFinal: imp.opsHours });
  const saveDraft = () => {
    const msg = saveImpact();
    if (msg === false) return;
    decide((s) => saveClosure(s, i.no, me, closureWithImpact()));
    setToast({ text: msg ? `${msg} Draf data penutupan tersimpan.` : 'Draf data penutupan tersimpan.' });
  };
  const impactBlocked = imp.lossUnknown || imp.opsUnknown;
  const openAsk = () => {
    if (!complete || impactBlocked) {
      setShowErrors(true);
      return;
    }
    setAskErr(null);
    setAsk(true);
  };
  const doEscalate = (a: { to: 'pejabat' | 'skk'; name: string; reason: string }): string | null => {
    const r = decide((s) => escalate(s, i.no, me, a));
    if (!r.ok) return r.reason;
    setDlg(false);
    setToast({ text: `Insiden dieskalasi ke ${a.name.split(' · ')[0]}.` });
    return null;
  };

  const team = teamOf(form);
  const onTeam = (t: TeamMember[]) => update(teamPatch(t));
  const logTeam = (text: string, msg: string) => {
    decide((s) => saveNote(s, i.no, me, text));
    setToast({ text: msg });
  };
  const doStep = (step: string, as: 'done' | 'ignored' | null) => {
    if (as === 'done') {
      setSp((p) => { const n = new URLSearchParams(p); n.set('tl', 'saran'); n.set('langkah', step); return n; });
      return;
    }
    decide((s) => respondStep(s, i.no, step, as));
  };
  const now = lastTahap(h.notes);
  const toDampak = () => { setOpen(true); setImpEdit(true); setTimeout(() => document.getElementById('dampak-akhir')?.scrollIntoView({ behavior: 'smooth', block: 'center' }), 0); };
  const acts = <button type="button" className="p-btn p-btn-secondary" onClick={() => setDlg(true)}><P d={D.esc} size={16} />Eskalasi</button>;
  const sev = i.severity;
  const handledLabel = d.handledBy.length ? d.handledBy.map((x) => ({ belum: 'Belum ada', int: 'Security internal', bujp: 'BUJP', tni: 'TNI', polri: 'Polri' }[x] ?? x)).join(', ') : '';

  return (
    <HandlingShell
      title="Tangani insiden" backTo={`/insiden/${i.no}`} acts={acts} toast={toast} onToastClose={() => setToast(null)}
      crumbs={[{ label: 'Insiden', to: '/insiden' }, { label: i.no, to: `/insiden/${i.no}` }, { label: 'Tangani insiden' }]}
      overlay={<>
        {dlg && <EscalateDialog onClose={() => setDlg(false)} onConfirm={doEscalate} />}
        {ask && <ClosureSubmitModal incident={i} options={reviewerOptions(me)} value={rev} onChange={setRev} me={me} now={demoNow()} error={askErr} onCancel={() => setAsk(false)} onConfirm={submit} />}
        {detail && (
          <>
            <div className="lk-scrim" onClick={() => setDetail(false)}></div>
            <aside className="lk-side wide" role="dialog" aria-modal="true" aria-label="Detail insiden">
              <div className="sh">
                <div style={{ display: 'flex', flexDirection: 'column', gap: 2 }}><b style={{ fontSize: 16 }}>Detail insiden</b><span className="p-cap">Hanya dibaca. Isian Anda tetap tersimpan.</span></div>
                <button type="button" className="p-ibtn ghost" style={{ width: 32, height: 32 }} aria-label="Tutup panel" onClick={() => setDetail(false)}><P d={D.close} size={16} /></button>
              </div>
              <div className="sb" style={{ overflow: 'auto' }}>
                <IncidentSummaryCard incident={i} />
                {d.attachments.length > 0 && <AttachmentsCard files={d.attachments} />}
              </div>
            </aside>
          </>
        )}
      </>}
    >
      <div className="lk-grid">
        <div className="c8 lk-stack">
          <section className="p-card in-sec">
            <div className="in-wh"><span className="no">1</span><div><h2 className="in-h">Catatan penanganan</h2><span className="p-cap">Tulis setiap langkah yang dilakukan. Bisa berkali-kali sampai insiden ditutup.</span></div></div>
            <div className="in-compose">
              <textarea
                className={'p-input p-area' + (noteErr ? ' err' : '')} aria-label="Catatan penanganan" style={{ minHeight: 88, alignItems: 'flex-start' }} maxLength={MAX_NOTE}
                placeholder="Tulis langkah penanganan, mis. lapor polisi atau perbaikan" value={note} onChange={(e) => setNote(e.target.value)}
              />
              {noteErr && <span style={{ color: 'var(--error-ink)', fontSize: 12 }}>{ERR_NOTE}</span>}
              <div className="p-field" style={{ gap: 6 }}>
                <span className="p-lbl" id="th-l" style={{ color: 'var(--ink)' }}>Ada perkembangan proses hukum? <span style={{ fontWeight: 500, color: 'var(--ink-muted)' }}>· opsional</span></span>
                <div className="in-menuwrap" ref={thRef}>
                  <button type="button" className="p-input" aria-haspopup="listbox" aria-expanded={thOpen} aria-labelledby="th-l" style={{ width: '100%', textAlign: 'left', cursor: 'pointer', font: 'inherit', color: 'inherit' }} onClick={() => setThOpen(!thOpen)}>
                    <span className={tahap ? '' : 'ph'} style={{ flex: 1 }}>{tahap ?? 'Tidak ada perkembangan'}</span>
                    <P d={D.chev} size={16} />
                  </button>
                  {thOpen && (
                    <div className="in-menu th-pop" role="dialog" aria-label="Proses hukum">
                      <div className="th-hd"><b>Perkembangan proses hukum</b><span>Pilih tahap baru bila ada. Tersimpan bersama catatan ini.</span></div>
                      <ul role="listbox" className="th-l" aria-label="Tahap proses hukum">
                        {TAHAP_HUKUM.map((t) => (
                          <li key={t} role="option" aria-selected={tahap === t} className="th-o" tabIndex={0}
                            onClick={() => { setTahap(tahap === t ? null : t); setThOpen(false); }}
                            onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); setTahap(tahap === t ? null : t); setThOpen(false); } }}>
                            <span>{t}</span>{now?.tahap === t && <span className="th-now">Saat ini</span>}
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                </div>
                {now && <span className="p-help">Saat ini: <b>{now.tahap}</b> · {formatDateShort(now.at)}</span>}
              </div>
              <TidyBar label="Catatan penanganan" value={note} onApply={setNote} />
              <div className="row">
                <button type="button" className="p-btn p-btn-ghost p-btn-sm"><P d={D.clip} size={16} />Lampirkan</button>
                {noteErr ? (
                  <button type="button" className="p-btn p-btn-secondary p-btn-sm" onClick={save}><P d={D.retry} size={16} />Coba simpan lagi</button>
                ) : (
                  <button type="button" className="p-btn p-btn-secondary p-btn-sm" disabled={!note.trim()} onClick={save}>Simpan catatan</button>
                )}
              </div>
            </div>
            <div className="lk-divider" style={{ margin: '2px 0' }}></div>
            <span className="p-lbl">Catatan terakhir</span>
            <ol className="p-tl in-kr" aria-label="Catatan terakhir">
              {recent.map((e) => <HistoryItem key={e.key} e={e} />)}
            </ol>
            <Link to={`/insiden/${i.no}`} className="lk-alink" style={{ fontSize: 12 }}>Semua catatan ada di Riwayat ({entries.length})</Link>
          </section>

          <TeamSection i={i} team={team} onChange={onTeam} onLog={logTeam} />

          <section className="p-card in-sec">
            <div className="in-wh"><span className="no">3</span><div><h2 className="in-h">Data penutupan</h2><span className="p-cap">Diisi sekali, setelah penanganan selesai. Tersimpan sebagai draf sampai diajukan.</span></div></div>
            {!open ? (
              <div className="in-ask">
                <span>Sudah selesai ditangani?</span>
                <button type="button" className="p-btn p-btn-secondary p-btn-sm" onClick={() => setOpen(true)}><P d={D.tick} size={16} />Isi data penutupan</button>
              </div>
            ) : (
              <ClosureForm teamFromSection form={form} onChange={update} showErrors={showErrors} hasMan={d.axes.includes('man')} reportedLoss={d.lossIdr} reportedHandled={handledLabel} occurredAt={i.occurredAt} opsReported={!!d.ops && d.ops !== 'tidak'} severity={i.severity} stopHours={d.ops === 'berhenti' ? d.opsHours : null} kurs={useDemoStore.getState().config.kursIdrPerUsd}
                impact={{ incident: i, value: imp, onChange: (p) => setImp((v) => ({ ...v, ...p })), changed: impChanged, reasonError: impErr, edit: impEdit }} />
            )}
          </section>

          <div className="in-bn info sm" style={{ alignSelf: 'stretch' }}>
            <P d={D.info} size={16} />
            <div className="body">Catatan langsung masuk Riwayat. Data penutupan tersimpan sebagai draf.</div>
          </div>
        </div>
        <aside className="c4 lk-stack in-sticky">
          <section className="p-card in-sec in-mini" aria-label="Ringkasan insiden">
            <span className="p-mono" style={{ fontSize: 12, color: 'var(--ink-muted)' }}>{i.no}</span>
            <b style={{ fontSize: 15, lineHeight: '21px' }}>{i.title}</b>
            <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
              {sev && <span className={`p-tag ${SEV_TAG_CLS[sev]}`}><span className="dot"></span>{SEV_LABEL[sev]}</span>}
              <span className="p-tag t-info">{STATUS_LABEL[i.status]}</span>
            </div>
            <dl className="lk-kv1" style={{ gridTemplateColumns: '96px minmax(0, 1fr)', margin: 0 }}>
              <dt>Tenggat</dt>
              <dd>
                <b>{due ? `${formatDateShort(due)} ${due.slice(0, 4)}, ${due.slice(11, 16)}` : 'Belum ditetapkan'}</b>
                {badge && <div><span className={badge.cls}><P d={D.clock} size={13} />{badge.text}</span></div>}
              </dd>
              <dt>Proses hukum</dt><dd>{now ? `${now.tahap} · ${formatDateShort(now.at)}` : 'Belum ada'}</dd>
            </dl>
            <button type="button" className="p-btn p-btn-secondary p-btn-sm" style={{ alignSelf: 'flex-start' }} onClick={() => setDetail(true)}><P d={D.doc} size={16} />Lihat detail lengkap</button>
          </section>
          <section className="p-card in-sec" aria-label="Dampak">
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}><h2 className="in-h" style={{ flex: 1 }}>Dampak</h2><span className="p-tag t-caution" title="Jadi angka resmi saat insiden ditutup.">Sementara</span></div>
            <dl className="lk-kv1" style={{ gridTemplateColumns: '96px minmax(0, 1fr)', margin: 0 }}>
              <dt>Operasi</dt><dd>{opsLine(imp)}</dd>
              <dt>Korban</dt><dd>{Object.keys(imp.casualties).length ? Object.entries(imp.casualties).map(([k, n]) => (k === 'belum' ? 'Belum diketahui' : `${n} orang`)).join(', ') : 'Tidak ada'}</dd>
              <dt>Kerugian</dt><dd>{lossLine(imp)}{imp.lossIdr && !imp.lossUnknown ? ' · perkiraan' : ''}</dd>
            </dl>
            <button type="button" className="p-btn p-btn-secondary p-btn-sm" style={{ alignSelf: 'flex-start' }} onClick={toDampak}>Perbarui dampak</button>
            <div className="in-bn caution sm"><P d={D.info} size={16} /><div className="body">Keadaan naik ke Darurat/Krisis: SKK Migas langsung diberi tahu.</div></div>
          </section>
          <SaranCard i={i} onStep={doStep} />
          <TlCard i={i} canAdd={(i.status as string) === 'dalam-penanganan' || (i.status as string) === 'minta-ditutup'} />
        </aside>
      </div>
      <div className="in-wsfoot in-wsfoot-sticky" role="region" aria-label="Aksi halaman">
        <Link to={`/insiden/${i.no}`} className="p-btn p-btn-ghost"><P d="M19 12H5M12 19l-7-7 7-7" size={16} />Kembali ke detail</Link>
        <span style={{ display: 'flex', gap: 8 }}>
          <button type="button" className="p-btn p-btn-secondary" onClick={saveDraft}>Simpan draf</button>
          <span className="in-tw">
            <button type="button" className="p-btn p-btn-primary" aria-disabled={!complete || impactBlocked} aria-describedby={complete && !impactBlocked ? undefined : 'mt2'} onClick={openAsk}>
              <P d={D.tick} size={16} />Ajukan penutupan
            </button>
            {(!complete || impactBlocked) && <span className="in-tip r" id="mt2" role="tooltip">{!complete ? `Lengkapi ${closureTotal(i.severity)} isian wajib data penutupan dulu.` : 'Kerugian dan kondisi operasi tidak boleh Belum diketahui.'}</span>}
          </span>
        </span>
      </div>
    </HandlingShell>
  );
}

