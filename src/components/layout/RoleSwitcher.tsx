import { useState } from 'react';
import { useLocation } from 'react-router-dom';
import { DEMO_USERS, type Role } from '@/lib/rbac';
import { useDemoStore } from '@/services/mock/store';
import { useIsMobile } from '@/mobile/useIsMobile';
import { LcDemoToggles } from '@/features/insiden/lapor-cepat/LcDemoToggles';

/** Hanya demo: ganti peran dan reset data. Di desktop pemilih peran ada di menu profil Sidebar; di mobile berupa tombol kecil yang membuka panel. */
export function RoleSwitcher() {
  const role = useDemoStore((s) => s.role);
  const setRole = useDemoStore((s) => s.setRole);
  const resetDemo = useDemoStore((s) => s.resetDemo);
  const mobile = useIsMobile();
  const [open, setOpen] = useState(false);
  const { pathname } = useLocation();

  // prompt 3 Des Lapor cepat R6: di layar Cerita tombol Demo menutupi thumbnail media pertama → disembunyikan
  if (!mobile || (!open && pathname.endsWith('/lapor-cepat/cerita'))) return null;
  if (!open) {
    return (
      <button type="button" className="demo-roles demo-roles-fab" aria-label="Peran demo" onClick={() => setOpen(true)}>
        Demo
      </button>
    );
  }
  return (
    <div className="demo-roles" role="group" aria-label="Demo: ganti peran">
      <label htmlFor="demo-role">Peran demo</label>
      <select id="demo-role" value={role} onChange={(e) => setRole(e.target.value as Role)}>
        {(Object.keys(DEMO_USERS) as Role[]).map((r) => (
          <option key={r} value={r}>
            {DEMO_USERS[r].roleLabel}
            {DEMO_USERS[r].name !== DEMO_USERS[r].roleLabel ? ` · ${DEMO_USERS[r].name}` : ''}
          </option>
        ))}
      </select>
      <button type="button" onClick={resetDemo}>Reset data</button>
      <LcDemoToggles />
      {mobile && (
        <button type="button" aria-label="Tutup panel demo" onClick={() => setOpen(false)}>
          Tutup
        </button>
      )}
    </div>
  );
}
