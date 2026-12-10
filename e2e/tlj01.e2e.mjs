// e2e TLJ-01 v1.5 (P1 · Tindak lanjut): skenario SK-01..SK-09 + kriteria terima P1.
// Jalankan dev server dulu: npx vite --port 5180 --strictPort, lalu: node e2e/tlj01.e2e.mjs
// Paritas 10 Des: dialog Tambah tindak lanjut + Simpan tindak lanjut, unggah bukti lewat input file, tanggal lewat komponen DS.
// playwright-core + Chrome terpasang. Env: E2E_URL (bawaan http://localhost:5180), CHROME_PATH. Screenshot: e2e/out/tlj01-sk-*.png
import { chromium } from 'playwright-core';
import fs from 'node:fs';
import assert from 'node:assert/strict';

const BASE = process.env.E2E_URL ?? 'http://localhost:5180';
const CHROME = process.env.CHROME_PATH ?? 'C:/Program Files/Google/Chrome/Application/chrome.exe';
const OUT = 'e2e/out';
fs.mkdirSync(OUT, { recursive: true });
const CLOCK = 'perisai-insiden-demo/clock/v1';
const ROLE = { andi: 'Koordinator Security', rudi: 'Teknisi pengamanan', sari: 'Pejabat Berwenang KKKS', hendra: 'Pengawas SKK' };

const browser = await chromium.launch({ executablePath: CHROME, headless: true });
const errors = [];
const ctx = await browser.newContext({ viewport: { width: 1366, height: 900 }, deviceScaleFactor: 1, acceptDownloads: true });
const page = await ctx.newPage();
page.on('console', (m) => { if (m.type() === 'error' && !/Failed to load resource|React Router Future/.test(m.text())) errors.push(m.text().slice(0, 200)); });
// 403 /@fs/…/node_modules/@fontsource: worktree memakai node_modules tertaut di luar root Vite (artefak lingkungan, bukan aplikasi).
page.on('response', (r) => { if (r.status() >= 400 && !r.url().endsWith('/favicon.ico') && !(r.status() === 403 && r.url().includes('/@fs/') && r.url().includes('/node_modules/@fontsource/'))) errors.push(r.status() + ' ' + r.url()); });
page.on('pageerror', (e) => errors.push('pageerror ' + e.message));

const step = (t) => console.log('  ✓ ' + t);
const shot = (name) => page.screenshot({ path: `${OUT}/tlj01-${name}.png`, fullPage: true });
const go = async (path) => { await page.goto(BASE + path); await page.waitForTimeout(250); };
const reset = async () => { await go('/tindak-lanjut'); await page.evaluate(() => localStorage.clear()); await go('/tindak-lanjut'); };
const setClock = async (at) => { await page.evaluate(([k, v]) => localStorage.setItem(k, JSON.stringify({ mode: 'contoh', at: v })), [CLOCK, at]); };
const asRole = async (who) => {
  await page.getByRole('button', { name: /^Menu akun/ }).click();
  await page.getByRole('menu').getByText(ROLE[who], { exact: true }).first().click();
  await page.waitForTimeout(150);
};
const open = async (no, who, clock) => {
  if (clock) await setClock(clock);
  await go(`/tindak-lanjut/${no}`);
  if (who) await asRole(who);
};
const statusTag = () => page.locator('header .ttl .p-tag').first().innerText();
const dialog = (name) => page.getByRole('dialog', { name });
const rincian = () => page.getByRole('region', { name: 'Rincian' });
const tableRows = () => page.locator('table[aria-label="Tabel tindak lanjut"] tbody tr');
const strip = async (k) => parseInt(await page.locator(`[data-strip="${k}"] .v`).innerText(), 10);
/** Bukti lewat input file (C-7). */
const upload = async (root = page, name = 'bukti.jpg', mimeType = 'image/jpeg') => {
  await root.getByLabel('Pilih file bukti').setInputFiles({ name, mimeType, buffer: Buffer.alloc(2048) });
  await page.waitForTimeout(150);
};
let nUp = 0;
/** Komponen tanggal DS: buka kalender, geser ke bulan tujuan, pilih sel tanggal (mis. "13 Nov 2026"). */
const pickDate = async (root, label, day) => {
  await root.getByRole('button', { name: new RegExp(`^${label}:`) }).click();
  await root.getByRole('gridcell', { name: day }).click();
};
const noHScroll = async (label) => {
  const w = await page.evaluate(() => ({ s: document.documentElement.scrollWidth, c: document.documentElement.clientWidth }));
  assert.ok(w.s <= w.c + 1, `${label}: scroll horizontal ${w.s} > ${w.c}`);
};
const bellItems = async () => {
  await page.locator('header .p-bell').first().click();
  await page.waitForTimeout(100);
  const t = await page.getByRole('dialog', { name: 'Notifikasi' }).innerText();
  await page.keyboard.press('Escape');
  return t;
};
const pickPic = async (dlg, name) => {
  await dlg.getByRole('combobox', { name: 'PIC' }).click();
  await dlg.getByRole('option', { name: new RegExp(name) }).click();
};

console.log('e2e · TLJ-01 v1.5 (Tindak lanjut)');
await reset();

// ---- SK-01 · Andi menugaskan perbaikan pagar ke Rudi, 5 hari kerja dari Jumat 30 Okt = Jumat 6 Nov ----
await setClock('2026-10-30T16:05:00');
await go('/tindak-lanjut/baru?insiden=INS-SEN-2026-0010&dari=pic');
await asRole('andi');
let dlg = dialog('Tambah tindak lanjut');
await dlg.getByLabel('Tindakan', { exact: true }).fill('Perbaiki pagar Pos 3');
await dlg.getByLabel('Jenis tindakan').selectOption('Perbaikan aset');
await dlg.getByRole('radio', { name: 'Pemulihan' }).click();
await pickPic(dlg, 'Rudi Hartono');
assert.ok(await dlg.getByText('Jumat, 6 Nov 2026').isVisible());
await shot('sk-01-dialog');
await dlg.getByRole('button', { name: 'Simpan tindak lanjut' }).click();
await page.waitForTimeout(300);
assert.ok(await page.getByText('Tindak lanjut TL-SEN-2026-0046 ditugaskan ke Rudi Hartono.').isVisible());
const NEW = 'TL-SEN-2026-0046';
await open(NEW);
assert.equal(await statusTag(), 'Belum dimulai');
assert.ok((await rincian().innerText()).includes('6 Nov 2026'));
assert.ok((await rincian().innerText()).includes('Andi Pratama'));
await asRole('rudi');
assert.ok((await bellItems()).includes(`Tindak lanjut baru: ${NEW}`), 'Rudi mendapat notifikasi tugas baru');
await shot('sk-01');
step('SK-01 TL-0046 Belum dimulai, tenggat 6 Nov, pemberi tugas Andi, Rudi diberi tahu');

// ---- SK-02 · unggah bukti tidak memulai; catatan pertama memulai ----
const card = page.getByRole('region', { name: 'Pengerjaan' });
await upload(card, `bukti-${++nUp}.jpg`);
assert.equal(await statusTag(), 'Belum dimulai', 'unggah bukti tidak mengubah status');
assert.ok(await card.getByText(/belum diajukan/).first().isVisible());
await card.getByLabel('Catatan progres', { exact: true }).fill('Material sudah dipesan');
await card.getByRole('button', { name: 'Tambah catatan' }).click();
await page.waitForTimeout(150);
assert.equal(await statusTag(), 'Dikerjakan');
await page.getByRole('tab', { name: /Riwayat/ }).click();
assert.ok(await page.getByText('Mulai dikerjakan oleh Rudi Hartono').isVisible());
await shot('sk-02');
await page.getByRole('tab', { name: 'Detail' }).click();
step('SK-02 unggah bukti → tetap Belum dimulai; catatan → Dikerjakan + "Mulai dikerjakan oleh Rudi Hartono"');

// ---- SK-03 · diajukan Kamis 5 Nov, disetujui Selasa 10 Nov → Tepat waktu ----
await open(NEW, null, '2026-11-04T09:00:00'); // Ajukan memajukan jam 1 hari kerja → 5 Nov
await page.getByRole('region', { name: 'Pengerjaan' }).getByRole('button', { name: 'Ajukan selesai' }).click();
await dialog('Ajukan selesai?').getByRole('button', { name: 'Ajukan selesai' }).click();
await page.waitForTimeout(200);
assert.equal(await statusTag(), 'Menunggu pemeriksaan');
await open(NEW, null, '2026-11-10T09:00:00');
await asRole('andi');
assert.ok(await page.getByRole('region', { name: 'Keputusan pemeriksaan' }).isVisible());
await page.getByRole('button', { name: /Setujui selesai/ }).click();
await dialog('Setujui penyelesaian?').getByRole('button', { name: 'Setujui' }).click();
await page.waitForTimeout(200);
assert.equal(await statusTag(), 'Selesai');
const r3 = await rincian().innerText();
assert.ok(/5 Nov 2026 · Tepat waktu/.test(r3), 'tanggal selesai 5 Nov, tepat waktu: ' + r3);
await shot('sk-03');
step('SK-03 diajukan 5 Nov, disetujui 10 Nov → Selesai 5 Nov, Tepat waktu');

// ---- SK-04 · dikembalikan lalu terlambat 1 hari kerja (TL-0035, tenggat 6 Nov) ----
const T4 = 'TL-SEN-2026-0035';
await open(T4, 'rudi', '2026-11-04T09:00:00');
await upload(page, `bukti-${++nUp}.jpg`);
await page.getByRole('region', { name: 'Pengerjaan' }).getByRole('button', { name: 'Ajukan selesai' }).click();
await dialog('Ajukan selesai?').getByRole('button', { name: 'Ajukan selesai' }).click();
await open(T4, 'andi', '2026-11-06T09:00:00');
await page.getByRole('button', { name: /Kembalikan/ }).first().click();
await dialog('Kembalikan ke PIC').getByLabel('Alasan', { exact: true }).fill('Foto belum menunjukkan pagar sisi timur');
await dialog('Kembalikan ke PIC').getByRole('button', { name: 'Kembalikan' }).click();
await open(T4, 'rudi', '2026-11-06T10:00:00');
assert.ok(await page.locator('header .ttl').getByText('Dikembalikan').isVisible(), 'tag Dikembalikan');
assert.ok(await page.getByText('Hitungan terlambat berjalan lagi sejak dikembalikan.').isVisible());
await upload(page, `bukti-${++nUp}.jpg`);
await page.getByRole('region', { name: 'Pengerjaan' }).getByRole('button', { name: 'Ajukan selesai' }).click();
await dialog('Ajukan selesai?').getByRole('button', { name: 'Ajukan selesai' }).click(); // → Senin 9 Nov
await open(T4, 'andi', '2026-11-09T13:00:00');
assert.ok(await page.getByRole('note', { name: 'Dikembalikan sebelumnya' }).isVisible());
assert.ok(await page.getByText('Baru', { exact: true }).first().isVisible(), 'bukti baru bertag Baru');
await shot('sk-04-pemeriksaan');
await page.getByRole('button', { name: /Setujui selesai/ }).click();
await dialog('Setujui penyelesaian?').getByRole('button', { name: 'Setujui' }).click();
await page.waitForTimeout(200);
assert.ok((await rincian().innerText()).includes('Terlambat 1 hari kerja'));
await shot('sk-04');
step('SK-04 dikembalikan 6 Nov, diajukan lagi 9 Nov → Terlambat 1 hari kerja; "Dikembalikan sebelumnya" + Baru');

// ---- SK-05 · perpanjangan disetujui; tenggat awal tetap; ketepatan dari tenggat awal (TL-0028) ----
const T5 = 'TL-SEN-2026-0028';
await open(T5, 'andi', '2026-11-05T09:00:00');
const ban = page.getByRole('region', { name: 'Permintaan perpanjangan' });
assert.ok((await ban.innerText()).includes('Rudi Hartono meminta tenggat diundur ke 13 Nov 2026: Material dari vendor terlambat'));
await shot('sk-05-banner');
await ban.getByRole('button', { name: 'Setujui' }).click();
await dialog('Setujui perpanjangan?').getByRole('button', { name: 'Setujui', exact: true }).click();
await page.waitForTimeout(200);
let r5 = await rincian().innerText();
assert.ok(r5.includes('13 Nov 2026') && /Tenggat awal\s*6 Nov 2026/.test(r5), 'tenggat berlaku 13 Nov, tenggat awal 6 Nov: ' + r5);
await open(T5, 'rudi', '2026-11-11T09:00:00');
assert.ok(await page.getByText(/Perpanjangan disetujui Andi Pratama/).isVisible());
await upload(page, `bukti-${++nUp}.jpg`);
await page.getByRole('region', { name: 'Pengerjaan' }).getByRole('button', { name: 'Ajukan selesai' }).click();
await dialog('Ajukan selesai?').getByRole('button', { name: 'Ajukan selesai' }).click(); // → 12 Nov
await open(T5, 'andi', '2026-11-12T13:00:00');
await page.getByRole('button', { name: /Setujui selesai/ }).click();
await dialog('Setujui penyelesaian?').getByRole('button', { name: 'Setujui' }).click();
await page.waitForTimeout(200);
r5 = await rincian().innerText();
assert.ok(/Tenggat awal\s*6 Nov 2026/.test(r5) && r5.includes('Terlambat 4 hari kerja'), 'diajukan 12 Nov dihitung terlambat dari tenggat awal: ' + r5);
await shot('sk-05');
// % tepat waktu memakai tenggat awal: filter hanya TL-0028 lewat cari → 0%
await go(`/tindak-lanjut?cakupan=all&q=${T5}&status=selesai`);
assert.match(await page.locator('[data-strip="pct"] .v').innerText(), /^0%/);
step('SK-05 perpanjangan ke 13 Nov disetujui; tenggat awal 6 Nov tampil; diajukan 12 Nov = Terlambat; % tepat waktu 0%');

// ---- SK-06 · Diperiksa sendiri ----
await setClock('2026-11-12T13:00:00');
await go('/tindak-lanjut/baru?insiden=INS-SEN-2026-0010&dari=pic');
// peran masih Andi Pratama (dialog langsung terbuka)
dlg = dialog('Tambah tindak lanjut');
await dlg.getByLabel('Tindakan', { exact: true }).fill('Lapor ke Polsek Babat Toman');
await dlg.getByLabel('Jenis tindakan').selectOption('Lapor aparat');
await dlg.getByRole('radio', { name: 'Pemulihan' }).click();
await pickPic(dlg, 'Andi Pratama');
assert.ok(await dlg.getByText('Diperiksa sendiri').isVisible());
await dlg.getByRole('button', { name: 'Simpan tindak lanjut' }).click();
await page.waitForTimeout(250);
const T6 = 'TL-SEN-2026-0047';
await open(T6);
await upload(page, `bukti-${++nUp}.jpg`);
await page.getByRole('region', { name: 'Pengerjaan' }).getByRole('button', { name: 'Ajukan selesai' }).click();
await dialog('Ajukan selesai?').getByRole('button', { name: 'Ajukan selesai' }).click();
await page.waitForTimeout(200);
assert.equal(await statusTag(), 'Menunggu pemeriksaan', 'Diperiksa sendiri tetap lewat Menunggu pemeriksaan');
await page.getByRole('button', { name: /Setujui selesai/ }).click();
assert.ok(await dialog('Periksa pekerjaan Anda sendiri?').isVisible());
await shot('sk-06-dialog');
await dialog('Periksa pekerjaan Anda sendiri?').getByRole('button', { name: 'Setujui' }).click();
await page.waitForTimeout(200);
await page.getByRole('tab', { name: /Riwayat/ }).click();
assert.ok(await page.getByText('Dikerjakan dan diperiksa sendiri', { exact: true }).isVisible());
await open(T6, 'hendra');
assert.ok(await page.locator('header .ttl').getByText('Diperiksa sendiri').isVisible(), 'tag Diperiksa sendiri juga bagi SKK');
await shot('sk-06');
step('SK-06 Diperiksa sendiri: lewat Menunggu pemeriksaan, dialog "Periksa pekerjaan Anda sendiri?", Riwayat, tag tampil bagi SKK');

// ---- SK-07 + strip = baris tabel untuk 3 kombinasi filter ----
await go('/tindak-lanjut');
await asRole('sari');
const combos = ['?cakupan=all&sumber=insiden&wk=WK+Andalas+Darat', '?cakupan=all&asal=arahan', '?cakupan=all&status=berjalan,menunggu-pemeriksaan&tujuan=pencegahan'];
for (const q of combos) {
  await go('/tindak-lanjut' + q);
  const rows = await tableRows().count();
  const sum = (await strip('belum')) + (await strip('kerja')) + (await strip('periksa')) + (await strip('selesai'));
  assert.equal(sum, rows, `strip = baris untuk ${q}`);
}
await go('/tindak-lanjut' + combos[0]);
await shot('sk-07');
await page.getByRole('button', { name: /^Terlambat: \d+/ }).click();
await page.waitForTimeout(150);
const late = await strip('late');
assert.equal(await tableRows().count(), late, 'klik Terlambat menyaring tabel');
assert.ok(page.url().includes('tenggat=late'), 'filter tersimpan di URL');
await shot('sk-07-terlambat');
step('SK-07 strip mengikuti filter (3 kombinasi = jumlah baris); klik Terlambat menyaring; filter di URL');

// ---- Unduh Excel ----
const [dl] = await Promise.all([page.waitForEvent('download'), page.getByRole('button', { name: 'Unduh' }).click()]);
assert.ok(dl.suggestedFilename().endsWith('.xlsx'));
step('Unduh Excel sesuai filter (.xlsx)');

// ---- Tidak ada Papan, tidak ada "verifikasi/verifikator" ----
await go('/tindak-lanjut?cakupan=all');
let txt = await page.locator('body').innerText();
assert.ok(!/Papan/.test(txt), 'tanpa Papan');
assert.ok(!/verifikasi|verifikator/i.test(txt), 'tanpa verifikasi di daftar');
for (const no of ['TL-SEN-2026-0039', 'TL-SEN-2026-0043', 'TL-SEN-2026-0029']) {
  await go('/tindak-lanjut/' + no);
  txt = await page.locator('body').innerText();
  assert.ok(!/verifikasi|verifikator/i.test(txt), 'tanpa verifikasi di ' + no);
}
step('tanpa Papan dan tanpa kata "verifikasi/verifikator"');

// ---- SK-08 · SKK ----
await go('/tindak-lanjut');
await asRole('hendra');
assert.equal(await page.getByRole('radio', { name: 'Ditugaskan ke saya' }).count(), 0);
assert.ok(await page.locator('[data-strip="batal"]').isVisible());
const skkTxt = await page.locator('table[aria-label="Tabel tindak lanjut"]').innerText();
assert.ok(skkTxt.includes('Latih ulang regu jaga malam'), 'TL insiden yang Dikerjakan tampil bagi SKK');
assert.ok(!skkTxt.includes('Pasang sensor getar'), 'TL mitigasi belum final tidak tampil');
const skkFinal = (await strip('selesai')) + (await strip('batal'));
const finalRows = await tableRows().filter({ hasText: /Selesai|Dibatalkan/ }).count();
assert.ok(skkFinal <= finalRows, 'strip SKK hanya menghitung final');
await shot('sk-08');
await go('/tindak-lanjut/TL-SEN-2026-0030');
assert.equal(await statusTag(), 'Dikerjakan');
assert.equal(await page.getByRole('heading', { name: /^Catatan progres/ }).count(), 0, 'tanpa catatan progres');
assert.ok(await page.getByText('Catatan progres dan draf bukti tidak ditampilkan untuk SKK.').isVisible());
assert.equal(await page.locator('main button.p-btn').count(), 0, 'tanpa tombol aksi');
await shot('sk-08-detail');
await go('/tindak-lanjut/TL-SEN-2026-0032');
assert.ok(await page.getByText('Tindak lanjut ini belum tersedia').isVisible());
await shot('sk-08-belum-tersedia');
step('SK-08 SKK: tanpa pintasan, strip final, TL insiden Dikerjakan hanya baca tanpa catatan progres; TL mitigasi → belum tersedia');

// ---- SK-09 · pemeriksa lambat: pengingat ke pemberi tugas, PIC tanpa eskalasi ----
await reset();
await setClock('2026-11-10T09:00:00');
await go('/tindak-lanjut');
await asRole('andi');
let bell = await bellItems();
assert.ok(bell.includes('Pengingat pemeriksaan: TL-SEN-2026-0043'), 'pemberi tugas mendapat pengingat pemeriksaan');
await page.locator('header .p-bell').first().click();
await shot('sk-09');
await page.keyboard.press('Escape');
await asRole('rudi');
bell = await bellItems();
assert.ok(!/0043/.test(bell.split('\n').filter((l) => /terlambat|Eskalasi/i.test(l)).join(' ')), 'PIC tanpa eskalasi/terlambat untuk TL yang menunggu pemeriksaan');
step('SK-09 pengingat pemeriksaan ke Andi; Rudi tanpa notifikasi terlambat untuk TL-0043');

// ---- Penanda tenggat: tooltip lewat keyboard ----
await go('/tindak-lanjut?cakupan=all&tenggat=late');
await asRole('sari');
await go('/tindak-lanjut?cakupan=all&tenggat=late');
const dm = page.locator('.tl-dm.late[tabindex="0"]').first();
await dm.focus();
assert.ok(/Terlambat \d+ hari kerja/.test(await dm.locator('[role="tooltip"]').innerText()));
assert.ok(await dm.locator('[role="tooltip"]').isVisible(), 'tooltip terbuka lewat fokus keyboard');
await shot('sk-penanda-tenggat');
step('Penanda tenggat tabel: ikon + tooltip lewat fokus keyboard');

// ---- Mobile 375 px: Detail, Tambah catatan, Ajukan selesai, Pemeriksaan, Perpanjangan ----
await reset();
await setClock('2026-11-04T09:00:00');
await go('/tindak-lanjut/TL-SEN-2026-0035');
await asRole('rudi');
await page.setViewportSize({ width: 375, height: 812 });
await go('/tindak-lanjut/TL-SEN-2026-0035');
assert.ok(await page.getByRole('region', { name: 'Ringkasan tindak lanjut' }).getByText(/Tahap 1 dari 4/).isVisible());
await noHScroll('Detail mobile');
await shot('sk-m-detail');
const mcard = page.getByRole('region', { name: 'Pengerjaan' });
await mcard.getByLabel('Catatan progres', { exact: true }).fill('Lampu sorot tiba, pemasangan besok pagi.');
await mcard.getByRole('button', { name: 'Tambah catatan' }).click();
await page.waitForTimeout(150);
await noHScroll('Tambah catatan');
await upload(mcard, `bukti-${++nUp}.mp4`, 'video/mp4');
await page.locator('.tl-mfoot').getByRole('button', { name: 'Ajukan selesai' }).click();
const mdlg = dialog('Ajukan selesai?');
await mdlg.getByLabel('Catatan penyelesaian').fill('Dua lampu terpasang dan menyala.');
await noHScroll('Ajukan selesai');
await shot('sk-m-ajukan');
await mdlg.getByRole('button', { name: 'Ajukan selesai' }).click();
await page.waitForTimeout(200);
await page.setViewportSize({ width: 1366, height: 900 });
await go('/tindak-lanjut/TL-SEN-2026-0035');
await asRole('andi');
await page.setViewportSize({ width: 375, height: 812 });
await go('/tindak-lanjut/TL-SEN-2026-0035');
assert.ok(await page.getByRole('region', { name: 'Keputusan pemeriksaan' }).isVisible());
await noHScroll('Pemeriksaan');
await shot('sk-m-pemeriksaan');
await page.getByRole('button', { name: /Kembalikan/ }).first().click();
await dialog('Kembalikan ke PIC').getByLabel('Alasan', { exact: true }).fill('Foto malam hari belum ada, tambahkan.');
await noHScroll('Kembalikan');
await dialog('Kembalikan ke PIC').getByRole('button', { name: 'Kembalikan' }).click();
await page.waitForTimeout(150);
// Perpanjangan dari menu ⋯ (PIC Rudi)
await page.setViewportSize({ width: 1366, height: 900 });
await go('/tindak-lanjut/TL-SEN-2026-0035');
await asRole('rudi');
await page.setViewportSize({ width: 375, height: 812 });
await setClock('2026-11-06T09:00:00');
await go('/tindak-lanjut/TL-SEN-2026-0035');
await page.getByRole('button', { name: 'Aksi lain' }).click();
await page.getByRole('dialog', { name: 'Aksi lain' }).getByRole('button', { name: /Minta perpanjangan/ }).click();
const pdlg = dialog('Minta perpanjangan tenggat');
assert.equal(await pdlg.locator('input[type="date"]').count(), 0, 'tanpa input tanggal bawaan');
await pickDate(pdlg, 'Tenggat baru', '13 Nov 2026');
await pdlg.getByLabel('Alasan', { exact: true }).fill('Material dari vendor terlambat');
await noHScroll('Perpanjangan');
await shot('sk-m-perpanjangan');
await pdlg.getByRole('button', { name: 'Kirim permintaan' }).click();
await page.waitForTimeout(150);
assert.ok(await page.getByText(/menunggu keputusan Andi Pratama/).isVisible());
await noHScroll('Detail setelah perpanjangan');
await go('/tindak-lanjut?cakupan=all');
await noHScroll('Daftar mobile');
assert.ok(await page.getByRole('list', { name: 'Daftar tindak lanjut' }).or(page.locator('.tl-mlist')).first().isVisible());
await shot('sk-m-daftar');
await page.setViewportSize({ width: 1366, height: 900 });
step('375 px: Detail, Tambah catatan, Ajukan selesai, Pemeriksaan, Kembalikan, Perpanjangan, daftar kartu tanpa scroll horizontal');

await browser.close();
if (errors.length) {
  console.error('Console/jaringan tidak bersih:\n' + errors.join('\n'));
  process.exit(1);
}
console.log('Selesai · console bersih');
