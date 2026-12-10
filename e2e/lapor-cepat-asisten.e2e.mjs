// e2e Asisten Lapor cepat membaca cerita dengan benar (prompt 3 Des): cerita contoh di Lapor cepat dan form web menghasilkan isian
// yang sama (satu pengurai); waktu dari cerita bertanda "Dari cerita"; pertanyaan pertama titik lokasi, bukan waktu; label Demo
// tidak menutupi thumbnail di 375 px. Jalankan dev server (npx vite --port 5173), lalu: node e2e/lapor-cepat-asisten.e2e.mjs
// Screenshot ke e2e/out/lapor-cepat-asisten-*.png.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { chromium } from 'playwright-core';

const BASE = process.env.E2E_URL ?? 'http://localhost:5173';
const OUT = 'e2e/out';
fs.mkdirSync(OUT, { recursive: true });
const STORE = 'perisai-insiden-demo/draft/v1';
const STORY = 'Jam 1 malam tadi kabel pompa di sumur ADR-07 dipotong orang tak dikenal. Pompa mati sekitar 6 jam, perkiraan kerugian 18,5 juta. Petugas BUJP sudah mengamankan lokasi dan lapor ke Polsek.';

const b = await chromium.launch({ executablePath: process.env.CHROME_PATH ?? 'C:/Program Files/Google/Chrome/Application/chrome.exe' });
const page = await b.newContext({ viewport: { width: 375, height: 812 }, isMobile: true, hasTouch: true }).then((c) => c.newPage());
const errs = [];
page.on('pageerror', (e) => errs.push('pageerror ' + e.message));
page.on('console', (m) => { if (m.type() === 'error' && !/Failed to load resource|React Router Future|tile\.openstreetmap/.test(m.text())) errs.push(m.text().slice(0, 200)); });
const wait = (ms) => page.waitForTimeout(ms);
const shot = (name, full = false) => page.screenshot({ path: `${OUT}/lapor-cepat-asisten-${name}.png`, fullPage: full });
const lastAi = () => page.locator('.cp-th .cp-b').last().innerText();
const draft = () => page.evaluate((k) => JSON.parse(localStorage.getItem(k) ?? '{}').state?.draft ?? {}, STORE);

// data contoh bersih, Budi, Lapor cepat
await page.goto(BASE + '/insiden?demo=contoh'); await wait(400);
await page.evaluate(() => { localStorage.clear(); sessionStorage.clear(); localStorage.setItem('perisai-insiden-demo/mode/v1', 'contoh'); localStorage.setItem('perisai-insiden-demo/lc-kamera-contoh', '1'); });
await page.goto(BASE + '/insiden'); await wait(600);
await page.getByRole('button', { name: 'Buat laporan' }).click();
await page.getByRole('dialog', { name: 'Buat laporan' }).getByRole('button', { name: 'Lanjut' }).click(); await wait(400);
// lewati panduan bila tampil
for (let k = 0; k < 4 && /panduan/.test(page.url()); k++) { const nx = page.getByRole('link', { name: 'Berikutnya' }); if (await nx.count()) await nx.click(); else await page.getByRole('button', { name: 'Mulai' }).click(); await wait(300); }
assert.match(page.url(), /kamera$/);
// satu foto contoh lewat galeri supaya strip thumbnail tampil (R6)
await page.setInputFiles('[data-testid="lc-gallery"]', [{ name: 'IMG_7001.webp', mimeType: 'image/webp', buffer: fs.readFileSync('public/dummy-foto/kabel.webp') }]).catch(() => {});
await wait(2500);
await page.getByRole('link', { name: /Ceritakan kejadian|Lapor tanpa foto/ }).first().click(); await wait(500);
assert.match(page.url(), /lapor-cepat\/cerita$/);
// R6: tombol Demo tidak menutupi thumbnail pertama
assert.equal(await page.getByRole('button', { name: 'Peran demo' }).count(), 0, 'label Demo disembunyikan di layar Cerita');
await page.getByRole('textbox', { name: 'Ceritakan kejadian' }).fill(STORY);
await page.getByRole('button', { name: 'Kirim' }).click(); await wait(1600);

// R5: ringkasan isian
const sum = (await page.locator('.cp-th .cp-b').filter({ hasText: 'Saya isi' }).first().innerText()).replace(/\s+/g, ' ');
console.log('·', sum);
assert.match(sum, /Ini insiden · Pencurian kabel pompa sumur ADR-07\./);
assert.match(sum, /Waktu: \d+ \w+ 2026, 01:00 WIB · dari cerita, perlu dicek/);
assert.match(sum, /Operasi: berhenti sekitar 6 jam/);
assert.match(sum, /Kerugian: Rp18,5 jt \(perkiraan\)/);
assert.match(sum, /Sudah menangani: BUJP · lapor ke Polsek/);
assert.match(sum, /Status: belum selesai/);
assert.ok(!(await page.locator('.cp-th').innerText()).includes('Kapan kejadiannya?'), 'tidak bertanya waktu');
// R4: pertanyaan pertama titik lokasi
assert.equal(await lastAi(), 'Cerita menyebut Sumur ADR-07. Pilih titiknya di peta supaya wilayah kerjanya tepat.');
await shot('ringkasan-isian', true);
const d = await draft();
assert.equal(d.title, 'Pencurian kabel pompa sumur ADR-07');
assert.equal(d.category, 'Pencurian');
assert.equal(d.time, '01:00');
assert.deepEqual(d.fromStory, ['time']);
assert.equal(d.ops, 'berhenti');
assert.equal(d.opsHours, 6);
assert.equal(d.lossIdr, 18_500_000);
assert.deepEqual(d.handledBy, ['bujp']);
assert.equal(d.statusAwal, 'belum');
assert.ok(d.date + 'T' + d.time <= '2026-12-31', 'waktu terbaca');

await page.locator('.cp-qr button', { hasText: 'Pilih di peta' }).first().click(); await wait(1600);
await shot('setelah-lokasi');
await page.getByRole('link', { name: 'Ke ringkasan' }).click().catch(() => {}); await wait(600);
if (!/ringkasan/.test(page.url())) { await page.goto(BASE + '/insiden/baru/ringkasan'); await wait(600); }
const rt = await page.locator('body').innerText();
assert.match(rt, /Waktu kejadian\s*Dari cerita/);
await shot('ringkasan-laporan', true);

// R1: cerita yang sama di form web → nilai yang sama
const mobileVals = { title: d.title, category: d.category, date: d.date, time: d.time, ops: d.ops, opsHours: d.opsHours, lossIdr: d.lossIdr, statusAwal: d.statusAwal };
await page.setViewportSize({ width: 1440, height: 960 });
await page.evaluate((k) => localStorage.removeItem(k), STORE);
await page.goto(BASE + '/insiden/baru/temuan'); await wait(800);
await page.getByRole('textbox', { name: 'Ceritakan kejadian' }).fill(STORY);
await page.getByRole('button', { name: 'Kirim', exact: true }).click();
await page.getByRole('button', { name: /Pakai semua yang tersisa/ }).waitFor({ timeout: 8000 });
await page.getByRole('button', { name: /Pakai semua yang tersisa/ }).click(); await wait(400);
const w = await draft();
const webVals = { title: w.title, category: w.category, date: w.date, time: w.time, ops: w.ops, opsHours: w.opsHours, lossIdr: w.lossIdr, statusAwal: w.statusAwal };
console.log('· web', JSON.stringify(webVals));
assert.deepEqual(webVals, mobileVals, 'satu pengurai: nilai web = Lapor cepat');
await shot('form-web');

assert.deepEqual(errs, [], 'console bersih');
console.log('\nE2E Asisten Lapor cepat OK');
await b.close();
