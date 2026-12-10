// Kerangka halaman detail Konfigurasi Insiden (paritas B-1, board CFG-MatriksKeparahan/CFG-PemeriksaanLaporan/CFG-Tenggat):
// tab Pengaturan | Riwayat di header (tanpa angka), Simpan tidak di header; bar bawah menempel "{n} perubahan belum disimpan" + Batal +
// Simpan; isian diubah disorot (`cf-chg`) + "sebelumnya …"; dialog "Simpan {n} perubahan?" satu baris per perubahan + akibatnya,
// tombol "Periksa lagi" + "Simpan …"; toast teks board. Admin KKKS hanya baca (banner), peran lain tanpa akses (KIN-02 FR-KIN-21..24).
import { useState, type ReactNode } from 'react';
import { useDemoStore } from '@/services/mock/store';
import { formatWibFull } from '@/lib/format';
import type { ConfigChange } from '@/services/types';
import { Modal } from '@/features/insiden/components/review/ReviewDialogs';
import { ChildShell, CfgToast, LimitedConfig, useCfgToast } from './ConfigShell';
import { Ic, P_CHECK, P_INFO, P_WARN } from './Ic';

/** Admin SKK mengubah; Admin KKKS hanya melihat (banner); peran lain tanpa akses. */
export function useCfgAccess(): 'edit' | 'read' | 'none' {
  const role = useDemoStore((s) => s.role);
  return role === 'admin' ? 'edit' : role === 'admin-kkks' ? 'read' : 'none';
}

/** Satu baris dialog simpan: perubahan (tebal) dan akibatnya. */
export interface CfgChange { t: string; w: string }

interface Props {
  title: string;
  /** paragraf pembuka di atas kartu (teks board) */
  intro?: string;
  /** kunci riwayat yang tampil di tab Riwayat */
  historyKeys: ConfigChange['key'][];
  /** `versi` = daftar versi matriks */
  historyMode?: 'riwayat' | 'versi';
  /** kartu Riwayat perubahan juga di bawah kartu terakhir tab Pengaturan (B-1) */
  historyInSettings?: boolean;
  changes: CfgChange[];
  errorCount: number;
  dialogTitle?: string;
  saveLabel?: string;
  /** isi dialog tambahan setelah daftar perubahan (mis. dasar perubahan matriks) */
  dialogBody?: ReactNode;
  /** teks toast setelah simpan */
  toast: string;
  /** keterangan bar bawah saat belum ada perubahan, mis. "Terakhir diubah Sistem · 8 Des 2026, 09:00 WIB" */
  cleanCap: string;
  /** null = tersimpan; string = galat */
  onSave: () => string | null;
  onReset: () => void;
  /** isi tab Pengaturan; `ro` = hanya baca */
  children: (ro: boolean) => ReactNode;
}

export function ConfigPage(p: Props) {
  const access = useCfgAccess();
  const all = useDemoStore((s) => s.config.history);
  const history = (all ?? []).filter((h) => p.historyKeys.includes(h.key));
  const [tab, setTab] = useState<'atur' | 'riwayat'>('atur');
  const [confirm, setConfirm] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  const [toast, setToast] = useCfgToast();
  if (access === 'none') return <LimitedConfig />;
  const ro = access === 'read';
  const n = p.changes.length;
  const canSave = !ro && n > 0 && p.errorCount === 0;
  const save = () => {
    const r = p.onSave();
    if (r) { setErr(r); return; }
    setConfirm(false);
    setErr(null);
    setToast(p.toast);
  };
  const go = (t: 'atur' | 'riwayat') => (e: React.MouseEvent) => { e.preventDefault(); setTab(t); };
  const tabs = (
    <nav className="p-tabs" role="tablist" aria-label="Pengaturan dan riwayat">
      <a href="#" role="tab" aria-selected={tab === 'atur'} aria-current={tab === 'atur' ? 'page' : undefined} onClick={go('atur')}>Pengaturan</a>
      <a href="#" role="tab" aria-selected={tab === 'riwayat'} aria-current={tab === 'riwayat' ? 'page' : undefined} onClick={go('riwayat')}>Riwayat</a>
    </nav>
  );
  const cap = p.errorCount > 0 ? `${p.errorCount} isian perlu diperbaiki sebelum disimpan` : n > 0 ? `${n} perubahan belum disimpan` : p.cleanCap;
  return (
    <ChildShell title={p.title} tabs={tabs} mainStyle={{ paddingBottom: 0 }} outside={<CfgToast msg={toast} bottom={88} />}>
      <div className="lk-stack">
        {p.intro && <span className="p-cap" style={{ marginTop: -4 }}>{p.intro}</span>}
        {ro && <RoBanner text="Hanya Admin SKK yang bisa mengubah nilai ini." />}
        {tab === 'atur' ? (
          <div className="lk-stack">
            {p.children(ro)}
            {p.historyInSettings && <HistoryCard rows={history} mode={p.historyMode} />}
          </div>
        ) : <HistoryCard rows={history} mode={p.historyMode} />}
      </div>
      {!ro && tab === 'atur' && (
        <div className="lk-ffoot" role="region" aria-label="Aksi formulir" style={{ margin: '16px -24px 0' }}>
          <span className="p-cap" role={p.errorCount > 0 ? 'alert' : undefined}>{cap}</span>
          <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
            <button type="button" className="p-btn p-btn-secondary" onClick={p.onReset}>Batal</button>
            <button type="button" className="p-btn p-btn-primary" disabled={!canSave} style={canSave ? undefined : { opacity: 0.45 }} onClick={() => { setErr(null); setConfirm(true); }}>
              <Ic d={P_CHECK} size={16} />Simpan
            </button>
          </div>
        </div>
      )}
      {confirm && (
        <Modal
          title={p.dialogTitle ?? `Simpan ${n} perubahan?`} width={560} onClose={() => setConfirm(false)}
          footer={(
            <>
              <button type="button" className="p-btn p-btn-secondary" onClick={() => setConfirm(false)}>Periksa lagi</button>
              <button type="button" className="p-btn p-btn-primary" onClick={save}><Ic d={P_CHECK} size={16} />{p.saveLabel ?? 'Simpan'}</button>
            </>
          )}
        >
          <ol className="cf-dl" style={{ margin: 0, paddingLeft: 18 }}>
            {p.changes.map((c) => <li key={c.t}><b>{c.t}</b><span>{c.w}</span></li>)}
          </ol>
          {p.dialogBody}
          {err && <span className="p-help err" role="alert"><Ic d={P_WARN} size={14} />{err}</span>}
        </Modal>
      )}
    </ChildShell>
  );
}

/** Banner hanya baca (board `p-banner info`). */
export function RoBanner({ text }: { text: string }) {
  return (
    <div className="p-banner info" role="status" style={{ display: 'flex', gap: 10, alignItems: 'center', padding: '12px 16px', borderRadius: 'var(--radius-md)', background: 'var(--surface-subtle)', color: 'var(--ink)' }}>
      <Ic d={P_INFO} size={16} />
      <span>{text}</span>
    </div>
  );
}

/** Kartu "Riwayat perubahan" (atau "Versi" untuk matriks), linimasa `lk-tl` seperti board. */
function HistoryCard({ rows, mode = 'riwayat' }: { rows: ConfigChange[]; mode?: 'riwayat' | 'versi' }) {
  const who = (h: ConfigChange) => (h.role ? `${h.by}, ${h.role}` : h.by);
  const top = rows.reduce((m, h) => Math.max(m, h.version ?? 0), 0);
  return (
    <section className="p-card" style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
      <h2 className="p-h2">{mode === 'versi' ? 'Versi' : 'Riwayat perubahan'}</h2>
      {rows.length === 0 ? <span className="p-cap">Belum ada perubahan.</span> : (
        <ol className="lk-tl">
          {rows.map((h) => (
            <li key={h.at + h.text}>
              {mode === 'versi' ? (
                <><b>Versi {h.version}{h.version === top ? ' · aktif' : h.version === 1 ? ' · arsip' : ''}</b> · {h.basis ? `${h.basis}: ${h.text}` : h.text}<br />{who(h)} · {formatWibFull(h.at)}</>
              ) : (
                <><b>{h.text}</b> oleh {who(h)}<br />{formatWibFull(h.at)}</>
              )}
            </li>
          ))}
        </ol>
      )}
    </section>
  );
}

/** Baris pengaturan board (`cf-row`): label + keterangan kiri, isian + satuan kanan, "sebelumnya …" bila diubah. */
export function CfRow({ label, desc, children }: { label: string; desc: string; children: ReactNode }) {
  return (
    <div className="cf-row">
      <div className="l"><b>{label}</b><span>{desc}</span></div>
      <div>{children}</div>
    </div>
  );
}

/** Isian angka board: `p-input` 72 px + satuan; hanya baca = teks tebal; galat `cf-errt`. */
export function CfNum({ label, value, old, unit, onChange, err, ro, left }: {
  label: string; value: string; old: string; unit: string; onChange: (v: string) => void; err?: string | null; ro: boolean; left?: boolean;
}) {
  const chg = value !== old;
  return (
    <>
      <div className="cf-val" style={left ? { justifyContent: 'flex-start' } : undefined}>
        {ro ? <span className="cf-ro">{value} {unit}</span> : (
          <>
            <span className={'p-input' + (err ? ' err' : chg ? ' cf-chg' : '')} style={{ height: 32, width: 72 }}>
              <input className="num cf-num" inputMode="numeric" aria-label={label} aria-invalid={err ? true : undefined} value={value} onChange={(e) => onChange(e.target.value)} />
            </span>
            <span className="cf-unit">{unit}</span>
          </>
        )}
      </div>
      {err ? <span className="cf-errt" role="alert" style={left ? undefined : { justifyContent: 'flex-end' }}><Ic d={P_WARN} size={14} />{err}</span>
        : chg && !ro && <span className="cf-old" style={left ? { textAlign: 'left' } : undefined}>sebelumnya {old} {unit}</span>}
    </>
  );
}

/** Kartu pengaturan board: judul + keterangan (`cf-sec`), isi, catatan "Berlaku …" (`cf-when`). */
export function CfCard({ title, sub, when, children }: { title: string; sub?: string; when?: string; children: ReactNode }) {
  return (
    <section className="p-card" style={{ padding: 0, overflow: 'hidden' }}>
      <div className="cf-sec"><h2 className="p-h2">{title}</h2>{sub !== undefined && <span className="p-cap">{sub}</span>}</div>
      {children}
      {when && <div className="cf-when">{when}</div>}
    </section>
  );
}

/** Keterangan bar bawah saat bersih: "Terakhir diubah {nama} · {waktu}" dari riwayat terbaru. */
export const lastCap = (h: ConfigChange | undefined) => (h ? `Terakhir diubah ${h.by} · ${formatWibFull(h.at)}` : 'Belum pernah diubah');
