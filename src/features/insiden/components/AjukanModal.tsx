// Modal "Ajukan laporan?" (board I14m, I14ma, I14mb, I14mk; B-14, ADJ-01). Ringkasan Nomor/Judul/Keparahan, Diperiksa oleh (combobox
// pilih-banyak), info terkunci (+ SKK setelah disetujui bila Darurat/Krisis, INS-09), Batal / Ajukan laporan. Kosong → galat dan tombol nonaktif.
// Pelapor juga pemeriksa → "(Anda)" + peringatan, tidak diblokir.
import { useEffect, useRef } from 'react';
import { Icon } from '@/components/ui/Icon';
import { ReviewerSelect } from '@/components/ui/ReviewerSelect';
import { KEADAAN_LABEL, KEADAAN_TAG_CLS, SEV_LABEL, SEV_TAG_CLS, notifiesSkkKeadaan, type Keadaan, type Severity } from '@/lib/severity';
import { pickedByReporter, severityLine } from './useSeverityChoice';

interface Props {
  no: string;
  title: string;
  severity: Severity | null;
  /** saran sistem; tampil bila pelapor memilih level lain (ADJ-19, 3 Des) */
  suggested?: Severity | null;
  manual?: boolean;
  reason?: string;
  /** Keadaan yang diajukan (INS-09) */
  keadaan?: Keadaan | null;
  options: string[];
  /** null = semua terpilih */
  reviewers: string[] | null;
  onReviewers: (v: string[] | null) => void;
  /** nama pengaju (pengguna aktif) */
  me: string;
  /** tombol utama, mis. "Ajukan laporan" atau "Ajukan ulang" */
  confirmLabel?: string;
  onCancel: () => void;
  onConfirm: () => void;
}

export const AJUKAN_HELP =
  'Bawaan karena admin belum mengatur pemeriksa lain. Semua terpilih; kurangi bila perlu. Yang memeriksa lebih dulu menyelesaikan tugas.';

export function AjukanModal({ no, title, severity, suggested = null, manual = false, reason = '', keadaan = null, options, reviewers, onReviewers, me, confirmLabel = 'Ajukan laporan', onCancel, onConfirm }: Props) {
  const ref = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    ref.current?.focus();
    const esc = (e: KeyboardEvent) => e.key === 'Escape' && onCancel();
    document.addEventListener('keydown', esc);
    return () => document.removeEventListener('keydown', esc);
  }, [onCancel]);
  const picked = reviewers ?? options;
  const empty = picked.length === 0;
  const selfPicked = options.includes(me) && picked.includes(me);
  const fast = notifiesSkkKeadaan(keadaan);
  const picked2 = pickedByReporter(severity, suggested, manual);
  return (
    <>
      <div className="in-scrim" onClick={onCancel}></div>
      <div className="in-dlg" role="dialog" aria-modal="true" aria-labelledby="am-t">
        <div className="p-dialog am-dlg">
          <div className="dh">
            <h3 id="am-t">Ajukan laporan?</h3>
            <button type="button" className="p-ibtn ghost" style={{ width: 28, height: 28 }} aria-label="Tutup dialog" ref={ref} onClick={onCancel}>
              <Icon name="close" size={15} />
            </button>
          </div>
          <div className="db" style={{ gap: 16 }}>
            <span>Laporan dikirim ke pemeriksa sesuai alur persetujuan insiden.</span>
            <dl className="am-sum">
              <dt>Nomor</dt><dd><span className="p-mono" style={{ fontSize: 12 }}>{no}</span></dd>
              <dt>Judul</dt><dd style={{ fontWeight: 600 }}>{title || '—'}</dd>
              <dt>Keparahan</dt>
              <dd>
                {severity ? <span className={'p-tag ' + SEV_TAG_CLS[severity]}><span className="dot"></span>{SEV_LABEL[severity]}</span> : 'Belum ditentukan'}
                {picked2 && (
                  <>
                    <span className="p-cap" style={{ display: 'block', marginTop: 4 }}>{severityLine(severity, suggested, manual)}</span>
                    {reason.trim() && <span className="p-cap" style={{ display: 'block' }}>Alasan: {reason.trim()}</span>}
                  </>
                )}
              </dd>
              <dt>Keadaan</dt>
              <dd>{keadaan ? <span className={'p-tag ' + KEADAAN_TAG_CLS[keadaan]}><span className="dot"></span>{KEADAAN_LABEL[keadaan]}</span> : 'Tanpa keadaan'}</dd>
            </dl>
            <ReviewerSelect
              id="aj-rev" options={options} value={reviewers} onChange={onReviewers} allowEmpty self={me} help={AJUKAN_HELP}
            />
            {selfPicked && (
              <div className="am-note fast" role="note">
                <span className="ic"><Icon name="warn" size={16} /></span>
                <div>
                  <p><b>Anda juga termasuk pemeriksa.</b> Sebaiknya laporan diperiksa orang lain; hapus centang nama Anda bila ada pemeriksa lain.</p>
                  <p>Bila Anda tetap memeriksanya sendiri, sistem tidak memblokir, dan tindakan itu tercatat di Riwayat dan Jejak audit.</p>
                </div>
              </div>
            )}
            <div className={fast ? 'am-note fast' : 'am-note'}>
              <span className="ic"><Icon name="lock" size={16} /></span>
              <div>
                <p>Laporan terkunci sampai diperiksa. Bisa dibatalkan selama belum diperiksa.</p>
                {keadaan && <p>{fast ? `${KEADAAN_LABEL[keadaan]}: SKK Migas diberi tahu setelah disetujui.` : `${KEADAAN_LABEL[keadaan]}: tampil di dashboard SKK Migas setelah disetujui.`}</p>}
              </div>
            </div>
          </div>
          <div className="df">
            <button type="button" className="p-btn p-btn-secondary" onClick={onCancel}>Batal</button>
            <button type="button" className="p-btn p-btn-primary" disabled={empty} onClick={onConfirm}>
              <Icon name="send" size={16} />
              {confirmLabel}
            </button>
          </div>
        </div>
      </div>
    </>
  );
}
