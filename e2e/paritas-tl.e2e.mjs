// e2e paritas modul Tindak lanjut (bagian C, UI audit 10 Des): 1366 × 900, deviceScaleFactor 1.
// Jalankan dev server dulu: npx vite --port 5184 --strictPort, lalu: node e2e/paritas-tl.e2e.mjs
// Cek: tanpa scroll horizontal (daftar Rudi/Andi/Sari/Hendra, detail TL-0035 Rudi, TL-0043 Andi, TL-0038 Hendra), tanpa Tanya AI,
// Rudi mengunggah video MP4 sebagai bukti, dialog Minta perpanjangan tanpa input tanggal bawaan, console bersih.
// Screenshot: e2e/out/paritas/tl-{list|detail}-{persona}.png
import { chromium } from 'playwright-core';
import fs from 'node:fs';
import assert from 'node:assert/strict';

const BASE = process.env.E2E_URL ?? 'http://localhost:5184';
const CHROME = process.env.CHROME_PATH ?? 'C:/Program Files/Google/Chrome/Application/chrome.exe';
const OUT = 'e2e/out/paritas';
fs.mkdirSync(OUT, { recursive: true });
const ROLE = { andi: 'Koordinator Security', rudi: 'Teknisi pengamanan', sari: 'Pejabat Berwenang KKKS', hendra: 'Pengawas SKK' };

const browser = await chromium.launch({ executablePath: CHROME, headless: true });
const errors = [];
const ctx = await browser.newContext({ viewport: { width: 1366, height: 900 }, deviceScaleFactor: 1 });
const page = await ctx.newPage();
page.on('console', (m) => { if (m.type() === 'error' && !/Failed to load resource|React Router Future/.test(m.text())) errors.push(m.text().slice(0, 200)); });
// 403 /@fs/…/node_modules/@fontsource: worktree memakai node_modules tertaut di luar root Vite (artefak lingkungan, bukan aplikasi).
page.on('response', (r) => { if (r.status() >= 400 && !r.url().endsWith('/favicon.ico') && !(r.status() === 403 && r.url().includes('/@fs/') && r.url().includes('/node_modules/@fontsource/'))) errors.push(r.status() + ' ' + r.url()); });
page.on('pageerror', (e) => errors.push('pageerror ' + e.message));

const step = (t) => console.log('  ✓ ' + t);
const go = async (path) => { await page.goto(BASE + path); await page.waitForTimeout(300); };
const asRole = async (who) => {
  await page.getByRole('button', { name: /^Menu akun/ }).click();
  await page.getByRole('menu').getByText(ROLE[who], { exact: true }).first().click();
  await page.waitForTimeout(250);
};
const noHScroll = async (label) => {
  const w = await page.evaluate(() => ({ s: document.documentElement.scrollWidth, c: document.documentElement.clientWidth }));
  assert.ok(w.s <= w.c, `${label}: scroll horizontal ${w.s} > ${w.c}`);
  // tidak ada isi kartu yang keluar dari kartunya (X-2: teks tenggat di Rincian)
  const over = await page.evaluate(() => [...document.querySelectorAll('.lk-content .p-card')].flatMap((c) => {
    const r = c.getBoundingClientRect();
    return [...c.querySelectorAll('dd, .tl-meta, .lk-meta')].filter((e) => e.getBoundingClientRect().right > r.right + 0.5).map((e) => e.textContent.slice(0, 40));
  }));
  assert.deepEqual(over, [], `${label}: isi keluar kartu`);
};
const noAi = async (label) => assert.equal(await page.getByRole('button', { name: 'Tanya AI' }).count(), 0, `${label}: Tanya AI masih tampil`);
const shot = (name) => page.screenshot({ path: `${OUT}/tl-${name}.png`, fullPage: true });

console.log('e2e · paritas Tindak lanjut (C)');
await go('/tindak-lanjut');
await page.evaluate(() => localStorage.clear());
await go('/tindak-lanjut');

// ---- Daftar per persona ----
const LIST = [
  ['rudi', 'mine', 'Tugas lanjutan dengan PIC, tenggat, dan bukti.'],
  ['andi', 'given', 'Tugas lanjutan dengan PIC, tenggat, dan bukti.'],
  ['sari', 'all', 'Tugas lanjutan dengan PIC, tenggat, dan bukti.'],
  ['hendra', null, 'Tindak lanjut KKKS dalam cakupan Anda. Dari insiden: semua status. Dari sumber lain: yang sudah final.'],
];
for (const [who, scope, sub] of LIST) {
  await go('/tindak-lanjut' + (scope ? `?cakupan=${scope}` : ''));
  await asRole(who);
  await page.waitForTimeout(200);
  assert.ok(await page.getByText(sub, { exact: true }).isVisible(), `${who}: subjudul`);
  await noAi(`daftar ${who}`);
  await noHScroll(`daftar ${who}`);
  const unduh = await page.getByRole('button', { name: 'Unduh' }).count();
  assert.equal(unduh, scope === 'all' || !scope ? 1 : 0, `${who}: Unduh hanya di Semua dan SKK`);
  if (who === 'sari') assert.ok(await page.getByRole('button', { name: 'Tambah dari arahan SKK' }).isVisible(), 'Sari: Tambah dari arahan SKK');
  if (who === 'hendra') {
    await shot('list-hendra');
    await page.locator('th', { hasText: 'Ketepatan' }).waitFor({ timeout: 3000 });
    assert.ok(await page.getByText('Belum final').first().isVisible());
  }
  assert.match(await page.getByRole('navigation', { name: 'Halaman tabel' }).innerText(), /Tampilkan[\s\S]*per halaman · 1–\d+ dari \d+/);
  await shot(`list-${who}`);
  step(`daftar ${who}: subjudul, tanpa Tanya AI, Unduh sesuai pintasan, tanpa scroll horizontal`);
}

// ---- Detail ----
// TL-SEN-2026-0035 · Rudi (PIC, Dikerjakan sejak 23 Okt). Jalur demo 11 Des: TL-0030 kini Selesai milik Dedi, jadi detail PIC memakai TL-0035
await go('/tindak-lanjut/TL-SEN-2026-0035');
await asRole('rudi');
await noAi('detail 0035');
await noHScroll('detail TL-0035 Rudi');
const rin = page.getByRole('region', { name: 'Rincian' });
assert.ok(await rin.getByText('Tenggat awal').isVisible(), 'Rincian: Tenggat awal');
assert.equal(await page.locator('.tl-meta').first().innerText(), 'Dikerjakan sejak 23 Okt 2026'); // T14N heroSub (11 Des); seed TL-0035 Dikerjakan
assert.match(await page.locator('.tl-chips').first().innerText(), /Insiden INS-SEN-2026-0010[\s\S]*Tenggat 6 Nov 2026/);
assert.ok(await page.getByText(/foto, video \(MP4, MOV, WEBM\), PDF, DOCX, XLSX · maks\. 10 MB per file/).isVisible());
// unggah video MP4 kecil sebagai bukti
const mp4 = Buffer.alloc(64 * 1024, 0);
await page.getByLabel('Pilih file bukti').setInputFiles({ name: 'rekaman-patroli.mp4', mimeType: 'video/mp4', buffer: mp4 });
await page.waitForTimeout(250);
assert.ok(await page.getByText('rekaman-patroli.mp4').isVisible(), 'video MP4 masuk daftar bukti');
assert.ok(await page.getByText('Bukti ditambahkan.').isVisible());
// file > 10 MB ditolak
await page.getByLabel('Pilih file bukti').setInputFiles({ name: 'besar.mp4', mimeType: 'video/mp4', buffer: Buffer.alloc(10 * 1024 * 1024 + 1) });
await page.waitForTimeout(200);
assert.ok(await page.getByText('besar.mp4 lebih dari 10 MB. Pilih file yang lebih kecil.').isVisible());
step('Rudi mengunggah video MP4 sebagai bukti; > 10 MB ditolak');
// Minta perpanjangan: komponen tanggal DS, bukan input tanggal bawaan
await page.getByRole('button', { name: 'Minta perpanjangan' }).click();
const ext = page.getByRole('dialog', { name: 'Minta perpanjangan tenggat' });
assert.equal(await ext.locator('input[type="date"]').count(), 0, 'tanpa input tanggal bawaan');
assert.ok(await ext.getByText('Setelah tenggat berlaku, maks. 180 hari kerja').isVisible());
assert.ok(await ext.getByText('Ketepatan waktu tetap dihitung dari tenggat awal.').isVisible());
await ext.getByRole('button', { name: /^Tenggat baru:/ }).click();
await page.waitForTimeout(100);
await page.screenshot({ path: `${OUT}/tl-dialog-perpanjangan-rudi.png` });
await page.keyboard.press('Escape');
await page.keyboard.press('Escape');
await page.waitForTimeout(150);
await page.getByRole('region', { name: 'Pengerjaan' }).scrollIntoViewIfNeeded();
await go('/tindak-lanjut/TL-SEN-2026-0035');
await shot('detail-rudi');
step('Detail TL-0035 (Rudi): kalimat T14N, Tenggat awal, dialog perpanjangan tanpa input tanggal bawaan');

// TL-SEN-2026-0043 · Andi (pemeriksa)
await go('/tindak-lanjut/TL-SEN-2026-0043');
await asRole('andi');
await noAi('detail 0043');
await noHScroll('detail TL-0043 Andi');
assert.ok(await page.getByRole('heading', { name: 'Hasil yang diajukan' }).isVisible());
assert.ok(await page.getByRole('region', { name: 'Keputusan pemeriksaan' }).getByText('Periksa hasil ini').isVisible());
assert.ok(await page.getByRole('region', { name: 'Sumber' }).getByText('Kategori').isVisible());
await shot('detail-andi');
step('Detail TL-0043 (Andi): Hasil yang diajukan, bar Periksa hasil ini, Sumber berisi Kategori');

// TL-SEN-2026-0038 · Hendra (SKK, hanya baca)
await go('/tindak-lanjut/TL-SEN-2026-0038');
await asRole('hendra');
await noAi('detail 0038');
await noHScroll('detail TL-0038 Hendra');
assert.ok(await page.locator('header .ttl').getByText('Hanya baca').isVisible());
assert.ok(await page.getByText('Catatan progres dan draf bukti tidak ditampilkan untuk SKK.').isVisible());
await shot('detail-hendra');
step('Detail TL-0038 (Hendra): tag Hanya baca, kartu Pengerjaan hanya baca');

assert.deepEqual(errors, [], 'console bersih');
step('console bersih');
await browser.close();
console.log('selesai');
