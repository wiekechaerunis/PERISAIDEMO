import { describe, expect, it } from 'vitest';
import { DashboardLogic } from '@/generated/DashboardLogic';
import { INC } from '@/data/dashboard';
import { matchInc } from '@/ask/answer';
import type { Period } from '@/features/insiden/logic/period';
import { dashPeriodInfo } from './dashPeriod';

type Row = [string, string, number, number, number, number, string, string, number, number];
const ROWS = INC as unknown as Row[];
const MOI: Record<string, string> = { Jan: '01', Feb: '02', Mar: '03', Apr: '04', Mei: '05', Jun: '06', Jul: '07', Agu: '08', Sep: '09', Okt: '10', Nov: '11', Des: '12' };
const dateOf = (t: string) => { const [d, m] = t.split(' '); return `2026-${MOI[m]}-${d.padStart(2, '0')}`; };
const countIn = (from: string, to: string) => ROWS.filter((r) => dateOf(r[6]) >= from && dateOf(r[6]) <= to).length;

const P = (preset: string): Period => ({ kind: 'preset', preset } as Period);
// eslint-disable-next-line @typescript-eslint/no-explicit-any
const view = (periode?: ReturnType<typeof dashPeriodInfo>, peran: 'skk' | 'kkks' = 'skk'): any => new DashboardLogic({ peran, periode }).renderVals();
const kpi = (v: { kpis: { val: string }[] }, i: number) => v.kpis[i].val;

describe('dashPeriodInfo (hari ini dashboard = DEMO_NOW 28 Okt 2026)', () => {
  it('rentang preset dan label', () => {
    expect(dashPeriodInfo(P('all'))).toMatchObject({ from: '2026-01-01', to: '2026-10-28', full: true, label: 'Semua waktu', text: 'Semua waktu (1 Jan – 28 Okt 2026)' });
    expect(dashPeriodInfo(P('7h'))).toMatchObject({ from: '2026-10-21', to: '2026-10-28', full: false, cap: '21–28 Okt 2026' });
    expect(dashPeriodInfo(P('30h'))).toMatchObject({ from: '2026-09-28', to: '2026-10-28', full: false, text: '30 hari terakhir (28 Sep – 28 Okt 2026)' });
    expect(dashPeriodInfo(P('bulan'))).toMatchObject({ from: '2026-10-01', to: '2026-10-28', full: false });
    expect(dashPeriodInfo(P('3b'))).toMatchObject({ from: '2026-07-28', to: '2026-10-28', full: false });
    expect(dashPeriodInfo(P('tahun'))).toMatchObject({ from: '2026-01-01', to: '2026-10-28', full: true, label: 'Tahun berjalan' });
    expect(dashPeriodInfo({ kind: 'custom', from: '2026-05-01', to: '2026-05-15' })).toMatchObject({ full: false, label: '1–15 Mei 2026', text: '1–15 Mei 2026' });
  });

  it('pembanding = periode yang sama tahun lalu', () => {
    expect(dashPeriodInfo(P('all'))).toMatchObject({ prev: '1 Jan–28 Okt 2025', prevLong: '1 Jan – 28 Okt 2025' });
    expect(dashPeriodInfo(P('tahun'))).toMatchObject({ prev: '1 Jan–28 Okt 2025', prevLong: '1 Jan – 28 Okt 2025' });
    expect(dashPeriodInfo(P('bulan'))).toMatchObject({ prev: 'Okt 2025', prevLong: 'Okt 2025' });
    expect(dashPeriodInfo(P('7h'))).toMatchObject({ prev: '21–28 Okt 2025' });
    expect(dashPeriodInfo({ kind: 'custom', from: '2026-05-01', to: '2026-05-15' })).toMatchObject({ prev: '1–15 Mei 2025' });
  });
});

describe('logika dashboard per periode', () => {
  it('Semua waktu = angka tanpa periode (sama persis), SKK dan KKKS', () => {
    for (const peran of ['skk', 'kkks'] as const) {
      expect(JSON.stringify(view(dashPeriodInfo(P('all')), peran))).toBe(JSON.stringify(view(undefined, peran)));
      expect(JSON.stringify(view(dashPeriodInfo(P('tahun')), peran))
        .replace(/Tahun berjalan \(1 Jan – 28 Okt 2026\)/g, 'Semua waktu (1 Jan – 28 Okt 2026)')).toBe(
        JSON.stringify(view(undefined, peran)),
      );
    }
    // data dasar Jan–Nov 2026 tanpa insiden store: desain + sebaran tambahan, Kebakaran dikeluarkan, Jul–Nov ditambahkan
    expect(kpi(view(), 0)).toBe(String(ROWS.length));
    expect(ROWS.length).toBe(247);
  });

  it('jumlah insiden per preset dihitung tepat dari tanggal lapor', () => {
    for (const k of ['7h', '30h', 'bulan', '3b']) {
      const info = dashPeriodInfo(P(k));
      const v = view(info);
      expect(kpi(v, 0)).toBe(String(countIn(info.from, info.to)));
      // INS-10 FR-ANI-13: subjudul diawali "Data per … WIB", lalu periode
      expect(v.subtitle).toContain(info.text);
    }
    const n = [view(dashPeriodInfo(P('30h'))), view(dashPeriodInfo(P('3b'))), view()].map((v) => Number(kpi(v, 0)));
    expect(n[0]).toBeLessThan(n[1]);
    expect(n[1]).toBeLessThan(n[2]);
  });

  it('tren hanya menampilkan bulan yang tercakup, totalnya = jumlah insiden', () => {
    const v3 = view(dashPeriodInfo(P('3b')));
    expect(v3.trend.map((b: { m: string }) => b.m)).toEqual(['Jul', 'Agu', 'Sep', 'Okt']);
    expect(v3.trend.reduce((s: number, b: { lbl: string }) => s + Number(b.lbl), 0)).toBe(Number(kpi(v3, 0)));
    const v7 = view(dashPeriodInfo(P('7h')));
    expect(v7.trend.map((b: { m: string }) => b.m)).toEqual(['Okt']);
    expect(v7.ikBars.map((b: { m: string }) => b.m)).toEqual(['Okt']);
    // Semua waktu: Jan–Des
    expect(view().trend.map((b: { m: string }) => b.m)).toHaveLength(10); // Jan–Okt (DEMO_NOW 28 Okt)
  });

  it('rentang khusus, KKKS, dan keterangan perkiraan', () => {
    const cu = dashPeriodInfo({ kind: 'custom', from: '2026-05-01', to: '2026-05-15' });
    const v = view(cu);
    expect(kpi(v, 0)).toBe(String(countIn('2026-05-01', '2026-05-15')));
    expect(v.kpis[0].cmp).toMatch(/^vs 1–15 Mei 2025 \(\d+\)$/);
    expect(v.aiCap.startsWith('1–15 Mei 2026')).toBe(true);
    expect(view(undefined).kpis[0].cmp).toMatch(/^vs 1 Jan–28 Okt 2025 \(\d+\)$/);
    expect(JSON.stringify(view(dashPeriodInfo(P('all'))))).not.toMatch(/Sem\. I 2025|Semester I 2025|Jan–Jun|30 Jun 2026/);
    expect(view(dashPeriodInfo(P('bulan'))).kpis[1].cmp).toMatch(/^vs Okt 2025 \(/);
    expect(JSON.stringify(view(dashPeriodInfo(P('3b'))))).not.toMatch(/Sem\. II|Semester II/);
    // INS-10: catatan kaki satu kalimat sumber data (perkiraan dicatat di kartu)
    expect(v.foot).toMatch(/^Hanya insiden yang sudah disetujui/);
    expect(v.askCtx.per).toEqual({ from: '2026-05-01', to: '2026-05-15', label: '1–15 Mei 2026' });
    const k = view(dashPeriodInfo(P('3b')), 'kkks');
    const own = ROWS.filter((r) => ['mub', 'bny'].includes(r[1]) && dateOf(r[6]) >= '2026-07-28').length;
    expect(kpi(k, 0)).toBe(String(own));
    expect(view(undefined).foot).not.toMatch(/perkiraan/);
    expect(view().subtitle).toMatch(/Data per 28 Okt 2026/);
  });

  it('Tanya data memakai periode yang sama', () => {
    const range = { from: '2026-10-01', to: '2026-10-28', label: 'Bulan ini' };
    expect(matchInc({ range }, 'skk')).toHaveLength(countIn('2026-10-01', '2026-10-28'));
    expect(matchInc({}, 'skk')).toHaveLength(247);
  });
});
