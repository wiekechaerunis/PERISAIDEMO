// Board mobile: M7 / M7s (Ringkasan & Ajukan), MA7 (bar AI), M5 (ganda, ?state=ganda), MS01 (validasi), MS05 (gagal kirim), MS06 (draf bentrok).
// Perilaku sama dengan ReportStep4Page: ?state=gagal-kirim | bentrok; Ajukan lewat nextNumber/buildIncident/addIncident.
// INS-08: draf dari Lapor cepat (LC3/LC3b) menampilkan tag AI/Dari foto/Perlu dicek, status unggah dan peringatan lampiran,
// Ajukan nonaktif selama unggahan belum selesai/gagal (LC3g), draf otomatis bila Ajukan gagal (LC4) atau banner (LC4b).
import { demoNow } from '@/services/mock/clock';
import { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { formatWibFull } from '@/lib/format';
import { DEMO_USERS, reviewerOptions } from '@/lib/rbac';
import { ReviewerSelect } from '@/components/ui/ReviewerSelect';
import { SEV_LABEL, SEV_TAG_CLS } from '@/lib/severity';
import { ORG } from '@/services/mock/seed';
import { useDemoStore } from '@/services/mock/store';
import { extLabel, formatSize } from '@/features/insiden/logic/attachments';
import { useDraftStore } from '@/features/insiden/logic/draft';
import { duplicateCandidates } from '@/features/insiden/logic/review';
import { STEP_ROUTES } from '@/features/insiden/logic/steps';
import { pickedByReporter, severityLine } from '@/features/insiden/components/useSeverityChoice';
import { keadaanChoiceOf } from '@/features/insiden/components/KeadaanCard';
import { EVAKUASI_LABEL, KEADAAN_LABEL, KEADAAN_TAG_CLS, notifiesSkkKeadaan, teksSaranKeadaan } from '@/lib/severity';
import { buildIncident, nextNumber, occurredIso, suggestedSeverityOf } from '@/features/insiden/logic/submit';
import { MobileShell } from '../ui/MobileShell';
import { DuplicateSheet } from './DuplicateSheet';
import { AiBar, D, Pi, StepHead, Toast, useDraftMenu } from './parts';
import { AXIS_LABEL, AXIS_ORDER, HANDLED_LABEL, casualtyText, missingOf, opsText, rupiahShort } from './step4Logic';
import { LcFileRow, useLcAttachments } from '@/features/insiden/lapor-cepat/attachments';
import { useLcStore } from '@/features/insiden/lapor-cepat/lcStore';
import { useChat } from '@/features/insiden/lapor-cepat/chatStore';
import { PERLU_DICEK_FIELDS } from '@/features/insiden/lapor-cepat/logic/assistant';
import { saveDraftNow } from '@/features/insiden/logic/draftSave';
import { LC } from '@/features/insiden/lapor-cepat/pages/LcGate';
import { CopilotFace } from '@/features/insiden/copilot/parts';
import { RoleSwitcher } from '@/components/layout/RoleSwitcher';

/** Tag kecil di label isian (board LC3): AI atau Dari foto, lalu Perlu dicek. */
function LcTags({ ai, photo, story, check }: { ai?: boolean; photo?: boolean; story?: boolean; check?: boolean }) {
  return (
    <>
      {story ? <span className="p-tag t-info" style={{ height: 18, fontSize: 11, marginLeft: 6 }}>Dari cerita</span> : photo ? <span className="p-tag t-info" style={{ height: 18, fontSize: 11, marginLeft: 6 }}>Dari foto</span> : ai ? <span className="p-tag t-info" style={{ height: 18, fontSize: 11, marginLeft: 6 }}>AI</span> : null}
      {check && <span className="p-tag t-caution" style={{ height: 18, fontSize: 11, marginLeft: 4 }}>Perlu dicek</span>}
    </>
  );
}

const TBTN = { minHeight: 44, display: 'inline-flex', alignItems: 'center' } as const;
const BANNER = { padding: '10px 12px', fontSize: 12, lineHeight: '17px' } as const;

export function MobileReportStep4Page() {
  const navigate = useNavigate();
  const [params, setParams] = useSearchParams();
  const draft = useDraftStore((s) => s.draft);
  const resetDraft = useDraftStore((s) => s.resetDraft);
  const patchDraft = useDraftStore((s) => s.patch);
  const incidents = useDemoStore((s) => s.incidents);
  const config = useDemoStore((s) => s.config);
  const role = useDemoStore((s) => s.role);
  const addIncident = useDemoStore((s) => s.addIncident);
  const [failed, setFailed] = useState(params.get('state') === 'gagal-kirim');
  const [conflict, setConflict] = useState(params.get('state') === 'bentrok');
  const [dupOpen, setDupOpen] = useState(false);
  const [tried, setTried] = useState(false);
  // INS-08 Lapor cepat
  const lcOrigin = draft.origin === 'lapor-cepat';
  const flags = useLcStore((s) => s.flags);
  const lc = useLcAttachments();
  const [lcFailNo, setLcFailNo] = useState<string | null>(null);
  const [lcNotSaved, setLcNotSaved] = useState(false);
  const failedUp = lc.blocking.filter((m) => m.up.status === 'gagal').length;
  const blocked = lc.blocking.length > 0;
  const lcList = lcOrigin || lc.media.some((m) => m.up.status !== 'selesai') || lc.warned > 0;
  const isAi = (f: string) => lcOrigin && draft.aiFilled.includes(f);
  const fromPhoto = (k: 'time' | 'loc') => lcOrigin && (draft.fromPhoto ?? []).includes(k);

  const sev = draft.severity ?? suggestedSeverityOf(draft, config);
  const sevSug = suggestedSeverityOf(draft, config);
  // INS-09: SKK menurut Keadaan, setelah disetujui (jalur cepat dihapus)
  const kc = keadaanChoiceOf(draft, config);
  const keadaan = kc.keadaan;
  const fast = notifiesSkkKeadaan(keadaan);
  const sevLbl = sev ? SEV_LABEL[sev] : 'Belum ditentukan';
  const missing = missingOf(draft);
  const category = draft.category === 'Lainnya' && draft.categoryOther ? draft.categoryOther : (draft.category ?? '—');
  const lokasi = draft.patokan || draft.locationName || '—';
  const affected = AXIS_ORDER.filter((a) => draft.axes.includes(a)).map((a) => AXIS_LABEL[a]);
  // Lapor cepat: hanya isian bertanda Perlu dicek yang dihitung (judul dan jenis laporan bertanda AI saja)
  const aiCount = draft.origin === 'lapor-cepat' ? draft.aiFilled.filter((f) => PERLU_DICEK_FIELDS.includes(f)).length : draft.aiFilled.length;

  const removeState = () => {
    const p = new URLSearchParams(params);
    p.delete('state');
    setParams(p, { replace: true });
  };

  const { actions, overlay } = useDraftMenu({
    savedAt: formatWibFull(demoNow()).slice(-9),
    onDelete: () => {
      resetDraft();
      navigate('/insiden');
    },
  });

  const doSubmit = () => {
    const no = nextNumber('INS-SEN', useDemoStore.getState().incidents.map((i) => i.no));
    addIncident(buildIncident(draft, no, DEMO_USERS[role].name, ORG, config));
    navigate(`/insiden/${no}`, { state: { toast: 'Insiden diajukan.' } });
    resetDraft();
    useLcStore.getState().reset();
    useChat.getState().reset();
  };
  // Lembar "kemungkinan ganda" (M5) hanya lewat ?state=ganda: desktop belum punya padanan di langkah 4.
  const candidates =
    params.get('state') === 'ganda'
      ? duplicateCandidates(buildIncident(draft, nextNumber('INS-SEN', incidents.map((i) => i.no)), DEMO_USERS[role].name, ORG, config), incidents)
      : [];
  const submit = () => {
    if (conflict || blocked) return;
    // FR-INS-189 (khusus Lapor cepat): Ajukan gagal → draf otomatis + toast; penyimpanan draf juga gagal → banner
    if (lcOrigin && flags.submitFail && missing.length === 0) {
      if (flags.draftFail) {
        setLcNotSaved(true);
        setLcFailNo(null);
        return;
      }
      setLcNotSaved(false);
      setLcFailNo(saveDraftNow());
      return;
    }
    if (missing.length > 0) {
      setTried(true);
      return;
    }
    if (candidates.length > 0) {
      setDupOpen(true);
      return;
    }
    doSubmit();
  };
  const reload = () => {
    setConflict(false);
    removeState();
  };

  return (
    <MobileShell
      title="Laporan baru"
      backTo="/insiden"
      actions={actions}
      footer={
        <>
          <Link to={STEP_ROUTES.lampiran} className="p-btn p-btn-secondary" aria-label="Sebelumnya" style={{ width: 48, padding: 0, justifyContent: 'center' }}>
            <Pi d={D.prev} size={18} />
          </Link>
          {lcOrigin && (
            <Link to={LC.story} className="p-btn p-btn-secondary ma-foot-ai" aria-label="Buka Asisten PERISAI">
              <CopilotFace size={18} />AI
            </Link>
          )}
          <button type="button" className="p-btn p-btn-primary" style={{ flex: 1, justifyContent: 'center' }} disabled={conflict || blocked} aria-describedby={blocked ? 'aj-n' : undefined} onClick={submit}>
            <Pi d={failed || lcFailNo ? D.retry : D.send} />
            {lcFailNo ? 'Coba ajukan lagi' : failed ? 'Ajukan lagi' : 'Ajukan'}
          </button>
        </>
      }
      overlay={
        <>
          {overlay}
          {failed && <Toast text="Laporan belum terkirim. Periksa koneksi lalu coba lagi." tone="err" onClose={() => setFailed(false)} bottom={84} />}
          {/* panel Demo (toggle Ajukan gagal / Simpan draf gagal Lapor cepat), prototype saja */}
          {lcOrigin && <RoleSwitcher />}
          {lcFailNo !== null && <Toast text={`Belum terkirim. Laporan disimpan sebagai draf ${lcFailNo}.`} onClose={() => setLcFailNo(null)} bottom={88} />}
          {dupOpen && candidates.length > 0 && (
            <DuplicateSheet
              candidates={candidates}
              onSubmitAnyway={() => {
                setDupOpen(false);
                doSubmit();
              }}
              onLink={(no) => {
                resetDraft();
                navigate(`/insiden/${no}`, { state: { toast: `Pesan ditautkan ke ${no}.` } });
              }}
              onDelete={() => {
                resetDraft();
                navigate('/insiden');
              }}
              onBack={() => setDupOpen(false)}
            />
          )}
        </>
      }
    >
      <StepHead step={4} name="Ringkasan" next={lcOrigin ? 'Dari Lapor cepat' : 'Langkah terakhir'} />
      {lcNotSaved && (
        <div className="in-bn err" role="alert" style={BANNER}>
          <Pi d={D.warn} />
          <div className="body">Belum tersimpan. Periksa koneksi lalu coba lagi.</div>
        </div>
      )}
      {conflict && (
        <div className="in-bn caution" role="alert" style={BANNER}>
          <Pi d={D.warn} />
          <div className="body">
            <b>Draf sudah diubah oleh Andi Pratama</b> pukul 07:12 WIB. Perubahan Anda belum tersimpan.
            <div className="acts">
              <button type="button" className="p-btn p-btn-secondary p-btn-sm" style={{ minHeight: 36 }} onClick={reload}>Muat ulang</button>
            </div>
          </div>
        </div>
      )}
      {tried && missing.length > 0 && (
        <div className="in-bn err" role="alert" style={BANNER}>
          <Pi d={D.warn} />
          <div className="body">
            <b>{missing.length} isian belum lengkap.</b> Lengkapi lalu ajukan lagi.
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
      {aiCount > 0 && (
        <AiBar>
          <b>AI sudah memeriksa laporan</b> · {aiCount} isian perlu dicek
        </AiBar>
      )}
      {failed && fast && (
        <div className="in-bn caution" style={BANNER}>
          <Pi d={D.warn} />
          <div className="body">Belum terkirim. Draf Anda aman.</div>
        </div>
      )}

      <div className="sec">
        <div className="hd">
          <div style={{ display: 'flex', gap: 6 }}>
            <span className="p-tag t-info">Insiden</span>
            <span className={'p-tag ' + (sev ? SEV_TAG_CLS[sev] : 't-draft')}><span className="dot"></span>{sevLbl}</span>
          </div>
          <Link to={STEP_ROUTES.temuan} className="p-tbtn" style={TBTN}>Ubah</Link>
        </div>
        <b style={{ fontSize: 18, lineHeight: '26px' }}>{draft.title || '—'}</b>
        <dl className="kv">
          <dt>Waktu kejadian<LcTags ai={isAi('time')} photo={fromPhoto('time')} story={lcOrigin && (draft.fromStory ?? []).includes('time')} check={isAi('time')} /></dt>
          <dd>
            {formatWibFull(occurredIso(draft))}
            {/* prompt 3 Des R3: waktu cerita dan foto berbeda > 2 jam → keduanya tampil; waktu cerita yang dipakai */}
            {lcOrigin && draft.photoTakenAt && <span className="p-cap" style={{ display: 'block' }}>Waktu foto {formatWibFull(draft.photoTakenAt + ':00')} · berbeda lebih dari 2 jam, perlu dicek</span>}
          </dd>
          <dt>Lokasi<LcTags ai={isAi('patokan')} photo={fromPhoto('loc')} check={isAi('patokan')} /></dt>
          <dd>
            {lokasi}
            <span className="p-cap" style={{ display: 'block' }}>{[draft.locationName, draft.wk].filter(Boolean).join(' · ')}</span>
          </dd>
          <dt>Kategori<LcTags ai={isAi('category')} check={isAi('category')} /></dt><dd>{category}</dd>
        </dl>
        <div className="stats">
          <div><span className="k">Operasi</span><b>{opsText(draft)}</b></div>
          <div><span className="k">Korban</span><b>{casualtyText(draft)}</b></div>
          <div><span className="k">Kerugian</span><b>{draft.axes.includes('prop') && draft.lossUnknown ? 'Belum diketahui' : draft.axes.includes('prop') && draft.lossIdr ? rupiahShort(draft.lossIdr) : 'Belum diisi'}</b></div>
        </div>
      </div>

      <div className="sec">
        <div className="hd">
          <h2>Kejadian &amp; dampak</h2>
          <Link to={STEP_ROUTES.kejadian} className="p-tbtn" style={TBTN}>Ubah</Link>
        </div>
        <dl className="kv">
          <dt>Yang terdampak<LcTags ai={isAi('axes')} check={isAi('axes')} /></dt><dd>{affected.length ? affected.join(', ') : '—'}</dd>
          <dt>Dampak keamanan<LcTags ai={isAi('securityImpact')} check={isAi('securityImpact')} /></dt><dd>{draft.securityImpact || '—'}</dd>
          <dt>Keparahan</dt>
          <dd>
            {severityLine(sev, sevSug, draft.severityManual)}
            {pickedByReporter(sev, sevSug, draft.severityManual) && draft.severityReason && <span className="p-cap" style={{ display: 'block' }}>Alasan: {draft.severityReason}</span>}
          </dd>
          <dt>Keadaan</dt>
          <dd>
            {keadaan ? <span className={'p-tag ' + KEADAAN_TAG_CLS[keadaan]}><span className="dot"></span>{KEADAAN_LABEL[keadaan]}</span> : 'Tanpa keadaan'}
            <span className="p-cap" style={{ display: 'block' }}>{kc.differs && draft.keadaanAlasan.trim() ? 'Alasan: ' + draft.keadaanAlasan : teksSaranKeadaan(kc.saran)}</span>
          </dd>
          {draft.kind === 'insiden' && (<><dt>Evakuasi personel</dt><dd>{draft.evakuasi ? EVAKUASI_LABEL[draft.evakuasi] : '—'}</dd></>)}
          <dt>Sudah menangani</dt>
          <dd>{draft.handledBy.length ? `${draft.handledBy.map((h) => HANDLED_LABEL[h]).join(', ')} (menurut pelapor)` : '—'}</dd>
        </dl>
      </div>

      <div className="sec">
        <div className="hd">
          <h2>Lampiran · {lcList ? lc.media.length : draft.attachments.length} file</h2>
          <Link to={STEP_ROUTES.lampiran} className="p-tbtn" style={TBTN}>Ubah</Link>
        </div>
        {lcList ? (
          <>
            {lc.media.length === 0 ? <span className="p-cap">Tidak ada lampiran.</span> : (
              <div className="p-files">
                {lc.media.map((m) => <LcFileRow key={m.id} m={m} r={lc.cek.get(m.id)!} caption={false} />)}
              </div>
            )}
            {lc.warned > 0 && (
              <span className="p-cap" style={{ display: 'flex', gap: 6, alignItems: 'center' }}><Pi d={D.info} size={14} />{lc.warned} foto akan ditandai untuk pemeriksa</span>
            )}
          </>
        ) : draft.attachments.length === 0 ? (
          <span className="p-cap">Tidak ada lampiran.</span>
        ) : (
          <div className="p-files">
            {draft.attachments.map((a) => (
              <div className="p-file" key={a.id}>
                <span className="fi">{extLabel(a.name)}</span>
                <div className="grow">
                  <b style={{ minWidth: 0, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{a.name}</b>
                  <span className="p-cap">{formatSize(a.sizeKb)}</span>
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
      </div>

      <div className="sec"><ReviewerSelect options={reviewerOptions(DEMO_USERS[role].name)} value={draft.reviewers} onChange={(v) => patchDraft({ reviewers: v })} /></div>

      {blocked && (
        <p id="aj-n" className="p-cap" style={{ margin: 0, textAlign: 'center', color: failedUp ? 'var(--error-ink)' : 'var(--ink-muted)' }}>
          {failedUp ? `${failedUp} lampiran gagal diunggah. Coba lagi atau hapus untuk bisa mengajukan.` : `Menunggu ${lc.blocking.length} lampiran selesai diunggah.`}
        </p>
      )}
      <section className="in-pre" aria-label="Yang terjadi saat Anda menekan Ajukan">
        <h3>Yang terjadi saat Anda menekan Ajukan</h3>
        <div className="rows">
          <div className="r">
            <span className="ic"><Pi d={D.lock} size={15} /></span>
            <span>
              <b>Laporan terkunci</b>Isi dan lampiran tidak bisa diubah sampai Pejabat Berwenang memeriksa. Perlu mengubah? Batalkan pengajuan selama belum diperiksa.
            </span>
          </div>
          {fast ? (
            <div className="r">
              <span className="ic"><Pi d={D.bell} size={15} /></span>
              <span>
                <b>SKK Migas diberi tahu setelah disetujui</b>Keadaan <b style={{ display: 'inline', margin: 0 }}>{keadaan ? KEADAAN_LABEL[keadaan] : ''}</b>: SKK Migas langsung diberi tahu setelah Pejabat Berwenang menyetujui.
              </span>
            </div>
          ) : (
            <div className="r">
              <span className="ic"><Pi d={D.user} size={15} /></span>
              <span>
                <b>Pejabat Berwenang diberi tahu</b>Laporan masuk ke Pejabat Berwenang untuk diperiksa. SKK Migas melihatnya setelah disetujui.
              </span>
            </div>
          )}
        </div>
      </section>
    </MobileShell>
  );
}
