/* eslint-disable @typescript-eslint/no-explicit-any */
import { useState } from 'react';
import { MapStage } from './MapStage';
import type { Hl } from './MapPanel';

// S8 kerangka kartu peta: judul, jejak tingkat (crumb), keterangan + segmen Peta | Grafik (board 3 Des), lalu peta + panel
// (S9-S11) atau Grafik "Insiden terbanyak". Peta tetap terpasang saat Grafik dibuka (hanya disembunyikan) supaya zoom tidak hilang.
export function IncidentMap({ v }: { v: any }) {
  const [hl, setHl] = useState<Hl>(null);
  return (
    <section className="p-card c12 db-mapc" style={{ order: -1 }}>
      <div className="db-maphd">
        <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
          <h2 className="p-h2">Peta insiden</h2>
          <nav className="db-crumb" aria-label="Tingkat peta">
            {(v.crumb ?? []).map((b: any, i: number) =>
              b.link ? (
                <span key={i} style={{ display: 'contents' }}>
                  <button type="button" onClick={b.go}>{b.t}</button>
                  <span className="sep" aria-hidden="true">›</span>
                </span>
              ) : b.cur ? (
                <span key={i} className="cur" aria-current="location">{b.t}</span>
              ) : null,
            )}
          </nav>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          {/* INS-10 FR-ANI-25: jumlah WK per status untuk cakupan yang dilihat (informasi saja; memfilter lewat filter Status WK) */}
          <div className="db-sthd" aria-label={v.stCntT ?? 'Jumlah WK per status'} data-testid="status-wk">
            <span className="hd">Status WK</span>
            {(v.stSum ?? []).map((g: any) => (
              <span key={g.k} className="it" data-k={g.k}><i style={{ background: g.c }} /><b>{g.v}</b> {g.n}</span>
            ))}
          </div>
          <div className="db-vsw" role="radiogroup" aria-label="Tampilan">
            <button type="button" role="radio" aria-checked={v.isPetaStr} onClick={v.toPeta}>Peta</button>
            <button type="button" role="radio" aria-checked={v.isGrafikStr} onClick={v.toGrafik}>Grafik</button>
          </div>
        </div>
      </div>
      {v.isGrafik && (
        <div className="db-gr">
          <div className="hd">
            <span className="p-cap" style={{ fontWeight: 600, color: 'var(--ink)' }}>{v.grHd}</span>
            <span className="lg">
              {(v.grLeg ?? []).map((g: any, i: number) => (
                <span key={i}><i style={{ background: g.c }} />{g.n}</span>
              ))}
            </span>
          </div>
          {(v.grRows ?? []).length === 0 && <p className="p-cap" style={{ margin: '12px 0' }}>Belum ada insiden terverifikasi di periode ini.</p>}
          {(v.grRows ?? []).map((r: any) => (
            <button key={r.n} type="button" className="db-grr" onClick={r.go}>
              <span className="i">{r.i}</span>
              <span className="nm"><b>{r.n}</b><span>{r.sub}</span></span>
              <span style={{ display: 'block' }}>
                <span className="bars" style={{ width: r.w }}>
                  {(r.stk ?? []).map((s: any, j: number) => <i key={j} style={{ width: s.w, background: s.c }} />)}
                </span>
              </span>
              <span className="v">{r.c}<span>{r.rp}</span></span>
              <svg className="p-ic" viewBox="0 0 24 24" aria-hidden="true" style={{ width: 16, height: 16, color: 'var(--ink-muted)' }}><path d="m9 6 6 6-6 6" /></svg>
            </button>
          ))}
          <span className="p-cap">Diurutkan dari yang terbanyak. Klik baris untuk membukanya di peta.</span>
        </div>
      )}
      <div style={{ display: v.isGrafik ? 'none' : undefined }}>
        <MapStage v={v} hl={hl} setHl={setHl} />
      </div>
    </section>
  );
}
