/* eslint-disable @typescript-eslint/no-explicit-any */
import { useEffect, useRef } from 'react';

// S3 bar filter 3 kontrol (INS-10 FR-ANI-12, paritas board Dashboard 10 Des, A-1): segmen Jenis laporan, tombol Lokasi
// (SKK "Lokasi", KKKS "Wilayah kerja"), lalu tombol Filter dengan popover Status WK · Kategori · Level + jumlah filter.
// Ditulis tangan sejak paritas 10 Des (dropdown Wilayah, KKKS, Kategori, Status WK, Level yang terpisah dihapus).
const Chev = () => (
  <svg className="p-ic" viewBox="0 0 24 24" aria-hidden="true" style={{ width: 16, height: 16, color: 'var(--ink-muted)' }}><path d="m6 9 6 6 6-6" /></svg>
);

export function FilterBar({ v }: { v: any }) {
  const lokRef = useRef<HTMLDivElement>(null);
  const fRef = useRef<HTMLDivElement>(null);
  const vRef = useRef(v);
  useEffect(() => { vRef.current = v; });

  // popover ditutup dengan klik di luar atau Esc
  useEffect(() => {
    if (!v.lokOpen && !v.lvOpen) return;
    const close = (e: Event) => {
      if (e.type === 'keydown' && (e as KeyboardEvent).key !== 'Escape') return;
      const t = e.target as Node | null;
      const cv = vRef.current;
      if (cv.lokOpen && !(e.type === 'mousedown' && lokRef.current?.contains(t))) cv.toggleLok();
      if (cv.lvOpen && !(e.type === 'mousedown' && fRef.current?.contains(t))) cv.toggleLv();
    };
    document.addEventListener('mousedown', close);
    document.addEventListener('keydown', close);
    return () => {
      document.removeEventListener('mousedown', close);
      document.removeEventListener('keydown', close);
    };
  }, [v.lokOpen, v.lvOpen]);

  return (
    <section className="p-card db-filters" aria-label="Filter">
      <div className="db-vsw" role="radiogroup" aria-label="Jenis laporan">
        {(v.jenisOpts ?? []).map((o: any, i: number) => (
          <button key={i} type="button" role="radio" aria-checked={o.on} onClick={o.pick}>{o.t}</button>
        ))}
      </div>
      <span className="db-fvs" aria-hidden="true" />
      <div style={{ position: 'relative' }} ref={lokRef}>
        <button type="button" className="db-sel" title={v.lokTip} aria-haspopup="true" aria-expanded={!!v.lokOpen} onClick={v.toggleLok}>
          <span className="k">{v.lokK}</span>
          <span className="v">{v.lokV}</span>
          <Chev />
        </button>
        {v.lokOpen && (
          <div className="p-pop db-lvpop db-fpop" role="group" aria-label={v.lokK}>
            {(v.lokRows ?? []).map((r: any, i: number) => (
              <button key={i} type="button" role="radio" aria-checked={r.on} className="row" onClick={r.pick} style={{ paddingLeft: r.lvl ? 24 : 8, height: r.sub ? 44 : 36 }}>
                <span style={{ flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column' }}>
                  <span style={{ fontWeight: r.on ? 700 : r.lvl ? 500 : 600 }}>{r.t}</span>
                  {r.sub && <span className="p-cap" style={{ whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{r.sub}</span>}
                </span>
                {r.on && <svg className="p-ic" viewBox="0 0 24 24" aria-hidden="true" style={{ width: 14, height: 14 }}><path d="M5 12l4 4 10-10" /></svg>}
              </button>
            ))}
          </div>
        )}
      </div>
      <div style={{ position: 'relative' }} ref={fRef}>
        <button type="button" className="db-sel" aria-haspopup="true" aria-expanded={v.lvOpenStr} onClick={() => { if (v.lokOpen) v.toggleLok(); v.toggleLv(); }}>
          <svg className="p-ic" viewBox="0 0 24 24" aria-hidden="true" style={{ width: 16, height: 16, color: 'var(--ink-muted)' }}><path d="M4 6h16M7 12h10M10 18h4" /></svg>
          <span className="v">Filter</span>
          {v.fCnt && <span className="db-fcnt" aria-label={`${v.fCntT} filter aktif`}>{v.fCntT}</span>}
          <Chev />
        </button>
        {v.lvOpen && (
          <div className="p-pop db-lvpop db-fpop" role="group" aria-label="Filter">
            <span className="fh">Status WK</span>
            <div className="chs">
              {(v.stChips ?? []).map((o: any, i: number) => (
                <button key={i} type="button" className="p-chip" aria-pressed={o.on} title={o.tip} onClick={o.pick}>
                  {o.dot && <span className="dot" style={{ background: o.dot }} />}
                  {o.t}
                </button>
              ))}
            </div>
            <span className="fh">Kategori</span>
            <div className="chs">
              {(v.katChips ?? []).map((o: any, i: number) => (
                <button key={i} type="button" className="p-chip" aria-pressed={o.on} onClick={o.pick}>{o.t}</button>
              ))}
            </div>
            <span className="fh">Level</span>
            {(v.lvChips ?? []).map((c: any, i: number) => (
              <button key={i} type="button" role="checkbox" aria-checked={c.on} className="row" onClick={c.pick}>
                <span className={`p-check ${c.on === 'true' || c.on === true ? 'on' : ''}`} aria-hidden="true">
                  <svg className="p-ic" viewBox="0 0 24 24"><path d="M5 12l4 4 10-10" /></svg>
                </span>
                <i style={{ background: c.c }} />
                <span style={{ flex: 1 }}>{c.n}</span>
                <span className="p-cap">{c.cnt}</span>
              </button>
            ))}
            <div className="ft">
              <button type="button" className="p-btn p-btn-secondary p-btn-sm" onClick={v.fReset}>Atur ulang</button>
              <button type="button" className="p-btn p-btn-primary p-btn-sm" onClick={v.toggleLv}>Selesai</button>
            </div>
          </div>
        )}
      </div>
      <span style={{ flex: 1 }} />
    </section>
  );
}
