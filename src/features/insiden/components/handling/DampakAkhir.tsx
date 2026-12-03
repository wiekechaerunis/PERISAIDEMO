// Kelompok "Dampak akhir" di Bagian 2 Data penutupan (keputusan Mino 3 Des: dampak diperbarui di Bagian 2 saja; belum ada di desain,
// ASSUMPTIONS A155). Menggantikan isian terpisah Kerugian akhir, Rincian korban, dan Waktu operasi pulih. Terisi dari dampak terakhir;
// saat disimpan, keparahan dihitung ulang (keputusan 23 Nov, workflow.impact).
import { DateField } from '@/components/ui/DateField';
import { TimeField } from '@/components/ui/TimeField';
import { formatRupiah } from '@/lib/format';
import { SEV_LABEL, SEV_TAG_CLS, sevRank, type CasualtyKind, type OpsImpact, type Severity } from '@/lib/severity';
import { demoNow } from '@/services/mock/clock';
import { restoredAtError } from '@/services/mock/workflow.handling';
import { KB, OPS } from '../step2Data';

export interface ImpactDraft {
  ops: OpsImpact | null;
  opsHours: number | null;
  opsUnknown: boolean;
  casualties: Partial<Record<CasualtyKind, number>>;
  lossIdr: number | null;
  lossUnknown: boolean;
}

interface Props {
  value: ImpactDraft;
  onChange: (p: Partial<ImpactDraft>) => void;
  restoredAt?: string;
  onRestored: (v: string | undefined) => void;
  hasMan: boolean;
  occurredAt: string;
  /** keparahan resmi sekarang dan saran dari dampak di form (pratinjau hitung ulang) */
  current?: Severity | null;
  suggested?: Severity | null;
  showErrors?: boolean;
}

const bare = { flex: 1, border: 0, outline: 0, background: 'none', font: 'inherit', color: 'inherit', minWidth: 0 } as const;

export function DampakAkhir({ value: v, onChange, restoredAt, onRestored, hasMan, occurredAt, current, suggested, showErrors }: Props) {
  const now = demoNow();
  const [rd, rt] = (restoredAt ?? '').split('T');
  const setRestored = (d: string, t: string) => onRestored(d ? `${d}T${t || '00:00'}` : undefined);
  const err = restoredAtError(restoredAt, occurredAt, now);
  const stopped = !v.opsUnknown && !!v.ops && v.ops !== 'tidak';
  const dir = current && suggested && suggested !== current ? (sevRank(suggested) > sevRank(current) ? 'up' : 'down') : null;
  return (
    <div className="p-field" id="dampak-akhir" role="group" aria-labelledby="da-h" style={{ gap: 12, padding: '14px 16px', borderRadius: 'var(--radius-lg)', background: 'var(--surface-subtle)' }}>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
        <span className="p-lbl" id="da-h" style={{ color: 'var(--ink)' }}>Dampak akhir</span>
        <span className="p-help">Terisi dari laporan. Ubah bila angka berubah selama penanganan.</span>
      </div>

      <div className="p-field" style={{ gap: 6 }}>
        <span className="p-cap" style={{ color: 'var(--ink)', fontWeight: 600 }}>Kondisi operasi</span>
        <div className="in-chips" role="radiogroup" aria-label="Kondisi operasi akhir" style={{ flexWrap: 'wrap' }}>
          {OPS.map(([k, l]) => (
            <button key={k} type="button" role="radio" className="p-chip" aria-checked={!v.opsUnknown && v.ops === k} aria-pressed={!v.opsUnknown && v.ops === k}
              onClick={() => onChange({ ops: k, opsUnknown: false, opsHours: k === 'tidak' ? null : v.opsHours })}>{l}</button>
          ))}
          <button type="button" role="radio" className="p-chip" aria-checked={v.opsUnknown} aria-pressed={v.opsUnknown} onClick={() => onChange({ opsUnknown: true, ops: null, opsHours: null })}>Belum diketahui</button>
        </div>
        {showErrors && v.opsUnknown && <span className="p-help err" role="alert">Kondisi operasi tidak boleh Belum diketahui saat mengajukan penutupan.</span>}
        {stopped && (
          <div style={{ display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap' }}>
            <label className="p-input" style={{ width: 120 }}>
              <input aria-label="Durasi operasi terganggu (jam)" inputMode="numeric" style={{ ...bare, textAlign: 'right' }} value={v.opsHours ?? ''} placeholder="0"
                onChange={(e) => { const n = e.target.value.replace(/\D/g, ''); onChange({ opsHours: n ? parseInt(n, 10) : null }); }} />
              <span className="p-cap">jam</span>
            </label>
            <span className="p-cap">pulih</span>
            <DateField label="Tanggal operasi pulih" value={rd ?? ''} onChange={(d) => setRestored(d, rt ?? '')} min={occurredAt.slice(0, 10)} max={now.slice(0, 10)} invalid={!!err} style={{ width: 150 }} />
            <TimeField label="Jam operasi pulih" value={rt ?? ''} onChange={(t) => setRestored(rd ?? now.slice(0, 10), t)} invalid={!!err} style={{ width: 96 }} />
            <span className="p-cap">WIB</span>
          </div>
        )}
        {err && <span className="p-help err" role="alert">{err}</span>}
      </div>

      {hasMan && (
        <div className="p-field" style={{ gap: 6 }}>
          <span className="p-cap" style={{ color: 'var(--ink)', fontWeight: 600 }}>Korban per tingkat cedera</span>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0, 1fr))', gap: 8 }}>
            {KB.filter(([k]) => k !== 'belum').map(([k, label]) => (
              <label key={k} className="p-field" style={{ gap: 4 }}>
                <span className="p-cap">{label}</span>
                <input className="p-input" type="number" min={0} aria-label={`Korban ${label}`} value={v.casualties[k] ?? ''} placeholder="0"
                  onChange={(e) => {
                    const next = { ...v.casualties };
                    delete next.belum;
                    if (e.target.value === '' || e.target.value === '0') delete next[k];
                    else next[k] = Math.max(0, parseInt(e.target.value, 10) || 0);
                    onChange({ casualties: next });
                  }} />
              </label>
            ))}
          </div>
        </div>
      )}

      <div className="p-field" style={{ gap: 6 }}>
        <span className="p-cap" style={{ color: 'var(--ink)', fontWeight: 600 }}>Kerugian (Rp)</span>
        <label className="p-input" style={{ maxWidth: 320, background: 'var(--surface)' }}>
          <input aria-label="Kerugian akhir" inputMode="numeric" placeholder="Rp" style={bare} disabled={v.lossUnknown}
            value={v.lossUnknown ? '' : v.lossIdr === null ? '' : formatRupiah(v.lossIdr)}
            onChange={(e) => { const d = e.target.value.replace(/\D/g, ''); onChange({ lossIdr: d ? parseInt(d, 10) : null }); }} />
        </label>
        <label style={{ display: 'inline-flex', gap: 6, alignItems: 'center', fontSize: 13 }}>
          <input type="checkbox" checked={v.lossUnknown} onChange={(e) => onChange({ lossUnknown: e.target.checked, lossIdr: e.target.checked ? null : v.lossIdr })} />
          Belum diketahui, masih dihitung
        </label>
        {showErrors && v.lossUnknown && <span className="p-help err" role="alert">Kerugian tidak boleh Belum diketahui saat mengajukan penutupan.</span>}
      </div>

      {dir && suggested && current && (
        <span className="p-cap" role="status">
          Keparahan dari dampak ini: <span className={'p-tag ' + SEV_TAG_CLS[suggested]} style={{ height: 20 }}><span className="dot"></span>{SEV_LABEL[suggested]}</span>{' '}
          {dir === 'up' ? `naik dari ${SEV_LABEL[current]}, langsung berlaku saat disimpan.` : `turun dari ${SEV_LABEL[current]}, menunggu konfirmasi Pejabat Berwenang.`}
        </span>
      )}
    </div>
  );
}
