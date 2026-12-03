// Gladi demo weekly 3 Des 2026 (prompt gabungan, bagian H). Dipasang oleh scripts/dc-to-tsx.mjs paling akhir (setelah PK).
// H2 kerawanan dari store (mode kosong), H4 Lokasi berulang ≥ 2 insiden, H6 Rp satu desimal, H7 median lama penanganan sama dengan
// layar Periksa penutupan (mode kosong: ukuran persis dari jam demo).

export const GL_LOGIC_PATCHES = [
  // H6: kerugian per area tidak dibulatkan ke juta penuh (18,5 jt tetap 18,5 jt)
  ["const rpv = catIdx === CAT.length ? 0 : Math.round(a[6] * (sum(a[5]) ? Math.min(1, n / sum(a[5])) : 0));", "const rpv = catIdx === CAT.length ? 0 : Math.round(a[6] * (sum(a[5]) ? Math.min(1, n / sum(a[5])) : 0) * 10) / 10;"],
  // H6: "Rp18,5 jt" (satu desimal, koma), bukan dibulatkan ke "Rp19 jt"
  ["return 'Rp' + Math.round(jt) + ' jt'; };", "return 'Rp' + String(Math.round(jt * 10) / 10).replace('.', ',') + ' jt'; };"],
  // H4: Lokasi berulang hanya bila ≥ 2 insiden dalam 90 hari
  ['return top ? { a: AREA[top[0]], n: top[1] } : null; };', 'return top && top[1] >= 2 ? { a: AREA[top[0]], n: top[1] } : null; };'],
  // H2: mode kosong → kerawanan per bulan dari store (bukan rasio dari insiden); naik jadi insiden = insiden dari kerawanan
  ['const KR = vN.map((v, i) => Math.round(v * KRF[i % 6]));', 'const KR = DASH_LIVE.empty ? (skk ? DASH_LIVE.krw.all : DASH_LIVE.krw.own).slice() : vN.map((v, i) => Math.round(v * KRF[i % 6]));'],
  ['const krT = sum(KR), inT = sum(IN), upN = Math.round(krT * (skk ? 0.083 : 0.09));', 'const krT = sum(KR), inT = sum(IN), upN = DASH_LIVE.empty ? (skk ? DASH_LIVE.krw.upAll : DASH_LIVE.krw.upOwn) : Math.round(krT * (skk ? 0.083 : 0.09));'],
  ["'\\nNaik jadi insiden: ' + Math.round(KR[i] * (skk ? 0.083 : 0.09))", "'\\nNaik jadi insiden: ' + (DASH_LIVE.empty ? '—' : Math.round(KR[i] * (skk ? 0.083 : 0.09)))"],
  // H7: median lama penanganan memakai format yang sama dengan "Lama penanganan" di layar Sari (mode kosong)
  ["{ label: 'Median lama penanganan', val: String(med).replace('.', ','), unit: 'hari',", "{ label: 'Median lama penanganan', val: DASH_LIVE.empty ? (closed.length ? durDays(med) : '—') : String(med).replace('.', ','), unit: DASH_LIVE.empty ? '' : 'hari',"],
  ["stMed: String(med).replace('.', ',') + ' hari',", "stMed: DASH_LIVE.empty ? (closed.length ? durDays(med) : '—') : String(med).replace('.', ',') + ' hari',"],
];
