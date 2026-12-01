// LC0a–LC0c · Panduan pertama kali Lapor cepat (FR-INS-193): 3 layar, Lewati di setiap layar, Mulai membuka kamera.
import { Link, useNavigate, useParams } from 'react-router-dom';
import { D, Pi } from '@/mobile/formB/parts';
import { setGuideSeen } from '../lcStore';
import { LC, LcGuard, useAccount } from './LcGate';

const SCREENS = [
  { img: '/lapor-cepat/lc0a-foto.png', h: 'Foto atau rekam kejadian', p: 'Ketuk tombol untuk memotret, tahan untuk merekam video. Bisa banyak sekaligus, atau ambil dari galeri.' },
  { img: '/lapor-cepat/lc0b-cerita.png', h: 'Ceritakan ke Asisten PERISAI', p: 'Ketik apa yang terjadi, kapan, di mana, dan dampaknya. AI akan menanyakan yang masih kurang.' },
  { img: '/lapor-cepat/lc0c-periksa.png', h: 'Periksa, lalu ajukan', p: 'Form terisi dari cerita dan foto Anda. Periksa isian bertanda Perlu dicek, lalu ajukan. Browser akan meminta izin kamera; pilih Izinkan.' },
] as const;

export function LcGuidePage() {
  const navigate = useNavigate();
  const account = useAccount();
  const n = Math.min(3, Math.max(1, Number(useParams().n) || 1)) as 1 | 2 | 3;
  const s = SCREENS[n - 1];
  const done = () => {
    setGuideSeen(account, true);
    navigate(LC.camera, { replace: true });
  };
  return (
    <LcGuard>
      <div className="lc">
        <div className="in-m app">
          <div className="top">
            <span className="ttl" style={{ paddingLeft: 12 }}>Cara pakai Lapor cepat</span>
            <button type="button" className="p-tbtn" style={{ minHeight: 44, padding: '0 12px', fontWeight: 700 }} onClick={done}>Lewati</button>
          </div>
          <div className="body" style={{ alignItems: 'center', textAlign: 'center', gap: 16, paddingTop: 48 }}>
            <span style={{ fontSize: 12, fontWeight: 600, color: 'var(--ink-muted)' }}>{n} dari 3</span>
            <img src={s.img} alt="" width={300} height={236} style={{ width: 300, height: 236, objectFit: 'contain', maxWidth: '100%' }} />
            <h2 style={{ margin: '8px 0 0', fontSize: 20, lineHeight: '28px' }}>{s.h}</h2>
            <p style={{ margin: 0, color: 'var(--ink-subtle)', fontSize: 14, lineHeight: '20px', maxWidth: 320 }}>{s.p}</p>
            <div style={{ display: 'flex', gap: 6, marginTop: 8 }} role="img" aria-label={`Langkah ${n} dari 3`}>
              {[1, 2, 3].map((i) => (
                <span key={i} style={{ width: i === n ? 20 : 8, height: 8, borderRadius: 4, background: i === n ? 'var(--action)' : 'var(--border)' }}></span>
              ))}
            </div>
          </div>
          <div className="foot">
            {n > 1 && (
              <Link to={LC.guide((n - 1) as 1 | 2)} replace className="p-btn p-btn-secondary" aria-label="Sebelumnya" style={{ width: 48, padding: 0, justifyContent: 'center' }}>
                <Pi d={D.prev} size={18} />
              </Link>
            )}
            {n < 3 ? (
              <Link to={LC.guide((n + 1) as 2 | 3)} replace className="p-btn p-btn-primary" style={{ flex: 1, justifyContent: 'center' }}>Berikutnya</Link>
            ) : (
              <button type="button" className="p-btn p-btn-primary" style={{ flex: 1, justifyContent: 'center' }} onClick={done}>Mulai</button>
            )}
          </div>
        </div>
      </div>
    </LcGuard>
  );
}
