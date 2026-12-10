/* eslint-disable @typescript-eslint/no-explicit-any */
import { AnimNum } from '../anim';

// S5 KPI ringkas (INS-10 FR-ANI-50): SKK 5 angka (Insiden, Kerawanan, Kerugian USD, Upaya digagalkan, KKKS mengirim laporan),
// KKKS 4 angka. Ditulis tangan sejak P2: angka yang punya tujuan membuka Daftar dengan filter dashboard (FR-ANI-99).
export function KpiRow({ v }: { v: any }) {
  const ks: any[] = v.kpi5 ?? [];
  return (
    <section className="p-card c12 db-k5" style={{ order: -2, gridTemplateColumns: `repeat(${ks.length || 4}, minmax(0, 1fr))` }} aria-label="Ringkasan angka">
      {ks.map((k, i) => {
        const body = (
          <>
            <span className="l">{k.l}</span>
            <span className="v">
              <b><AnimNum text={k.v} /></b>
              <span className={`tr ${k.tc}`}>{k.tr}</span>
            </span>
            <span className={`s ${k.sc}`}>{k.s}</span>
          </>
        );
        return k.to ? (
          <a key={i} className="it db-k5a" href={k.to} onClick={(e) => { e.preventDefault(); v.ui?.go?.(k.to); }} aria-label={`${k.l}: ${k.v}. Buka di Daftar`}>
            {body}
          </a>
        ) : (
          <div key={i} className="it">{body}</div>
        );
      })}
    </section>
  );
}
