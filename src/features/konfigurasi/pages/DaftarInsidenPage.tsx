// Konfigurasi › Insiden › Kategori & jenis insiden dan Penyebab & faktor pendukung (paritas B-6; KIN-02 FR-KIN-19..26/50..56; board
// CFG-KategoriJenis + varian, CFG-PenyebabFaktor + varian). Tab Daftar | Riwayat perubahan; tambah, ganti nama, nonaktifkan, hapus
// (bila belum dipakai), atur urutan kategori (seret atau naik/turun, Lainnya selalu terakhir), tambah jenis. Daftar disimpan di store
// (`config.daftar`); form lapor, filter Daftar insiden, Analitik, dan form penutupan membaca daftar yang sama (daftarSync.ts).
import { useState, type ReactNode } from 'react';
import { useDemoStore } from '@/services/mock/store';
import { DEMO_USERS } from '@/lib/rbac';
import { demoNow } from '@/services/mock/clock';
import { Modal } from '@/features/insiden/components/review/ReviewDialogs';
import type { Incident } from '@/services/types';
import { AdminGate, ChildShell } from '../components/ConfigShell';
import { RoBanner, useCfgAccess } from '../components/ConfigPage';
import { Ic, P_INFO } from '../components/Ic';
import {
  LAINNYA, LIST_TITLE, MAX_NAMA, addItem, daftarOf, findItem, liveUse, namaError, nextCode, removeItem, renameInIncidents,
  renameInKerawanan, renameItem, reorderKategori, setActive, splitWib, usedDeep, usedOf,
  type DaftarItem, type DaftarKind, type DaftarLog, type DaftarResult, type DaftarState,
} from '../logic/daftar';

const P_EDIT = 'M12 20h9M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4z';
const P_TRASH = 'M3 6h18M8 6V4h8v2M19 6l-1 14H6L5 6';
const P_CHEV = 'm6 9 6 6 6-6';
const P_UP = 'm18 15-6-6-6 6';
const P_PLUS = 'M12 5v14M5 12h14';
const P_GRIP = 'M9 5h.01M9 12h.01M9 19h.01M15 5h.01M15 12h.01M15 19h.01';

type Dlg =
  | { t: 'tambah'; kind: DaftarKind; parent?: string }
  | { t: 'ganti' | 'non' | 'hapus'; kind: DaftarKind; code: string }
  | null;

export function DaftarInsidenPage({ kind }: { kind: 'kategori' | 'penyebab' }) {
  return <AdminGate><DaftarBody page={kind} /></AdminGate>;
}

const NOUN: Record<DaftarKind, string> = { kategori: 'kategori', penyebab: 'penyebab', faktor: 'faktor' };

function DaftarBody({ page }: { page: 'kategori' | 'penyebab' }) {
  const config = useDemoStore((s) => s.config);
  const incidents = useDemoStore((s) => s.incidents);
  const role = useDemoStore((s) => s.role);
  const ro = useCfgAccess() !== 'edit';
  const d = daftarOf(config);
  const [tab, setTab] = useState<'daftar' | 'riwayat'>('daftar');
  const [dlg, setDlg] = useState<Dlg>(null);
  const [nama, setNama] = useState('');
  const [err, setErr] = useState<string | null>(null);
  const [urut, setUrut] = useState<string[] | null>(null);
  const [moved, setMoved] = useState<Record<string, number>>({});
  const [exp, setExp] = useState<Record<string, boolean>>({ KI03: true });
  const [drag, setDrag] = useState<string | null>(null);
  const u = DEMO_USERS[role];
  const actor = { name: u.name, role: u.roleLabel };

  const commit = (r: DaftarResult, extra?: (s: { incidents: Incident[]; kerawanan: import('@/services/types').Kerawanan[] }) => object) => {
    if (!r.ok) { setErr(r.err); return false; }
    useDemoStore.setState((s) => ({ config: { ...s.config, daftar: r.d }, ...(extra ? extra(s) : {}) }));
    setDlg(null); setErr(null); setNama('');
    return true;
  };
  const open = (x: Dlg, initial = '') => { setDlg(x); setNama(initial); setErr(null); };
  const parentOf = (kind: DaftarKind, code: string) => findItem(d, kind, code)?.parent;
  const usedCode = (kind: DaftarKind, code: string) => {
    const f = findItem(d, kind, code);
    if (!f) return 0;
    return f.parent ? usedOf(f.item, incidents, kind, f.parent.name) : usedDeep(f.item, incidents, kind);
  };

  const go = (t: 'daftar' | 'riwayat') => (e: React.MouseEvent) => { e.preventDefault(); setTab(t); setUrut(null); };
  const tabs = (
    <nav className="p-tabs" role="tablist" aria-label="Daftar dan riwayat perubahan">
      <a href="#" role="tab" aria-selected={tab === 'daftar'} aria-current={tab === 'daftar' ? 'page' : undefined} onClick={go('daftar')}>Daftar</a>
      <a href="#" role="tab" aria-selected={tab === 'riwayat'} aria-current={tab === 'riwayat' ? 'page' : undefined} onClick={go('riwayat')}>Riwayat perubahan</a>
    </nav>
  );

  // ─── aksi baris ───
  const toggle = (kind: DaftarKind, it: DaftarItem, isJenis: boolean) => {
    if (it.active && !isJenis) { open({ t: 'non', kind, code: it.code }); return; }
    commit(setActive(d, kind, it.code, !it.active, actor, demoNow()));
  };
  const Acts = ({ kind, it, isJenis }: { kind: DaftarKind; it: DaftarItem; isJenis: boolean }) => {
    if (ro || it.name === LAINNYA) return null;
    const used = isJenis ? usedOf(it, incidents, kind, parentOf(kind, it.code)?.name) : usedDeep(it, incidents, kind);
    return (
      <span style={{ display: 'inline-flex', gap: 4 }}>
        <button type="button" className="p-ibtn ghost" aria-label={`Ganti nama ${it.name}`} title="Ganti nama" onClick={() => open({ t: 'ganti', kind, code: it.code }, it.name)}><Ic d={P_EDIT} size={16} /></button>
        {used === 0 && <button type="button" className="p-ibtn ghost" aria-label={`Hapus ${it.name}`} title="Hapus" style={{ color: 'var(--status-danger-ink, #B42318)' }} onClick={() => open({ t: 'hapus', kind, code: it.code })}><Ic d={P_TRASH} size={16} /></button>}
      </span>
    );
  };
  const Switch = ({ kind, it, isJenis }: { kind: DaftarKind; it: DaftarItem; isJenis: boolean }) => (
    <button type="button" className="kj-sw" role="switch" aria-checked={it.active} aria-label={`Status ${it.name}`} disabled={ro || it.name === LAINNYA}
      onClick={() => toggle(kind, it, isJenis)}>
      <span className={'p-switch' + (it.active ? ' on' : '')}></span>{it.active ? 'Aktif' : 'Nonaktif'}
    </button>
  );
  const When = ({ it }: { it: DaftarItem }) => { const w = splitWib(it.at); return <><span style={{ display: 'block', whiteSpace: 'nowrap' }}>{w.d}</span><span className="sub" style={{ display: 'block' }}>{it.by}</span></>; };

  // ─── isi ───
  const kategoriTable = () => (
    <table className="p-table lk-tbl kj-t" style={{ width: '100%' }}>
      <thead><tr><th style={{ paddingLeft: 20, width: 120 }}>Kode</th><th>Nama</th><th style={{ width: 130 }}>Jenis</th><th style={{ width: 130 }}>Status</th><th style={{ width: 110 }}>Dipakai di</th><th style={{ width: 130 }}>Terakhir diubah</th><th style={{ paddingRight: 20, width: 88 }}><span className="sr-only" style={{ position: 'absolute', width: 1, height: 1, overflow: 'hidden' }}>Aksi</span></th></tr></thead>
      <tbody>
        {d.kategori.flatMap((k) => {
          const fixed = k.name === LAINNYA;
          const jen = k.jenis ?? [];
          const o = !!exp[k.code];
          const rows: ReactNode[] = [
            <tr key={k.code} className={k.active ? '' : 'off'}>
              <td style={{ paddingLeft: 20 }}><span className="kj-code">{k.code}</span></td>
              <td><span className="kj-n">{k.name}</span>{fixed && <span className="p-cap" style={{ display: 'block' }}>Pelapor mengisi keterangan bebas · selalu terakhir</span>}</td>
              <td>
                {jen.length > 0 ? (
                  <button type="button" className="kj-tg" aria-expanded={o} onClick={() => setExp((e) => ({ ...e, [k.code]: !o }))}>
                    {jen.length} jenis
                    <svg className="p-ic" viewBox="0 0 24 24" aria-hidden="true" style={{ width: 14, height: 14, transform: `rotate(${o ? '0deg' : '-90deg'})` }}><path d={P_CHEV} /></svg>
                  </button>
                ) : !ro && !fixed ? (
                  <button type="button" className="kj-add" onClick={() => open({ t: 'tambah', kind: 'kategori', parent: k.code })}><Ic d={P_PLUS} size={14} />Tambah jenis</button>
                ) : <span className="p-cap">–</span>}
              </td>
              <td><Switch kind="kategori" it={k} isJenis={false} /></td>
              <td>{usedOf(k, incidents, 'kategori')} insiden</td>
              <td><When it={k} /></td>
              <td style={{ paddingRight: 20 }}><Acts kind="kategori" it={k} isJenis={false} /></td>
            </tr>,
          ];
          if (o) {
            jen.forEach((j) => rows.push(
              <tr key={j.code} className={'jen' + (j.active ? '' : ' off')}>
                <td style={{ paddingLeft: 20, whiteSpace: 'nowrap' }}><span className="kj-in"></span><span className="kj-code">{j.code}</span></td>
                <td><span className="kj-in"></span><span className="kj-n">{j.name}</span></td>
                <td></td>
                <td><Switch kind="kategori" it={j} isJenis /></td>
                <td>{usedOf(j, incidents, 'kategori', k.name)} insiden</td>
                <td><When it={j} /></td>
                <td style={{ paddingRight: 20 }}><Acts kind="kategori" it={j} isJenis /></td>
              </tr>,
            ));
            if (!ro) rows.push(
              <tr key={k.code + '-add'} className="jen">
                <td></td>
                <td colSpan={6}><span className="kj-in"></span><button type="button" className="kj-add" onClick={() => open({ t: 'tambah', kind: 'kategori', parent: k.code })}><Ic d={P_PLUS} size={14} />Tambah jenis {k.name}</button></td>
              </tr>,
            );
          }
          return rows;
        })}
      </tbody>
    </table>
  );

  const orig = d.kategori.map((k) => k.code);
  const move = (code: string, to: number) => {
    if (!urut) return;
    const last = urut.length - 1; // Lainnya selalu terakhir
    const from = urut.indexOf(code);
    const dest = Math.max(0, Math.min(to, urut[last] && findItem(d, 'kategori', urut[last])?.item.name === LAINNYA ? last - 1 : last));
    if (from < 0 || from === dest) return;
    const o = urut.slice();
    o.splice(from, 1);
    o.splice(dest, 0, code);
    setUrut(o);
    setMoved((m) => (m[code] ? m : { ...m, [code]: orig.indexOf(code) + 1 }));
  };
  const nMoved = urut && urut.join() !== orig.join() ? Object.keys(moved).filter((c) => urut.indexOf(c) !== orig.indexOf(c)).length : 0;
  const urutTable = () => (
    <>
      <table className="p-table lk-tbl kj-t" style={{ width: '100%' }}>
        <thead><tr><th style={{ paddingLeft: 12, width: 48 }}><span style={{ position: 'absolute', width: 1, height: 1, overflow: 'hidden' }}>Pegangan</span></th><th style={{ width: 72 }}>Urutan</th><th style={{ width: 96 }}>Kode</th><th>Nama</th><th>Jenis</th><th style={{ paddingRight: 20, width: 96 }}><span style={{ position: 'absolute', width: 1, height: 1, overflow: 'hidden' }}>Pindah</span></th></tr></thead>
        <tbody>
          {urut!.map((c, i) => {
            const k = findItem(d, 'kategori', c)!.item;
            const fixed = k.name === LAINNYA;
            const mv = moved[c] && urut!.indexOf(c) !== orig.indexOf(c);
            return (
              <tr key={c} className={(mv ? 'jen' : '') + (drag === c ? ' drag' : '')} draggable={!fixed}
                onDragStart={(e) => { setDrag(c); e.dataTransfer.effectAllowed = 'move'; e.dataTransfer.setData('text/plain', c); }}
                onDragEnd={() => setDrag(null)} onDragOver={(e) => { if (drag && !fixed) e.preventDefault(); }}
                onDrop={(e) => { e.preventDefault(); if (drag) move(drag, i); setDrag(null); }}>
                <td style={{ paddingLeft: 12 }}>{!fixed && <span className="kj-hd" aria-hidden="true"><Ic d={P_GRIP} size={16} /></span>}</td>
                <td><span className="kj-code">{i + 1}</span></td>
                <td><span className="kj-code">{c}</span></td>
                <td>
                  <span className="kj-n">{k.name}</span>
                  {mv && <span className="p-cap" style={{ display: 'block' }}>dipindah dari urutan {moved[c]}</span>}
                  {fixed && <span className="p-cap" style={{ display: 'block' }}>Selalu terakhir</span>}
                </td>
                <td><span className="p-cap">{(k.jenis ?? []).length ? (k.jenis ?? []).map((j) => j.name).join(', ') : '–'}</span></td>
                <td style={{ paddingRight: 20 }}>
                  {!fixed && (
                    <span className="kj-mv">
                      <button type="button" className="p-ibtn" aria-label={`Naikkan ${k.name}`} disabled={i === 0} onClick={() => move(c, i - 1)}><Ic d={P_UP} size={16} /></button>
                      <button type="button" className="p-ibtn" aria-label={`Turunkan ${k.name}`} onClick={() => move(c, i + 1)}><Ic d={P_CHEV} size={16} /></button>
                    </span>
                  )}
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
      <div style={{ padding: '12px 20px' }}><span className="p-cap">Seret lewat pegangan di kiri, atau pakai tombol naik dan turun. Urutan berlaku di form lapor, koreksi Pemeriksaan, filter daftar, Analitik, dan ekspor untuk semua KKKS. Jenis diurutkan di dalam kategorinya.</span></div>
    </>
  );

  const pilihanTable = (kind: 'penyebab' | 'faktor') => {
    const list = d[kind].slice().sort((a, b) => Number(a.name === LAINNYA) - Number(b.name === LAINNYA) || a.name.localeCompare(b.name, 'id'));
    return (
      <section className="p-card" style={{ padding: 0, overflow: 'hidden' }}>
        <div className="p-toolbar" style={{ padding: '16px 20px 12px' }}>
          <div style={{ flex: 1 }}>
            <h2 className="p-h2">{LIST_TITLE[kind]}</h2>
            <span className="p-cap">{kind === 'penyebab' ? `PIC memilih satu · ${list.length} penyebab` : `PIC boleh memilih lebih dari satu · ${list.length} faktor`}</span>
          </div>
          {!ro && <button type="button" className="p-btn p-btn-primary p-btn-sm" onClick={() => open({ t: 'tambah', kind })}><Ic d={P_PLUS} size={16} />{kind === 'penyebab' ? 'Tambah penyebab' : 'Tambah faktor'}</button>}
        </div>
        <table className="p-table lk-tbl kj-t" style={{ width: '100%' }}>
          <thead><tr><th style={{ paddingLeft: 20, width: 120 }}>Kode</th><th>Nama</th><th style={{ width: 130 }}>Status</th><th style={{ width: 110 }}>Dipakai di</th><th style={{ width: 130 }}>Terakhir diubah</th><th style={{ paddingRight: 20, width: 88 }}><span style={{ position: 'absolute', width: 1, height: 1, overflow: 'hidden' }}>Aksi</span></th></tr></thead>
          <tbody>
            {list.map((it) => (
              <tr key={it.code} className={it.active ? '' : 'off'}>
                <td style={{ paddingLeft: 20 }}><span className="kj-code">{it.code}</span></td>
                <td><span className="kj-n">{it.name}</span></td>
                <td><Switch kind={kind} it={it} isJenis={false} /></td>
                <td>{usedOf(it, incidents, kind)} insiden</td>
                <td><When it={it} /></td>
                <td style={{ paddingRight: 20 }}><Acts kind={kind} it={it} isJenis={false} /></td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>
    );
  };

  const riwayat = (rows: DaftarLog[]) => (
    <section className="p-card" style={{ padding: 0, overflow: 'hidden' }}>
      <div className="p-toolbar" style={{ padding: '16px 20px 12px' }}>
        <div style={{ flex: 1 }}>
          <h2 className="p-h2">Riwayat perubahan</h2>
          <span className="p-cap">{page === 'kategori' ? 'Tambah, ganti nama, nonaktifkan, aktifkan kembali, dan hapus. Tercatat juga di Jejak audit.' : 'Tambah, ganti nama, nonaktifkan, aktifkan kembali, dan hapus di kedua daftar. Tercatat juga di Jejak audit.'}</span>
        </div>
      </div>
      <table className="p-table lk-tbl" style={{ width: '100%' }}>
        <thead><tr><th style={{ paddingLeft: 20, width: 140 }}>Waktu</th><th style={{ width: 180 }}>Pelaku</th><th>Perubahan</th><th style={{ paddingRight: 20, width: 240 }}>{page === 'kategori' ? 'Kategori atau jenis' : 'Pilihan'}</th></tr></thead>
        <tbody>
          {rows.map((h, i) => {
            const w = splitWib(h.at);
            return (
              <tr key={i}>
                <td style={{ paddingLeft: 20 }}><span style={{ display: 'block' }}>{w.d}</span><span className="sub" style={{ display: 'block' }}>{w.tm}</span></td>
                <td><span style={{ display: 'block' }}>{h.by}</span><span className="sub" style={{ display: 'block' }}>{h.role}</span></td>
                <td>{h.t}</td>
                <td style={{ paddingRight: 20 }}><span className="kj-code">{h.code}</span> <span>{h.obj}</span>{h.list && <span className="sub" style={{ display: 'block' }}>{h.list}</span>}</td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </section>
  );

  const title = page === 'kategori' ? 'Kategori & jenis insiden' : 'Penyebab & faktor pendukung';
  return (
    <ChildShell title={title} tabs={tabs} mainStyle={urut ? { paddingBottom: 0 } : undefined}>
      {tab === 'daftar' ? (
        <>
          <div className="p-note" style={{ alignItems: 'center' }}>
            <Ic d={P_INFO} size={16} />
            {page === 'kategori' ? (
              <span>Kategori dan jenis ini berlaku untuk semua KKKS. Nama baru langsung tampil di semua insiden dan kodenya tetap. Kategori atau jenis nonaktif tidak tampil di laporan baru; insiden yang sudah diajukan tetap menampilkannya.</span>
            ) : (
              <span>Dipilih PIC di form penutupan insiden. Nama yang sama tidak boleh ada di kedua daftar. <span className="p-tag t-caution" style={{ marginLeft: 6 }}>Isi daftar = contoh, menunggu keputusan</span></span>
            )}
          </div>
          {ro && <RoBanner text="Anda hanya bisa melihat daftar ini. Perubahan dilakukan Admin SKK." />}
          {page === 'kategori' ? (
            d.kategori.length === 0 ? (
              <section className="p-card">
                <div className="lk-es">
                  <b>Belum ada kategori insiden</b>
                  <span className="p-cap">Selama daftar ini kosong, form lapor menampilkan "Kategori insiden belum disiapkan Admin SKK" dan laporan tidak bisa diajukan.</span>
                  {!ro && <button type="button" className="p-btn p-btn-primary" onClick={() => open({ t: 'tambah', kind: 'kategori' })}>Tambah kategori</button>}
                </div>
              </section>
            ) : (
              <section className="p-card" style={{ padding: 0, overflow: 'hidden' }}>
                <div className="p-toolbar" style={{ padding: '16px 20px 12px' }}>
                  <div style={{ flex: 1 }}>
                    <h2 className="p-h2">{urut ? 'Atur urutan kategori' : 'Daftar kategori'}</h2>
                    <span className="p-cap">{urut ? 'Urutan tampil untuk semua KKKS' : `${d.kategori.length} kategori`}</span>
                  </div>
                  {!ro && !urut && (
                    <>
                      <button type="button" className="p-btn p-btn-secondary p-btn-sm" onClick={() => { setUrut(orig); setMoved({}); }}>Atur urutan</button>
                      <button type="button" className="p-btn p-btn-primary p-btn-sm" onClick={() => open({ t: 'tambah', kind: 'kategori' })}><Ic d={P_PLUS} size={16} />Tambah kategori</button>
                    </>
                  )}
                </div>
                {urut ? urutTable() : kategoriTable()}
              </section>
            )
          ) : (
            <div className="lk-stack">
              {pilihanTable('penyebab')}
              {pilihanTable('faktor')}
            </div>
          )}
          {urut && (
            <div className="lk-ffoot" role="region" aria-label="Aksi urutan" style={{ margin: '0 -24px' }}>
              <span className="p-cap">{nMoved ? `${nMoved} kategori dipindah, belum disimpan` : 'Belum ada perubahan urutan'}</span>
              <div style={{ display: 'flex', gap: 8 }}>
                <button type="button" className="p-btn p-btn-secondary" onClick={() => { setUrut(null); setMoved({}); }}>Batal</button>
                <button type="button" className="p-btn p-btn-primary" disabled={!nMoved} style={nMoved ? undefined : { opacity: 0.45 }}
                  onClick={() => { if (commit(reorderKategori(d, urut, actor, demoNow()))) { setUrut(null); setMoved({}); } }}>Simpan urutan</button>
              </div>
            </div>
          )}
        </>
      ) : riwayat(page === 'kategori' ? d.logKategori : d.logPenyebab)}
      {dlg && <Dialog dlg={dlg} d={d} incidents={incidents} nama={nama} setNama={(v) => { setNama(v); setErr(null); }} err={err}
        onClose={() => { setDlg(null); setErr(null); }}
        onSubmit={() => {
          const at = demoNow();
          if (dlg.t === 'tambah') { commit(addItem(d, dlg.kind, nama, actor, at, dlg.parent)); return; }
          const f = findItem(d, dlg.kind, dlg.code);
          if (!f) return;
          const used = usedCode(dlg.kind, dlg.code);
          if (dlg.t === 'ganti') {
            const from = f.item.name;
            const to = nama.trim().replace(/\s+/g, ' ');
            commit(renameItem(d, dlg.kind, dlg.code, nama, used, actor, at), (s) => ({
              incidents: renameInIncidents(s.incidents, dlg.kind, from, to, f.parent?.name),
              ...(dlg.kind === 'kategori' && !f.parent ? { kerawanan: renameInKerawanan(s.kerawanan, from, to) } : {}),
            }));
          } else if (dlg.t === 'non') commit(setActive(d, dlg.kind, dlg.code, false, actor, at));
          else commit(removeItem(d, dlg.kind, dlg.code, used, actor, at));
        }}
        used={dlg.t === 'tambah' ? 0 : usedCode(dlg.kind, dlg.code)} />}
    </ChildShell>
  );
}

function Dialog({ dlg, d, incidents, nama, setNama, err, onClose, onSubmit, used }: {
  dlg: NonNullable<Dlg>; d: DaftarState; incidents: Incident[]; nama: string; setNama: (v: string) => void; err: string | null;
  onClose: () => void; onSubmit: () => void; used: number;
}) {
  const btn = (label: string, cls = 'p-btn-primary') => (
    <><button type="button" className="p-btn p-btn-secondary" onClick={onClose}>Batal</button><button type="button" className={`p-btn ${cls}`} onClick={onSubmit}>{label}</button></>
  );
  const field = (label: string, ph: string, help: string, id: string) => (
    <div className="p-field">
      <label className="p-lbl" htmlFor={id} style={{ color: 'var(--ink)' }}>{label}<span className="p-req">*</span></label>
      <span className={'p-input' + (err ? ' err' : '')}>
        <input id={id} aria-required="true" aria-invalid={err ? true : undefined} placeholder={ph} maxLength={MAX_NAMA} value={nama} autoFocus
          onChange={(e) => setNama(e.target.value)} onKeyDown={(e) => { if (e.key === 'Enter') onSubmit(); }}
          style={{ border: 0, outline: 0, background: 'none', font: 'inherit', color: 'inherit', minWidth: 0, width: '100%' }} />
      </span>
      {err ? <span className="p-help err" role="alert">{err}</span> : <span className="p-help row"><span>{help}</span><span>{nama.length}/{MAX_NAMA}</span></span>}
    </div>
  );
  if (dlg.t === 'tambah') {
    const parent = dlg.parent ? d.kategori.find((k) => k.code === dlg.parent) : undefined;
    const code = nextCode(d, dlg.kind, dlg.parent);
    if (dlg.kind === 'kategori') {
      return (
        <Modal title={parent ? 'Tambah jenis' : 'Tambah kategori'} width={480} onClose={onClose} footer={btn('Simpan')}>
          <span className="p-cap">{parent ? `Kategori: ${parent.name} (${parent.code})` : 'Berlaku untuk semua KKKS'} · kode <span className="kj-code">{code}</span> dibuat otomatis</span>
          {field('Nama', parent ? 'mis. Penggelapan BBM' : 'mis. Penculikan', parent ? '1–100 karakter, unik di dalam kategori ini.' : '1–100 karakter, belum dipakai kategori lain.', 'kj-nama')}
        </Modal>
      );
    }
    return (
      <Modal title={dlg.kind === 'penyebab' ? 'Tambah penyebab utama' : 'Tambah faktor pendukung'} width={480} onClose={onClose} footer={btn('Simpan')}>
        <span className="p-cap">Berlaku untuk semua KKKS</span>
        {field('Nama', dlg.kind === 'penyebab' ? 'mis. Provokasi pihak luar' : 'mis. Patroli tidak rutin', 'Maks. 100 karakter, belum ada di kedua daftar.', 'pf-nama')}
        <dl className="p-kv"><dt>Kode</dt><dd><span className="kj-code">{code}</span></dd></dl>
      </Modal>
    );
  }
  const f = findItem(d, dlg.kind, dlg.code);
  if (!f) return null;
  const isJenis = !!f.parent;
  const noun = isJenis ? 'jenis' : NOUN[dlg.kind];
  if (dlg.t === 'ganti') {
    const live = namaError(d, dlg.kind, nama, { parent: f.parent?.code, self: f.item.code });
    return (
      <Modal title={`Ganti nama ${noun}`} width={480} onClose={onClose} footer={btn('Simpan nama')}>
        <span className="p-cap"><span className="kj-code">{f.item.code}</span> · {f.item.name}</span>
        {field('Nama baru', f.item.name, dlg.kind === 'kategori' ? (isJenis ? '1–100 karakter, unik di dalam kategori ini.' : '1–100 karakter, belum dipakai kategori lain.') : '1–100 karakter, belum dipakai di kedua daftar.', 'kj-gn')}
        {!err && live && nama.trim() !== f.item.name && <span className="p-help err" role="alert">{live}</span>}
        <div className="p-banner"><span>Nama baru tampil di <b>{used} insiden</b>. Kode {f.item.code} tetap.</span></div>
      </Modal>
    );
  }
  if (dlg.t === 'non') {
    const draf = liveUse(incidents, dlg.kind, f.item.name, f.parent?.name, true);
    return (
      <Modal title={`Nonaktifkan ${f.item.name}?`} width={480} onClose={onClose} footer={btn('Nonaktifkan', 'p-btn-danger')}>
        {dlg.kind === 'kategori'
          ? <p style={{ margin: 0 }}>Tidak tampil lagi di form lapor. <b>{draf} draf</b> perlu ganti {noun}; <b>{used} insiden</b> yang sudah diajukan tidak berubah.</p>
          : <p style={{ margin: 0 }}>Tidak tampil lagi di form penutupan. <b>{draf} draf</b> perlu ganti {noun}; <b>{used} insiden</b> yang sudah ditutup tidak berubah.</p>}
        {err && <span className="p-help err" role="alert">{err}</span>}
      </Modal>
    );
  }
  return (
    <Modal title={`Hapus ${f.item.name}?`} width={480} onClose={onClose} footer={btn('Hapus', 'p-btn-danger')}>
      <p style={{ margin: 0 }}>{noun.charAt(0).toUpperCase() + noun.slice(1)} ini belum pernah dipakai. Setelah dihapus, tidak tampil lagi di mana pun.</p>
      {err && <span className="p-help err" role="alert">{err}</span>}
    </Modal>
  );
}
