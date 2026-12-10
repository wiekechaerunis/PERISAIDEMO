// Board: Main, Main-Filter (Pelapor), V11/P21 (Pejabat), P11 (PIC), I31 (SKK), S08–S12 (state daftar) — FR-INS-14, 15
import { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { AppShell } from '@/components/layout/AppShell';
import { Icon } from '@/components/ui/Icon';
import { useDemoStore } from '@/services/mock/store';
import { DEMO_USERS } from '@/lib/rbac';
import { SEV_LABEL } from '@/lib/severity';
import { STATUS_LABEL, type Incident } from '@/services/types';
import { defaultQuick, listLayout, quickFilters, scopedIncidents, taskCount } from '../logic/list';
import { ALL_TIME, draftToPeriod, inRange, isAllTime, listPeriodLabel, periodToDraft, rangeOf, type PeriodDraft } from '../logic/period';
import { usePeriod } from '../logic/usePeriod';
import { useFollowUps } from '@/features/tindak-lanjut/logic/useFollowUps';
import { KerawananTable } from '../components/KerawananTable';
import { IncidentTable } from '../components/list/IncidentTable';
import { EMPTY_FILTERS, FilterPopover, keadaanFilterLabel, type FilterKey, type Filters } from '../components/list/FilterPopover';
import { EmptyCard, FailedCard, LimitedPage, LoadingCard } from '../components/list/ListStates';
import { DeleteDraftDialog } from '../components/detail/DeleteDraftDialog';
import { deleteDraft } from '@/services/mock/workflow';
import { detailOf } from '../components/detail/detailLogic';

const SUBTITLE = {
  // PA-01 (board Main): subjudul sama untuk semua peran KKKS
  insiden: 'Insiden dan kerawanan keamanan di wilayah kerja.',
  skk: 'Insiden di KKKS dalam cakupan Anda.',
  pejabat: 'Laporan insiden organisasi Anda',
  kerawanan: 'Kerawanan: kondisi atau kejadian yang berpotensi menjadi insiden, tanpa kerugian atau korban.',
};

type ListState = 'memuat' | 'kosong' | 'filter-kosong' | 'gagal' | 'terbatas';
const STATES: ListState[] = ['memuat', 'kosong', 'filter-kosong', 'gagal', 'terbatas'];

/** Halaman daftar. `?state=memuat|kosong|filter-kosong|gagal|terbatas` menampilkan state S08–S12. */
export function IncidentListPage() {
  const [params] = useSearchParams();
  const raw = params.get('state');
  const state = STATES.find((s) => s === raw) ?? null;
  return <ListBody key={state ?? ''} state={state} />;
}

function ListBody({ state }: { state: ListState | null }) {
  const role = useDemoStore((s) => s.role);
  const allIncidents = useDemoStore((s) => s.incidents);
  const followUps = useFollowUps();
  const kerawanan = useDemoStore((s) => s.kerawanan);
  const [params, setParams] = useSearchParams();
  const tab = params.get('tab') === 'kerawanan' ? 'kerawanan' : 'insiden';
  const me = DEMO_USERS[role].name;
  const isSkkRole = DEMO_USERS[role].org === 'skk';

  const [qState, setQState] = useState<{ role: string; key: string } | null>(null);
  const [filterOpen, setFilterOpen] = useState(false);
  const [delNo, setDelNo] = useState<string | null>(null);
  const [toast, setToast] = useState<string | null>(null);
  // S10: contoh pencarian "kebakaran" + Keparahan: Kritis + Status: Ditutup
  // INS-10 FR-ANI-99: filter bisa dibawa lewat URL (?keadaan=darurat,krisis&keparahan=…&status=…&kategori=…&wk=…&q=…)
  const [f, setF] = useState<Filters>(() => (state === 'filter-kosong' ? { ...EMPTY_FILTERS, sev: ['kritis'], st: ['ditutup'] } : filtersFromUrl(params)));
  const [search, setSearch] = useState(state === 'filter-kosong' ? 'kebakaran' : (params.get('q') ?? ''));
  useEffect(() => {
    if (state) return;
    setParams((p) => filtersToUrl(p, f, search), { replace: true });
  }, [f, search, state, setParams]);
  // Periode kejadian: yang diterapkan ada di URL; isian panel (draf) baru berlaku saat "Tampilkan n insiden".
  const { period, now, today, setPeriod } = usePeriod();
  const [draft, setDraft] = useState<PeriodDraft>(() => periodToDraft(period));

  // Semua insiden dalam cakupan peran (tanpa batas waktu); periode memotongnya.
  const scoped = useMemo(() => scopedIncidents(allIncidents, role), [allIncidents, role]);
  const range = rangeOf(period, now);
  const base = scoped.filter((r) => inRange(r.occurredAt, range));
  const quicks = quickFilters(role);
  const q = qState && qState.role === role && quicks.some((d) => d.key === qState.key) ? qState.key : defaultQuick(role);
  const quick = quicks.find((d) => d.key === q) ?? quicks[0];
  const layout = listLayout(role, scoped);

  const picMatch = (r: Incident) =>
    f.pic.length === 0 ||
    f.pic.some((p) => (p === 'Saya' ? r.pic === me : p === 'Belum ada PIC' ? r.pic === null : r.pic === p));
  const flagMatch = (r: Incident) =>
    f.flags.every((x) => (x === 'Lewat tenggat' ? r.late : x === 'Dieskalasi' ? r.escalated : r.possibleDuplicate));
  const text = search.trim().toLowerCase();
  // Tautan Upaya & mitigasi di Dashboard (jalur demo 11 Des D0-2): ?nomor= berisi nomor insiden yang sama dengan rincian kartu
  const nomorQ = params.get('nomor');
  const nomorSet = nomorQ ? new Set(nomorQ.split(',').map((x) => x.trim()).filter(Boolean)) : null;
  const matches = (r: Incident) =>
      (!nomorSet || nomorSet.has(r.no)) &&
      quick.test(r) &&
      (f.kd.length === 0 || f.kd.includes(r.keadaan && !r.keadaanBerakhir ? r.keadaan : 'tanpa')) &&
      (f.sev.length === 0 || (r.severity !== null && f.sev.includes(r.severity))) &&
      (f.st.length === 0 || f.st.includes(r.status)) &&
      (f.kat.length === 0 || f.kat.includes(r.category)) &&
      (f.wk.length === 0 || f.wk.includes(r.wk)) &&
      picMatch(r) &&
      flagMatch(r) &&
      (!text || [r.no, r.title, r.category, r.location, r.area, r.org].some((x) => x.toLowerCase().includes(text)));
  const rows = base.filter(matches);
  // Angka tombol Tampilkan: dihitung langsung dengan periode di panel (draf)
  const draftPeriod = draftToPeriod(draft, today);
  const draftRange = draftPeriod ? rangeOf(draftPeriod, now) : range;
  const previewCount = scoped.filter((r) => inRange(r.occurredAt, draftRange) && matches(r)).length;

  const dropNomor = () => setParams((p) => { const n = new URLSearchParams(p); n.delete('nomor'); return n; }, { replace: true });
  const toggle = (key: FilterKey, v: string) => {
    if ((key as string) === 'nomor') { dropNomor(); return; }
    setF((p) => ({ ...p, [key]: p[key].includes(v) ? p[key].filter((x) => x !== v) : [...p[key], v] }));
  };
  const applied = [
    ...f.pic.map((l) => ({ label: 'PIC: ' + l, key: 'pic' as FilterKey, v: l })),
    ...f.st.map((l) => ({ label: 'Status: ' + STATUS_LABEL[l as Incident['status']], key: 'st' as FilterKey, v: l })),
    ...f.kd.map((l) => ({ label: 'Keadaan: ' + keadaanFilterLabel(l), key: 'kd' as FilterKey, v: l })),
    ...f.sev.map((l) => ({ label: 'Keparahan: ' + SEV_LABEL[l as keyof typeof SEV_LABEL], key: 'sev' as FilterKey, v: l })),
    ...f.flags.map((l) => ({ label: l, key: 'flags' as FilterKey, v: l })),
    ...f.kat.map((l) => ({ label: 'Kategori: ' + l, key: 'kat' as FilterKey, v: l })),
    ...f.wk.map((l) => ({ label: 'WK: ' + l, key: 'wk' as FilterKey, v: l })),
    ...(nomorSet ? [{ label: `Dari Dashboard: ${nomorSet.size} insiden`, key: 'nomor' as FilterKey, v: '' }] : []),
  ];
  const periodOn = !isAllTime(period);
  const activeCount = applied.length + (periodOn ? 1 : 0);
  const draftOn = draft.choice !== 'all';
  const openFilter = () => {
    if (!filterOpen) setDraft(periodToDraft(period));
    setFilterOpen(!filterOpen);
  };
  const applyFilter = () => {
    if (draftPeriod) setPeriod(draftPeriod);
    setFilterOpen(false);
  };
  const clearAll = () => {
    if (nomorSet) dropNomor();
    setF(EMPTY_FILTERS);
    setQState({ role, key: 'all' });
    setSearch('');
    setDraft(periodToDraft(ALL_TIME));
    if (periodOn) setPeriod(ALL_TIME);
    setFilterOpen(false);
  };
  const retry = () => setParams({}, { replace: true });
  const delInc = delNo ? allIncidents.find((x) => x.no === delNo) : undefined;
  const doDelete = () => {
    if (!delInc) return;
    const r = useDemoStore.getState().decide((s) => deleteDraft(s, delInc.no, me));
    setDelNo(null);
    setToast(r.ok ? 'Draf dihapus.' : r.reason);
  };

  const tasks = taskCount(allIncidents, role, followUps);
  if (state === 'terbatas') return <LimitedPage role={role} taskCount={tasks} />;

  // Paritas D-5 (board V11): subjudul Pejabat Berwenang
  const subtitle = isSkkRole ? SUBTITLE.skk : role === 'pejabat' ? SUBTITLE.pejabat : SUBTITLE.insiden;
  const tabs = [
    // Hitungan tab halaman = total dalam cakupan; hitungan pintasan (segmen) di bawah mengikuti periode.
    { to: '/insiden', label: 'Insiden', count: scoped.length, on: tab === 'insiden' },
    { to: '/insiden?tab=kerawanan', label: 'Kerawanan', count: kerawanan.length, on: tab === 'kerawanan' },
  ];

  // S08, S09, S11: header tanpa tab; S09 tanpa tombol di header (tombol ada di isi)
  if (state === 'memuat' || state === 'kosong' || state === 'gagal') {
    return (
      <AppShell
        nav="insiden"
        title="Insiden"
        subtitle={subtitle}
        action={{ to: '/insiden/baru', label: 'Buat laporan' }}
      >
        {state === 'memuat' ? <LoadingCard /> : state === 'kosong' ? <EmptyCard role={role} /> : <FailedCard onRetry={retry} />}
      </AppShell>
    );
  }

  const staticTitle = role === 'pejabat' || role === 'pic' || role === 'pic-tl';
  const listTitle = staticTitle ? 'Insiden' : q === 'all' ? 'Semua insiden' : quick.label;
  const hasFilter = activeCount > 0 || text !== '';
  const emptyTxt =
    q === 'act'
      ? 'Tidak ada yang perlu Anda tindak lanjuti.'
      : q === 'pic'
        ? 'Tidak ada insiden yang Anda tangani.'
        : 'Tidak ada insiden yang cocok dengan filter.';
  const placeholder = isSkkRole ? 'Cari nomor, judul, atau KKKS' : 'Cari nomor, judul, atau patokan';
  const nothingAtAll = scoped.length === 0;

  return (
    <AppShell
      nav="insiden"
      title="Insiden"
      subtitle={tab === 'kerawanan' ? SUBTITLE.kerawanan : subtitle}
      tabs={tabs}
      tabsLabel="Insiden dan kerawanan"
      action={tab === 'kerawanan' ? { to: '/insiden/baru?jenis=kerawanan', label: 'Catat kerawanan' } : { to: '/insiden/baru', label: 'Buat laporan' }}
    >
      {tab === 'kerawanan' ? (
        <KerawananTable />
      ) : nothingAtAll ? (
        <EmptyCard role={role} />
      ) : (
        <section className="p-card" style={{ padding: 0, overflow: 'visible' }}>
          <div className="p-toolbar" style={{ justifyContent: 'space-between' }}>
            <h2 className="p-h2">{listTitle}</h2>
            <div style={{ display: 'flex', gap: 8, alignItems: 'center', position: 'relative' }}>
              <label className="p-input" style={{ width: layout === 'pelapor' ? 300 : 280, height: 36 }}>
                <Icon name="search" size={16} style={{ color: 'var(--ink-muted)' }} />
                <input
                  className="ph"
                  aria-label={placeholder}
                  placeholder={placeholder}
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  style={{ flex: 1, border: 0, outline: 0, background: 'none', font: 'inherit' }}
                />
              </label>
              <button
                type="button"
                className="p-btn p-btn-secondary p-btn-sm"
                aria-expanded={filterOpen}
                onClick={openFilter}
              >
                <Icon name="filter" size={16} />
                Filter
                {activeCount > 0 && (
                  <span className="p-count" style={{ background: 'var(--action)', color: 'var(--on-action)' }}>
                    {activeCount}
                  </span>
                )}
              </button>
              {filterOpen && (
                <FilterPopover
                  f={f}
                  count={applied.length + (draftOn ? 1 : 0)}
                  rowCount={previewCount}
                  toggle={toggle}
                  onClear={clearAll}
                  onApply={applyFilter}
                  period={draft}
                  onPeriodChange={setDraft}
                  periodOk={!!draftPeriod}
                  now={now}
                />
              )}
            </div>
          </div>
          <div className="lk-quick">
            <div className="p-qf" role="radiogroup" aria-label="Pintasan">
              {quicks.map((d) => {
                const n = d.key === 'all' ? null : base.filter(d.test).length;
                return (
                  <button key={d.key} type="button" role="radio" aria-checked={q === d.key} onClick={() => setQState({ role, key: d.key })}>
                    {d.label}
                    {n !== null && <span className="c">{n}</span>}
                  </button>
                );
              })}
            </div>
          </div>
          {activeCount > 0 && (
            <div className="lk-applied">
              {periodOn && (
                <button
                  type="button"
                  className="p-chip"
                  aria-pressed="true"
                  aria-label={`Hapus filter Periode: ${listPeriodLabel(period)}`}
                  onClick={() => {
                    setPeriod(ALL_TIME);
                    setDraft(periodToDraft(ALL_TIME));
                  }}
                >
                  Periode: {listPeriodLabel(period)}
                  <Icon name="close" size={14} />
                </button>
              )}
              {applied.map((a) => (
                <button key={a.key + a.v} type="button" className="p-chip" aria-pressed="true" onClick={() => toggle(a.key, a.v)}>
                  {a.label}
                  <Icon name="close" size={14} />
                </button>
              ))}
              <button type="button" className="p-link" onClick={clearAll}>
                Hapus semua
              </button>
            </div>
          )}
          {rows.length > 0 ? (
            <>
              <IncidentTable
                rows={rows} layout={layout} role={role} me={me} showAction={layout === 'pelapor' && (q === 'act' || q === 'all')}
                onRowAction={(r, it) => it.action === 'hapus-draf' && setDelNo(r.no)}
              />
              {layout === 'pelapor' ? (
                <div
                  className="p-pager"
                  style={{
                    display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '12px 16px',
                    borderTop: '1px solid var(--border-subtle)', fontSize: 12, color: 'var(--ink-muted)',
                  }}
                >
                  <span>
                    {rows.length} dari {scoped.length} insiden
                  </span>
                  <span style={{ display: 'flex', gap: 4 }}>
                    <span className="p-pg on" aria-current="page">
                      1
                    </span>
                  </span>
                </div>
              ) : layout === 'skk' ? (
                <div
                  style={{
                    display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '12px 16px',
                    borderTop: '1px solid var(--border-subtle)', fontSize: 12, color: 'var(--ink-muted)',
                  }}
                >
                  <span>{rows.length} insiden</span>
                  <span className="p-pg on" aria-current="page">
                    1
                  </span>
                </div>
              ) : (
                <div style={{ padding: '12px 16px', borderTop: '1px solid var(--border-subtle)', fontSize: 12, color: 'var(--ink-muted)' }}>
                  {rows.length} insiden
                </div>
              )}
            </>
          ) : (
            <div className="lk-es">
              <svg className="il" viewBox="0 0 96 72" width="96" height="72" aria-hidden="true">
                <rect className="pa ln" x="16" y="10" width="52" height="52" rx="6" />
                <path className="ln" d="M28 26h28M28 36h20" />
                <circle className="ac ln" cx="68" cy="50" r="12" />
                <path className="ln" d="M64 50h8" />
              </svg>
              <b>{emptyTxt}</b>
              <button type="button" className="p-btn p-btn-secondary p-btn-sm" onClick={clearAll}>
                {hasFilter ? 'Hapus filter' : 'Lihat semua insiden'}
              </button>
            </div>
          )}
        </section>
      )}
      {delInc && (
        <DeleteDraftDialog
          no={delInc.no} title={delInc.title} files={detailOf(delInc).attachments.length}
          onCancel={() => setDelNo(null)} onConfirm={doDelete}
        />
      )}
      {toast && (
        <div style={{ position: 'fixed', right: 24, bottom: 24, zIndex: 120 }}>
          <div className="p-toast" role="status">
            <span className="ti"><Icon name="check" size={14} /></span>
            {toast}
            <button type="button" className="p-ibtn ghost" style={{ width: 28, height: 28 }} aria-label="Tutup notifikasi" onClick={() => setToast(null)}>
              <Icon name="close" size={15} />
            </button>
          </div>
        </div>
      )}
    </AppShell>
  );
}

const URL_KEYS: [keyof Filters, string][] = [['kd', 'keadaan'], ['sev', 'keparahan'], ['st', 'status'], ['kat', 'kategori'], ['wk', 'wk'], ['pic', 'pic'], ['flags', 'lainnya']];
/** Filter dari URL (tautan Dashboard, FR-ANI-99). Nilai dipisah koma. */
export function filtersFromUrl(p: URLSearchParams): Filters {
  const out: Filters = { ...EMPTY_FILTERS };
  for (const [k, q] of URL_KEYS) {
    const v = p.get(q);
    if (v) out[k] = v.split(',').map((x) => x.trim()).filter(Boolean);
  }
  return out;
}
/** Tulis filter aktif ke URL; parameter lain (tab, periode) tetap. */
export function filtersToUrl(p: URLSearchParams, f: Filters, search: string): URLSearchParams {
  const n = new URLSearchParams(p);
  for (const [k, q] of URL_KEYS) {
    if (f[k].length) n.set(q, f[k].join(','));
    else n.delete(q);
  }
  if (search.trim()) n.set('q', search.trim());
  else n.delete('q');
  return n;
}
