// Konfigurasi › Insiden › Waktu penanganan (KIN-02 4.3, board CFG-Tenggat): kartu Tenggat penanganan (tabel Keparahan | Tenggat |
// Contoh), Update keadaan, Pengingat PIC, Setelah ditutup (Batas buka kembali, Arahan SKK, Jendela status Waspada = P6), lalu
// Riwayat perubahan. Dialog menyebut akibat tiap perubahan (insiden berjalan tetap, insiden yang tidak bisa dibuka kembali lagi).
import { useState } from 'react';
import { useDemoStore } from '@/services/mock/store';
import { DEMO_USERS } from '@/lib/rbac';
import { demoNow } from '@/services/mock/clock';
import { KEADAAN, KEADAAN_LABEL, SEVERITIES, SEV_LABEL, SEV_TAG_CLS, type Keadaan, type Severity } from '@/lib/severity';
import { saveSection } from '@/services/mock/workflow.config';
import { addDaysIso } from '@/services/mock/workflow.closure';
import { CfCard, CfNum, CfRow, ConfigPage, lastCap, type CfgChange } from '../components/ConfigPage';
import { PENANGANAN_FIELDS, keadaanWaktuOf, penangananOf, rangeError, tenggatErrors, type PenangananCfg } from '../logic/values';

const BULAN = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];
/** Contoh board: disetujui Rabu 18 Nov 2026 + n hari kerja (Senin–Jumat). */
export function contohTenggat(n: number | null): string {
  if (!n || n < 1) return '—';
  const d = new Date(Date.UTC(2026, 10, 18));
  for (let k = 0; k < n;) {
    d.setUTCDate(d.getUTCDate() + 1);
    if (d.getUTCDay() !== 0 && d.getUTCDay() !== 6) k++;
  }
  return `Disetujui 18 Nov → tenggat ${d.getUTCDate()} ${BULAN[d.getUTCMonth()]}`;
}
const ucfirst = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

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
  const base = init();
  const [f, setF] = useState(init);
  const num = (v: string) => (/^\d+$/.test(v.trim()) ? Number(v.trim()) : null);
  const tv = Object.fromEntries(SEVERITIES.map((s) => [s, num(f.t[s])])) as Record<Severity, number | null>;
  const tErr = tenggatErrors(tv);
  const uv = Object.fromEntries(KEADAAN.map((k) => [k, num(f.u[k])])) as Record<Keadaan, number | null>;
  const uErr = Object.fromEntries(KEADAAN.map((k) => [k, rangeError(uv[k], 'jam', 168)])) as Record<Keadaan, string | null>;
  const pv = Object.fromEntries(PENANGANAN_FIELDS.map((x) => [x.k, num(f.p[x.k])])) as Record<string, number | null>;
  const pErr = Object.fromEntries(PENANGANAN_FIELDS.map((x) => [x.k, rangeError(pv[x.k], x.unit, x.max)])) as Record<string, string | null>;
  const errorCount = Object.values(tErr).filter(Boolean).length + Object.values(uErr).filter(Boolean).length + Object.values(pErr).filter(Boolean).length;

  // FR-KIN-44 / SK-22: insiden Ditutup yang berubah status bisa dibuka kembali karena batas baru
  const now = demoNow();
  const closed = incidents.filter((i) => i.status === 'ditutup' && i.handling?.closure?.closedAt);
  const can = (days: number) => new Set(closed.filter((i) => addDaysIso(i.handling!.closure!.closedAt!, days) >= now).map((i) => i.no));
  const flip = (a: number, b: number) => { const x = can(a); const y = can(b); return closed.filter((i) => x.has(i.no) !== y.has(i.no)).length; };
  const berjalan = (s: Severity) => incidents.filter((i) => i.severity === s && (i.status === 'dalam-penanganan' || i.status === 'minta-ditutup')).length;

  const changes: CfgChange[] = [];
  [...SEVERITIES].reverse().forEach((s) => {
    if (tv[s] !== null && tv[s] !== config.deadlines[s]) {
      changes.push({ t: `Tenggat ${SEV_LABEL[s]} ${config.deadlines[s]} → ${tv[s]} hari kerja`, w: `Berlaku untuk insiden yang disetujui setelah disimpan. ${berjalan(s)} insiden ${SEV_LABEL[s]} yang sedang ditangani tetap ${config.deadlines[s]} hari kerja.` });
    }
  });
  KEADAAN.forEach((k) => { if (uv[k] !== null && uv[k] !== kw.update[k]) changes.push({ t: `Update keadaan ${KEADAAN_LABEL[k]} ${kw.update[k]} → ${uv[k]} jam`, w: 'Berlaku mulai pengecekan berikutnya.' }); });
  PENANGANAN_FIELDS.forEach((x) => {
    const o = pn[x.k];
    const nv = pv[x.k];
    if (nv === null || nv === o) return;
    let w = x.w;
    if (x.k === 'bukaKembaliHari') {
      const n = flip(o, nv);
      w = nv < o
        ? `Berlaku langsung. ${n} insiden yang ditutup ${nv + 1}–${o} hari lalu tidak bisa dibuka kembali lagi.`
        : `Berlaku langsung. ${n} insiden yang ditutup ${o + 1}–${nv} hari lalu bisa dibuka kembali lagi.`;
    }
    changes.push({ t: `${x.t} ${o} → ${nv} ${x.unit}`, w });
  });
  if (f.arahan !== pn.arahanSkk) {
    changes.push({ t: `Arahan SKK ${pn.arahanSkk ? 'Menyala' : 'Mati'} → ${f.arahan ? 'Menyala' : 'Mati'}`, w: `Berlaku langsung. Tombol Beri arahan ${f.arahan ? 'muncul' : 'hilang'} di semua insiden.` });
  }

  const onSave = () => {
    const u = DEMO_USERS[role];
    const penanganan: PenangananCfg = { ...pn, arahanSkk: f.arahan, ...Object.fromEntries(PENANGANAN_FIELDS.map((x) => [x.k, pv[x.k]!])) } as PenangananCfg;
    const r = saveSection(config, 'penanganan', {
      next: { ...config, deadlines: tv as Record<Severity, number>, waktuKeadaan: { ...kw, update: uv as Record<Keadaan, number> }, penanganan },
      changes: [changes.map((c) => c.t).join(' · ')],
    }, { name: u.name, role, roleLabel: u.roleLabel }, now);
    if (!r.ok) return r.reason;
    useDemoStore.setState({ config: r.config });
    return null;
  };
  // toast board: "Perubahan disimpan. Tenggat berlaku untuk insiden baru; batas buka kembali berlaku langsung."
  const parts: string[] = [];
  if (changes.some((c) => c.t.startsWith('Tenggat'))) parts.push('tenggat berlaku untuk insiden baru');
  if (changes.some((c) => c.t.startsWith('Batas buka kembali'))) parts.push('batas buka kembali berlaku langsung');
  if (changes.some((c) => c.t.startsWith('Arahan SKK'))) parts.push('Arahan SKK berlaku langsung');
  if (changes.some((c) => /^(Update|Pengingat|Jendela)/.test(c.t))) parts.push('nilai lain berlaku mulai pengecekan berikutnya');
  const toast = `Perubahan disimpan. ${ucfirst(parts.join('; '))}.`;
  const last = (config.history ?? []).find((h) => h.key === 'penanganan' || h.key === 'tenggat');
  const setP = (k: string) => (v: string) => setF((p) => ({ ...p, p: { ...p.p, [k]: v.replace(/\D/g, '') } }));
  const row = (k: (typeof PENANGANAN_FIELDS)[number]['k'], ro: boolean) => {
    const x = PENANGANAN_FIELDS.find((y) => y.k === k)!;
    return (
      <CfRow key={k} label={x.label} desc={x.desc}>
        <CfNum label={x.label} value={f.p[k]} old={base.p[k]} unit={x.unit} onChange={setP(k)} err={pErr[k]} ro={ro} />
      </CfRow>
    );
  };

  return (
    <ConfigPage
      title="Waktu penanganan" intro="Mengatur waktu setelah insiden disetujui sampai sesudah ditutup. Berlaku untuk semua KKKS."
      historyKeys={['penanganan', 'tenggat']} historyInSettings changes={changes} errorCount={errorCount}
      toast={toast} cleanCap={lastCap(last)} onSave={onSave} onReset={() => setF(init())}
    >
      {(ro) => (
        <>
          <section className="p-card" style={{ padding: 0, overflow: 'hidden' }}>
            <div className="cf-sec"><h2 className="p-h2">Tenggat penanganan</h2><span className="p-cap">Hari kerja sejak insiden disetujui, mengikuti kalender kerja WIB.</span></div>
            <table className="p-table lk-tbl" style={{ width: '100%' }}>
              <thead><tr><th style={{ paddingLeft: 20, width: 200 }}>Keparahan</th><th style={{ width: 220 }}>Tenggat</th><th style={{ paddingRight: 20 }}>Contoh</th></tr></thead>
              <tbody>
                {SEVERITIES.map((s) => (
                  <tr key={s}>
                    <td style={{ paddingLeft: 20 }}><span className={'p-tag ' + SEV_TAG_CLS[s]}><span className="dot"></span>{SEV_LABEL[s]}</span></td>
                    <td>
                      <CfNum label={SEV_LABEL[s]} value={f.t[s]} old={base.t[s]} unit="hari kerja" left ro={ro}
                        onChange={(v) => setF((p) => ({ ...p, t: { ...p.t, [s]: v.replace(/\D/g, '') } }))} err={tErr[s]} />
                    </td>
                    <td style={{ paddingRight: 20 }}><span className="p-cap">{contohTenggat(tv[s])}</span></td>
                  </tr>
                ))}
              </tbody>
            </table>
            <div className="cf-when">Berlaku untuk insiden yang disetujui setelah disimpan. Insiden yang sudah berjalan tetap dengan tenggat lamanya.</div>
          </section>
          <CfCard title="Update keadaan" sub="Jadwal pengingat update ke PIC selama keadaan aktif, dihitung sejak update terakhir." when="Berlaku mulai pengecekan berikutnya.">
            {KEADAAN.map((k) => (
              <CfRow key={k} label={KEADAAN_LABEL[k]} desc="Pengingat lewat notifikasi dan email">
                <CfNum label={`Update ${KEADAAN_LABEL[k]}`} value={f.u[k]} old={base.u[k]} unit="jam" ro={ro}
                  onChange={(v) => setF((p) => ({ ...p, u: { ...p.u, [k]: v.replace(/\D/g, '') } }))} err={uErr[k]} />
              </CfRow>
            ))}
          </CfCard>
          <CfCard title="Pengingat PIC" sub="PIC diingatkan bila tidak ada catatan penanganan baru." when="Pengingat tanpa catatan: mulai pengecekan berikutnya. Pengingat grup: insiden yang ditugaskan setelah disimpan.">
            {row('picPengingatHari', ro)}
            {row('grupJamDK', ro)}
            {row('grupJamLain', ro)}
          </CfCard>
          <CfCard title="Setelah ditutup" sub="" when="Batas buka kembali dan Arahan SKK berlaku langsung, termasuk untuk insiden yang sudah ditutup.">
            {row('bukaKembaliHari', ro)}
            <CfRow label="Arahan SKK" desc="Pengawas dan Pimpinan SKK bisa memberi arahan pada insiden yang dieskalasi atau berkeadaan Darurat/Krisis">
              <div className="cf-val">
                {!ro && (
                  <button type="button" className="kj-sw" role="switch" aria-checked={f.arahan} aria-label="Arahan SKK" onClick={() => setF((p) => ({ ...p, arahan: !p.arahan }))}>
                    <span className={'p-switch' + (f.arahan ? ' on' : '') + (f.arahan !== base.arahan ? ' cf-chg' : '')}></span>
                  </button>
                )}
                <span className="cf-ro">{f.arahan ? 'Menyala' : 'Mati'}</span>
              </div>
              {f.arahan !== base.arahan && <span className="cf-old">sebelumnya {base.arahan ? 'Menyala' : 'Mati'}</span>}
            </CfRow>
            {/* P6: Jendela status Waspada (FR-KIN-47) belum ada di board; diletakkan paling bawah kartu ini dengan gaya baris yang sama */}
            {row('waspadaHari', ro)}
          </CfCard>
        </>
      )}
    </ConfigPage>
  );
}
