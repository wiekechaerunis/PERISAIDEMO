import { describe, expect, it } from 'vitest';
import { DashboardLogic } from '@/generated/DashboardLogic';
import { DASH_LIVE, countPrestasi, syncPrestasi } from '@/data/dashboardLive';
import { seedState } from '@/services/mock/seed';
import { SHOW_AI_FINDINGS } from './flags';
import type { Incident } from '@/services/types';

// eslint-disable-next-line @typescript-eslint/no-explicit-any
const logic = (peran: 'skk' | 'kkks' = 'skk', p: Record<string, unknown> = {}): any => new DashboardLogic({ peran, ...p });

describe('Dashboard board 3 Des', () => {
  it('Temuan AI disembunyikan lewat bendera', () => expect(SHOW_AI_FINDINGS).toBe(false));

  it('KPI ringkas 5 angka dan isi filter Kerawanan / Insiden', () => {
    const d = logic();
    expect(d.renderVals().kpi5.map((k: { l: string }) => k.l)).toEqual(['Insiden', 'Kerawanan', 'Kerugian (USD)', 'Upaya digagalkan', 'KKKS mengirim laporan']);
    d.setState({ jenis: 'kerawanan' });
    expect(d.renderVals().kpi5.map((k: { l: string }) => k.l)).toEqual(['Kerawanan', 'Upaya digagalkan', 'Naik jadi insiden', 'Pelaku tertangkap', 'KKKS mengirim laporan']);
    d.setState({ jenis: 'insiden' });
    expect(d.renderVals().kpi5[1]).toMatchObject({ v: '–', s: 'disembunyikan oleh filter' });
    // INS-10 FR-ANI-50: KKKS 4 angka (tanpa KKKS mengirim laporan)
    expect(logic('kkks').renderVals().kpi5.length).toBe(4);
  });

  it('tanpa DTT: sakelar tidak berpengaruh, filter berurutan Wilayah, KKKS, Kategori, Status WK', () => {
    const v = logic('skk', { dtt: true }).renderVals();
    expect(v.dtt).toBe(false);
    expect(v.filters.map((f: { k: string }) => f.k)).toEqual(['Wilayah', 'KKKS', 'Kategori', 'Status WK']);
    expect(v.foot).toMatch(/^Hanya insiden yang sudah disetujui\./);
    expect(v.foot).not.toMatch(/demo/i);
  });

  it('kartu wilayah nasional: 6 kartu, Pamalu Belum ada data, status WK berlabel', () => {
    const v = logic().renderVals();
    expect(v.pills).toHaveLength(6);
    const pml = v.pills.find((p: { hid: string }) => p.hid === 'pml');
    expect(pml).toMatchObject({ num: '–', wm: 'belum ada laporan', kb: false, stL: 'Belum ada data' });
    expect(v.pills.map((p: { n: string }) => p.n)).toContain('Kantor Pusat');
    const sbs = v.pills.find((p: { hid: string }) => p.hid === 'sbs');
    expect(sbs.wm).toMatch(/^insiden · Rp/);
    expect(sbs.stk).toHaveLength(5);
    expect(v.hint).toBe('Klik wilayah untuk melihat area insiden di dalamnya');
  });

  it('Upaya & mitigasi: tiga kartu (TL pencegahan, Personel TNI/Polri, Upaya digagalkan), per wilayah, KKKS', () => {
    const d = logic();
    const ks = d.renderVals().prK;
    expect(ks.map((k: { l: string }) => k.l)).toEqual(['Tindak lanjut pencegahan', 'Personel TNI/Polri', 'Upaya digagalkan']);
    expect(ks[2]).toMatchObject({ v: '78', s: '29 pelaku tertangkap · 69 proses hukum' });
    expect(d.renderVals().prRows.map((r: { n: string }) => r.n)).toContain('Kantor Pusat');
    d.setState({ z: 'sbs' });
    expect(d.renderVals().prK[2].v).toBe('27');
    expect(d.renderVals().prHasRows).toBe(false);
    expect(logic('kkks').renderVals().prK[2].v).toBe('15');
  });

  it('Grafik: baris terbanyak di atas, tanpa baris 0, klik kembali ke Peta dan zoom', () => {
    const d = logic();
    d.setState({ view: 'grafik' });
    const v = d.renderVals();
    expect(v.isGrafik).toBe(true);
    const c = v.grRows.map((r: { c: number }) => r.c);
    expect(c).toEqual([...c].sort((a, b) => b - a));
    expect(c.every((n: number) => n > 0)).toBe(true);
    v.grRows[0].go();
    expect(d.state.view).toBe('peta');
    expect(d.state.z).not.toBe('nat');
  });

  it('Prestasi ikut store: selisih terhadap seed (insiden ditutup Keduanya, Proses hukum, kerawanan Upaya digagalkan)', () => {
    const sd = seedState();
    const incidents = sd.incidents.map((i) => (i.no === 'INS-SEN-2026-0007'
      ? ({ ...i, status: 'ditutup', handling: { ...(i.handling ?? { notes: [] }), closure: { ...(i.handling?.closure ?? {}), result: 'keduanya', legal: { status: 'dilaporkan' } } } } as Incident)
      : i));
    const kerawanan = [...sd.kerawanan, { ...sd.kerawanan[0], no: 'KRW-SEN-2026-0999', kind: 'Upaya digagalkan' }];
    expect(countPrestasi(incidents, kerawanan).own.map((v, i) => v - countPrestasi(sd.incidents, sd.kerawanan).own[i])).toEqual([2, 1, 1]);
    syncPrestasi(incidents, kerawanan, () => ({ incidents: sd.incidents, kerawanan: sd.kerawanan }));
    expect(DASH_LIVE.pres.own).toEqual([2, 1, 1]);
    expect(logic('kkks').renderVals().prK[2]).toMatchObject({ v: '17', s: '7 pelaku tertangkap · 19 proses hukum' });
    syncPrestasi(sd.incidents, sd.kerawanan, () => sd);
    expect(DASH_LIVE.pres.own).toEqual([0, 0, 0]);
  });
});
