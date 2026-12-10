// Paritas 10 Des · cek scroll horizontal di 1366 × 900 untuk semua rute di Kriteria terima, plus screenshot per rute dan persona.
// Jalankan dev server (npx vite --port 5173), lalu: node e2e/paritas-scroll.e2e.mjs. Screenshot ke e2e/out/paritas/{rute}-{persona}.png.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { chromium } from 'playwright-core';

const BASE = process.env.E2E_URL ?? 'http://localhost:5173';
const OUT = 'e2e/out/paritas';
fs.mkdirSync(OUT, { recursive: true });
const LBL = { budi: 'Pelapor KKKS', sari: 'Pejabat Berwenang KKKS', hendra: 'Pengawas SKK', andi: 'Koordinator Security', rudi: 'Teknisi pengamanan', rina: 'Admin SKK' };
const ROUTES = [
  ['analitik', '/analitik', ['hendra', 'budi']],
  ['konfigurasi', '/konfigurasi', ['rina']],
  ['konfigurasi-matriks', '/konfigurasi/matriks-keparahan', ['rina']],
  ['konfigurasi-pemeriksaan', '/konfigurasi/pemeriksaan-laporan', ['rina']],
  ['konfigurasi-waktu', '/konfigurasi/waktu-penanganan', ['rina']],
  ['konfigurasi-kategori', '/konfigurasi/kategori-insiden', ['rina']],
  ['konfigurasi-penyebab', '/konfigurasi/penyebab-insiden', ['rina']],
  ['tl', '/tindak-lanjut', ['rudi', 'andi', 'sari', 'hendra']],
  ['tl-0030', '/tindak-lanjut/TL-SEN-2026-0030', ['rudi']],
  ['tl-0043', '/tindak-lanjut/TL-SEN-2026-0043', ['andi']],
  ['tl-0038', '/tindak-lanjut/TL-SEN-2026-0038', ['hendra']],
  ['insiden', '/insiden', ['budi', 'sari', 'hendra']],
  ['form-1', '/insiden/baru/temuan', ['budi']],
  ['form-2', '/insiden/baru/kejadian', ['budi']],
  ['form-3', '/insiden/baru/lampiran', ['budi']],
  ['form-4', '/insiden/baru/ringkasan', ['budi']],
  ['tangani-0002', '/insiden/INS-SEN-2026-0002/tangani', ['budi']],
  ['tugas', '/tugas', ['andi', 'sari', 'rudi']],
];

const b = await chromium.launch({ executablePath: process.env.CHROME_PATH ?? 'C:/Program Files/Google/Chrome/Application/chrome.exe' });
const ctx = await b.newContext({ viewport: { width: 1366, height: 900 }, deviceScaleFactor: 1 });
const page = await ctx.newPage();
const errs = [];
page.on('pageerror', (e) => errs.push('pageerror ' + e.message));
page.on('console', (m) => { if (m.type() === 'error' && !/Failed to load resource|React Router Future|tile\.openstreetmap/.test(m.text())) errs.push(page.url() + ' · ' + m.text().slice(0, 160)); });
const wait = (ms) => page.waitForTimeout(ms);
const asRole = async (who) => {
  await page.goto(BASE + '/insiden'); await wait(400);
  await page.getByRole('button', { name: /^Menu akun/ }).click();
  await page.getByRole('menu').getByText(LBL[who], { exact: true }).first().click();
  await wait(200);
};

await page.goto(BASE + '/insiden'); await wait(300);
await page.evaluate(() => { localStorage.clear(); sessionStorage.clear(); localStorage.setItem('perisai-insiden-demo/mode/v1', 'contoh'); });
const bad = [];
let cur = '';
for (const [name, url, people] of ROUTES) {
  for (const who of people) {
    if (who !== cur) { await asRole(who); cur = who; }
    await page.goto(BASE + url); await wait(900);
    const m = await page.evaluate(() => ({ sw: document.documentElement.scrollWidth, cw: document.documentElement.clientWidth }));
    const ok = m.sw <= m.cw;
    console.log(`${ok ? '✓' : '✗'} ${name} · ${who} · scrollWidth ${m.sw} / ${m.cw}`);
    if (!ok) bad.push(`${name}-${who} (+${m.sw - m.cw}px)`);
    await page.screenshot({ path: `${OUT}/${name}-${who}.png`, fullPage: true });
  }
}
assert.deepEqual(bad, [], 'scroll horizontal: ' + bad.join(', '));
assert.deepEqual(errs, [], 'console bersih');
console.log('\nE2E paritas scroll OK');
await b.close();
