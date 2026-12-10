/* eslint-disable @typescript-eslint/no-explicit-any */
import { afterEach, describe, expect, it } from 'vitest';
import { DashboardLogic } from '@/generated/DashboardLogic';
import { A0, INC } from '@/data/dashboard';
import { syncDashboard } from '@/data/dashboardLive';
import { seedState } from '@/services/mock/seed';
import { attention, repeatGroups, ringkasan, trendText, wkStatuses, type FuLite } from './ins10';
import { buildSheets } from './ins10Report';
import type { X10Ctx } from './ins10View';
import type { Incident } from '@/services/types';

// Paritas board 10 Des: data per 9 Des 2026
const REF = '2026-12-09T08:00:00';
const st = (waspadaHari = 30) => wkStatuses({ rows: INC as any, areas: A0 as any, kerawanan: [], ref: REF, waspadaHari });
const ctx = (over: Partial<X10Ctx> = {}): X10Ctx => ({
  ref: REF, st: st(), waspadaHari: 30, staleH: { mendesak: 12, darurat: 12, krisis: 6, tanpa: 72 }, fus: [], krw: [], kurs: 16000, periode: { periode: 'tahun' }, place: {}, ...over,
});
const logic = (peran: 'skk' | 'kkks', x10: X10Ctx, state: Record<string, unknown> = {}) => {
  const d: any = new DashboardLogic({ peran, x10 });
  if (Object.keys(state).length) d.setState(state);
  return d;
};

describe('INS-10 status WK (Tabel W-1)', () => {
  afterEach(() => { syncDashboard([], []); });

  it('0013 Darurat disetujui → WK Batu Ampar Merah, Sumbagsel Merah, paling atas di Perlu perhatian', () => {
    syncDashboard(seedState().incidents, []);
    const s = st();
    expect(s.bny.k).toBe('m');
    expect(s.bny.since).toBe('2026-10-28');
    const v = logic('skk', ctx({ st: s })).renderVals();
    expect(v.pills.find((p: any) => p.hid === 'sbs')).toMatchObject({ stK: 'm', stL: 'Krisis/Darurat' });
    expect(v.attn[0]).toMatchObject({ jenis: 'kd', no: 'INS-SEN-2026-0013' });
    expect(v.attn[0].t).toMatch(/^INS-SEN-2026-0013 · Darurat sejak 28 Okt$/);
    // paritas board 10 Des: + INS Darurat data dasar di WK Deli Hilir (Sumbagut Krisis/Darurat seperti board)
    expect(v.pills.find((p: any) => p.hid === 'sbu')).toMatchObject({ stK: 'm' });
    expect(v.stSum.find((g: any) => g.k === 'm').v).toBe('2');
    expect(v.dk.v).toBe('2');
    expect(v.dk.to).toBe('/insiden?periode=tahun&keadaan=darurat%2Ckrisis&status=dalam-penanganan%2Cminta-ditutup');
  });

  it('keadaan 0013 diakhiri → WK turun ke Kuning (0005 Mendesak lewat tenggat), tidak ada Merah', () => {
    const inc = seedState().incidents.map((i): Incident => (i.no === 'INS-SEN-2026-0013' ? { ...i, keadaanBerakhir: '2026-10-28T15:00:00' } : i));
    syncDashboard(inc, []);
    const s = st();
    expect(s.bny.k).toBe('k');
    expect(Object.entries(s).filter(([, x]) => x.k === 'm').map(([id]) => id)).toEqual(['lgk']);
  });

  it('jendela Waspada dari Konfigurasi: WK dengan kejadian terakhir 19 hari lalu Waspada di 30 hari, Normal di 14 hari', () => {
    // paritas board 10 Des: Kalsul tanpa insiden, contoh memakai satu baris di WK Bengawan Tengah
    const r = ['X', 'bjn', 0, 1, 2, 0, '20 Nov', 't', 3, 10, null, 0, null, null, '2026-11-20', null, '2026-11-20', null, null, [], null, 0];
    const w = (n: number) => wkStatuses({ rows: [r], areas: A0 as any, kerawanan: [], ref: REF, waspadaHari: n }).bjn;
    expect(w(30)).toMatchObject({ k: 'k', last: '2026-11-20' });
    const n = w(14);
    expect(n.k).toBe('h');
    expect(n.since).toBe('2026-12-05');
    expect(n.days).toBe(4);
    // laporan nihil (Kalsul di board): Normal, bukan Belum ada data
    expect(wkStatuses({ rows: [], areas: A0 as any, kerawanan: [], ref: REF, waspadaHari: 30, nihil: ['kkr'] }).kkr.k).toBe('h');
  });

  it('Belum ada data: WK tanpa laporan abu-abu; mode kosong semua abu-abu tanpa NaN/Infinity/–%', () => {
    syncDashboard([], []);
    const s = wkStatuses({ rows: [], areas: A0 as any, kerawanan: [], ref: REF, waspadaHari: 30 });
    expect(Object.values(s).every((x) => x.k === 'a')).toBe(true);
    expect(trendText(0, 0)).toBe('');
    expect(trendText(3, 0)).toBe('▲ 3 insiden');
    expect(trendText(1, 2)).toBe('▼ 50%');
  });
});

describe('INS-10 berulang tanpa pencegahan, Perlu perhatian, ringkasan', () => {
  it('≥ 2 insiden di aset sama dalam 90 hari tanpa TL Pencegahan; hilang setelah ada TL Pencegahan', () => {
    syncDashboard([], []);
    const g = repeatGroups(INC as any, [], REF);
    expect(g.map((x) => x.aset).sort()).toEqual(['Jalur pipa DH km 12', 'Sumur ADR-07']);
    const fu: FuLite = { no: 'TL-1', incidentNo: g[0].latest, tujuan: 'pencegahan', status: 'belum-dimulai', dueAt: '2026-12-20T17:00:00', action: 'Patroli' };
    expect(repeatGroups(INC as any, [fu], REF).map((x) => x.key)).not.toContain(g[0].key);
    expect(repeatGroups(INC as any, [{ ...fu, status: 'dibatalkan' }], REF).map((x) => x.key)).toContain(g[0].key);
  });

  it('titik ≤ 500 m tanpa aset juga dihitung', () => {
    const row = (no: string, lat: number, d: string) => [no, 'mub', 0, 1, 0, 0, '1 Nov', 't', 0, 10, null, 0, null, null, d, null, d, lat, 104, [], null, 1];
    expect(repeatGroups([row('A', -2.9, '2026-11-01'), row('B', -2.9035, '2026-11-20')], [], REF, { aset: {} })).toHaveLength(1);
    expect(repeatGroups([row('A', -2.9, '2026-11-01'), row('B', -2.91, '2026-11-20')], [], REF, { aset: {} })).toHaveLength(0);
  });

  it('Perlu perhatian: maks. 5 per jenis lalu "dan n lainnya"; insiden dua kondisi tampil sekali', () => {
    const r = (no: string, late: number, kd: string | null) => [no, 'mub', 0, 1, 0, late, '1 Nov', 't', 0, 10, null, 0, null, kd, '2026-11-01', kd ? '2026-11-01' : null, REF, null, null, [], null, 1];
    const rows = [r('K1', 1, 'darurat'), ...['L1', 'L2', 'L3', 'L4', 'L5', 'L6', 'L7'].map((n) => r(n, 1, null))];
    const a = attention({ rows, areaOf: () => ({ id: 'mub', w: 'sbs', name: 'Musi Banyuasin', kk: 'x', wk: 'WK Andalas Darat' }), catName: () => 'Pencurian', groups: [], ref: REF, staleH: { mendesak: 12, darurat: 12, krisis: 6, tanpa: 72 }, skk: true });
    expect(a.rows.map((x) => x.no ?? 'more')).toEqual(['K1', 'L1', 'L2', 'L3', 'L4', 'L5', 'more']);
    expect(a.rows[6].t).toBe('dan 2 insiden lewat tenggat lainnya');
    expect(a.total).toBe(8);
  });

  it('ringkasan otomatis berbasis aturan: tanpa pembanding tidak menulis persen kosong', () => {
    const s = ringkasan({ periode: 'Tahun berjalan', n: 0, nPrev: null, rp: 0, rpPrev: null, dkWk: [], late: 0, tlLate: 0, rep: 0 });
    expect(s.join(' ')).not.toMatch(/NaN|Infinity|–%/);
    expect(s).toContain('Tidak ada hal yang perlu perhatian khusus pada periode ini.');
  });
});

describe('INS-10 unduhan', () => {
  it('Excel SKK 9 sheet, KKKS 7 sheet; zoom Sumbagsel hanya berisi WK Sumbagsel', () => {
    syncDashboard(seedState().incidents, []);
    const skk = logic('skk', ctx(), { z: 'sbs' }).renderVals().snapshot();
    const sh = buildSheets(skk);
    expect(sh.map((x) => x.name)).toEqual(['Ringkasan', 'Status WK', 'Per wilayah', 'Perlu perhatian', 'Upaya & mitigasi', 'Kategori × wilayah', 'Rekap bulanan format SKK', 'Daftar insiden', 'Keterangan']);
    expect(skk.wk.every((w: any) => w.wil === 'Sumbagsel')).toBe(true);
    expect(skk.inc.every((r: any) => r[5] === 'Sumbagsel')).toBe(true);
    const kk = logic('kkks', ctx()).renderVals().snapshot();
    const ks = buildSheets(kk);
    expect(ks).toHaveLength(7);
    const all = JSON.stringify(ks);
    for (const other of ['PT Deli Raya Hulu', 'PT Lintas Andalas Petro', 'PT Lembayung Petro', 'Sumbagut', 'WK Deli Hilir']) expect(all).not.toContain(other);
  });
});
