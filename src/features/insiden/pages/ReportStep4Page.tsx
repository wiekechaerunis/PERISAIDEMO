// Board: I14 / I14s / I14u (Ringkasan & Ajukan), S05 (gagal kirim), S06 (draf bentrok), S01 (validasi).
// B-13: data lengkap; "Diperiksa oleh" dan "Yang terjadi saat Anda menekan Ajukan" tidak di halaman (pindah ke modal Ajukan).
// B-4: kartu Pengajuan hanya di sini (Nomor, Status, Terakhir disimpan). B-11: dampak belum diketahui ditulis "Belum diketahui".
// Simulasi state lewat query: ?state=gagal-kirim | ?state=bentrok.
import { demoNow } from '@/services/mock/clock';
import { SKIP_WAJIB } from '@/lib/demoFlags';
import { MiniMap } from '../components/detail/LocationCard';
import { useMemo, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { Icon } from '@/components/ui/Icon';
import { formatRupiah, formatWibFull } from '@/lib/format';
import { DEMO_USERS, reviewerOptions } from '@/lib/rbac';
import { AjukanModal } from '../components/AjukanModal';
import { changedFields, similarOnResubmit } from '../logic/resubmit';
import { registeredAt } from '../components/detail/detailLogic';
import { SEV_LABEL as SEVL } from '@/lib/severity';
import { SEV_LABEL, SEV_TAG_CLS, type CasualtyKind } from '@/lib/severity';
import { ORG } from '@/services/mock/seed';
import { useDemoStore } from '@/services/mock/store';
import { ReportFormShell, allowLeaveOnce } from '../components/ReportFormShell';
import { AiMsg, CopilotFrame } from '../copilot/parts';
import { extLabel, formatSize } from '../logic/attachments';
import { STATUS_AWAL_LABEL, UNKNOWN, sourceText, useDraftStore, type Axis, type ReportDraft } from '../logic/draft';
import { saveDraftNow } from '../logic/draftSave';
import { stepsOf, STEP_ROUTES } from '../logic/steps';
import { pickedByReporter, severityLine } from '@/features/insiden/components/useSeverityChoice';
import { keadaanChoiceOf } from '../components/KeadaanCard';
import { saranKeparahanOf } from '../logic/keadaan';
import { locate } from '../logic/geo';
import { EVAKUASI_LABEL, KEADAAN_LABEL, KEADAAN_TAG_CLS, SISTEM_LABEL, TUMPAHAN_LABEL, askTumpahan, notifiesSkkKeadaan, teksSaranKeadaan } from '@/lib/severity';
import { buildIncident, nextNumber, occurredIso, siteArea, suggestedSeverityOf } from '../logic/submit';
import { needsLateReason } from '../logic/late';

const hhmm = () => demoNow().slice(11, 16);

const AXIS_LABEL: Record<Axis, string> = {
  prop: 'Properti atau operasi',
  man: 'Manusia',
  ling: 'Perhatian media',
  data: 'Data dan informasi',
};
const AXIS_ORDER: Axis[] = ['prop', 'man', 'ling', 'data'];
const CASUALTY_LABEL: Record<CasualtyKind, string> = {
  p3k: 'Luka ringan (P3K)',
  klinik: 'Dibawa ke klinik atau rumah sakit',
  berat: 'Luka berat atau cacat',
  meninggal: 'Meninggal dunia',
  belum: 'Belum diketahui',
};
const HANDLED_LABEL = { belum: 'Belum ada', int: 'Security internal', bujp: 'BUJP', tni: 'TNI', polri: 'Polri' } as const;
const handledText = (d: ReportDraft) =>
  [...d.handledBy.map((h) => HANDLED_LABEL[h]), ...(d.handledOther ? [d.handledOther] : [])].join(', ') || '—';
const lossText = (d: ReportDraft) =>
  !d.axes.includes('prop') ? 'Tidak terdampak' : d.lossUnknown ? UNKNOWN : d.lossIdr ? formatRupiah(d.lossIdr) : 'Belum diisi';
const lowerFirst = (s: string) => s.charAt(0).toLowerCase() + s.slice(1);

interface Missing {
  label: string;
  to: string;
  /** teks galat persis board bila ada */
  msg?: string;
}

/** Isian wajib yang belum lengkap (S01). */
function missingOf(d: ReportDraft): Missing[] {
  const m: Missing[] = [];
  if (!d.title.trim()) m.push({ label: 'Judul', to: STEP_ROUTES.temuan });
  if (!d.story.trim()) m.push({ label: 'Apa yang terjadi', to: STEP_ROUTES.temuan });
  if (!d.infoSource) m.push({ label: 'Sumber informasi', to: STEP_ROUTES.temuan });
  // ADJ2-07 (usulan)
  if (d.kind === 'insiden' && needsLateReason(d.date, d.time) && !d.lateReason.trim()) m.push({ label: 'Alasan terlambat lapor', to: STEP_ROUTES.temuan, msg: 'Isi alasan terlambat lapor.' });
  if (d.kind === 'insiden' && !d.statusAwal) m.push({ label: 'Status saat melapor', to: STEP_ROUTES.kejadian, msg: 'Pilih status saat melapor.' });
  if (!d.date || !d.time) m.push({ label: 'Waktu kejadian', to: STEP_ROUTES.temuan });
  if (d.kind === 'insiden' && !d.evakuasi) m.push({ label: 'Evakuasi personel', to: STEP_ROUTES.kejadian, msg: 'Pilih evakuasi personel.' });
  if (d.kind === 'insiden' && !d.initialAction.trim()) m.push({ label: 'Penanganan awal', to: STEP_ROUTES.kejadian, msg: 'Isi penanganan awal.' });
  if (!d.locationName.trim()) m.push({ label: 'Lokasi kejadian', to: STEP_ROUTES.temuan });
  if (!d.category) m.push({ label: 'Kategori', to: STEP_ROUTES.kejadian });
  if (!d.securityImpact.trim()) m.push({ label: 'Dampak keamanan', to: STEP_ROUTES.kejadian });
  if (d.axes.length === 0) m.push({ label: 'Apa saja yang terdampak', to: STEP_ROUTES.kejadian });
  if (d.axes.includes('prop') && !d.ops && !d.opsUnknown) m.push({ label: 'Kondisi operasi', to: STEP_ROUTES.kejadian });
  if (d.axes.includes('prop') && d.ops === 'berhenti' && !d.opsHours && !d.ongoing) {
    m.push({ label: 'Lama operasi berhenti', to: STEP_ROUTES.kejadian, msg: 'Isi berapa jam operasi berhenti.' });
  }
  return m;
}

function opsText(d: ReportDraft): string {
  if (!d.axes.includes('prop')) return 'Tidak terdampak';
  if (d.opsUnknown) return UNKNOWN;
  if (!d.ops) return 'Tidak terdampak';
  const h = d.opsHours ? ` ${d.opsHours} jam` : d.ongoing ? ' (masih berlangsung)' : '';
  if (d.ops === 'berhenti') return `Berhenti${h}`;
  if (d.ops === 'sebagian') return `Terganggu${h}`;
  return 'Tidak terganggu';
}
function casualtyText(d: ReportDraft): string {
  const entries = d.axes.includes('man') ? (Object.entries(d.casualties) as [CasualtyKind, number][]) : [];
  if (entries.length === 0) return 'Tidak terdampak';
  return entries.map(([k, n]) => (k === 'belum' ? CASUALTY_LABEL[k] : `${CASUALTY_LABEL[k]}: ${n}`)).join(', ');
}

export function ReportStep4Page() {
  const navigate = useNavigate();
  const [params, setParams] = useSearchParams();
  const draft = useDraftStore((s) => s.draft);
  const resetDraft = useDraftStore((s) => s.resetDraft);
  const patchDraft = useDraftStore((s) => s.patch);
  const [confirm, setConfirm] = useState(false);
  const incidents = useDemoStore((s) => s.incidents);
  const config = useDemoStore((s) => s.config);
  const role = useDemoStore((s) => s.role);
  const addIncident = useDemoStore((s) => s.addIncident);
  const [failed, setFailed] = useState(params.get('state') === 'gagal-kirim');
  const [conflict, setConflict] = useState(params.get('state') === 'bentrok');
  const [tried, setTried] = useState(false);
  const [saved, setSaved] = useState(false);
  const time = useMemo(hhmm, []);

  const sev = draft.severity ?? suggestedSeverityOf(draft, config);
  const sevSug = suggestedSeverityOf(draft, config);
  // INS-09: SKK diberi tahu menurut Keadaan, setelah Pejabat Berwenang menyetujui (jalur cepat dihapus)
  const kc = keadaanChoiceOf(draft, config);
  const keadaan = kc.keadaan;
  const fast = notifiesSkkKeadaan(keadaan);
  const loc = draft.lat !== null && draft.lng !== null ? locate(draft.lat, draft.lng) : null;
  const sevPicked = pickedByReporter(sev, sevSug, draft.severityManual);
  const sevLbl = sev ? SEV_LABEL[sev] : 'Belum ditentukan';
  const missing = missingOf(draft);
  if (kc.needTime && draft.date) missing.push({ label: 'Jam kejadian', to: STEP_ROUTES.temuan, msg: 'Isi jam kejadian. Wajib bila ada keadaan.' });
  if (kc.needReason && draft.keadaanAlasan.trim().length < 10) missing.push({ label: 'Alasan keadaan', to: STEP_ROUTES.kejadian, msg: 'Tulis alasan memilih keadaan ini (min. 10 karakter).' });
  const nomor = draft.no ?? nextNumber('INS-SEN', incidents.map((i) => i.no));
  const category = draft.category === 'Lainnya' && draft.categoryOther ? draft.categoryOther : (draft.category ?? '—');
  const lokasi = draft.patokan || draft.locationName || '—';
  const unaffected = AXIS_ORDER.filter((a) => !draft.axes.includes(a)).map((a) => AXIS_LABEL[a]);
  const affected = AXIS_ORDER.filter((a) => draft.axes.includes(a)).map((a) => AXIS_LABEL[a]);
  const withCaption = draft.attachments.filter((a) => a.caption.trim()).length;
  const sevWhy = sevPicked && draft.severityReason ? 'Alasan: ' + draft.severityReason : saranKeparahanOf(draft, config).alasan;

  const me = DEMO_USERS[role].name;
  // ADJ-01: pengaju yang juga pemeriksa tetap muncul. Demo: ?pemeriksa=sendiri menambahkan pengguna aktif ke daftar (board I14ma).
  const options = params.get('pemeriksa') === 'sendiri' ? [...reviewerOptions(me), me] : reviewerOptions(me);
  /** Ajukan (footer) membuka modal "Ajukan laporan?" (B-14) bila isian wajib lengkap. */
  // ADJ-11 (PB2, PB3): ajukan ulang laporan Perlu perbaikan; nomor dan waktu registrasi tetap
  const stored = draft.no ? incidents.find((x) => x.no === draft.no) : undefined;
  const resubmit = stored?.status === 'perlu-perbaikan';
  const changed = resubmit && stored ? changedFields(stored, draft) : [];
  const twins = resubmit && changed.length ? similarOnResubmit(draft.no!, draft, incidents, stored?.duplicateDecided ?? []) : [];
  const [twinOpen, setTwinOpen] = useState(false);
  const [twinOk, setTwinOk] = useState(false);
  const submit = () => {
    if (conflict) return;
    if (missing.length > 0 && !SKIP_WAJIB) {
      setTried(true);
      return;
    }
    if (twins.length && !twinOk) return setTwinOpen(true);
    setConfirm(true);
  };
  const doSubmit = () => {
    setConfirm(false);
    // Ajukan = simpan + ajukan (B-9): draf tersimpan memakai nomornya dan riwayatnya tetap
    const prev = draft.no ? useDemoStore.getState().incidents.find((i) => i.no === draft.no) : undefined;
    const no = draft.no ?? nextNumber('INS-SEN', useDemoStore.getState().incidents.map((i) => i.no));
    const built = buildIncident(draft, no, prev?.reporter ?? DEMO_USERS[role].name, ORG, config);
    const again = prev?.status === 'perlu-perbaikan';
    const tl = again ? [{ at: demoNow(), by: DEMO_USERS[role].name, text: `Mengajukan ulang laporan.${changed.length ? ` Yang diubah: ${changed.join(', ')}.` : ''}` }] : (built.timeline ?? []);
    addIncident({
      ...built, reviewers: draft.reviewers, timeline: [...(prev?.timeline ?? []), ...tl],
      // ADJ-11: kecocokan yang ditandai pelapor disimpan agar tidak ditanyakan lagi; laporan diperiksa ulang
      possibleDuplicate: (twinOk && twins.length > 0) || !!prev?.possibleDuplicate,
      duplicateDecided: [...(prev?.duplicateDecided ?? []), ...(twinOk ? twins.map((x) => x.no) : [])],
    });
    allowLeaveOnce();
    navigate(`/insiden/${no}`, {
      state: { toast: again ? 'Laporan diajukan ulang. Waktu registrasi tetap.' : fast ? 'Insiden diajukan.' : 'Insiden diajukan.' },
    });
    resetDraft();
  };
  const reload = () => {
    setConflict(false);
    const p = new URLSearchParams(params);
    p.delete('state');
    setParams(p, { replace: true });
  };

  const main = (
    <>
      {resubmit && stored?.revisionReason && (
        <section className="p-card in-sec" style={{ background: 'color-mix(in srgb, var(--caution-bg) 45%, var(--surface))' }}>
          <h2 className="p-h2">Catatan pemeriksa</h2>
          <span>“{stored.revisionReason}”</span>
          {changed.length > 0 && <span className="p-cap">Yang sudah Anda ubah: {changed.join(', ')}</span>}
        </section>
      )}
      {conflict && (
        <div className="in-bn err" role="alert">
          <Icon name="warn" size={18} />
          <div className="body">
            <b>Draf sudah diubah oleh Andi Pratama</b> pukul 07:12 WIB. Muat ulang untuk melihat versi terbaru. Perubahan Anda belum
            tersimpan.
            <div className="acts">
              <button type="button" className="p-btn p-btn-secondary p-btn-sm" style={{ background: 'var(--surface)' }} onClick={reload}>
                Muat ulang
              </button>
            </div>
          </div>
        </div>
      )}
      {tried && missing.length > 0 && (
        <div className="in-bn err" role="alert">
          <Icon name="warn" size={18} />
          <div className="body">
            <b>{missing.length} isian belum lengkap.</b> Lengkapi lalu ajukan lagi dari Ringkasan.
            <ul style={{ margin: '6px 0 0', paddingLeft: 18 }}>
              {missing.map((x) => (
                <li key={x.label}>
                  {x.msg ?? `${x.label} belum diisi.`} <Link to={x.to} className="lk-alink">Isi {x.label}</Link>
                </li>
              ))}
            </ul>
          </div>
        </div>
      )}

      <section className="p-card">
        <div className="lk-card-head" style={{ marginBottom: 0 }}>
          <div className="hero-top">
            <span className="p-tag t-info">Insiden</span>
            {keadaan && <span className={'p-tag ' + KEADAAN_TAG_CLS[keadaan]}><span className="dot"></span>{KEADAAN_LABEL[keadaan]}</span>}
            <span className={'p-tag ' + (sev ? SEV_TAG_CLS[sev] : 't-draft')}><span className="dot"></span>{sevLbl}</span>
          </div>
          <Link to={STEP_ROUTES.temuan} className="p-tbtn">Ubah</Link>
        </div>
        <h2 className="hero-ttl">{draft.title || '—'}</h2>
        <dl className="lk-kv1">
          <dt>Waktu kejadian</dt><dd>{formatWibFull(occurredIso(draft))}</dd>
          <dt>Lokasi</dt>
          <dd>
            {lokasi}
            <span className="p-cap" style={{ display: 'block' }}>{[siteArea(draft.locationName) || draft.locationName, draft.wk].filter(Boolean).join(' · ')}</span>
            {loc && (loc.outside
              ? <span className="p-tag t-caution" style={{ height: 20, marginTop: 4 }}>Di luar cakupan WK</span>
              : <span className="p-tag t-ok" style={{ height: 20, marginTop: 4 }}>Dalam {loc.wk}</span>)}
          </dd>
          <dt>Kategori</dt>
          <dd>
            {category}
            {draft.jenis && <span className="p-cap" style={{ display: 'block' }}>{draft.jenis === 'Lainnya' && draft.jenisOther ? draft.jenisOther : draft.jenis}</span>}
          </dd>
          <dt>Apa yang terjadi?</dt><dd>{draft.story || '—'}</dd>
          <dt>Sumber informasi</dt><dd>{draft.infoSource ? sourceText(draft.infoSource, draft.reportedBy) : '—'}</dd>
          <dt>Status saat melapor</dt><dd>{draft.statusAwal ? STATUS_AWAL_LABEL[draft.statusAwal] : '—'}</dd>
          {draft.lateReason.trim() && <><dt>Alasan terlambat lapor</dt><dd>{draft.lateReason}</dd></>}
        </dl>
        <div className="stats">
          <div><span className="k">Operasi</span><b>{opsText(draft)}</b></div>
          <div><span className="k">Korban</span><b>{casualtyText(draft)}</b></div>
          <div>
            <span className="k">Perkiraan kerugian</span>
            <b>{lossText(draft)}</b>
            {draft.axes.includes('prop') && draft.lossUnknown && <span className="p-cap">Masih dihitung · diperbarui selama penanganan</span>}
          </div>
        </div>
      </section>

      <section className="p-card">
        <div className="lk-card-head" style={{ marginBottom: 12 }}>
          <h2 className="p-h2">Kejadian &amp; dampak</h2>
          <Link to={STEP_ROUTES.kejadian} className="p-tbtn">Ubah</Link>
        </div>
        <dl className="lk-kv1">
          <dt>Yang terdampak</dt>
          <dd>
            {affected.length ? affected.join(', ') : '—'}
            {unaffected.length > 0 && (
              <span className="p-cap" style={{ display: 'block' }}>
                {unaffected.map((u, i) => (i === 0 ? u : lowerFirst(u))).join(', ')}: tidak terdampak
              </span>
            )}
          </dd>
          <dt>Dampak keamanan</dt><dd>{draft.securityImpact || '—'}</dd>
          <dt>Lokasi lengkap</dt>
          <dd>
            {draft.locationName || lokasi}
            <span className="p-cap" style={{ display: 'block' }}>
              {draft.patokan && draft.patokan !== lokasi ? `Patokan: ${draft.patokan} · ` : ''}
              {[siteArea(draft.locationName), draft.wk].filter(Boolean).join(' · ')}
              {draft.lat !== null && draft.lng !== null && (
                <>
                  {draft.wk ? ' · ' : ''}
                  <span className="p-mono">{draft.lat}, {draft.lng}</span>
                </>
              )}
            </span>
            {/* [USULAN PM 3 Des] peta kecil statis: pin titik laporan + batas WK; klik = Ubah (langkah Waktu & lokasi) */}
            {draft.lat !== null && draft.lng !== null && (
              <span style={{ display: 'block', marginTop: 8 }}>
                <MiniMap label={`Peta titik laporan ${draft.lat}, ${draft.lng}`} height={160} wk={draft.wk || undefined} onOpen={() => navigate(STEP_ROUTES.temuan)} />
              </span>
            )}
          </dd>
          <dt>Keparahan</dt>
          <dd>
            {severityLine(sev, sevSug, draft.severityManual)}
            <span className="p-cap" style={{ display: 'block' }}>{sevWhy}</span>
          </dd>
          <dt>Keadaan</dt>
          <dd>
            {keadaan ? KEADAAN_LABEL[keadaan] : 'Tanpa keadaan'}
            {kc.differs
              ? ' · dipilih pelapor (saran sistem ' + (kc.saran.keadaan ? KEADAAN_LABEL[kc.saran.keadaan] : 'tanpa keadaan') + ')'
              : kc.saran.status === 'belum' ? '' : ' · sesuai saran sistem'}
            <span className="p-cap" style={{ display: 'block' }}>{kc.differs && draft.keadaanAlasan.trim() ? 'Alasan: ' + draft.keadaanAlasan : teksSaranKeadaan(kc.saran)}</span>
          </dd>
          {draft.axes.includes('ling') && (<><dt>Perhatian media</dt><dd>{draft.envNote || '—'}</dd></>)}
          {draft.axes.includes('data') && (
            <>
              <dt>Data dicuri atau bocor</dt><dd>{draft.dataNote || '—'}</dd>
              <dt>Jaringan atau sistem terganggu</dt><dd>{draft.sistem ? SISTEM_LABEL[draft.sistem] : '—'}</dd>
            </>
          )}
          {draft.kind === 'insiden' && (<><dt>Evakuasi personel</dt><dd>{draft.evakuasi ? EVAKUASI_LABEL[draft.evakuasi] : '—'}</dd></>)}
          {askTumpahan(draft.category) && (<><dt>Tumpahan</dt><dd>{draft.tumpahan ? TUMPAHAN_LABEL[draft.tumpahan] : '—'}</dd></>)}
          <dt>Penanganan di lokasi</dt>
          <dd>
            {handledText(draft)}
            {draft.initialAction.trim() && <span className="p-cap" style={{ display: 'block' }}>Penanganan awal: {draft.initialAction}</span>}
          </dd>
        </dl>
      </section>

      <section className="p-card">
        <div className="lk-card-head" style={{ marginBottom: 12 }}>
          <h2 className="p-h2">Lampiran · {draft.attachments.length} file</h2>
          <Link to={STEP_ROUTES.lampiran} className="p-tbtn">Ubah</Link>
        </div>
        {draft.attachments.length === 0 ? (
          <span className="p-cap">Tidak ada lampiran.</span>
        ) : (
          <div className="p-files">
            {draft.attachments.map((a) => (
              <div className="p-file" key={a.id}>
                <span className="fi">{extLabel(a.name)}</span>
                <div className="grow">
                  <b style={{ minWidth: 0, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }} title={a.name}>{a.name}</b>
                  <span className="p-row" style={{ gap: 8, flexWrap: 'wrap' }}><span className="p-cap">{formatSize(a.sizeKb)}</span></span>
                  {a.caption && (
                    <span className="p-cap" style={{ color: 'var(--ink-subtle)' }}>
                      <span style={{ color: 'var(--ink-muted)', fontWeight: 600 }}>Keterangan:</span> {a.caption}
                    </span>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

    </>
  );

  const cpTxt = fast
    ? `Keadaan ${KEADAAN_LABEL[keadaan!]}, jadi SKK Migas langsung diberi tahu setelah Pejabat Berwenang menyetujui.`
    : keadaan
      ? `Keadaan Mendesak: laporan masuk ke Pejabat Berwenang dulu; setelah disetujui tampil di dashboard SKK Migas tanpa notifikasi.`
      : `Laporan masuk ke Pejabat Berwenang dulu; SKK Migas melihatnya setelah disetujui.`;

  const aside = (
    <>

      <section className="p-card">
        <div className="lk-card-head" style={{ marginBottom: 12 }}><h2 className="p-h2">Pengajuan</h2></div>
        <dl className="lk-kv1">
          <dt>Nomor</dt><dd><span className="p-mono" style={{ fontSize: 12 }}>{nomor}</span></dd>
          <dt>Status</dt><dd>{resubmit ? <span className="p-tag t-caution">Perlu perbaikan</span> : <span className="p-tag t-draft">Draf</span>}</dd>
          {resubmit && stored && (
            <>
              <dt>Waktu registrasi</dt><dd>{formatWibFull(registeredAt(stored))}<div className="p-cap">Tetap, tidak berubah saat diajukan ulang</div></dd>
              <dt>Diperiksa ulang</dt><dd>Pejabat Berwenang sesuai alur<div className="p-cap">Laporan diperiksa lagi setelah diajukan ulang</div></dd>
            </>
          )}
          <dt>Terakhir disimpan</dt><dd>{draft.savedAt ? formatWibFull(draft.savedAt) : 'Belum disimpan'}</dd>
        </dl>
      </section>
      <CopilotFrame status="Memeriksa sebelum diajukan">
        <div className="cp-th" role="log" aria-live="polite">
          <AiMsg time={time}>
            Laporan hampir siap. Saya cek ulang semua isian:
            <ul className="cp-chk">
              {missing.length === 0 ? (
                <li><span className="ok"><Icon name="check" size={13} /></span>Semua isian wajib sudah terisi</li>
              ) : (
                <li className="w">
                  <span className="wr"><Icon name="warn" size={12} /></span>
                  <span>{missing.length} isian wajib belum terisi: {missing.map((x) => x.label.toLowerCase()).join(', ')}</span>
                </li>
              )}
              {draft.aiFilled.length > 0 && (
                <li><span className="ok"><Icon name="check" size={13} /></span>{draft.aiFilled.length} isian dari saran AI sudah Anda pakai</li>
              )}
              {withCaption > 0 && (
                <li><span className="ok"><Icon name="check" size={13} /></span>{withCaption} lampiran dengan keterangan</li>
              )}
              {draft.attachments.length - withCaption > 0 && (
                <li className="w"><span className="wr"><Icon name="warn" size={12} /></span><span>{draft.attachments.length - withCaption} lampiran belum berketerangan</span></li>
              )}
            </ul>
          </AiMsg>
          <AiMsg time={time}>
            {cpTxt} Saya tidak mengajukan laporan; tekan <b>Ajukan</b> di bawah bila semuanya sudah sesuai.
          </AiMsg>
        </div>
        <div className="cp-cm">
          <div className="in">Ketik ceritamu di sini…</div>
          <button type="button" className="ib" aria-label="Lampirkan foto"><Icon name="attach" size={16} /></button>
          <button type="button" className="ib send" aria-label="Kirim"><Icon name="send" size={16} /></button>
        </div>
      </CopilotFrame>
      {failed && (
        <div className="in-toastpos rb-toast">
          <div className="p-toast err" role="alert">
            <span className="ti"><Icon name="close" size={12} /></span>
            <span className="msg">Laporan belum terkirim. Periksa koneksi lalu coba lagi.</span>
            <button type="button" className="p-ibtn ghost" style={{ width: 28, height: 28 }} aria-label="Tutup notifikasi" onClick={() => setFailed(false)}>
              <Icon name="close" size={15} />
            </button>
          </div>
        </div>
      )}
      {saved && !failed && (
        <div className="in-toastpos rb-toast">
          <div className="p-toast" role="status">
            <span className="ti"><Icon name="check" size={12} /></span>
            <span className="msg">Draf disimpan.</span>
            <button type="button" className="p-ibtn ghost" style={{ width: 28, height: 28 }} aria-label="Tutup notifikasi" onClick={() => setSaved(false)}>
              <Icon name="close" size={15} />
            </button>
          </div>
        </div>
      )}
    </>
  );

  return (
    <>
    {confirm && (
      <AjukanModal
        no={nomor} title={draft.title} keadaan={keadaan} severity={sev} suggested={sevSug} manual={draft.severityManual} reason={draft.severityReason} options={options} reviewers={draft.reviewers} confirmLabel={resubmit ? 'Ajukan ulang' : undefined}
        onReviewers={(v) => patchDraft({ reviewers: v })} me={me} onCancel={() => setConfirm(false)} onConfirm={doSubmit}
      />
    )}
    {twinOpen && (
      <>
        <div className="in-scrim" onClick={() => setTwinOpen(false)}></div>
        <div className="in-dlg" role="dialog" aria-modal="true" aria-labelledby="tw-t">
          <div className="p-dialog" style={{ width: 600 }}>
            <div className="dh"><h3 id="tw-t">Ada laporan mirip setelah Anda mengubah {changed.join(', ')}</h3></div>
            <div className="db" style={{ gap: 12 }}>
              <span className="p-cap">Yang Anda ubah: <b>{changed.join(', ')}</b> · lokasi, waktu kejadian, dan kategori dicek ulang karena salah satunya berubah</span>
              {twins.map((x) => (
                <div key={x.no} className="in-dup">
                  <span className="t">
                    <b>{x.title}</b>
                    <span className="m"><span className="p-mono">{x.no}</span><span>· {x.category} · {formatWibFull(x.occurredAt)} · dilaporkan {x.reporter}</span></span>
                  </span>
                  {x.severity && <span className="p-tag">{SEVL[x.severity]}</span>}
                </div>
              ))}
              {(stored?.duplicateDecided ?? []).length > 0 && (
                <span className="p-cap">{stored!.duplicateDecided!.join(', ')} tidak ditampilkan lagi karena sudah Anda tandai kemungkinan sama saat pengajuan sebelumnya.</span>
              )}
              <span className="p-cap">Pemeriksa tetap melihat penanda kemungkinan sama dan bisa menggabungkan laporan. Waktu registrasi laporan Anda tetap {stored ? formatWibFull(registeredAt(stored)) : '—'}. Laporan belum terkirim sampai Anda menekan Ajukan ulang.</span>
            </div>
            <div className="df">
              <button type="button" className="p-btn p-btn-secondary" onClick={() => setTwinOpen(false)}>Kembali ubah</button>
              <button type="button" className="p-btn p-btn-primary" onClick={() => { setTwinOk(true); setTwinOpen(false); setConfirm(true); }}>Tandai dan lanjutkan</button>
            </div>
          </div>
        </div>
      </>
    )}
    <ReportFormShell
      step={4}
      steps={stepsOf('insiden')}
      main={main}
      aside={aside}
      back={{ label: 'Sebelumnya', to: STEP_ROUTES.lampiran }}
      actions={[
        { label: 'Simpan draf', onClick: () => { saveDraftNow(); setSaved(true); } },
        { label: failed ? 'Ajukan lagi' : resubmit ? 'Ajukan ulang' : 'Ajukan', onClick: submit, variant: 'primary', disabled: conflict },
      ]}
    />
    </>
  );
}
