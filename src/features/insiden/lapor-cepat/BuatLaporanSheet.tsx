// LC0 · Sheet "Buat laporan" di daftar Insiden mobile (FR-INS-180): Lapor cepat (bawaan) atau Isi form.
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { D, Pi } from '@/mobile/formB/parts';
import { LC, startLaporCepat } from './pages/LcGate';
import { LI } from './components';

const OPTS = [
  { k: 'cepat', icon: D.camera, t: 'Lapor cepat', d: 'Mulai dari foto atau video, lalu ceritakan kejadiannya. Asisten PERISAI mengisi form, Anda tinggal memeriksa.' },
  { k: 'form', icon: LI.edit, t: 'Isi form', d: 'Isi langkah demi langkah: waktu & lokasi, dampak, lampiran. Asisten PERISAI tetap bisa membantu.' },
] as const;

export function BuatLaporanSheet({ onClose }: { onClose: () => void }) {
  const navigate = useNavigate();
  // pilihan tidak diingat untuk laporan berikutnya [USULAN FR-INS-180]
  const [pick, setPick] = useState<'cepat' | 'form'>('cepat');
  const go = () => {
    if (pick === 'cepat') {
      startLaporCepat();
      navigate(LC.root);
    } else navigate('/insiden/baru');
  };
  return (
    <>
      <div className="scrim" onClick={onClose}></div>
      <div className="sheet" role="dialog" aria-modal="true" aria-labelledby="bl-t">
        <div className="grab" aria-hidden="true"></div>
        <div className="sb" style={{ gap: 12 }}>
          <b id="bl-t" style={{ fontSize: 17, lineHeight: '24px' }}>Buat laporan</b>
          <div role="radiogroup" aria-label="Cara melapor" style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            {OPTS.map((o) => {
              const on = pick === o.k;
              return (
                <button
                  key={o.k} type="button" role="radio" aria-checked={on} onClick={() => setPick(o.k)}
                  style={{ display: 'flex', gap: 12, alignItems: 'flex-start', textAlign: 'left', width: '100%', padding: 14, borderRadius: 12, border: 0, font: 'inherit', color: 'var(--ink)', cursor: 'pointer', background: on ? 'var(--accent-card-bg)' : 'var(--surface)', boxShadow: on ? 'inset 0 0 0 2px var(--action-line)' : 'inset 0 0 0 1px var(--border)' }}
                >
                  <span style={{ width: 40, height: 40, borderRadius: 20, background: 'var(--surface-sunken)', display: 'flex', alignItems: 'center', justifyContent: 'center', flex: 'none' }}>
                    <Pi d={o.icon} size={20} />
                  </span>
                  <span style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                    <b style={{ fontSize: 15, lineHeight: '22px' }}>{o.t}</b>
                    <span style={{ fontSize: 13, lineHeight: '18px', color: 'var(--ink-subtle)' }}>{o.d}</span>
                  </span>
                </button>
              );
            })}
          </div>
        </div>
        <div className="sf">
          <button type="button" className="p-btn p-btn-primary" style={{ minHeight: 48, justifyContent: 'center' }} onClick={go}>Lanjut</button>
          <button type="button" className="p-btn p-btn-secondary" style={{ minHeight: 48, justifyContent: 'center' }} onClick={onClose}>Batal</button>
        </div>
      </div>
    </>
  );
}
