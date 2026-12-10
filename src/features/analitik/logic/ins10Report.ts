// Unduhan Dashboard insiden (INS-10 FR-ANI-70..84): satu snapshot angka dari tampilan yang sedang dilihat (filter + zoom),
// dipakai Excel (9 sheet SKK / 7 sheet KKKS) dan halaman PDF /laporan. Snapshot hanya berisi data dalam cakupan pengguna,
// jadi versi KKKS tidak memuat KKKS lain (FR-ANI-03). Tanpa nama pengunduh (FR-ANI-74).
import type { Cell, Sheet } from '@/lib/xlsx';

export interface Snapshot {
  skk: boolean;
  scope: string;
  periode: string;
  /** "Mengikuti filter aktif: …" */
  filters: string;
  dataPer: string;
  /** nama KKKS sendiri (versi KKKS) */
  org: string | null;
  kpi: [string, string, string][];
  dk: number;
  stCounts: [string, number][];
  wk: { wil: string; kk: string; wk: string; st: string; sejak: string; hari: number | null; tr: string; n: number }[];
  wil: { w: string; n: number; r: number; st: string; tr: string; wk: string; rep: string }[];
  attn: { jenis: string; t: string; d: string }[];
  attnCounts: { kd: number; late: number; stale: number; rep: number };
  handling: { dalam: number; tunggu: number; tutup: number; late: number; median: string };
  upaya: {
    tl: { total: number; berjalan: number; selesai: number; lewat: number; rows: Cell[][] };
    ps: { personel: number; insiden: number; belum: number; rows: Cell[][] };
    dg: { digagalkan: number; tertangkap: number; hukum: number };
    rep: Cell[][];
    wil: Cell[][];
  };
  months: { m: string; n: number; k: number }[];
  cats: [string, number][];
  catWil: Cell[][];
  wilNames: string[];
  rekap: Cell[][];
  inc: Cell[][];
  summary: string[];
  rules: [string, string, string][];
}

export const SNAP_KEY = 'perisai-insiden-demo/laporan-cakupan/v1';
export function saveSnapshot(s: Snapshot) {
  try { localStorage.setItem(SNAP_KEY, JSON.stringify(s)); } catch { /* tanpa localStorage */ }
}
export function loadSnapshot(): Snapshot | null {
  try {
    const raw = localStorage.getItem(SNAP_KEY);
    return raw ? (JSON.parse(raw) as Snapshot) : null;
  } catch {
    return null;
  }
}

const jt = (v: number) => Math.round(v * 10) / 10;
const NOTHING = 'Tidak ada data untuk filter ini';

/** 9 sheet (SKK) atau 7 sheet (KKKS, tanpa Per wilayah dan Rekap bulanan format SKK). */
export function buildSheets(s: Snapshot): Sheet[] {
  const empty = (rows: Cell[][], head: Cell[]) => (rows.length ? [head, ...rows] : [head, [NOTHING]]);
  const ringkasan: Sheet = {
    name: 'Ringkasan',
    rows: [
      ['Laporan Insiden', s.skk ? 'SKK Migas' : (s.org ?? 'KKKS')],
      ['Cakupan', s.scope],
      ['Periode', s.periode],
      ['Filter', s.filters],
      ['Data', s.dataPer],
      [],
      ['Angka utama', 'Nilai', 'Keterangan'],
      ...s.kpi,
      ['Darurat & Krisis aktif', s.dk, 'insiden berkeadaan Darurat atau Krisis yang belum berakhir'],
      [],
      ['Status WK', 'Jumlah WK'],
      ...s.stCounts,
      [],
      ['Ringkasan otomatis dari angka di laporan ini'],
      ...s.summary.map((x) => [x]),
    ],
  };
  const statusWk: Sheet = { name: 'Status WK', rows: empty(s.wk.map((w) => [...(s.skk ? [w.wil, w.kk] : []), w.wk, w.st, w.sejak, w.hari, w.tr, w.n]), [...(s.skk ? ['Wilayah', 'KKKS'] : []), 'Wilayah kerja', 'Status', 'Sejak', 'Hari', '▲▼ vs 30 hari sebelumnya', 'Insiden pada periode']) };
  const perWil: Sheet = { name: 'Per wilayah', rows: empty(s.wil.map((w) => [w.w, w.st, w.wk, w.tr, w.n, jt(w.r), w.rep]), ['Wilayah', 'Status', 'Status WK', '▲▼ vs 30 hari sebelumnya', 'Insiden', 'Kerugian (Rp juta)', 'KKKS melapor']) };
  const perhatian: Sheet = { name: 'Perlu perhatian', rows: empty(s.attn.map((a) => [a.jenis, a.t, a.d]), ['Jenis', 'Insiden atau lokasi', 'Keterangan']) };
  const u = s.upaya;
  const upaya: Sheet = {
    name: 'Upaya & mitigasi',
    rows: [
      ['Ukuran', 'Nilai', 'Rincian'],
      ['Tindak lanjut pencegahan', u.tl.total, `${u.tl.berjalan} berjalan · ${u.tl.selesai} selesai · ${u.tl.lewat} lewat tenggat`],
      ['Personel TNI/Polri', u.ps.personel, `membantu ${u.ps.insiden} insiden · ${u.ps.belum} surat belum disetujui`],
      ['Upaya digagalkan', u.dg.digagalkan, `${u.dg.tertangkap} pelaku tertangkap · ${u.dg.hukum} proses hukum`],
      ['Insiden berulang tanpa pencegahan', u.rep.length, 'aset atau titik ≤ 500 m, ≥ 2 insiden dalam 90 hari'],
      [],
      ['Tindak lanjut pencegahan', 'Tindakan', 'Wilayah kerja', 'Status'],
      ...(u.tl.rows.length ? u.tl.rows : [['Tidak ada']]),
      [],
      ['Bantuan TNI/Polri', 'Wilayah kerja', 'Instansi', 'Personel', 'Surat bantuan'],
      ...(u.ps.rows.length ? u.ps.rows : [['Tidak ada']]),
      [],
      ['Berulang tanpa pencegahan', 'Wilayah kerja', 'Insiden dalam 90 hari', 'Nomor insiden'],
      ...(u.rep.length ? u.rep : [['Tidak ada']]),
      ...(s.skk && u.wil.length ? [[], ['Per wilayah', 'Pencegahan', 'Personel', 'Digagalkan'], ...u.wil] : []),
    ],
  };
  const kat: Sheet = s.skk
    ? { name: 'Kategori × wilayah', rows: empty(s.catWil, ['Kategori', ...s.wilNames]) }
    : { name: 'Kategori', rows: empty(s.cats.map((c) => [c[0], c[1]]), ['Kategori', 'Insiden']) };
  const rekap: Sheet = { name: 'Rekap bulanan format SKK', rows: empty(s.rekap, ['Bulan', 'Wilayah', 'KKKS', 'Wilayah kerja', 'Kategori', 'Jumlah insiden']) };
  const daftar: Sheet = { name: 'Daftar insiden', rows: empty(s.inc.map((r) => (s.skk ? r : r.filter((_, i) => i !== 3))), s.skk ? ['Nomor', 'Judul', 'Kategori', 'KKKS', 'Wilayah kerja', 'Wilayah', 'Keparahan', 'Keadaan', 'Status', 'Tanggal kejadian'] : ['Nomor', 'Judul', 'Kategori', 'Wilayah kerja', 'Wilayah', 'Keparahan', 'Keadaan', 'Status', 'Tanggal kejadian']) };
  const ket: Sheet = {
    name: 'Keterangan',
    rows: [
      ['Keterangan', ''],
      ['Cakupan dan filter', s.filters],
      ['Data', s.dataPer + '. Angka dari snapshot yang sama dengan dashboard dan PDF.'],
      ['Yang dihitung', 'Hanya insiden yang sudah disetujui Pejabat Berwenang KKKS.'],
      ['Kerugian', 'Rupiah juta; Kerugian (USD) di Ringkasan memakai kurs di Konfigurasi.'],
      [],
      ['Warna status WK', 'Label', 'Aturan (dicek berurutan)'],
      ...s.rules,
      ['▲▼', 'Tren', 'Jumlah insiden 30 hari terakhir dibanding 30 hari sebelumnya, tidak bergantung pada periode.'],
    ],
  };
  return s.skk ? [ringkasan, statusWk, perWil, perhatian, upaya, kat, rekap, daftar, ket] : [ringkasan, statusWk, perhatian, upaya, kat, daftar, ket];
}
