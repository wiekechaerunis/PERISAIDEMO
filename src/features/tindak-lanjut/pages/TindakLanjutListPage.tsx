// Daftar Tindak lanjut (TLJ-01 v1.5 §4.3; board TLD1 Ditugaskan ke saya, TLD2 Saya tugaskan, TLD3 Semua + filter, TLD4 SKK). Rute
// /tindak-lanjut. Hanya tabel (A-1, tanpa Papan). Bar atas tanpa Tanya AI.
// KKKS: pintasan Ditugaskan ke saya (bawaan) · Saya tugaskan · Semua (diingat per pengguna), strip ringkasan 6 angka, filter + cari
// di URL, 25 baris per halaman, Unduh Excel (hanya pintasan Semua), "Tambah dari arahan SKK" (berizin, pintasan Semua).
// SKK: tanpa pintasan, strip 4 angka final, kolom KKKS · Tindak lanjut · Sumber · Tenggat · Status · Ketepatan (K1).
// < 768 px: daftar kartu dikelompokkan. ?state=memuat | gagal menampilkan keadaan memuat (skeleton) dan gagal muat (U-1 #1, #2).
import { useEffect, useMemo, useState, type CSSProperties, type ReactNode } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { AppShell } from '@/components/layout/AppShell';
import { Icon } from '@/components/ui/Icon';
import { useDemoStore } from '@/services/mock/store';
import { DEMO_USERS, isSkk } from '@/lib/rbac';
import type { FollowUp } from '@/services/types';
import { formatDate } from '@/lib/format';
import { downloadXlsx } from '@/lib/xlsx';
import { addArahanFollowUp, isOnTime, lateAtFinish } from '@/services/mock/workflow.followup';
import {
  MOD_LABEL, MOD_TAG, SCOPES, SOURCE_LABEL, asalNote, canCreateArahan, excelRows, filterCount, filterFromParams, filterToParams, inScope, isFinal, isLate,
  isReturned, isSelfCheck, loadScope, matchesSearch, matchesTl, orgOf, perluAnda, saveScope, sortBy, sourceId, sourceKindOf, stripKkks, stripSkk,
  visibleFollowUps, type Scope, type SortKey, type TlFilter, ASAL_LABEL, tujuanText,
} from '../logic/followups';
import { useFollowUps } from '../logic/useFollowUps';
import { useTlMobile } from '../logic/useTlMobile';
import { TlFilterPanel } from '../components/TlFilterPanel';
import { SrcIc } from '../components/SrcIc';
import { DeadlineMarker } from '../components/DeadlineMarker';
import { AddFollowUpDialog, type AddValues } from '../components/AddFollowUpDialog';

const PER_PAGE = [25, 50, 100];
const MAX_ROWS = 10_000;
const EMPTY_DESC = 'Tindak lanjut dibuat dari halaman insiden, kerawanan, atau observasi.';
const SUB_KKKS = 'Tugas lanjutan dengan PIC, tenggat, dan bukti.';
const SUB_SKK = 'Tindak lanjut KKKS dalam cakupan Anda. Dari insiden: semua status. Dari sumber lain: yang sudah final.';
const NOTE_ALL = 'Angka ringkasan menghitung semua tindak lanjut yang cocok dengan filter, bukan hanya halaman ini. Klik angka untuk menyaring tabel. Selesai dan Dibatalkan berada di halaman berikutnya (urutan bawaan).';
const NOTE_SKK = 'Ringkasan hanya menghitung yang sudah final. Tindak lanjut dari insiden tampil di semua status (hanya baca); dari sumber lain hanya yang final. Bandingkan KKKS dengan mengganti filter KKKS.';
const X = 'M18 6 6 18M6 6l12 12';

/** Kolom Sumber (FR-TL-14, board TLD1): ikon jenis + "Insiden {nomor}" (bisa diklik); Arahan SKK "· {tanggal} · {cara}"; asal di bawahnya. */
export function SourceCell({ f, link = true }: { f: FollowUp; link?: boolean }) {
  const k = sourceKindOf(f);
  const note = asalNote(f);
  const to = k === 'insiden' ? `/insiden/${f.incidentNo}` : k === 'kerawanan' ? `/kerawanan/${f.krwNo}` : null;
  return (
    <>
      <span className="src-cell tl-srcc">
        <SrcIc k={k} />
        {k === 'arahan' ? (
          <span>Arahan SKK{f.arahan && <span style={{ color: 'var(--ink-subtle)' }}> · {formatDate(f.arahan.date)} · {f.arahan.channel}</span>}</span>
        ) : link && to ? (
          <Link to={to} className="tl-src-a" onClick={(e) => e.stopPropagation()}>
            {SOURCE_LABEL[k]} <span className="p-mono" style={{ fontSize: 12 }}>{sourceId(f)}</span>
          </Link>
        ) : (
          <span>{SOURCE_LABEL[k]} <span className="p-mono" style={{ fontSize: 12 }}>{sourceId(f)}</span></span>
        )}
      </span>
      {note && <span className="tl-src-note">{note}</span>}
    </>
  );
}

function Skeleton({ skk }: { skk: boolean }) {
  return (
    <section className="p-card" style={{ padding: 0, overflow: 'hidden' }} aria-busy="true" aria-label="Memuat daftar">
      <div className="tl-strip" style={{ '--n': skk ? 4 : 6 } as CSSProperties}>{Array.from({ length: skk ? 4 : 6 }, (_, i) => <div key={i}><span className="p-sk" style={{ width: 90, height: 12 }}></span><span className="p-sk" style={{ width: 40, height: 22 }}></span></div>)}</div>
      <table className="p-table lk-tbl">
        <tbody>
          {Array.from({ length: 6 }, (_, i) => (
            <tr key={i}>{[240, 160, 110, 110, 90, 96].map((w, k) => <td key={k} style={k === 0 ? { paddingLeft: 16 } : undefined}><span className="p-sk" style={{ width: w, height: 14 }}></span></td>)}</tr>
          ))}
        </tbody>
      </table>
    </section>
  );
}

/** Kolom Tindak lanjut (board TLD1/TLD2): judul + nomor di bawahnya + label Diperiksa sendiri / Perlu Anda …. */
function TitleCell({ f, me, skk }: { f: FollowUp; me: string; skk: boolean }) {
  const perlu = skk ? null : perluAnda(f, me);
  const self = isSelfCheck(f);
  return (
    <>
      <Link to={`/tindak-lanjut/${f.no}`} className="ttl tl-act2" onClick={(e) => e.stopPropagation()}>{f.action}</Link>
      <span className="id">{f.no}</span>
      {(self || perlu) && (
        <span className="tl-marks">
          {self && <span className="p-tag t-neutral">Diperiksa sendiri</span>}
          {perlu && <span className="tl-mark">{perlu}</span>}
        </span>
      )}
    </>
  );
}

function StatusCell({ f }: { f: FollowUp }) {
  return (
    <>
      <span className={`p-tag ${MOD_TAG[f.status]}`}>{MOD_LABEL[f.status]}</span>
      {isReturned(f) && <> <span className="p-tag t-caution">Dikembalikan</span></>}
    </>
  );
}

/** Ketepatan (board TLD4): final = Tag; belum final = "Belum final"; dibatalkan = "Tidak dihitung". */
function Ketepatan({ f }: { f: FollowUp }) {
  if (f.status === 'selesai') return isOnTime(f) ? <span className="p-tag t-ok">Tepat waktu</span> : <span className="p-tag t-err">Terlambat {lateAtFinish(f)} hari kerja</span>;
  return <span className="tl-dim">{f.status === 'dibatalkan' ? 'Tidak dihitung' : 'Belum final'}</span>;
}

const GROUPS: [string, (f: FollowUp) => boolean][] = [
  ['Terlambat', (f) => isLate(f)],
  ['Menunggu pemeriksaan', (f) => f.status === 'menunggu-pemeriksaan'],
  ['Dikerjakan', (f) => f.status === 'berjalan' || f.status === 'dikembalikan'],
  ['Belum dimulai', (f) => f.status === 'belum-dimulai'],
  ['Selesai', (f) => f.status === 'selesai'],
  ['Dibatalkan', (f) => f.status === 'dibatalkan'],
];

const Pill = ({ k, v, onClear }: { k?: string; v: ReactNode; onClear: () => void }) => (
  <button type="button" className="p-pill" aria-label={`Hapus filter ${k ? `${k}: ` : ''}${typeof v === 'string' ? v : ''}`} onClick={onClear}>
    {k && <>{k}: </>}<b>{v}</b>
    <svg className="p-ic" viewBox="0 0 24 24" aria-hidden="true" style={{ width: 12, height: 12 }}><path d={X} /></svg>
  </button>
);

export function TindakLanjutListPage() {
  const navigate = useNavigate();
  const role = useDemoStore((s) => s.role);
  const incidents = useDemoStore((s) => s.incidents);
  const kerawanan = useDemoStore((s) => s.kerawanan);
  const decide = useDemoStore((s) => s.decide);
  const all = useFollowUps();
  const mobile = useTlMobile();
  const [params, setParams] = useSearchParams();
  const skk = isSkk(role);
  const me = DEMO_USERS[role].name;
  const ctx = useMemo(() => ({ incidents, kerawanan }), [incidents, kerawanan]);
  const urlScope = params.get('cakupan');
  const [scopeState, setScopeState] = useState<Scope>(() => loadScope(me));
  useEffect(() => setScopeState(loadScope(me)), [me]);
  const scope: Scope = urlScope === 'mine' || urlScope === 'given' || urlScope === 'all' ? urlScope : scopeState;
  const flt = useMemo(() => filterFromParams(params), [params]);
  const search = params.get('q') ?? '';
  const page = Math.max(1, Number(params.get('hal')) || 1);
  const per = PER_PAGE.includes(Number(params.get('per'))) ? Number(params.get('per')) : 25;
  const sortKey = (params.get('urut') as SortKey | null) ?? null;
  const dir = params.get('arah') === 'desc' ? 'desc' : 'asc';
  const [fOpen, setFOpen] = useState(false);
  const [toast, setToast] = useState<{ text: string; err?: boolean } | null>(null);
  const arahanOk = !skk && canCreateArahan(role);
  const adding = params.get('tambah') === 'arahan' && arahanOk;

  const setParam = (k: string, v: string | null) => setParams((p) => {
    const n = new URLSearchParams(p);
    if (v) n.set(k, v); else n.delete(k);
    if (k !== 'hal') n.delete('hal');
    return n;
  }, { replace: true });
  const setFlt = (x: TlFilter) => setParams((p) => filterToParams(x, p), { replace: true });
  const setScope = (s: Scope) => { setScopeState(s); saveScope(me, s); setParam('cakupan', null); };

  const visible = useMemo(() => visibleFollowUps(all, incidents, role), [all, incidents, role]);
  const scoped = visible.filter((f) => skk || inScope(f, scope, me));
  const rows = scoped.filter((f) => matchesTl(f, flt, ctx) && matchesSearch(f, search)).sort(sortBy(sortKey, dir));
  const pages = Math.max(1, Math.ceil(rows.length / per));
  const cur = Math.min(page, pages);
  const shown = rows.slice((cur - 1) * per, cur * per);
  const nFilter = filterCount(flt);
  const state = params.get('state');
  const strip = skk ? stripSkk(rows) : stripKkks(rows, scope);
  const showUnduh = skk || scope === 'all';
  const wks = [...new Set(visible.map((f) => (f.incidentNo ? incidents.find((i) => i.no === f.incidentNo)?.wk : kerawanan.find((k) => k.no === f.krwNo)?.wk)).filter(Boolean) as string[])].sort();
  const orgs = [...new Set(visible.map((f) => orgOf(f, incidents)))].sort();
  const people = [...new Set(visible.flatMap((f) => [f.pic, f.createdBy]))].sort();

  const clear = () => setParams((p) => { const n = filterToParams({ ...flt, status: [], due: null, source: [], asal: [], tujuan: [], pic: '', giver: '', wk: '', self: false, showCancelled: false, kkks: [], tepat: null, periode: '' }, p); n.delete('q'); return n; }, { replace: true });
  const head = (label: string, k?: SortKey, style?: CSSProperties) => (
    <th style={style} aria-sort={k && sortKey === k ? (dir === 'asc' ? 'ascending' : 'descending') : undefined}>
      {k ? (
        <button type="button" className="tl-th-sort" onClick={() => setParams((p) => { const n = new URLSearchParams(p); n.set('urut', k); n.set('arah', sortKey === k && dir === 'asc' ? 'desc' : 'asc'); return n; }, { replace: true })}>
          {label}{sortKey === k ? (dir === 'asc' ? ' ↑' : ' ↓') : ''}
        </button>
      ) : label}
    </th>
  );
  const unduh = () => {
    if (rows.length > MAX_ROWS) { setToast({ text: 'Terlalu banyak baris untuk diunduh. Persempit filter, maks. 10.000 baris.', err: true }); return; }
    downloadXlsx(`tindak-lanjut-${new Date().toISOString().slice(0, 10)}.xlsx`, [{ name: 'Tindak lanjut', rows: excelRows(rows, ctx, skk) }]);
    setToast({ text: `${rows.length} baris diunduh sebagai Excel.` });
  };
  const closeAdd = () => setParam('tambah', null);
  const saveArahan = (v: AddValues): string | null => {
    const r = decide((s) => addArahanFollowUp(s, { ...v.arahan!, action: v.action, pic: v.pic, dueDate: v.dueDate, jenis: v.jenis, expectedEvidence: v.expectedEvidence, by: me }));
    if (!r.ok) return r.reason;
    const no = useDemoStore.getState().followUps[0]?.no ?? '';
    navigate(`/tindak-lanjut/${no}`, { state: { toast: `Tindak lanjut ${no} ditugaskan ke ${v.pic}.` } });
    return null;
  };

  const emptyMine = scoped.length === 0 && !skk && scope === 'mine';
  const emptyMsg = rows.length === 0 && (nFilter > 0 || search)
    ? { t: 'Tidak ada tindak lanjut yang cocok.', d: '', clear: true }
    : emptyMine ? { t: 'Tidak ada tugas untuk Anda.', d: EMPTY_DESC, clear: false }
    : { t: 'Belum ada tindak lanjut.', d: EMPTY_DESC, clear: false };

  const mobileCards = (
    <div className="tl-mlist" aria-label="Daftar tindak lanjut">
      {GROUPS.map(([label, test]) => {
        const g = shown.filter((f) => test(f) && !GROUPS.slice(0, GROUPS.findIndex((x) => x[0] === label)).some(([, t]) => t(f)));
        if (!g.length) return null;
        return (
          <section key={label} aria-label={label} style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            <h3 className="tl-mgrp">{label} · {g.length}</h3>
            {g.map((f) => (
              <Link key={f.no} to={`/tindak-lanjut/${f.no}`} className="tl-mcard">
                <span className="r"><span className="p-mono" style={{ fontSize: 12, color: 'var(--ink-muted)' }}>{f.no}</span><span className={`p-tag ${MOD_TAG[f.status]}`}>{MOD_LABEL[f.status]}</span></span>
                <b className="tl-act2">{f.action}</b>
                {skk && <span className="p-cap">{orgOf(f, incidents)}</span>}
                <span className="r" style={{ justifyContent: 'flex-start' }}><DeadlineMarker f={f} /></span>
                <span className="p-cap">PIC {f.pic} · {SOURCE_LABEL[sourceKindOf(f)]}{sourceKindOf(f) !== 'arahan' ? ` ${sourceId(f)}` : ''}</span>
                {!skk && perluAnda(f, me) && <span className="tl-mark">{perluAnda(f, me)}</span>}
              </Link>
            ))}
          </section>
        );
      })}
    </div>
  );

  const pager = rows.length > 0 && (
    <nav className="p-pager" aria-label="Halaman tabel">
      <span>
        Tampilkan{' '}
        <select className="p-select-sm tl-per" aria-label="Baris per halaman" value={per} onChange={(e) => setParam('per', e.target.value === '25' ? null : e.target.value)}>
          {PER_PAGE.map((n) => <option key={n} value={n}>{n}</option>)}
        </select>
        {' '}per halaman · <b style={{ color: 'var(--ink)' }}>{(cur - 1) * per + 1}–{(cur - 1) * per + shown.length}</b> dari <span data-total>{rows.length}</span>
      </span>
      <span style={{ display: 'flex', gap: 4 }}>
        {pages > 1 && <button type="button" className="p-pg nav" aria-label="Halaman sebelumnya" aria-disabled={cur <= 1} onClick={() => cur > 1 && setParam('hal', String(cur - 1))}>‹</button>}
        {Array.from({ length: pages }, (_, i) => i + 1).map((n) => (
          <button key={n} type="button" className={'p-pg' + (n === cur ? ' on' : '')} aria-current={n === cur ? 'page' : undefined} onClick={() => setParam('hal', n === 1 ? null : String(n))}>{n}</button>
        ))}
        {pages > 1 && <button type="button" className="p-pg nav" aria-label="Halaman berikutnya" aria-disabled={cur >= pages} onClick={() => cur < pages && setParam('hal', String(cur + 1))}>›</button>}
      </span>
    </nav>
  );
  const note = skk ? NOTE_SKK : scope === 'all' ? NOTE_ALL : null;

  return (
    <AppShell
      nav="tindak" title="Tindak lanjut" subtitle={skk ? SUB_SKK : SUB_KKKS} ai={false}
      acts={arahanOk && scope === 'all' ? <button type="button" className="p-btn p-btn-primary p-btn-sm" onClick={() => setParam('tambah', 'arahan')}>Tambah dari arahan SKK</button> : undefined}
    >
      {state === 'memuat' ? <Skeleton skk={skk} /> : state === 'gagal' ? (
        <section className="p-card">
          <div className="lk-es es" role="alert">
            <b>Daftar tindak lanjut gagal dimuat</b>
            <span className="p-cap">Periksa koneksi Anda, lalu muat ulang.</span>
            <Link to="/tindak-lanjut" className="p-btn p-btn-secondary p-btn-sm">Muat ulang</Link>
          </div>
        </section>
      ) : (
        <section className="p-card" style={{ padding: 0, overflow: 'visible', position: 'relative' }}>
          <div className="p-toolbar" style={{ justifyContent: 'space-between', flexWrap: 'wrap', gap: 12 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 12, flexWrap: 'wrap' }}>
              {!skk && (
                <div className="p-qf" role="radiogroup" aria-label="Cakupan">
                  {SCOPES.map(([k, l]) => (
                    <button key={k} type="button" role="radio" aria-checked={scope === k} onClick={() => setScope(k)}>{l}</button>
                  ))}
                </div>
              )}
              {skk && <h2 className="p-h2">Tindak lanjut</h2>}
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
              <label className="p-input" style={{ width: 260, height: 36 }}>
                <Icon name="search" size={16} style={{ color: 'var(--ink-muted)' }} />
                <input
                  aria-label="Cari nomor atau tindakan" placeholder="Cari nomor atau tindakan" value={search}
                  onChange={(e) => setParam('q', e.target.value || null)} style={{ flex: 1, border: 0, outline: 0, background: 'none', font: 'inherit', minWidth: 0 }}
                />
              </label>
              <button type="button" className="p-btn p-btn-secondary p-btn-sm" aria-haspopup="dialog" aria-expanded={fOpen} onClick={() => setFOpen(!fOpen)}>
                <svg className="p-ic" viewBox="0 0 24 24" aria-hidden="true" style={{ width: 16, height: 16 }}><path d="M3 6h18M7 12h10M10 18h4" /></svg>Filter{nFilter ? ` · ${nFilter}` : ''}
              </button>
              {showUnduh && (
                <button type="button" className="p-btn p-btn-secondary p-btn-sm" onClick={unduh}><svg className="p-ic" viewBox="0 0 24 24" aria-hidden="true" style={{ width: 16, height: 16 }}><path d="M12 4v11M7 10l5 5 5-5M5 20h14" /></svg>Unduh</button>
              )}
            </div>
          </div>
          {fOpen && (
            <TlFilterPanel
              value={flt} skk={skk} wks={wks} orgs={orgs} people={people}
              count={scoped.filter((f) => matchesTl(f, flt, ctx) && matchesSearch(f, search)).length} onChange={setFlt} onClose={() => setFOpen(false)}
            />
          )}
          {nFilter > 0 && (
            <div className="lk-applied" role="group" aria-label="Filter aktif">
              {flt.status.length > 0 && <Pill k="Status" v={flt.status.map((s) => MOD_LABEL[s]).join(', ')} onClear={() => setFlt({ ...flt, status: [] })} />}
              {flt.due && <Pill k="Tenggat" v={flt.due === 'late' ? 'Terlambat' : 'Tenggat minggu ini'} onClear={() => setFlt({ ...flt, due: null })} />}
              {flt.source.length > 0 && <Pill k="Sumber" v={flt.source.map((k) => SOURCE_LABEL[k]).join(', ')} onClear={() => setFlt({ ...flt, source: [] })} />}
              {flt.asal.length > 0 && <Pill k="Asal" v={flt.asal.map((k) => ASAL_LABEL[k]).join(', ')} onClear={() => setFlt({ ...flt, asal: [] })} />}
              {flt.tujuan.length > 0 && <Pill k="Tujuan" v={flt.tujuan.map((t) => tujuanText(t)).join(', ')} onClear={() => setFlt({ ...flt, tujuan: [] })} />}
              {flt.wk && <Pill k="Wilayah kerja" v={flt.wk} onClear={() => setFlt({ ...flt, wk: '' })} />}
              {flt.pic && <Pill k="PIC" v={flt.pic} onClear={() => setFlt({ ...flt, pic: '' })} />}
              {flt.giver && <Pill k="Pemberi tugas" v={flt.giver} onClear={() => setFlt({ ...flt, giver: '' })} />}
              {flt.self && <Pill v="Diperiksa sendiri" onClear={() => setFlt({ ...flt, self: false })} />}
              {flt.showCancelled && <Pill v="Tampilkan yang dibatalkan" onClear={() => setFlt({ ...flt, showCancelled: false })} />}
              {flt.kkks.length > 0 && <Pill k="KKKS" v={flt.kkks.join(', ')} onClear={() => setFlt({ ...flt, kkks: [] })} />}
              {flt.tepat && <Pill k="Ketepatan" v={flt.tepat === 'tepat' ? 'Tepat waktu' : 'Terlambat'} onClear={() => setFlt({ ...flt, tepat: null })} />}
              {flt.periode && <Pill k="Periode selesai" v={`${flt.periode} hari terakhir`} onClear={() => setFlt({ ...flt, periode: '' })} />}
              <button type="button" className="p-link" style={{ fontSize: 12 }} onClick={clear}>Hapus semua</button>
            </div>
          )}

          <div className="tl-strip" role="group" aria-label="Ringkasan sesuai filter" style={{ '--n': strip.length } as CSSProperties}>
            {strip.map((s) => {
              const body = <><span className="k">{s.label}</span><span className="v">{s.value}{s.sub && <small>{s.sub}</small>}</span></>;
              const on = s.sub === 'perlu Anda periksa' || (!!s.apply && filterCount(flt) > 0 && JSON.stringify({ ...flt, ...s.apply }) === JSON.stringify(flt));
              const cls = [s.tone === 'late' ? 'warn' : '', s.key === 'late' && !skk ? 'sep' : '', on ? 'on' : ''].filter(Boolean).join(' ') || undefined;
              return s.apply ? (
                <button key={s.key} type="button" className={cls} aria-label={`${s.label}: ${s.value}. Terapkan filter`} data-strip={s.key} onClick={() => setFlt({ ...flt, ...s.apply })}>{body}</button>
              ) : (
                <div key={s.key} className={cls} data-strip={s.key}>{body}</div>
              );
            })}
          </div>

          {rows.length === 0 ? (
            <div className="lk-es es" style={{ padding: '32px 20px' }}>
              <b>{emptyMsg.t}</b>
              {emptyMsg.d && <span className="p-cap">{emptyMsg.d}</span>}
              {emptyMsg.clear && <button type="button" className="p-btn p-btn-secondary p-btn-sm" onClick={clear}>Hapus filter</button>}
            </div>
          ) : mobile ? mobileCards : (
            <div className="tl-tblwrap">
              <table className="p-table lk-tbl tl-tbl" aria-label="Tabel tindak lanjut">
                <thead>
                  <tr>
                    {skk ? (
                      <>{head('KKKS', undefined, { paddingLeft: 16 })}{head('Tindak lanjut')}{head('Sumber')}{head('Tenggat', 'tenggat')}{head('Status', 'status')}{head('Ketepatan')}</>
                    ) : (
                      <>{head('Tindak lanjut', undefined, { paddingLeft: 16 })}{head('Sumber')}{head('PIC')}{head('Pemberi tugas')}{head('Tenggat', 'tenggat')}{head('Status', 'status')}</>
                    )}
                  </tr>
                </thead>
                <tbody>
                  {shown.map((f) => {
                    const due = isFinal(f) ? formatDate(f.dueAt) : <DeadlineMarker f={f} density="table" />;
                    return (
                      <tr key={f.no} data-no={f.no} onClick={() => navigate(`/tindak-lanjut/${f.no}`)} style={{ cursor: 'pointer' }}>
                        {skk ? (
                          <>
                            <td style={{ paddingLeft: 16 }}>{orgOf(f, incidents)}</td>
                            <td><TitleCell f={f} me={me} skk /></td>
                            <td><SourceCell f={f} link={false} /></td>
                            <td className="nw">{due}</td>
                            <td className="nw"><StatusCell f={f} /></td>
                            <td className="nw"><Ketepatan f={f} /></td>
                          </>
                        ) : (
                          <>
                            <td style={{ paddingLeft: 16 }}><TitleCell f={f} me={me} skk={false} /></td>
                            <td><SourceCell f={f} /></td>
                            <td className="nw">{f.pic}</td>
                            <td className="nw">{f.createdBy}</td>
                            <td className="nw">{due}</td>
                            <td className="nw"><StatusCell f={f} /></td>
                          </>
                        )}
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
          {pager}
          {note && rows.length > 0 && <div className="tl-note-u">{note}</div>}
        </section>
      )}
      {adding && <AddFollowUpDialog source={{ kind: 'arahan' }} me={me} onClose={closeAdd} onSave={saveArahan} />}
      {toast && (
        <div className="dt-toastpos">
          <div className={toast.err ? 'p-toast err' : 'p-toast'} role={toast.err ? 'alert' : 'status'}>
            <span className="msg">{toast.text}</span>
            <button type="button" className="p-ibtn ghost" style={{ width: 28, height: 28 }} aria-label="Tutup notifikasi" onClick={() => setToast(null)}>×</button>
          </div>
        </div>
      )}
    </AppShell>
  );
}
