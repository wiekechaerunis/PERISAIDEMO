// Isian dampak baru INS-09 (FR-INS-216, 275, 276), dipakai form desktop (ImpactAxes) dan mobile (M2):
// - 'man': checkbox "Di luar kemampuan KKKS menanggulangi" untuk korban dirawat, luka berat, atau meninggal
// - 'data': "Jaringan atau sistem terganggu?" (pemicu keadaan)
// - 'umum': Tumpahan (kategori Pencurian Minyak, Sabotase, Perusakan Material), di kartu Dampak
// - 'evakuasi': "Ada evakuasi personel?" (insiden), di kartu Penanganan (board I13, paritas D-2)
import { Icon } from '@/components/ui/Icon';
import { EVAKUASI_OPTS, SISTEM_OPTS, TUMPAHAN_OPTS, askTumpahan, korbanLuarBerlaku } from '@/lib/severity';
import type { ReportDraft } from '../logic/draft';
import type { Evakuasi } from '@/lib/severity';

/** Label chip evakuasi persis board I13 (label ringkas EVAKUASI_LABEL tetap dipakai di Ringkasan/Detail). */
const EVAKUASI_CHIP: Record<Evakuasi, string> = { tidak: 'Tidak ada', sebagian: 'Sebagian personel', seluruh: 'Seluruh personel', belum: 'Belum diketahui' };
import { FieldError } from './AiTag';
import type { Step2Errors } from './step2Data';

interface Props {
  part: 'man' | 'data' | 'umum' | 'evakuasi';
  draft: ReportDraft;
  onPatch: (p: Partial<ReportDraft>) => void;
  errors: Step2Errors;
  mobile?: boolean;
}

export function ImpactExtras({ part, draft, onPatch, errors, mobile }: Props) {
  const touch = mobile ? { minHeight: 44 } : undefined;
  if (part === 'man') {
    if (!korbanLuarBerlaku(draft.casualties)) return null;
    return (
      <div className="p-field">
        <button
          type="button" className="in-checked" role="checkbox" aria-checked={draft.korbanLuar}
          onClick={() => onPatch({ korbanLuar: !draft.korbanLuar })} style={{ fontSize: 13, color: 'var(--ink)', alignSelf: 'flex-start', ...touch }}
        >
          <span className={draft.korbanLuar ? 'p-check on' : 'p-check'}><Icon name="check" size={11} /></span>
          Di luar kemampuan KKKS menanggulangi
        </button>
        <span className="p-help">Centang bila perlu bantuan medis atau evakuasi korban dari luar.</span>
      </div>
    );
  }
  if (part === 'data') {
    return (
      <div className="p-field">
        <span className="p-lbl" id="sis-l" style={{ color: 'var(--ink)' }}>Jaringan atau sistem terganggu?<span className="p-req">*</span></span>
        <div className="in-chips" role="radiogroup" aria-labelledby="sis-l" style={{ flexWrap: 'wrap' }}>
          {SISTEM_OPTS.map(([k, l]) => (
            <button key={k} type="button" role="radio" className="p-chip" style={touch} aria-pressed={draft.sistem === k} aria-checked={draft.sistem === k} onClick={() => onPatch({ sistem: k })}>{l}</button>
          ))}
        </div>
        <span className="p-help">Mis. jaringan kantor, SCADA, atau server yang tidak bisa dipakai karena kejadian ini.</span>
        <FieldError text={errors.sistem} />
      </div>
    );
  }
  if (draft.kind !== 'insiden') return null;
  if (part === 'evakuasi') {
    return (
      <div className="p-field">
        <span className="p-lbl" style={{ color: 'var(--ink)' }}>Ada evakuasi personel?<span className="p-req">*</span></span>
        <div className="in-chips" role="radiogroup" aria-label="Evakuasi personel" style={{ flexWrap: 'wrap' }}>
          {EVAKUASI_OPTS.map(([k]) => (
            <button key={k} type="button" role="radio" className="p-chip" style={touch} aria-pressed={draft.evakuasi === k} aria-checked={draft.evakuasi === k} onClick={() => onPatch({ evakuasi: k })}>{EVAKUASI_CHIP[k]}</button>
          ))}
        </div>
        <FieldError text={errors.evakuasi} />
      </div>
    );
  }
  if (!askTumpahan(draft.category)) return null;
  return (
    <div className="p-field">
      <span className="p-lbl" style={{ color: 'var(--ink)' }}>Ada tumpahan minyak, gas, atau bahan kimia?<span className="p-req">*</span></span>
      <div className="in-chips" role="radiogroup" aria-label="Tumpahan" style={{ flexWrap: 'wrap' }}>
        {TUMPAHAN_OPTS.map(([k, l]) => (
          <button key={k} type="button" role="radio" className="p-chip" style={touch} aria-pressed={draft.tumpahan === k} aria-checked={draft.tumpahan === k} onClick={() => onPatch({ tumpahan: k })}>{l}</button>
        ))}
      </div>
      <span className="p-help">Muncul untuk Pencurian Minyak, Sabotase, dan Perusakan Material.</span>
      <FieldError text={errors.tumpahan} />
    </div>
  );
}
