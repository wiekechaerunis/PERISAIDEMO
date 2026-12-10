// Penyesuaian Dashboard insiden ke board Dashboard 3 Des 2026 (Desain v2, file project/Dashboard.dc.html versi 1796289980-33f5)
// dan prompt "Penyesuaian Dashboard insiden di perisaidemo (3 Des 2026)". Markup (dashboard-des3.html), gaya (dashboard-des3.css),
// dan rumus baru dibawa apa adanya dari board; selisih dicatat di ASSUMPTIONS.md (D3-01..). Dipasang oleh scripts/dc-to-tsx.mjs
// paling akhir, jadi teks yang dicocokkan adalah hasil semua patch sebelumnya.
import fs from 'node:fs';
import path from 'node:path';

const CSS = fs.readFileSync(path.join(import.meta.dirname, 'dashboard-des3.css'), 'utf8');
const FRAG = fs.readFileSync(path.join(import.meta.dirname, 'dashboard-des3.html'), 'utf8');
const frag = (k) => FRAG.split(`<!-- @${k} -->`)[1].split('<!-- @')[0].trim();

const SEG = '<div class="db-vsw" role="radiogroup" aria-label="Jenis laporan"><sc-for list="{{jenisOpts}}" as="o" hint-placeholder-count="3"><button type="button" role="radio" aria-checked="{{o.on}}" onClick="{{o.pick}}">{{o.t}}</button></sc-for></div>\n        <span class="db-fvs" aria-hidden="true"></span>';

/** [regex, ganti] pada HTML desain (setelah SOURCE_PATCHES Tabel insiden) */
export const DES3_SOURCE_PATCHES = [
  // §2 segmen Insiden & kerawanan / Insiden / Kerawanan paling depan di bar filter
  [/(<section class="p-card db-filters" aria-label="Filter">\n {8})(<sc-for list="\{\{filters\}\}")/, (_, a, b) => a + SEG + '\n        ' + b],
  // §2 sakelar Hitung DTT dihapus (DTT = kategori Trespassing, jenis Offshore (DTT))
  [/<sc-if value="\{\{isSkk\}\}" hint-placeholder-val="\{\{true\}\}"><button type="button" class="db-tg"[\s\S]*?<\/sc-if>/, () => ''],
  // §3 empat kartu angka diganti satu kartu berisi 5 angka
  [/<div class="c12" style="display: grid; grid-template-columns: repeat\(4, minmax\(0, 1fr\)\); gap: 16px"><sc-for list="\{\{kpis\}\}"[\s\S]*?<\/div><\/sc-for><\/div>/, () => frag('K5')],
  // §6 kartu Prestasi pengamanan sesudah kartu peta (urutan tampil lewat CSS order seperti board); §7 judul Kategori
  [/( {8}<section class="p-card c6">\n {10}<div class="lk-card-head"><div style="display: flex; flex-direction: column; gap: 2px"><h2 class="p-h2">)Jenis insiden terbanyak/, (_, a) => '        ' + frag('PRES') + '\n\n' + a + 'Kategori insiden terbanyak'],
  // §7 ADJ2-01: "jenis" -> "kategori"
  [/Klik jenis untuk menyaring seluruh halaman\./, () => 'Klik kategori untuk menyaring seluruh halaman.'],
  // gaya baru board
  [/<\/style>/, () => CSS + '\n</style>'],
];

/** [cari, ganti] pada kelas logika, setelah ADJ2_PATCHES */
export const DES3_LOGIC_PATCHES = [
  // §2 DTT bukan sakelar lagi
  ['const dttOn = skk && s.dtt;', 'const dttOn = false; // 3 Des: sakelar DTT dihapus; DTT = jenis Offshore (DTT) di kategori Trespassing (ADJ2-01, DL-267)'],
  // §2 urutan filter: Wilayah, KKKS, Kategori, Level
  ["filters: skk ? [{ k: 'KKKS', v: s.kk ? s.kk.replace('PT ', '') : 'Semua' }, { k: 'Wilayah', v: lvl === 'nat' ? 'Semua' : W[z].n },", "filters: skk ? [{ k: 'Wilayah', v: lvl === 'nat' ? 'Semua' : W[z].n }, { k: 'KKKS', v: s.kk ? s.kk.replace('PT ', '') : 'Semua' },"],
  ['return [kO, wO, katO];', 'return [wO, kO, katO];'],
  // §4 kartu wilayah (board): angka, bar sebaran level (Kritis di kiri), "insiden · Rp…", badge Kritis; posisi kartu dari board
  ["const pills = (skk && lvl === 'nat') ? WO.map((w) => {", "const PILL3 = { pst: [268, 302], sbu: [150, 62], sbs: [150, 200], kls: [470, 130], jbn: [430, 302] };\n    const pills = (skk && lvl === 'nat') ? WO.map((w) => {"],
  ["const nr = !!W[w].nr, none = !nr && n === 0;\n      return { hid: w, cnt: n,", "const nr = !!W[w].nr, none = !nr && n === 0; const lvw = addLv(list); const tl = sum(lvw) || 1; const pp = PILL3[w] || W[w].pill;\n      return { num: nr ? '–' : String(n), stk: lvw.map((v, i) => ({ w: (v * 100 / tl) + '%', c: LV[i][1] })).reverse(), kb: !nr && lvw[4] > 0, kbT: lvw[4] + ' Kritis', wm: nr ? 'belum ada laporan' : (n ? 'insiden · ' + rp(sum(list.map((a) => a.rp))) : 'tidak ada insiden'), px: pc(pp[0]), py: pcy(pp[1]), hid: w, cnt: n,"],
  // §4 keterangan peta nasional: kartu wilayah menggantikan area panas (board masih menyebut area panas, lihat ASSUMPTIONS)
  ["mapCap: lvl === 'nat' ? 'Area panas di lokasi insiden. Warna mengikuti level tertinggi di area itu; makin pekat makin banyak insiden.'", "mapCap: lvl === 'nat' ? 'Kartu = wilayah SKK: jumlah insiden, sebaran level, dan kerugian. Klik kartu untuk melihat area insidennya.'"],
  // §4 petunjuk tingkat nasional
  ["const hint = lvl === 'nat' ? 'Klik area panas atau nama wilayah untuk zoom'", "const hint = lvl === 'nat' ? 'Klik wilayah untuk melihat status tiap WK di dalamnya'"],
  // §7 "jenis terbanyak/teratas" -> "kategori"
  ["'% dari jenis teratas", "'% dari kategori teratas"],
  ["cats.length + ' jenis teratas'", "cats.length + ' kategori teratas'"],
  ["c0.n + ' jenis terbanyak'", "c0.n + ' kategori terbanyak'"],
  ["'Jenis terbanyak: ' + CAT.map(", "'Kategori terbanyak: ' + CAT.map("],
  // §7 catatan kaki
  ["foot: 'Hanya insiden terverifikasi · ' + (skk ? 'Arsir = belum ada laporan · ' : '')", "foot: 'Hanya insiden terverifikasi · ' + (skk ? 'DTT dicatat sebagai kategori Trespassing · jenis Offshore (DTT) (ADJ2-01) · Arsir = belum ada laporan · ' : '')"],
  // §3, §5, §6: Prestasi pengamanan, Peta | Grafik, segmen Jenis laporan, KPI ringkas (rumus board)
  ['    // ===== filter aktif =====', String.raw`    // ===== prestasi pengamanan (usulan 3 Des): [upaya digagalkan, pelaku tertangkap, masuk proses hukum] =====
    // Angka board = data dasar; ditambah selisih store demo terhadap seed (kerawanan Upaya digagalkan, Hasil pengamanan dan
    // Proses hukum insiden ditutup), lihat syncPrestasi di src/data/dashboardLive.ts. Tidak ikut periode/filter (sama dengan board).
    const PRW0 = { sbu: [31, 12, 28], sbs: [27, 9, 24], pst: [4, 2, 4], jbn: [10, 4, 13], kls: [6, 2, 0], pml: [0, 0, 0] };
    const prD = DASH_LIVE.pres || { w: {}, own: [0, 0, 0] };
    const PRW = {}; WO.forEach((w) => { const d = prD.w[w] || [0, 0, 0]; PRW[w] = PRW0[w].map((v, i) => v + d[i]); });
    const prT = !skk ? [15, 6, 18].map((v, i) => v + prD.own[i]) : (lvl === 'nat' ? [0, 1, 2].map((i) => sum(WO.map((w) => PRW[w][i]))) : PRW[z]);
    const prMax = Math.max(...WO.map((w) => PRW[w][0])) || 1;
    const view = s.view || this.props.tampilan || 'peta';
    const gSrc = (skk && lvl === 'nat') ? WO.filter((w) => !W[w].nr).map((w) => { const list = A.filter((a) => a.w === w); return { n: W[w].n, sub: W[w].rep + ' dari ' + W[w].kk + ' KKKS melapor (Nov)', lv: addLv(list), r: sum(list.map((a) => a.rp)), go: () => this.setState({ z: w, loc: null, view: 'peta' }) }; })
      : A.filter((a) => inArea(a)).map((a) => ({ n: (skk ? a.name + ' · ' : '') + a.wk, sub: skk ? (a.kk || '') : a.name, lv: addLv([a]), r: a.rp, go: () => this.setState({ z: skk ? a.w : 'own', loc: a.id, view: 'peta' }) }));
    gSrc.forEach((g) => { g.c = sum(g.lv); });
    gSrc.sort((a, b) => b.c - a.c);
    const gMax = Math.max(1, ...gSrc.map((g) => g.c));
    const DES3 = {
      isGrafik: view === 'grafik', isPetaStr: String(view !== 'grafik'), isGrafikStr: String(view === 'grafik'),
      toPeta: () => this.setState({ view: 'peta' }), toGrafik: () => this.setState({ view: 'grafik' }),
      grHd: 'Insiden terbanyak · per ' + ((skk && lvl === 'nat') ? 'wilayah SKK' : 'wilayah kerja'),
      grLeg: LV.map((l) => ({ n: l[0], c: l[1] })),
      grRows: gSrc.filter((g) => g.c > 0).map((g, i) => { const t = g.c || 1; return { i: i + 1, n: g.n, sub: g.sub, c: g.c, rp: rp(g.r), w: (g.c * 100 / gMax) + '%', stk: g.lv.map((v, j) => ({ w: (v * 100 / t) + '%', c: LV[j][1] })).reverse(), go: g.go }; }),
      prCap: 'Dari Hasil pengamanan di kerawanan (Upaya digagalkan) dan data penutupan insiden · ' + (!skk ? 'wilayah kerja Anda' : (lvl === 'nat' ? 'seluruh Indonesia' : W[z].n)),
      prK: [
        { v: String(prT[0]), l: 'Upaya digagalkan', s: 'aksi dihentikan petugas', ic: 'M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10zM9 12l2 2 4-4' },
        { v: String(prT[1]), l: 'Pelaku tertangkap', s: 'diamankan petugas atau aparat', ic: 'M20 21a8 8 0 0 0-16 0M12 13a5 5 0 1 0 0-10 5 5 0 0 0 0 10' },
        { v: String(prT[2]), l: 'Masuk proses hukum', s: 'dilaporkan ke polisi sampai putusan', ic: 'M12 3v18M5 7h14M5 7l-3 6h6zM19 7l-3 6h6zM8 21h8' }
      ],
      prHasRows: skk && lvl === 'nat',
      prRows: WO.filter((w) => PRW[w][0] > 0).sort((a, b) => PRW[b][0] - PRW[a][0]).map((w) => ({ n: W[w].n, w: Math.round(PRW[w][0] * 100 / prMax) + '%', t: PRW[w][0] + ' digagalkan · ' + PRW[w][1] + ' tertangkap', go: go(w) })),
      jenisOpts: [['semua', 'Insiden & kerawanan'], ['insiden', 'Insiden'], ['kerawanan', 'Kerawanan']].map(([v, t]) => ({ t, on: String((s.jenis || 'semua') === v), pick: () => this.setState({ jenis: v }) })),
      kpi5: (s.jenis === 'kerawanan') ? [
        { l: 'Kerawanan', v: String(krT), tr: '', tc: '', s: 'indikator awal, tanpa kerugian', sc: '' },
        { l: 'Upaya digagalkan', v: String(prT[0]), tr: '', tc: '', s: 'aksi dihentikan petugas', sc: '' },
        { l: 'Naik jadi insiden', v: String(upN), tr: '', tc: '', s: (krT ? Math.round(upN / krT * 100) : 0) + '% dari kerawanan', sc: '' },
        { l: 'Pelaku tertangkap', v: String(prT[1]), tr: '', tc: '', s: 'kerawanan + insiden ditutup', sc: '' },
        { l: kpis[3].label, v: kpis[3].val, tr: '', tc: '', s: kpis[3].unit, sc: '' }
      ] : [
        { l: 'Insiden', v: kpis[0].val, tr: kpis[0].tr, tc: kpis[0].trCls, s: kpis[0].cmp, sc: '' },
        { l: 'Kerawanan', v: s.jenis === 'insiden' ? '–' : String(krT), tr: '', tc: '', s: s.jenis === 'insiden' ? 'disembunyikan oleh filter' : 'indikator awal, tanpa kerugian', sc: '' },
        { l: 'Tinggi & Kritis', v: kpis[2].val, tr: '', tc: '', s: kpis[2].tr, sc: 'bad' },
        { l: 'Kerugian', v: kpis[1].val, tr: kpis[1].tr, tc: kpis[1].trCls, s: 'perkiraan + final', sc: '' },
        { l: 'Upaya digagalkan', v: String(prT[0]), tr: '', tc: '', s: 'kerawanan + insiden', sc: '' }
      ]
    };

    // ===== filter aktif =====`],
  ['      isSkk: skk, isKkks: !skk,', '      ...DES3, isSkk: skk, isKkks: !skk,'],
];

/** [regex, ganti] pada JSX komponen hasil split, setelah patch komponen di dc-to-tsx.mjs */
export const DES3_COMPONENT_PATCHES = {
  // Jumlah kolom grafik mengikuti jumlah bulan (data demo 12 bulan sejak 4 Des; desain 6 kolom membuat batang meluber)
  TrendChart: [
    [/gridTemplateColumns: "repeat\(6, minmax\(0, 1fr\)\)"/g, 'gridTemplateColumns: `repeat(${Math.max(1, (v.trend ?? []).length)}, minmax(0, 1fr))`, gap: (v.trend ?? []).length > 6 ? "8px" : undefined'],
  ],
  IncidentVsRisk: [
    [/<div className="db-gb" role="img"/, '<div className="db-gb" style={{ gridTemplateColumns: `repeat(${Math.max(1, (v.ikBars ?? []).length)}, minmax(0, 1fr))`, gap: (v.ikBars ?? []).length > 6 ? "8px" : undefined }} role="img"'],
    [/gridTemplateColumns: "repeat\(6, minmax\(0, 1fr\)\)"/, 'gridTemplateColumns: `repeat(${Math.max(1, (v.ikBars ?? []).length)}, minmax(0, 1fr))`, gap: (v.ikBars ?? []).length > 6 ? "8px" : undefined'],
  ],
};
