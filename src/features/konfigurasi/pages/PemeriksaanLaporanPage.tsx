// Konfigurasi › Insiden › Pemeriksaan laporan masuk (KIN-02 4.2, board CFG-PemeriksaanLaporan): batas lapor, pengingat mendekati
// batas, deteksi laporan ganda, cek waktu dan lokasi foto. Semua berlaku untuk laporan yang diajukan setelah disimpan.
import { useState } from 'react';
import { useDemoStore } from '@/services/mock/store';
import { DEMO_USERS } from '@/lib/rbac';
import { demoNow } from '@/services/mock/clock';
import { saveSection } from '@/services/mock/workflow.config';
import { ConfigPage, CfgNum } from '../components/ConfigPage';
import { LAPORAN_FIELDS, fmtRibuan, keadaanWaktuOf, laporanOf, parseRibuan, rangeError, type LaporanCfg } from '../logic/values';

type Form = Record<keyof LaporanCfg, string>;
const toForm = (v: LaporanCfg): Form => Object.fromEntries(LAPORAN_FIELDS.map((f) => [f.k, fmtRibuan(String(v[f.k]))])) as Form;

export function PemeriksaanLaporanPage() {
  const config = useDemoStore((s) => s.config);
  const role = useDemoStore((s) => s.role);
  const cur = laporanOf(config);
  const [form, setForm] = useState<Form>(() => toForm(cur));
  const vals = Object.fromEntries(LAPORAN_FIELDS.map((f) => [f.k, parseRibuan(form[f.k])])) as Record<keyof LaporanCfg, number | null>;
  const errs = Object.fromEntries(LAPORAN_FIELDS.map((f) => [f.k, rangeError(vals[f.k], f.unit, f.max)])) as Record<keyof LaporanCfg, string | null>;
  if (!errs.fotoTolakJam && !errs.fotoPeringatanJam && vals.fotoTolakJam! <= vals.fotoPeringatanJam!) errs.fotoTolakJam = 'Harus lebih besar dari batas peringatan.';
  const errorCount = Object.values(errs).filter(Boolean).length;
  const changes = LAPORAN_FIELDS.filter((f) => vals[f.k] !== null && vals[f.k] !== cur[f.k]).map((f) => `${f.label} ${cur[f.k].toLocaleString('id-ID')} → ${vals[f.k]!.toLocaleString('id-ID')} ${f.unit}`);
  const set = (k: keyof LaporanCfg) => (v: string) => setForm((p) => ({ ...p, [k]: fmtRibuan(v) }));
  const groups = [...new Set(LAPORAN_FIELDS.map((f) => f.group))];
  const onSave = () => {
    const laporan = vals as LaporanCfg;
    const kw = keadaanWaktuOf(config);
    const u = DEMO_USERS[role];
    const r = saveSection(config, 'laporan', {
      next: { ...config, laporan, waktuKeadaan: { ...kw, batasLaporKeadaan: laporan.batasKeadaan, batasLaporTanpa: laporan.batasTanpa } },
      changes,
    }, { name: u.name, role, roleLabel: u.roleLabel }, demoNow());
    if (!r.ok) return r.reason;
    useDemoStore.setState({ config: r.config });
    return null;
  };
  return (
    <ConfigPage
      title="Pemeriksaan laporan masuk" historyKeys={['laporan']} changes={changes} errorCount={errorCount}
      rule="Berlaku untuk laporan yang diajukan setelah disimpan" onSave={onSave} onReset={() => setForm(toForm(cur))}
    >
      {(ro) => (
        <>
          <p className="p-cap" style={{ margin: 0 }}>Semua bagian di halaman ini memberi tanda otomatis saat laporan diajukan, untuk pelapor dan pemeriksa.</p>
          {groups.map((g) => (
            <section key={g} className="p-card in-sec">
              <h2 className="in-h">{g}</h2>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: 16 }}>
                {LAPORAN_FIELDS.filter((f) => f.group === g).map((f) => (
                  <CfgNum key={f.k} label={f.label} unit={f.unit} value={form[f.k]} onChange={set(f.k)} err={errs[f.k]} ro={ro} help={HELP[f.k]} />
                ))}
              </div>
            </section>
          ))}
        </>
      )}
    </ConfigPage>
  );
}

const HELP: Partial<Record<keyof LaporanCfg, string>> = {
  batasKeadaan: 'Laporan yang melewati batas diberi tanda "Dilaporkan > n jam" di daftar dan detail.',
  pengingatJam: 'Pengingat ke pelapor yang masih punya draf, sebelum batas lapor.',
  gandaJam: 'Dihitung dari waktu kejadian, ke depan dan ke belakang.',
  fotoPeringatanJam: 'Lebih dari batas ini foto diberi peringatan; lebih dari batas ditolak, foto tidak bisa dipakai.',
};
