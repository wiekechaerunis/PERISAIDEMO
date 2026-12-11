/* eslint-disable @typescript-eslint/no-explicit-any */
import { AnimNum } from '../anim';

// S9-S11 sebagai panel ringkasan melayang di kanan peta (Iterasi 2 C2, disetujui PM 25 Nov).
// Isi sama dengan strip lama di bawah peta, disusun ringkas: nasional = per wilayah, wilayah = ringkasan + area, titik = ringkasan + insiden.

export type Hl = { id: string; from: 'map' | 'panel' } | null;

// Paritas board 10 Des (A-7): ▲▼ 30 hari di kiri label status, seperti pn-st board
const St = ({ r }: { r: any }) => (
  <span className="pn-st">
    {r.stTr && <span className="pn-tr">{r.stTr}</span>}
    <Sev r={r} />
  </span>
);

const Sev = ({ r }: { r: any }) => (
  <span className="db-sev" style={{ background: r.sbg, color: r.sink }}>
    <i style={{ background: r.sc }} />
    {r.sn}
  </span>
);

/** 11 Des (KD-ANI-06): tag Keadaan aktif, outline warna status WK; penentu warna WK di peta. */
export const KdTag = ({ r }: { r: any }) =>
  r.kdOn ? (
    <span
      className={'db-sev db-kd' + (r.kdNone ? ' none' : r.kdPast ? ' past' : '')}
      style={{ background: 'var(--surface)', boxShadow: `inset 0 0 0 1.5px ${r.kdot}`, color: r.kink }}
      title={r.kdNone ? 'Tidak pernah dalam keadaan Mendesak, Darurat, atau Krisis' : r.kdPast ? 'Keadaan sudah berakhir; tidak memengaruhi warna WK' : 'Keadaan aktif, penentu warna WK di peta'}
    >
      {!r.kdNone && !r.kdPast && <svg className="p-ic" viewBox="0 0 24 24" aria-hidden="true" style={{ width: 12, height: 12, strokeWidth: 2.4 }}><path d="M10.3 3.9 1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0zM12 9v4M12 17h.01" /></svg>}
      {r.kd}
    </span>
  ) : null;

const Bar = ({ w, c = 'var(--chart-series-1)' }: { w: string; c?: string }) => (
  <span className="t">
    <i style={{ width: w, background: c }} />
  </span>
);

export function MapPanel({ v, hl, setHl, onHide }: { v: any; hl: Hl; setHl: (h: Hl) => void; onHide: () => void }) {
  const rowProps = (r: any) => ({
    className: `pn-row ${r.cls ?? ''}${hl?.id === r.hid ? ' hl' : ''}`,
    onMouseEnter: () => setHl({ id: r.hid, from: 'panel' }),
    onMouseLeave: () => setHl(null),
  });
  const title = v.zNat ? 'Per wilayah SKK' : v.aTitle;

  const summary = (
    <div className="pn-sum">
      <div>
        <span className="p-cap">Insiden</span>
        <b><AnimNum text={v.aN} /></b>
        <span className="p-cap">{v.aNs}</span>
      </div>
      <div>
        <span className="p-cap">Kerugian</span>
        <b><AnimNum text={v.aR} /></b>
        <span className="p-cap">{v.aRs}</span>
      </div>
      <div className="wide">
        <span className="p-cap">Sebaran level</span>
        <span className="db-stack" role="img" aria-label={v.aLvAria}>
          {(v.aLv ?? []).map((s: any, i: number) => <i key={i} style={{ width: s.w, background: s.c }} />)}
        </span>
      </div>
      {v.zArea && (
        <div className="wide">
          <span className="p-cap">Kategori terbanyak</span>
          <b className="sm">{v.aCat}</b>
          <span className="p-cap">{v.aCatS}</span>
        </div>
      )}
      {v.zLoc && v.locSt && (
        <div className="wide">
          <span className="p-cap">Status WK</span>
          <span className="pn-stx"><Sev r={v.locSt} />{[v.locSt.stTr].filter(Boolean).join(' · ')}</span>
        </div>
      )}
      {v.zLoc && (
        <div className="wide">
          <span className="p-cap">KKKS · wilayah kerja</span>
          <b className="sm">{v.aKkks}</b>
          <span className="p-cap">{v.aWk}</span>
        </div>
      )}
    </div>
  );

  return (
    <aside className="db-panel" aria-label="Ringkasan peta">
      <div className="pn-hd">
        <div className="pn-tt">
          <h3 className="p-h3">{title}</h3>
          {v.zNat && <span className="p-cap">Klik nama wilayah untuk zoom ke peta.</span>}
        </div>
        <button type="button" className="pn-x" aria-label="Sembunyikan panel" onClick={onHide}>
          <svg className="p-ic" viewBox="0 0 24 24" aria-hidden="true" style={{ width: 18, height: 18 }}><path d="M9 6l6 6-6 6" /></svg>
        </button>
      </div>
      <div className="pn-body db-fade" key={v.zKey}>
        {v.zNat &&
          (v.wRows ?? []).map((r: any) => (
            <div key={r.hid} {...rowProps(r)}>
              <div className="pn-top">
                <button type="button" className="nm" onClick={r.go}>{r.n}</button>
                <St r={r} />
              </div>
              {r.note && <span className="p-cap">{r.note}</span>}
              <div className="pn-m">
                <div>
                  <span className="p-cap">Insiden</span>
                  <span className="v"><b><AnimNum text={r.nL} /></b> {r.nP}</span>
                  <Bar w={r.nw} />
                </div>
                <div>
                  <span className="p-cap">Kerugian</span>
                  <span className="v"><b><AnimNum text={r.rL} /></b> {r.rP}</span>
                  <Bar w={r.rw} />
                </div>
                <div>
                  <span className="p-cap">Melapor</span>
                  <span className="v"><b>{r.rep}</b> {r.repP}</span>
                  <Bar w={r.repW} c="var(--ink-subtle)" />
                </div>
              </div>
            </div>
          ))}

        {v.zArea && (
          <>
            {summary}
            <span className="pn-sub">{v.subHead}</span>
            {(v.subRows ?? []).map((r: any) => (
              <div key={r.hid} {...rowProps(r)}>
                <div className="pn-top">
                  <button type="button" className="nm" onClick={r.go}>{r.n}</button>
                  <St r={r} />
                </div>
                <span className="p-cap">{r.sub}</span>
                <div className="pn-m two">
                  <div>
                    <span className="p-cap">Insiden</span>
                    <span className="v"><b><AnimNum text={r.nL} /></b></span>
                    <Bar w={r.nw} />
                  </div>
                  <div>
                    <span className="p-cap">Kerugian</span>
                    <span className="v"><b><AnimNum text={r.rL} /></b></span>
                    <Bar w={r.rw} />
                  </div>
                </div>
              </div>
            ))}
          </>
        )}

        {v.zLoc && (
          <>
            {summary}
            <span className="pn-sub">Insiden di lokasi ini</span>
            {(v.incs ?? []).map((i: any) => (
              <button
                key={i.id}
                type="button"
                className={i.hl ? 'pn-inc db-hl' : 'pn-inc'}
                onClick={() => v.ui.openInc({ id: i.id, t: i.t, lv: i.sn, st: i.st, area: v.aTitle.split(' · ')[1], wk: v.aWk, kk: v.aKkks })}
              >
                <span className="db-id">{i.id}{i.baru && <span className="db-baru">Baru</span>}</span>
                <b>{i.t}</b>
                <span className="p-cap">{i.d}</span>
                <span className="pn-top">
                  <span style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}><Sev r={i} /><KdTag r={i} /></span>
                  <span className="p-cap" style={{ fontWeight: 600 }}>{i.st}</span>
                </span>
              </button>
            ))}
            <span className="p-cap">{v.incFoot}</span>
          </>
        )}
      </div>
    </aside>
  );
}
