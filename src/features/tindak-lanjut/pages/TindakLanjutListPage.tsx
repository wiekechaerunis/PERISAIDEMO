// Daftar Tindak lanjut (TLJ-01 v1.5 §4.3; board TL-D1..TL-D6, T36, T36K). Rute /tindak-lanjut. Hanya tabel (A-1, tanpa Papan).
// KKKS: pintasan Ditugaskan ke saya (bawaan) · Saya tugaskan · Semua (diingat per pengguna), strip ringkasan 6 angka, filter + cari
// di URL, 25 baris per halaman, Unduh Excel, Tambah tindak lanjut (Arahan SKK, berizin). SKK: tanpa pintasan, strip 4 angka final,
// TL insiden semua status + sumber lain yang final (K1). < 768 px: daftar kartu dikelompokkan.
// ?state=memuat | gagal menampilkan keadaan memuat (skeleton) dan gagal muat (U-1 #1, #2).
import { useEffect, useMemo, useState, type CSSProperties } from 'react';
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

const PAGE = 25;
const MAX_ROWS = 10_000;
const EMPTY_DESC = 'Tindak lanjut dibuat dari halaman insiden, kerawanan, atau observasi.';

/** Kolom Sumber (FR-TL-14): ikon jenis + nomor (bisa diklik); Arahan SKK tanpa tautan; label asal di bawahnya. */
export function SourceCell({ f, link = true }: { f: FollowUp; link?: boolean }) {
  const k = sourceKindOf(f);
  const note = asalNote(f);
  const to = k === 'insiden' ? `/insiden/${f.incidentNo}` : k === 'kerawanan' ? `/kerawanan/${f.krwNo}` : null;
  return (
    <span style={{ display: 'inline-flex', flexDirection: 'column', gap: 2 }}>
      <span className="src-cell" style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
        <SrcIc k={k} />
        {k === 'arahan' ? (
          <span>Arahan SKK{f.arahan && <span className="p-cap"> · {formatDate(f.arahan.date)} · {f.arahan.channel}</span>}</span>
        ) : link && to ? (
          <Link to={to} style={{ textDecoration: 'underline' }} onClick={(e) => e.stopPropagation()}>
            {SOURCE_LABEL[k]} <span className="p-mono" style={{ fontSize: 12 }}>{sourceId(f)}</span>
          </Link>
        ) : (
          <span>{SOURCE_LABEL[k]} <span className="p-mono" style={{ fontSize: 12 }}>{sourceId(f)}</span></span>
        )}
      </span>
      {note && <span className="p-cap">{note}</span>}
    </span>
  );
}

function Skeleton({ skk }: { skk: boolean }) {
  return (
    <section className="p-card" style={{ padding: '16px 0 0', overflow: 'hidden' }} aria-busy="true" aria-label="Memuat daftar">
      <div className="tl-strip">{Array.from({ length: skk ? 4 : 6 }, (_, i) => <div key={i}><span className="p-sk" style={{ width: 40, height: 22 }}></span><span className="p-sk" style={{ width: 90, height: 12 }}></span></div>)}</div>
      <table className="p-table lk-tbl">
        <tbody>
          {Array.from({ length: 6 }, (_, i) => (
            <tr key={i}>{[90, 240, 120, 90, 90, 90, 96].map((w, k) => <td key={k} style={k === 0 ? { paddingLeft: 20 } : undefined}><span className="p-sk" style={{ width: w, height: 14 }}></span></td>)}</tr>
          ))}
        </tbody>
      </table>
    </section>
  );
}

function StatusCell({ f, me, skk }: { f: FollowUp; me: string; skk: boolean }) {
  const perlu = skk ? null : perluAnda(f, me);
  return (
    <span style={{ display: 'inline-flex', flexDirection: 'column', gap: 4, alignItems: 'flex-start' }}>
      <span className={`p-tag ${MOD_TAG[f.status]}`}>{MOD_LABEL[f.status]}</span>
      {isReturned(f) && <span className="p-tag t-caution">Dikembalikan</span>}
      {isSelfCheck(f) && <span className="p-tag t-neutral">Diperiksa sendiri</span>}
      {perlu && <span className="p-cap" style={{ color: 'var(--action-subtle-ink)', fontWeight: 600 }}>{perlu}</span>}
    </span>
  );
}

const GROUPS: [string, (f: FollowUp) => boolean][] = [
  ['Terlambat', (f) => isLate(f)],
  ['Menunggu pemeriksaan', (f) => f.status === 'menunggu-verifikasi'],
  ['Dikerjakan', (f) => f.status === 'berjalan' || f.status === 'dikembalikan'],
  ['Belum dimulai', (f) => f.status === 'belum-dimulai'],
  ['Selesai', (f) => f.status === 'selesai'],
  ['Dibatalkan', (f) => f.status === 'dibatalkan'],
];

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
  const sortKey = (params.get('urut') as SortKey | null) ?? null;
  const dir = params.get('arah') === 'desc' ? 'desc' : 'asc';
  const [fOpen, setFOpen] = useState(false);
  const [toast, setToast] = useState<{ text: string; err?: boolean } | null>(null);
  const adding = params.get('tambah') === 'arahan' && !skk && canCreateArahan(role);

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
  const pages = Math.max(1, Math.ceil(rows.length / PAGE));
  const cur = Math.min(page, pages);
  const shown = rows.slice((cur - 1) * PAGE, cur * PAGE);
  const nFilter = filterCount(flt);
  const state = params.get('state');
  const strip = skk ? stripSkk(rows) : stripKkks(rows);
  const wks = [...new Set(visible.map((f) => (f.incidentNo ? incidents.find((i) => i.no === f.incidentNo)?.wk : kerawanan.find((k) => k.no === f.krwNo)?.wk)).filter(Boolean) as string[])].sort();
  const orgs = [...new Set(visible.map((f) => orgOf(f, incidents)))].sort();
  const people = [...new Set(visible.flatMap((f) => [f.pic, f.createdBy]))].sort();

  const subtitle = skk
    ? 'Tindak lanjut KKKS dalam cakupan Anda: tindak lanjut insiden di semua status, sumber lain yang sudah final.'
    : 'Tugas perbaikan dari insiden, kerawanan, risiko, dan arahan SKK, lengkap dengan PIC, tenggat, dan buktinya.';
  const clear = () => setParams((p) => { const n = filterToParams({ ...flt, status: [], due: null, source: [], asal: [], tujuan: [], pic: '', giver: '', wk: '', self: false, showCancelled: false, kkks: [], tepat: null, periode: '' }, p); n.delete('q'); return n; }, { replace: true });
  const sortHead = (k: SortKey, label: string, style?: CSSProperties) => (
    <th style={style} aria-sort={sortKey === k ? (dir === 'asc' ? 'ascending' : 'descending') : undefined}>
      <button type="button" className="tl-th-sort" onClick={() => setParams((p) => { const n = new URLSearchParams(p); n.set('urut', k); n.set('arah', sortKey === k && dir === 'asc' ? 'desc' : 'asc'); return n; }, { replace: true })}>
        {label}{sortKey === k ? (dir === 'asc' ? ' ↑' : ' ↓') : ''}
      </button>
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
                {!skk && perluAnda(f, me) && <span className="p-cap" style={{ color: 'var(--action-subtle-ink)', fontWeight: 600 }}>{perluAnda(f, me)}</span>}
              </Link>
            ))}
          </section>
        );
      })}
    </div>
  );

  return (
    <AppShell nav="tindak" title="Tindak lanjut" subtitle={subtitle}>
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
          <div className="p-toolbar" style={{ justifyContent: 'space-between', padding: '16px 20px 12px', gap: 12, flexWrap: 'wrap' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 12, flexWrap: 'wrap' }}>
              {!skk && (
                <div className="p-qf" role="radiogroup" aria-label="Pintasan">
                  {SCOPES.map(([k, l]) => (
                    <button key={k} type="button" role="radio" aria-checked={scope === k} onClick={() => setScope(k)}>{l}</button>
                  ))}
                </div>
              )}
              {skk && <h2 className="p-h2">Tindak lanjut KKKS</h2>}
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
                <Icon name="filter" size={15} />Filter{nFilter ? ` · ${nFilter}` : ''}
              </button>
              <button type="button" className="p-btn p-btn-secondary p-btn-sm" onClick={unduh}><svg className="p-ic" viewBox="0 0 24 24" aria-hidden="true" style={{ width: 15, height: 15 }}><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4M7 10l5 5 5-5M12 15V3" /></svg>Unduh</button>
              {!skk && canCreateArahan(role) && (
                <button type="button" className="p-btn p-btn-primary p-btn-sm" onClick={() => setParam('tambah', 'arahan')}>Tambah tindak lanjut</button>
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
            <div className="lk-applied" role="group" aria-label="Filter aktif" style={{ padding: '0 20px 12px', display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap' }}>
              {flt.status.length > 0 && <button type="button" className="p-pill" onClick={() => setFlt({ ...flt, status: [] })}>Status: <b>{flt.status.map((s) => MOD_LABEL[s]).join(', ')}</b> ×</button>}
              {flt.due && <button type="button" className="p-pill" onClick={() => setFlt({ ...flt, due: null })}>Tenggat: <b>{flt.due === 'late' ? 'Terlambat' : 'Tenggat minggu ini'}</b> ×</button>}
              {flt.source.length > 0 && <button type="button" className="p-pill" onClick={() => setFlt({ ...flt, source: [] })}>Sumber: <b>{flt.source.map((k) => SOURCE_LABEL[k]).join(', ')}</b> ×</button>}
              {flt.asal.length > 0 && <button type="button" className="p-pill" onClick={() => setFlt({ ...flt, asal: [] })}>Asal: <b>{flt.asal.map((k) => ASAL_LABEL[k]).join(', ')}</b> ×</button>}
              {flt.tujuan.length > 0 && <button type="button" className="p-pill" onClick={() => setFlt({ ...flt, tujuan: [] })}>Tujuan: <b>{flt.tujuan.map((t) => tujuanText(t)).join(', ')}</b> ×</button>}
              {flt.wk && <button type="button" className="p-pill" onClick={() => setFlt({ ...flt, wk: '' })}>Wilayah kerja: <b>{flt.wk}</b> ×</button>}
              {flt.pic && <button type="button" className="p-pill" onClick={() => setFlt({ ...flt, pic: '' })}>PIC: <b>{flt.pic}</b> ×</button>}
              {flt.giver && <button type="button" className="p-pill" onClick={() => setFlt({ ...flt, giver: '' })}>Pemberi tugas: <b>{flt.giver}</b> ×</button>}
              {flt.self && <button type="button" className="p-pill" onClick={() => setFlt({ ...flt, self: false })}><b>Diperiksa sendiri</b> ×</button>}
              {flt.showCancelled && <button type="button" className="p-pill" onClick={() => setFlt({ ...flt, showCancelled: false })}><b>Tampilkan yang dibatalkan</b> ×</button>}
              {flt.kkks.length > 0 && <button type="button" className="p-pill" onClick={() => setFlt({ ...flt, kkks: [] })}>KKKS: <b>{flt.kkks.join(', ')}</b> ×</button>}
              {flt.tepat && <button type="button" className="p-pill" onClick={() => setFlt({ ...flt, tepat: null })}>Ketepatan: <b>{flt.tepat === 'tepat' ? 'Tepat waktu' : 'Terlambat'}</b> ×</button>}
              {flt.periode && <button type="button" className="p-pill" onClick={() => setFlt({ ...flt, periode: '' })}>Periode selesai: <b>{flt.periode} hari terakhir</b> ×</button>}
              <button type="button" className="p-link" onClick={clear}>Hapus semua</button>
            </div>
          )}

          <div className="tl-strip" role="group" aria-label="Ringkasan tindak lanjut">
            {strip.map((s) => s.apply ? (
              <button key={s.key} type="button" className={s.tone} aria-label={`${s.label}: ${s.value}. Terapkan filter`} data-strip={s.key} onClick={() => setFlt({ ...flt, ...s.apply })}>
                <span className="v">{s.value}</span><span className="l">{s.label}</span>
              </button>
            ) : (
              <div key={s.key} data-strip={s.key}><span className="v">{s.value}</span><span className="l">{s.label}</span></div>
            ))}
          </div>

          {rows.length === 0 ? (
            <div className="lk-es es" style={{ padding: '32px 20px' }}>
              <b>{emptyMsg.t}</b>
              {emptyMsg.d && <span className="p-cap">{emptyMsg.d}</span>}
              {emptyMsg.clear && <button type="button" className="p-btn p-btn-secondary p-btn-sm" onClick={clear}>Hapus filter</button>}
            </div>
          ) : mobile ? mobileCards : (
            <div style={{ overflowX: 'auto' }}>
              <table className="p-table lk-tbl" aria-label="Tabel tindak lanjut">
                <thead>
                  <tr>
                    {skk && <th style={{ paddingLeft: 20 }}>KKKS</th>}
                    {sortHead('nomor', 'Nomor', skk ? undefined : { paddingLeft: 20 })}
                    <th>Tindakan</th>
                    <th>Sumber</th>
                    {skk ? (
                      <>{sortHead('status', 'Status')}{sortHead('selesai', 'Tanggal selesai')}<th style={{ paddingRight: 20 }}>Ketepatan</th></>
                    ) : (
                      <><th>PIC</th><th>Pemberi tugas</th>{sortHead('tenggat', 'Tenggat')}{sortHead('status', 'Status', { paddingRight: 20 })}</>
                    )}
                  </tr>
                </thead>
                <tbody>
                  {shown.map((f) => (
                    <tr key={f.no} data-no={f.no} onClick={() => navigate(`/tindak-lanjut/${f.no}`)} style={{ cursor: 'pointer' }}>
                      {skk && <td style={{ paddingLeft: 20 }}>{orgOf(f, incidents)}</td>}
                      <td style={skk ? undefined : { paddingLeft: 20 }}><Link to={`/tindak-lanjut/${f.no}`} className="p-mono tl-no" style={{ fontSize: 12 }} onClick={(e) => e.stopPropagation()}>{f.no}</Link></td>
                      <td><Link to={`/tindak-lanjut/${f.no}`} className="ttl tl-act2" onClick={(e) => e.stopPropagation()}>{f.action}</Link></td>
                      <td><SourceCell f={f} link={!skk} /></td>
                      {skk ? (
                        <>
                          <td><StatusCell f={f} me={me} skk /></td>
                          <td>{f.status === 'selesai' && f.finishedAt ? formatDate(f.finishedAt) : '—'}</td>
                          <td style={{ paddingRight: 20 }}>{f.status === 'selesai' ? (isOnTime(f) ? 'Tepat waktu' : `Terlambat ${lateAtFinish(f)} hari kerja`) : '—'}</td>
                        </>
                      ) : (
                        <>
                          <td>{f.pic}</td>
                          <td>{f.createdBy}</td>
                          <td>{isFinal(f) ? formatDate(f.dueAt) : <DeadlineMarker f={f} density="table" />}</td>
                          <td style={{ paddingRight: 20 }}><StatusCell f={f} me={me} skk={false} /></td>
                        </>
                      )}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
          {rows.length > 0 && (
            <div className="p-pager" aria-label="Halaman tabel" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '12px 20px', borderTop: '1px solid var(--border-subtle)', gap: 8, flexWrap: 'wrap' }}>
              <span><b>{(cur - 1) * PAGE + 1}–{(cur - 1) * PAGE + shown.length}</b> dari <span data-total>{rows.length}</span> · 25 per halaman</span>
              <span style={{ display: 'flex', gap: 4 }}>
                <button type="button" className="p-pg nav" aria-label="Halaman sebelumnya" aria-disabled={cur <= 1} onClick={() => cur > 1 && setParam('hal', String(cur - 1))}>‹</button>
                <button type="button" className="p-pg on" aria-current="page">{cur}</button>
                <button type="button" className="p-pg nav" aria-label="Halaman berikutnya" aria-disabled={cur >= pages} onClick={() => cur < pages && setParam('hal', String(cur + 1))}>›</button>
              </span>
            </div>
          )}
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
