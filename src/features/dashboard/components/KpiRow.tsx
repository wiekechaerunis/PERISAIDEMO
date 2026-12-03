// DIHASILKAN oleh scripts/dc-to-tsx.mjs dari design/*.dc.html. Jangan diedit tangan; ubah skrip atau sumbernya.
/* eslint-disable */
import { Fragment } from 'react';
import { routeHref } from '@/dc/route';
import { downloadExcel } from '@/dc/download';
import { AnimNum } from '../anim';

// S5
export function KpiRow({ v }: { v: any }) {
  void routeHref; void downloadExcel; void Fragment; void AnimNum;
  return (
    <><section className="p-card c12 db-k5" style={{ order: "-2" }} aria-label="Ringkasan angka">{(v.kpi5 ?? []).map((k: any, k5: number) => (<Fragment key={k5}>
<div className="it">
<span className="l">{k.l}</span>
<span className="v">
<b>
<AnimNum text={k.v} />
</b>
<span className={`tr ${k.tc}`}>{k.tr}</span>
</span>
<span className={`s ${k.sc}`}>{k.s}</span>
</div>
</Fragment>))}</section></>
  );
}
