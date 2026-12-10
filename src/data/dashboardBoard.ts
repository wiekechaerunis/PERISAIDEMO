// Paritas board Dashboard (UI audit 10 Des 2026, butir A-11): data dasar dashboard disamakan dengan board
// (https://claude.ai/artifact/PyLjQVtjsxj1gYcPqsSssD, Dashboard.dc.html renderVals): 93 insiden terverifikasi Jan–9 Des 2026
// (termasuk 7 insiden seed Daftar), kerugian US$86 rb, status wilayah sesuai `STW` board
// (Sumbagut dan Sumbagsel Krisis/Darurat, Kantor Pusat dan Jabanusa Waspada, Kalsul Normal, Pamalu Belum ada data).
// Dipanggil di akhir extendDashboard (src/data/dashboardExtra.ts), jadi ikut terpasang bila generator dijalankan ulang.
// Selisih yang tersisa dicatat di docs/paritas/notes-A.md (PA-2..PA-5).

type Row = unknown[];

/** Jumlah insiden data dasar per area (board A0, dikurangi insiden seed Daftar yang masuk area itu: mub 5, bny 2). */
const TARGET: Record<string, number> = { lgk: 17, bkl: 6, sik: 15, mub: 10, bny: 7, mre: 8, tjb: 6, idm: 7, krw: 7, bjn: 2, grs: 1 };
/** Jumlah insiden nasional per bulan Jan–Des di board (T di renderVals, total 93), dikurangi seed Daftar (Jan 1, Sep 1, Okt 5). */
const MONTH_BASE = [6, 5, 6, 7, 9, 7, 8, 10, 7, 2, 11, 8];
/** Kerugian data dasar per area (jt Rp). Board total 1.372 jt (US$86 rb); seed Daftar di Sumbagsel sudah 927,5 jt. */
const LOSS: Record<string, number> = { lgk: 60, bkl: 40, sik: 99, idm: 130, krw: 115 };
/** Jumlah KKKS yang melapor per wilayah (board W.rep). */
const REP: Record<string, number> = { pst: 3, sbu: 4, sbs: 4, kls: 1, jbn: 2, pml: 0 };
/** Baris yang harus tetap ada: lewat tenggat (board 4) dan aset tertaut insiden berulang (ASET_CONTOH). */
const KEEP = new Set([
  'INS-DRH-2026-0015', 'INS-SEN-2026-0017', 'INS-SEN-2026-0021', 'INS-BJE-2026-0006',
  'INS-DRH-2026-0026', 'INS-DRH-2026-0028', 'INS-DRH-2026-0029', 'INS-SEN-2026-0033', 'INS-SEN-2026-0034', 'INS-SEN-2026-0035',
]);
/** Area tanpa insiden yang KKKS-nya mengirim laporan nihil (board: Kalsul "Normal · Tidak ada insiden"). */
export const NIHIL_AREAS = ['kkr', 'btg', 'tbl', 'bgi', 'wjo'];
/** Keadaan aktif pada baris data dasar: board "INS-DRH-2026-0061 · Darurat sejak 5 Des" di WK Deli Hilir. */
export const BASE_KD: Record<string, { kd: 'mendesak' | 'darurat' | 'krisis'; from: string }> = {};

const MON = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];
const seqOf = (no: unknown) => Number(/-(\d+)$/.exec(String(no))?.[1] ?? 0);

/** Pilih `n` baris secara merata dari `rows` (urutan asli), baris KEEP selalu ikut. */
function pick(rows: Row[], n: number): Row[] {
  const keep = rows.filter((r) => KEEP.has(String(r[0])));
  const rest = rows.filter((r) => !KEEP.has(String(r[0])));
  const need = Math.max(0, n - keep.length);
  const chosen = need >= rest.length ? rest : Array.from({ length: need }, (_, i) => rest[Math.floor(((i + 0.5) * rest.length) / need)]);
  return [...keep, ...chosen].slice(0, Math.max(n, keep.length));
}

export function alignToBoard({ A0, INC, W }: { A0: Row[]; INC: Row[]; W: Record<string, { rep: number; none?: boolean }> }) {
  // Aceh (BPMA) tidak termasuk wilayah SKK di board: area dan insidennya dibuang
  for (let i = A0.length - 1; i >= 0; i--) if (A0[i][0] === 'ace') A0.splice(i, 1);
  // Nomor SEN ≤ 0014 dipakai seed Daftar (insiden store menggantikan baris dasar bernomor sama), jadi tidak dipilih
  const usable = (r: Row) => r[1] !== 'ace' && !(/^INS-SEN-/.test(String(r[0])) && seqOf(r[0]) <= 14);
  const kept: Row[] = [];
  Object.entries(TARGET).forEach(([id, n]) => kept.push(...pick(INC.filter((r) => r[1] === id && usable(r)), n)));
  // tanggal disebar Jan–9 Des mengikuti tren board; urutan asli (bulan, tanggal) dipertahankan
  const dayOf = (r: Row) => Number(String(r[6]).trim().split(' ')[0]) || 1;
  kept.sort((a, b) => (a[9] as number) - (b[9] as number) || dayOf(a) - dayOf(b));
  let k = 0;
  MONTH_BASE.forEach((cnt, mi) => {
    for (let j = 0; j < cnt && k < kept.length; j++, k++) {
      const r = kept[k];
      let d = dayOf(r);
      if (mi === 11) d = 1 + (d % 9);
      else if (mi === 1) d = Math.min(d, 28);
      r[6] = `${d} ${MON[mi]}`;
      r[9] = mi;
    }
  });
  // Jabanusa Waspada seperti board (kejadian baru 2 Des): tanggal insiden Jabanusa terakhir ditukar dengan satu insiden Des
  // Kantor Pusat, jadi jumlah per bulan tetap
  const jb = kept.filter((r) => r[1] === 'bjn' || r[1] === 'grs').sort((a, b) => (b[9] as number) - (a[9] as number) || dayOf(b) - dayOf(a))[0];
  const dz = kept.find((r) => (r[1] === 'idm' || r[1] === 'krw') && r[9] === 11 && !KEEP.has(String(r[0])));
  if (jb && dz && (jb[9] as number) < 11) {
    [jb[6], dz[6]] = [dz[6], jb[6]];
    [jb[9], dz[9]] = [dz[9], jb[9]];
    jb[6] = '2 Des';
  }
  // satu insiden Darurat aktif di WK Deli Hilir (Sumbagut Krisis/Darurat seperti board)
  const dk = kept.filter((r) => r[1] === 'lgk' && r[9] === 11).sort((a, b) => dayOf(b) - dayOf(a))[0];
  if (dk) {
    dk[6] = '5 Des';
    dk[4] = 0;
    dk[5] = 0;
    dk[3] = Math.max(3, dk[3] as number);
    BASE_KD[String(dk[0])] = { kd: 'darurat', from: '2026-12-05T09:00:00' };
  }
  INC.length = 0;
  INC.push(...kept);
  // kerugian per area (dipakai apa adanya oleh dashboardLive BASE_LOSS)
  A0.forEach((a) => { a[6] = LOSS[String(a[0])] ?? 0; });
  Object.entries(REP).forEach(([w, n]) => { if (W[w]) W[w].rep = n; });
  if (W.kls) W.kls.none = true;
}
