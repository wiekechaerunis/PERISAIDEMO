// Panel Filter (TLJ-01 FR-TL-12; T36 KKKS, T36K SKK). Hasil dihitung langsung; filter disimpan di URL oleh halaman daftar.
// KKKS: status, Terlambat, Tenggat minggu ini, jenis sumber, asal, tujuan, PIC, pemberi tugas, wilayah kerja, Diperiksa sendiri,
// Tampilkan yang dibatalkan. SKK: KKKS (pilih banyak), status, ketepatan, jenis sumber, asal, tujuan, wilayah kerja, periode selesai,
// Diperiksa sendiri.
import type { ReactNode } from 'react';
import type { FollowUpStatus } from '@/services/types';
import { TUJUAN_LABEL } from '@/services/types';
import { ASAL_LABEL, EMPTY_TL_FILTER, MOD_LABEL, SOURCE_LABEL, type Asal, type SourceKind, type TlFilter } from '../logic/followups';

interface Props {
  value: TlFilter;
  skk: boolean;
  wks: string[];
  orgs: string[];
  people: string[];
  /** jumlah hasil dengan filter ini */
  count: number;
  onChange: (v: TlFilter) => void;
  onClose: () => void;
}

const STATUS: FollowUpStatus[] = ['belum-dimulai', 'berjalan', 'menunggu-pemeriksaan', 'selesai'];
const STATUS_SKK: FollowUpStatus[] = ['belum-dimulai', 'berjalan', 'menunggu-pemeriksaan', 'selesai', 'dibatalkan'];
const SOURCES: SourceKind[] = ['insiden', 'kerawanan', 'mitigasi', 'arahan'];
const ASAL: Asal[] = ['langsung', 'saran', 'arahan'];

const toggle = <T,>(list: T[], v: T): T[] => (list.includes(v) ? list.filter((x) => x !== v) : [...list, v]);
const Chip = ({ on, label, onClick }: { on: boolean; label: string; onClick: () => void }) => (
  <button type="button" className="p-chip" aria-pressed={on} onClick={onClick}>{label}</button>
);
const Field = ({ label, children }: { label: string; children: ReactNode }) => (
  <div className="p-field"><span className="p-lbl">{label}</span><div className="in-chips" role="group" aria-label={label}>{children}</div></div>
);

export function TlFilterPanel({ value, skk, wks, orgs, people, count, onChange, onClose }: Props) {
  const set = (p: Partial<TlFilter>) => onChange({ ...value, ...p });
  return (
    <div className="p-pop tl-fp" role="dialog" aria-label={skk ? 'Filter tindak lanjut SKK' : 'Filter tindak lanjut'}>
      <div className="p-head"><b>Filter</b></div>
      {skk && (
        <Field label="KKKS">
          {orgs.map((o) => <Chip key={o} on={value.kkks.includes(o)} label={o} onClick={() => set({ kkks: toggle(value.kkks, o) })} />)}
        </Field>
      )}
      <Field label="Status">
        {(skk ? STATUS_SKK : STATUS).map((s) => <Chip key={s} on={value.status.includes(s)} label={MOD_LABEL[s]} onClick={() => set({ status: toggle(value.status, s) })} />)}
      </Field>
      {skk ? (
        <Field label="Ketepatan">
          <Chip on={value.tepat === 'tepat'} label="Tepat waktu" onClick={() => set({ tepat: value.tepat === 'tepat' ? null : 'tepat' })} />
          <Chip on={value.tepat === 'late'} label="Terlambat" onClick={() => set({ tepat: value.tepat === 'late' ? null : 'late' })} />
        </Field>
      ) : (
        <Field label="Tenggat">
          <Chip on={value.due === 'late'} label="Terlambat" onClick={() => set({ due: value.due === 'late' ? null : 'late' })} />
          <Chip on={value.due === 'week'} label="Tenggat minggu ini" onClick={() => set({ due: value.due === 'week' ? null : 'week' })} />
        </Field>
      )}
      <Field label="Jenis sumber">
        {SOURCES.map((k) => <Chip key={k} on={value.source.includes(k)} label={SOURCE_LABEL[k]} onClick={() => set({ source: toggle(value.source, k) })} />)}
      </Field>
      <Field label="Asal">
        {ASAL.map((k) => <Chip key={k} on={value.asal.includes(k)} label={ASAL_LABEL[k]} onClick={() => set({ asal: toggle(value.asal, k) })} />)}
      </Field>
      <Field label="Tujuan">
        {(['pemulihan', 'pencegahan'] as const).map((t) => <Chip key={t} on={value.tujuan.includes(t)} label={TUJUAN_LABEL[t]} onClick={() => set({ tujuan: toggle(value.tujuan, t) })} />)}
      </Field>
      <div className="p-field">
        <span className="p-lbl">Wilayah kerja</span>
        <select className="p-input" aria-label="Wilayah kerja" value={value.wk} onChange={(e) => set({ wk: e.target.value })}>
          <option value="">Semua wilayah kerja</option>
          {wks.map((w) => <option key={w} value={w}>{w}</option>)}
        </select>
      </div>
      {skk && (
        <div className="p-field">
          <span className="p-lbl">Periode selesai</span>
          <select className="p-input" aria-label="Periode selesai" value={value.periode} onChange={(e) => set({ periode: e.target.value as TlFilter['periode'] })}>
            <option value="">Semua waktu</option>
            <option value="30">30 hari terakhir</option>
            <option value="90">90 hari terakhir</option>
          </select>
        </div>
      )}
      {!skk && (
        <>
          <div className="p-field">
            <span className="p-lbl">PIC</span>
            <select className="p-input" aria-label="PIC" value={value.pic} onChange={(e) => set({ pic: e.target.value })}>
              <option value="">Semua PIC</option>
              {people.map((p) => <option key={p} value={p}>{p}</option>)}
            </select>
          </div>
          <div className="p-field">
            <span className="p-lbl">Pemberi tugas</span>
            <select className="p-input" aria-label="Pemberi tugas" value={value.giver} onChange={(e) => set({ giver: e.target.value })}>
              <option value="">Semua pemberi tugas</option>
              {people.map((p) => <option key={p} value={p}>{p}</option>)}
            </select>
          </div>
        </>
      )}
      <label className="tl-sw">
        <input type="checkbox" role="switch" checked={value.self} onChange={(e) => set({ self: e.target.checked })} />
        <span>Diperiksa sendiri</span>
      </label>
      {!skk && (
        <label className="tl-sw">
          <input type="checkbox" role="switch" checked={value.showCancelled} onChange={(e) => set({ showCancelled: e.target.checked })} />
          <span>Tampilkan yang dibatalkan</span>
        </label>
      )}
      <div className="p-foot">
        <button type="button" className="p-link" onClick={() => onChange(EMPTY_TL_FILTER)}>Atur ulang</button>
        <button type="button" className="p-btn p-btn-primary p-btn-sm" onClick={onClose}>Terapkan · {count} tindak lanjut</button>
      </div>
    </div>
  );
}
