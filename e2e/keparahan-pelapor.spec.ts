// e2e Keparahan bisa diubah pelapor (prompt 3 Des 2026): kartu "Seberapa parah?", banner SKK, Ringkasan, modal Ajukan, Detail,
// Periksa Pejabat + dialog Setujui, Riwayat, Simpan draf, ADJ-07, dan Asisten menjawab pertanyaan.
// Jalankan dev server (npx vite --port 5173), lalu: node e2e/keparahan-pelapor.spec.ts  (Node ≥ 22.6, tanpa build).
// Memakai playwright-core + Chrome terpasang. Env: E2E_URL, CHROME_PATH. Screenshot ke e2e/out/keparahan-*.png.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { chromium } from 'playwright-core';

const BASE = process.env.E2E_URL ?? 'http://localhost:5173';
const OUT = 'e2e/out';
fs.mkdirSync(OUT, { recursive: true });
const STORE = 'perisai-insiden-demo/insiden/v3';
const STORY = 'Tadi jam 1 malam patroli BUJP menemukan kabel listrik pompa sumur ADR-07 dipotong orang tak dikenal, sekitar 40 meter hilang. Pompa mati kira-kira 6 jam. Danru BUJP yang lapor ke saya. Sudah lapor Polsek.';
const REASON = 'Pompa cadangan langsung menyala, produksi hanya turun sebagian.';

const b = await chromium.launch({ executablePath: process.env.CHROME_PATH ?? 'C:/Program Files/Google/Chrome/Application/chrome.exe' });
const page = await b.newContext({ viewport: { width: 1440, height: 960 } }).then((c) => c.newPage());
const errs: string[] = [];
page.on('pageerror', (e) => errs.push('pageerror ' + e.message));
page.on('console', (m) => { if (m.type() === 'error' && !/Failed to load resource|React Router Future|tile\.openstreetmap/.test(m.text())) errs.push(m.text().slice(0, 200)); });
const wait = (ms: number) => page.waitForTimeout(ms);
const text = () => page.locator('body').innerText();
const btn = (name: string | RegExp) => page.getByRole('button', { name, exact: typeof name === 'string' });
const shot = (name: string, full = false) => page.screenshot({ path: `${OUT}/keparahan-${name}.png`, fullPage: full });
const sevCard = () => page.locator('section.in-sec', { has: page.getByRole('heading', { name: 'Seberapa parah?' }) });
const chip = (l: string) => page.getByRole('radiogroup', { name: 'Keparahan awal' }).getByRole('radio', { name: new RegExp('^' + l) });
/** buka 5 chip bila belum terbuka */
const openChips = async () => { if (!(await page.getByRole('radiogroup', { name: 'Keparahan awal' }).count())) await btn('Pilih level lain').click(); await wait(150); };
const reason = () => page.getByRole('textbox', { name: 'Kenapa berbeda dari saran?' });
const next = async () => { await page.locator('button, a', { hasText: /^Berikutnya$/ }).last().click(); await wait(500); };
const asRole = async (label: string) => {
  if (!page.url().includes('/insiden')) { await page.goto(BASE + '/insiden'); await wait(400); }
  await page.getByRole('button', { name: /^Menu akun/ }).click();
  await page.getByText(label, { exact: true }).first().click(); await wait(300);
};
/** Cerita lewat Asisten, semua saran dipakai, titik peta dipilih, lalu ke langkah 2 */
const startReport = async () => {
  await page.goto(BASE + '/insiden/baru/temuan'); await wait(600);
  await page.getByRole('textbox', { name: 'Ceritakan kejadian' }).fill(STORY);
  await btn('Kirim').click();
  await page.getByRole('button', { name: /Pakai semua yang tersisa/ }).waitFor({ timeout: 8000 });
  await page.getByRole('button', { name: /Pakai semua yang tersisa/ }).click(); await wait(300);
  await btn('Buka peta').click(); await wait(400);
  await btn('Pilih lokasi ini').click(); await wait(400);
  await next();
  assert.match(page.url(), /kejadian$/);
};

// Data contoh bersih, Budi (Pelapor)
await page.goto(BASE + '/insiden?demo=contoh'); await wait(400);
await page.evaluate(() => { localStorage.clear(); sessionStorage.clear(); localStorage.setItem('perisai-insiden-demo/mode/v1', 'contoh'); });
await page.goto(BASE + '/insiden'); await wait(500);
await asRole('Pelapor KKKS');

// ---- 1. Saran Tinggi: tombol Pilih level lain, chip saran terpilih ----
await startReport();
let c = await sevCard().innerText();
assert.match(c, /Tinggi\nOtomatis/);
assert.ok(!/·\s*Otomatis/.test(c), 'tanpa titik nyasar sebelum Otomatis');
await sevCard().scrollIntoViewIfNeeded();
await shot('saran');
await btn('Pilih level lain').click(); await wait(200);
assert.equal(await page.getByRole('radiogroup', { name: 'Keparahan awal' }).getByRole('radio').count(), 5);
assert.equal(await chip('Tinggi').getAttribute('aria-checked'), 'true', 'chip saran terpilih saat dibuka');
assert.match(await chip('Tinggi').innerText(), /· saran/);

// ---- 2. Pilih Sedang: Dipilih pelapor, Saran sistem: Tinggi, alasan wajib; banner SKK tetap ----
await chip('Sedang').click(); await wait(200);
c = await sevCard().innerText();
assert.match(c, /Sedang\nDipilih pelapor/);
assert.match(c, /Saran sistem: Tinggi/);
assert.ok(await reason().isVisible(), 'isian alasan muncul');
assert.equal(await reason().getAttribute('placeholder'), 'Mis. kabel yang dipotong memasok dua sumur, dampaknya lebih luas dari yang tercatat.');
assert.match(c, /SKK Migas langsung diberi tahu saat diajukan\.\nKarena saran sistem Tinggi\./);
await shot('dipilih-pelapor');
await page.locator('.in-bn.caution', { hasText: 'SKK Migas langsung diberi tahu' }).scrollIntoViewIfNeeded();
await shot('banner-skk');

// ---- 3. Berikutnya tanpa alasan / alasan < 10 karakter → galat, tidak pindah ----
await next();
assert.match(page.url(), /kejadian$/, 'tidak pindah langkah tanpa alasan');
assert.match(await sevCard().innerText(), /Tulis alasan minimal 10 karakter\./);
assert.match((await reason().getAttribute('class')) ?? '', /\berr\b/, 'isian berbingkai merah');
await reason().fill('terlalu');
await next();
assert.match(page.url(), /kejadian$/, 'alasan < 10 karakter tetap ditahan');
await sevCard().scrollIntoViewIfNeeded();
await shot('galat-alasan');

// ---- 4. Kembali ke Tinggi: alasan hilang dan dibuang, tag Otomatis ----
await chip('Tinggi').click(); await wait(200);
assert.equal(await reason().count(), 0, 'isian alasan hilang');
assert.match(await sevCard().innerText(), /Tinggi\nOtomatis/);
const dr = await page.evaluate(() => JSON.parse(localStorage.getItem('perisai-insiden-demo/draft/v1') ?? '{}'));
assert.equal(dr.state?.draft?.severityReason ?? '', '', 'teks alasan dibuang');

// ---- Saran berubah setelah pelapor memilih: pilihan dipertahankan; bila sama dengan saran baru → kembali ke saran ----
await openChips(); await chip('Rendah').click(); await wait(150);
await reason().fill(REASON);
await page.getByRole('radiogroup', { name: 'Dampak operasional' }).getByRole('radio', { name: 'Terganggu sebagian' }).click(); await wait(200);
c = await sevCard().innerText();
assert.match(c, /Rendah\nDipilih pelapor/, 'pilihan pelapor dipertahankan');
assert.match(c, /Saran sistem: Sedang/, 'saran sistem ikut diperbarui');
await chip('Sedang').click(); await wait(200);
assert.equal(await reason().count(), 0);
assert.match(await sevCard().innerText(), /Sedang\nOtomatis/);

// ---- 5. Saran Sedang: pilih Tinggi → banner muncul; pilih Rendah → tanpa banner ----
await openChips(); await chip('Rendah').click(); await wait(150);
assert.ok(!(await sevCard().innerText()).includes('SKK Migas langsung diberi tahu'), 'Sedang → Rendah: tanpa banner');
await chip('Tinggi').click(); await wait(150);
c = await sevCard().innerText();
assert.match(c, /SKK Migas langsung diberi tahu/);
assert.ok(!c.includes('Karena saran sistem'), 'banner karena pilihan pelapor');
await reason().fill(REASON);

// ---- 8. Simpan draf lalu buka lagi: level pilihan dan alasan kembali ----
await btn('Simpan draf').click(); await wait(400);
const draftNo = await page.evaluate(() => JSON.parse(localStorage.getItem('perisai-insiden-demo/draft/v1') ?? '{}').state?.draft?.no);
assert.ok(draftNo, 'draf bernomor');
const saved = await page.evaluate(([k, n]) => JSON.parse(localStorage.getItem(k)!).state.incidents.find((i: { no: string }) => i.no === n), [STORE, draftNo]);
assert.equal(saved.status, 'draf');
assert.equal(saved.detail.reporterSeverity, 'tinggi');
assert.equal(saved.detail.severityReason, REASON);
await page.reload(); await wait(800);
c = await sevCard().innerText();
assert.match(c, /Tinggi\nDipilih pelapor/);
assert.match(c, /Saran sistem: Sedang/);
assert.equal(await reason().inputValue(), REASON, 'alasan kembali');

// ---- 7. Ringkasan, modal Ajukan, Detail, Riwayat ----
await next(); await next();
assert.match(page.url(), /ringkasan$/);
const ring = await text();
assert.match(ring, /Tinggi · dipilih pelapor \(saran sistem Sedang\)/);
assert.ok(ring.includes('Alasan: ' + REASON));
await page.getByText('Tinggi · dipilih pelapor (saran sistem Sedang)').scrollIntoViewIfNeeded();
await shot('ringkasan');
await btn('Ajukan').click(); await wait(400);
const dlg = await page.getByRole('dialog').innerText();
assert.match(dlg, /Tinggi · dipilih pelapor \(saran sistem Sedang\)/);
assert.ok(dlg.includes('Alasan: ' + REASON));
assert.match(dlg, /SKK Migas langsung diberi tahu karena keparahan Tinggi/);
await shot('modal-ajukan');
await page.getByRole('dialog').getByRole('button', { name: 'Ajukan laporan' }).click(); await wait(800);
assert.match(page.url(), new RegExp(`/insiden/${draftNo}$`));
const det = await text();
assert.match(det, /Keparahan dipilih pelapor: Tinggi · saran sistem Sedang/);
assert.ok(det.includes('Alasan: ' + REASON));
assert.match(det, /dipilih pelapor · belum diperiksa/);
await shot('detail', true);
const inc = await page.evaluate(([k, n]) => JSON.parse(localStorage.getItem(k)!).state.incidents.find((i: { no: string }) => i.no === n), [STORE, draftNo]);
assert.ok(inc.timeline.some((e: { text: string }) => e.text.startsWith('Keparahan dipilih pelapor: Tinggi (saran sistem Sedang).')), 'Riwayat mencatat pilihan pelapor');
assert.equal(inc.skkNotified, true);

// ---- Periksa Pejabat + dialog Setujui ----
await asRole('Pejabat Berwenang KKKS');
await page.goto(BASE + `/insiden/${draftNo}/review`); await wait(900);
const rv = await text();
assert.match(rv, /Keparahan dipilih pelapor: Tinggi · saran sistem Sedang/);
assert.ok(rv.includes('Alasan: ' + REASON));
await shot('periksa-pejabat', true);
await btn('Setujui').click(); await wait(400);
const ap = await page.getByRole('dialog').innerText();
assert.match(ap, /Tinggi\s*Saran sistem: Sedang/, 'bawaan = pilihan pelapor, saran di sampingnya');
await shot('setujui-pejabat');
await page.keyboard.press('Escape'); await wait(200);

// ---- 6. ADJ-07: semua dampak Belum diketahui ----
await asRole('Pelapor KKKS');
await page.evaluate(() => localStorage.removeItem('perisai-insiden-demo/draft/v1'));
await page.goto(BASE + '/insiden/baru/kejadian'); await wait(700);
await page.getByRole('group', { name: 'Yang terdampak' }).getByRole('button', { name: /Properti atau operasi/ }).click(); await wait(150);
await page.getByRole('radiogroup', { name: 'Dampak operasional' }).getByRole('radio', { name: 'Belum diketahui' }).click(); await wait(150);
c = await sevCard().innerText();
assert.match(c, /Belum bisa disarankan/);
assert.match(c, /Wajib dipilih/);
assert.equal(await btn('Pilih level lain').count(), 0);
assert.ok(!(await page.getByRole('radiogroup', { name: 'Keparahan awal' }).innerText()).includes('· saran'), 'tanpa penanda saran');
await chip('Rendah').click(); await wait(150);
assert.match(await sevCard().innerText(), /Rendah\nDipilih pelapor/);
assert.equal(await reason().count(), 0, 'ADJ-07 tanpa isian alasan');

// ---- Asisten: pertanyaan bukan isian ----
await page.evaluate(() => localStorage.removeItem('perisai-insiden-demo/draft/v1'));
await page.goto(BASE + '/insiden/baru/temuan'); await wait(600);
await page.getByRole('textbox', { name: 'Ceritakan kejadian' }).fill(STORY);
await btn('Kirim').click();
await page.getByRole('button', { name: /Pakai semua yang tersisa/ }).waitFor({ timeout: 8000 });
await page.getByRole('textbox', { name: 'Ceritakan kejadian' }).fill('apa dampak keamanannya kira-kira?');
await btn('Kirim').click(); await wait(600);
const cp = await text();
assert.ok(!cp.includes('Saya belum menemukan isian baru'), 'bukan jawaban "belum menemukan isian baru"');
assert.match(cp, /Dampak keamanan adalah akibat kejadian ini terhadap pengamanan/);
assert.match(cp, /Mau saya isikan 'Kabel pompa dipotong sehingga operasi sumur berhenti'\?/);
await shot('asisten-pertanyaan');
await page.getByRole('textbox', { name: 'Ceritakan kejadian' }).fill('levelnya sebaiknya apa?');
await btn('Kirim').click(); await wait(500);
assert.match(await text(), /Level disarankan sistem dari dampak yang Anda isi\. Anda bisa memilih level lain lewat 'Pilih level lain' dengan alasan\./);

assert.deepEqual(errs, [], 'console bersih');
console.log('\nE2E Keparahan pelapor OK');
await b.close();
