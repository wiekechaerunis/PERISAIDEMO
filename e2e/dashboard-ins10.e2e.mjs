// e2e P2 · Dashboard insiden INS-10 (prompt 10 Des, "Kriteria terima P2").
// Jalankan dev server (npx vite --port 5181 --strictPort), lalu: E2E_URL=http://localhost:5181 node e2e/dashboard-ins10.e2e.mjs
// Screenshot ke e2e/out/dashboard-ins10-*.png.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { chromium } from 'playwright-core';

const BASE = process.env.E2E_URL ?? 'http://localhost:5181';
const OUT = 'e2e/out';
fs.mkdirSync(OUT, { recursive: true });
const b = await chromium.launch({ executablePath: process.env.CHROME_PATH ?? 'C:/Program Files/Google/Chrome/Application/chrome.exe' });
const ctx = await b.newContext({ viewport: { width: 1366, height: 900 }, acceptDownloads: true });
const page = await ctx.newPage();
const errs = [];
const watch = (p) => {
  p.on('pageerror', (e) => errs.push('pageerror ' + e.message));
  p.on('console', (m) => { if (m.type() === 'error' && !/Failed to load resource|React Router Future/.test(m.text())) errs.push(m.text().slice(0, 200)); });
  p.on('response', (r) => { if (r.status() >= 400 && !r.url().includes('/@fs/')) errs.push(r.status() + ' ' + r.url()); });
};
watch(page);
const wait = (ms) => page.waitForTimeout(ms);
const text = () => page.locator('body').innerText();
const log = (...a) => console.log('·', ...a);
const NAMES = { pejabat: 'Sari Wulandari', pic: 'Andi Pratama', pengawas: 'Hendra Wijaya', admin: 'Rina Hapsari' };
const asRole = async (role) => {
  await page.getByRole('button', { name: /^Menu akun/ }).click();
  await page.getByRole('menuitemradio', { name: new RegExp(NAMES[role]) }).click(); await wait(400);
};
const shot = (n) => page.screenshot({ path: `${OUT}/dashboard-ins10-${n}.png` });
const noBad = async (where) => { const t = await text(); const m = t.match(/.{0,30}(NaN|Infinity|–%).{0,10}/); assert.ok(!m, `${where}: ${m?.[0]}`); };
const pill = (w) => page.locator('.db-wcard', { hasText: w });
const OTHER_KKKS = ['PT Serambi Utara Energi', 'PT Deli Raya Hulu', 'PT Lintas Andalas Petro', 'PT Lembayung Petro', 'PT Bara Jambi Energi', 'PT Pantura Gas Hulu', 'PT Citarum Energi', 'PT Mahakam Delta Energi', 'WK Deli Hilir', 'WK Lembayung Hulu'];
const dlText = async (click) => {
  const [d] = await Promise.all([page.waitForEvent('download'), click()]);
  const p = await d.path();
  return { name: d.suggestedFilename(), body: fs.readFileSync(p).toString('utf8') };
};

// ===== awal: Data contoh, SKK =====
await page.goto(BASE + '/insiden?demo=contoh'); await wait(500);
await page.evaluate(() => { for (const k of Object.keys(localStorage)) if (k.startsWith('perisai-insiden-demo/') && !k.endsWith('/mode/v1')) localStorage.removeItem(k); });
await page.goto(BASE + '/insiden'); await wait(500);
await asRole('pengawas');
await page.goto(BASE + '/analitik'); await wait(1500);

// 1. 0013 Darurat → WK dan wilayah Merah, paling atas di Perlu perhatian
const t1 = await text();
assert.match(t1, /Data per \d+ \w+ 2026 \d\d\.\d\d WIB/, 'cap Data per');
assert.match(await page.getByRole('button', { name: /Tahun berjalan/ }).first().innerText(), /Tahun berjalan/, 'periode bawaan Tahun berjalan');
assert.match(await pill('Sumbagsel').innerText(), /Krisis\/Darurat/, 'Sumbagsel Merah berlabel');
assert.equal(await pill('Sumbagsel').locator('.wst').getAttribute('data-st'), 'm');
assert.match(await page.getByTestId('status-wk').innerText(), /1\s*Krisis\/Darurat/);
assert.ok(await pill('Kantor Pusat').count(), 'wilayah Kantor Pusat');
assert.match(await pill('Pamalu').innerText(), /Belum ada data/);
assert.ok(!/oranye/i.test(t1));
const firstAttn = page.locator('.db-attl a.row').first();
assert.match(await firstAttn.innerText(), /INS-SEN-2026-0013 · Darurat sejak 28 Okt/);
for (const k of ['Insiden', 'Kerawanan', 'Kerugian', 'Upaya digagalkan', 'KKKS melapor (']) assert.ok(t1.includes(k), 'KPI ' + k);
assert.ok(!t1.includes('Tinggi & Kritis'), 'tanpa Tinggi & Kritis');
await shot('1-skk-nasional');
log('1 ok: Sumbagsel Merah, 0013 teratas');

// Perlu perhatian: maks. 5 baris terlihat, sisanya digulir
const attl = await page.locator('.db-attl').evaluate((el) => ({ sh: el.scrollHeight, ch: el.clientHeight, n: el.querySelectorAll('a.row').length }));
assert.ok(attl.n > 5 && attl.sh > attl.ch, 'kartu Perlu perhatian digulir');

// zoom Sumbagsel → WK Batu Ampar Merah "sejak"
await pill('Sumbagsel').click(); await wait(700);
await page.getByRole('button', { name: 'Ringkasan' }).click(); await wait(500);
const batu = page.locator('.pn-row').filter({ has: page.getByRole('button', { name: 'Banyuasin', exact: true }) });
assert.match(await batu.innerText(), /Krisis\/Darurat/);
// paritas A-7 (board): panel Ringkasan tanpa baris "sejak"; status tetap Krisis/Darurat
await shot('2-zoom-sumbagsel');
log('2 ok: zoom Sumbagsel, Batu Ampar Merah sejak');

// 3. unduhan dari zoom Sumbagsel: Excel 9 sheet hanya Sumbagsel; PDF ikut zoom
await page.getByRole('button', { name: 'Unduh', exact: true }).click(); await wait(200);
assert.match(await page.locator('.db-dl .hd').innerText(), /Mengikuti filter aktif: Wilayah Sumbagsel/);
await shot('3-menu-unduh');
const x1 = await dlText(() => page.getByRole('menuitem', { name: /Data Excel/ }).click());
assert.match(x1.name, /^Laporan-Insiden-SKK-Wilayah-Sumbagsel/);
const sheetsN = (x1.body.match(/<sheet name=/g) ?? []).length;
assert.equal(sheetsN, 9, '9 sheet SKK');
assert.ok(x1.body.includes('WK Batu Ampar'));
for (const o of ['WK Deli Hilir', 'WK Pantura Pesisir', 'WK Mahakam Hilir']) assert.ok(!x1.body.includes(o), 'Excel Sumbagsel tanpa ' + o);
await page.getByRole('button', { name: 'Unduh', exact: true }).click(); await wait(200);
const [pdf] = await Promise.all([ctx.waitForEvent('page'), page.getByRole('menuitem', { name: /Laporan PDF/ }).click()]);
watch(pdf);
await pdf.waitForLoadState(); await pdf.waitForTimeout(800);
const pt = await pdf.locator('body').innerText();
assert.equal(await pdf.locator('.laporan-page').count(), 5, 'PDF 5 halaman');
assert.ok(pt.includes('Wilayah Sumbagsel') && pt.includes('WK Batu Ampar'));
for (const o of ['WK Deli Hilir', 'WK Pantura Pesisir', 'Diunduh oleh']) assert.ok(!pt.includes(o), 'PDF Sumbagsel tanpa ' + o);
assert.ok(pt.includes('Ringkasan otomatis dari angka di laporan ini'));
await pdf.screenshot({ path: `${OUT}/dashboard-ins10-4-pdf-sumbagsel.png` });
await pdf.close();
log('3 ok: Excel 9 sheet + PDF 5 hal. hanya Sumbagsel');

// 4. baris status → Daftar insiden dengan filter yang sama
// (paritas A-9, board: kolom "Darurat & Krisis" di Status penanganan dihapus; Darurat/Krisis dibuka dari Perlu perhatian)
assert.equal(await page.getByRole('link', { name: /^Darurat & Krisis: / }).count(), 0);
await page.locator('.db-str', { hasText: 'Dalam penanganan' }).click(); await wait(300);
await page.getByRole('link', { name: /di Daftar insiden →/ }).first().click(); await wait(800);
let u = new URL(page.url());
assert.equal(u.searchParams.get('status'), 'dalam-penanganan');
assert.equal(u.searchParams.get('periode'), 'tahun');
log('4 ok: tautan status membawa filter; tanpa kolom Darurat & Krisis');

// 5. Upaya & mitigasi + banner berulang (SKK: Buka insiden terbaru)
await page.goto(BASE + '/analitik'); await wait(1200);
const up = page.locator('#upaya');
assert.deepEqual(await up.locator('.db-prk .l').allInnerTexts(), ['Tindak lanjut pencegahan', 'Personel TNI/Polri', 'Upaya digagalkan']);
await up.locator('.db-prk button.it').nth(0).click(); await wait(300);
assert.match(await up.locator('.db-prd .hd b').innerText(), /^Tindak lanjut pencegahan · \d+/);
await up.locator('.db-prk button.it').nth(1).click(); await wait(300);
assert.match(await up.locator('.db-prd .hd b').innerText(), /^Bantuan TNI\/Polri/);
assert.match(await up.locator('.db-flag').innerText(), /Insiden berulang tanpa pencegahan: Jalur pipa DH km 12/);
await up.locator('.db-flag-lk').click(); await wait(300);
assert.match(await up.locator('.db-prd').innerText(), /3 insiden dalam 90 hari di aset yang sama/);
assert.match(await up.locator('.db-prd .ft').innerText(), /Buka insiden terbaru/);
await up.scrollIntoViewIfNeeded();
await shot('6-upaya-berulang-skk');
log('5 ok: Upaya & mitigasi, banner berulang');

// 6. ?demo=kosong: tanpa NaN/Infinity/–%, semua WK abu-abu
await page.goto(BASE + '/analitik?demo=kosong'); await wait(1000);
await asRole('pengawas');
await page.goto(BASE + '/analitik'); await wait(1500);
await noBad('kosong nasional');
const hd = await page.getByTestId('status-wk').innerText();
assert.match(hd, /0\s*Krisis\/Darurat/); assert.match(hd, /0\s*Waspada/); assert.match(hd, /0\s*Normal/);
assert.ok(await page.locator('.db-wcard .wst[data-st="a"]').count() === 6, 'semua wilayah Belum ada data');
assert.match(await text(), /Tidak ada insiden yang perlu perhatian\./);
await shot('7-kosong');
await page.goto(BASE + '/analitik?zoom=sbs'); await wait(1000);
await noBad('kosong zoom');
log('6 ok: mode kosong');

// ===== kembali ke Data contoh =====
await page.goto(BASE + '/insiden?demo=contoh'); await wait(800);

// 7. persona KKKS: tanpa KKKS lain di halaman dan unduhan
await asRole('pejabat');
await page.goto(BASE + '/analitik'); await wait(1500);
const tk = await text();
for (const o of OTHER_KKKS) assert.ok(!tk.includes(o), 'KKKS: halaman tanpa ' + o);
assert.equal(await page.locator('.db-k5 .it').count(), 4, 'KKKS 4 KPI');
assert.equal(await page.locator('.db-wcard').count(), 0, 'KKKS tanpa level wilayah');
await shot('8-kkks');
await page.getByRole('button', { name: 'Unduh', exact: true }).click(); await wait(200);
const x2 = await dlText(() => page.getByRole('menuitem', { name: /Data Excel/ }).click());
assert.equal((x2.body.match(/<sheet name=/g) ?? []).length, 7, '7 sheet KKKS');
for (const o of OTHER_KKKS) assert.ok(!x2.body.includes(o), 'KKKS: Excel tanpa ' + o);
await page.getByRole('button', { name: 'Unduh', exact: true }).click(); await wait(200);
const [pdf2] = await Promise.all([ctx.waitForEvent('page'), page.getByRole('menuitem', { name: /Laporan PDF/ }).click()]);
watch(pdf2);
await pdf2.waitForLoadState(); await pdf2.waitForTimeout(800);
const pt2 = await pdf2.locator('body').innerText();
for (const o of OTHER_KKKS) assert.ok(!pt2.includes(o), 'KKKS: PDF tanpa ' + o);
await pdf2.close();
// KKKS: Buat tindak lanjut pencegahan dari banner berulang → dialog P1 dengan Tujuan Pencegahan
await page.locator('#upaya .db-flag').getByRole('button', { name: 'Buat tindak lanjut pencegahan' }).click(); await wait(1000);
// jalur demo 11 Des (9f6a18d): dialog Tambah tindak lanjut terbuka di atas Dashboard, Tujuan Pencegahan terisi
assert.equal(new URL(page.url()).pathname, '/analitik');
const tlDlg = page.getByRole('dialog');
assert.match(await tlDlg.innerText(), /Tambah tindak lanjut/);
assert.match(await tlDlg.innerText(), /Pencegahan/);
await shot('9-buat-tl-pencegahan');
await page.keyboard.press('Escape'); await wait(300);
log('7 ok: KKKS terisolasi, Buat tindak lanjut pencegahan');

// 8. akhiri keadaan 0013 (PIC) → WK turun tanpa muat ulang
await asRole('pic');
await page.goto(BASE + '/insiden/INS-SEN-2026-0013'); await wait(1200);
await page.getByRole('button', { name: 'Akhiri keadaan' }).first().click(); await wait(300);
await page.getByLabel('Keterangan keadaan berakhir').fill('Massa membubarkan diri, akses SP-3 dibuka kembali.');
await page.getByRole('dialog').getByRole('button', { name: 'Akhiri keadaan' }).click(); await wait(800);
// pindah ke Analitik lewat menu samping dan ganti persona lewat menu akun (SPA, tanpa muat ulang)
const navs = await page.evaluate(() => performance.getEntriesByType('navigation').length);
await page.getByRole('link', { name: 'Analitik' }).click(); await wait(800);
await asRole('pengawas');
assert.equal(await page.evaluate(() => performance.getEntriesByType('navigation').length), navs);
assert.equal(new URL(page.url()).pathname, '/analitik');
assert.notEqual(await pill('Sumbagsel').locator('.wst').getAttribute('data-st'), 'm', 'Sumbagsel tidak Merah lagi');
assert.match(await page.getByTestId('status-wk').innerText(), /0\s*Krisis\/Darurat/);
assert.match(await pill('Sumbagsel').innerText(), /Waspada|Normal/);
assert.ok(!(await page.locator('.db-attl a.row').first().innerText()).includes('0013 · Darurat'));
await shot('10-keadaan-berakhir');
log('8 ok: keadaan berakhir → Sumbagsel Kuning/Hijau tanpa reload');

// 9. jendela Waspada 30 → 14 hari: WK Sengkang (kejadian terakhir 14 Nov) Waspada → Normal
const wjo = async () => {
  await page.goto(BASE + '/analitik?zoom=kls'); await wait(1200);
  if (await page.getByRole('button', { name: 'Ringkasan' }).count()) { await page.getByRole('button', { name: 'Ringkasan' }).click(); await wait(400); }
  return page.locator('.pn-row', { hasText: 'Wajo' }).first().innerText();
};
assert.match(await wjo(), /Waspada/);
await asRole('admin');
await page.goto(BASE + '/konfigurasi/waktu-penanganan'); await wait(1000);
await page.getByLabel('Jendela status Waspada', { exact: true }).fill('7'); // paritas B: label board CFG-Tenggat; jam demo 28 Okt: kejadian terakhir Sengkang 14 Okt = 14 hari, jadi uji pakai 7 hari
await page.getByRole('button', { name: 'Simpan' }).first().click(); await wait(300);
await page.getByRole('dialog').getByRole('button', { name: 'Simpan' }).click(); await wait(500);
await asRole('pengawas');
const after = await wjo();
assert.match(after, /Normal/);
// paritas A-7 + jam demo 28 Okt: baris "sejak" tidak ditampilkan di panel
await shot('11-waspada-14-hari');
log('9 ok: jendela Waspada 7 hari → Sengkang Normal');

assert.deepEqual(errs, [], 'console bersih');
log('console bersih');
await b.close();
console.log('SEMUA LULUS');
