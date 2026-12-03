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
<button type="button" className="it" aria-expanded={k.openStr} onClick={k.go}>
<span className="ic" aria-hidden="true">
<svg className="p-ic" viewBox="0 0 24 24" style={{ width: "18px", height: "18px" }}>
<path d={k.ic} />
</svg>
</span>
<div style={{ flex: "1", minWidth: "0" }}>
<b>{k.v}</b>
<span className="l">{k.l}</span>
<span className="p-cap">{k.s}</span>
</div>
<svg className="p-ic ch" viewBox="0 0 24 24" aria-hidden="true" style={{ width: "16px", height: "16px", transform: k.rot }}>
<path d="m6 9 6 6 6-6" />
</svg>
</button>
</Fragment>))}</div>{(v.prOpenAny) && (<>
<div className="db-prd" role="region" aria-label={v.prDHd}>
<div className="hd">
<b>{v.prDHd}</b>
<button type="button" className="x" onClick={v.prClose} aria-label="Tutup rincian">
<svg className="p-ic" viewBox="0 0 24 24" aria-hidden="true" style={{ width: "16px", height: "16px" }}>
<path d="M18 6 6 18M6 6l12 12" />
</svg>
</button>
</div>{(v.prHasHk) && (<>
<div className="chips">{(v.prHk ?? []).map((h: any, k31: number) => (<Fragment key={k31}>
<span className="chip">{h.n} <b>{h.v}</b>
</span>
</Fragment>))}</div>
</>)}{(v.prItems ?? []).map((r: any, k32: number) => (<Fragment key={k32}>
<a className="row" href={r.href} onClick={(e) => { e.preventDefault(); v.ui?.openPres?.(r.raw); }}>
<span className={`tg ${r.tc}`}>{r.jenis}</span>
<span className="tt">
<b>{r.t}</b>
<span>
<span className="db-id">{r.no}</span> · {r.d}</span>
</span>
<span className="st">{r.st}</span>
<svg className="p-ic" viewBox="0 0 24 24" aria-hidden="true" style={{ width: "16px", height: "16px", color: "var(--ink-muted)" }}>
<path d="m9 6 6 6-6 6" />
</svg>
</a>
</Fragment>))}{(v.prDEmpty) && (<>
<span className="p-cap" style={{ padding: "8px 0" }}>Belum ada upaya digagalkan atau pelaku tertangkap.</span>
</>)}<div className="ft">
<span className="p-cap">{v.prDFoot}</span>
<a className="lk-alink" href="/insiden" style={{ fontSize: "12px" }}>{v.prDMore}</a>
</div>
</div>
</>)}{(v.prHasRows) && (<>
<div className="db-prl">
<span className="p-cap" style={{ fontWeight: "600", color: "var(--ink)", marginBottom: "4px" }}>Upaya digagalkan per wilayah</span>{(v.prRows ?? []).map((r: any, k33: number) => (<Fragment key={k33}>
<button type="button" className="db-prr" onClick={r.go}>
<span className="nm">{r.n}</span>
<span className="bw">
<i style={{ width: r.w }} />
</span>
<span className="t">{r.t}</span>
</button>
</Fragment>))}{(v.prRowsEmpty) && (<>
<span className="p-cap">Belum ada upaya digagalkan atau pelaku tertangkap.</span>
</>)}</div>
</>)}</div>
</section></>
  );
}
