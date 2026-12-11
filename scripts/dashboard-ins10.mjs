// Dashboard insiden INS-10 (P2, prompt 10 Des): dipasang oleh scripts/dc-to-tsx.mjs paling akhir (setelah GL).
// Logika baru ada di src/features/analitik/logic/ins10View.ts (ins10Vals); patch di sini hanya menyambungkan variabel lokal
// renderVals() ke fungsi itu, lalu hasilnya menimpa kunci lama di `v` (KPI, Perlu perhatian, Upaya & mitigasi, warna status WK,
// tautan ke Daftar insiden, unduhan). K7: "Tinggi & Kritis" → "Darurat & Krisis" berbasis Keadaan.

/** Baris impor tambahan di src/generated/DashboardLogic.ts */
export const INS10_IMPORT = "import { ins10Vals } from '@/features/analitik/logic/ins10View';\nimport { usdJt } from '@/features/analitik/logic/usd';\n";

/** Komponen bagian yang sejak P2 ditulis tangan (tidak ditimpa generator). */
// Paritas board 10 Des: FilterBar ditulis tangan (bar filter 3 kontrol, A-1)
export const INS10_HAND = ['ActionList', 'Prestasi', 'KpiRow', 'HandlingStatus', 'FilterBar'];

export const INS10_LOGIC_PATCHES = [
  // Paritas board 10 Des: data per 9 Des 2026 (board), juga untuk bawaan tanpa periode
  ["cTo = PD ? PD.to : '2026-12-03'", "cTo = PD ? PD.to : '2026-12-09'"],
  ["'Semua waktu (1 Jan – 3 Des 2026)'", "'Semua waktu (1 Jan – 9 Des 2026)'"],
  ["PD.prev : '1 Jan–3 Des 2025'), PRVL = PD ? PD.prevLong : '1 Jan – 3 Des 2025'", "PD.prev : '1 Jan–9 Des 2025'), PRVL = PD ? PD.prevLong : '1 Jan – 9 Des 2025'"],
  ["' · data per 3 Des 2026'", "' · data per 9 Des 2026'"],
  ["' · data per 3 Des 2026, 08.00 WIB", "' · data per 9 Des 2026, 08.00 WIB"],
  // Paritas board 10 Des (A-8): semua nilai kerugian di halaman dalam US$ (kurs Konfigurasi, src/features/analitik/logic/usd.ts)
  [/const rp = \(jt\) => \{ if \(!jt\) return 'Rp0';[^\n]*\n/, () => "const rp = (jt) => usdJt(jt);\n"],
  ["(N ? 'Jumlah insiden' : 'Kerugian (Rp)')", "(N ? 'Jumlah insiden' : 'Kerugian (USD)')"],
  // A-5: label WK membawa id area supaya status WK bisa ditempel (ins10View lblsB)
  ["fs: (12 / k).toFixed(3) + 'px', t }); });", "fs: (12 / k).toFixed(3) + 'px', t, id: a.id }); });"],
  // Tabel P-1: 6 wilayah, "Kantor Pusat"
  ["pst: { n: 'Pusat',", "pst: { n: 'Kantor Pusat',"],
  // Filter Status WK (FR-ANI-12): WK disaring menurut warna status (dihitung di Dashboard.tsx, props.x10.st)
  ['const A = A0.filter((a) => (skk || a[7] === SEN) && (!s.kk || a[7] === s.kk))',
    "const A = A0.filter((a) => (skk || a[7] === SEN) && (!s.kk || a[7] === s.kk) && (!s.stF || (((this.props.x10 && this.props.x10.st) || {})[a[0]] || { k: 'a' }).k === s.stF))"],
  // K7: Darurat & Krisis = insiden aktif berkeadaan Darurat/Krisis (bukan level Tinggi/Kritis)
  ["{ label: 'Tinggi & Kritis', val: String(tk), unit: 'insiden', tr: incS.filter((r) => r[3] >= 3 && r[4] < 2).length + ' masih terbuka', trCls: 'tr-bad', cmp: 'sisanya sudah ditutup'",
    "{ label: 'Darurat & Krisis', val: String(incS.filter((r) => r[4] < 2 && (r[13] === 'darurat' || r[13] === 'krisis')).length), unit: 'insiden', tr: 'keadaan masih aktif', trCls: 'tr-bad', cmp: 'Darurat atau Krisis yang belum berakhir'"],
  ["'/insiden?level=tinggi,kritis&status=terbuka' + wq", "'/insiden?keadaan=darurat,krisis&status=dalam-penanganan,minta-ditutup'"],
  ["{ l: 'Tinggi & Kritis', v: kpis[2].val,", "{ l: 'Darurat & Krisis', v: kpis[2].val,"],
  // Upaya & mitigasi: rincian baru memakai prOpen 'tl' / 'ps' / 'b' (rincian lama hanya indeks 0..2)
  ['prIn(r) && prOk[prOpen](r)', 'prIn(r) && (prOk[prOpen] || (() => false))(r)'],
  // Tabel insiden: keadaan aktif per insiden (ukuran Darurat & Krisis)
  ['m: r[9], rp: tdRp.get(r) || 0 }; });', 'm: r[9], rp: tdRp.get(r) || 0, kd: r[13] || null }; });'],
  // Sambungan ke ins10Vals: dihitung tepat sebelum objek `v` dikembalikan
  ['    return {\n      ...DES3, ...PRK, isSkk: skk, isKkks: !skk,',
    "    const X10 = ins10Vals({ skk, s, set: (p) => this.setState(p), props: this.props, lvl, z, loc, A, SC, incS, INC, AREA, W, WO, WKX, CAT, LV, prT, PRW, krT, upN, kpis, ALL, NAT, prevN, prevR, PL, rp, go, catIdx, st, stA, lateList, af, pills, heat, wkm, wRows, subRows, PRK, vN, KR, moCov, MO, DASH_LIVE, mkI, PD, lbls, pts, incs, INCP, sorot,\n      stMed: DASH_LIVE.empty ? (closed.length ? durDays(med) : '—') : String(med).replace('.', ',') + ' hari' });\n    return {\n      ...DES3, ...PRK, isSkk: skk, isKkks: !skk,"],
  // Filter Status WK sebagai dropdown keempat
  ["filters: skk ? [{ k: 'Wilayah',", "filters: X10.withF(skk ? [{ k: 'Wilayah',"],
  ["{ k: 'Kategori', v: s.kat == null ? 'Semua' : CAT[s.kat][0] }],\n", "{ k: 'Kategori', v: s.kat == null ? 'Semua' : CAT[s.kat][0] }]),\n"],
  ['fOpts: (() => {', 'fOpts: X10.withSt((() => {'],
  ['    })(), fk: [', '    })()), fk: ['],
  // Nilai INS-10 menimpa kunci lama
  ["'Data demo · Batas wilayah Kemendagri 2025'\n    };", "'Data demo · Batas wilayah Kemendagri 2025', ...X10.vals\n    };"],
];

export const INS10_COMPONENT_PATCHES = {
  // FR-ANI-97: penanda tren berbasis aturan, tanpa label AI
  TrendChart: [[/<span className="p-tag t-act"[^>]*>Dibuat AI<\/span>/, '']],
  // Paritas board 10 Des (A-10)
  TopCategories: [[/Klik kategori untuk menyaring seluruh halaman\. Pembanding: \{v\.tcCmp\}\./, 'Klik jenis untuk menyaring seluruh halaman. Pembanding: periode yang sama tahun {v.tcYr}.']],
  AppBar: [
    // Unduh mengikuti filter dan zoom (FR-ANI-72, 84): PDF dari snapshot, Excel 9/7 sheet dari data yang sama
    [/window\.open\("\/laporan", "_blank"\);/, 'v.dlPdfGo ? v.dlPdfGo() : window.open("/laporan", "_blank");'],
    [/downloadExcel\(\); \}\}>/, 'v.dlXlsGo ? v.dlXlsGo() : downloadExcel(); }}>'],
    [/<span>5 halaman A4:[^<]*<\/span>/, '<span>{v.dlPdf}</span>'],
    [/<span>6 sheet:[^<]*<\/span>/, '<span>{v.dlXls}</span>'],
  ],
};

/** Halaman PDF statis (tanpa snapshot): K7 dan tanpa nama pengunduh (FR-ANI-74). */
export function ins10Pdf(jsx) {
  return jsx
    .split('{"Tinggi & Kritis"}').join('{"Darurat & Krisis"}')
    .replace(/<br \/>Diunduh oleh [^<]*<br \/>/, '<br />');
}
