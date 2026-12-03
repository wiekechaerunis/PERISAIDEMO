// DIHASILKAN oleh scripts/dc-to-tsx.mjs dari design/*.dc.html. Jangan diedit tangan; ubah skrip atau sumbernya.
/* eslint-disable */
import { Fragment } from 'react';
import { routeHref } from '@/dc/route';
import { downloadExcel } from '@/dc/download';
import { AnimNum } from '../anim';

// S19 (Prestasi pengamanan, usulan 3 Des)
export function Prestasi({ v }: { v: any }) {
  void routeHref; void downloadExcel; void Fragment; void AnimNum;
  return (
    <><section className="p-card c7" aria-label="Prestasi pengamanan" style={{ alignSelf: "stretch" }}>
<div className="lk-card-head" style={{ marginBottom: "12px" }}>
<div style={{ display: "flex", flexDirection: "column", gap: "2px" }}>
<h2 className="p-h2">Prestasi pengamanan</h2>
<span className="p-cap">{v.prCap}</span>
</div>
<span className="db-prus">Usulan 3 Des</span>
</div>
<div className="db-pr">
<div className="db-prk">{(v.prK ?? []).map((k: any, k30: number) => (<Fragment key={k30}>
<div className="it">
<span className="ic" aria-hidden="true">
<svg className="p-ic" viewBox="0 0 24 24" style={{ width: "18px", height: "18px" }}>
<path d={k.ic} />
</svg>
</span>
<div>
<b>{k.v}</b>
<span className="l">{k.l}</span>
<span className="p-cap">{k.s}</span>
</div>
</div>
</Fragment>))}</div>{(v.prHasRows) && (<>
<div className="db-prl">
<span className="p-cap" style={{ fontWeight: "600", color: "var(--ink)", marginBottom: "4px" }}>Upaya digagalkan per wilayah</span>{(v.prRows ?? []).map((r: any, k31: number) => (<Fragment key={k31}>
<button type="button" className="db-prr" onClick={r.go}>
<span className="nm">{r.n}</span>
<span className="bw">
<i style={{ width: r.w }} />
</span>
<span className="t">{r.t}</span>
</button>
</Fragment>))}</div>
</>)}</div>
</section></>
  );
}
