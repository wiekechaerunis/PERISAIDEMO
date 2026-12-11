// Tambahan data demo Dashboard (permintaan 25 Nov 2026: sebaran insiden lebih luas di peta). Desain hanya memuat area di
// Sumatra dan Jawa; ini menambah area di Kalimantan, Sulawesi, Jawa Timur, Jambi, dan Lampung beserta insidennya.
// Dipasang oleh scripts/dc-to-tsx.mjs di akhir src/data/dashboard.ts. Peta per area (wk-, wkl-, wka-, l-*.svg) dibuat oleh
// scripts/dashboard-extra-svg.mjs. Pamalu tetap "belum melapor" sesuai cerita desain.

import { KATEGORI_NAMES } from '@/features/insiden/logic/kategori';

/** [id, wilayah, nama, x, y, jumlah per level (Sangat rendah..Kritis), kerugian (jt), KKKS, WK, kode nomor] */
type ExtraArea = [string, string, string, number, number, number[], number, string, string, string];
export const EXTRA_AREAS: ExtraArea[] = [
  ['kkr', 'kls', 'Kutai Kartanegara', 488.3, 137.9, [1, 3, 3, 1, 0], 180, 'PT Mahakam Delta Energi', 'WK Mahakam Hilir', 'MDE'],
  ['btg', 'kls', 'Bontang', 503.2, 107.1, [1, 2, 1, 0, 0], 35, 'PT Mahakam Delta Energi', 'WK Bontang Pesisir', 'MDE'],
  ['tbl', 'kls', 'Tabalong', 462.1, 182.9, [0, 2, 2, 1, 0], 90, 'PT Barito Raya Petro', 'WK Barito Utara', 'BRP'],
  ['bgi', 'kls', 'Banggai', 618.4, 172.2, [1, 3, 2, 1, 0], 260, 'PT Senoro Gas Sulawesi', 'WK Matindok', 'SGS'],
  ['wjo', 'kls', 'Wajo', 576.4, 229.9, [0, 2, 1, 0, 0], 28, 'PT Sengkang Energi', 'WK Sengkang', 'SKE'],
  ['smp', 'jbn', 'Sumenep', 413.9, 286.1, [1, 2, 1, 0, 0], 45, 'PT Madura Lepas Pantai', 'WK Madura Timur', 'MLP'],
  ['sda', 'jbn', 'Sidoarjo', 396.1, 302.2, [0, 1, 1, 1, 0], 70, 'PT Brantas Hulu', 'WK Brantas', 'BRH'],
  ['jbi', 'sbs', 'Batanghari', 173.3, 186.5, [1, 2, 1, 0, 0], 30, 'PT Bara Jambi Energi', 'WK Bara Barat', 'BJE'],
  ['lmp', 'sbs', 'Lampung Timur', 223.4, 259, [0, 1, 2, 0, 0], 25, 'PT Sekampung Energi', 'WK Sekampung', 'SKP'],
];

/** Lokasi aset per area (fasilitas, stasiun, jalur pipa), sejajar dengan wka-*.svg. */
export const EXTRA_SITES = Object.fromEntries(
  EXTRA_AREAS.map(([id, , , x, y]) => [id, [[+(x - 3.6).toFixed(2), +(y + 2.4).toFixed(2), 'fas'], [+(x + 3.2).toFixed(2), +(y - 2.6).toFixed(2), 'sta'], [+(x - 0.1).toFixed(2), +y.toFixed(2), 'pipa']]]),
);

/** Kategori per area (indeks CAT), dipakai berurutan untuk insiden area itu; jumlah per wilayah ikut ditambahkan ke CAT. */
const AREA_CATS: Record<string, number[]> = {
  kkr: [0, 0, 0, 3, 3, 4, 0, 2], btg: [0, 3, 4, 0], tbl: [0, 2, 0, 2, 3], bgi: [4, 4, 0, 3, 0, 5, 6], wjo: [0, 2, 6],
  smp: [0, 4, 6, 0], sda: [4, 0, 6], jbi: [0, 1, 0, 2], lmp: [1, 0, 0],
};

const TITLE = [
  ['Pencurian kabel listrik di area sumur', 'Pencurian peralatan kerja di gudang lapangan', 'Perampokan kendaraan logistik', 'Pencurian pipa bekas di lokasi proyek'],
  ['Pengeboran liar di sekitar sumur tua'],
  ['Sambungan ilegal pada jalur pipa', 'Penyadapan pipa minyak oleh pihak luar'],
  ['Penghentian kegiatan oleh warga sekitar', 'Pemblokiran akses jalan ke lokasi'],
  ['Unjuk rasa terkait kompensasi lahan', 'Unjuk rasa menuntut rekrutmen tenaga lokal'],
  ['Kebakaran lahan dekat fasilitas produksi'],
  ['Perusakan pagar dan papan peringatan', 'Perusakan CCTV di gerbang fasilitas'],
];
const MON = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun'];

/**
 * Baris insiden: [nomor, area, kategori, level, status, lewat tenggat, tgl lapor, judul, lama tutup (hari), bulan].
 * Nomor per KKKS melanjutkan nomor yang sudah ada di `existing` (mis. PT Bara Jambi Energi punya WK di tjb dan jbi,
 * keduanya berkode BJE), supaya tidak ada nomor dobel.
 */
export function extraIncidents(existing: unknown[][] = []) {
  const rows: (string | number)[][] = [];
  const seq: Record<string, number> = {};
  existing.forEach((r) => {
    const m = /^INS-([A-Z]+)-2026-(\d+)$/.exec(String(r[0]));
    if (m) seq[m[1]] = Math.max(seq[m[1]] ?? 0, Number(m[2]));
  });
  let k = 0;
  EXTRA_AREAS.forEach((a) => {
    const cats = AREA_CATS[a[0]];
    let ci = 0;
    a[5].forEach((cnt, lv) => {
      for (let j = 0; j < cnt; j++) {
        const cat = cats[ci++ % cats.length];
        const m = (k * 5 + lv) % 6;
        const day = 2 + ((k * 7) % 26);
        const st = k % 3 === 0 ? 0 : k % 3 === 1 ? 2 : 1;
        const late = st === 0 && lv >= 3 && k % 2 === 0 ? 1 : 0;
        seq[a[9]] = (seq[a[9]] ?? 0) + 1;
        const t = TITLE[cat][k % TITLE[cat].length];
        rows.push([`INS-${a[9]}-2026-${String(seq[a[9]]).padStart(4, '0')}`, a[0], cat, lv, st, late, `${day} ${MON[m]}`, t, 4 + (k % 9), m]);
        k++;
      }
    });
  });
  return rows;
}

/**
 * Bulan kejadian yang dipindah (masukan 26 Nov): sebaran bulan insiden KKKS (PT Samudra Energi Nusantara) disamakan
 * dengan kartu Tren per bulan di desain (3, 4, 3, 5, 5, 4). Hanya tanggal lapor dan bulan yang diubah; kategori, level,
 * status, dan jumlah tetap. Sebelum: 4, 2, 3, 3, 6, 6.
 */
export const MONTH_MOVES: Record<string, string> = {
  'INS-SEN-2026-0003': '3 Feb', // dari 21 Jan
  'INS-SEN-2026-0013': '10 Feb', // dari 10 Mei
  'INS-SEN-2026-0023': '14 Apr', // dari 24 Jun
  'INS-SEN-2026-0024': '21 Apr', // dari 25 Jun
};

/** Pasang tambahan ke data desain: area, insiden, hitungan kategori per wilayah, dan status wilayah Kalsul. */
type Cat = [string, Record<string, number>, Record<string, number>];
/** Area yang dikeluarkan: daratan Aceh dikelola BPMA, di luar cakupan SKK Migas (PRD INS-10 Tabel P-1, KD-ANI-05; board Dashboard
 *  `A.filter((r) => r[1] !== 'ace')`, 9 Des). Insiden, hitungan kategori, dan KKKS pemiliknya dibuang; tidak dipindah ke WK lain. */
export const AREA_KELUAR = ['ace'];
function buangArea({ A0, INC, CAT, W }: { A0: unknown[][]; INC: unknown[][]; CAT: Cat[]; W: Record<string, { rep: number; kk?: number }> }) {
  for (const id of AREA_KELUAR) {
    const ai = A0.findIndex((a) => a[0] === id);
    if (ai < 0) continue;
    const w = String(A0[ai][1]);
    A0.splice(ai, 1);
    for (let i = INC.length - 1; i >= 0; i--) {
      if (INC[i][1] !== id) continue;
      const c = CAT[INC[i][2] as number]?.[1];
      if (c && c[w]) c[w] = Math.max(0, c[w] - 1);
      INC.splice(i, 1);
    }
    if (W[w]) { W[w].rep = Math.max(0, W[w].rep - 1); if (typeof W[w].kk === 'number') W[w].kk! -= 1; }
  }
}
export function extendDashboard({ A0, INC, CAT, W, MO, DTT }: { A0: unknown[][]; INC: unknown[][]; CAT: Cat[]; W: Record<string, { none?: boolean; rep: number; kk?: number }>; MO?: string[]; DTT?: Record<string, number> }) {
  buangArea({ A0, INC, CAT, W });
  if (A0.some((a) => a[0] === EXTRA_AREAS[0][0])) return;
  INC.forEach((r) => {
    const t = MONTH_MOVES[String(r[0])];
    if (t) { r[6] = t; r[9] = MON.indexOf(t.split(' ')[1]); }
  });
  EXTRA_AREAS.forEach((a) => A0.push(a.slice(0, 9)));
  const inc = extraIncidents(INC);
  INC.push(...inc);
  inc.forEach((r) => {
    const w = EXTRA_AREAS.find((a) => a[0] === r[1])![1];
    const c = CAT[r[2] as number][1];
    c[w] = (c[w] || 0) + 1;
  });
  W.kls.none = false;
  W.kls.rep = 4;
  W.jbn.rep += 2;
  W.sbs.rep += 1;
  // INS-ADJ2 (demo 4 Des 2026): kategori ADJ2-01, data Jul–Nov 2026, 12 bulan, DTT setahun
  remapToAdj2(INC, CAT);
  INC.push(...julNovRows(INC, A0));
  if (MO && MO.length === 6) MO.push(...MON_ALL.slice(6));
  if (DTT) { DTT.bjn = 535; DTT.grs = 217; }
}

/* ============================================================================================================
 * INS-ADJ2 (ADJ2-01, DL-267) dan periode 1 Jan – 3 Des 2026. Dicatat di ASSUMPTIONS.md A112–A114.
 * Baris INC setelah ini: [nomor, area, kategori (indeks KATEGORI), level, status, lewat tenggat, tgl, judul, lama tutup,
 *   bulan 0..11, jenis|null, baru 0/1, kerugian jt|null]
 * ========================================================================================================== */
export const MON_ALL = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];
/** DTT per bulan Jan–Des 2026 (Jan–Jun dari desain; Jul–Nov dibuat tetap; total 752 = DTT bjn 535 + grs 217). */
export const DTT_MONTH = [35, 27, 70, 122, 66, 102, 58, 74, 49, 88, 61, 0];

/** Kategori lama desain (indeks CAT lama) → kategori baru. Kebakaran dikeluarkan (bukan kategori PERISAI lagi). */
function legacyMap(old: number, title: string): [string, string | null] | null {
  const t = title.toLowerCase();
  switch (old) {
    case 0: return [/rampok/.test(t) ? 'Perampokan' : 'Pencurian', null];
    case 1: return ['Pencurian Minyak', 'Drilling'];
    case 2: return ['Pencurian Minyak', 'Tapping'];
    case 3: return [/warga menghentikan|oleh warga sekitar|unjuk|aksi/.test(t) ? 'Unjuk Rasa' : 'Blokade', null];
    case 4: return ['Unjuk Rasa', null];
    case 5: return null;
    default: return ['Perusakan Material', null];
  }
}

/** Ganti CAT ke 11 kategori ADJ2-01 dan petakan kategori tiap baris; hitungan CAT dihitung ulang oleh dashboardLive. */
function remapToAdj2(INC: unknown[][], CAT: Cat[]) {
  const keep: unknown[][] = [];
  INC.forEach((r) => {
    const m = legacyMap(r[2] as number, String(r[7]));
    if (!m) return;
    r[2] = KATEGORI_NAMES.indexOf(m[0]);
    r[10] = m[1];
    r[11] = 0;
    r[12] = null;
    keep.push(r);
  });
  INC.length = 0;
  INC.push(...keep);
  CAT.length = 0;
  KATEGORI_NAMES.forEach((n) => CAT.push([n, {}, {}]));
}

const GEN_TITLE: Record<string, string[]> = {
  Blokade: ['Penghadangan truk logistik di jalan akses', 'Penutupan akses lokasi oleh kelompok warga', 'Pemblokiran akses jalan ke lokasi'],
  Pencurian: ['Pencurian kabel instrumen di area sumur', 'Pencurian baterai di stasiun pengumpul', 'Pencurian pipa bekas di laydown area', 'Pencurian besi grating jalur pipa'],
  'Pencurian Minyak': ['Sambungan ilegal pada jalur pipa', 'Pengeboran liar di sekitar sumur tua', 'Pengambilan kondensat dari tangki timbun'],
  Perampokan: ['Perampokan peralatan kerja kontraktor', 'Perampokan kendaraan logistik'],
  'Perusakan Material': ['Perusakan pagar area sumur', 'Perusakan CCTV di gerbang fasilitas'],
  'Unjuk Rasa': ['Unjuk rasa terkait kompensasi lahan', 'Unjuk rasa menuntut rekrutmen tenaga lokal'],
  Trespassing: ['Warga masuk area sumur tanpa izin'],
  Pemerasan: ['Pemerasan terhadap sopir truk kontraktor'],
  Penyanderaan: ['Alat berat kontraktor ditahan warga'],
  Sabotase: ['Katup pipa sengaja dibuka pihak luar'],
};
/** batas level baris buatan per kategori (0 Sangat rendah … 4 Kritis); kategori lain paling tinggi Tinggi */
const LV_CAP: Record<string, number> = { 'Perusakan Material': 1, 'Unjuk Rasa': 1, Trespassing: 1, Pencurian: 2, Pemerasan: 2 };
const GEN_EXTRA: [string, string | null][] = [['Trespassing', 'Onshore'], ['Pemerasan', null], ['Penyanderaan', 'Aset'], ['Sabotase', null]];
/** faktor bulan Jul–Nov per area, 0,8–1,2 (deterministik dari id area) */
const monthFactor = (id: string, m: number) => {
  let h = 7;
  for (const ch of id + m) h = (h * 31 + ch.charCodeAt(0)) % 9973;
  return 0.8 + (h % 41) / 100;
};

/**
 * Insiden Jul–Nov 2026 per area: rata-rata Jan–Jun area itu × faktor 0,8–1,2 (sisa pecahan dibawa ke bulan berikutnya),
 * level mengikuti sebaran level area, kategori bergilir dari kategori area plus sesekali kategori baru ADJ2-01.
 * Jul–Okt sebagian besar Ditutup; Nov campuran status. Nomor melanjutkan nomor per kode KKKS.
 */
function julNovRows(INC: unknown[][], A0: unknown[][]): unknown[][] {
  const seq: Record<string, number> = {};
  const codeOf: Record<string, string> = {};
  INC.forEach((r) => {
    const m = /^INS-([A-Z]+)-2026-(\d+)$/.exec(String(r[0]));
    if (!m) return;
    seq[m[1]] = Math.max(seq[m[1]] ?? 0, Number(m[2]));
    codeOf[String(r[1])] ??= m[1];
  });
  const rows: unknown[][] = [];
  // Aceh daratan dikeluarkan (11 Des): urutan generator dimulai setelah 11 baris yang dulu dibuat untuk area 'ace' (area pertama di A0),
  // supaya insiden Jul–Okt area lain tetap sama persis dan hanya baris Aceh yang hilang.
  let k = 11;
  A0.forEach((a) => {
    const id = String(a[0]);
    const own = INC.filter((r) => r[1] === id);
    const code = codeOf[id];
    if (!own.length || !code) return;
    const lvOrder = own.map((r) => r[3] as number).sort((x, y) => x - y);
    const cats = own.map((r) => [KATEGORI_NAMES[r[2] as number], r[10] as string | null] as [string, string | null]);
    const avg = own.length / 6;
    let carry = 0;
    for (let m = 6; m <= 10; m++) {
      const exact = avg * monthFactor(id, m) + carry;
      const n = Math.floor(exact);
      carry = exact - n;
      for (let j = 0; j < n; j++, k++) {
        const [cat, jenis] = k % 7 === 3 ? GEN_EXTRA[(k >> 3) % GEN_EXTRA.length] : cats[(k * 5 + j) % cats.length];
        // 11 Des (matriks INS-09 F-1): baris buatan tanpa isian korban, kerugian, atau liputan media tidak boleh Kritis; perusakan, unjuk rasa,
        // dan trespassing paling tinggi Rendah, pencurian dan pemerasan paling tinggi Sedang (sebelumnya mis. "Unjuk rasa …" dan "Perusakan CCTV …" Kritis)
        const lv = Math.min(lvOrder[(k * 3 + m) % lvOrder.length], LV_CAP[cat] ?? 3);
        const st = m < 10 ? (k % 9 === 0 ? 1 : 2) : (k % 3 === 0 ? 0 : k % 3 === 1 ? 1 : 2);
        const late = st === 0 && lv >= 3 && k % 2 === 0 ? 1 : 0;
        const day = 1 + ((k * 7 + m) % 27);
        seq[code] += 1;
        const pool = GEN_TITLE[cat] ?? ['Kejadian keamanan di area operasi'];
        const t = cat === 'Pencurian Minyak' ? pool[jenis === 'Drilling' ? 1 : jenis === 'Tapping' ? 0 : 2] : pool[k % pool.length];
        // jalur demo 11 Des: DEMO_NOW 28 Okt 2026, jadi baris "November" dicatat di Oktober (tanggal 1–27), tanpa insiden di masa depan
        const mm = Math.min(m, 9);
        rows.push([`INS-${code}-2026-${String(seq[code]).padStart(4, '0')}`, id, KATEGORI_NAMES.indexOf(cat), lv, st, late, `${day} ${MON_ALL[mm]}`, t, st === 2 ? 3 + (k % 10) : 0, mm, jenis, 0, null]);
      }
    }
  });
  return rows;
}
