// Analitik = Dashboard insiden (desain design/dashboard/Dashboard.dc.html, PRD docs/dashboard/PRD-Prototype-Dashboard-Insiden.md).
// Menggantikan halaman Analitik lama. Peran SKK/KKKS mengikuti peran demo aplikasi (RoleSwitcher).
// Query opsional: zoom=nat|sbs|sbu|pst|jbn|kls|pml|loc, dtt=1, unduh=1, status=0..3.
import { useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { RoleSwitcher } from '@/components/layout/RoleSwitcher';
import { Dashboard } from '@/features/dashboard/Dashboard';
import { isSkk } from '@/lib/rbac';
import { useDemoStore } from '@/services/mock/store';
import { A0 } from '@/data/dashboard';

// INS-10 Tabel P-1: 6 wilayah (Sumbagut, Sumbagsel, Jabanusa, Kalsul, Pamalu, Kantor Pusat)
const ZOOMS = ['nat', 'sbs', 'sbu', 'pst', 'jbn', 'kls', 'pml', 'loc'] as const;

export function AnalitikPage() {
  const role = useDemoStore((s) => s.role);
  const [sp] = useSearchParams();
  const peran = isSkk(role) ? 'skk' : 'kkks';
  // "Lihat di dashboard" dari Detail insiden: ?lokasi=<id area>&sorot=<nomor>
  const lokasi = sp.get('lokasi');
  const area = lokasi ? (A0 as unknown as unknown[][]).find((a) => a[0] === lokasi) : undefined;
  const z = (area ? 'loc' : sp.get('zoom')) as (typeof ZOOMS)[number] | null;
  const props = {
    peran,
    zoom: z && ZOOMS.includes(z) ? z : undefined,
    dtt: sp.get('dtt') === '1',
    menuUnduh: sp.get('unduh') === '1',
    statusTerbuka: sp.get('status') ?? '',
    loc: area ? String(area[0]) : undefined,
    locW: area ? String(area[1]) : undefined,
    sorot: sp.get('sorot') ?? undefined,
  } as const;

  // Esc menutup popover Level dan menu Unduh: memicu klik-di-luar yang sudah menutupnya di logika desain.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') document.dispatchEvent(new MouseEvent('mousedown', { bubbles: true }));
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, []);

  return (
    <>
      <Dashboard key={`${peran}-${props.zoom ?? ''}-${props.loc ?? ''}-${props.sorot ?? ''}-${props.dtt}-${props.menuUnduh}-${props.statusTerbuka}`} {...props} />
      <RoleSwitcher />
    </>
  );
}
