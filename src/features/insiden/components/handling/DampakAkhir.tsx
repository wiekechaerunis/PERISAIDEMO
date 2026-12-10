// Kelompok "Dampak akhir" di Bagian 2 Data penutupan (keputusan Mino 3 Des: dampak diperbarui di Bagian 2 saja; ASSUMPTIONS A155).
// Isinya sama dengan dialog Perbarui dampak (ImpactFields): kondisi operasi (+ durasi, Masih berlangsung), kondisi korban, perkiraan
// kerugian, alasan atau sumber info, dan akibat ke level; ditambah Waktu operasi pulih. Terisi dari dampak terakhir; saat disimpan
// keparahan dihitung ulang (keputusan 23 Nov, workflow.impact).
import { DateField } from '@/components/ui/DateField';
import { TimeField } from '@/components/ui/TimeField';
import { demoNow } from '@/services/mock/clock';
import { restoredAtError } from '@/services/mock/workflow.handling';
import type { ImpactPatch } from '@/services/mock/workflow.impact';
import type { Incident } from '@/services/types';
import { useState } from 'react';
import { formatDate, formatWibFull } from '@/lib/format';
import { EVAKUASI_LABEL, TUMPAHAN_LABEL } from '@/lib/severity';
import { lossLine, opsLine } from '@/services/mock/workflow.impact';
import { detailOf } from '../detail/detailLogic';
import { ImpactFields } from './ImpactDialogs';

const CAS: Record<string, string> = { p3k: 'luka ringan', klinik: 'dirawat', berat: 'luka berat', meninggal: 'meninggal' };
const casText = (c: ImpactPatch['casualties']) => {
  const e = Object.entries(c);
  if (!e.length) return 'Tidak ada';
  return e.map(([k, n]) => (k === 'belum' ? 'Belum diketahui' : `${n} ${CAS[k] ?? k}`)).join(', ');
};

interface Props {
  incident: Incident;
  value: ImpactPatch;
  onChange: (p: Partial<ImpactPatch>) => void;
  restoredAt?: string;
  onRestored: (v: string | undefined) => void;
  /** dampak berubah dari laporan/pembaruan terakhir (alasan wajib) */
  changed: boolean;
  reasonError?: string | null;
  showErrors?: boolean;
  /** paritas D-8 (board P16): tampil ringkas dulu; "Ubah dampak" membuka semua isian */
  compact?: boolean;
  /** buka semua isian dari luar (tombol Perbarui dampak di panel kanan) */
  forceEdit?: boolean;
}

export function DampakAkhir({ incident: i, value: v, onChange, restoredAt, onRestored, changed, reasonError, showErrors, compact, forceEdit }: Props) {
  const [edit, setEdit] = useState(false);
  const blocked = !!showErrors && (v.opsUnknown || v.lossUnknown);
  if (compact && !edit && !forceEdit && !changed && !blocked) return <DampakRingkas i={i} v={v} onEdit={() => setEdit(true)} />;
  const now = demoNow();
  const [rd, rt] = (restoredAt ?? '').split('T');
  const setRestored = (d: string, t: string) => onRestored(d ? `${d}T${t || '00:00'}` : undefined);
  const err = restoredAtError(restoredAt, i.occurredAt, now);
  const stopped = !v.opsUnknown && !!v.ops && v.ops !== 'tidak';
  const restored = stopped ? (
    <div className="p-field" style={{ gap: 6 }}>
      <span className="p-lbl" style={{ color: 'var(--ink)' }}>Waktu operasi pulih <span style={{ fontWeight: 500, color: 'var(--ink-muted)' }}>· opsional</span></span>
      <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
        <DateField label="Tanggal operasi pulih" value={rd ?? ''} onChange={(d) => setRestored(d, rt ?? '')} min={i.occurredAt.slice(0, 10)} max={now.slice(0, 10)} invalid={!!err} style={{ width: 170 }} />
        <TimeField label="Jam operasi pulih" value={rt ?? ''} onChange={(t) => setRestored(rd ?? now.slice(0, 10), t)} invalid={!!err} style={{ width: 96 }} />
        <span className="p-cap">WIB</span>
      </div>
      {err && <span className="p-help err" role="alert">{err}</span>}
    </div>
  ) : null;
  return (
    <div className="p-field" id="dampak-akhir" role="group" aria-labelledby="da-h" style={{ gap: 16, padding: '14px 16px', borderRadius: 'var(--radius-lg)', background: 'var(--surface-subtle)' }}>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
        <span className="p-lbl" id="da-h" style={{ color: 'var(--ink)' }}>Dampak akhir</span>
        <span className="p-help">Terisi dari laporan. Ubah bila angka berubah selama penanganan; nilai lama tetap tercatat di Riwayat.</span>
      </div>
      <ImpactFields incident={i} value={v} onChange={onChange} byPejabat={false} extraOps={restored} reasonError={changed ? reasonError : null} />
      {!changed && <span className="p-cap">Alasan wajib diisi bila ada dampak yang berubah.</span>}
      {showErrors && v.opsUnknown && <span className="p-help err" role="alert">Kondisi operasi tidak boleh Belum diketahui saat mengajukan penutupan.</span>}
      {showErrors && v.lossUnknown && <span className="p-help err" role="alert">Kerugian tidak boleh Belum diketahui saat mengajukan penutupan.</span>}
    </div>
  );
}

/** Ringkasan Dampak akhir (board P16 `dkRingkas`): nilai + sumbernya, tombol Ubah dampak. */
function DampakRingkas({ i, v, onEdit }: { i: Incident; v: ImpactPatch; onEdit: () => void }) {
  const d = detailOf(i);
  const upd = [...(i.timeline ?? [])].reverse().find((t) => t.text.startsWith('Dampak diperbarui') || t.text.startsWith('Memperbarui dampak'));
  const src = upd ? `Diperbarui ${formatWibFull(upd.at)} · ${upd.by}` : `Laporan awal · ${i.reporter}, ${formatDate(i.occurredAt)}`;
  const extra = [d.evakuasi && d.evakuasi !== 'tidak' ? `Evakuasi ${EVAKUASI_LABEL[d.evakuasi].toLowerCase()}` : '', d.tumpahan && d.tumpahan !== 'tidak' ? TUMPAHAN_LABEL[d.tumpahan] : '', d.axes.includes('ling') && d.envNote ? `Media ${d.envNote.toLowerCase()}` : ''].filter(Boolean).join(' · ');
  const rows: [string, string, string][] = [
    ['Kondisi operasi', opsLine(v), src],
    ['Korban', casText(v.casualties), src],
    ['Evakuasi, tumpahan, media', extra || 'Tidak ada', 'Laporan awal'],
    ['Kerugian', v.lossUnknown ? 'Belum diketahui' : `${lossLine(v)}${v.lossIdr ? ' · perkiraan' : ''}`, src],
  ];
  return (
    <div className="p-field" id="dampak-akhir" role="group" aria-labelledby="da-h" style={{ gap: 12, padding: '14px 16px', borderRadius: 'var(--radius-lg)', background: 'var(--surface-subtle)' }}>
      <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 12 }}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
          <span className="p-lbl" id="da-h" style={{ color: 'var(--ink)' }}>Dampak akhir</span>
          <span className="p-cap">Terisi dari kartu Dampak. Koreksi bila hasil akhir berbeda.</span>
        </div>
        <button type="button" className="p-btn p-btn-secondary p-btn-sm" onClick={onEdit}>Ubah dampak</button>
      </div>
      <dl className="lk-kv1" style={{ margin: 0 }}>
        {rows.map(([k, val, s]) => (
          <div key={k} style={{ display: 'contents' }}>
            <dt>{k}</dt>
            <dd><b>{val}</b><span className="p-cap" style={{ display: 'block' }}>{s}</span></dd>
          </div>
        ))}
      </dl>
      <span className="p-help">Sudah sesuai hasil penanganan? Biarkan. Bila ada yang berubah, misalnya ternyata ada korban, pilih Ubah dampak. Semua isian dampak terbuka sekaligus.</span>
    </div>
  );
}
