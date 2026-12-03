// Modal "Ajukan penutupan?" (board P16m, mobile MP3m; prompt gladi 3 Des E1). "Disetujui oleh" pindah dari halaman Tangani ke modal ini.
// Ringkasan Insiden/Keparahan/Tenggat, Disetujui oleh (pilih-banyak, minimal satu), peringatan bila PIC juga penyetuju (ADJ-02), catatan gembok.
import { useEffect, useRef } from 'react';
import { Icon } from '@/components/ui/Icon';
import { ReviewerSelect } from '@/components/ui/ReviewerSelect';
import { formatDate } from '@/lib/format';
import { SEV_LABEL, SEV_TAG_CLS } from '@/lib/severity';
import type { Incident } from '@/services/types';

export const CLOSE_APPROVER_HELP = 'Bawaan semua Pejabat Berwenang yang menyetujui penutupan, minimal satu. Yang memutus lebih dulu menyelesaikan tugas.';

interface Props {
  incident: Incident;
  options: string[];
  /** null = semua terpilih */
  value: string[] | null;
  onChange: (v: string[] | null) => void;
  me: string;
  /** waktu pengajuan (jam demo) untuk menilai tenggat */
  now: string;
  /** galat dari pengajuan (mis. dampak masih Belum diketahui) */
  error?: string | null;
  onCancel: () => void;
  onConfirm: () => void;
  width?: number;
}

export function ClosureSubmitModal({ incident: i, options, value, onChange, me, now, error, onCancel, onConfirm, width = 560 }: Props) {
  const ref = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    ref.current?.focus();
    const esc = (e: KeyboardEvent) => e.key === 'Escape' && onCancel();
    document.addEventListener('keydown', esc);
    return () => document.removeEventListener('keydown', esc);
  }, [onCancel]);
  const picked = value ?? options;
  const empty = picked.length === 0;
  const selfPicked = options.includes(me) && picked.includes(me);
  const due = i.handleDueAt;
  const late = !!due && now > due;
  return (
    <>
      <div className="in-scrim" onClick={onCancel}></div>
      <div className="in-dlg" role="dialog" aria-modal="true" aria-labelledby="cs-t">
        <div className="p-dialog am-dlg" style={{ width, maxWidth: 'calc(100vw - 32px)' }}>
          <div className="dh">
            <h3 id="cs-t">Ajukan penutupan?</h3>
            <button type="button" className="p-ibtn ghost" style={{ width: 28, height: 28 }} aria-label="Tutup dialog" ref={ref} onClick={onCancel}>
              <Icon name="close" size={15} />
            </button>
          </div>
          <div className="db" style={{ gap: 16 }}>
            <span>Data penutupan dikirim ke penyetuju sesuai alur persetujuan insiden.</span>
            <dl className="am-sum">
              <dt>Insiden</dt>
              <dd><span className="p-mono" style={{ fontSize: 12 }}>{i.no}</span><span style={{ display: 'block', fontWeight: 600 }}>{i.title}</span></dd>
              <dt>Keparahan</dt>
              <dd>{i.severity ? <span className={'p-tag ' + SEV_TAG_CLS[i.severity]}><span className="dot"></span>{SEV_LABEL[i.severity]}</span> : '—'}</dd>
              <dt>Tenggat</dt>
              <dd>
                {due ? (
                  <>
                    <span className={late ? 'p-tag t-err' : 'p-tag t-ok'}>{late ? 'Lewat tenggat' : 'Dalam tenggat'}</span>
                    <span className="p-cap" style={{ display: 'block', marginTop: 4 }}>Dinilai saat diajukan · tenggat {formatDate(due)}, {due.slice(11, 16)} WIB</span>
                  </>
                ) : 'Belum ditetapkan'}
              </dd>
            </dl>
            <ReviewerSelect
              id="cs-rev" label="Disetujui oleh" options={options} value={value} onChange={onChange} allowEmpty self={me} help={CLOSE_APPROVER_HELP}
            />
            {empty && <span className="p-help err" role="alert" style={{ marginTop: -8 }}>Pilih minimal satu penyetuju.</span>}
            {selfPicked && (
              <div className="am-note fast" role="note">
                <span className="ic"><Icon name="warn" size={16} /></span>
                <div>
                  <p><b>Anda juga termasuk penyetuju.</b> Sebaiknya penutupan disetujui orang lain. Bila Anda tetap menyetujui sendiri, sistem tidak memblokir dan mencatatnya di Riwayat (ADJ-02).</p>
                </div>
              </div>
            )}
            <div className="am-note">
              <span className="ic"><Icon name="lock" size={16} /></span>
              <div>
                <p>Data penutupan terkunci selama menunggu penutupan.</p>
                <p>Penyetuju bisa Setujui penutupan, Kembalikan ke PIC, atau Tambah tindak lanjut. Catatan penanganan tetap bisa ditambahkan.</p>
              </div>
            </div>
            {error && <span className="p-help err" role="alert">{error}</span>}
          </div>
          <div className="df">
            <button type="button" className="p-btn p-btn-secondary" onClick={onCancel}>Batal</button>
            <button type="button" className="p-btn p-btn-primary" disabled={empty} onClick={onConfirm}>
              <Icon name="check" size={16} />
              Ajukan penutupan
            </button>
          </div>
        </div>
      </div>
    </>
  );
}
