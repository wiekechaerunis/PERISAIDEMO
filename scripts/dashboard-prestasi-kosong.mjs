// Lanjutan 3 Des 2026: rincian Prestasi pengamanan (klik angka, board Dashboard 3 Des sore: prOpen, PRL, prSel, .db-prd) dan
// Data demo "Mulai kosong" (angka board dinolkan, teks kosong). Dipasang oleh scripts/dc-to-tsx.mjs paling akhir (setelah DES3).

const PRL = String.raw`[
      { no: 'KRW-SEN-2026-0031', jenis: 'K', t: 'Upaya pencurian kabel digagalkan patroli BUJP', d: 'Sumur ADR-11 · WK Andalas Darat · 1 Des', w: 'sbs', kk: SEN, h: 'Keduanya' },
      { no: 'KRW-LAP-2026-0044', jenis: 'K', t: 'Percobaan tapping pipa dihentikan', d: 'Jalur pipa RMB km 4 · WK Rimau · 28 Nov', w: 'sbs', kk: 'x', h: 'Aksi digagalkan' },
      { no: 'INS-SEN-2026-0039', jenis: 'I', t: 'Pencurian solar di tangki T-02', d: 'Tangki T-02 · WK Batu Ampar · 26 Nov', w: 'sbs', kk: SEN, h: 'Pelaku tertangkap', hk: 'Penyidikan', lp: 'LP/B/388/XI/2026' },
      { no: 'KRW-DRH-2026-0057', jenis: 'K', t: 'Penyusup di area sumur diamankan satpam', d: 'Sumur LGK-03 · WK Deli Hilir · 24 Nov', w: 'sbu', kk: 'x', h: 'Keduanya' },
      { no: 'INS-LAP-2026-0031', jenis: 'I', t: 'Perampokan peralatan kerja kontraktor', d: 'Jalan akses · WK Lintas Selatan · 20 Nov', w: 'sbu', kk: 'x', h: 'Pelaku tertangkap', hk: 'Penuntutan atau sidang', lp: 'LP/B/301/X/2026' },
      { no: 'INS-SEN-2026-0035', jenis: 'I', t: 'Pencurian kabel instrumen, sebagian digagalkan', d: 'Sumur ADR-07 · WK Andalas Darat · 18 Nov', w: 'sbs', kk: SEN, h: 'Keduanya', hk: 'Dilaporkan ke polisi', lp: 'LP/B/412/X/2026' },
      { no: 'KRW-CTE-2026-0019', jenis: 'K', t: 'Pencurian besi grating digagalkan', d: 'Jalur pipa · WK Pantura Tengah · 15 Nov', w: 'pst', kk: 'x', h: 'Aksi digagalkan' },
      { no: 'INS-TMH-2026-0004', jenis: 'I', t: 'Perusakan pagar area sumur', d: 'WK Bengawan Utara · 12 Nov', w: 'jbn', kk: 'x', h: 'Pelaku tertangkap', hk: 'Putusan', lp: 'LP/B/250/IX/2026' },
      { no: 'KRW-MDE-2026-0008', jenis: 'K', t: 'Penyusup di anjungan lepas pantai diusir', d: 'Anjungan MDE-2 · WK Mahakam Delta · 10 Nov', w: 'kls', kk: 'x', h: 'Aksi digagalkan' },
      { no: 'KRW-SEN-2026-0026', jenis: 'K', t: 'Pencurian baterai di stasiun pengumpul digagalkan', d: 'Stasiun pengumpul ADR · WK Andalas Darat · 7 Nov', w: 'sbs', kk: SEN, h: 'Keduanya' },
      { no: 'INS-LAP-2026-0030', jenis: 'I', t: 'Pencurian pipa bekas di laydown area', d: 'Laydown area · WK Lintas Utara · 3 Nov', w: 'sbu', kk: 'x', h: 'Tidak ada', hk: 'Dilaporkan ke polisi', lp: 'LP/B/297/XI/2026' }
    ]`;

/** [cari, ganti] pada kelas logika */
export const PK_LOGIC_PATCHES = [
  // mode kosong: angka board Prestasi dinolkan (store demo tetap dihitung)
  [/const PRW0 = (\{[^\n]*\});/, (_, o) => `const PRW0 = DASH_LIVE.empty ? { sbu: [0, 0, 0], sbs: [0, 0, 0], pst: [0, 0, 0], jbn: [0, 0, 0], kls: [0, 0, 0], pml: [0, 0, 0] } : ${o};`],
  ['[15, 6, 18].map(', '(DASH_LIVE.empty ? [0, 0, 0] : [15, 6, 18]).map('],
  // rincian Prestasi (board 3 Des sore)
  ['    const DES3 = {', String.raw`    const prOpen = s.prOpen == null ? null : s.prOpen;
    // Contoh rincian (board): jenis K = kerawanan, I = insiden; h = hasil pengamanan; hk = proses hukum. Mode kosong: tanpa contoh.
    // Laporan store yang dibuat/diubah saat demo (DASH_LIVE.presItems) tampil paling atas bila memenuhi filter.
    const PRL0 = DASH_LIVE.empty ? [] : ${PRL};
    const PRL = [...(DASH_LIVE.presItems || []), ...PRL0];
    const prIn = (r) => !skk ? r.kk === SEN : (lvl === 'nat' ? true : r.w === z);
    const prOk = [(r) => r.h === 'Aksi digagalkan' || r.h === 'Keduanya', (r) => r.h === 'Pelaku tertangkap' || r.h === 'Keduanya', (r) => !!r.hk];
    const prSel = prOpen == null ? [] : PRL.filter((r) => prIn(r) && prOk[prOpen](r)).map((r) => ({ no: r.no, t: r.t, d: r.d, jenis: r.jenis === 'K' ? 'Kerawanan' : 'Insiden', tc: r.jenis === 'K' ? 'k' : 'i', st: prOpen === 2 ? r.hk + ' · ' + r.lp : (r.h === 'Keduanya' ? 'Digagalkan · pelaku tertangkap' : r.h), href: r.jenis === 'K' ? '/kerawanan/' + r.no : '/insiden/' + r.no, raw: r }));
    const PRK = {
      prOpenAny: prOpen != null,
      prClose: () => this.setState({ prOpen: null }),
      prDHd: prOpen == null ? '' : ['Upaya digagalkan', 'Pelaku tertangkap', 'Masuk proses hukum'][prOpen] + ' · ' + prT[prOpen] + (prOpen === 2 ? ' insiden' : ' laporan'),
      prHasHk: prOpen === 2 && skk && lvl === 'nat',
      prHk: [['Dilaporkan ke polisi', 36], ['Penyidikan', 17], ['Penuntutan atau sidang', 7], ['Putusan', 6], ['Dihentikan', 3]].map(([n, v]) => ({ n, v: String(DASH_LIVE.empty ? 0 : v) })),
      prItems: prSel.slice(0, 5),
      prDEmpty: prOpen != null && prSel.length === 0,
      prDFoot: prOpen == null ? '' : 'Menampilkan ' + Math.min(5, prSel.length) + ' terbaru dari ' + prT[prOpen] + '. Insiden bertanda terbatas ikut dihitung, tidak ditampilkan di daftar [usulan].',
      prDMore: prOpen === 2 ? 'Lihat semua di Daftar insiden' : 'Lihat semua di Daftar insiden & kerawanan',
      prRowsEmpty: skk && lvl === 'nat' && !WO.some((w) => PRW[w][0] > 0 || PRW[w][1] > 0)
    };
    const DES3 = {`],
  // kotak angka = tombol (aria-expanded, chevron); satu panel terbuka
  ["        { v: String(prT[2]), l: 'Masuk proses hukum', s: 'dilaporkan ke polisi sampai putusan', ic: 'M12 3v18M5 7h14M5 7l-3 6h6zM19 7l-3 6h6zM8 21h8' }\n      ],",
    "        { v: String(prT[2]), l: 'Masuk proses hukum', s: 'dilaporkan ke polisi sampai putusan', ic: 'M12 3v18M5 7h14M5 7l-3 6h6zM19 7l-3 6h6zM8 21h8' }\n      ].map((x, i) => Object.assign(x, { openStr: String(prOpen === i), rot: prOpen === i ? 'rotate(180deg)' : 'none', go: () => this.setState({ prOpen: prOpen === i ? null : i }) })),"],
  ['      ...DES3, isSkk: skk, isKkks: !skk,', '      ...DES3, ...PRK, isSkk: skk, isKkks: !skk,'],
  // mode kosong: KPI tanpa panah tren dan tanpa pembanding
  ["    { const wq = skk && lvl !== 'nat' ? '&wilayah=' + z : '';", "    if (DASH_LIVE.empty) [0, 1, 3].forEach((i) => { kpis[i].tr = ''; kpis[i].trCls = 'tr-flat'; kpis[i].cmp = 'Belum ada pembanding'; });\n    { const wq = skk && lvl !== 'nat' ? '&wilayah=' + z : '';"],
  // mode kosong: tanpa item Perlu tindakan statis (Pamalu belum melapor)
  ["      { k: 'w', t: 'Pamalu belum melapor', d: '0 dari 12 KKKS sejak Jan 2026', go: () => {} },", "      DASH_LIVE.empty ? null : { k: 'w', t: 'Pamalu belum melapor', d: '0 dari 12 KKKS sejak Jan 2026', go: () => {} },"],
];

/** [regex, ganti] pada JSX komponen hasil split */
export const PK_COMPONENT_PATCHES = {
  // klik baris rincian: buka Detail kerawanan/insiden (dibuat dari baris contoh bila belum ada di store, lihat Dashboard.tsx)
  Prestasi: [
    [/<a className="row" href=\{routeHref\(r\.href, r\.id\)\}>/, '<a className="row" href={r.href} onClick={(e) => { e.preventDefault(); v.ui?.openPres?.(r.raw); }}>'],
  ],
  ActionList: [
    [/(<\/Fragment>\)\)\}<\/div>)/, '$1{(v.attn ?? []).length === 0 && <p className="p-cap" style={{ margin: "8px 0 0" }}>Tidak ada yang perlu ditindak.</p>}'],
  ],
};
