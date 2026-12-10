/* eslint-disable @typescript-eslint/no-explicit-any */
import { routeHref } from '@/dc/route';
import { AnimNum } from '../anim';

// S15 Status penanganan. Ditulis tangan sejak P2 (10 Des): K7 "Darurat & Krisis" (keadaan aktif) di samping Lewat tenggat;
// "Buka di Daftar insiden" per status dan angka Darurat & Krisis membuka Daftar dengan filter dashboard (FR-ANI-99).
export function HandlingStatus({ v }: { v: any }) {
  const go = (to: string) => (e: React.MouseEvent) => {
    e.preventDefault();
    v.ui?.go?.(to);
  };
  return (
    <section data-flash="" className="p-card c5">
      <div className="lk-card-head">
        <div style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
          <h2 className="p-h2">Status penanganan</h2>
          <span className="p-cap">{v.stCap}</span>
        </div>
      </div>
      <div className="db-stack" style={{ height: 14 }} role="img" aria-label={v.stAria}>
        {(v.stBar ?? []).map((b: any, i: number) => <i key={i} style={{ width: b.w, background: b.c }} />)}
      </div>
      <div className="db-fade" key={v.fk} style={{ display: 'flex', flexDirection: 'column', marginTop: 10 }}>
        {(v.st ?? []).map((x: any, i: number) => (
          <div key={i} className="db-stw">
            <button type="button" className="db-str" aria-expanded={x.openStr} onClick={x.go}>
              <i style={{ background: x.c }} />
              <span style={{ flex: 1, textAlign: 'left' }}>{x.n}</span>
              <b><AnimNum text={x.v} /></b>
              <span className="p-cap" style={{ width: 40, textAlign: 'right' }}>{x.p}</span>
              <svg className="p-ic ch" viewBox="0 0 24 24" aria-hidden="true" style={{ width: 16, height: 16, transform: x.rot }}><path d="m9 6 6 6-6 6" /></svg>
            </button>
            {x.open && (
              <div className="db-stl">
                {(x.items ?? []).map((it: any, j: number) => (
                  <a key={j} className={it.hl ? 'db-sti db-hl' : 'db-sti'} href={routeHref(it.href, it.id)}>
                    <span className="db-id">{it.id}{it.baru && <span className="db-baru">Baru</span>}</span>
                    <span className="tt"><b>{it.t}</b><span>{it.d}</span></span>
                    <span className="db-sev" style={{ background: it.sbg, color: it.sink }}><i style={{ background: it.sc }} />{it.sn}</span>
                    <span className={`x ${it.xc}`}>{it.x}</span>
                  </a>
                ))}
                <a className="lk-alink" href={x.listHref ?? '/insiden'} onClick={go(x.listHref ?? '/insiden')} style={{ fontSize: 12, padding: '8px 0 2px 0' }}>{x.more}</a>
              </div>
            )}
          </div>
        ))}
      </div>
      <div className="db-ik db-push" style={{ marginTop: 12, paddingTop: 14, borderTop: '1px dashed var(--border-control)', gridTemplateColumns: '1fr 1fr 1fr', marginBottom: 0 }}>
        {v.dk && (
          <a className="db-kv" href={v.dk.to} onClick={go(v.dk.to)} aria-label={`Darurat & Krisis: ${v.dk.v} insiden. Buka di Daftar`}>
            <span className="p-cap">Darurat &amp; Krisis</span>
            <b style={{ color: 'var(--sev-critical-ink)' }}>{v.dk.v}</b>
            <span className="p-cap" style={{ textDecoration: 'underline', textUnderlineOffset: 3 }}>Buka di Daftar</span>
          </a>
        )}
        <button type="button" className="db-kv" onClick={v.lateGo} aria-expanded={v.lateOpenStr}>
          <span className="p-cap">Lewat tenggat</span>
          <b style={{ color: 'var(--sev-critical-ink)' }}>{v.stLate}</b>
          <span className="p-cap" style={{ textDecoration: 'underline', textUnderlineOffset: 3 }}>Lihat insidennya</span>
        </button>
        <div>
          <span className="p-cap">Median lama penanganan</span>
          <b>{v.stMed}</b>
          <span className="p-cap">dari {v.stClosed} insiden yang ditutup</span>
        </div>
      </div>
    </section>
  );
}
