// Kerangka halaman Konfigurasi Insiden KIN-02 (FR-KIN-21, 22, 24; U-1): tab Pengaturan | Riwayat {n}, satu tombol Simpan,
// dialog konfirmasi yang menyebut bagian berubah + kapan berlaku, toast "Perubahan disimpan. {aturan}.", Admin KKKS hanya baca.
import { useState, type ReactNode } from 'react';
import { useDemoStore } from '@/services/mock/store';
import { formatWibFull } from '@/lib/format';
import { Icon } from '@/components/ui/Icon';
import type { ConfigChange } from '@/services/types';
import { Modal } from '@/features/insiden/components/review/ReviewDialogs';
import { ChildShell, CfgToast, LimitedConfig, useCfgToast } from './ConfigShell';

/** Admin SKK mengubah; Admin KKKS hanya melihat (banner); peran lain tanpa akses. */
export function useCfgAccess(): 'edit' | 'read' | 'none' {
  const role = useDemoStore((s) => s.role);
  return role === 'admin' ? 'edit' : role === 'admin-kkks' ? 'read' : 'none';
}

interface Props {
  title: string;
  /** kunci riwayat yang tampil di tab Riwayat */
  historyKeys: ConfigChange['key'][];
  /** ringkasan perubahan yang belum disimpan; kosong = Simpan nonaktif (U-1) */
  changes: string[];
  /** jumlah isian bergalat; > 0 = Simpan nonaktif + bar bawah */
  errorCount: number;
  /** kalimat kapan berlaku, mis. "Berlaku untuk insiden yang disetujui setelah disimpan" */
  rule: string;
  /** baris tambahan di dialog (mis. "3 draf terbuka akan dihitung ulang") */
  dialogExtra?: ReactNode;
  /** isi dialog tambahan sebelum tombol (mis. dasar perubahan matriks) */
  dialogBody?: ReactNode;
  /** null = tersimpan; string = galat */
  onSave: () => string | null;
  /** isi tab Pengaturan; `ro` = hanya baca */
  children: (ro: boolean) => ReactNode;
  /** batalkan perubahan di form */
  onReset?: () => void;
}

export function ConfigPage({ title, historyKeys, changes, errorCount, rule, dialogExtra, dialogBody, onSave, children, onReset }: Props) {
  const access = useCfgAccess();
  const history = (useDemoStore((s) => s.config.history) ?? []).filter((h) => historyKeys.includes(h.key));
  const [tab, setTab] = useState<'atur' | 'riwayat'>('atur');
  const [confirm, setConfirm] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  const [toast, setToast] = useCfgToast();
  if (access === 'none') return <LimitedConfig />;
  const ro = access === 'read';
  const canSave = !ro && changes.length > 0 && errorCount === 0;
  const save = () => {
    const r = onSave();
    if (r) { setErr(r); return; }
    setConfirm(false);
    setErr(null);
    setToast(`Perubahan disimpan. ${rule}.`);
  };
  return (
    <ChildShell
      title={title}
      actions={!ro && tab === 'atur' ? (
        <>
          {changes.length > 0 && onReset && <button type="button" className="p-btn p-btn-ghost" onClick={onReset}>Batalkan perubahan</button>}
          <button type="button" className="p-btn p-btn-primary" disabled={!canSave} onClick={() => setConfirm(true)}>Simpan</button>
        </>
      ) : null}
      outside={<CfgToast msg={toast} bottom={errorCount > 0 ? 72 : 24} />}
    >
      <div className="lk-stack" style={{ maxWidth: 1080 }}>
        <div className="in-seg" role="tablist" aria-label="Bagian halaman" style={{ alignSelf: 'flex-start' }}>
          <button type="button" role="tab" aria-selected={tab === 'atur'} className={tab === 'atur' ? 'on' : ''} onClick={() => setTab('atur')}>Pengaturan</button>
          <button type="button" role="tab" aria-selected={tab === 'riwayat'} className={tab === 'riwayat' ? 'on' : ''} onClick={() => setTab('riwayat')}>Riwayat {history.length}</button>
        </div>
        {ro && (
          <div className="in-bn info sm" role="note" style={{ alignSelf: 'stretch' }}>
            <Icon name="lock" size={16} />
            <div className="body">Hanya Admin SKK yang bisa mengubah nilai ini.</div>
          </div>
        )}
        {tab === 'atur' ? children(ro) : <HistoryTable rows={history} />}
      </div>
      {errorCount > 0 && tab === 'atur' && !ro && (
        <div className="in-bn err" role="alert" style={{ position: 'fixed', left: '50%', transform: 'translateX(-50%)', bottom: 16, zIndex: 110 }}>
          <Icon name="warn" size={16} />
          <div className="body">{errorCount} isian perlu diperbaiki sebelum disimpan</div>
        </div>
      )}
      {confirm && (
        <Modal
          title="Simpan perubahan?" width={520} onClose={() => setConfirm(false)}
          footer={<><button type="button" className="p-btn p-btn-secondary" onClick={() => setConfirm(false)}>Batal</button><button type="button" className="p-btn p-btn-primary" onClick={save}>Simpan</button></>}
        >
          <span>Yang berubah:</span>
          <ul style={{ margin: 0, paddingLeft: 18 }}>{changes.map((c) => <li key={c}>{c}</li>)}</ul>
          <span className="p-cap">{rule}.</span>
          {dialogExtra}
          {dialogBody}
          {err && <span className="p-help err" role="alert"><Icon name="warn" size={14} />{err}</span>}
        </Modal>
      )}
    </ChildShell>
  );
}

function HistoryTable({ rows }: { rows: ConfigChange[] }) {
  if (!rows.length) return <section className="p-card in-sec"><span className="p-cap">Belum ada perubahan.</span></section>;
  return (
    <section className="p-card" style={{ padding: 0 }}>
      <table className="p-table lk-tbl">
        <thead>
          <tr><th style={{ paddingLeft: 20 }}>Waktu</th><th>Oleh</th><th>Perubahan</th><th style={{ paddingRight: 20 }}>Dasar</th></tr>
        </thead>
        <tbody>
          {rows.map((h) => (
            <tr key={h.at + h.text}>
              <td style={{ paddingLeft: 20, whiteSpace: 'nowrap' }}>{formatWibFull(h.at)}</td>
              <td>{h.by}{h.role && <span className="sub">{h.role}</span>}</td>
              <td>{h.version ? <b>Versi {h.version} · </b> : null}{h.text}</td>
              <td style={{ paddingRight: 20 }}>{h.basis ?? '—'}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </section>
  );
}

/** Baris isian angka bergaya form konfigurasi: label · input · satuan · galat */
export function CfgNum({ label, help, value, onChange, unit, err, ro, ribuan, width = 120 }: {
  label: string; help?: string; value: string; onChange: (v: string) => void; unit: string; err?: string | null; ro: boolean; ribuan?: boolean; width?: number;
}) {
  return (
    <div className="p-field" style={{ gap: 4 }}>
      <span className="p-lbl" style={{ color: 'var(--ink)' }}>{label}</span>
      <span style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
        <span className={'p-input' + (err ? ' err' : '')} style={{ width, height: 32 }}>
          {ribuan && unit === 'USD' && <span className="affix">US$</span>}
          <input
            className="num" inputMode="numeric" aria-label={label} aria-invalid={err ? true : undefined} disabled={ro} value={value}
            onChange={(e) => onChange(e.target.value)} style={{ border: 0, outline: 0, background: 'none', font: 'inherit', color: 'inherit', minWidth: 0, width: '100%', textAlign: 'right' }}
          />
        </span>
        {!(ribuan && unit === 'USD') && <span className="p-cap">{unit}</span>}
      </span>
      {help && <span className="p-help">{help}</span>}
      {err && <span className="p-help err" role="alert"><Icon name="warn" size={14} />{err}</span>}
    </div>
  );
}
