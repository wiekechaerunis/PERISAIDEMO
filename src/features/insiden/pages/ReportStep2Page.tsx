// Board: I13 (langkah 2 Dampak), I13u/I13ue (dampak belum diketahui, keparahan wajib) + S14, S15, S17, S18 (pemilih), S01 (validasi).
// Paritas D-2: Evakuasi di kartu Penanganan, "Penanganan awal *" wajib, kartu "Keadaan saat ini" setelah Penanganan.
// B-6: tanpa kartu catatan keparahan. B-4: tanpa kartu Pengajuan. B-11: Belum diketahui. B-12: Lainnya + Tindakan awal.
import { useEffect, useRef, useState } from 'react';
import { SKIP_WAJIB } from '@/lib/demoFlags';
import { useNavigate } from 'react-router-dom';
import { ReportFormShell } from '../components/ReportFormShell';
import { CopilotPanel } from '../copilot/CopilotPanel';
import { CategoryFields } from '../components/CategoryFields';
import { ImpactAxes } from '../components/ImpactAxes';
import { SeverityAuto } from '../components/SeverityAuto';
import { useSeverityChoice } from '../components/useSeverityChoice';
import { KeadaanCard, useKeadaanChoice } from '../components/KeadaanCard';
import { saranKeparahanOf } from '../logic/keadaan';
import { AiTag, FieldError } from '../components/AiTag';
import { MAX_DAMPAK, MAX_LAIN_TIM, MAX_TINDAKAN, TIMS, bareInput, paPlaceholder, toggleExclusive, validateStep2 } from '../components/step2Data';
import { ImpactExtras } from '../components/ImpactExtras';
import { Icon } from '@/components/ui/Icon';
import { useDraftStore } from '../logic/draft';
import { saveDraftNow } from '../logic/draftSave';
import { useDemoStore } from '@/services/mock/store';
import { STEP_ROUTES, stepsOf } from '../logic/steps';
import { STATUS_AWAL_LABEL, type StatusAwal } from '../logic/draft';

export function ReportStep2Page() {
  const navigate = useNavigate();
  const { draft, patch } = useDraftStore();
  const config = useDemoStore((s) => s.config);
  const [tried, setTried] = useState(false);
  const [toast, setToast] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout>>();
  useEffect(() => () => clearTimeout(timer.current), []);

  const { suggested, level, unknown, noSug, differs, pick: pickLevel } = useSeverityChoice(draft, config, patch);
  const kc = useKeadaanChoice(draft, config, patch);
  const all = validateStep2(draft, differs, noSug && !level, kc.needReason);
  if (kc.needTime) all.keadaanTime = 'Isi jam kejadian. Wajib bila ada keadaan.';
  const errors = tried ? all : {};
  // ADJ2-07 (usulan): Status saat melapor wajib (form web)
  const statusErr = draft.kind === 'insiden' && !draft.statusAwal;
  const nErr = Object.keys(all).length + (statusErr ? 1 : 0);
  const ai = (f: string) => draft.aiFilled.includes(f);

  const next = () => {
    setTried(true);
    if (nErr > 0 && !SKIP_WAJIB) return;
    if (level) patch({ severity: level });
    navigate(STEP_ROUTES.lampiran);
  };
  const save = () => {
    saveDraftNow();
    setToast(true);
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setToast(false), 2500);
  };

  const main = (
    <>
      {tried && nErr > 0 && (
        <div className="in-bn err" role="alert">
          <Icon name="warn" size={18} />
          <div className="body"><b>{nErr} isian belum lengkap.</b> Lengkapi lalu tekan Berikutnya.</div>
        </div>
      )}
      <section className="p-card in-sec">
        <h2 className="in-h">Jenis kejadian</h2>
        <CategoryFields draft={draft} onPatch={patch} aiFilled={draft.aiFilled} errors={errors} />
      </section>

      <section className="p-card in-sec">
        <h2 className="in-h">Dampak</h2>
        <div className="p-field">
          <span className="p-lbl" style={{ color: 'var(--ink)' }}>Dampak keamanan<span className="p-req">*</span><AiTag on={ai('securityImpact')} /></span>
          <textarea
            className={'p-input p-area' + (errors.securityImpact ? ' err' : '')} aria-label="Dampak keamanan" maxLength={MAX_DAMPAK}
            style={{ minHeight: 72, border: 0, font: 'inherit', resize: 'vertical', width: '100%', boxSizing: 'border-box' }}
            value={draft.securityImpact} onChange={(e) => patch({ securityImpact: e.target.value })}
          />
          <span className="p-help row"><span>Apa yang hilang, rusak, atau terbuka.</span><span>{draft.securityImpact.length}/{MAX_DAMPAK}</span></span>
          <FieldError text={errors.securityImpact} />
        </div>
        <ImpactAxes draft={draft} onPatch={patch} aiFilled={draft.aiFilled} errors={errors} />
      </section>

      <section className="p-card in-sec">
        <h2 className="in-h">Seberapa parah?</h2>
        <SeverityAuto
          suggested={suggested} level={level} alasan={saranKeparahanOf(draft, config).alasan} unknown={unknown} reason={draft.severityReason}
          reasonError={errors.severityReason} levelError={!!errors.severity} onPick={pickLevel} onReason={(t) => patch({ severityReason: t })}
        />
      </section>

      <section className="p-card in-sec">
        <div><h2 className="in-h">Penanganan</h2><span className="p-cap">Yang sudah dilakukan saat melapor. Perkembangan berikutnya dicatat PIC.</span></div>
        <div className="p-field">
          <span className="p-lbl" id="sa-l" style={{ color: 'var(--ink)' }}>Status saat melapor<span className="p-req">*</span><AiTag on={ai('statusAwal')} /></span>
          <div className="in-chips" role="radiogroup" aria-labelledby="sa-l">
            {(Object.keys(STATUS_AWAL_LABEL) as StatusAwal[]).map((k) => (
              <button key={k} type="button" role="radio" className="p-chip" aria-pressed={draft.statusAwal === k} aria-checked={draft.statusAwal === k} onClick={() => patch({ statusAwal: k })}>
                {STATUS_AWAL_LABEL[k]}
              </button>
            ))}
          </div>
          {draft.statusAwal && <span className="p-help">{draft.statusAwal === 'tertangani' ? 'Kejadian sudah selesai ditangani di lokasi. PIC tetap mencatat hasil akhirnya.' : 'Masih berlangsung atau belum tuntas. PIC diingatkan memperbarui perkembangan bila 3 hari kerja tanpa catatan baru.'}</span>}
          {tried && statusErr && <span className="p-help err"><Icon name="warn" size={14} />Pilih status saat melapor.</span>}
        </div>
        <div className="p-field">
          <span className="p-lbl" style={{ color: 'var(--ink)' }}>
            Sudah ada yang menangani? <span style={{ fontWeight: 500, color: 'var(--ink-muted)' }}>· opsional</span><AiTag on={ai('handledBy')} />
          </span>
          <div className="in-chips" role="group" aria-label="Yang sudah menangani">
            {TIMS.map(([k, l]) => (
              <button
                key={k} type="button" className="p-chip" aria-pressed={draft.handledBy.includes(k)}
                onClick={() => patch({ handledBy: toggleExclusive(draft.handledBy, k, 'belum') })}
              >{l}</button>
            ))}
            <button
              type="button" className="p-chip" aria-pressed={draft.handledOther !== null}
              onClick={() => patch(draft.handledOther !== null ? { handledOther: null } : { handledOther: '', handledBy: draft.handledBy.filter((x) => x !== 'belum') })}
            >Lainnya</button>
          </div>
          <span className="p-help">Boleh lebih dari satu. Pilih Belum ada kalau belum ada yang datang. Nama mitra dan kontraknya dicatat PIC saat penanganan.</span>
          {draft.handledOther !== null && (
            <div className="p-field" style={{ marginTop: 8 }}>
              <span className="p-lbl" style={{ color: 'var(--ink)' }}>Sebutkan<span className="p-req">*</span></span>
              <label className={'p-input' + (errors.handledOther ? ' err' : '')}>
                <input
                  aria-label="Sebutkan yang menangani" maxLength={MAX_LAIN_TIM} placeholder="mis. Warga, perangkat desa, Damkar" style={bareInput}
                  value={draft.handledOther} onChange={(e) => patch({ handledOther: e.target.value })}
                />
              </label>
              <span className="p-help row"><span></span><span>{draft.handledOther.length}/{MAX_LAIN_TIM}</span></span>
              <FieldError text={errors.handledOther} />
            </div>
          )}
        </div>
        <ImpactExtras part="evakuasi" draft={draft} onPatch={patch} errors={errors} />
        <div className="p-field">
          <span className="p-lbl" style={{ color: 'var(--ink)' }}>
            Penanganan awal{draft.kind === 'insiden' ? <span className="p-req">*</span> : <span style={{ fontWeight: 500, color: 'var(--ink-muted)' }}> · opsional</span>}<AiTag on={ai('initialAction')} />
          </span>
          <textarea
            className={'p-input p-area' + (errors.initialAction ? ' err' : '')} aria-label="Penanganan awal" maxLength={MAX_TINDAKAN} aria-invalid={!!errors.initialAction}
            style={{ minHeight: 64, border: 0, font: 'inherit', resize: 'vertical', width: '100%', boxSizing: 'border-box' }}
            placeholder={paPlaceholder(draft.handledBy)} value={draft.initialAction}
            onChange={(e) => patch({ initialAction: e.target.value })}
          />
          <span className="p-help row"><span>Yang sudah dilakukan di lokasi.</span><span>{draft.initialAction.length}/{MAX_TINDAKAN}</span></span>
          <FieldError text={errors.initialAction} />
        </div>
      </section>

      <section className="p-card in-sec">
        <div><h2 className="in-h">Keadaan saat ini</h2><span className="p-cap">Mendesak, Darurat, atau Krisis. Kosongkan bila tidak ada.</span></div>
        <KeadaanCard
          choice={kc} reason={draft.keadaanAlasan} onReason={(t) => patch({ keadaanAlasan: t })} reasonError={errors.keadaanAlasan}
          timeError={tried ? errors.keadaanTime : kc.needTime ? 'Isi jam kejadian. Wajib bila ada keadaan.' : undefined}
          onFixTime={() => navigate(STEP_ROUTES.temuan)}
        />
      </section>
    </>
  );

  const aside = <CopilotPanel step={2} />;

  return (
    <>
      <ReportFormShell
        step={2}
        steps={stepsOf('insiden')}
        main={main}
        aside={aside}
        back={{ label: 'Sebelumnya', to: STEP_ROUTES.temuan }}
        actions={[{ label: 'Simpan draf', onClick: save }, { label: 'Berikutnya', variant: 'primary', onClick: next }]}
      />
      {toast && (
        <div style={{ position: 'fixed', right: 24, bottom: 24, zIndex: 120 }}>
          <div className="p-toast" role="status"><span className="ti"><Icon name="check" size={14} /></span>Draf tersimpan</div>
        </div>
      )}
    </>
  );
}
