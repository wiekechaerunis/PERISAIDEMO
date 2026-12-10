// Konfigurasi › Insiden › Matriks keparahan (KIN-02 4.1, board CFG-MatriksKeparahan): kartu "Ambang keparahan per aspek" (level ×
// aspek; Kerugian aset = batas bawah USD level 2–5; Keselamatan & kesehatan, Reputasi, Lingkungan = satu dropdown jawaban form per sel),
// kartu Pemicu keadaan, Konversi kurs. Simpan = versi baru yang langsung berlaku; draf dihitung ulang, insiden terajukan tetap.
// Model sel dipetakan ke AspekMap (`saranKeparahan`): jawaban di sel level L → level L. Satu jawaban di satu sel (FR-KIN-25).
import { useState } from 'react';
import { useDemoStore } from '@/services/mock/store';
import { DEMO_USERS } from '@/lib/rbac';
import { demoNow } from '@/services/mock/clock';
import { formatWibFull } from '@/lib/format';
import {
  ASPEK_PTK, KEADAAN, KEADAAN_LABEL, PEMICU_KEYS, PEMICU_PTK, SEVERITIES, SEV_LABEL, SEV_TAG_CLS,
  type AspekMap, type Keadaan, type LossThresholds, type PemicuKey, type PemicuMap, type Severity,
} from '@/lib/severity';
import { matrixVersion, saveSection } from '@/services/mock/workflow.config';
import { isianOfIncident, saranKeparahanOf } from '@/features/insiden/logic/keadaan';
import type { Incident, ModuleConfig } from '@/services/types';
import { ConfigPage, type CfgChange } from '../components/ConfigPage';
import { Ic, P_WARN } from '../components/Ic';
import { fmtRibuan, parseRibuan } from '../logic/values';

const LOSS_KEYS = ['rendah', 'sedang', 'tinggi', 'kritis'] as const;
type LossKey = (typeof LOSS_KEYS)[number];
type AspekKey = keyof AspekMap;
type Grid = Record<AspekKey, (string | null)[]>;

/** Kolom aspek + label jawaban form (teks board). */
const COLS: { a: AspekKey; title: string; sub: string; opts: [string, string][] }[] = [
  { a: 'korban', title: 'Keselamatan & kesehatan', sub: 'Kondisi korban, termasuk sakit/keracunan', opts: [
    ['p3k', 'Luka ringan atau gejala ringan (P3K)'], ['klinik', 'Dibawa ke klinik atau rumah sakit'], ['berat', 'Luka berat atau cacat tetap'],
    ['meninggal1', 'Meninggal · 1 orang'], ['meninggalBanyak', 'Meninggal · lebih dari 1'],
  ] },
  { a: 'media', title: 'Reputasi', sub: 'Perhatian media', opts: [
    ['berpotensi', 'Berpotensi diliput'], ['setempat', 'Sedikit diliput media setempat'], ['setempat-luas', 'Sorotan luas media setempat'],
    ['nasional', 'Media nasional'], ['internasional', 'Media internasional'],
  ] },
  { a: 'tumpahan', title: 'Lingkungan', sub: 'Tumpahan', opts: [
    ['tier1', 'Tier 1 · tim darurat setempat'], ['tier2', 'Tier 2 · butuh tim KKKS dan SKK Migas'], ['tier3', 'Tier 3 · butuh bantuan nasional/internasional'],
  ] },
];
const optLabel = (a: AspekKey, k: string | null) => (k ? COLS.find((c) => c.a === a)!.opts.find((o) => o[0] === k)?.[1] ?? k : 'Tidak ada');
const LV = SEVERITIES.map((s, i) => `${i + 1} ${SEV_LABEL[s]}`);

/** AspekMap → sel per level (jawaban terakhir menang bila dua jawaban satu level; sisanya tanpa level = galat). */
function toGrid(m: AspekMap): Grid {
  const g = { korban: [null, null, null, null, null], media: [null, null, null, null, null], tumpahan: [null, null, null, null, null] } as Grid;
  COLS.forEach((c) => c.opts.forEach(([k]) => { g[c.a][SEVERITIES.indexOf((m[c.a] as Record<string, Severity>)[k])] = k; }));
  return g;
}
/** Sel → AspekMap; jawaban tanpa sel memakai level lama (tidak disimpan karena terhitung galat). */
function toAspek(g: Grid, fallback: AspekMap): AspekMap {
  const out = JSON.parse(JSON.stringify(fallback)) as Record<AspekKey, Record<string, Severity>>;
  COLS.forEach((c) => g[c.a].forEach((k, i) => { if (k) out[c.a][k] = SEVERITIES[i]; }));
  return out as unknown as AspekMap;
}

/** Pemicu keadaan dikelompokkan per isian (teks board). */
const PEMICU_ROWS: { isian: string; rows: [PemicuKey, string][] }[] = [
  { isian: 'Kondisi operasi', rows: [['ops.terganggu', 'Terganggu sebagian atau berhenti']] },
  { isian: 'Bantuan TNI/Polri', rows: [['tni.ya', 'Dimobilisasi']] },
  { isian: 'Perhatian media', rows: [['media.berpotensi', 'Berpotensi diliput'], ['media.setempat', 'Sedikit diliput media setempat'], ['media.setempat-luas', 'Sorotan luas media setempat'], ['media.nasional', 'Media nasional'], ['media.internasional', 'Media internasional']] },
  { isian: 'Evakuasi personel', rows: [['evakuasi.sebagian', 'Sebagian'], ['evakuasi.seluruh', 'Seluruh']] },
  { isian: 'Korban', rows: [['korban.klinik', 'Dibawa ke klinik atau rumah sakit'], ['korban.berat', 'Luka berat atau cacat tetap'], ['korban.meninggal', 'Meninggal'], ['korban.luar', 'Di luar kemampuan KKKS menanggulangi (dicentang)']] },
  { isian: 'Tumpahan', rows: [['tumpahan.tier1', 'Tier 1 · tim darurat setempat'], ['tumpahan.tier2', 'Tier 2 · butuh tim KKKS dan SKK Migas'], ['tumpahan.tier3', 'Tier 3 · butuh bantuan nasional/internasional']] },
  { isian: 'Jaringan atau sistem terganggu', rows: [['sistem.sebagian', 'Sebagian'], ['sistem.seluruh', 'Seluruh']] },
];
const kdLabel = (k: Keadaan | null) => (k ? KEADAAN_LABEL[k] : 'Tidak memicu');
const usd = (n: number) => n.toLocaleString('id-ID');

export function MatriksKeparahanPage() {
  const config = useDemoStore((s) => s.config);
  const role = useDemoStore((s) => s.role);
  const incidents = useDemoStore((s) => s.incidents);
  const curAspek = config.aspek ?? ASPEK_PTK;
  const curPemicu = config.pemicu ?? PEMICU_PTK;
  const curGrid = toGrid(curAspek);
  const curLoss = Object.fromEntries(LOSS_KEYS.map((k) => [k, fmtRibuan(String(config.lossThresholdsUsd[k]))])) as Record<LossKey, string>;
  const init = () => ({ loss: { ...curLoss }, grid: toGrid(curAspek), pemicu: { ...curPemicu } as PemicuMap, basis: '' });
  const [f, setF] = useState(init);

  const lv = Object.fromEntries(LOSS_KEYS.map((k) => [k, parseRibuan(f.loss[k])])) as Record<LossKey, number | null>;
  const lErr: Partial<Record<LossKey, string>> = {};
  LOSS_KEYS.forEach((k, i) => {
    const v = lv[k];
    if (!v || v <= 0) { lErr[k] = 'Isi angka lebih dari 0.'; return; }
    const prev = LOSS_KEYS[i - 1];
    if (prev && lv[prev] && v <= lv[prev]!) lErr[k] = `Harus lebih besar dari batas level ${i + 1} (US$ ${f.loss[prev]}).`;
  });
  // satu jawaban di satu level: jawaban yang tidak lagi punya sel = galat (notes-B PB-4)
  const unplaced = COLS.flatMap((c) => c.opts.filter(([k]) => !f.grid[c.a].includes(k)).map(([, l]) => `${c.title}: "${l}" belum punya level.`));
  const errorCount = Object.keys(lErr).length + unplaced.length;

  const changes: CfgChange[] = [];
  LOSS_KEYS.forEach((k, i) => {
    const o = config.lossThresholdsUsd[k];
    const n = lv[k];
    if (!n || n === o) return;
    const lower = SEV_LABEL[SEVERITIES[i]];
    const w = n > o ? `Kerugian US$${usd(o)}–${usd(n - 1)} menjadi ${lower}.` : `Kerugian US$${usd(n)}–${usd(o - 1)} menjadi ${SEV_LABEL[SEVERITIES[i + 1]]}.`;
    changes.push({ t: `Kerugian aset level ${i + 2} mulai US$${usd(o)} → US$${usd(n)}`, w });
  });
  COLS.forEach((c) => c.opts.forEach(([k, l]) => {
    const o = curGrid[c.a].indexOf(k);
    const n = f.grid[c.a].indexOf(k);
    if (n >= 0 && o !== n) changes.push({ t: `${c.title} "${l}": ${o >= 0 ? SEV_LABEL[SEVERITIES[o]] : 'Tidak ada'} → ${SEV_LABEL[SEVERITIES[n]]}`, w: 'Saran keparahan laporan berikutnya ikut berubah.' });
  }));
  PEMICU_ROWS.forEach((g) => g.rows.forEach(([k, l]) => {
    if (curPemicu[k] !== f.pemicu[k]) changes.push({ t: `${g.isian} "${l}": ${kdLabel(curPemicu[k])} → ${kdLabel(f.pemicu[k])}`, w: 'Saran keadaan laporan berikutnya ikut berubah.' });
  }));

  const drafts = incidents.filter((i) => i.status === 'draf');
  const version = matrixVersion(config);
  const last = (config.history ?? []).find((h) => h.key === 'matriks');
  const basisErr = f.basis.trim().length < 10 ? 'Tulis dasar perubahan (min. 10 karakter).' : null;

  const onSave = () => {
    if (basisErr) return basisErr;
    const u = DEMO_USERS[role];
    const aspek = toAspek(f.grid, curAspek);
    const next: ModuleConfig = { ...config, lossThresholdsUsd: lv as LossThresholds, aspek, pemicu: f.pemicu };
    const r = saveSection(config, 'matriks', { next, changes: changes.map((c) => c.t), basis: f.basis }, { name: u.name, role, roleLabel: u.roleLabel }, demoNow());
    if (!r.ok) return r.reason;
    // FR-KIN-29: draf terbuka dihitung ulang dengan versi baru; insiden yang sudah diajukan tetap
    const recalc = (i: Incident): Incident => {
      if (i.status !== 'draf') return i;
      const isian = isianOfIncident(i);
      const lvl = isian ? saranKeparahanOf(isian, r.config).level : i.severity;
      return { ...i, severity: lvl ?? i.severity, matriksVersi: r.version };
    };
    useDemoStore.setState((s) => ({ config: r.config, incidents: s.incidents.map(recalc) }));
    setF((p) => ({ ...p, basis: '' }));
    return null;
  };

  const count = (k: Keadaan) => PEMICU_KEYS.filter((x) => f.pemicu[x] === k).length;
  const setCell = (a: AspekKey, lvl: number, key: string) => setF((p) => {
    const col = p.grid[a].map((x) => (key && x === key ? null : x));
    col[lvl] = key || null;
    return { ...p, grid: { ...p.grid, [a]: col } };
  });
  const setLoss = (k: LossKey, v: string) => setF((p) => ({ ...p, loss: { ...p.loss, [k]: fmtRibuan(v) } }));
  const nextV = version + 1;

  return (
    <ConfigPage
      title="Matriks keparahan" historyKeys={['matriks']} historyMode="versi" changes={changes} errorCount={errorCount}
      dialogTitle={`Simpan sebagai versi ${nextV}?`} saveLabel={`Simpan versi ${nextV}`}
      toast={`Versi ${nextV} disimpan dan langsung berlaku. ${drafts.length} draf dihitung ulang.`}
      cleanCap={last ? `Versi ${version} · ${last.by} · ${formatWibFull(last.at)}` : `Versi ${version}`}
      dialogBody={(
        <>
          <div className="p-field">
            <span className="p-lbl" style={{ color: 'var(--ink)' }}>Dasar perubahan<span className="p-req">*</span></span>
            <textarea className={'p-input p-area' + (basisErr && f.basis ? ' err' : '')} aria-label="Dasar perubahan" maxLength={300} style={{ minHeight: 64 }}
              placeholder="Revisi pedoman pengamanan butir 4" value={f.basis} onChange={(e) => setF((p) => ({ ...p, basis: e.target.value }))} />
            <span className="p-help">Min. 10 karakter, mis. nomor revisi pedoman. Tampil di riwayat versi.</span>
          </div>
          <div style={{ fontSize: 13, lineHeight: '19px' }}>{drafts.length} draf yang belum diajukan dihitung ulang dengan versi {nextV}. Insiden yang sudah diajukan tetap memakai versi {version}.</div>
        </>
      )}
      onSave={onSave} onReset={() => setF(init())}
    >
      {(ro) => (
        <>
          <section className="p-card" style={{ padding: 0, overflow: 'hidden' }}>
            <div className="cf-sec">
              <h2 className="p-h2">Ambang keparahan per aspek</h2>
              <span className="p-cap">Saran keparahan = aspek tertinggi dari isian pelapor.</span>
            </div>
            <table className="p-table lk-tbl" style={{ width: '100%', tableLayout: 'fixed' }}>
              <thead>
                <tr>
                  <th style={{ paddingLeft: 20, width: 150 }}>Level</th>
                  <th style={{ verticalAlign: 'top' }}>Kerugian aset<span className="p-cap" style={{ display: 'block', fontWeight: 400, textTransform: 'none', letterSpacing: 0 }}>Perkiraan kerugian, USD</span></th>
                  {COLS.map((c, i) => (
                    <th key={c.a} style={{ verticalAlign: 'top', paddingRight: i === COLS.length - 1 ? 20 : undefined }}>
                      {c.title}<span className="p-cap" style={{ display: 'block', fontWeight: 400, textTransform: 'none', letterSpacing: 0 }}>{c.sub}</span>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {SEVERITIES.map((s, i) => {
                  const lk = LOSS_KEYS[i - 1];
                  const nk = LOSS_KEYS[i];
                  return (
                    <tr key={s}>
                      <td style={{ paddingLeft: 20, verticalAlign: 'top', paddingTop: 14 }}><span className={'p-tag ' + SEV_TAG_CLS[s]}><span className="dot"></span>{LV[i]}</span></td>
                      <td style={{ verticalAlign: 'top' }}>
                        {i === 0 ? (
                          <><span style={{ fontSize: 13 }}>{'<'} US$ {f.loss.rendah}</span><span className="p-cap" style={{ display: 'block', marginTop: 2 }}>ikut batas level 2</span></>
                        ) : ro ? <span style={{ fontSize: 13 }}>≥ US$ {f.loss[lk]}</span> : (
                          <>
                            <div style={{ display: 'flex', gap: 6, alignItems: 'center' }}>
                              <span className="p-input" style={{ height: 32, width: 44, justifyContent: 'center', fontSize: 13 }} aria-hidden="true">≥</span>
                              <span className={'p-input' + (lErr[lk] ? ' err' : f.loss[lk] !== curLoss[lk] ? ' cf-chg' : '')} style={{ height: 32, flex: 1, minWidth: 0 }}>
                                <span className="affix">US$</span>
                                <input className="num cf-num" inputMode="numeric" aria-label={`Batas bawah kerugian level ${i + 1}`} aria-invalid={lErr[lk] ? true : undefined}
                                  value={f.loss[lk]} onChange={(e) => setLoss(lk, e.target.value)} />
                              </span>
                            </div>
                            {lErr[lk] ? <span className="p-help err" role="alert" style={{ marginTop: 4 }}>{lErr[lk]}</span>
                              : <span className="p-cap" style={{ display: 'block', marginTop: 4 }}>{nk ? `sampai < US$ ${f.loss[nk]}` : 'dan seterusnya'}</span>}
                            {f.loss[lk] !== curLoss[lk] && <span className="p-cap" style={{ display: 'block' }}>sebelumnya ≥ US$ {curLoss[lk]}</span>}
                          </>
                        )}
                      </td>
                      {COLS.map((c, ci) => {
                        const v = f.grid[c.a][i];
                        const o = curGrid[c.a][i];
                        return (
                          <td key={c.a} style={{ verticalAlign: 'top', paddingRight: ci === COLS.length - 1 ? 20 : undefined }}>
                            {ro ? (v ? <span style={{ fontSize: 13 }}>{optLabel(c.a, v)}</span> : <span className="p-cap">—</span>) : (
                              <>
                                <select className={'p-input cf-sel' + (v !== o ? ' cf-chg' : '')} title={optLabel(c.a, v)} aria-label={`${c.title} level ${i + 1}`}
                                  value={v ?? ''} onChange={(e) => setCell(c.a, i, e.target.value)}>
                                  <option value="">Tidak ada</option>
                                  {c.opts.map(([k, l]) => <option key={k} value={k}>{l}</option>)}
                                </select>
                                {v !== o && <span className="p-cap" style={{ display: 'block', marginTop: 4 }}>sebelumnya {optLabel(c.a, o)}</span>}
                              </>
                            )}
                          </td>
                        );
                      })}
                    </tr>
                  );
                })}
              </tbody>
            </table>
            {unplaced.length > 0 && (
              <div style={{ padding: '0 20px 14px' }}>
                {unplaced.map((u) => <span key={u} className="cf-errt" role="alert"><Ic d={P_WARN} size={14} />{u}</span>)}
              </div>
            )}
          </section>
          <section className="p-card" style={{ padding: 0, overflow: 'hidden' }}>
            <div className="cf-sec">
              <h2 className="p-h2">Pemicu keadaan</h2>
              <span className="p-cap">Satu pemicu cukup; bila beberapa cocok, dipakai keadaan tertinggi.</span>
              <span style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginTop: 6 }}>
                <span className="p-tag s-crit">Krisis: {count('krisis')} jawaban</span>
                <span className="p-tag s-high">Darurat: {count('darurat')}</span>
                <span className="p-tag t-caution">Mendesak: {count('mendesak')}</span>
              </span>
            </div>
            <table className="p-table lk-tbl" style={{ width: '100%', tableLayout: 'fixed' }}>
              <thead><tr><th style={{ paddingLeft: 20, width: 240 }}>Isian form</th><th>Jawaban</th><th style={{ paddingRight: 20, width: 220 }}>Keadaan</th></tr></thead>
              <tbody>
                {PEMICU_ROWS.flatMap((g) => g.rows.map(([k, l], n) => (
                  <tr key={k}>
                    {n === 0 && <td rowSpan={g.rows.length} style={{ paddingLeft: 20, verticalAlign: 'top' }}><b>{g.isian}</b></td>}
                    <td>{l}</td>
                    <td style={{ paddingRight: 20 }}>
                      {ro ? <span>{kdLabel(f.pemicu[k])}</span> : (
                        <>
                          <select className={'p-input cf-sel' + (f.pemicu[k] !== curPemicu[k] ? ' cf-chg' : '')} aria-label={`Keadaan untuk ${l}`} value={f.pemicu[k] ?? ''}
                            onChange={(e) => { const v = (e.target.value || null) as Keadaan | null; setF((p) => ({ ...p, pemicu: { ...p.pemicu, [k]: v } })); }}>
                            <option value="">Tidak memicu</option>
                            {KEADAAN.map((x) => <option key={x} value={x}>{KEADAAN_LABEL[x]}</option>)}
                          </select>
                          {f.pemicu[k] !== curPemicu[k] && <span className="p-cap" style={{ display: 'block', marginTop: 4 }}>sebelumnya {kdLabel(curPemicu[k])}</span>}
                        </>
                      )}
                    </td>
                  </tr>
                )))}
              </tbody>
            </table>
            <div className="cf-when">Jawaban yang tidak tercantum (mis. Tidak ada, Tidak terganggu, Belum diketahui) tidak memicu keadaan. Pilihan keadaan: Tidak memicu, Mendesak, Darurat, Krisis.</div>
          </section>
          <section className="p-card" style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
            <h2 className="p-h2">Konversi kurs</h2>
            <span>Kerugian dalam Rupiah dikonversi ke USD dengan kurs JISDOR Bank Indonesia tanggal kejadian. Kurs disimpan bersama insiden dan tidak dihitung ulang.</span>
          </section>
          <span className="p-cap">Setiap simpan membuat versi baru yang langsung berlaku; insiden yang sudah diajukan tetap memakai versi yang tersimpan bersamanya.</span>
        </>
      )}
    </ConfigPage>
  );
}
