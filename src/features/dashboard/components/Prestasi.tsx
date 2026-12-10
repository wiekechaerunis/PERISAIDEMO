/* eslint-disable @typescript-eslint/no-explicit-any */
// S19 Upaya & mitigasi (INS-10 FR-ANI-40..44, 95, 96; board Dashboard 9 Des). Ditulis tangan sejak P2 (10 Des), menggantikan
// "Prestasi pengamanan". Tiga kartu yang bisa dibuka (Tindak lanjut pencegahan, Personel TNI/Polri, Upaya digagalkan), rincian
// maks. 5 baris, per wilayah (SKK nasional), dan banner insiden berulang tanpa pencegahan.
const Chev = ({ d, style }: { d: string; style?: React.CSSProperties }) => (
  <svg className="p-ic" viewBox="0 0 24 24" aria-hidden="true" style={{ width: 16, height: 16, ...style }}><path d={d} /></svg>
);

export function Prestasi({ v }: { v: any }) {
  const openRow = (r: any) => (e: React.MouseEvent) => {
    e.preventDefault();
    if (r.raw) v.ui?.openPres?.(r.raw);
    else if (r.info) v.ui?.openInc?.(r.info);
    else v.ui?.go?.(r.href);
  };
  const more = (e: React.MouseEvent) => {
    e.preventDefault();
    if (v.prMoreGo) v.prMoreGo();
    else v.ui?.go?.(v.prMoreHref ?? '/insiden');
  };
  return (
    <section id="upaya" className="p-card c7" aria-label="Upaya dan mitigasi" style={{ alignSelf: 'stretch' }}>
      <div className="lk-card-head" style={{ marginBottom: 12 }}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
          <h2 className="p-h2">Upaya &amp; mitigasi</h2>
          <span className="p-cap">{v.prCap}</span>
        </div>
      </div>
      <div className="db-pr">
        <div className="db-prk">
          {(v.prK ?? []).map((k: any, i: number) => (
            <button key={i} type="button" className="it" aria-expanded={k.openStr} onClick={k.go}>
              <span className="ic" aria-hidden="true">
                <svg className="p-ic" viewBox="0 0 24 24" style={{ width: 18, height: 18 }}><path d={k.ic} /></svg>
              </span>
              <div style={{ flex: 1, minWidth: 0 }}>
                <b>{k.v}</b>
                <span className="l">{k.l}</span>
                <span className="p-cap">{k.s}</span>
              </div>
              <Chev d="m6 9 6 6 6-6" style={{ transform: k.rot, color: 'var(--ink-muted)', flex: 'none' }} />
            </button>
          ))}
        </div>
        {v.prOpenAny && (
          <div className="db-prd" role="region" aria-label={v.prDHd}>
            <div className="hd">
              <b>{v.prDHd}</b>
              <button type="button" className="x" onClick={v.prClose} aria-label="Tutup rincian">
                <Chev d="M18 6 6 18M6 6l12 12" />
              </button>
            </div>
            {v.prHasHk && (
              <div className="chips">
                {(v.prHk ?? []).map((h: any, i: number) => (
                  <span key={i} className="chip">{h.n} <b>{h.v}</b></span>
                ))}
              </div>
            )}
            {(v.prItems ?? []).map((r: any, i: number) => (
              <a key={i} className="row" href={r.href} onClick={openRow(r)}>
                <span className={`tg ${r.tc}`}>{r.jenis}</span>
                <span className="tt">
                  <b>{r.t}</b>
                  <span><span className="db-id">{r.no}</span> · {r.d}</span>
                </span>
                <span className="st">{r.st}</span>
                <Chev d="m9 6 6 6-6 6" style={{ color: 'var(--ink-muted)' }} />
              </a>
            ))}
            {v.prDEmpty && <span className="p-cap" style={{ padding: '8px 0' }}>Tidak ada data untuk filter ini.</span>}
            <div className="ft">
              <span className="p-cap">{v.prDFoot}</span>
              {v.prMoreGo ? (
                <button type="button" className="p-btn p-btn-secondary p-btn-sm" onClick={more}>{v.prDMore}</button>
              ) : (
                <a className="lk-alink" href={v.prMoreHref ?? '/insiden'} onClick={more} style={{ fontSize: 12 }}>{v.prDMore}</a>
              )}
            </div>
          </div>
        )}
        {v.prHasRows && (
          <div className="db-prl">
            <div className="db-prr hd" aria-hidden="true">
              <span className="nm">Per wilayah</span><span /><span className="t">Pencegahan</span><span className="t">Personel</span><span className="t">Digagalkan</span>
            </div>
            {(v.prRows ?? []).map((r: any, i: number) => (
              <button key={i} type="button" className="db-prr" onClick={r.go} aria-label={r.aria}>
                <span className="nm">{r.n}</span>
                <span className="bw"><i style={{ width: r.w }} /></span>
                <span className="t">{r.tl}</span>
                <span className="t">{r.ps}</span>
                <span className="t">{r.dg}</span>
              </button>
            ))}
            {v.prRowsEmpty && <span className="p-cap">Belum ada upaya dan mitigasi pada filter ini.</span>}
          </div>
        )}
        {v.flagOn && (
          <div className="db-flag" role="status">
            <Chev d="M10.3 3.9 1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0zM12 9v4M12 17h.01" style={{ flex: 'none' }} />
            <span style={{ flex: 1 }}><b>{v.flagT}</b> {v.flagD}</span>
            <span style={{ display: 'flex', gap: 10, alignItems: 'center', flexWrap: 'wrap', justifyContent: 'flex-end' }}>
              <button type="button" className="db-flag-lk" onClick={v.flagGo}>{v.flagCta}</button>
              {v.flagAct && <button type="button" className="p-btn p-btn-secondary p-btn-sm" onClick={v.flagActGo}>{v.flagAct}</button>}
            </span>
          </div>
        )}
      </div>
    </section>
  );
}
