// Panel Demo (prototype saja): toggle untuk memperagakan SK-151..158 Lapor cepat. Ditampilkan di panel peran demo mobile.
import { demoNow } from '@/services/mock/clock';
import { resetAllGuides, useLcStore, type DemoFlags } from './lcStore';
import { sampleSet } from './logic/samples';
import { acceptFromGallery } from './logic/limits';
import { itemFromSample } from './media';

const TOGGLES: [keyof DemoFlags, string][] = [
  ['offline', 'Offline'],
  ['aiDown', 'AI tidak tersedia'],
  ['submitFail', 'Ajukan gagal'],
  ['draftFail', 'Simpan draf gagal'],
  ['uploadFail', 'Unggahan gagal'],
  ['sampleCam', 'Kamera contoh'],
];

export function LcDemoToggles() {
  const flags = useLcStore((s) => s.flags);
  const setFlag = useLcStore((s) => s.setFlag);
  const fill = () => {
    const st = useLcStore.getState();
    const items = sampleSet(demoNow()).map(itemFromSample).filter((x) => !st.media.some((m) => m.name === x.name));
    const { accepted, toast } = acceptFromGallery(st.media, items);
    st.add(accepted.map((i) => items[i]));
    if (toast) st.showToast(toast);
  };
  return (
    <span role="group" aria-label="Demo Lapor cepat" style={{ display: 'flex', flexWrap: 'wrap', gap: 6, alignItems: 'center', width: '100%' }}>
      <b style={{ fontWeight: 600 }}>Lapor cepat:</b>
      {TOGGLES.map(([k, l]) => (
        <label key={k} style={{ display: 'inline-flex', gap: 4, alignItems: 'center' }}>
          <input type="checkbox" checked={flags[k]} onChange={(e) => setFlag(k, e.target.checked)} />
          {l}
        </label>
      ))}
      <button type="button" onClick={resetAllGuides}>Reset panduan</button>
      <button type="button" onClick={fill}>Isi media contoh</button>
    </span>
  );
}
