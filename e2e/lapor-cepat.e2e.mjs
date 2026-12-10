// e2e INS-08 Lapor cepat (SK-150..158, board LC*). Jalankan dev server dulu: npx vite --port 5200, lalu
// node e2e/lapor-cepat.e2e.mjs. Memakai playwright-core + Chrome terpasang. Env: E2E_URL, CHROME_PATH.
// Screenshot 375 px (mobile) dan 1366 px (desktop) ke screenshots/lapor-cepat/ (nama file = board).
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { chromium } from 'playwright-core';

const BASE = process.env.E2E_URL ?? 'http://localhost:5200';
const OUT = 'screenshots/lapor-cepat';
fs.mkdirSync(OUT, { recursive: true });
const b = await chromium.launch({ executablePath: process.env.CHROME_PATH ?? 'C:/Program Files/Google/Chrome/Application/chrome.exe' });
const ctx = await b.newContext({ viewport: { width: 1366, height: 900 }, deviceScaleFactor: 1 });
const page = await ctx.newPage();
const errs = [];
page.on('pageerror', (e) => errs.push('pageerror ' + e.message));
page.on('console', (m) => { if (m.type() === 'error' && !/Failed to load resource|React Router Future/.test(m.text())) errs.push(m.text().slice(0, 200)); });
const r = {};
const wait = (ms) => page.waitForTimeout(ms);
const shot = (name) => page.screenshot({ path: `${OUT}/${name}.png` });
const mobile = async () => { await page.setViewportSize({ width: 375, height: 812 }); await wait(200); };
const desktop = async () => { await page.setViewportSize({ width: 1366, height: 900 }); await wait(200); };
const asRole = async (label) => {
  await desktop();
  await page.goto(BASE + '/insiden'); await wait(500);
  await page.getByRole('button', { name: /^Menu akun/ }).click();
  await page.getByText(label, { exact: true }).first().click();
  await wait(300);
};
const demoOpen = async () => { const g = page.getByRole('group', { name: 'Demo: ganti peran' }); if (await g.isVisible()) return; await page.getByRole('button', { name: 'Peran demo' }).click({ force: true }); await g.waitFor({ timeout: 5000 }); };
const demoFlag = async (label, on) => { await demoOpen(); const c = page.locator('.demo-roles label').filter({ hasText: new RegExp('^' + label + '$') }).locator('input'); await c.waitFor({ timeout: 5000 }); if ((await c.isChecked()) !== on) await c.click(); await page.getByRole('button', { name: 'Tutup panel demo' }).click(); };
const shutter = page.locator('.lc .shut');
const tap = async () => { await shutter.dispatchEvent('pointerdown'); await shutter.dispatchEvent('pointerup'); await wait(120); };
const hold = async (ms) => { await shutter.dispatchEvent('pointerdown'); await wait(ms); await shutter.dispatchEvent('pointerup'); await wait(150); };
const thumbs = () => page.locator('.lc .strip .th').evaluateAll((els) => els.map((e) => e.getAttribute('aria-label')));
const newQuick = async () => {
  await mobile();
  await page.goto(BASE + '/insiden'); await wait(500);
  await page.getByRole('button', { name: 'Buat laporan' }).click();
  await page.getByRole('dialog', { name: 'Buat laporan' }).getByRole('button', { name: 'Lanjut' }).click();
  await wait(300);
};
const lastAi = () => page.locator('.cp-th .cp-b').last().innerText();
const sendStory = async (t) => { await page.getByRole('textbox', { name: 'Ceritakan kejadian' }).fill(t); await page.getByRole('button', { name: 'Kirim' }).click(); await wait(1200); };
const chip = async (t) => { await page.locator('.cp-qr button', { hasText: t }).first().click(); await wait(1200); };
const STORY = 'Jam 1 malam tadi kabel listrik pompa sumur ADR-07 dipotong orang, pompa mati. Kabelnya hilang sekitar 15 meter.';

await page.goto(BASE + '/insiden'); await wait(400);
// kamera contoh (foto/video bermetadata) supaya cek waktu/lokasi bisa diperagakan; kamera sungguhan: lapor-cepat-kamera.e2e.mjs
await page.evaluate(() => { localStorage.clear(); sessionStorage.clear(); localStorage.setItem('perisai-insiden-demo/lc-kamera-contoh', '1'); });
await asRole('Pelapor KKKS');

// ===== LC0 + panduan (LC0a–c) + SK-150 =====
await mobile();
await page.goto(BASE + '/insiden'); await wait(500);
await page.getByRole('button', { name: 'Buat laporan' }).click();
const sheet = page.getByRole('dialog', { name: 'Buat laporan' });
assert.equal(await sheet.getByRole('radio', { name: /Lapor cepat/ }).getAttribute('aria-checked'), 'true');
await shot('LC0-PilihCara');
await sheet.getByRole('button', { name: 'Lanjut' }).click(); await wait(300);
assert.match(page.url(), /panduan\/1$/);
r.guide = [];
for (const [n, name] of [[1, 'LC0a-PanduanFoto'], [2, 'LC0b-PanduanCerita'], [3, 'LC0c-PanduanPeriksa']]) {
  r.guide.push(await page.locator('.lc h2').innerText());
  assert.ok(await page.getByText(`${n} dari 3`).isVisible());
  await shot(name);
  await page.getByRole(n < 3 ? 'link' : 'button', { name: n < 3 ? 'Berikutnya' : 'Mulai' }).click(); await wait(300);
}
assert.deepEqual(r.guide, ['Foto atau rekam kejadian', 'Ceritakan ke Asisten PERISAI', 'Periksa, lalu ajukan']);
assert.match(page.url(), /kamera$/);
await shot('LC1-Kamera-kosong');
await tap(); await tap();
await shutter.dispatchEvent('pointerdown'); await wait(1300);
assert.match(await page.locator('.lc .recb').innerText(), /0:0[01]/);
await shot('LC1r-KameraRekam');
await shutter.dispatchEvent('pointerup'); await wait(500);
r.lc1c = await page.locator('.lc .recb').innerText().catch(() => '');
await shot('LC1c-KompresVideo');
await wait(4500);
r.sk150thumbs = await thumbs();
assert.deepEqual(r.sk150thumbs.map((t) => /terunggah/.test(t)), [true, true, true], 'semua media terunggah');
assert.equal(await page.locator('.lc .cnt').innerText(), '3 dari 10');
await shot('LC1-Kamera');
// LC1p penampil
await page.locator('.lc .strip .th').nth(1).click(); await wait(200);
assert.ok(await page.getByText('2 dari 3').isVisible());
await shot('LC1p-LihatMedia');
await page.locator('.lc .strip .th').last().click(); await wait(150);
assert.ok(await page.getByText('Video tidak bisa diputar di browser ini.').isVisible());
await shot('LC1u-VideoTakDiputar');
await page.getByRole('button', { name: 'Kembali ke kamera' }).click();
// LC1k
await page.getByRole('button', { name: 'Tutup' }).first().click(); await wait(150);
assert.ok(await page.getByText('Tinggalkan laporan ini?').isVisible());
await shot('LC1k-Tinggalkan');
await page.getByRole('button', { name: 'Tetap di sini' }).click();
// Cerita
await page.getByRole('link', { name: 'Ceritakan kejadian' }).click(); await wait(300);
await sendStory(STORY);
r.summary = (await page.locator('.cp-th .cp-b').nth(2).innerText()).replace(/\s+/g, ' ');
// 3 Des (pengurai bersama): waktu dari cerita, lokasi dari foto; isian yang sudah terjawab tidak ditanyakan
assert.match(r.summary, /Ini insiden · Pencurian kabel listrik sumur ADR-07/);
assert.match(r.summary, /Waktu: .* dari cerita, perlu dicek/);
assert.match(r.summary, /LOKASI.*dari foto: koordinat 2 foto/);
// cerita hanya menyebut "pompa mati" tanpa durasi → durasi ditanyakan
assert.equal(await lastAi(), 'Pompa berhenti berapa lama, atau masih mati sekarang?');
await shot('LC2-Cerita');
await chip('1–6 jam');
assert.match(await lastAi(), /Satu lagi, boleh dilewati: foto dan video ini tentang apa\?/);
await shot('LC2c-KeteranganMedia');
await page.getByRole('button', { name: 'Aksi lain' }).click(); await wait(150);
await shot('LC2m-MenuCerita');
await page.getByRole('menu', { name: 'Aksi lain' }).getByRole('button', { name: 'Batal' }).click();
await page.locator('.cp-th').getByRole('button', { name: 'Lewati' }).click(); await wait(1200);
await page.getByRole('link', { name: 'Ke ringkasan' }).click(); await wait(500);
r.lc3 = { nx: await page.locator('.stp2 .nx').innerText(), bar: await page.locator('.ma-bar').innerText(), ai: await page.locator('.foot .ma-foot-ai').count() };
assert.equal(r.lc3.nx, 'Dari Lapor cepat');
assert.match(r.lc3.bar, /6 isian perlu dicek/);
assert.ok(await page.getByText('Dari foto').first().isVisible());
await shot('LC3b-TinjauSiap');
await page.locator('.foot').getByRole('button', { name: 'Ajukan' }).click(); await wait(800);
assert.match(page.url(), /\/insiden\/INS-SEN-2026-\d{4}$/, 'SK-150: laporan terkirim');
r.sk150 = page.url().split('/').pop();

// ===== SK-151 / SK-153 / LC1x / LC1q: media contoh (foto 5 hari, 8,4 km, screenshot, video besar) =====
await newQuick();
assert.match(page.url(), /kamera$/, 'panduan tidak tampil lagi untuk akun ini');
await demoOpen(); await page.getByRole('button', { name: 'Isi media contoh' }).click(); await page.getByRole('button', { name: 'Tutup panel demo' }).click();
await wait(6500);
r.samples = await thumbs();
assert.ok(r.samples.some((t) => /lebih dari 10 MB setelah dikompres, tidak diunggah/.test(t)), 'LC1x');
await shot('LC1x-VideoTerlaluBesar');
// LC1v: 2 video + rekam lagi → 3 video; tahan lagi = toast
await hold(1200); await wait(3000);
await hold(800);
assert.ok(await page.getByText('Maks. 3 video per laporan.').isVisible(), 'LC1v toast');
r.lc1v = await page.locator('.lc .hint').innerText();
await shot('LC1v-BatasVideo');
// LC1m: penuh 10 file (7 contoh + 1 rekaman + 2 foto)
await tap(); await tap(); await wait(2500);
r.lc1m = { n: await page.locator('.lc .cnt').innerText(), hint: await page.locator('.lc .hint').innerText(), dis: await shutter.isDisabled() };
assert.deepEqual(r.lc1m, { n: '10 dari 10', hint: 'Batas 10 file tercapai. Hapus salah satu untuk menambah.', dis: true });
await shot('LC1m-BatasFile');
// LC1q: hapus 2, lalu Isi media contoh lagi (semua nama sudah ada → tak ada tambahan) — pakai galeri: 3 file ke sisa 2
await page.locator('.lc .strip .th').first().click(); await page.getByRole('button', { name: /^Hapus / }).click(); await page.getByRole('button', { name: /^Hapus / }).click(); await page.getByRole('button', { name: 'Kembali ke kamera' }).click();
await page.setInputFiles('[data-testid="lc-gallery"]', [1, 2, 3].map((i) => ({ name: `IMG_9${i}.jpg`, mimeType: 'image/jpeg', buffer: Buffer.alloc(2048, i) })));
await wait(400);
assert.ok(await page.getByText('2 file ditambahkan. Batas 10 file per laporan.').isVisible(), 'LC1q');
await shot('LC1q-GaleriKuota');
await wait(2500);
await page.getByRole('link', { name: 'Ceritakan kejadian' }).click(); await wait(300);
await sendStory(STORY);
// titik 8,4 km membuat lokasi tidak disarankan dari foto → Asisten bertanya
// 3 Des R4: patokan dari cerita, titik tetap ditanyakan; yang terdampak sudah terbaca dari cerita
assert.equal(await lastAi(), 'Cerita menyebut Sumur ADR-07. Pilih titiknya di peta supaya wilayah kerjanya tepat.');
await chip('Lokasi saya sekarang');
await chip('Masih mati');
await page.locator('.cp-th').getByRole('button', { name: 'Lewati' }).click(); await wait(1200);
await page.getByRole('link', { name: 'Ke ringkasan' }).click(); await wait(500);
r.sk151 = {
  tags: await page.locator('.p-files .p-tag.t-caution').allInnerTexts(),
  msg: await page.locator('.p-files .p-cap').allInnerTexts(),
  sum: await page.getByText(/foto akan ditandai untuk pemeriksa/).innerText(),
};
assert.ok(r.sk151.tags.includes('Waktu foto tidak sesuai') && r.sk151.tags.includes('Lokasi foto jauh'));
// 3 Des: waktu kejadian dari cerita ("jam 1 malam tadi", 01:00), bukan jam foto → selisih foto lama 4 hari
assert.ok(r.sk151.msg.some((m) => m === 'Diambil 4 hari sebelum waktu kejadian.'));
assert.equal(r.sk151.sum, '2 foto akan ditandai untuk pemeriksa');
// SK-153: screenshot tanpa metadata tanpa tanda
const shotRow = page.locator('.p-file', { hasText: 'Screenshot_0412.png' });
assert.equal(await shotRow.locator('.p-tag').count(), 0, 'SK-153');
await shot('LC3-Tinjau');
// Lampiran mobile (LC5)
await page.getByRole('link', { name: 'Sebelumnya' }).click(); await wait(400);
assert.ok(await page.getByText('Maks. 10 file, 10 MB per file setelah dikompres. Foto dikompres otomatis. Maks. 3 video.').isVisible());
await shot('LC5-LampiranPeringatan');
await page.goto(BASE + '/insiden/baru/ringkasan'); await wait(400);
// ringkasan setelah reload: media yang sudah terunggah tetap (dari draf)
await page.locator('.foot').getByRole('button', { name: 'Ajukan' }).click(); await wait(800);
r.sk151no = page.url().split('/').pop();
assert.match(r.sk151no, /^INS-SEN-2026-\d{4}$/);

// ===== SK-152 / LC6: Periksa laporan oleh Pejabat Berwenang =====
await asRole('Pejabat Berwenang KKKS');
await page.goto(`${BASE}/insiden/${r.sk151no}/review`); await wait(600);
r.sk152 = {
  head: await page.getByText(/lampiran perlu dicek\./).innerText(),
  cmp: await page.locator('.p-files .p-cap').allInnerTexts(),
};
assert.match(r.sk152.head, /^2 lampiran perlu dicek\./);
assert.ok(r.sk152.cmp.some((c) => /^Diambil .* · 4 hari sebelum waktu kejadian$/.test(c)));
assert.ok(r.sk152.cmp.some((c) => /^± 8,\d km dari titik kejadian$/.test(c)));
await page.getByText(/lampiran perlu dicek\./).scrollIntoViewIfNeeded();
await shot('LC6-PeriksaLampiran');
// SK-157: PIC (Koordinator Security) membuka detail insiden: tanpa tanda peringatan dan tanpa waktu/jarak foto
await asRole('Koordinator Security');
await page.goto(`${BASE}/insiden/${r.sk151no}`); await wait(600);
assert.equal(await page.getByText('Waktu foto tidak sesuai').count(), 0, 'SK-157');
assert.equal(await page.getByText(/km dari titik kejadian/).count(), 0, 'SK-157');

// ===== LC7: rute Lapor cepat di layar lebar =====
await asRole('Pelapor KKKS');
await page.goto(BASE + '/insiden/lapor-cepat/kamera'); await wait(600);
assert.match(page.url(), /\/insiden\/baru\/temuan\?asal=lapor-cepat$/);
assert.ok(await page.getByText('Lapor cepat hanya tersedia di ponsel.').isVisible());
await shot('LC7-LayarLebar');
await page.getByRole('button', { name: 'Tutup pemberitahuan' }).click();
await page.reload(); await wait(400);
assert.equal(await page.getByText('Lapor cepat hanya tersedia di ponsel.').count(), 0, 'tidak muncul lagi di sesi itu');
// LC8 Lampiran desktop
await page.goto(BASE + '/insiden/baru/lampiran'); await wait(500);
await page.setInputFiles('[data-testid="file-input"]', [{ name: 'VID_3001.mp4', mimeType: 'video/mp4', buffer: Buffer.alloc(4096, 1) }, { name: 'laporan.pdf', mimeType: 'application/pdf', buffer: Buffer.alloc(2048, 2) }]);
await wait(3500);
assert.ok(await page.getByText('Asisten PERISAI').first().isVisible());
await shot('LC8-LampiranDesktop');

// ===== SK-158 / LC1w: sinyal hilang, Ajukan nonaktif, diulang otomatis =====
await newQuick();
await demoFlag('Offline', true);
await tap(); await wait(800);
r.lc1w = await thumbs();
assert.ok(/menunggu sinyal/.test(r.lc1w.at(-1)));
assert.ok(await page.getByText('Sinyal hilang. Unggahan lanjut otomatis.').isVisible());
await shot('LC1w-MenungguSinyal');
await page.getByRole('link', { name: 'Lapor tanpa foto' }).click(); await wait(300);
await sendStory(STORY);
// 3 Des R4: yang terdampak sudah terbaca dari cerita, lokasi sudah ada → langsung durasi operasi
assert.equal(await lastAi(), 'Pompa berhenti berapa lama, atau masih mati sekarang?');
await chip('1–6 jam');
await page.getByRole('link', { name: 'Ke ringkasan' }).click(); await wait(400);
assert.ok(await page.locator('.foot').getByRole('button', { name: 'Ajukan' }).isDisabled(), 'SK-158: Ajukan nonaktif');
assert.ok(await page.getByText('Menunggu 1 lampiran selesai diunggah.').isVisible());
await demoFlag('Offline', false);
await wait(2500);
assert.ok(await page.locator('.foot').getByRole('button', { name: 'Ajukan' }).isEnabled(), 'unggahan diulang otomatis');

// ===== SK-154 / LC4 / LC4b =====
await demoFlag('Ajukan gagal', true);
await page.locator('.foot').getByRole('button', { name: 'Ajukan' }).click(); await wait(400);
r.lc4 = await page.locator('.p-toast').innerText();
assert.match(r.lc4, /^Belum terkirim\. Laporan disimpan sebagai draf INS-SEN-2026-\d{4}\.$/);
assert.ok(await page.locator('.foot').getByRole('button', { name: 'Coba ajukan lagi' }).isVisible());
await shot('LC4-GagalDraf');
await demoFlag('Simpan draf gagal', true);
await page.locator('.foot').getByRole('button', { name: 'Coba ajukan lagi' }).click(); await wait(300);
assert.ok(await page.getByText('Belum tersimpan. Periksa koneksi lalu coba lagi.').isVisible());
await shot('LC4b-BelumTersimpan');
await demoFlag('Simpan draf gagal', false);
await demoFlag('Ajukan gagal', false);
await page.locator('.foot').getByRole('button', { name: /Ajukan/ }).click(); await wait(800);
assert.match(page.url(), /\/insiden\/INS-SEN-2026-\d{4}$/, 'SK-154: terkirim setelah coba lagi');

// ===== LC1g / LC3g: unggahan gagal =====
await newQuick();
await demoFlag('Unggahan gagal', true);
await tap(); await wait(1500);
assert.ok(/gagal diunggah/.test((await thumbs()).at(-1)));
await shot('LC1g-UnggahGagal');
await page.getByRole('link', { name: 'Ceritakan kejadian' }).click(); await wait(300);
await page.getByRole('link', { name: 'Ke ringkasan' }).click(); await wait(400);
assert.ok(await page.getByText('1 lampiran gagal diunggah. Coba lagi atau hapus untuk bisa mengajukan.').isVisible());
await shot('LC3g-LampiranGagal');
await demoFlag('Unggahan gagal', false);
await page.locator('.p-files').getByRole('button', { name: 'Coba lagi' }).click(); await wait(1500);
assert.equal(await page.getByText(/lampiran gagal diunggah/).count(), 0);

// ===== SK-156 / LC2b: AI tidak tersedia =====
await newQuick();
await demoFlag('AI tidak tersedia', true);
await page.getByRole('link', { name: 'Lapor tanpa foto' }).click(); await wait(300);
await sendStory('Pagar sisi barat SP-3 rusak, ada bekas dipotong.');
assert.ok(await page.getByText('Asisten sedang tidak tersedia. Lanjutkan di form manual.').isVisible());
await shot('LC2b-AsistenGagal');
await page.getByRole('link', { name: 'Lanjut di form' }).click(); await wait(500);
r.sk156 = await page.evaluate(() => JSON.parse(localStorage.getItem('perisai-insiden-demo/draft/v1')).state.draft.story);
assert.equal(r.sk156, 'Pagar sisi barat SP-3 rusak, ada bekas dipotong.');

// LC1b izin kamera ditolak (?izin=ditolak)
await newQuick();
await demoFlag('AI tidak tersedia', false);
await page.goto(BASE + '/insiden/lapor-cepat/kamera?izin=ditolak'); await wait(300);
assert.ok(await page.getByText('Kamera belum diizinkan. Izinkan di pengaturan browser, atau pilih dari galeri.').isVisible());
await shot('LC1b-IzinKamera');

console.log(JSON.stringify(r, null, 1));
console.log('console errors:', errs.length ? errs : 'tidak ada');
assert.equal(errs.length, 0);
await b.close();
