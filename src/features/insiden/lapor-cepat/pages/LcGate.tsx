// Gerbang rute Lapor cepat (FR-INS-180, 193, 194): hanya mobile; layar ≥ 768 px dialihkan ke form langkah 1 dengan banner.
import { useSyncExternalStore, type ReactNode } from 'react';
import { Navigate } from 'react-router-dom';
import { useDemoStore } from '@/services/mock/store';
import { DEMO_USERS, isMaker } from '@/lib/rbac';
import { useIsMobile } from '@/mobile/useIsMobile';
import { useDraftStore } from '@/features/insiden/logic/draft';
import { useCopilotStore } from '@/features/insiden/copilot/copilotStore';
import { STEP_ROUTES } from '@/features/insiden/logic/steps';
import { MobileShell } from '@/mobile/ui/MobileShell';
import { RoleSwitcher } from '@/components/layout/RoleSwitcher';
import { guideSeen, useLcStore } from '../lcStore';
import { useChat } from '../chatStore';

export const LC = {
  root: '/insiden/lapor-cepat',
  guide: (n: 1 | 2 | 3) => `/insiden/lapor-cepat/panduan/${n}`,
  camera: '/insiden/lapor-cepat/kamera',
  story: '/insiden/lapor-cepat/cerita',
} as const;

/** Banner LC7 di form langkah 1: `?asal=lapor-cepat`. */
export const WIDE_REDIRECT = `${STEP_ROUTES.temuan}?asal=lapor-cepat`;

const WIDE_QUERY = '(min-width: 768px)';
const sub = (cb: () => void) => {
  const mq = window.matchMedia?.(WIDE_QUERY);
  mq?.addEventListener?.('change', cb);
  return () => mq?.removeEventListener?.('change', cb);
};
/** Layar ≥ 768 px (FR-INS-194: penentuan dari lebar layar, sama dengan breakpoint INS-01). `?m=1` tetap dianggap ponsel. */
export function useWideScreen(): boolean {
  const forcedMobile = useIsMobile();
  const wide = useSyncExternalStore(sub, () => !!window.matchMedia?.(WIDE_QUERY).matches, () => false);
  return wide && !forcedMobile;
}

/** Akun demo (panduan dicatat per akun, bukan per perangkat). */
export const useAccount = () => {
  const role = useDemoStore((s) => s.role);
  return DEMO_USERS[role].name;
};

/** Mulai laporan Lapor cepat baru: draf kosong bertanda asal Lapor cepat, media di memori dikosongkan. */
export function startLaporCepat() {
  useLcStore.getState().reset();
  useChat.getState().reset();
  useDraftStore.getState().resetDraft();
  useDraftStore.getState().load({ ...useDraftStore.getState().draft, origin: 'lapor-cepat' });
  useCopilotStore.getState().reset(false);
}

/** Bungkus halaman Lapor cepat: hak akses (R-1) dan pengalihan layar lebar. */
export function LcGuard({ children }: { children: ReactNode }) {
  const role = useDemoStore((s) => s.role);
  const wide = useWideScreen();
  if (wide) return <Navigate to={WIDE_REDIRECT} replace />;
  if (!isMaker(role)) {
    return (
      <MobileShell title="Lapor cepat" backTo="/insiden">
        <div className="lk-es" role="alert" style={{ padding: '48px 16px', textAlign: 'center' }}>
          <b>Anda tidak memiliki akses</b>
          <span className="p-cap">Lapor cepat hanya untuk pengguna yang boleh membuat laporan.</span>
        </div>
      </MobileShell>
    );
  }
  return (
    <>
      {children}
      {/* panel Demo (peran + toggle Lapor cepat), prototype saja */}
      <RoleSwitcher />
    </>
  );
}

/** `/insiden/lapor-cepat`: panduan bila belum dilihat akun ini, selain itu kamera. */
export function LcEntryRoute() {
  const account = useAccount();
  if (useDraftStore.getState().draft.origin !== 'lapor-cepat') startLaporCepat();
  return (
    <LcGuard>
      <Navigate to={guideSeen(account) ? LC.camera : LC.guide(1)} replace />
    </LcGuard>
  );
}
