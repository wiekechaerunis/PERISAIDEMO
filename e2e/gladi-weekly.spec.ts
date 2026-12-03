// e2e gladi demo weekly 3 Des 2026 (prompt gabungan A–H), mode Mulai kosong:
// dashboard kosong → Budi lapor lewat Asisten → Sari periksa → Andi tangani + buat TL → Rudi kerjakan TL → Andi periksa TL + ajukan
// penutupan → Sari tutup → dashboard SKK. Ditambah E4 (saran jadi TL) di Data contoh.
// Jalankan dev server (npx vite --port 5173), lalu: node e2e/gladi-weekly.spec.ts  (Node ≥ 22.6). Screenshot ke e2e/out/gladi-*.png.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { chromium, type Page } from 'playwright-core';

const BASE = process.env.E2E_URL ?? 'http://localhost:5173';
const OUT = 'e2e/out';
fs.mkdirSync(OUT, { recursive: true });
const STORE = 'perisai-insiden-demo/insiden/v3';
const STORY = 'Tadi jam 1 malam patroli BUJP menemukan kabel listrik pompa sumur ADR-07 dipotong orang tak dikenal, sekitar 40 meter hilang. Pompa mati kira-kira 6 jam. Danru BUJP yang lapor ke saya. Sudah lapor Polsek.';

const b = await chromium.launch({ executablePath: process.env.CHROME_PATH ?? 'C:/Program Files/Google/Chrome/Application/chrome.exe' });
const page: Page = await b.newContext({ viewport: { width: 1440, height: 960 } }).then((c) => c.newPage());
const errs: string[] = [];
page.on('pageerror', (e) => errs.push('pageerror ' + e.message));
page.on('console', (m) => { if (m.type() === 'error' && !/Failed to load resource|React Router Future|tile\.openstreetmap/.test(m.text())) errs.push(m.text().slice(0, 200)); });
const wait = (ms: number) => page.waitForTimeout(ms);
const text = () => page.locator('body').innerText();
const btn = (name: string | RegExp) => page.getByRole('button', { name, exact: typeof name === 'string' });
let n = 0;
const shot = (name: string, full = false) => page.screenshot({ path: `${OUT}/gladi-${String(++n).padStart(2, '0')}-${name}.png`, fullPage: full });
const log = (...a: unknown[]) => console.log('·', ...a);
/** tutup toast yang menutupi kaki halaman */
const untoast = async () => { const t = page.getByRole('button', { name: 'Tutup notifikasi' }); for (let k = 0; k < (await t.count()); k++) await t.nth(0).click().catch(() => {}); await wait(100); };
const next = async () => { await page.locator('button, a', { hasText: /^Berikutnya$/ }).last().click(); await wait(500); };
const menu = () => page.getByRole('menu', { name: 'Ganti peran demo' });
const openMenu = async () => { if (!(await menu().count())) await page.getByRole('button', { name: /^Menu akun/ }).click(); await wait(300); };
const item = (name: string) => menu().getByRole('menuitemradio', { name: new RegExp(name) });
const NAMES = { pelapor: 'Budi Santoso', pejabat: 'Sari Wulandari', pic: 'Andi Pratama', 'pic-tl': 'Rudi Hartono', pengawas: 'Hendra Wijaya' } as const;
type R = keyof typeof NAMES;
const asRole = async (r: R) => { await openMenu(); await item(NAMES[r]).click(); await wait(500); };
const inc = (no: string) => page.evaluate(([k, x]) => JSON.parse(localStorage.getItem(k)!).state.incidents.find((i: { no: string }) => i.no === x), [STORE, no]);
const fus = () => page.evaluate(([k]) => JSON.parse(localStorage.getItem(k)!).state.followUps, [STORE]);
const dash = async () => {
  await page.goto(BASE + '/analitik'); await wait(1300);
  const t = await text();
  const num = (re: RegExp) => Number((t.match(re) ?? [])[1] ?? NaN);
  return { t, verif: num(/\nInsiden\n(\d+)/), dt: num(/\nDitutup\n(\d+)/) };
};

// ===== 0. Mulai kosong =====
await page.goto(BASE + '/insiden?demo=kosong'); await wait(600);
await page.evaluate(() => { localStorage.clear(); sessionStorage.clear(); localStorage.setItem('perisai-insiden-demo/mode/v1', 'kosong'); });
await page.goto(BASE + '/insiden'); await wait(600);
await asRole('pengawas');
const s0 = await dash();
assert.equal(s0.verif, 0, 'dashboard nasional kosong');
await shot('dashboard-skk-kosong');

// ===== 1. Budi lapor lewat Asisten =====
await asRole('pelapor');
await page.goto(BASE + '/insiden/baru/temuan'); await wait(600);
await page.getByRole('textbox', { name: 'Ceritakan kejadian' }).fill(STORY);
await btn('Kirim').click();
await page.getByRole('button', { name: /Pakai semua yang tersisa/ }).waitFor({ timeout: 8000 });
await page.getByRole('button', { name: /Pakai semua yang tersisa/ }).click(); await wait(300);
await btn('Buka peta').click(); await wait(400);
await btn('Pilih lokasi ini').click(); await wait(400);
await next();
// C2: Dampak keamanan kosong → Asisten tidak menulis 100%
const impact = page.getByRole('textbox', { name: 'Dampak keamanan' });
const impactText = await impact.inputValue();
await impact.fill(''); await wait(300);
assert.ok(!/Terisi (\d+) dari \1 isian wajib/.test(await text()), 'Asisten tidak 100% saat Dampak keamanan kosong');
assert.ok(!(await text()).includes('100%'), 'tanpa 100%');
await impact.fill(impactText || 'Kabel pompa dipotong sehingga operasi sumur berhenti'); await wait(200);
await next(); await next();
assert.match(page.url(), /ringkasan$/);
// C1: peta kecil → klik ke Waktu & lokasi
const peta = page.getByRole('button', { name: /^Peta titik laporan .*Ubah titik lokasi$/ });
assert.equal(await peta.count(), 1);
await peta.click(); await wait(500);
assert.match(page.url(), /temuan$/);
await next(); await next(); await next();
await shot('ringkasan');
await btn('Ajukan').click(); await wait(400);
await page.getByRole('dialog').getByRole('button', { name: 'Ajukan laporan' }).click(); await wait(900);
const NO = page.url().match(/(INS-SEN-\d{4}-\d{4})$/)![1];
log('laporan', NO);
// B: fokus di judul, tanpa tooltip terbuka
assert.equal(await page.evaluate(() => document.activeElement?.tagName), 'H1');
assert.equal(await page.evaluate(() => [...document.querySelectorAll('.in-tip')].filter((t) => getComputedStyle(t).display !== 'none').length), 0, 'tanpa tooltip terbuka');

// ===== 2. Menu peran: Sari Berikutnya, Hendra Diberi tahu + lonceng =====
await openMenu();
assert.ok((await item('Sari Wulandari').innerText()).includes(`Periksa ${NO}`));
assert.match(await item('Sari Wulandari').innerText(), /Berikutnya/);
assert.match(await item('Hendra Wijaya').innerText(), /Diberi tahu/);
await shot('menu-setelah-ajukan');
await item('Hendra Wijaya').click(); await wait(600);
await page.locator('.p-bell').first().click(); await wait(300);
const pop = page.getByRole('dialog', { name: 'Notifikasi' });
assert.match(await pop.innerText(), new RegExp(`${NO} · .* · Tinggi · belum diperiksa KKKS`));
await shot('lonceng-hendra');
await pop.getByRole('link').filter({ hasText: NO }).first().click(); await wait(700);
assert.match(await text(), /Belum diperiksa KKKS\./);

// ===== 3. Sari menyetujui (PIC Andi) =====
await asRole('pejabat');
await page.goto(BASE + `/insiden/${NO}/review`); await wait(900);
assert.ok(!(await text()).includes('Bahan pertimbangan dari'), 'H3: tanpa panel Bahan pertimbangan di mode kosong');
await btn('Setujui').click(); await wait(400);
await page.getByRole('dialog').getByRole('button', { name: 'Setujui insiden' }).click(); await wait(900);
assert.equal((await inc(NO)).status, 'dalam-penanganan');
await openMenu();
assert.ok((await item('Andi Pratama').innerText()).includes(`Tangani ${NO}`));
await item('Andi Pratama').click(); await wait(500);
await page.goto(BASE + '/tugas'); await wait(700);
const row = page.locator('tr, li, .tk-row, article').filter({ hasText: NO }).first();
assert.match(await row.innerText(), /dari Sari Wulandari/, 'G2: Masuk dari Pejabat yang menyetujui');

// ===== 4. Andi tangani: catatan + Rapikan, Dampak akhir, TL untuk Rudi =====
await page.goto(BASE + `/insiden/${NO}/tangani`); await wait(900);
assert.equal(await btn('Perbarui dampak').count(), 0, 'E3: tanpa Perbarui dampak di baris catatan');
// permintaan pengguna 3 Des: PIC tetap bisa Perbarui dampak dari Detail
await page.goto(BASE + `/insiden/${NO}`); await wait(700);
assert.ok(await btn('Perbarui dampak').isVisible(), 'PIC: Perbarui dampak di Detail');
await btn('Perbarui dampak').click(); await wait(300);
const pd = await page.getByRole('dialog', { name: 'Perbarui dampak' }).innerText();
for (const k of ['Kondisi operasi', 'Kondisi korban', 'Perkiraan kerugian', 'Alasan atau sumber info']) assert.ok(pd.includes(k), `dialog: ${k}`);
await page.keyboard.press('Escape'); await wait(200);
await page.goto(BASE + `/insiden/${NO}/tangani`); await wait(800);
assert.match(await text(), /Bisa diisi bertahap; tersimpan sebagai draf sampai diajukan\./);
assert.ok(!(await text()).includes('Diperiksa oleh'), 'E1: halaman Tangani tanpa Diperiksa oleh');
// E5 Rapikan dengan AI
await page.getByRole('textbox', { name: 'Catatan penanganan' }).fill('tim bujp sama polsek nyisir kebun warga jam 3, 2 pelaku ketangkep di dekat sumur ADR-07 udh dibawa ke polsek');
await page.getByRole('button', { name: /Rapikan dengan AI/ }).first().click(); await wait(600);
const tidied = await text();
assert.match(tidied, /Tim BUJP bersama Polsek menyisir kebun warga pukul 3\. Dua pelaku tertangkap/);
await shot('rapikan');
await page.getByRole('button', { name: /^Pakai$/ }).first().click().catch(() => {}); await wait(200);
await btn('Simpan catatan').click(); await wait(400); await untoast();
// E3 Dampak akhir: terisi dari laporan; naik ke Kritis → Riwayat + notifikasi Hendra
const da = page.getByRole('group', { name: 'Dampak akhir' });
assert.equal(await da.getByRole('radio', { name: 'Berhenti' }).getAttribute('aria-checked'), 'true', 'Dampak akhir terisi dari laporan');
await da.getByLabel('Perkiraan kerugian').fill('20000000000'); await wait(200);
// alasan wajib bila dampak berubah (isian sama dengan Perbarui dampak)
await untoast(); await btn('Simpan draf').click(); await wait(300);
assert.match(await da.innerText(), /Tulis alasan atau sumber info, minimal 10 karakter/, 'alasan wajib');
await da.getByLabel('Alasan atau sumber info').fill('Estimasi bagian teknik: kabel dan panel harus diganti seluruhnya.');
await untoast(); await btn('Simpan draf').click(); await wait(500);
let x = await inc(NO);
assert.equal(x.severity, 'kritis', 'keparahan naik langsung berlaku');
assert.ok(x.timeline.some((e: { text: string }) => /^Dampak diperbarui: .*keparahan Tinggi → Kritis/.test(e.text)), 'Riwayat Dampak diperbarui');
await shot('dampak-akhir-naik');
// kembali ke angka sebenarnya: Rp18,5 jt (turun → menunggu konfirmasi)
await da.getByLabel('Perkiraan kerugian').fill('18500000'); await wait(200);
await da.getByLabel('Alasan atau sumber info').fill('Nilai akhir dari berita acara penggantian kabel.');
await untoast(); await btn('Simpan draf').click(); await wait(500);
x = await inc(NO);
assert.equal(x.levelChange?.dir, 'down', 'turun menunggu konfirmasi');
// Buat tindak lanjut untuk Rudi
await page.getByRole('link', { name: /Buat tindak lanjut/ }).first().click(); await wait(500);
const tdlg = page.getByRole('dialog').last();
await tdlg.getByRole('textbox', { name: 'Tindakan' }).fill('Pasang gembok anti potong di panel pompa ADR-07.');
await tdlg.getByRole('button', { name: 'PIC' }).click(); await wait(200);
await page.getByRole('listbox', { name: 'Pilih PIC' }).getByRole('option', { name: /Rudi Hartono/ }).click(); await wait(200);
const dur = tdlg.getByLabel('Jumlah hari');
if (await dur.count()) await dur.fill('3');
await tdlg.getByRole('button', { name: 'Tugaskan' }).click(); await wait(700);
const tl = (await fus()).find((f: { incidentNo: string }) => f.incidentNo === NO);
assert.ok(tl, 'TL dibuat');
log('TL', tl.no);
const apprAt = x.verifiedAt ?? x.timeline.find((e: { text: string }) => e.text.startsWith('Menyetujui insiden'))?.at;
log('disetujui', apprAt, 'TL dibuat', tl.createdAt);
assert.ok(apprAt && tl.createdAt >= apprAt, 'TL ≥ waktu persetujuan');

// ===== 5. Ganti ke Rudi dari halaman Tangani → Tugas saya =====
await page.goto(BASE + `/insiden/${NO}/tangani`); await wait(700);
await asRole('pic-tl');
assert.match(page.url(), /\/tugas$/, 'A: tanpa akses → Tugas saya');
// Rudi kerjakan TL
await page.goto(BASE + `/tindak-lanjut/${tl.no}`); await wait(800);
const card = page.getByRole('region', { name: 'Pengerjaan' });
await card.getByRole('button', { name: 'Pilih file' }).click(); await wait(200);
await card.getByLabel('Catatan progres').fill('Gembok anti potong sudah dipasang di panel.');
await card.getByRole('button', { name: 'Tambah catatan' }).click(); await wait(300);
await card.getByLabel('Catatan penyelesaian').fill('Gembok terpasang, foto panel terlampir.');
await card.getByRole('button', { name: 'Ajukan selesai' }).click(); await wait(200);
await page.getByRole('dialog', { name: 'Ajukan selesai?' }).getByRole('button', { name: 'Ajukan selesai' }).click(); await wait(500);

// ===== 6. Andi periksa TL: bukti bisa dipratinjau =====
await openMenu();
assert.ok((await item('Andi Pratama').innerText()).includes(`Periksa TL ${tl.no}`));
await item('Andi Pratama').click(); await wait(500);
await page.goto(BASE + `/tindak-lanjut/${tl.no}`); await wait(800);
await page.getByRole('button', { name: /^Pratinjau bukti-/ }).first().click(); await wait(400);
assert.ok(await page.getByRole('dialog', { name: /^Pratinjau bukti-/ }).isVisible(), 'D: bukti TL bisa dipratinjau');
await btn('Perbesar').click(); await wait(100);
assert.match(await page.getByRole('dialog', { name: /^Pratinjau/ }).innerText(), /150%/);
await shot('pratinjau-bukti-tl');
await page.keyboard.press('Escape'); await wait(200);
await btn('Setujui selesai').click(); await wait(200);
await page.getByRole('dialog', { name: 'Setujui penyelesaian?' }).getByRole('button', { name: 'Setujui' }).click(); await wait(500);
assert.equal((await fus()).find((f: { no: string }) => f.no === tl.no).status, 'selesai');
assert.equal(await page.getByRole('button', { name: /^Pratinjau bukti-/ }).count() > 0, true, 'bukti tetap bisa dipratinjau setelah Selesai');

// ===== 7. Andi: Data penutupan 6 isian, Ajukan penutupan (modal P16m) =====
await page.goto(BASE + `/insiden/${NO}/tangani`); await wait(900);
const fillIf = async (label: string, v: string) => { const el = page.getByRole('textbox', { name: label, exact: true }); if (await el.count()) await el.fill(v); };
await fillIf('Ringkasan penanganan', 'Kabel diganti, gembok anti potong dipasang, dua pelaku diserahkan ke Polsek.');
await page.getByRole('button', { name: 'Tim terlibat', exact: true }).click().catch(() => {}); await wait(200);
await page.getByRole('option').first().click().catch(() => {}); await wait(200);
await page.keyboard.press('Escape');
await page.getByRole('button', { name: 'Penyebab utama', exact: true }).click(); await wait(200);
await page.getByRole('listbox', { name: 'Penyebab utama' }).getByRole('option').first().click(); await wait(200);
await fillIf('Penjelasan penyebab', 'Panel listrik di lokasi terpencil tanpa CCTV dan gembok lama mudah dipotong.');
await page.locator('input[aria-label="Pilih file bukti"]').setInputFiles({ name: 'panel-sesudah.jpg', mimeType: 'image/jpeg', buffer: Buffer.alloc(4096, 7) }); await wait(300);
await page.getByLabel('Status proses hukum').selectOption('penyidikan');
await page.getByLabel('Nomor laporan polisi').fill('LP/B/512/XII/2026');
assert.match(await text(), /5 dari 6 isian wajib/, 'E2: dari 6, tanpa Hasil pengamanan');
assert.equal(await btn(/Ajukan penutupan/).getAttribute('aria-disabled'), 'true', 'Ajukan nonaktif tanpa Hasil pengamanan');
await page.getByRole('radiogroup', { name: 'Hasil pengamanan' }).getByRole('radio', { name: 'Pelaku tertangkap' }).click(); await wait(200);
assert.match(await text(), /6 dari 6 isian wajib/, 'Hasil pengamanan menaikkan hitungan');
await shot('data-penutupan-6', true);
await untoast(); await btn(/Ajukan penutupan/).click(); await wait(400);
const cdlg = page.getByRole('dialog', { name: 'Ajukan penutupan?' });
const ct = await cdlg.innerText();
assert.match(ct, /Data penutupan dikirim ke penyetuju sesuai alur persetujuan insiden\./);
assert.match(ct, /Disetujui oleh/);
assert.match(ct, /(Dalam|Lewat) tenggat/);
await shot('modal-ajukan-penutupan');
await cdlg.getByRole('button', { name: /Ajukan penutupan/ }).click(); await wait(900);
assert.equal((await inc(NO)).status, 'minta-ditutup');
await openMenu();
assert.ok((await item('Sari Wulandari').innerText()).includes(`Periksa penutupan ${NO}`));
await page.keyboard.press('Escape');

// ===== 8. F: Detail Menunggu penutupan sama untuk semua peran =====
for (const r of ['pelapor', 'pic', 'pengawas', 'pejabat'] as R[]) {
  await asRole(r);
  await page.goto(BASE + `/insiden/${NO}`); await wait(900);
  const t = await text();
  for (const k of ['Hasil pengamanan', 'Proses hukum', 'LP/B/512/XII/2026', 'Dampak akhir']) assert.ok(t.includes(k), `${NAMES[r]}: ${k}`);
  if (r === 'pejabat') {
    assert.ok(!t.includes('Kondisi sekitar'), 'H5: tanpa Kondisi sekitar di mode kosong');
    await shot('periksa-penutupan-sari', true);
  }
}
// Sari menutup
await page.locator('button:visible', { hasText: /^Tutup insiden$/ }).first().click(); await wait(400);
if (await page.getByRole('alertdialog').count()) { await page.getByRole('alertdialog').getByRole('button', { name: 'Tetap tutup' }).click(); await wait(300); }
const tdl = page.getByRole('dialog', { name: 'Tutup insiden ini?' });
const boxes = tdl.getByRole('checkbox');
for (let i = 0; i < (await boxes.count()); i++) if (!(await boxes.nth(i).isChecked())) await boxes.nth(i).check().catch(() => {});
await tdl.getByRole('button', { name: /Tutup insiden/ }).click(); await wait(900);
x = await inc(NO);
assert.equal(x.status, 'ditutup');
let lama: string | undefined;
for (const r of ['pelapor', 'pejabat', 'pic', 'pengawas'] as R[]) {
  await asRole(r);
  await page.goto(BASE + `/insiden/${NO}`); await wait(800);
  const t = await text();
  if (r === 'pejabat') lama = t.match(/Lama penanganan\n([^\n]+)/)?.[1];
  assert.ok(t.includes('Hasil penanganan') && t.includes('Insiden ditutup'), `${NAMES[r]}: Ditutup`);
  assert.equal(await btn('Perbarui proses hukum').count() > 0, r === 'pejabat' || r === 'pic', `${NAMES[r]}: Perbarui proses hukum`);
}

// ===== 9. H7: waktu selalu maju, disetujui > 0 menit setelah registrasi =====
const tl1: { at: string; text: string }[] = x.timeline;
log('riwayat', tl1.map((e) => `${e.at.slice(5, 16)} ${e.text.slice(0, 32)}`).join(' | '));
assert.deepEqual(tl1.map((e) => e.at), [...tl1.map((e) => e.at)].sort(), 'Riwayat urut waktu');
const reg = tl1.find((e) => /^Mengajukan laporan/.test(e.text))!.at;
const appr2 = tl1.find((e) => e.text.startsWith('Menyetujui insiden'))?.at ?? x.verifiedAt;
assert.ok(appr2 > reg, `Disetujui (${appr2}) > registrasi (${reg})`);
const tlx = (await fus()).find((f: { no: string }) => f.no === tl.no);
for (const k of ['createdAt', 'submittedAt', 'verifiedAt']) if (tlx[k]) assert.ok(tlx[k] >= appr2, `TL ${k} ≥ persetujuan`);
log('lama penanganan Sari', lama);

// ===== 10. Dashboard KKKS (median) lalu SKK =====
await asRole('pelapor');
const k1 = await dash();
const med = k1.t.match(/Median lama penanganan\n([^\n]+)/)?.[1];
log('median dashboard', med);
/** '6 hr 6 j' / '6 hari 6 jam' → jam */
const hours = (v: string) => Number(v.match(/(\d+)\s*h/)?.[1] ?? 0) * 24 + Number(v.match(/(\d+)\s*j/)?.[1] ?? 0);
assert.ok(lama && med, 'lama dan median terbaca');
assert.equal(hours(med!), hours(lama!), `H7: median (${med}) = lama penanganan Sari (${lama})`);
await asRole('pengawas');
const s1 = await dash();
assert.equal(s1.verif, 1, 'Insiden 1');
assert.equal(s1.dt, 1, 'Ditutup 1');
log('Rp di dashboard', (s1.t.match(/[^\n]*Rp[^\n]*/g) ?? []).slice(0, 8).join(' / '));
assert.ok(s1.t.includes('Rp18,5 jt'), 'H6: Rp18,5 jt');
assert.ok(!s1.t.includes('Lokasi berulang'), 'H4: tanpa Lokasi berulang');
const krw = s1.t.match(/Kerawanan\n(\d+)/)?.[1];
if (krw !== undefined) assert.equal(krw, '0', 'H2: Kerawanan 0');
// H1: tren hanya satu bulan bernilai 1; Prestasi pelaku tertangkap 1 dan proses hukum 1
const trend = await page.evaluate(() => {
  const card = [...document.querySelectorAll('section, div')].find((e) => e.textContent?.startsWith('Tren per bulan'));
  return card ? (card.textContent ?? '') : '';
});
assert.ok(trend.includes('Des'), 'tren memuat Des');
assert.match(s1.t, /\n1\nPelaku\s*\ntertangkap|1\nPelaku tertangkap/, 'Prestasi: Pelaku tertangkap 1');
assert.match(s1.t, /1\nMasuk proses\s*\n?hukum/, 'Prestasi: Proses hukum 1');
assert.match(s1.t, /Kerawanan\n0/, 'H2: Kerawanan 0');
await shot('dashboard-skk-akhir', true);

// ===== 11. E4 (Data contoh): saran pemeriksa dijadikan TL → reload → "✓ Dijadikan TL-…" =====
await page.goto(BASE + '/insiden?demo=contoh'); await wait(500);
await page.evaluate(() => { localStorage.clear(); sessionStorage.clear(); localStorage.setItem('perisai-insiden-demo/mode/v1', 'contoh'); });
await page.goto(BASE + '/insiden'); await wait(600);
await asRole('pelapor');
await page.goto(BASE + '/insiden/baru/temuan'); await wait(600);
await page.getByRole('textbox', { name: 'Ceritakan kejadian' }).fill(STORY);
await btn('Kirim').click();
await page.getByRole('button', { name: /Pakai semua yang tersisa/ }).waitFor({ timeout: 8000 });
await page.getByRole('button', { name: /Pakai semua yang tersisa/ }).click(); await wait(300);
await btn('Buka peta').click(); await wait(400);
await btn('Pilih lokasi ini').click(); await wait(400);
await next(); await next(); await next();
await btn('Ajukan').click(); await wait(400);
await page.getByRole('dialog').getByRole('button', { name: 'Ajukan laporan' }).click(); await wait(900);
const NO2 = page.url().match(/(INS-SEN-\d{4}-\d{4})$/)![1];
await asRole('pejabat');
await page.goto(BASE + `/insiden/${NO2}/review`); await wait(900);
const stepBox = page.getByRole('region', { name: 'Bahan pertimbangan dari insiden serupa' }).getByRole('checkbox').first();
const STEP = (await stepBox.innerText()).split('\n')[0].trim();
await stepBox.click(); await wait(200);
await btn('Setujui').click(); await wait(400);
await page.getByRole('dialog').getByRole('button', { name: 'Setujui insiden' }).click(); await wait(900);
await asRole('pic');
await page.goto(BASE + `/insiden/${NO2}`); await wait(800);
await page.getByRole('button', { name: /Jadikan tindak lanjut/ }).first().click(); await wait(500);
const sdlg = page.getByRole('dialog', { name: 'Jadikan tindak lanjut' });
await sdlg.getByRole('button', { name: 'PIC' }).click(); await wait(200);
await page.getByRole('listbox', { name: 'Pilih PIC' }).getByRole('option', { name: /Rudi Hartono/ }).click(); await wait(200);
if (!(await sdlg.getByRole('textbox', { name: 'Tindakan' }).inputValue())) await sdlg.getByRole('textbox', { name: 'Tindakan' }).fill(STEP || 'Langkah dari saran pemeriksa');
await sdlg.getByRole('button', { name: 'Tugaskan' }).click(); await wait(700);
await page.goto(BASE + `/insiden/${NO2}`); await page.reload(); await wait(900);
const sar = await text();
assert.match(sar, /✓ Dijadikan TL-SEN-\d{4}-\d{4}/, 'E4: saran tetap tercatat sebagai TL setelah reload');
log('E4', (sar.match(/✓ Dijadikan TL-SEN-\d{4}-\d{4}/) ?? [])[0]);
await shot('saran-dijadikan-tl');

assert.deepEqual(errs, [], 'console bersih');
console.log('\nE2E gladi weekly OK');
await b.close();
