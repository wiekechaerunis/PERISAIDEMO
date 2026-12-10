// e2e paritas B · Konfigurasi Modul (prompt paritas 10 Des, "Kriteria terima · Konfigurasi").
// Jalankan dev server (npx vite --port 5183 --strictPort), lalu: E2E_URL=http://localhost:5183 node e2e/paritas-konfigurasi.e2e.mjs
// Screenshot 1366 × 900 (DSF 1) ke e2e/out/paritas/konfigurasi-*-{rina,dewi}.png.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { chromium } from 'playwright-core';

const BASE = process.env.E2E_URL ?? 'http://localhost:5183';
const OUT = 'e2e/out/paritas';
fs.mkdirSync(OUT, { recursive: true });
const b = await chromium.launch({ executablePath: process.env.CHROME_PATH ?? 'C:/Program Files/Google/Chrome/Application/chrome.exe' });
const ctx = await b.newContext({ viewport: { width: 1366, height: 900 }, deviceScaleFactor: 1 });
const page = await ctx.newPage();
const errs = [];
page.on('pageerror', (e) => errs.push('pageerror ' + e.message));
page.on('console', (m) => { if (m.type() === 'error' && !/Failed to load resource|React Router Future/.test(m.text())) errs.push(m.text().slice(0, 200)); });
page.on('response', (r) => { if (r.status() >= 400 && !r.url().includes('/@fs/')) errs.push(r.status() + ' ' + r.url()); });
const wait = (ms) => page.waitForTimeout(ms);
const log = (...a) => console.log('·', ...a);
const asRole = async (label) => {
  await page.getByRole('button', { name: /^Menu akun/ }).click();
  await page.getByRole('menuitemradio', { name: new RegExp(label) }).click(); await wait(400);
};
const noHScroll = async (where) => {
  const r = await page.evaluate(() => ({ sw: document.documentElement.scrollWidth, cw: document.documentElement.clientWidth }));
  assert.ok(r.sw <= r.cw, `${where}: scroll horizontal ${r.sw} > ${r.cw}`);
};
const shot = (n, full = true) => page.screenshot({ path: `${OUT}/konfigurasi-${n}.png`, fullPage: full });
const dlg = () => page.getByRole('dialog');
const PAGES = [
  ['daftar', '/konfigurasi'],
  ['matriks', '/konfigurasi/matriks-keparahan'],
  ['pemeriksaan', '/konfigurasi/pemeriksaan-laporan'],
  ['tenggat', '/konfigurasi/waktu-penanganan'],
  ['kategori', '/konfigurasi/kategori-insiden'],
  ['penyebab', '/konfigurasi/penyebab-insiden'],
];

// ===== awal: Data contoh, Rina (Admin SKK) =====
await page.goto(BASE + '/insiden?demo=contoh'); await wait(500);
await page.evaluate(() => { for (const k of Object.keys(localStorage)) if (k.startsWith('perisai-insiden-demo/') && !k.endsWith('/mode/v1')) localStorage.removeItem(k); });
await page.goto(BASE + '/insiden'); await wait(600);
await asRole('Admin SKK');

// 1. tanpa scroll horizontal di 6 halaman
for (const [n, url] of PAGES) {
  await page.goto(BASE + url); await wait(700);
  await noHScroll(url);
  await shot(`${n}-rina`);
}
log('1 ok: 6 halaman tanpa scroll horizontal (Rina)');

// 2. Tenggat Sedang 7 → 5
await page.goto(BASE + '/konfigurasi/waktu-penanganan'); await wait(600);
const bar = page.getByRole('region', { name: 'Aksi formulir' });
assert.match(await bar.innerText(), /Terakhir diubah Sistem · 8 Des 2026, 09:00 WIB/);
await page.getByLabel('Sedang', { exact: true }).fill('5'); await wait(200);
assert.ok(await page.getByLabel('Sedang', { exact: true }).evaluate((el) => el.parentElement.classList.contains('cf-chg')), 'isian disorot cf-chg');
assert.ok(await page.getByText('sebelumnya 7 hari kerja').isVisible(), 'sebelumnya 7 hari kerja');
assert.match(await bar.innerText(), /1 perubahan belum disimpan/);
assert.ok(await bar.isVisible(), 'bar bawah terlihat');
await shot('tenggat-diubah-rina', false);
await bar.getByRole('button', { name: 'Simpan' }).click(); await wait(300);
const dt = await dlg().innerText();
assert.match(dt, /Simpan 1 perubahan\?/);
assert.match(dt, /Tenggat Sedang 7 → 5 hari kerja/);
assert.match(dt, /Berlaku untuk insiden yang disetujui setelah disimpan\. \d+ insiden Sedang yang sedang ditangani tetap 7 hari kerja\./);
await shot('tenggat-dialog-rina', false);
await dlg().getByRole('button', { name: 'Simpan' }).click(); await wait(300);
assert.match(await page.getByRole('status').innerText(), /Perubahan disimpan\. Tenggat berlaku untuk insiden baru\./);
log('2 ok: tenggat Sedang 7 → 5 disorot, bar, dialog, toast');

// 3. Kategori: tambah, ganti nama, nonaktifkan, hapus, urutan, tambah jenis
await page.goto(BASE + '/konfigurasi/kategori-insiden'); await wait(600);
await page.getByRole('button', { name: 'Tambah kategori' }).click();
await dlg().getByRole('textbox').fill('blokade');
await dlg().getByRole('button', { name: 'Simpan' }).click();
assert.match(await dlg().innerText(), /Nama ini sudah dipakai di daftar kategori\./);
await shot('kategori-tambah-galat-rina', false);
await dlg().getByRole('textbox').fill('Penculikan');
await dlg().getByRole('button', { name: 'Simpan' }).click(); await wait(200);
assert.ok(await page.getByText('KI12').isVisible(), 'kategori baru KI12');
await page.getByRole('button', { name: 'Ganti nama Blokade' }).click();
assert.match(await dlg().innerText(), /Nama baru tampil di 12 insiden\. Kode KI06 tetap\./);
await dlg().getByRole('textbox').fill('Blokade akses');
await shot('kategori-ganti-nama-rina', false);
await dlg().getByRole('button', { name: 'Simpan nama' }).click(); await wait(200);
await page.getByRole('switch', { name: 'Status Unjuk Rasa' }).click();
assert.match(await dlg().innerText(), /Nonaktifkan Unjuk Rasa\?/);
await shot('kategori-nonaktif-rina', false);
await dlg().getByRole('button', { name: 'Nonaktifkan' }).click(); await wait(200);
assert.equal(await page.getByRole('switch', { name: 'Status Unjuk Rasa' }).getAttribute('aria-checked'), 'false');
await page.getByRole('button', { name: 'Hapus Sabotase' }).click();
assert.match(await dlg().innerText(), /Kategori ini belum pernah dipakai\./);
await dlg().getByRole('button', { name: 'Hapus' }).click(); await wait(200);
assert.equal(await page.getByText('Sabotase', { exact: true }).count(), 0, 'Sabotase terhapus');
await page.getByRole('button', { name: 'Tambah jenis Pencurian Minyak' }).click();
await dlg().getByRole('textbox').fill('Penggelapan BBM');
await shot('kategori-tambah-jenis-rina', false);
await dlg().getByRole('button', { name: 'Simpan' }).click(); await wait(200);
assert.ok(await page.getByText('Penggelapan BBM').isVisible(), 'jenis baru');
await page.getByRole('button', { name: 'Atur urutan' }).click(); await wait(200);
await page.getByRole('button', { name: 'Naikkan Pencurian', exact: true }).click();
// seret: Trespassing ke urutan 1
const rows = page.locator('table.kj-t tbody tr');
await rows.filter({ hasText: 'Trespassing' }).dragTo(rows.first()); await wait(200);
const urutCap = await page.getByRole('region', { name: 'Aksi urutan' }).innerText();
assert.match(urutCap, /kategori dipindah, belum disimpan/);
await noHScroll('atur urutan');
await shot('kategori-urutan-rina', false);
await page.getByRole('button', { name: 'Simpan urutan' }).click(); await wait(300);
const kt = await page.locator('table.kj-t').innerText();
assert.ok(kt.indexOf('Pencurian') < kt.indexOf('Pemerasan'), 'Pencurian naik di atas Pemerasan');
assert.ok(/Lainnya[\s\S]*$/.test(kt) && kt.lastIndexOf('Lainnya') > kt.lastIndexOf('Unjuk Rasa'), 'Lainnya terakhir');
await shot('kategori-setelah-rina');
await page.getByRole('tab', { name: 'Riwayat perubahan' }).click(); await wait(200);
assert.match(await page.locator('main').innerText(), /Ganti nama: "Blokade" menjadi "Blokade akses" \(12 insiden ikut berubah\)/);
await shot('kategori-riwayat-rina');
log('3 ok: kategori tambah, ganti nama, nonaktif, hapus, jenis, urutan, riwayat');

// 4. Penyebab & faktor
await page.goto(BASE + '/konfigurasi/penyebab-insiden'); await wait(600);
await page.getByRole('button', { name: 'Tambah penyebab' }).click();
await dlg().getByRole('textbox').fill('Celah pagar');
await dlg().getByRole('button', { name: 'Simpan' }).click();
assert.match(await dlg().innerText(), /Celah pagar sudah ada di daftar Faktor pendukung\./);
await shot('penyebab-tambah-galat-rina', false);
await dlg().getByRole('textbox').fill('Provokasi pihak luar');
await dlg().getByRole('button', { name: 'Simpan' }).click(); await wait(200);
await page.getByRole('button', { name: 'Tambah faktor' }).click();
await dlg().getByRole('textbox').fill('Patroli tidak rutin');
await dlg().getByRole('button', { name: 'Simpan' }).click(); await wait(200);
const pt = await page.locator('main').innerText();
assert.ok(pt.includes('Provokasi pihak luar') && pt.includes('Patroli tidak rutin'));
assert.ok(pt.includes('PN07') && pt.includes('FP07'));
await noHScroll('penyebab setelah tambah');
await shot('penyebab-setelah-rina');
log('4 ok: tambah penyebab/faktor + galat lintas daftar');

// 5. nama baru di form lapor langkah 2 dan filter /insiden (sebagai pelapor Budi)
await asRole('Pelapor KKKS');
await page.goto(BASE + '/insiden'); await wait(800);
await page.getByRole('button', { name: /^Filter/ }).first().click(); await wait(300);
const ft = await page.locator('body').innerText();
assert.ok(ft.includes('Blokade akses'), 'filter Daftar insiden memuat nama baru');
assert.ok(!/\bBlokade\n/.test(ft.replace('Blokade akses', '')), 'nama lama tidak di filter');
await shot('insiden-filter-rina', false);
await page.keyboard.press('Escape');
await page.goto(BASE + '/insiden/baru/kejadian'); await wait(1000);
await page.getByRole('button', { name: 'Kategori', exact: true }).click(); await wait(300);
const st2 = await page.getByRole('listbox', { name: 'Kategori' }).innerText();
assert.ok(st2.includes('Blokade akses'), 'form lapor langkah 2 memuat nama baru');
assert.ok(!st2.includes('Unjuk Rasa'), 'kategori nonaktif tidak di form');
await shot('form-langkah2-kategori', false);
log('5 ok: nama baru di filter /insiden dan form lapor langkah 2');

// 6. Dewi (Admin KKKS): semua halaman tanpa tombol ubah
await asRole('Admin KKKS');
for (const [n, url] of PAGES) {
  await page.goto(BASE + url); await wait(700);
  await noHScroll(url + ' (Dewi)');
  const t = await page.locator('main').innerText();
  if (n === 'daftar') { await shot(`${n}-dewi`); continue; }
  if (n === 'kategori' || n === 'penyebab') {
    assert.match(t, /Anda hanya bisa melihat daftar ini\. Perubahan dilakukan Admin SKK\./);
    assert.equal(await page.getByRole('button', { name: /^(Tambah|Ganti nama|Hapus|Atur urutan)/ }).count(), 0, n + ' tanpa tombol ubah');
    assert.ok(await page.getByRole('switch').first().isDisabled(), n + ' sakelar nonaktif');
  } else {
    assert.match(t, /Hanya Admin SKK yang bisa mengubah nilai ini\./);
    assert.equal(await page.getByRole('region', { name: 'Aksi formulir' }).count(), 0, n + ' tanpa bar Simpan');
    assert.equal(await page.locator('main input, main select').count(), 0, n + ' tanpa isian');
  }
  await shot(`${n}-dewi`);
}
log('6 ok: Dewi hanya lihat di 6 halaman');

assert.deepEqual(errs, [], 'console bersih');
log('console bersih');
await b.close();
