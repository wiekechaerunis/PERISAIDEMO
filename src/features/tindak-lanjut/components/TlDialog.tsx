// Dialog modul Tindak lanjut: markup sama dengan Modal insiden (rv-modal/in-dlg/p-dialog), plus `full` = layar penuh di < 768 px
// (FR-TL-05, NFR-TL-07, D-11). Di desktop tampil seperti dialog biasa.
import { useEffect, useId, type ReactNode } from 'react';

interface Props {
  title: string;
  width?: number;
  full?: boolean;
  onClose: () => void;
  children: ReactNode;
  footer: ReactNode;
}

export function TlDialog({ title, width = 480, full, onClose, children, footer }: Props) {
  const id = useId();
  useEffect(() => {
    const key = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    document.addEventListener('keydown', key);
    return () => document.removeEventListener('keydown', key);
  }, [onClose]);
  return (
    <div className="rv-modal">
      <div className="in-scrim" onClick={onClose}></div>
      <div className={'in-dlg' + (full ? ' tl-full' : '')} style={{ width }} role="dialog" aria-modal="true" aria-labelledby={id}>
        <div className="p-dialog">
          <div className="dh">
            <h3 id={id}>{title}</h3>
            <button type="button" className="p-ibtn ghost" style={{ width: 28, height: 28 }} aria-label="Tutup dialog" onClick={onClose}>
              <svg className="p-ic" viewBox="0 0 24 24" aria-hidden="true" style={{ width: 16, height: 16 }}><path d="M18 6 6 18M6 6l12 12" /></svg>
            </button>
          </div>
          <div className="db">{children}</div>
          <div className="df">{footer}</div>
        </div>
      </div>
    </div>
  );
}

/** Bottom sheet mobile untuk aksi jarang (menu ⋯, D-11): memakai dialog yang sama (di < 768 px tampil dari bawah). */
export function TlSheet({ title, onClose, children }: { title: string; onClose: () => void; children: ReactNode }) {
  return (
    <TlDialog title={title} onClose={onClose} footer={<button type="button" className="p-btn p-btn-secondary" onClick={onClose}>Tutup</button>}>
      {children}
    </TlDialog>
  );
}
