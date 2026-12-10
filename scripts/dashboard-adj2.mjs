// Demo end-to-end Insiden 4 Des 2026 (P0-1..P0-3, INS-ADJ2): logika dashboard membaca data gabungan (src/data/dashboardLive.ts),
// periode 1 Jan – 3 Des 2026 (12 bulan), kategori ADJ2-01, kalimat Temuan AI dan Perlu tindakan dihitung dari data,
// badge "Baru" dan sorotan insiden dari Detail ("Lihat di dashboard").
// Dipasang oleh scripts/dc-to-tsx.mjs paling akhir, jadi teks yang dicocokkan adalah hasil semua patch sebelumnya.

const MOL12 = "['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember']";

/** [cari, ganti] pada kelas logika */
export const ADJ2_PATCHES = [
  // ===== konstruktor: zoom titik ke lokasi mana pun (?lokasi=&wilayah=) =====
  ["if (z === 'loc') { z = kk ? 'own' : 'sbs'; loc = 'mub'; }", "if (z === 'loc') { loc = p.loc || 'mub'; z = kk ? 'own' : (p.locW || 'sbs'); }"],
  // ===== periode 12 bulan, data per 3 Des 2026 =====
  ['const MOI = { Jan: 1, Feb: 2, Mar: 3, Apr: 4, Mei: 5, Jun: 6 };', "const MOI = { Jan: 1, Feb: 2, Mar: 3, Apr: 4, Mei: 5, Jun: 6, Jul: 7, Agu: 8, Sep: 9, Okt: 10, Nov: 11, Des: 12 };\n    const sorot = this.props.sorot || null;"],
  [/const moCov = \[31, 28, 31, 30, 31, 30\]\.map\(\(dn, i\) => \{ if \(pFull\) return 1; let c = 0; for \(let d = 1; d <= dn; d\+\+\) \{ const t = '2026-' \+ pad2\(i \+ 1\) \+ '-' \+ pad2\(d\); if \(t >= PD\.from && t <= PD\.to\) c\+\+; \} return c \/ dn; \}\);/,
    () => "const cFrom = PD ? PD.from : '2026-01-01', cTo = PD ? PD.to : '2026-10-28';\n    const moCov = [31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31].map((dn, i) => { let c = 0; for (let d = 1; d <= dn; d++) { const t = '2026-' + pad2(i + 1) + '-' + pad2(d); if (t >= cFrom && t <= cTo) c++; } return c / dn; });"],
  ['const dttF = pFull ? 1 : sum([35, 27, 70, 122, 66, 102].map((v, i) => v * moCov[i])) / 422;', 'const DTT_TOT = sum(DTT_MONTH); const dttF = pFull ? 1 : sum(DTT_MONTH.map((v, i) => v * moCov[i])) / DTT_TOT;'],
  ["const PL = PD ? PD.text : 'Semua waktu (1 Jan – 30 Jun 2026)';", "const PL = PD ? PD.text : 'Semua waktu (1 Jan – 28 Okt 2026)';"],
  ["const PCMP = 'vs ' + (PD ? PD.prev : '1 Jan–30 Jun 2025'), PRVL = PD ? PD.prevLong : '1 Jan – 30 Jun 2025';", "const PCMP = 'vs ' + (PD ? PD.prev : '1 Jan–28 Okt 2025'), PRVL = PD ? PD.prevLong : '1 Jan – 28 Okt 2025';"],
  ['(i === 0 && dttOn ? Math.round(422 * dttF) : 0));', '(i === 0 && dttOn ? Math.round(DTT_TOT * dttF) : 0));'],
  // ===== titik insiden: badge Baru dan sorotan =====
  ["hari: r[8], area: loc.name, wk: loc.wk, kk: loc.kk }; };", "hari: r[8], area: loc.name, wk: loc.wk, kk: loc.kk, baru: !!r[11], hl: r[0] === sorot }; };"],
  // urutan titik: insiden yang disorot/baru diambil lebih dulu supaya pasti tergambar
  ['const pool = INCP.filter((r) => r[1] === loc.id);', 'const pool = INCP.filter((r) => r[1] === loc.id).sort((a, b) => (b[0] === sorot) - (a[0] === sorot) || (b[11] || 0) - (a[11] || 0));'],
  // ===== Insiden di lokasi ini: dari data, bukan 4 contoh tetap =====
  [/const T = \[\n[\s\S]*?\n *incs = T\.filter[^\n]*\n/,
    () => "incs = INCP.filter((r) => r[1] === loc.id && s.lv[r[3]] && (catIdx < 0 || r[2] === catIdx)).sort((a, b) => (b[0] === sorot) - (a[0] === sorot) || (b[11] || 0) - (a[11] || 0) || b[3] - a[3] || b[9] - a[9]).slice(0, 5).map((r) => ({ id: r[0], t: r[7], d: CAT[r[2]][0] + (r[10] ? ' · ' + r[10] : '') + ' · ' + r[6] + ' 2026', ...sevOf(r[3]), st: ['Dalam penanganan', 'Menunggu penutupan', 'Ditutup'][r[4]] + (r[5] ? ' · lewat tenggat' : ''), baru: !!r[11], hl: r[0] === sorot, href: skk ? 'P31-DetailSKK.dc.html' : 'I15-Detail.dc.html' }));\n"],
  // ===== pembanding tahun lalu dari data dasar =====
  ['const prevN0 = isNat ? (dttOn ? 455 : 92) : (isOwn ? 21 :', 'const prevN0 = isNat ? (dttOn ? DASH_LIVE.prev.nat + Math.round(DTT_TOT * 0.9) : DASH_LIVE.prev.nat) : (isOwn ? DASH_LIVE.prev.own :'],
  ['prevR0 = isNat ? 1100 : (isOwn ? 600 :', 'prevR0 = isNat ? DASH_LIVE.prev.rNat : (isOwn ? DASH_LIVE.prev.rOwn :'],
  ["label: 'KKKS melapor (Jun 2026)'", "label: 'KKKS melapor (Okt 2026)'"],
  // Aceh daratan = BPMA (11 Des): KKKS melapor nasional = jumlah per wilayah, bukan 14 dari 131 tetap
  ["val: String(lvl === 'nat' ? 14 : W[z].rep), unit: 'dari ' + (lvl === 'nat' ? 131 : W[z].kk) + ' KKKS'",
    "val: String(lvl === 'nat' ? WO.reduce((x, w) => x + W[w].rep, 0) : W[z].rep), unit: 'dari ' + (lvl === 'nat' ? WO.reduce((x, w) => x + W[w].kk, 0) : W[z].kk) + ' KKKS'"],
  // ===== Temuan AI (kalimat) dihitung dari data =====
  [/\] : skk \? \[\n *seg\(PL \+ ' mencatat '[\s\S]*?\n *\];\n/,
    () => String.raw`] : skk ? (() => {
      const wr = wRowsRaw.filter((r) => r.n > 0).sort((a, b) => b.r - a.r)[0];
      const kA = A.filter((a) => a.lv[4] > 0).sort((a, b) => b.lv[4] - a.lv[4]); const kN = sum(A.map((a) => a.lv[4]));
      const ci = AGc.byCat.indexOf(Math.max(...AGc.byCat)); const cw = Object.entries(CAT[ci][1]).sort((a, b) => b[1] - a[1])[0];
      return [
        seg(PL + ' mencatat ' + ALL.n + ' insiden terverifikasi dengan kerugian ' + rp(ALL.r) + (dttOn ? ', termasuk ' + Math.round(DTT_TOT * dttF) + ' kasus Trespassing · Offshore (DTT) di Jabanusa. ' : ', ' + chgTo(ALL.n, prevN) + ' ' + PRVL + ' (' + prevN + '). ')),
        seg(wr ? W[wr.w].n : '', wr ? go(wr.w) : null), seg(wr ? ' menyumbang ' + (NAT.r ? Math.round(wr.r / NAT.r * 100) : 0) + '% kerugian dari ' + (NAT.n ? Math.round(wr.n / NAT.n * 100) : 0) + '% insiden' + (kN ? '; ' + kN + ' insiden Kritis, terbanyak di ' : '. ') : ''), seg(wr && kN ? kA[0].name : '', wr && kN ? go(kA[0].w, kA[0].id) : null), seg(wr && kN ? '. ' : ''),
        seg(AGc.byCat[ci] ? CAT[ci][0] + ' kategori terbanyak (' + AGc.byCat[ci] + ')' + (cw ? ', terutama di ' : '. ') : ''), seg(AGc.byCat[ci] && cw ? W[cw[0]].n : '', AGc.byCat[ci] && cw ? go(cw[0]) : null), seg(AGc.byCat[ci] && cw ? '. ' : ''),
        seg('Pamalu belum mengirim laporan apa pun, jadi angka 0 di wilayah itu belum bisa dibaca sebagai aman.')
      ];
    })() : (() => {
      const ta = A.slice().sort((a, b) => b.n - a.n)[0];
      const ci = AGc.byCat.indexOf(Math.max(...AGc.byCat));
      const lk = incS.filter((r) => r[3] === 4 && r[5] && r[4] < 2).length;
      return [
        seg(PL + ' organisasi Anda mencatat ' + NAT.n + ' insiden dengan kerugian ' + rp(NAT.r) + ', ' + chgTo(NAT.n, prevN) + ' ' + PRVL + ' (' + prevN + '). '),
        seg(ta && ta.n ? ta.wk : '', ta && ta.n ? go('own', ta.id) : null), seg(ta && ta.n ? ' menyumbang ' + ta.n + ' dari ' + NAT.n + ' insiden' + (ta.lv[4] ? ', termasuk ' + ta.lv[4] + ' insiden Kritis. ' : '. ') : ''),
        seg((AGc.byCat[ci] ? CAT[ci][0] + ' masih terbanyak (' + AGc.byCat[ci] + '). ' : '') + (lk ? lk + ' insiden Kritis sudah lewat tenggat penanganan.' : 'Tidak ada insiden Kritis yang lewat tenggat.'))
      ];
    })();
`],
  // ===== Perlu tindakan dari data; laporan belum diperiksa dari store (belum masuk angka) =====
  [/const attn = \(skk \? \[\n[\s\S]*?\n *\]\)\.map\(\(a\) => \(\{ \.\.\.a, ic: IC\[a\.k\] \}\)\);/,
    () => String.raw`const nav = (to) => () => { if (this.props.nav) this.props.nav(to); };
    const rec90 = (f) => { const by = {}; INC.filter((r) => r[9] >= 8 && f(r)).forEach((r) => { by[r[1]] = (by[r[1]] || 0) + 1; }); const top = Object.entries(by).sort((a, b) => b[1] - a[1])[0]; return top ? { a: AREA[top[0]], n: top[1] } : null; };
    const attn = (skk ? [
      (() => { const kr = INC.filter((r) => r[3] === 4 && r[4] < 2); if (!kr.length) return null; const by = {}; kr.forEach((r) => { by[r[1]] = (by[r[1]] || 0) + 1; }); const top = Object.entries(by).sort((a, b) => b[1] - a[1])[0]; const lt = kr.filter((r) => r[5]).length; return { k: 'c', t: kr.length + ' insiden Kritis belum selesai', d: AREA[top[0]][2] + (lt ? ' · ' + lt + ' lewat tenggat' : ''), go: go(AREA[top[0]][1], top[0]) }; })(),
      (() => { const hl = INC.filter((r) => r[3] === 3 && r[5] && r[4] < 2); if (!hl.length) return null; const by = {}; hl.forEach((r) => { const w = W[AREA[r[1]][1]].n; by[w] = (by[w] || 0) + 1; }); return { k: 'w', t: hl.length + ' insiden Tinggi lewat tenggat', d: Object.entries(by).map(([w, n]) => w + ' ' + n).join(' · '), go: () => this.setState({ stOpen: 3 }) }; })(),
      { k: 'w', t: 'Pamalu belum melapor', d: '0 dari 12 KKKS sejak Jan 2026', go: () => {} },
      (() => { const r = rec90(() => true); return r ? { k: 'a', t: 'Lokasi berulang di ' + r.a[2], d: r.n + ' insiden dalam 90 hari', go: go(r.a[1], r.a[0]) } : null; })()
    ] : [
      (() => { const own = INC.filter((r) => AREA[r[1]][7] === SEN && r[4] < 2 && r[5]); const k = own.filter((r) => r[3] === 4); const l = k.length ? k : own.filter((r) => r[3] === 3); if (!l.length) return null; return { k: 'c', t: l.length + ' insiden ' + (k.length ? 'Kritis' : 'Tinggi') + ' lewat tenggat', d: l[0][0] + ' · ' + AREA[l[0][1]][8], go: go('own', l[0][1]) }; })(),
      DASH_LIVE.pending.own ? { k: 'w', t: DASH_LIVE.pending.own + ' laporan belum diperiksa', d: 'belum masuk angka', go: nav('/insiden?tab=tugas') } : null,
      (() => { const r = rec90((x) => AREA[x[1]][7] === SEN); return r ? { k: 'a', t: 'Lokasi berulang: ' + r.a[8], d: r.n + ' insiden dalam 90 hari', go: go('own', r.a[0]) } : null; })()
    ]).filter(Boolean).map((a) => ({ ...a, ic: IC[a.k] }));`],
  // ===== Tren per bulan 12 bulan =====
  ['const dN = [35, 27, 70, 122, 66, 102];', 'const dN = DTT_MONTH;'],
  [': [0, 0, 0, 0, 0, 0];', ': vals.map(() => 0);'],
  ['for (let i = 1; i < 6; i++) { if (!(moCov[i] > 0 && moCov[i - 1] > 0)) continue;', 'for (let i = 1; i < vals.length; i++) { if (!(moCov[i] >= 0.5 && moCov[i - 1] >= 0.5)) continue;'],
  // ===== Jenis terbanyak: 11 kategori; DTT = Trespassing · Offshore (DTT) =====
  ['const PREVF = [0.78, 1.3, 0.7, 0.5, 1.2, 1, 1];', 'const PREVF = [0.9, 1.2, 0.82, 0.75, 1, 1.1, 0.95, 1, 0.85, 1.15, 1];'],
  ["n: 'Daerah Terbatas Terlarang'", "n: 'Trespassing · Offshore (DTT)'"],
  // ===== Insiden dan kerawanan: rasio kerawanan per bulan desain berulang tiap 6 bulan =====
  [/const KR = \((skk \? \[31, 28, 35, 40, 38, 44\] : \[4, 5, 6, 5, 7, 6\])\)\.map\(\(v, i\) => Math\.round\(v \/ IN0\[i\] \* vN\[i\]\)\);/,
    (_, arr) => `const KRF = (${arr}).map((v, i) => v / IN0[i]); const KR = vN.map((v, i) => Math.round(v * KRF[i % 6]));`],
  [/const mI = \[0, 1, 2, 3, 4, 5\]\.filter\(\(i\) => moCov\[i\] > 0\); const MOL = \[[^\]]*\];/, () => `const mI = MO.map((_, i) => i).filter((i) => moCov[i] >= 0.5); const MOL = ${MOL12};`],
  // ===== Temuan AI (kartu) dihitung dari data =====
  [/\(skk && lvl === 'nat'\) \? \{ m: '2,4×'[^\n]*\n/, () => "(skk && lvl === 'nat') ? (() => { const wr = wRowsRaw.filter((r) => r.n > 0).sort((a, b) => b.r - a.r)[0]; if (!wr) return null; const pR = NAT.r ? Math.round(wr.r / NAT.r * 100) : 0, pN = NAT.n ? Math.round(wr.n / NAT.n * 100) : 0; return { m: pR + '%', tone: pR > pN * 1.5 ? 'bad' : 'warn', t: 'Kerugian terbesar di ' + W[wr.w].n, d: rp(wr.r) + ' · ' + pR + '% kerugian nasional dari ' + pN + '% insiden', go: go(wr.w) }; })()\n"],
  [/\{ m: '63%', tone: 'warn', t: 'Insiden terpusat di WK Andalas Darat'[^}]*\}/, () => "(() => { const ta = A.slice().sort((a, b) => b.n - a.n)[0]; const p = NAT.n ? Math.round(ta.n / NAT.n * 100) : 0; return { m: p + '%', tone: p >= 50 ? 'warn' : 'neu', t: 'Insiden terpusat di ' + ta.wk, d: ta.n + ' dari ' + NAT.n + ' insiden' + (ta.lv[4] ? ', termasuk ' + ta.lv[4] + ' Kritis' : ''), go: go('own', ta.id) }; })()"],
  [/\(skk && lvl === 'nat' && pFull\) \? \{ m: '48%'[^}]*\}/, () => "(skk && lvl === 'nat' && pFull) ? (() => { const wn = wRowsRaw.slice().sort((a, b) => b.n - a.n)[0]; const ids = A.filter((a) => a.w === wn.w).map((a) => a.id); const bc = {}; incS.filter((r) => ids.includes(r[1])).forEach((r) => { bc[r[2]] = (bc[r[2]] || 0) + 1; }); const tc = Object.entries(bc).sort((a, b) => b[1] - a[1])[0]; return { m: (NAT.n ? Math.round(wn.n / NAT.n * 100) : 0) + '%', tone: 'warn', t: W[wn.w].n + ' paling sering terjadi insiden', d: wn.n + ' insiden' + (tc ? ', terbanyak ' + CAT[tc[0]][0] : ''), go: go(wn.w) }; })()"],
  ["' · data 25 Nov 2026'", "' · data per 3 Des 2026'"],
  ["' · data per 25 Nov 2026, 08.00 WIB · hanya insiden terverifikasi'", "' · data per 3 Des 2026, 08.00 WIB · hanya insiden terverifikasi'"],
  // ===== Tanya data: Pencurian = indeks 2 =====
  ['const pcI = INC.filter((r) => mine(r) && r[2] === 0);', "const pcI = INC.filter((r) => mine(r) && r[2] === CAT.findIndex((c) => c[0] === 'Pencurian'));"],
  ['const perM = [0, 1, 2, 3, 4, 5].map(', 'const perM = MO.map((_, m) => m).map('],
  ["banding: ['Pencurian/Perampokan',", "banding: ['Pencurian',"],
  ["() => this.setState({ ask: null, kat: 0, m: 'n' })", "() => this.setState({ ask: null, kat: CAT.findIndex((c) => c[0] === 'Pencurian'), m: 'n' })"],
  // ===== baris insiden (Status penanganan, lewat tenggat, Tanya data) dan Tabel insiden: Baru + sorotan =====
  ["href: skk ? 'P31-DetailSKK.dc.html' : 'I15-Detail.dc.html' });\n    const byPrio", "href: skk ? 'P31-DetailSKK.dc.html' : 'I15-Detail.dc.html', baru: !!r[11], hl: r[0] === sorot });\n    const byPrio"],
  ['const byPrio = (a, b) => b[5] - a[5] || b[3] - a[3];', 'const byPrio = (a, b) => (b[11] || 0) - (a[11] || 0) || b[5] - a[5] || b[3] - a[3];'],
  ["kat: CAT[r[2]][0], wilKey:", "kat: CAT[r[2]][0], jenis: r[10] || null, baru: !!r[11], wilKey:"],
];
