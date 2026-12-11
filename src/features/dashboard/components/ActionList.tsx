/* eslint-disable @typescript-eslint/no-explicit-any */
// S7 Perlu perhatian (INS-10 FR-ANI-30..32, 98; board Dashboard 9 Des). Ditulis tangan sejak P2 (10 Des).
// Satu baris per insiden: Krisis/Darurat aktif → lewat tenggat → tidak diperbarui → berulang tanpa pencegahan; maks. 5 per jenis
// lalu "dan {n} lainnya". Kartu menampilkan 5 baris, sisanya digulir di dalam kartu; angka di badge menghitung semua.
// Klik: baris insiden → Detail; "dan n lainnya" → Daftar insiden dengan filter yang sama; baris berulang → Upaya & mitigasi.
// 11 Des (FR-ANI-33, board Dashboard 11 Des): kepala kartu = segmen "Perlu perhatian · {n}" | "Membaik · {n}" (7 hari terakhir).
export function ActionList({ v }: { v: any }) {
  const rows: any[] = v.attn ?? [];
  const baik: any[] = v.baik ?? [];
  const tabB = !!v.tabBaik;
  const click = (a: any) => (e: React.MouseEvent) => {
    e.preventDefault();
    if (a.openRep) {
      a.openRep();
      document.getElementById('upaya')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      return;
    }
    if (a.more) {
      v.ui?.go?.(a.href);
      return;
    }
    if (a.info) v.ui?.openInc?.(a.info);
  };
  const clickBaik = (b: any) => (e: React.MouseEvent) => {
    e.preventDefault();
    if (b.info) v.ui?.openInc?.(b.info);
    else if (b.goArea) {
      b.goArea();
      document.querySelector('.db-mapc')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };
  return (
    <section className="p-card c5 db-attc" style={{ alignSelf: 'stretch' }} aria-label="Perlu perhatian">
      <div className="lk-card-head" style={{ marginBottom: 6 }}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 8, minWidth: 0 }}>
          <div className="db-vsw" role="radiogroup" aria-label="Perlu perhatian atau membaik">
            <button type="button" role="radio" aria-checked={!tabB} onClick={v.toAtt}>Perlu perhatian · {v.attnCount}</button>
            <button type="button" role="radio" aria-checked={tabB} onClick={v.toBaik}>Membaik · {v.baikCount ?? baik.length}</button>
          </div>
          <span className="p-cap">{v.attCap ?? 'Krisis/Darurat aktif, lewat tenggat, tidak diperbarui, berulang tanpa pencegahan'}</span>
        </div>
      </div>
      {tabB ? (
        baik.length === 0 ? (
          <p className="p-cap" style={{ margin: '8px 0 0' }}>{v.baikEmpty ?? 'Belum ada yang membaik dalam 7 hari terakhir.'}</p>
        ) : (
          <div className="db-ins db-attl" tabIndex={0} aria-label="Daftar membaik 7 hari terakhir">
            {baik.map((b, i) => (
              <a key={i} className="row" href={b.href} onClick={clickBaik(b)}>
                <span className="ic" aria-hidden="true" style={{ background: 'var(--status-success-bg)', color: 'var(--status-success-ink)' }}>
                  <svg className="p-ic" viewBox="0 0 24 24" style={{ width: 16, height: 16, strokeWidth: 2.4 }}><path d="M20 6 9 17l-5-5" /></svg>
                </span>
                <span className="tx"><b>{b.t}</b><span>{b.d}</span></span>
                <svg className="p-ic ch" viewBox="0 0 24 24" aria-hidden="true" style={{ width: 16, height: 16 }}><path d="m9 6 6 6-6 6" /></svg>
              </a>
            ))}
          </div>
        )
      ) : rows.length === 0 ? (
        <p className="p-cap" style={{ margin: '8px 0 0' }}>{v.attnEmpty ?? 'Tidak ada insiden yang perlu perhatian.'}</p>
      ) : (
        <div className="db-ins db-attl" tabIndex={0} aria-label="Daftar perlu perhatian">
          {rows.map((a, i) => (
            <a key={i} className="row" href={a.href} onClick={click(a)} data-jenis={a.jenis}>
              <span className={`ic ${a.k}`} aria-hidden="true">
                <svg className="p-ic" viewBox="0 0 24 24" style={{ width: 15, height: 15 }}><path d={a.ic} /></svg>
              </span>
              <span className="tx"><b>{a.t}</b><span>{a.d}</span></span>
              <svg className="p-ic ch" viewBox="0 0 24 24" aria-hidden="true" style={{ width: 16, height: 16 }}><path d="m9 6 6 6-6 6" /></svg>
            </a>
          ))}
        </div>
      )}
    </section>
  );
}
