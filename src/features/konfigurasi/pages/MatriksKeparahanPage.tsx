// Konfigurasi › Insiden › Matriks keparahan (KIN-02 4.1, board CFG-MatriksKeparahan): tabel level × aspek PTK (batas bawah
// Kerugian aset USD level 2–5 bisa diubah; pemetaan jawaban form Keselamatan & kesehatan, Reputasi, Lingkungan bisa diubah
// inline per level), pemicu keadaan per jawaban (dropdown inline + ringkasan per keadaan), teks kurs. Simpan = versi baru,
// berlaku saat disimpan; insiden yang sudah diajukan tetap memakai versinya, draf terbuka dihitung ulang.
import { useState } from 'react';
import { useDemoStore } from '@/services/mock/store';
import { DEMO_USERS } from '@/lib/rbac';
import { demoNow } from '@/services/mock/clock';
import { formatWibFull } from '@/lib/format';
import {
  ASPEK_PTK, KEADAAN, KEADAAN_LABEL, PEMICU_INFO, PEMICU_KEYS, PEMICU_PTK, SEVERITIES, SEV_LABEL, SEV_TAG_CLS,
  type AspekMap, type Keadaan, type LossThresholds, type PemicuKey, type PemicuMap, type Severity,
} from '@/lib/severity';
import { matrixVersion, saveSection } from '@/services/mock/workflow.config';
import { isianOfIncident, saranKeparahanOf } from '@/features/insiden/logic/keadaan';
import type { Incident, ModuleConfig } from '@/services/types';
import { ConfigPage } from '../components/ConfigPage';
import { fmtRibuan, parseRibuan } from '../logic/values';

const LOSS_KEYS = ['rendah', 'sedang', 'tinggi', 'kritis'] as const;
type LossKey = (typeof LOSS_KEYS)[number];

/** Jawaban form per aspek yang bisa dipindah level (FR-KIN-25) */
const ANSWERS: { aspek: 'korban' | 'media' | 'tumpahan'; key: string; label: string }[] = [
  { aspek: 'korban', key: 'p3k', label: 'Luka ringan atau gejala ringan (P3K)' },
  { aspek: 'korban', key: 'klinik', label: 'Dibawa ke klinik atau RS' },
  { aspek: 'korban', key: 'berat', label: 'Luka berat atau cacat tetap' },
  { aspek: 'korban', key: 'meninggal1', label: '1 meninggal' },
  { aspek: 'korban', key: 'meninggalBanyak', label: 'Lebih dari 1 meninggal' },
  { aspek: 'media', key: 'berpotensi', label: 'Tidak ada atau berpotensi diliput' },
  { aspek: 'media', key: 'setempat', label: 'Sedikit diliput media setempat' },
  { aspek: 'media', key: 'setempat-luas', label: 'Sorotan luas media setempat' },
  { aspek: 'media', key: 'nasional', label: 'Media nasional' },
  { aspek: 'media', key: 'internasional', label: 'Media internasional' },
  { aspek: 'tumpahan', key: 'tier1', label: 'Tumpahan Tier 1 · tim darurat setempat' },
  { aspek: 'tumpahan', key: 'tier2', label: 'Tumpahan Tier 2 · butuh tim KKKS dan SKK Migas' },
  { aspek: 'tumpahan', key: 'tier3', label: 'Tumpahan Tier 3 · butuh bantuan nasional/internasional' },
];
const COLS: { aspek: 'korban' | 'media' | 'tumpahan'; title: string }[] = [
  { aspek: 'korban', title: 'Keselamatan & kesehatan' },
  { aspek: 'media', title: 'Reputasi' },
  { aspek: 'tumpahan', title: 'Lingkungan' },
];
const getA = (m: AspekMap, a: { aspek: string; key: string }) => (m as unknown as Record<string, Record<string, Severity>>)[a.aspek][a.key];

export function MatriksKeparahanPage() {
  const config = useDemoStore((s) => s.config);
  const role = useDemoStore((s) => s.role);
  const incidents = useDemoStore((s) => s.incidents);
  const curAspek = config.aspek ?? ASPEK_PTK;
  const curPemicu = config.pemicu ?? PEMICU_PTK;
  const init = () => ({
    loss: Object.fromEntries(LOSS_KEYS.map((k) => [k, fmtRibuan(String(config.lossThresholdsUsd[k]))])) as Record<LossKey, string>,
    aspek: JSON.parse(JSON.stringify(curAspek)) as AspekMap,
    pemicu: { ...curPemicu } as PemicuMap,
    basis: '',
  });
  const [f, setF] = useState(init);
  const lv = Object.fromEntries(LOSS_KEYS.map((k) => [k, parseRibuan(f.loss[k])])) as Record<LossKey, number | null>;
  const lErr: Partial<Record<LossKey, string>> = {};
  LOSS_KEYS.forEach((k, i) => {
    const v = lv[k];
    if (!v || v <= 0) { lErr[k] = 'Isi angka lebih dari 0.'; return; }
    const prev = LOSS_KEYS[i - 1];
    if (prev && lv[prev] && v <= lv[prev]!) lErr[k] = `Harus lebih besar dari batas level ${i + 1} (US$ ${lv[prev]!.toLocaleString('id-ID')}).`;
  });
  const errorCount = Object.keys(lErr).length;

  const changes: string[] = [];
  LOSS_KEYS.forEach((k, i) => { if (lv[k] && lv[k] !== config.lossThresholdsUsd[k]) changes.push(`Kerugian aset level ${i + 2}: US$ ${config.lossThresholdsUsd[k].toLocaleString('id-ID')} → US$ ${lv[k]!.toLocaleString('id-ID')}`); });
  ANSWERS.forEach((a) => { const o = getA(curAspek, a), n = getA(f.aspek, a); if (o !== n) changes.push(`${a.label}: ${SEV_LABEL[o]} → ${SEV_LABEL[n]}`); });
  PEMICU_KEYS.forEach((k) => { const o = curPemicu[k], n = f.pemicu[k]; if (o !== n) changes.push(`Pemicu "${PEMICU_INFO[k].jawaban}" (${PEMICU_INFO[k].isian}): ${o ? KEADAAN_LABEL[o] : 'tidak memicu'} → ${n ? KEADAAN_LABEL[n] : 'tidak memicu'}`); });

  const drafts = incidents.filter((i) => i.status === 'draf');
  const version = matrixVersion(config);
  const last = (config.history ?? []).find((h) => h.key === 'matriks');
  const basisErr = f.basis.trim().length < 10 ? 'Tulis dasar perubahan (min. 10 karakter).' : null;

  const onSave = () => {
    if (basisErr) return basisErr;
    const u = DEMO_USERS[role];
    const next: ModuleConfig = { ...config, lossThresholdsUsd: lv as LossThresholds, aspek: f.aspek, pemicu: f.pemicu };
    const r = saveSection(config, 'matriks', { next, changes, basis: f.basis }, { name: u.name, role, roleLabel: u.roleLabel }, demoNow());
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

  const ringkas = KEADAAN.slice().reverse().map((k) => `${KEADAAN_LABEL[k]}: ${PEMICU_KEYS.filter((x) => f.pemicu[x] === k).length} jawaban`).join(' · ');
  const groups = [...new Set(PEMICU_KEYS.map((k) => PEMICU_INFO[k].isian))];

  return (
    <ConfigPage
      title="Matriks keparahan" historyKeys={['matriks']} changes={changes} errorCount={errorCount}
      rule={`Versi ${version + 1} berlaku saat disimpan; insiden yang sudah diajukan tetap memakai versinya`}
      dialogExtra={<span className="p-cap" style={{ color: 'var(--ink)' }}>{drafts.length} draf terbuka akan dihitung ulang.</span>}
      dialogBody={(
        <div className="p-field">
          <span className="p-lbl" style={{ color: 'var(--ink)' }}>Dasar perubahan<span className="p-req">*</span></span>
          <textarea className={'p-input p-area' + (basisErr && f.basis ? ' err' : '')} aria-label="Dasar perubahan" maxLength={300} style={{ minHeight: 64 }}
            placeholder="mis. Revisi PTK 005 Rev 03" value={f.basis} onChange={(e) => setF((p) => ({ ...p, basis: e.target.value }))} />
          <span className="p-help">Min. 10 karakter, mis. nomor revisi aturan. Tampil di Riwayat.</span>
        </div>
      )}
      onSave={onSave} onReset={() => setF(init())}
    >
      {(ro) => (
        <>
          <section className="p-card in-sec">
            <div className="lk-card-head" style={{ marginBottom: 0 }}>
              <h2 className="in-h" style={{ margin: 0 }}>Ambang aspek</h2>
              <span className="p-cap">Versi {version}{last ? ` · disimpan ${formatWibFull(last.at)} · ${last.basis ?? ''}` : ''}</span>
            </div>
            <span className="p-cap">Saran keparahan = level tertinggi dari semua aspek yang terisi. Kondisi operasi tidak menaikkan keparahan.</span>
            <div style={{ overflowX: 'auto' }}>
              <table className="p-table lk-tbl" style={{ minWidth: 820 }}>
                <thead>
                  <tr><th style={{ paddingLeft: 16 }}>Level</th><th>Kerugian aset (USD)</th>{COLS.map((c) => <th key={c.aspek}>{c.title}</th>)}</tr>
                </thead>
                <tbody>
                  {SEVERITIES.map((s, i) => (
                    <tr key={s}>
                      <td style={{ paddingLeft: 16, whiteSpace: 'nowrap' }}><span className={'p-tag ' + SEV_TAG_CLS[s]}><span className="dot"></span>{SEV_LABEL[s]}</span></td>
                      <td>
                        {i === 0 ? (
                          <span className="p-cap">Di bawah batas level 2</span>
                        ) : (
                          <span style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
                            <span style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                              <span className="p-cap">{i === 4 ? '>' : '≥'}</span>
                              <span className={'p-input' + (lErr[LOSS_KEYS[i - 1]] ? ' err' : '')} style={{ height: 32, width: 150 }}>
                                <span className="affix">US$</span>
                                <input className="num" inputMode="numeric" aria-label={`Batas bawah kerugian level ${i + 1}`} disabled={ro} value={f.loss[LOSS_KEYS[i - 1]]}
                                  onChange={(e) => { const v = fmtRibuan(e.target.value); setF((p) => ({ ...p, loss: { ...p.loss, [LOSS_KEYS[i - 1]]: v } })); }}
                                  style={{ border: 0, outline: 0, background: 'none', font: 'inherit', color: 'inherit', minWidth: 0, width: '100%', textAlign: 'right' }} />
                              </span>
                            </span>
                            {lErr[LOSS_KEYS[i - 1]] && <span className="p-help err" role="alert">{lErr[LOSS_KEYS[i - 1]]}</span>}
                          </span>
                        )}
                      </td>
                      {COLS.map((c) => (
                        <td key={c.aspek}>
                          <span style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
                            {ANSWERS.filter((a) => a.aspek === c.aspek && getA(f.aspek, a) === s).map((a) => (
                              <label key={a.key} style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 12 }}>
                                <span style={{ flex: 1 }}>{a.label}</span>
                                {!ro && (
                                  <select className="p-select-sm" aria-label={`Level ${a.label}`} value={s}
                                    onChange={(e) => { const v = e.target.value as Severity; setF((p) => { const m = JSON.parse(JSON.stringify(p.aspek)); m[a.aspek][a.key] = v; return { ...p, aspek: m }; }); }}>
                                    {SEVERITIES.map((x) => <option key={x} value={x}>{SEV_LABEL[x]}</option>)}
                                  </select>
                                )}
                              </label>
                            ))}
                            {c.aspek === 'tumpahan' && (s === 'rendah' || s === 'tinggi') && !ANSWERS.some((a) => a.aspek === 'tumpahan' && getA(f.aspek, a) === s) && (
                              <span className="p-cap">Tanpa jawaban form; Pejabat menaikkan bila area sensitif atau kerusakan cukup luas.</span>
                            )}
                          </span>
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
          <section className="p-card in-sec">
            <h2 className="in-h">Pemicu keadaan</h2>
            <span className="p-cap">{ringkas}. Satu pemicu cukup; bila beberapa cocok dipakai keadaan paling tinggi. Jawaban yang tidak memicu (Tidak ada, Tidak terganggu, Belum diketahui) tidak dicantumkan.</span>
            <table className="p-table lk-tbl">
              <thead><tr><th style={{ paddingLeft: 16 }}>Isian di form</th><th>Jawaban</th><th style={{ paddingRight: 16 }}>Keadaan</th></tr></thead>
              <tbody>
                {groups.flatMap((g) => PEMICU_KEYS.filter((k) => PEMICU_INFO[k].isian === g).map((k, n) => (
                  <tr key={k}>
                    <td style={{ paddingLeft: 16 }}>{n === 0 ? <b>{g}</b> : ''}</td>
                    <td>{PEMICU_INFO[k].jawaban}</td>
                    <td style={{ paddingRight: 16 }}>
                      <select className="p-select-sm" aria-label={`Keadaan untuk ${PEMICU_INFO[k].jawaban}`} disabled={ro} value={f.pemicu[k] ?? ''}
                        onChange={(e) => { const v = (e.target.value || null) as Keadaan | null; setF((p) => ({ ...p, pemicu: { ...p.pemicu, [k as PemicuKey]: v } })); }}>
                        <option value="">Tidak memicu</option>
                        {KEADAAN.map((x) => <option key={x} value={x}>{KEADAAN_LABEL[x]}</option>)}
                      </select>
                    </td>
                  </tr>
                )))}
              </tbody>
            </table>
          </section>
          <section className="p-card in-sec">
            <h2 className="in-h">Konversi kurs</h2>
            <span>Kerugian dalam Rupiah dikonversi ke USD dengan kurs JISDOR Bank Indonesia tanggal kejadian; kurs disimpan bersama insiden.</span>
          </section>
        </>
      )}
    </ConfigPage>
  );
}
