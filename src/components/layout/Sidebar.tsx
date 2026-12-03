import { useEffect, useRef, useState } from 'react';
import { useWaSimUi } from '@/features/whatsapp/sim/WaSimPanel';
import { Link, useLocation } from 'react-router-dom';
import { useDemoStore } from '@/services/mock/store';
import { Icon, type IconName } from '../ui/Icon';
import { useBreakpoint, useSidebar } from './sidebarState';
import { DEMO_USERS, initials, isSkk, type Role } from '@/lib/rbac';
import { demoMode, type DemoMode } from '@/services/mock/demoMode';
import { useDraftStore } from '@/features/insiden/logic/draft';
import { Modal } from '@/features/insiden/components/review/ReviewDialogs';

const MODE_LABEL: Record<DemoMode, string> = { contoh: 'Data contoh', kosong: 'Mulai kosong' };

/** Menu profil (demo): pilih peran dan reset data. Menggantikan bilah "Peran demo" yang melayang. */
function ProfileMenu({ role, mini }: { role: Role; mini: boolean }) {
  const user = DEMO_USERS[role];
  const setRole = useDemoStore((s) => s.setRole);
  const resetDemo = useDemoStore((s) => s.resetDemo);
  const switchMode = useDemoStore((s) => s.switchMode);
  const [open, setOpen] = useState(false);
  // Data demo (prototype): ganti pilihan lewat dialog konfirmasi, lalu reset ke isi awal pilihan itu
  const [ask, setAsk] = useState<DemoMode | null>(null);
  const mode = useDemoStore((s) => s.mode) ?? demoMode();
  const box = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!open) return;
    const away = (e: MouseEvent) => { if (!box.current?.contains(e.target as Node)) setOpen(false); };
    document.addEventListener('mousedown', away);
    return () => document.removeEventListener('mousedown', away);
  }, [open]);
  return (
    <div ref={box} style={{ position: 'relative' }}>
      {!mini && <span className="demo-mode-lbl">Demo · {MODE_LABEL[mode]}</span>}
      <button type="button" className="p-uc" aria-haspopup="menu" aria-expanded={open} aria-label={`Menu akun ${user.name}`} onClick={() => setOpen(!open)}>
        <span className="p-avatar">{initials(user.name)}</span>
        {mini ? (
          <span className="tip">{user.name}</span>
        ) : (
          <>
            <span className="nm">
              <b>{user.name}</b>
              <span className="p-cap">{user.roleLabel}</span>
            </span>
            <Icon name="chevDown" size={16} style={{ color: 'var(--ink-muted)' }} />
          </>
        )}
      </button>
      {open && (
        <div className="p-pop" role="menu" aria-label="Ganti peran demo" style={{ position: 'absolute', left: 0, right: mini ? undefined : 0, width: mini ? 220 : undefined, bottom: 'calc(100% + 6px)', zIndex: 40, padding: 6, display: 'flex', flexDirection: 'column', gap: 2 }}>
          <span className="p-cap" style={{ padding: '4px 8px' }}>Peran demo</span>
          {(Object.keys(DEMO_USERS) as Role[]).map((r) => (
            <button
              key={r} type="button" role="menuitemradio" aria-checked={r === role} className={r === role ? 'p-opt on' : 'p-opt'}
              style={{ textAlign: 'left', border: 0, background: r === role ? 'var(--action-subtle-bg)' : 'none', font: 'inherit', padding: '8px 10px', borderRadius: 'var(--radius-md)', cursor: 'pointer', display: 'flex', flexDirection: 'column' }}
              onClick={() => { setRole(r); setOpen(false); }}
            >
              <b style={{ fontSize: 13 }}>{DEMO_USERS[r].name}</b>
              <span className="p-cap">{DEMO_USERS[r].roleLabel}</span>
            </button>
          ))}
          <span className="p-cap" style={{ padding: '8px 8px 2px', borderTop: '1px solid var(--border-subtle)', marginTop: 4 }}>Data demo</span>
          <div role="radiogroup" aria-label="Data demo" style={{ display: 'flex', gap: 4, padding: '0 4px' }}>
            {(['contoh', 'kosong'] as DemoMode[]).map((m) => (
              <button
                key={m} type="button" role="radio" aria-checked={m === mode} className="p-chip" aria-pressed={m === mode} style={{ flex: 1, justifyContent: 'center' }}
                onClick={() => { if (m !== mode) { setAsk(m); setOpen(false); } }}
              >
                {MODE_LABEL[m]}
              </button>
            ))}
          </div>
          <button type="button" role="menuitem" className="p-btn p-btn-secondary p-btn-sm" style={{ marginTop: 4 }} onClick={() => { useWaSimUi.getState().toggle(); setOpen(false); }}>Simulasi WhatsApp</button>
          <button type="button" role="menuitem" className="p-btn p-btn-secondary p-btn-sm" style={{ marginTop: 4 }} onClick={() => { resetDemo(); useDraftStore.getState().resetDraft(); setOpen(false); }}>Reset data</button>
        </div>
      )}
      {ask && (
        <Modal
          title="Ganti data demo?" width={440} onClose={() => setAsk(null)}
          footer={<>
            <button type="button" className="p-btn p-btn-secondary" onClick={() => setAsk(null)}>Batal</button>
            <button type="button" className="p-btn p-btn-primary" onClick={() => { switchMode(ask); useDraftStore.getState().resetDraft(); setAsk(null); }}>Ganti</button>
          </>}
        >
          <span>Semua perubahan di prototype akan dihapus dan diganti {ask === 'contoh' ? 'Data contoh' : 'data kosong'}.</span>
        </Modal>
      )}
    </div>
  );
}

export type NavKey = 'ikhtisar' | 'tugas' | 'tindak' | 'analitik' | 'insiden' | 'whatsapp' | 'pengaturan';


interface Props {
  active: NavKey;
  role: Role;
  taskCount: number;
}

function Item({ to, icon, label, on, count, mini }: { to: string; icon: IconName; label: string; on: boolean; count?: number; mini: boolean }) {
  return (
    <Link to={to} className={on ? 'nv on' : 'nv'} aria-current={on ? 'page' : undefined} aria-label={mini ? label : undefined} style={{ textDecoration: 'none' }}>
      <Icon name={icon} size={18} />
      {mini ? (
        <>
          {count ? <span className="dot" aria-hidden="true" /> : null}
          <span className="tip" aria-hidden="true">{label}{count ? <span className="p-count">{count}</span> : null}</span>
        </>
      ) : (
        <>
          <span style={{ flex: 1 }}>{label}</span>
          {count ? <span className="p-count">{count}</span> : null}
        </>
      )}
    </Link>
  );
}

/** Tombol .p-sbtoggle di bar atas tiap layar (termasuk shell modul lain) dihubungkan lewat delegasi klik,
 *  jadi semua shell ikut tanpa diubah satu per satu. Label dan aria-expanded diselaraskan setiap render. */
let wired = 0;
const onToggleClick = (e: MouseEvent) => {
  if (!(e.target as Element | null)?.closest?.('.p-sbtoggle')) return;
  // tablet/mobile: tombol yang sama membuka laci navigasi; desktop: lebar/ciut
  if (window.matchMedia?.('(max-width: 1279px)').matches) useSidebar.getState().setDrawer(true);
  else useSidebar.getState().toggle();
};
function useToggleWiring(mini: boolean, bp: string, drawer: boolean) {
  useEffect(() => {
    // satu pendengar global walau Sidebar dirender lebih dari sekali (mis. Dashboard)
    if (wired++ === 0) document.addEventListener('click', onToggleClick);
    return () => { if (--wired === 0) document.removeEventListener('click', onToggleClick); };
  }, []);
  useEffect(() => {
    document.querySelectorAll('.p-sbtoggle').forEach((b) => {
      const compact = bp !== 'desktop';
      b.setAttribute('aria-expanded', String(compact ? drawer : !mini));
      b.setAttribute('aria-label', compact ? 'Buka menu' : mini ? 'Lebarkan sidebar' : 'Perkecil sidebar');
      b.setAttribute('aria-controls', compact ? 'nav-laci' : 'nav-utama');
    });
  });
}

/** Sidebar PERISAI (board Sidebar.dc.html): Ikhtisar, Tugas saya, Tindak lanjut | Analitik, Insiden | Administrasi. */
export function Sidebar({ active, role, taskCount }: Props) {
  const bp = useBreakpoint();
  const storedMini = useSidebar((s) => s.mini);
  const drawer = useSidebar((s) => s.drawer);
  const setDrawer = useSidebar((s) => s.setDrawer);
  const loc = useLocation();
  useToggleWiring(storedMini, bp, drawer);
  // tutup laci saat pindah halaman, saat kembali ke desktop, dan dengan Esc
  useEffect(() => { setDrawer(false); }, [loc.pathname, loc.search, bp, setDrawer]);
  useEffect(() => {
    if (!drawer) return;
    const esc = (e: KeyboardEvent) => { if (e.key === 'Escape') setDrawer(false); };
    document.addEventListener('keydown', esc);
    document.body.style.overflow = 'hidden';
    return () => { document.removeEventListener('keydown', esc); document.body.style.overflow = ''; };
  }, [drawer, setDrawer]);
  const props = { active, role, taskCount };
  return (
    <>
      {bp === 'desktop' && <SidebarNav {...props} mini={storedMini} id="nav-utama" />}
      {bp === 'tablet' && <SidebarNav {...props} mini id="nav-utama" />}
      {bp !== 'desktop' && drawer && (
        <div className="p-sbdrawer" role="dialog" aria-modal="true" aria-label="Menu navigasi">
          <button type="button" className="scrim" aria-label="Tutup menu" onClick={() => setDrawer(false)} />
          <SidebarNav {...props} mini={false} id="nav-laci" onClose={() => setDrawer(false)} />
        </div>
      )}
    </>
  );
}

function SidebarNav({ active, role, taskCount, mini, id, onClose }: Props & { mini: boolean; id: string; onClose?: () => void }) {
  const lbl = (text: string, first: boolean) =>
    mini
      ? <span aria-hidden="true" style={{ display: 'block', width: 24, height: 1, background: 'var(--border-subtle)', margin: first ? '0 0 8px' : '12px 0 8px' }} />
      : <span className="p-lbl" style={{ padding: first ? '0 8px 6px 8px' : '14px 8px 6px 8px' }}>{text}</span>;
  return (
    <nav
      className={`p-sb ${mini ? 'mini' : 'wide'} p-wedge`}
      aria-label="Navigasi utama"
      id={id}
      style={{
        border: 0, borderRight: '1px solid var(--border)', borderRadius: 0, width: mini ? 72 : 240, flex: 'none',
        fontFamily: 'var(--font-sans)', fontSize: 13, lineHeight: '18px', color: 'var(--ink)',
      }}
    >
      {onClose && (
        <button type="button" className="p-ibtn ghost sb-close" aria-label="Tutup menu" onClick={onClose}>
          <Icon name="close" size={18} />
        </button>
      )}
      <div className="p-col" style={{ gap: 14, padding: mini ? '0 0 16px' : '0 6px 16px 6px', width: mini ? 44 : undefined }}>
        {/* ASSUMPTION: logo PERISAI (/_blob) tidak ada di artifact; diganti wordmark teks (ciut: huruf P). */}
        <div style={{ width: mini ? 44 : 176, fontWeight: 700, fontSize: 22, letterSpacing: '.04em', textAlign: mini ? 'center' : undefined }} aria-label={mini ? 'PERISAI' : undefined}>{mini ? 'P' : 'PERISAI'}</div>
        <div className="idl" aria-hidden="true">
          <span></span>
          <span></span>
        </div>
      </div>
      <div className="sb-search" style={{ padding: mini ? '0 0 10px' : '0 6px 10px 6px' }}>
        {mini ? (
          <span className="p-ibtn" role="button" tabIndex={0} aria-label="Cari (⌘K)">
            <Icon name="search" size={16} style={{ color: 'var(--ink-muted)' }} />
            <span className="tip" aria-hidden="true">Cari <span className="k">⌘K</span></span>
          </span>
        ) : (
          <span className="p-input" role="button" tabIndex={0} aria-label="Cari (⌘K)">
            <Icon name="search" size={16} style={{ color: 'var(--ink-muted)' }} />
            <span className="ph" style={{ flex: 1 }}>Cari…</span>
            <span className="k">⌘K</span>
          </span>
        )}
      </div>
      {lbl('Menu', true)}
      <Item to="/" icon="home" label="Ikhtisar" on={active === 'ikhtisar'} mini={mini} />
      <Item to="/tugas" icon="inbox" label="Tugas saya" on={active === 'tugas'} count={taskCount} mini={mini} />
      <Item to="/tindak-lanjut" icon="tasks" label="Tindak lanjut" on={active === 'tindak'} mini={mini} />
      {lbl('Security incident', false)}
      <Item to="/analitik" icon="chart" label="Analitik" on={active === 'analitik'} mini={mini} />
      <Item to="/insiden" icon="alert" label="Insiden" on={active === 'insiden'} mini={mini} />
      {!isSkk(role) && <Item to="/pemantauan-whatsapp" icon="whatsapp" label="Pemantauan WhatsApp" on={active === 'whatsapp'} mini={mini} />}
      {role === 'admin' && (
        <>
          {lbl('Administrasi', false)}
          <Item to="/konfigurasi" icon="settings" label="Konfigurasi Modul" on={active === 'pengaturan'} mini={mini} />
        </>
      )}
      <div className="sb-user">
        <ProfileMenu role={role} mini={mini} />
      </div>
      {!mini && (
        <div className="ft">
          <span>© 2026 SKK Migas.<br />Hak cipta dilindungi. v1.0.0</span>
        </div>
      )}
    </nav>
  );
}
