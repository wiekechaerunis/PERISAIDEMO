// e2e P4-2 Asisten membaca dokumen (mock): PDF dibaca jadi saran + lampiran; dokumen bersandi tanpa saran; .xlsx ditolak.
// Jalankan dev server (npx vite --port 5173), lalu: node e2e/asisten-dokumen.e2e.mjs
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { chromium } from 'playwright-core';

const BASE = process.env.E2E_URL ?? 'http://localhost:5173';
fs.mkdirSync('e2e/out', { recursive: true });
const b = await chromium.launch({ executablePath: process.env.CHROME_PATH ?? 'C:/Program Files/Google/Chrome/Application/chrome.exe' });
const page = await b.newContext({ viewport: { width: 1440, height: 960 } }).then((c) => c.newPage());
const errs = [];
page.on('pageerror', (e) => errs.push('pageerror ' + e.message));
page.on('console', (m) => { if (m.type() === 'error' && !/Failed to load resource|React Router Future|tile\.openstreetmap/.test(m.text())) errs.push(m.text().slice(0, 200)); });
const wait = (ms) => page.waitForTimeout(ms);
const thread = () => page.locator('body').innerText();

await page.goto(BASE + '/insiden'); await wait(300);
await page.evaluate(() => { localStorage.clear(); localStorage.setItem('perisai-insiden-demo/mode/v1', 'contoh'); });
await page.goto(BASE + '/insiden/baru/temuan'); await wait(900);

const pdf = fs.readFileSync('public/contoh/laporan-polsek.pdf');
await page.setInputFiles('[data-testid="cp-doc"]', [{ name: 'laporan-xlsx.xlsx', mimeType: 'application/vnd.ms-excel', buffer: pdf }]); await wait(400);
assert.match(await thread(), /File \.xlsx belum bisa dibaca\. Unggah PDF atau DOCX\./);
await page.setInputFiles('[data-testid="cp-doc"]', [{ name: 'laporan-sandi.pdf', mimeType: 'application/pdf', buffer: pdf }]); await wait(800);
assert.match(await thread(), /dilindungi sandi/);
await page.setInputFiles('[data-testid="cp-doc"]', [{ name: 'laporan-polsek.pdf', mimeType: 'application/pdf', buffer: pdf }]); await wait(2500);
const t = await thread();
assert.match(t, /Terunggah → Teks dibaca hal\. 1–2 → Menyamarkan nama dan nomor identitas → Menyusun saran/);
assert.match(t, /dari dokumen · hal\. 1/);
assert.ok(!/\b\d{16}\b/.test(t), 'tanpa NIK');
await page.screenshot({ path: 'e2e/out/asisten-dokumen.png', fullPage: true });
const att = await page.evaluate(() => JSON.parse(localStorage.getItem('perisai-insiden-demo/draft/v1') ?? '{}').state?.draft?.attachments?.map((a) => a.name) ?? []);
assert.ok(att.includes('laporan-polsek.pdf'), 'dokumen jadi lampiran: ' + att.join(','));
assert.deepEqual(errs, [], 'console bersih');
console.log('E2E Asisten dokumen OK');
await b.close();
