// Kartu "Seberapa parah?" (board I13, I13u, I13ue, M2): saran otomatis, "Pilih level lain" membuka 5 level, alasan bila beda, banner SKK.
// B-10: tanpa label "setara …". B-11 (ADJ-07): sebagian dampak belum diketahui → saran sementara; tidak ada yang diketahui →
// "Belum bisa disarankan", pelapor wajib memilih sendiri. Prompt 3 Des 2026: pelapor boleh memilih level lain dengan alasan
// ≥ 10 karakter; notifikasi SKK memakai level tertinggi di antara saran dan pilihan pelapor.
import { useState } from 'react';
import { Icon } from '@/components/ui/Icon';
import { SEVERITIES, SEV_DOT, SEV_LABEL, SEV_TAG_CLS, isHighOrCritical, type Severity } from '@/lib/severity';
import { FieldError } from './AiTag';
import { MAX_ALASAN } from './step2Data';
import { cannotSuggest, notifiesSkk } from './useSeverityChoice';

export { cannotSuggest } from './useSeverityChoice';

interface Props {
  /** saran sistem dari dampak yang diketahui; null = belum ada dasar saran */
  suggested: Severity | null;
  /** level yang berlaku; sama dengan saran bila tidak diubah; null bila belum dipilih */
  level: Severity | null;
  /** rincian untuk kalimat "Dari dampak: …" */
  parts: string[];
  /** ada dampak terpilih yang ditandai Belum diketahui */
  unknown?: boolean;
  reason: string;
  reasonError?: string;
  /** Berikutnya ditekan tanpa level saat belum bisa disarankan (I13ue) */
  levelError?: boolean;
  onPick: (level: Severity) => void;
  onReason: (text: string) => void;
  /** tampilan mobile (M2): sasaran sentuh 44 px, chip 2 kolom */
  mobile?: boolean;
}

export function SeverityAuto({ suggested, level, parts, unknown = false, reason, reasonError, levelError, onPick, onReason, mobile }: Props) {
  const noSug = cannotSuggest(suggested, unknown);
  const [editing, setEditing] = useState(false);
  const differs = !noSug && level !== null && level !== suggested;
  // pilihan tetap terbuka selama level pelapor berbeda dari saran (supaya bisa kembali ke saran)
  const open = editing || noSug || differs;
  const why = noSug
    ? 'Dampak belum diketahui, jadi sistem belum bisa menyarankan level. Pilih level sesuai perkiraan Anda; Pejabat Berwenang menetapkan level resmi saat memeriksa.'
    : (parts.length ? `Dari dampak: ${parts.join(', ')}.` : 'Pilih apa saja yang terdampak dulu.') +
      (unknown ? ' Saran sementara: bisa naik setelah dampak yang belum diketahui diperbarui selama penanganan.' : '');
  const tag = noSug
    ? level
      ? { cls: 'p-tag t-info', t: 'Dipilih pelapor' }
      : { cls: 'p-tag t-caution', t: 'Wajib dipilih' }
    : differs
      ? { cls: 'p-tag t-caution', t: 'Dipilih pelapor' }
      : { cls: 'p-tag t-info', t: unknown ? 'Otomatis · sementara' : 'Otomatis' };
  const showErr = !!levelError && !level;
  const touch = mobile ? { minHeight: 44 } : undefined;
  const skk = notifiesSkk(suggested, level);
  const bySug = skk && !isHighOrCritical(level) && suggested !== null;
  return (
    <>
      <div className="in-sevauto" style={showErr ? { boxShadow: 'inset 0 0 0 1.5px var(--error-ink)' } : undefined}>
        <div className="r1">
          {level ? (
            <span className={'p-tag ' + SEV_TAG_CLS[level]}><span className="dot"></span>{SEV_LABEL[level]}</span>
          ) : (
            <b style={{ fontSize: 14 }}>Belum bisa disarankan</b>
          )}
          <span className={tag.cls} style={{ height: 20, fontSize: 11 }}>{tag.t}</span>
          {!noSug && !differs && (
            <button type="button" className="p-btn p-btn-ghost p-btn-sm" style={touch} aria-expanded={open} onClick={() => setEditing(!editing)}>
              {editing ? 'Tutup pilihan' : 'Pilih level lain'}
            </button>
          )}
        </div>
        {differs && suggested && <span className="p-cap" style={{ color: 'var(--ink)' }}>Saran sistem: {SEV_LABEL[suggested]}</span>}
        <span className="p-cap">{why}</span>
      </div>
      {showErr && (
        <span className="p-help err" role="alert" style={{ marginTop: 6 }}>
          <Icon name="warn" size={14} />
          Pilih tingkat keparahan dulu sebelum lanjut.
        </span>
      )}
      {open && (
        <div className="in-seg5" role="radiogroup" aria-label="Keparahan awal" style={{ marginTop: 10, ...(mobile ? { gridTemplateColumns: '1fr 1fr' } : {}) }}>
          {SEVERITIES.map((k) => (
            <button key={k} type="button" role="radio" aria-checked={level === k} style={touch} onClick={() => onPick(k)}>
              <i style={{ background: SEV_DOT[k] }}></i>{SEV_LABEL[k]}<span className="s">{!noSug && k === suggested ? '· saran' : ''}</span>
            </button>
          ))}
        </div>
      )}
      {differs && (
        <div className="p-field" style={{ marginTop: 12 }}>
          <span className="p-lbl" style={{ color: 'var(--ink)' }}>Kenapa berbeda dari saran?<span className="p-req">*</span></span>
          <textarea
            className={'p-input p-area' + (reasonError ? ' err' : '')} aria-label="Kenapa berbeda dari saran?" maxLength={MAX_ALASAN}
            aria-invalid={!!reasonError}
            style={{ minHeight: 64, font: 'inherit', resize: 'vertical', width: '100%', boxSizing: 'border-box' }}
            placeholder="Mis. kabel yang dipotong memasok dua sumur, dampaknya lebih luas dari yang tercatat." value={reason}
            onChange={(e) => onReason(e.target.value)}
          />
          <span className="p-help row"><span>Saran dan pilihan Anda tampil berdampingan di Detail.</span><span>{reason.length}/{MAX_ALASAN}</span></span>
          <FieldError text={reasonError} />
        </div>
      )}
      {skk && (
        <div className="in-bn caution" style={{ marginTop: 12 }}>
          <Icon name="bell" size={18} />
          <div className="body">
            <b>SKK Migas langsung diberi tahu</b> saat diajukan.
            {bySug && <><br /><span className="p-cap">Karena saran sistem {SEV_LABEL[suggested!]}.</span></>}
          </div>
        </div>
      )}
    </>
  );
}
