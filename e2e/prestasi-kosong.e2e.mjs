// e2e lanjutan 3 Des 2026: §1 rincian Prestasi pengamanan dan §2 Data demo (Data contoh / Mulai kosong).
// Jalankan dev server (npx vite --port 5173), lalu: node e2e/prestasi-kosong.e2e.mjs
// Screenshot ke e2e/out/dashboard-prestasi-*.png dan e2e/out/demo-kosong-*.png.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { chromium } from 'playwright-core';

const BASE = process.env.E2E_URL ?? 'http://localhost:5173';
const OUT = 'e2e/out';
fs.mkdirSync(OUT, { recursive: true });
const STORE = 'perisai-insiden-demo/insiden/v3';
const b = await chromium.launch({ executablePath: process.env.CHROME_PATH ?? 'C:/Program Files/Google/Chrome/Application/chrome.exe' });
const page = await (await b.newContext({ viewport: { width: 1366, height: 900 } })).newPage();
const errs = [];
page.on('pageerror', (e) => errs.push('pageerror ' + e.message));
page.on('console', (m) => { if (m.type() === 'error' && !/Failed to load resource|React Router Future|tile\.openstreetmap/.test(m.text())) errs.push(m.text().slice(0, 200)); });
const wait = (ms) => page.waitForTimeout(ms);
const text = () => page.locator('body').innerText();
const log = (...a) => console.log('·', ...a);
const NAMES = { pelapor: 'Budi Santoso', pejabat: 'Sari Wulandari', pic: 'Andi Pratama', pengawas: 'Hendra Wijaya' };
const asRole = async (role) => {
  if (!page.url().includes('/insiden') && !page.url().includes('/analitik')) { await page.goto(BASE + '/insiden'); await wait(400); }
  await page.getByRole('button', { name: /^Menu akun/ }).click();
  await page.getByRole('menuitemradio', { name: new RegExp(NAMES[role]) }).click(); await wait(400);
};
const noBad = async (where) => { const t = await text(); const m = t.match(/.{0,30}(NaN|Infinity|–%).{0,10}/); assert.ok(!m, `${where}: ${m?.[0]}`); };
const boxes = () => page.locator('.db-prk button.it');
const panel = () => page.locator('.db-prd');
const rows = () => panel().locator('a.row');

// ================= §1 Rincian Prestasi (Data contoh) =================
await page.goto(BASE + '/insiden?demo=contoh'); await wait(500);
await page.evaluate(() => localStorage.removeItem('perisai-insiden-demo/insiden/v3'));
await page.goto(BASE + '/analitik'); await wait(800);
await asRole('pengawas');
await page.goto(BASE + '/analitik'); await wait(1200);
assert.equal(await boxes().count(), 3);
for (let i = 0; i < 3; i++) {
  await boxes().nth(i).click(); await wait(300);
  assert.equal(await panel().count(), 1, 'satu panel');
  const ex = await boxes().evaluateAll((els) => els.map((e) => e.getAttribute('aria-expanded')));
  assert.deepEqual(ex, [0, 1, 2].map((j) => String(j === i)), 'hanya satu terbuka');
  const n = await rows().count();
  assert.ok(n > 0 && n <= 5, `≤5 baris (${n})`);
  const hd = await panel().locator('.hd b').innerText();
  assert.match(hd, [/^Upaya digagalkan · \d+ laporan$/, /^Pelaku tertangkap · \d+ laporan$/, /^Masuk proses hukum · \d+ insiden$/][i]);
  assert.equal(await panel().locator('.chips').count(), i === 2 ? 1 : 0, 'chip status hanya di Masuk proses hukum nasional');
  assert.match(await panel().innerText(), /Menampilkan \d+ terbaru dari \d+\. Insiden bertanda terbatas ikut dihitung, tidak ditampilkan di daftar \[usulan\]\./);
  await panel().scrollIntoViewIfNeeded();
  await page.screenshot({ path: `${OUT}/dashboard-prestasi-skk-${['digagalkan', 'tertangkap', 'hukum'][i]}.png` });
}
// klik ulang menutup; × menutup
await boxes().nth(2).click(); await wait(200);
assert.equal(await panel().count(), 0, 'klik ulang menutup');
await boxes().nth(0).click(); await wait(200);
await page.getByRole('button', { name: 'Tutup rincian' }).click(); await wait(200);
assert.equal(await panel().count(), 0, '× menutup');
// klik baris → Detail kerawanan / insiden
await boxes().nth(0).click(); await wait(200);
await rows().first().click(); await wait(800);
assert.match(page.url(), /\/(kerawanan|insiden)\/[A-Z]+-[A-Z]+-\d{4}-\d{4}$/);
log('baris rincian membuka', page.url().split('/').slice(-2).join('/'));
// zoom Sumbagsel → hanya laporan Sumbagsel
await page.goto(BASE + '/analitik?zoom=sbs'); await wait(1200);
await boxes().nth(0).click(); await wait(300);
const sbs = await rows().allInnerTexts();
assert.ok(sbs.length > 0);
assert.ok(sbs.every((r) => /WK (Andalas Darat|Rimau|Batu Ampar|Lembayung Hulu|Bara Timur|Bara Barat|Sekampung)/.test(r)), 'hanya Sumbagsel: ' + sbs.join(' | '));
await page.screenshot({ path: `${OUT}/dashboard-prestasi-sumbagsel.png` });
// peran KKKS → hanya PT Samudra Energi Nusantara
await asRole('pejabat');
await page.goto(BASE + '/analitik'); await wait(1200);
for (let i = 0; i < 3; i++) {
  await boxes().nth(i).click(); await wait(300);
  const r = await rows().allInnerTexts();
  assert.ok(r.every((x) => /-SEN-/.test(x)), 'KKKS hanya SEN: ' + r.join(' | '));
  assert.equal(await panel().locator('.chips').count(), 0, 'tanpa chip di KKKS');
}
await page.screenshot({ path: `${OUT}/dashboard-prestasi-kkks.png` });
log('§1 OK');

// ================= §2 Data demo =================
// pilihan di menu peran + konfirmasi
await page.getByRole('button', { name: /^Menu akun/ }).click();
assert.ok(await page.getByRole('radiogroup', { name: 'Data demo' }).isVisible());
await page.getByRole('radio', { name: 'Mulai kosong' }).click();
const dlg = page.getByRole('dialog', { name: 'Ganti data demo?' });
assert.match(await dlg.innerText(), /Semua perubahan di prototype akan dihapus dan diganti data kosong\./);
await page.screenshot({ path: `${OUT}/demo-kosong-konfirmasi.png` });
await dlg.getByRole('button', { name: 'Ganti' }).click(); await wait(600);
assert.match(await text(), /Demo · Mulai kosong/);
assert.equal(await page.evaluate(() => localStorage.getItem('perisai-insiden-demo/mode/v1')), 'kosong');

// semua halaman kosong tanpa error/NaN/Infinity/–%
await page.goto(BASE + '/insiden?demo=kosong'); await wait(700);
await asRole('pelapor');
await page.goto(BASE + '/insiden'); await wait(700);
assert.match(await text(), /Belum ada laporan insiden\./);
assert.ok(await page.getByRole('link', { name: 'Buat laporan' }).first().isVisible());
await noBad('Daftar'); await page.screenshot({ path: `${OUT}/demo-kosong-daftar.png` });
for (const [role, list] of [['pejabat', ['/analitik', '/tugas', '/tindak-lanjut']], ['pengawas', ['/analitik', '/insiden']], ['pelapor', ['/insiden/wa']]]) {
  await asRole(role);
  for (const p of list) {
    await page.goto(BASE + p); await wait(1000);
    await noBad(`${role} ${p}`);
    if (p === '/analitik') {
      const t = await text();
      assert.match(t, /Belum ada pembanding/);
      assert.match(t, /Tidak ada yang perlu ditindak\./);
      assert.match(t, /Prestasi pengamanan[\s\S]*?\n0\nUpaya digagalkan[\s\S]*?\n0\nPelaku tertangkap[\s\S]*?\n0\nMasuk proses hukum/);
      await page.getByRole('radio', { name: 'Grafik' }).click(); await wait(300);
      assert.match(await text(), /Belum ada insiden terverifikasi di periode ini\./);
      await page.getByRole('radio', { name: 'Peta' }).click(); await wait(200);
      await boxes().nth(1).click(); await wait(200);
      assert.match(await panel().innerText(), /Belum ada upaya digagalkan atau pelaku tertangkap\./);
    }
    await page.screenshot({ path: `${OUT}/demo-kosong-${role}-${p.replace(/\W+/g, '-').replace(/^-|-$/g, '') || 'beranda'}.png`, fullPage: p === '/analitik' });
  }
  const bell = page.locator('.p-bell').first();
  if (await bell.count()) { await bell.click(); await wait(200); await noBad(`${role} lonceng`); await page.keyboard.press('Escape'); }
}
log('§2 halaman kosong OK');

// data pertama masuk: buat → ajukan → setujui → tutup dengan Pelaku tertangkap
await asRole('pelapor');
await page.goto(BASE + '/insiden/baru/temuan'); await wait(600);
await page.getByRole('textbox', { name: 'Ceritakan kejadian' }).fill('Tadi jam 1 malam patroli BUJP menemukan kabel listrik pompa sumur ADR-07 dipotong orang tak dikenal, sekitar 40 meter hilang. Pompa mati kira-kira 6 jam. Danru BUJP yang lapor ke saya. Pelaku tertangkap dan sudah lapor Polsek.');
await page.getByRole('button', { name: 'Kirim' }).click();
await page.getByRole('button', { name: /Pakai semua yang tersisa/ }).click({ timeout: 8000 }); await wait(300);
await page.getByRole('button', { name: 'Buka peta' }).click(); await wait(300);
await page.getByRole('button', { name: 'Pilih lokasi ini' }).click(); await wait(300);
const next = async () => { await page.locator('button, a', { hasText: /^Berikutnya$/ }).last().click(); await wait(500); };
await next(); await next(); await next();
await page.getByRole('button', { name: 'Ajukan', exact: true }).click(); await wait(300);
await page.getByRole('dialog').getByRole('button', { name: 'Ajukan laporan' }).click(); await wait(800);
const NO = page.url().split('/').pop();
log('laporan pertama', NO);
assert.equal(NO, 'INS-SEN-2026-0001', 'mode kosong: nomor mulai dari 0001');
await asRole('pejabat');
await page.goto(BASE + `/insiden/${NO}/review`); await wait(800);
await page.getByRole('button', { name: 'Setujui', exact: true }).click(); await wait(300);
await page.getByRole('dialog').getByRole('button', { name: 'Setujui insiden' }).click(); await wait(800);
await page.goto(BASE + '/analitik'); await wait(1200);
let t = await text();
assert.match(t, /\nInsiden\n1\n/, 'KPI Insiden 1');
await asRole('pengawas');
await page.goto(BASE + '/analitik'); await wait(1200);
t = await text();
assert.match(t, /\nInsiden\n1\n/, 'KPI nasional 1');
assert.match(t, /Sumbagsel\n1\n/, 'kartu wilayah 1');
await page.getByRole('radio', { name: 'Grafik' }).click(); await wait(300);
assert.equal(await page.locator('.db-grr').count(), 1, 'Grafik 1 baris');
await page.screenshot({ path: `${OUT}/demo-kosong-data-pertama.png`, fullPage: true });
// PIC tangani + data penutupan dengan Hasil pengamanan = Pelaku tertangkap
await asRole('pic');
await page.goto(BASE + `/insiden/${NO}/tangani?state=belum-lengkap`); await wait(900);
const fillIfEmpty = async (label, v) => { const el = page.getByRole('textbox', { name: label, exact: true }); if ((await el.count()) && !(await el.inputValue())) await el.fill(v); };
await fillIfEmpty('Ringkasan penanganan', 'Kabel diganti, pelaku diserahkan ke Polsek.');
await fillIfEmpty('Penjelasan penyebab', 'Panel listrik di lokasi terpencil tanpa CCTV.');
await page.getByRole('radiogroup', { name: 'Hasil pengamanan' }).getByRole('radio', { name: 'Pelaku tertangkap' }).click();
await page.locator('input[aria-label="Pilih file bukti"]').setInputFiles({ name: 'bukti.jpg', mimeType: 'image/jpeg', buffer: Buffer.alloc(2048, 1) });
const cause = page.getByRole('button', { name: 'Penyebab utama', exact: true });
if (await cause.count()) { await cause.click(); await page.getByRole('listbox', { name: 'Penyebab utama' }).getByRole('option').first().click(); }
await page.getByRole('button', { name: 'Ajukan penutupan' }).click(); await wait(400);
// P16m (gladi 3 Des E1): konfirmasi di modal Ajukan penutupan?
await page.getByRole('dialog', { name: 'Ajukan penutupan?' }).getByRole('button', { name: /Ajukan penutupan/ }).click(); await wait(800);
await asRole('pejabat');
await page.goto(BASE + `/insiden/${NO}`); await wait(900);
await page.locator('button:visible', { hasText: /^Tutup insiden$/ }).first().click(); await wait(400);
if (await page.getByRole('alertdialog').count()) { await page.getByRole('alertdialog').getByRole('button', { name: 'Tetap tutup' }).click(); await wait(300); }
await page.getByRole('dialog', { name: 'Tutup insiden ini?' }).getByRole('button', { name: /Tutup insiden/ }).click(); await wait(900);
const st = await page.evaluate(([k, n]) => JSON.parse(localStorage.getItem(k)).state.incidents.find((i) => i.no === n).status, [STORE, NO]);
assert.equal(st, 'ditutup');
await page.goto(BASE + '/analitik'); await wait(1200);
t = await text();
assert.match(t, /Prestasi pengamanan[\s\S]*?\n0\nUpaya digagalkan[\s\S]*?\n1\nPelaku tertangkap/, 'Prestasi Pelaku tertangkap 1');
await boxes().nth(1).click(); await wait(300);
assert.match(await panel().innerText(), new RegExp(`${NO}[\\s\\S]*Pelaku tertangkap`));
await panel().scrollIntoViewIfNeeded();
await page.screenshot({ path: `${OUT}/demo-kosong-prestasi-pertama.png` });
log('§2 data pertama OK');

// kembali ke Data contoh lewat URL
await page.goto(BASE + '/insiden?demo=contoh'); await wait(800);
assert.match(await text(), /Demo · Data contoh/);
assert.ok(!(await text()).includes('Belum ada laporan insiden.'));

assert.deepEqual(errs, [], 'console bersih');
console.log('\nE2E Prestasi + Data demo OK');
await b.close();
