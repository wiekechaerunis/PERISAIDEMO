import { useState } from 'react';
import { Ic } from './Ic';

/** Ikon info + tooltip (anatomi `in-tw`/`in-tip` board). `open` awal = tooltip terbuka seperti di board; klik ikon untuk membuka/menutup. */
export function InfoTip({ label, text, right, defaultOpen = false }: { label: string; text: string; right?: boolean; defaultOpen?: boolean }) {
  // 3 Des: tooltip terbuka karena hover, klik, atau fokus keyboard (:focus-visible, lihat ins.css). Tertutup saat mouse keluar dan Escape.
  const [open, setOpen] = useState(defaultOpen);
  const [hush, setHush] = useState(false);
  return (
    <span
      className={'in-tw' + (open ? ' open' : '') + (hush ? ' hush' : '')}
      onMouseEnter={() => setHush(false)}
      onMouseLeave={() => setOpen(false)}
      onKeyDown={(e) => { if (e.key === 'Escape') { setOpen(false); setHush(true); } }}
      onBlur={() => { setOpen(false); setHush(false); }}
    >
      <button type="button" className="ib" aria-label={`Penjelasan ${label}`} onClick={() => { setHush(false); setOpen((v) => !v); }}>
        <Ic d="info" size={14} />
      </button>
      <span className={right ? 'in-tip r' : 'in-tip'} role="tooltip">{text}</span>
    </span>
  );
}
