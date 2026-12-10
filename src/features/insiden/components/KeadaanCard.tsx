// Bagian "Keadaan" di langkah 2 (INS-09 FR-INS-206..218, board I13/I13ubah/M2): saran dari pemicu + teks U-1, pilih keadaan
// lain, alasan wajib bila lebih rendah/kosong dari saran, jam kejadian wajib bila ada keadaan, banner hanya Darurat/Krisis.
import { useState } from 'react';
import { Icon } from '@/components/ui/Icon';
import {
  KEADAAN, KEADAAN_LABEL, KEADAAN_TAG_CLS, keadaanButuhAlasan, notifiesSkkKeadaan, teksSaranKeadaan,
  type Keadaan, type SaranKeadaan,
} from '@/lib/severity';
import type { ModuleConfig } from '@/services/types';
import type { ReportDraft } from '../logic/draft';
import { saranKeadaanOf } from '../logic/keadaan';
import { FieldError } from './AiTag';
import { MAX_ALASAN } from './step2Data';

export interface KeadaanChoice {
  saran: SaranKeadaan;
  /** keadaan yang berlaku (pilihan pelapor atau saran) */
  keadaan: Keadaan | null;
  differs: boolean;
  /** alasan wajib (lebih rendah/kosong dari saran) */
  needReason: boolean;
  /** jam kejadian wajib karena ada keadaan (FR-INS-210) */
  needTime: boolean;
  pick: (k: Keadaan | null) => void;
}

export function keadaanChoiceOf(d: ReportDraft, cfg: ModuleConfig) {
  const saran = saranKeadaanOf(d, cfg);
  const keadaan = d.keadaanManual ? d.keadaan : saran.keadaan;
  const differs = d.keadaanManual && keadaan !== saran.keadaan;
  return { saran, keadaan, differs, needReason: differs && keadaanButuhAlasan(keadaan, saran.keadaan), needTime: !!keadaan && !d.time };
}

export function useKeadaanChoice(d: ReportDraft, cfg: ModuleConfig, patch: (p: Partial<ReportDraft>) => void): KeadaanChoice {
  const c = keadaanChoiceOf(d, cfg);
  const pick = (k: Keadaan | null) =>
    patch(k === c.saran.keadaan ? { keadaan: null, keadaanManual: false, keadaanAlasan: '' } : { keadaan: k, keadaanManual: true });
  return { ...c, pick };
}

interface Props {
  choice: KeadaanChoice;
  reason: string;
  onReason: (t: string) => void;
  reasonError?: string;
  timeError?: string;
  /** tautan ke isian jam (langkah 1) */
  onFixTime?: () => void;
  mobile?: boolean;
}

/** Banner FR-INS-218: hanya Darurat/Krisis, tanpa kalimat batas 6 jam. */
export function KeadaanBanner({ keadaan }: { keadaan: Keadaan | null }) {
  if (!notifiesSkkKeadaan(keadaan)) return null;
  return (
    <div className="in-bn caution" style={{ marginTop: 12 }}>
      <Icon name="bell" size={18} />
      <div className="body">SKK Migas langsung diberi tahu setelah Pejabat Berwenang menyetujui, karena keadaan {KEADAAN_LABEL[keadaan!]}.</div>
    </div>
  );
}

export function KeadaanCard({ choice, reason, onReason, reasonError, timeError, onFixTime, mobile }: Props) {
  const { saran, keadaan, differs, needReason, pick } = choice;
  const [editing, setEditing] = useState(false);
  const open = editing || differs;
  const touch = mobile ? { minHeight: 44 } : undefined;
  const sugLabel = saran.status === 'belum' ? 'Belum bisa disarankan' : saran.keadaan ? KEADAAN_LABEL[saran.keadaan] : 'Tanpa keadaan';
  const tag = differs ? { cls: 'p-tag t-caution', t: 'Dipilih pelapor' } : { cls: 'p-tag t-info', t: saran.unknown && saran.status === 'ada' ? 'Otomatis · sementara' : 'Otomatis' };
  const opts: (Keadaan | null)[] = [null, ...KEADAAN];
  return (
    <>
      <div className="in-sevauto">
        <div className="r1">
          {keadaan ? (
            <span className={'p-tag ' + KEADAAN_TAG_CLS[keadaan]}><span className="dot"></span>{KEADAAN_LABEL[keadaan]}</span>
          ) : (
            <b style={{ fontSize: 14 }}>{differs || saran.status !== 'belum' ? 'Tanpa keadaan' : 'Belum bisa disarankan'}</b>
          )}
          <span className={tag.cls} style={{ height: 20, fontSize: 11 }}>{tag.t}</span>
          {!differs && (
            <button type="button" className="p-btn p-btn-ghost p-btn-sm" style={touch} aria-expanded={open} onClick={() => setEditing(!editing)}>
              {editing ? 'Tutup pilihan' : 'Pilih keadaan lain'}
            </button>
          )}
        </div>
        {differs && <span className="p-cap" style={{ color: 'var(--ink)' }}>Saran sistem: {sugLabel}</span>}
        <span className="p-cap">{teksSaranKeadaan(saran)}</span>
      </div>
      {open && (
        <div className="in-seg5" role="radiogroup" aria-label="Keadaan" style={{ marginTop: 10, gridTemplateColumns: mobile ? '1fr 1fr' : 'repeat(4, 1fr)' }}>
          {opts.map((k) => (
            <button key={k ?? 'tanpa'} type="button" role="radio" aria-checked={keadaan === k} style={touch} onClick={() => pick(k)}>
              {k ? KEADAAN_LABEL[k] : 'Tanpa keadaan'}<span className="s">{k === saran.keadaan && saran.status !== 'belum' ? '· saran' : ''}</span>
            </button>
          ))}
        </div>
      )}
      {needReason && (
        <div className="p-field" style={{ marginTop: 12 }}>
          <span className="p-lbl" style={{ color: 'var(--ink)' }}>Kenapa keadaan ini?<span className="p-req">*</span></span>
          <textarea
            className={'p-input p-area' + (reasonError ? ' err' : '')} aria-label="Kenapa keadaan ini?" maxLength={MAX_ALASAN}
            aria-invalid={!!reasonError}
            style={{ minHeight: 64, font: 'inherit', resize: 'vertical', width: '100%', boxSizing: 'border-box' }}
            placeholder="Mis. perawatan pompa terjadwal, operasi berhenti bukan karena kejadian ini." value={reason}
            onChange={(e) => onReason(e.target.value)}
          />
          <span className="p-help row"><span>Pejabat Berwenang melihat saran dan pilihan Anda saat memeriksa.</span><span>{reason.length}/{MAX_ALASAN}</span></span>
          <FieldError text={reasonError} />
        </div>
      )}
      {timeError && (
        <span className="p-help err" role="alert" style={{ marginTop: 8 }}>
          <Icon name="warn" size={14} />
          {timeError}
          {onFixTime && <button type="button" className="p-btn p-btn-ghost p-btn-sm" onClick={onFixTime}>Isi jam</button>}
        </span>
      )}
      <KeadaanBanner keadaan={keadaan} />
    </>
  );
}
