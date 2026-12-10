// Keadaan di Data penutupan (INS-09 FR-INS-250/251, board P16, P16k, MP3): keadaan masih aktif → isian wajib "Keadaan berakhir pada"
// (bawaan: waktu operasi pulih) + "Keterangan"; keadaan berakhir saat penutupan diajukan. Sudah berakhir → satu baris.
import { DateField } from '@/components/ui/DateField';
import { TimeField } from '@/components/ui/TimeField';
import { Icon } from '@/components/ui/Icon';
import { formatWibFull } from '@/lib/format';
import { KEADAAN_LABEL } from '@/lib/severity';
import { demoNow } from '@/services/mock/clock';
import { berakhirError } from '@/services/mock/workflow.keadaan';
import type { Closure, Incident } from '@/services/types';
import { keadaanAktif } from '../../logic/keadaan';

export function KeadaanClosureField({ incident: i, form, onChange, showErrors, stack }: {
  incident: Incident; form: Partial<Closure>; onChange: (p: Partial<Closure>) => void; showErrors?: boolean; stack?: boolean;
}) {
  const aktif = keadaanAktif(i);
  if (!i.keadaan) return null;
  if (!aktif) {
    return (
      <div className="p-field">
        <span className="p-lbl" style={{ color: 'var(--ink)' }}>Keadaan</span>
        <span>Keadaan {KEADAAN_LABEL[i.keadaan]} berakhir {formatWibFull(i.keadaanBerakhir!)} · {i.keadaanBerakhirOleh}</span>
      </div>
    );
  }
  const now = demoNow();
  const at = form.keadaanBerakhirAt ?? form.restoredAt ?? '';
  const [d, t] = at.split('T');
  const set = (dd: string, tt: string) => onChange({ keadaanBerakhirAt: dd ? `${dd}T${tt || '00:00'}` : undefined });
  const err = at ? berakhirError(i, at.slice(0, 16), now) : showErrors ? 'Isi waktu keadaan berakhir.' : null;
  const ketErr = showErrors && !form.keadaanKeterangan?.trim() ? 'Isi keterangan.' : null;
  return (
    <div className="p-field" style={{ gap: 8 }}>
      <span className="p-lbl" style={{ color: 'var(--ink)' }}>Keadaan {KEADAAN_LABEL[aktif]} berakhir pada<span className="p-req">*</span></span>
      <div style={{ display: 'flex', gap: 8, alignItems: 'center', flexWrap: stack ? 'wrap' : undefined }}>
        <DateField label="Tanggal keadaan berakhir" value={d ?? ''} onChange={(v) => set(v, t ?? '')} min={(i.keadaanMulai ?? i.occurredAt).slice(0, 10)} max={now.slice(0, 10)} invalid={!!err} style={{ flex: 1 }} />
        <TimeField label="Jam keadaan berakhir" value={t?.slice(0, 5) ?? ''} onChange={(v) => set(d ?? now.slice(0, 10), v)} invalid={!!err} style={{ width: 96 }} />
        <span className="p-cap">WIB</span>
      </div>
      <span className="p-help">Keadaan masih aktif. Bawaannya waktu operasi pulih; keadaan berakhir saat penutupan diajukan.</span>
      {err && <span className="p-help err" role="alert"><Icon name="warn" size={14} />{err}</span>}
      <span className="p-lbl" style={{ color: 'var(--ink)' }}>Keterangan<span className="p-req">*</span></span>
      <textarea
        className={'p-input p-area' + (ketErr ? ' err' : '')} aria-label="Keterangan keadaan berakhir" maxLength={300} style={{ minHeight: 56 }}
        placeholder="mis. Operasi pulih, area aman, personel kembali bekerja." value={form.keadaanKeterangan ?? ''}
        onChange={(e) => onChange({ keadaanKeterangan: e.target.value })}
      />
      {ketErr && <span className="p-help err" role="alert"><Icon name="warn" size={14} />{ketErr}</span>}
    </div>
  );
}
