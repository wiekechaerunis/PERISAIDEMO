// Konfigurasi › Insiden › Waktu penanganan (KIN-02 4.3, board CFG-Tenggat): tenggat per keparahan (hari kerja), jadwal update
// keadaan, pengingat PIC, pengingat PIC grup, batas buka kembali, Arahan SKK, jendela status Waspada.
import { useState } from 'react';
import { useDemoStore } from '@/services/mock/store';
import { DEMO_USERS } from '@/lib/rbac';
import { demoNow } from '@/services/mock/clock';
import { Icon } from '@/components/ui/Icon';
import { KEADAAN, KEADAAN_LABEL, SEVERITIES, SEV_LABEL, type Keadaan, type Severity } from '@/lib/severity';
import { saveSection } from '@/services/mock/workflow.config';
import { addDaysIso } from '@/services/mock/workflow.closure';
import { ConfigPage, CfgNum } from '../components/ConfigPage';
import { PENANGANAN_FIELDS, keadaanWaktuOf, penangananOf, rangeError, tenggatErrors, type PenangananCfg } from '../logic/values';

export function WaktuPenangananPage() {
  const config = useDemoStore((s) => s.config);
  const role = useDemoStore((s) => s.role);
  const incidents = useDemoStore((s) => s.incidents);
  const pn = penangananOf(config);
  const kw = keadaanWaktuOf(config);
  const init = () => ({
    t: Object.fromEntries(SEVERITIES.map((s) => [s, String(config.deadlines[s])])) as Record<Severity, string>,
    u: Object.fromEntries(KEADAAN.map((k) => [k, String(kw.update[k])])) as Record<Keadaan, string>,
    p: Object.fromEntries(PENANGANAN_FIELDS.map((f) => [f.k, String(pn[f.k])])) as Record<string, string>,
    arahan: pn.arahanSkk,
  });
  const [f, setF] = useState(init);
  const num = (v: string) => (/^\d+$/.test(v.trim()) ? Number(v.trim()) : null);
  const tv = Object.fromEntries(SEVERITIES.map((s) => [s, num(f.t[s])])) as Record<Severity, number | null>;
  const tErr = tenggatErrors(tv);
  const uv = Object.fromEntries(KEADAAN.map((k) => [k, num(f.u[k])])) as Record<Keadaan, number | null>;
  const uErr = Object.fromEntries(KEADAAN.map((k) => [k, rangeError(uv[k], 'jam', 168)])) as Record<Keadaan, string | null>;
  const pv = Object.fromEntries(PENANGANAN_FIELDS.map((x) => [x.k, num(f.p[x.k])])) as Record<string, number | null>;
  const pErr = Object.fromEntries(PENANGANAN_FIELDS.map((x) => [x.k, rangeError(pv[x.k], x.unit, x.max)])) as Record<string, string | null>;
  const errorCount = Object.values(tErr).filter(Boolean).length + Object.values(uErr).filter(Boolean).length + Object.values(pErr).filter(Boolean).length;

  const changes: string[] = [];
  [...SEVERITIES].reverse().forEach((s) => { if (tv[s] !== null && tv[s] !== config.deadlines[s]) changes.push(`Tenggat ${SEV_LABEL[s]} ${config.deadlines[s]} → ${tv[s]} hari kerja`); });
  KEADAAN.forEach((k) => { if (uv[k] !== null && uv[k] !== kw.update[k]) changes.push(`Update keadaan ${KEADAAN_LABEL[k]} tiap ${kw.update[k]} → ${uv[k]} jam`); });
  PENANGANAN_FIELDS.forEach((x) => { if (pv[x.k] !== null && pv[x.k] !== pn[x.k]) changes.push(`${x.label} ${pn[x.k]} → ${pv[x.k]} ${x.unit}`); });
  if (f.arahan !== pn.arahanSkk) changes.push(`Arahan SKK ${pn.arahanSkk ? 'menyala' : 'mati'} → ${f.arahan ? 'menyala' : 'mati'}`);

  // FR-KIN-44 / SK-22: insiden Ditutup yang berubah status bisa dibuka kembali karena batas baru
  const now = demoNow();
  const closed = incidents.filter((i) => i.status === 'ditutup' && i.handling?.closure?.closedAt);
  const can = (days: number) => closed.filter((i) => addDaysIso(i.handling!.closure!.closedAt!, days) >= now).map((i) => i.no);
  const newDays = pv.bukaKembaliHari;
  const flip = newDays && newDays !== pn.bukaKembaliHari ? (() => { const a = new Set(can(pn.bukaKembaliHari)); const b = new Set(can(newDays)); return [...closed.map((i) => i.no)].filter((n) => a.has(n) !== b.has(n)); })() : [];

  const onSave = () => {
    const u = DEMO_USERS[role];
    const penanganan: PenangananCfg = { ...pn, arahanSkk: f.arahan, ...Object.fromEntries(PENANGANAN_FIELDS.map((x) => [x.k, pv[x.k]!])) } as PenangananCfg;
    const r = saveSection(config, 'penanganan', {
      next: { ...config, deadlines: tv as Record<Severity, number>, waktuKeadaan: { ...kw, update: uv as Record<Keadaan, number> }, penanganan },
      changes,
    }, { name: u.name, role, roleLabel: u.roleLabel }, now);
    if (!r.ok) return r.reason;
    useDemoStore.setState({ config: r.config });
    return null;
  };
  const rule = changes.some((c) => c.startsWith('Tenggat'))
    ? 'Tenggat berlaku untuk insiden yang disetujui setelah disimpan; nilai lain berlaku mulai pengecekan berikutnya'
    : 'Berlaku mulai pengecekan berikutnya';
  return (
    <ConfigPage
      title="Waktu penanganan" historyKeys={['penanganan', 'tenggat']} changes={changes} errorCount={errorCount} rule={rule}
      dialogExtra={flip.length ? <span className="p-cap" style={{ color: 'var(--ink)' }}>{flip.length} insiden Ditutup berubah status bisa dibuka kembali: {flip.join(', ')}.</span> : null}
      onSave={onSave} onReset={() => setF(init())}
    >
      {(ro) => (
        <>
          <section className="p-card in-sec">
            <h2 className="in-h">Tenggat penanganan</h2>
            <span className="p-cap">Hari kerja WIB sejak insiden disetujui. Berlaku untuk insiden yang disetujui setelah disimpan.</span>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(170px, 1fr))', gap: 16 }}>
              {SEVERITIES.map((s) => (
                <CfgNum key={s} label={SEV_LABEL[s]} unit="hari kerja" value={f.t[s]} onChange={(v) => setF((p) => ({ ...p, t: { ...p.t, [s]: v.replace(/\D/g, '') } }))} err={tErr[s]} ro={ro} width={90} />
              ))}
            </div>
          </section>
          <section className="p-card in-sec">
            <h2 className="in-h">Update keadaan</h2>
            <span className="p-cap">PIC diingatkan memperbarui keadaan bila tidak ada update sejak update terakhir.</span>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(170px, 1fr))', gap: 16 }}>
              {KEADAAN.map((k) => (
                <CfgNum key={k} label={KEADAAN_LABEL[k]} unit="jam" value={f.u[k]} onChange={(v) => setF((p) => ({ ...p, u: { ...p.u, [k]: v.replace(/\D/g, '') } }))} err={uErr[k]} ro={ro} width={90} />
              ))}
            </div>
          </section>
          <section className="p-card in-sec">
            <h2 className="in-h">Pengingat dan batas lain</h2>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: 16 }}>
              {PENANGANAN_FIELDS.map((x) => (
                <CfgNum key={x.k} label={x.label} unit={x.unit} value={f.p[x.k]} onChange={(v) => setF((p) => ({ ...p, p: { ...p.p, [x.k]: v.replace(/\D/g, '') } }))} err={pErr[x.k]} ro={ro} width={90} />
              ))}
            </div>
            <div className="p-field" style={{ gap: 4 }}>
              <span className="p-lbl" style={{ color: 'var(--ink)' }}>Arahan SKK</span>
              <button type="button" className="in-checked" role="switch" aria-checked={f.arahan} disabled={ro} onClick={() => setF((p) => ({ ...p, arahan: !p.arahan }))} style={{ fontSize: 13, alignSelf: 'flex-start' }}>
                <span className={f.arahan ? 'p-check on' : 'p-check'}><Icon name="check" size={11} /></span>
                SKK Migas bisa memberi arahan pada insiden
              </button>
              <span className="p-help">Dimatikan: tombol Beri arahan hilang di semua insiden. Berlaku langsung.</span>
            </div>
          </section>
        </>
      )}
    </ConfigPage>
  );
}
