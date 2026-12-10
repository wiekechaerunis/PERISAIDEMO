import { describe, expect, it } from 'vitest';
import { DashboardLogic } from '@/generated/DashboardLogic';
import { DASH_LIVE, countPrestasi, syncDashboard, syncPrestasi } from '@/data/dashboardLive';
import { DEMO_START } from '@/services/mock/clock';
import { upayaOf } from './Dashboard';
import type { Kerawanan } from '@/services/types';
import { seedState } from '@/services/mock/seed';
import { SHOW_AI_FINDINGS } from './flags';
import type { Incident } from '@/services/types';

// eslint-disable-next-line @typescript-eslint/no-explicit-any
const logic = (peran: 'skk' | 'kkks' = 'skk', p: Record<string, unknown> = {}): any => new DashboardLogic({ peran, ...p });

const x10Of = (incidents: Incident[], kerawanan: Kerawanan[]) => ({
  ref: DEMO_START, st: {}, waspadaHari: 30, staleH: { mendesak: 12, darurat: 12, krisis: 6, tanpa: 72 }, kurs: 16000, periode: {}, place: {}, krw: [],
  fus: seedState().followUps.map((f) => ({ no: f.no, incidentNo: f.incidentNo, tujuan: f.tujuan, status: f.status, dueAt: f.dueAt, action: f.action })),
  upaya: upayaOf(incidents, kerawanan), range: { from: '2026-01-01', to: DEMO_START.slice(0, 10) },
});

describe('Dashboard board 3 Des', () => {
  it('Temuan AI disembunyikan lewat bendera', () => expect(SHOW_AI_FINDINGS).toBe(false));

  it('KPI ringkas 5 angka dan isi filter Kerawanan / Insiden', () => {
    const d = logic();
    expect(d.renderVals().kpi5.map((k: { l: string }) => k.l)).toEqual(['Insiden', 'Kerawanan', 'Kerugian', 'Upaya digagalkan', 'KKKS melapor (Okt 2026)']);
    // paritas board 10 Des (A-3): pembanding semua kartu "Periode sama 2025: …", kerugian ringkas US$
    const k0 = d.renderVals().kpi5;
    expect(k0.slice(0, 4).every((k: { s: string }) => /^Periode sama 2025: /.test(k.s))).toBe(true);
    expect(k0[2].v).toMatch(/^US\$\d+ rb$/);
    expect(k0[4].s).toMatch(/^dari \d+ KKKS · tanpa pembanding$/);
    d.setState({ jenis: 'kerawanan' });
    expect(d.renderVals().kpi5.map((k: { l: string }) => k.l)).toEqual(['Kerawanan', 'Upaya digagalkan', 'Naik jadi insiden', 'Pelaku tertangkap', 'KKKS melapor (Okt 2026)']);
    d.setState({ jenis: 'insiden' });
    expect(d.renderVals().kpi5[1]).toMatchObject({ v: '–', s: 'disembunyikan oleh filter' });
    // INS-10 FR-ANI-50: KKKS 4 angka (tanpa KKKS mengirim laporan)
    expect(logic('kkks').renderVals().kpi5.length).toBe(4);
  });

  it('tanpa DTT: sakelar tidak berpengaruh; bar filter 3 kontrol (Jenis, Lokasi, Filter) seperti board 10 Des', () => {
    const v = logic('skk', { dtt: true }).renderVals();
    expect(v.dtt).toBe(false);
    expect([v.lokK, v.lokV]).toEqual(['Lokasi', 'Semua']);
    expect(v.stChips.map((c: { t: string }) => c.t)).toEqual(['Semua', 'Krisis/Darurat', 'Waspada', 'Normal', 'Belum ada data']);
    expect(v.katChips[0].t).toBe('Semua');
    expect(v.fCnt).toBe(false);
    expect(logic('kkks').renderVals().lokK).toBe('Wilayah kerja');
    expect(v.foot).toBe('Hanya insiden terverifikasi. Dashboard, PDF, dan Excel memakai data yang sama. Arsir = wilayah belum ada laporan. Batas wilayah: Kemendagri 2025.');
    expect(logic('kkks').renderVals().foot).not.toMatch(/Arsir/);
    expect(v.foot).not.toMatch(/demo/i);
  });

  it('kartu wilayah nasional: 6 kartu, Pamalu Belum ada data, status WK berlabel', () => {
    const v = logic().renderVals();
    expect(v.pills).toHaveLength(6);
    const pml = v.pills.find((p: { hid: string }) => p.hid === 'pml');
    expect(pml).toMatchObject({ num: '–', wm: '0 dari 12 KKKS melapor', kb: false, stL: 'Belum ada data' });
    expect(v.pills.map((p: { n: string }) => p.n)).toContain('Kantor Pusat');
    const sbs = v.pills.find((p: { hid: string }) => p.hid === 'sbs');
    expect(sbs.wm).toMatch(/^\d WK · kerugian US\$\d+( rb)?$/);
    expect(v.hint).toBe('Klik wilayah untuk melihat status tiap WK di dalamnya');
    // A-4: 6 bidang wilayah; Pamalu diarsir
    expect(v.regs).toHaveLength(6);
    expect(v.regs.find((r: { w: string }) => r.w === 'pml').bg).toMatch(/^repeating-linear-gradient\(135deg/);
    expect(JSON.stringify(v)).not.toMatch(/Rp\d/);
  });

  // jalur demo 11 Des D0-2: angka Upaya & mitigasi dihitung dari store; angka kartu = jumlah baris rincian
  it('Upaya & mitigasi: tiga kartu dari store, angka kartu = jumlah baris rincian, per wilayah, KKKS', () => {
    const sd = seedState();
    syncDashboard(sd.incidents, []);
    const d = logic('skk', { x10: x10Of(sd.incidents, sd.kerawanan) });
    const ks = d.renderVals().prK;
    expect(ks.map((k: { l: string }) => k.l)).toEqual(['Tindak lanjut pencegahan', 'Personel TNI/Polri', 'Upaya digagalkan']);
    d.setState({ prOpen: 'ps' });
    const ps = d.renderVals().prItems;
    expect(ks[1].s).toMatch(new RegExp('^membantu ' + ps.length + ' insiden'));
    expect(ps.map((r: { no: string }) => r.no)).toEqual(expect.arrayContaining(['INS-SEN-2026-0004', 'INS-SEN-2026-0013']));
    expect(ps.find((r: { no: string }) => r.no === 'INS-SEN-2026-0004').t).toBe('Polsek Musi Banyuasin · 6 personel');
    d.setState({ prOpen: 0 });
    expect(d.renderVals().prItems).toHaveLength(Number(ks[2].v));
    expect(Number(ks[2].v)).toBeGreaterThan(0);
    d.setState({ prOpen: 'tl' });
    expect(d.renderVals().prItems).toHaveLength(Number(ks[0].v));
    d.setState({ prOpen: null, z: 'sbs' });
    expect(d.renderVals().prHasRows).toBe(false);
    expect(logic('kkks', { x10: x10Of(sd.incidents, sd.kerawanan) }).renderVals().prK).toHaveLength(3);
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
    // kartu Upaya digagalkan dihitung dari store: +2 baris (insiden Keduanya + kerawanan), +1 tertangkap, +1 proses hukum
    syncDashboard(sd.incidents, []);
    const k0 = logic('kkks', { x10: x10Of(sd.incidents, sd.kerawanan) }).renderVals().prK[2];
    syncDashboard(incidents, []);
    const k1 = logic('kkks', { x10: x10Of(incidents, kerawanan) }).renderVals().prK[2];
    expect(Number(k1.v) - Number(k0.v)).toBe(2);
    const n = (s: string) => s.match(/\d+/g)!.map(Number);
    expect(n(k1.s)[0] - n(k0.s)[0]).toBe(1);
    expect(n(k1.s)[1] - n(k0.s)[1]).toBe(1);
    syncPrestasi(sd.incidents, sd.kerawanan, () => sd);
    syncDashboard(sd.incidents, []);
    expect(DASH_LIVE.pres.own).toEqual([0, 0, 0]);
  });
});
