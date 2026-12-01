// LC7 · Rute Lapor cepat dibuka di layar ≥ 768 px (FR-INS-194): form langkah 1 dengan banner info di atas stepper.
// Banner bisa ditutup dan tidak muncul lagi di sesi itu (sessionStorage).
import { useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { D, Pi } from '@/mobile/formB/parts';

const KEY = 'perisai-insiden-demo/lc-banner-tutup';
const closedThisSession = () => {
  try {
    return sessionStorage.getItem(KEY) === '1';
  } catch {
    return false;
  }
};

export function LcWideBanner() {
  const [params] = useSearchParams();
  const [closed, setClosed] = useState(closedThisSession);
  if (params.get('asal') !== 'lapor-cepat' || closed) return null;
  const close = () => {
    try {
      sessionStorage.setItem(KEY, '1');
    } catch {
      /* abaikan */
    }
    setClosed(true);
  };
  return (
    <div className="in-bn info" role="status" style={{ marginBottom: 16, alignItems: 'center' }}>
      <Pi d="M7 2h10a2 2 0 0 1 2 2v16a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2zM11 18h2" size={18} />
      <div className="body" style={{ flex: 1 }}>
        <b>Lapor cepat hanya tersedia di ponsel.</b> Silakan isi form. Asisten PERISAI di samping tetap bisa membantu mengisi dari cerita Anda.
      </div>
      <button type="button" className="p-ibtn ghost" style={{ width: 28, height: 28, flex: 'none' }} aria-label="Tutup pemberitahuan" onClick={close}>
        <Pi d={D.close} size={15} />
      </button>
    </div>
  );
}
