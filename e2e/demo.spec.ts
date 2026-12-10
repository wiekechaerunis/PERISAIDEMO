// e2e jalur demo 11 Des: Dashboard → Upaya & mitigasi → Detail insiden → Tindak lanjut pencegahan (prompt "Jalur demo 11 Des", Skrip demo 1–9).
// Jalankan dev server (npx vite --port 5173), lalu: node e2e/demo.spec.ts  (Node ≥ 22.6, tanpa build). Env: E2E_URL, CHROME_PATH.
// Memakai playwright-core + Chrome terpasang. 1366 × 900. Screenshot tiap langkah ke e2e/out/demo/sesudah-{n}.png; board padanan
// (langkah 1, 2, 5, 6) ke …-board.png bila bisa dirender lokal lewat /__ref.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { chromium } from 'playwright-core';

const BASE = process.env.E2E_URL ?? 'http://localhost:5173';
const OUT = 'e2e/out/demo';
fs.mkdirSync(OUT, { recursive: true });
const b = await chromium.launch({ executablePath: process.env.CHROME_PATH ?? 'C:/Program Files/Google/Chrome/Application/chrome.exe' });
const ctx = await b.newContext({ viewport: { width: 1366, height: 900 }, deviceScaleFactor: 1 });
const page = await ctx.newPage();
const errs = [];
page.on('pageerror', (e) => errs.push('pageerror ' + e.message));
page.on('console', (m) => { if (m.type() === 'error' && !/Failed to load resource|React Router Future|tile\.openstreetmap/.test(m.text())) errs.push(m.text().slice(0, 200)); });
const wait = (ms) => page.waitForTimeout(ms);
const text = () => page.locator('body').innerText();
const log = (...a) => console.log('·', ...a);
const shot = (n, full = false) => page.screenshot({ path: `${OUT}/sesudah-${n}.png`, fullPage: full });
const NAMES = { pic: 'Andi Pratama', pengawas: 'Hendra Wijaya' };
const asRole = async (role) => {
  await page.getByRole('button', { name: /^Menu akun/ }).click();
  await page.getByRole('menuitemradio', { name: new RegExp(NAMES[role]) }).click(); await wait(500);
};
const noHScroll = async (where) => {
  const r = await page.evaluate(() => [document.documentElement.scrollWidth, document.documentElement.clientWidth]);
  assert.ok(r[0] <= r[1], `${where}: scroll horizontal ${r[0]} > ${r[1]}`);
};
const noDenied = async (where) => assert.doesNotMatch(await text(), /tidak punya akses/i, `${where}: akses ditolak`);
const overlaps = (rs) => {
  for (let i = 0; i < rs.length; i++) for (let j = i + 1; j < rs.length; j++) {
    const a = rs[i], c = rs[j];
    if (a.x < c.x + c.w - 1 && c.x < a.x + a.w - 1 && a.y < c.y + c.h - 1 && c.y < a.y + a.h - 1) return `${a.n} × ${c.n}`;
  }
  return null;
};
const cardBoxes = () => page.locator('.db-wcard').evaluateAll((els) => els.map((e) => { const r = e.getBoundingClientRect(); return { n: e.querySelector('.wn')?.textContent, x: r.x, y: r.y, w: r.width, h: r.height }; }));
const dash = async () => { await page.goto(BASE + '/analitik'); await wait(1500); };
const r = {};

// ===== 1. Hendra (Pengawas SKK): peta 6 wilayah berwarna, arsir, garis batas; jumlah WK per status cocok =====
await page.goto(BASE + '/insiden'); await page.evaluate(() => { localStorage.clear(); sessionStorage.clear(); }); await page.goto(BASE + '/insiden?demo=contoh'); await wait(800);
await asRole('pengawas');
await dash();
const regs = await page.locator('.db-msk').evaluateAll((els) => els.map((e) => [getComputedStyle(e).maskImage || getComputedStyle(e).webkitMaskImage, e.style.background]).filter((x) => /reg-(sbu|sbs|pst|jbn|kls|pml)\.svg/.test(String(x[0]))));
r.regs = regs.length;
r.hatch = regs.filter((x) => /repeating-linear-gradient/.test(x[1])).length;
r.lines = await page.locator('img[src="/peta/reg-lines.svg"]').count();
r.cards = await page.locator('.db-wcard').count();
r.cardOverlap = overlaps(await cardBoxes());
r.hint = await page.locator('.db-hint').innerText();
r.plus = await page.locator('.db-ctl button[aria-label^="Perbesar"]').count();
r.rupiah = (await page.locator('.db-k5, .db-wcard, #upaya').allInnerTexts()).join(' ').match(/Rp\d/g) ?? [];
// jumlah WK per status di kepala peta = jumlah status di kartu wilayah (WK)
r.stHead = await page.locator('.db-maphd').innerText();
await noHScroll('dashboard skk'); await shot(1, true);
log('1', JSON.stringify({ regs: r.regs, hatch: r.hatch, lines: r.lines, cards: r.cards, overlap: r.cardOverlap }));
assert.equal(r.regs, 6, '6 wilayah diwarnai');
assert.ok(r.hatch >= 1, 'Belum ada data diarsir (Pamalu)');
assert.equal(r.lines, 1, 'garis batas antarwilayah');
assert.equal(r.cards, 6);
assert.equal(r.cardOverlap, null, 'kartu wilayah tidak saling menimpa');
assert.equal(r.hint, 'Klik wilayah untuk melihat status tiap WK di dalamnya');
assert.equal(r.plus, 0, 'tanpa tombol +');
assert.deepEqual(r.rupiah, [], 'uang dalam US$');

// ===== 2. Sumbagsel → WK merah → titik INS-SEN-2026-0013 → Detail (Darurat, Tim terlibat Polsek) =====
await page.locator('.db-wcard', { hasText: 'Sumbagsel' }).click(); await wait(900);
r.wkm = await page.locator('.db-msk').count();
const red = page.locator('.db-heat[aria-label*="Krisis/Darurat"]').first();
assert.ok(await red.count(), 'ada WK merah di Sumbagsel');
await red.click(); await wait(1000);
await shot(2, true);
const pt = page.locator('.db-pt[aria-label^="INS-SEN-2026-0013"]');
assert.equal(await pt.count(), 1, 'titik INS-SEN-2026-0013');
await pt.click(); await wait(1000);
await noDenied('detail 0013');
const t13 = await text();
assert.match(t13, /Darurat/);
assert.match(t13, /Tim terlibat[\s\S]*Polsek Banyuasin/);
await noHScroll('detail 0013'); await shot('2b-detail-0013', true);
await page.goBack(); await wait(1000);

// ===== 3. Legenda dan Ringkasan: kartu tidak menimpa =====
await dash();
await page.getByRole('button', { name: 'Legenda' }).click(); await wait(200);
await page.getByRole('button', { name: 'Ringkasan', exact: true }).click(); await wait(500);
r.overlap3 = overlaps(await cardBoxes());
r.panelSejak = /Kuning sejak|Merah sejak|Hijau sejak/.test(await page.locator('.db-panel').innerText());
await shot(3);
assert.equal(r.overlap3, null, 'kartu tidak menimpa saat Ringkasan dibuka');
assert.equal(r.panelSejak, false, 'panel Ringkasan tanpa baris "… sejak"');

// ===== 4. Perlu perhatian: setiap baris membuka Detail =====
await dash();
const attnHrefs = await page.locator('a[href^="/insiden/INS-"]').evaluateAll((as) => [...new Set(as.map((a) => a.getAttribute('href')))]);
r.attn = {};
for (const h of attnHrefs) {
  await page.goto(BASE + h); await wait(600);
  r.attn[h] = /tidak punya akses/i.test(await text()) ? 'DITOLAK' : 'ok';
}
await shot(4);
log('4', JSON.stringify(r.attn));
assert.ok(attnHrefs.length >= 5);
assert.ok(Object.values(r.attn).every((x) => x === 'ok'), 'Perlu perhatian tanpa akses ditolak');

// ===== 5. Upaya & mitigasi: jumlah baris = angka kartu; Bantuan TNI/Polri 0004 → Detail Ditutup 3 lapis =====
await dash();
const cards = page.locator('#upaya .db-prk .it');
r.upaya = [];
for (let i = 0; i < 3; i++) {
  const v = Number((await cards.nth(i).locator('b').innerText()).trim());
  await cards.nth(i).click(); await wait(300);
  const rows = await page.locator('#upaya .db-prd .row').count();
  r.upaya.push([v, rows]);
  if (i < 2) { await cards.nth(i).click(); await wait(200); }
}
await page.locator('#upaya .db-prk .it').nth(1).click(); await wait(300);
log('5', JSON.stringify(r.upaya));
// Personel: angka kartu = jumlah personel; baris = insiden ("membantu n insiden")
const psSub = await cards.nth(1).innerText();
assert.equal(r.upaya[0][0], r.upaya[0][1], 'TL pencegahan: angka = baris');
assert.match(psSub, new RegExp('membantu ' + r.upaya[1][1] + ' insiden'), 'Bantuan TNI/Polri: insiden = baris');
assert.equal(r.upaya[2][0], r.upaya[2][1], 'Upaya digagalkan: angka = baris');
await shot(5);
await page.locator('#upaya .db-prd .row', { hasText: 'INS-SEN-2026-0004' }).click(); await wait(1000);
await noDenied('detail 0004');
const t4 = await text();
assert.match(t4, /Hasil penanganan/);
assert.match(t4, /Rincian/);
assert.match(t4, /Keadaan: Mendesak · berakhir/);
assert.doesNotMatch(t4, /tangki-\.(jpg|pdf)/, 'nama bukti tanpa tanda hubung menggantung');
await page.locator('details.hr-acc', { hasText: 'Hasil & penanganan' }).locator('summary').click(); await wait(200);
assert.match(await page.locator('details.hr-acc', { hasText: 'Hasil & penanganan' }).innerText(), /Polsek Musi Banyuasin\s+Polri\s+PKS-2025-0031[^\n]*\n6\s+personel/);
await page.locator('details.hr-acc', { hasText: 'Perubahan dari laporan' }).locator('summary').click(); await wait(200);
await page.getByRole('button', { name: /^Pratinjau kondisi-akhir/ }).first().click(); await wait(400);
r.preview = await page.getByRole('dialog').count();
await shot('5b-detail-0004', true);
await page.keyboard.press('Escape'); await wait(200);
assert.ok(r.preview >= 1, 'bukti bisa dipratinjau');
await noHScroll('detail 0004');

// ===== 6. Andi (KKKS): banner berulang → Buat tindak lanjut pencegahan → dialog, Tujuan Pencegahan; simpan PIC Rudi =====
await page.goto(BASE + '/insiden'); await wait(400);
await asRole('pic');
await dash();
const tlBefore = Number((await page.locator('#upaya .db-prk .it').first().locator('b').innerText()).trim());
const flagT = await page.locator('.db-flag').innerText();
await page.getByRole('button', { name: 'Buat tindak lanjut pencegahan' }).first().click(); await wait(500);
const dlg = page.getByRole('dialog', { name: /Tambah tindak lanjut/ });
assert.equal(await dlg.count(), 1, 'dialog Tambah tindak lanjut di atas Dashboard');
assert.match(page.url(), /\/analitik/, 'tetap di Dashboard');
assert.equal(await dlg.getByRole('radio', { name: 'Pencegahan' }).getAttribute('aria-checked'), 'true', 'Tujuan Pencegahan terisi');
await shot(6);
await dlg.getByRole('textbox', { name: 'Tindakan' }).fill('Pasang pagar beton dan lampu sorot di sisi panel Sumur ADR-07.');
await dlg.getByRole('combobox', { name: 'Jenis tindakan' }).selectOption({ index: 1 });
await dlg.getByRole('combobox', { name: 'PIC' }).click(); await wait(200);
await dlg.getByRole('option', { name: /Rudi Hartono/ }).click(); await wait(200);
await dlg.getByRole('button', { name: 'Simpan tindak lanjut' }).click(); await wait(700);
const toast = await page.locator('.p-toast').innerText();
const newTl = toast.match(/TL-[A-Z]+-\d{4}-\d{4}/)?.[0];
log('6', toast.replace(/\n/g, ' '));
assert.match(toast, /Tindak lanjut TL-.* ditugaskan ke Rudi Hartono\./);

// ===== 7. Kartu TL pencegahan +1, banner lokasi itu hilang; Detail sumber: baris TL baru bertag "baru" → Detail TL =====
const tlAfter = Number((await page.locator('#upaya .db-prk .it').first().locator('b').innerText()).trim());
assert.equal(tlAfter, tlBefore + 1, 'Tindak lanjut pencegahan +1');
const flagNow = await page.locator('.db-flag').innerText().catch(() => '');
const aset = flagT.match(/pencegahan: ([^,]+),/)?.[1] ?? '';
assert.ok(!flagNow.includes(aset), `banner ${aset} hilang`);
await shot(7);
const src = (await page.evaluate((no) => { const o = JSON.parse(localStorage.getItem('perisai-insiden-demo/insiden/v3') || '{}'); return o.state?.followUps?.find((f) => f.no === no)?.incidentNo; }, newTl)) ?? '';
await page.goto(BASE + '/insiden/' + src); await wait(1000);
await noDenied('detail sumber TL');
const row = page.locator('a.in-tlr', { hasText: newTl });
assert.equal(await row.count(), 1, 'baris TL baru di Detail insiden');
assert.match(await row.innerText(), /baru/);
await shot('7b-detail-sumber', true);
await row.click(); await wait(900);
assert.match(page.url(), new RegExp('/tindak-lanjut/' + newTl));
await noDenied('detail TL');
await shot('7c-detail-tl');

// ===== 8. /tindak-lanjut (Andi): Saya tugaskan memuat TL baru =====
await page.goto(BASE + '/tindak-lanjut'); await wait(800);
await page.getByRole('radio', { name: /Saya tugaskan/ }).or(page.getByRole('tab', { name: /Saya tugaskan/ })).first().click(); await wait(500);
assert.match(await text(), new RegExp(newTl));
await noHScroll('tindak lanjut'); await shot(8);

// ===== 9. Mode kosong di /analitik: tanpa error, NaN, atau "–%" =====
await page.goto(BASE + '/analitik?demo=kosong'); await wait(1500);
const tk = await text();
assert.ok(!/NaN|Infinity|–%/.test(tk), 'mode kosong tanpa NaN/–%');
await shot(9);
await page.goto(BASE + '/analitik?demo=contoh'); await wait(800);

// ===== 10. Tambahan: TL yang dilihat SKK (Hendra) =====
await page.goto(BASE + '/insiden'); await page.evaluate(() => { localStorage.clear(); sessionStorage.clear(); }); await page.goto(BASE + '/insiden?demo=contoh'); await wait(800);
await asRole('pengawas');
const tlShot = (n, full = true) => page.screenshot({ path: `${OUT}/tl-skk-${n}.png`, fullPage: full });
// dari daftar Tindak lanjut: minimal 3 KKKS; ringkasan berubah per KKKS
await page.goto(BASE + '/tindak-lanjut'); await wait(900);
const stripOf = () => page.locator('.tl-strip, [aria-label="Ringkasan tindak lanjut"]').first().innerText().catch(() => '');
const tAll = await text();
for (const k of ['PT Samudra Energi Nusantara', 'PT Deli Raya Hulu', 'PT Bara Jambi Energi']) assert.ok(tAll.includes(k), `daftar SKK memuat ${k}`);
const s0 = await stripOf();
await tlShot('daftar');
await page.goto(BASE + '/tindak-lanjut?kkks=' + encodeURIComponent('PT Deli Raya Hulu')); await wait(700);
const s1 = await stripOf();
await tlShot('daftar-drh');
log('10 strip', JSON.stringify([s0, s1]));
assert.notEqual(s0, s1, 'ringkasan berubah saat filter KKKS diganti');
await page.goto(BASE + '/tindak-lanjut'); await wait(700);
await page.getByText('TL-SEN-2026-0028', { exact: true }).first().click(); await wait(900);
assert.match(page.url(), /TL-SEN-2026-0028/);
const t28 = await text();
assert.match(t28, /Catatan penyelesaian/);
assert.match(t28, /Patroli drone balasan berjalan 3 malam/);
assert.match(t28, /Diajukan selesai 27 Okt 2026 · menunggu pemeriksaan Andi Pratama/);
assert.match(t28, /Bukti · 4/);
assert.match(t28, /Disampaikan[\s\S]*19 Okt 2026/);
assert.doesNotMatch(t28, /Catatan progres ·/);
assert.equal(await page.getByText('Belum diperiksa').count(), 4);
await noHScroll('TL-0028 SKK'); await tlShot('0028-detail');
for (const nm of ['jadwal-patroli-drone-adr07.pdf', 'briefing-tim-drone-20okt.jpg', 'rekaman-drone-21okt.mp4']) {
  await page.getByRole('button', { name: 'Pratinjau ' + nm }).first().click(); await wait(700);
  const dlgP = page.getByRole('dialog', { name: 'Pratinjau ' + nm });
  r[nm] = (await dlgP.locator('iframe, img, video').count()) > 0;
  if (nm.endsWith('.mp4')) await tlShot('0028-video', false);
  await page.keyboard.press('Escape'); await wait(200);
}
log('10 pratinjau', JSON.stringify({ pdf: r['jadwal-patroli-drone-adr07.pdf'], jpg: r['briefing-tim-drone-20okt.jpg'], mp4: r['rekaman-drone-21okt.mp4'] }));
assert.ok(r['jadwal-patroli-drone-adr07.pdf'] && r['briefing-tim-drone-20okt.jpg'] && r['rekaman-drone-21okt.mp4'], 'PDF, foto, video bisa dipratinjau');
await page.goto(BASE + '/tindak-lanjut/TL-SEN-2026-0028?tab=riwayat'); await wait(700);
const rw = page.locator('section[aria-label="Riwayat"]');
assert.match(await rw.innerText(), /Riwayat · 3/);
assert.doesNotMatch(await rw.innerText(), /(29|30|31) Okt|Nov 2026/);
await tlShot('0028-riwayat');
// dari Detail INS-SEN-2026-0010 dan dari Dashboard
await page.goto(BASE + '/insiden/INS-SEN-2026-0010'); await wait(1000);
await noDenied('detail 0010');
await page.locator('a[href="/tindak-lanjut/TL-SEN-2026-0028"]').first().click(); await wait(800);
assert.match(page.url(), /TL-SEN-2026-0028/);
await dash();
await page.locator('#upaya .db-prk .it').first().click(); await wait(400);
await page.locator('#upaya .db-prd .row', { hasText: 'Jadwalkan patroli drone balasan' }).first().click(); await wait(900);
assert.match(page.url(), /TL-SEN-2026-0028/, 'Dashboard › Upaya › TL pencegahan membuka TL-0028');
await noDenied('TL-0028 dari Dashboard');
// TL-0030 Selesai: kartu Hasil + bukti Resmi
await page.goto(BASE + '/tindak-lanjut/TL-SEN-2026-0030'); await wait(900);
const t30 = await text();
assert.match(t30, /Diperiksa oleh Andi Pratama · 23 Okt 2026/);
// Detail TL 11 Des (TLS1 selesai): catatan pemeriksa tampil sebagai kutipan di kotak Hasil pemeriksaan
assert.match(t30, /Hasil pemeriksaan[\s\S]*“Daftar hadir lengkap 18 orang, foto sesuai\.”/);
assert.equal(await page.getByText('Resmi', { exact: true }).count(), 2);
assert.match(t30, /22 Okt 2026 · Tepat waktu/);
await tlShot('0030-detail');
// TL-0040 penanda terlambat; TL-0024 terlambat 2 hari kerja di Rincian
await page.goto(BASE + '/tindak-lanjut/TL-SEN-2026-0040'); await wait(700);
assert.match(await text(), /Terlambat 2 hari/);
assert.match(await text(), /Bukti tampil di sini setelah Dedi Kurniawan mengajukan selesai\./);
await tlShot('0040-detail');
await page.goto(BASE + '/tindak-lanjut/TL-SEN-2026-0024'); await wait(700);
assert.match(await text(), /Terlambat 2 hari kerja/);
await page.goto(BASE + '/analitik?demo=contoh'); await wait(800);

// ===== board padanan (bila /__ref tersedia) =====
const bp = await ctx.newPage();
let boardOk = 0;
for (const [f, name] of [['Dashboard', 'sesudah-1-board'], ['P31-DetailSKK', 'sesudah-2-board'], ['P35-DitutupSKK', 'sesudah-5-board'], ['TLF1-BuatTL', 'sesudah-6-board']]) {
  try {
    const res = await bp.goto(`${BASE}/__ref/${f}.dc.html`, { timeout: 15000 });
    if (!res || res.status() !== 200) continue;
    await bp.waitForTimeout(2500);
    await bp.screenshot({ path: `${OUT}/${name}.png`, fullPage: true });
    boardOk++;
  } catch { /* board tidak bisa dirender: lewati */ }
}
log(`board dirender: ${boardOk}/4`);

assert.deepEqual(errs, [], 'console bersih');
await b.close();
console.log('E2E jalur demo 11 Des OK');
