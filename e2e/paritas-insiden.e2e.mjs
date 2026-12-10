// e2e paritas Insiden + Tugas saya (prompt paritas 10 Des, D · Insiden, E · Tugas saya, kriteria terima).
// Jalankan dev server (npx vite --port 5185 --strictPort), lalu: E2E_URL=http://localhost:5185 node e2e/paritas-insiden.e2e.mjs
// Screenshot 1366 × 900 (DSF 1) ke e2e/out/paritas/{rute}-{persona}.png; board padanan ke …-board.png bila bisa dirender (/__ref).
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { chromium } from 'playwright-core';

const BASE = process.env.E2E_URL ?? 'http://localhost:5185';
const OUT = 'e2e/out/paritas';
fs.mkdirSync(OUT, { recursive: true });
const DRAFT = 'perisai-insiden-demo/draft/v1';

const b = await chromium.launch({ executablePath: process.env.CHROME_PATH ?? 'C:/Program Files/Google/Chrome/Application/chrome.exe' });
const ctx = await b.newContext({ viewport: { width: 1366, height: 900 }, deviceScaleFactor: 1 });
const page = await ctx.newPage();
const errs = [];
page.on('pageerror', (e) => errs.push('pageerror ' + e.message));
page.on('console', (m) => { if (m.type() === 'error' && !/React Router Future/.test(m.text()) && !/favicon.ico/.test(m.location()?.url ?? '')) errs.push(`${page.url()} · ${m.text().slice(0, 200)} @ ${m.location()?.url ?? ''}`); });
const wait = (ms) => page.waitForTimeout(ms);
const text = () => page.locator('body').innerText();
const shot = (name, full = true) => page.screenshot({ path: `${OUT}/${name}.png`, fullPage: full });
const noHScroll = async (label) => {
  const [sw, cw] = await page.evaluate(() => [document.documentElement.scrollWidth, document.documentElement.clientWidth]);
  assert.ok(sw <= cw, `${label}: scroll horizontal (${sw} > ${cw})`);
};
const P = {
  budi: 'Pelapor KKKS', sari: 'Pejabat Berwenang KKKS', hendra: 'Pengawas SKK', andi: 'Koordinator Security', rudi: 'Teknisi pengamanan',
};
const as = async (who, url) => {
  await page.goto(BASE + '/insiden'); await wait(400);
  await page.getByRole('button', { name: /^Menu akun/ }).click();
  await page.getByRole('menu').getByText(P[who], { exact: true }).first().click();
  await wait(250);
  await page.goto(BASE + url); await wait(800);
};

// data contoh bersih
await page.goto(BASE + '/insiden'); await wait(300);
await page.evaluate(() => { localStorage.clear(); sessionStorage.clear(); localStorage.setItem('perisai-insiden-demo/mode/v1', 'contoh'); });

// 1 · /insiden tanpa scroll horizontal (Budi, Sari, Hendra)
for (const who of ['budi', 'sari', 'hendra']) {
  await as(who, '/insiden');
  await noHScroll(`/insiden ${who}`);
  if (who === 'sari') {
    assert.match(await text(), /Laporan insiden organisasi Anda/);
    // D-5 "Buat laporan" untuk penyetuju: tidak diubah (hak akses Pejabat = bukan pembuat laporan; Menunggu PM, notes-D)
  }
  await shot(`insiden-${who}`);
}

// 2 · Form lapor langkah 1–4 (Budi)
await as('budi', '/insiden/baru/temuan');
await noHScroll('langkah 1'); await shot('lapor-1-temuan-budi');
await page.evaluate((k) => {
  const E = { hasImpact: null, kind: 'insiden', date: '', time: '', title: '', locationName: '', lat: null, lng: null, wk: '', patokan: '', story: '', infoSource: null, reportedBy: '', statusAwal: null, lateReason: '', category: null, categoryOther: '', jenis: null, jenisOther: '', securityImpact: '', axes: [], lossIdr: null, lossUnknown: false, ops: null, opsUnknown: false, opsHours: null, ongoing: false, casualties: {}, envNote: '', dataNote: '', sistem: null, evakuasi: null, tumpahan: null, korbanLuar: false, keadaan: null, keadaanManual: false, keadaanAlasan: '', severity: null, severityManual: false, severityReason: '', handledBy: [], handledOther: null, initialAction: '', reviewers: null, attachments: [], aiFilled: [] };
  const o = JSON.parse(localStorage.getItem(k) ?? 'null') ?? { state: { draft: E, baseline: '' }, version: 3 };
  o.state.draft = Object.assign({}, E, o.state.draft, {
    hasImpact: 'ya', kind: 'insiden', date: '2026-10-28', time: '01:00', title: 'Pencurian kabel listrik sumur ADR-07 (uji paritas)',
    locationName: 'Sumur ADR-07', lat: -2.98512, lng: 104.04213, wk: 'WK Andalas Darat', patokan: 'Sumur ADR-07', infoSource: 'langsung',
    lateReason: 'Uji e2e paritas, laporan susulan.', story: 'Kabel pompa dipotong orang tak dikenal.', statusAwal: 'belum', category: 'Pencurian',
    securityImpact: 'Kabel pompa hilang.', axes: ['prop'], lossIdr: null, lossUnknown: true, ops: 'berhenti', opsHours: 6, evakuasi: null, initialAction: '', severity: 'sangat-rendah', severityManual: true,
  });
  localStorage.setItem(k, JSON.stringify(o));
}, DRAFT);
await page.goto(BASE + '/insiden/baru/kejadian'); await wait(900);
// Evakuasi dan Keadaan di bagian Penanganan; Penanganan awal wajib
const order = await page.evaluate(() => {
  const hs = [...document.querySelectorAll('h2.in-h')].map((h) => h.textContent.trim());
  const sec = (t) => [...document.querySelectorAll('section')].find((s) => s.querySelector('h2.in-h')?.textContent.trim() === t);
  const pen = sec('Penanganan');
  return { hs, evakInPen: !!pen?.querySelector('[aria-label="Evakuasi personel"]'), awalInPen: !!pen && /Penanganan awal\*/.test(pen.innerText.replace(/\s+\*/g, '*')) };
});
assert.ok(order.evakInPen, 'Evakuasi di kartu Penanganan: ' + JSON.stringify(order.hs));
assert.ok(order.awalInPen, 'Penanganan awal * di kartu Penanganan');
const iPen = order.hs.indexOf('Penanganan'), iKd = order.hs.indexOf('Keadaan saat ini');
assert.ok(iPen >= 0 && iKd === iPen + 1, 'Keadaan saat ini tepat setelah Penanganan: ' + JSON.stringify(order.hs));
let t = await text();
assert.match(t, /Ada evakuasi personel\?/);
assert.match(t, /Mendesak, Darurat, atau Krisis\. Kosongkan bila tidak ada\./);
assert.ok(!t.includes('Tindakan awal'), 'label lama Tindakan awal hilang');
// tanpa Penanganan awal → galat
await page.getByRole('radiogroup', { name: 'Evakuasi personel' }).getByRole('radio', { name: 'Tidak ada', exact: true }).click();
await page.getByRole('button', { name: 'Berikutnya' }).click(); await wait(300);
assert.match(await text(), /Isi penanganan awal\./);
// Asisten tanpa mikrofon (P8)
assert.equal(await page.getByRole('button', { name: 'Rekam suara' }).count(), 0, 'tanpa ikon mikrofon di Asisten');
await noHScroll('langkah 2'); await shot('lapor-2-kejadian-budi');
await page.getByLabel('Penanganan awal').fill('Area panel diberi garis pembatas, aliran listrik pompa dimatikan.');
await page.getByRole('button', { name: 'Berikutnya' }).click(); await wait(700);
assert.match(page.url(), /lampiran/);
t = await text();
assert.match(t, /Foto & dokumen · maks\. 10 MB per file, foto dikompres otomatis · JPG, PNG, HEIC, PDF/);
assert.match(t, /Video · maks\. 3 video, 10 MB setelah dikompres · dikompres otomatis ke MP4/);
assert.match(t, /Belum ada lampiran\. Lampiran tidak wajib; Anda tetap bisa lanjut ke Ringkasan\./);
await noHScroll('langkah 3'); await shot('lapor-3-lampiran-budi');
await page.goto(BASE + '/insiden/baru/ringkasan'); await wait(800);
t = await text();
assert.match(t, /Masih dihitung · diperbarui selama penanganan/);
assert.match(t, /Penanganan awal: Area panel diberi garis pembatas/);
await noHScroll('langkah 4'); await shot('lapor-4-ringkasan-budi');
await page.getByRole('button', { name: /^Ajukan/ }).last().click(); await wait(400);
const dlg = page.getByRole('dialog', { name: 'Ajukan laporan?' });
assert.match(await dlg.innerText(), /Laporan terkunci sampai diperiksa\. Bisa dibatalkan selama belum diperiksa\./);
await shot('lapor-4-ajukan-budi', false);
await dlg.getByRole('button', { name: /Ajukan laporan/ }).click(); await wait(900);
// D-1: kartu Menunggu pemeriksaan
t = await text();
assert.match(t, /Menunggu pemeriksaan[\s\S]*Batas[\s\S]*Dihitung dari waktu registrasi|Lewat \d+ hari kerja/);
assert.match(t, /Laporan terkunci sampai diperiksa\. Selama belum diperiksa, Anda bisa membatalkan pengajuan\./);
await noHScroll('detail diajukan'); await shot('detail-diajukan-budi');

// 3 · Tangani insiden INS-SEN-2026-0002 (Budi = PIC di data contoh)
await as('budi', '/insiden/INS-SEN-2026-0002/tangani');
t = await text();
assert.match(t, /Catatan penanganan[\s\S]*Tim terlibat[\s\S]*Data penutupan/);
assert.equal(await page.locator('.in-wh .no').count(), 3, 'tiga bagian bernomor');
assert.match(t, /Tulis setiap langkah yang dilakukan\. Bisa berkali-kali sampai insiden ditutup\./);
assert.match(t, /Ada perkembangan proses hukum\?/);
assert.ok(!t.includes('Hasil tindakan sebelumnya'), 'Hasil tindakan sebelumnya dihapus');
assert.match(t, /Dari bagian 2\. Ubah di sana\./);
assert.match(t, /Keadaan naik ke Darurat\/Krisis: SKK Migas langsung diberi tahu\./);
await noHScroll('tangani'); await shot('tangani-0002-budi');
// Minta bantuan aparat → Menunggu balasan → Catat balasan
await page.getByRole('button', { name: 'Tambah', exact: true }).click();
await page.getByRole('menuitem', { name: /Minta bantuan aparat/ }).click(); await wait(200);
const mb = page.getByRole('dialog', { name: 'Minta bantuan aparat' });
assert.match(await mb.innerText(), /Pejabat Berwenang dan SKK Migas diberi tahu\./);
await mb.getByLabel('Satuan').fill('Kodim 0401/Muba');
await mb.getByRole('radio', { name: 'TNI AD' }).click();
await shot('tangani-minta-bantuan-budi', false);
await mb.getByRole('button', { name: 'Simpan' }).click(); await wait(400);
t = await text();
assert.match(t, /Kodim 0401\/Muba/); assert.match(t, /Menunggu balasan/);
assert.match(t, /1 mitra · 1 menunggu balasan/);
await page.getByRole('button', { name: 'Catat balasan' }).click(); await wait(200);
const cb = page.getByRole('dialog', { name: 'Catat balasan Kodim 0401/Muba' });
await cb.getByRole('radio', { name: 'Disetujui' }).click();
await cb.getByLabel('Personel yang datang').fill('15');
await shot('tangani-catat-balasan-budi', false);
await cb.getByRole('button', { name: 'Simpan' }).click(); await wait(400);
assert.match(await text(), /1 mitra · 15 personel/);
// Ubah dampak membuka semua isian
await page.getByRole('button', { name: 'Perbarui dampak' }).click(); await wait(300);
assert.match(await text(), /Alasan wajib diisi bila ada dampak yang berubah\./);
await noHScroll('tangani setelah aksi');

// 4 · /tugas (Andi, Sari, Rudi)
for (const who of ['andi', 'sari', 'rudi']) {
  await as(who, '/tugas');
  await noHScroll(`/tugas ${who}`);
  t = await text();
  assert.match(t, who === 'sari' ? /Pengajuan dan tugas dari semua modul yang menunggu Anda\./ : /Pengajuan dari semua modul yang menunggu keputusan, pemeriksaan, atau tinjauan Anda\./);
  if (await page.locator('table.tg-t').count()) {
    assert.ok((await page.locator('table.tg-t th').allInnerTexts()).some((x) => x.trim().toLowerCase() === 'menunggu'), 'kolom Menunggu: ' + (await page.locator('table.tg-t th').allInnerTexts()));
    const clip = await page.evaluate(() => { const t = document.querySelector('table.tg-t'); const c = t.closest('.p-card'); return t.getBoundingClientRect().right - c.getBoundingClientRect().right; });
    assert.ok(clip <= 0, `/tugas ${who}: tabel melebar ${clip}px`);
  }
  await shot(`tugas-${who}`);
}

// 5 · SKK dieskalasi (Hendra) dan Review (Sari): tanpa scroll horizontal
await as('hendra', '/insiden/INS-SEN-2026-0005');
assert.match(await text(), /Diminta arahan dari Anda/);
await noHScroll('skk 0005'); await shot('skk-0005-hendra');

// 6 · Board padanan (dirender lokal lewat /__ref bila tersedia)
const boards = [
  ['I13-Kejadian', 'lapor-2-kejadian-board'], ['LC8-LampiranDesktop', 'lapor-3-lampiran-board'], ['I14-Ringkasan', 'lapor-4-ringkasan-board'],
  ['I14m-AjukanModal', 'lapor-4-ajukan-board'], ['I15-Detail', 'detail-diajukan-board'], ['P14-Tangani', 'tangani-0002-board'],
  ['P14v2b-MintaBantuan', 'tangani-minta-bantuan-board'], ['P14v2c-JawabanBantuan', 'tangani-catat-balasan-board'], ['Main', 'insiden-budi-board'],
  ['V11-Daftar', 'insiden-sari-board'], ['I31-DaftarSKK', 'insiden-hendra-board'], ['P31-DetailSKK', 'skk-0005-hendra-board'],
  ['P10-TugasSayaPIC', 'tugas-andi-board'], ['V10-TugasSaya', 'tugas-sari-board'],
];
const bp = await ctx.newPage();
let boardOk = 0;
for (const [f, name] of boards) {
  try {
    const r = await bp.goto(`${BASE}/__ref/${f}.dc.html`, { timeout: 15000 });
    if (!r || r.status() !== 200) continue;
    await bp.waitForTimeout(2500);
    await bp.screenshot({ path: `${OUT}/${name}.png`, fullPage: true });
    boardOk++;
  } catch { /* board tidak bisa dirender: lewati */ }
}
console.log(`· board dirender: ${boardOk}/${boards.length}`);

assert.deepEqual(errs, [], 'console bersih');
await b.close();
console.log('E2E paritas Insiden OK');
