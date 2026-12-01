// LC0a–LC0c · Panduan pertama kali Lapor cepat (FR-INS-193): 3 layar, Lewati di setiap layar, Mulai membuka kamera.
import { useRef } from 'react';
import { Link, useLocation, useNavigate, useParams } from 'react-router-dom';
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
  // arah geser dibawa lewat state navigasi: Berikutnya = masuk dari kanan, Sebelumnya = dari kiri
  const dir = ((useLocation().state as { dir?: string } | null)?.dir ?? 'none') as 'next' | 'prev' | 'none';
  const go = (to: number) => {
    if (to >= 1 && to <= 3) navigate(LC.guide(to as 1 | 2 | 3), { replace: true, state: { dir: to > n ? 'next' : 'prev' } });
  };
  // geser dengan jari: kiri = berikutnya, kanan = sebelumnya
  const x0 = useRef<number | null>(null);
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
          <div
            className="body lc-guide" style={{ alignItems: 'center', textAlign: 'center', gap: 16, paddingTop: 48, overflowX: 'hidden', touchAction: 'pan-y' }}
            onPointerDown={(e) => { x0.current = e.clientX; }}
            onPointerUp={(e) => {
              if (x0.current == null) return;
              const dx = e.clientX - x0.current;
              x0.current = null;
              if (dx < -50) go(n + 1);
              if (dx > 50) go(n - 1);
            }}
          >
            <div key={n} className={`lc-slide ${dir}`} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 16, width: '100%' }}>
              <span style={{ fontSize: 12, fontWeight: 600, color: 'var(--ink-muted)' }}>{n} dari 3</span>
              <img src={s.img} alt="" width={300} height={236} draggable={false} style={{ width: 300, height: 236, objectFit: 'contain', maxWidth: '100%' }} />
              <h2 style={{ margin: '8px 0 0', fontSize: 20, lineHeight: '28px' }}>{s.h}</h2>
              <p style={{ margin: 0, color: 'var(--ink-subtle)', fontSize: 14, lineHeight: '20px', maxWidth: 320 }}>{s.p}</p>
            </div>
            <div className="lc-dots" role="img" aria-label={`Langkah ${n} dari 3`}>
              {[1, 2, 3].map((i) => <span key={i} className={i === n ? 'on' : ''}></span>)}
            </div>
          </div>
          <div className="foot">
            {n > 1 && (
              <Link to={LC.guide((n - 1) as 1 | 2)} replace state={{ dir: 'prev' }} className="p-btn p-btn-secondary" aria-label="Sebelumnya" style={{ width: 48, padding: 0, justifyContent: 'center' }}>
                <Pi d={D.prev} size={18} />
              </Link>
            )}
            {n < 3 ? (
              <Link to={LC.guide((n + 1) as 2 | 3)} replace state={{ dir: 'next' }} className="p-btn p-btn-primary" style={{ flex: 1, justifyContent: 'center' }}>Berikutnya</Link>
            ) : (
              <button type="button" className="p-btn p-btn-primary" style={{ flex: 1, justifyContent: 'center' }} onClick={done}>Mulai</button>
            )}
          </div>
        </div>
      </div>
    </LcGuard>
  );
}
