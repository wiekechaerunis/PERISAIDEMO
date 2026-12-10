// Konfigurasi › Insiden › Pemeriksaan laporan masuk (KIN-02 4.2, board CFG-PemeriksaanLaporan): kartu Batas lapor, Deteksi laporan
// ganda, Cek waktu dan lokasi foto, lalu Riwayat perubahan. Baris `cf-row`; dialog satu baris per perubahan + akibatnya.
import { useState } from 'react';
import { useDemoStore } from '@/services/mock/store';
import { DEMO_USERS } from '@/lib/rbac';
import { demoNow } from '@/services/mock/clock';
import { saveSection } from '@/services/mock/workflow.config';
import { CfCard, CfNum, CfRow, ConfigPage, lastCap, type CfgChange } from '../components/ConfigPage';
import { LAPORAN_FIELDS, fmtRibuan, keadaanWaktuOf, laporanOf, parseRibuan, rangeError, type LaporanCfg } from '../logic/values';

type Form = Record<keyof LaporanCfg, string>;
const toForm = (v: LaporanCfg): Form => Object.fromEntries(LAPORAN_FIELDS.map((f) => [f.k, fmtRibuan(String(v[f.k]))])) as Form;

const CARDS: { group: string; sub: string; when: (f: Form) => string }[] = [
  { group: 'Batas lapor', sub: 'Laporan yang diajukan melewati batas ini ditandai Terlambat di daftar dan detail.', when: (f) => `Berlaku untuk laporan yang diajukan setelah disimpan. Tanda di daftar ikut nilai ini, mis. "Dilaporkan > ${f.batasTanpa} jam".` },
  { group: 'Deteksi laporan ganda', sub: 'Laporan baru ditandai Kemungkinan ganda bila kategori sama, lokasi dan waktu kejadian berdekatan.', when: () => 'Berlaku untuk laporan yang diajukan setelah disimpan.' },
  { group: 'Cek waktu dan lokasi foto', sub: 'Membandingkan data foto (EXIF) dengan waktu dan lokasi kejadian.', when: () => 'Berlaku untuk laporan yang belum diajukan.' },
];

/** Akibat per perubahan (teks board CFG-PemeriksaanLaporan). */
const akibat = (k: keyof LaporanCfg, v: string): string =>
  k === 'batasKeadaan' || k === 'batasTanpa'
    ? `Berlaku untuk laporan yang diajukan setelah disimpan. Tanda berubah menjadi "Dilaporkan > ${v} jam"; laporan lama tidak diubah.`
    : k.startsWith('foto') ? 'Berlaku untuk laporan yang belum diajukan.' : 'Berlaku untuk laporan yang diajukan setelah disimpan.';

export function PemeriksaanLaporanPage() {
  const config = useDemoStore((s) => s.config);
  const role = useDemoStore((s) => s.role);
  const cur = laporanOf(config);
  const curForm = toForm(cur);
  const [form, setForm] = useState<Form>(() => toForm(cur));
  const vals = Object.fromEntries(LAPORAN_FIELDS.map((f) => [f.k, parseRibuan(form[f.k])])) as Record<keyof LaporanCfg, number | null>;
  const errs = Object.fromEntries(LAPORAN_FIELDS.map((f) => [f.k, rangeError(vals[f.k], f.unit, f.max)])) as Record<keyof LaporanCfg, string | null>;
  if (!errs.fotoTolakJam && !errs.fotoPeringatanJam && vals.fotoTolakJam! <= vals.fotoPeringatanJam!) errs.fotoTolakJam = 'Harus lebih besar dari batas diberi tanda.';
  const errorCount = Object.values(errs).filter(Boolean).length;
  const changes: CfgChange[] = LAPORAN_FIELDS.filter((f) => vals[f.k] !== null && vals[f.k] !== cur[f.k])
    .map((f) => ({ t: `${f.t} ${curForm[f.k]} → ${form[f.k]} ${f.unit}`, w: akibat(f.k, form[f.k]) }));
  const set = (k: keyof LaporanCfg) => (v: string) => setForm((p) => ({ ...p, [k]: fmtRibuan(v) }));
  const last = (config.history ?? []).find((h) => h.key === 'laporan');
  const onSave = () => {
    const laporan = vals as LaporanCfg;
    const kw = keadaanWaktuOf(config);
    const u = DEMO_USERS[role];
    const r = saveSection(config, 'laporan', {
      next: { ...config, laporan, waktuKeadaan: { ...kw, batasLaporKeadaan: laporan.batasKeadaan, batasLaporTanpa: laporan.batasTanpa } },
      changes: [changes.map((c) => c.t).join(' · ')],
    }, { name: u.name, role, roleLabel: u.roleLabel }, demoNow());
    if (!r.ok) return r.reason;
    useDemoStore.setState({ config: r.config });
    return null;
  };
  return (
    <ConfigPage
      title="Pemeriksaan laporan masuk" intro="Tanda otomatis saat laporan diajukan, untuk pelapor dan pemeriksa. Berlaku untuk semua KKKS."
      historyKeys={['laporan']} historyInSettings changes={changes} errorCount={errorCount}
      toast="Perubahan disimpan. Berlaku untuk laporan yang diajukan setelah ini." cleanCap={lastCap(last)}
      onSave={onSave} onReset={() => setForm(toForm(cur))}
    >
      {(ro) => CARDS.map((c) => (
        <CfCard key={c.group} title={c.group} sub={c.sub} when={c.when(form)}>
          {LAPORAN_FIELDS.filter((f) => f.group === c.group).map((f) => (
            <CfRow key={f.k} label={f.label} desc={f.desc}>
              <CfNum label={f.label} value={form[f.k]} old={curForm[f.k]} unit={f.unitTxt} onChange={set(f.k)} err={errs[f.k]} ro={ro} />
            </CfRow>
          ))}
        </CfCard>
      ))}
    </ConfigPage>
  );
}
