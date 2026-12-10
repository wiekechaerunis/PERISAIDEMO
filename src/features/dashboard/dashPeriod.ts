// Periode Dashboard insiden (tombol Periode di AppBar). Pilihan sama dengan filter Periode kejadian di daftar Insiden.
// "Hari ini" dashboard = 30 Jun 2026, akhir data demo dashboard (Jan–Jun 2026), bukan jam demo aplikasi (28 Okt 2026):
// dengan jam demo, 7 hari / 30 hari / Bulan ini / 3 bulan terakhir tidak akan berisi data sama sekali. Lihat DEVIATIONS D-D1.
import { useCallback } from 'react';
import { useSearchParams } from 'react-router-dom';
import { DEMO_START, DEMO_START_KOSONG } from '@/services/mock/clock';
import { isEmptyMode } from '@/services/mock/demoMode';
import { choiceLabel, parsePeriod, periodLabel, rangeCaption, rangeOf, withPeriod, type Period } from '@/features/insiden/logic/period';

/** Tanggal acuan "hari ini" untuk preset dashboard. */
// Jalur demo 11 Des: satu jam demo (DEMO_NOW) untuk semua modul. Data contoh: 28 Okt 2026; Mulai kosong: 3 Des 2026.
const DAY0 = (isEmptyMode() ? DEMO_START_KOSONG : DEMO_START).slice(0, 10);
const BLN = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];
export const DASH_NOW = DAY0 + 'T23:59:00';
export const DASH_TODAY = DASH_NOW.slice(0, 10);
/** Rentang data demo dashboard. */
export const DATA_FROM = '2026-01-01';
export const DATA_TO = DAY0;
export const DATA_CAPTION = `1 Jan – ${Number(DAY0.slice(8, 10))} ${BLN[Number(DAY0.slice(5, 7)) - 1]} 2026`;

/** Periode yang dioper ke logika dashboard (props.periode). */
export interface DashPeriodInfo {
  from: string;
  to: string;
  /** true bila rentang mencakup seluruh data demo: angka dashboard sama persis dengan versi semester */
  full: boolean;
  /** "30 hari terakhir" atau "1–15 Mei 2026" */
  label: string;
  /** "31 Mei – 30 Jun 2026" */
  cap: string;
  /** teks untuk subjudul dan keterangan, mis. "30 hari terakhir (31 Mei – 30 Jun 2026)" */
  text: string;
  /** periode yang sama tahun lalu, untuk label pembanding "vs …": "1 Jan–30 Jun 2025", "Jun 2025", "23–30 Jun 2025" */
  prev: string;
  /** versi panjang untuk kalimat dan tooltip: "1 Jan – 30 Jun 2025", "Jun 2025" */
  prevLong: string;
}

const minusYear = (d: string) => String(Number(d.slice(0, 4)) - 1) + d.slice(4);

export function dashPeriodInfo(p: Period): DashPeriodInfo {
  const r = rangeOf(p, DASH_NOW);
  const from = r?.from ?? DATA_FROM;
  const to = r?.to ?? DATA_TO;
  const full = from <= DATA_FROM && to >= DATA_TO;
  const label = p.kind === 'custom' ? periodLabel(p) : choiceLabel(p.preset);
  const cap = r ? rangeCaption(r) : DATA_CAPTION;
  // Semua periode memakai nama pilihan + rentang, termasuk Semua waktu (masukan 27 Nov: tidak lagi "Semester I 2026");
  // rentang khusus labelnya sudah tanggal
  const text = p.kind === 'custom' ? label : `${label} (${cap})`;
  // Pembanding = periode yang sama tahun lalu (masukan PM 26 Nov), bukan semester sebelumnya
  const pr = { from: minusYear(from), to: minusYear(to) };
  // Semua waktu juga memakai rentang tanggal tahun lalu (1 Jan – 30 Jun 2025), bukan "Semester I 2025" (masukan 27 Nov)
  const prevLong = p.kind === 'preset' && p.preset === 'bulan' ? rangeCaption(pr).replace(/^1–\d+ /, '') : rangeCaption(pr);
  const prev = prevLong.replace(' – ', '–');
  return { from, to, full, label, cap, text, prev, prevLong };
}

/** Periode dashboard dari URL: tanpa parameter = Tahun berjalan (INS-10), ?periode=semua = Semua waktu. */
export function dashParsePeriod(params: URLSearchParams): Period {
  if (params.get('periode') === 'semua') return { kind: 'preset', preset: 'all' };
  if (!params.get('periode') && !params.get('dari')) return { kind: 'preset', preset: 'tahun' };
  return parsePeriod(params, DASH_TODAY);
}

/** Periode dashboard di URL (`?periode=` atau `?dari=&sampai=`), sama formatnya dengan daftar Insiden. */
export function useDashPeriod() {
  const [params, setParams] = useSearchParams();
  // INS-10 FR-ANI-10: bawaan Tahun berjalan; "Semua waktu" disimpan sebagai ?periode=semua
  const period: Period = dashParsePeriod(params);
  const setPeriod = useCallback((p: Period) => setParams((cur) => {
    const n = withPeriod(cur, p);
    if (p.kind === 'preset' && p.preset === 'all') n.set('periode', 'semua');
    return n;
  }, { replace: false }), [setParams]);
  return { period, setPeriod, info: dashPeriodInfo(period) };
}
