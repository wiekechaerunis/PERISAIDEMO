// e2e Peta Dashboard tanpa Aceh daratan (BPMA; PRD INS-10 Tabel P-1, KD-ANI-05), 11 Des. Hendra (SKK), 1366 × 900.
// Jalankan dev server (npx vite --port 5173), lalu: node e2e/peta-aceh.e2e.mjs  (E2E_URL untuk port lain)
// Screenshot: e2e/out/demo/peta-nasional.png, e2e/out/demo/peta-sumbagut.png
import { chromium } from 'playwright-core';
import fs from 'node:fs';
import assert from 'node:assert/strict';

const BASE = process.env.E2E_URL ?? 'http://localhost:5173';
const CHROME = process.env.CHROME_PATH ?? 'C:/Program Files/Google/Chrome/Application/chrome.exe';
const OUT = 'e2e/out/demo';
fs.mkdirSync(OUT, { recursive: true });

const browser = await chromium.launch({ executablePath: CHROME, headless: true });
const page = await (await browser.newContext({ viewport: { width: 1366, height: 900 }, deviceScaleFactor: 1 })).newPage();
const errors = [];
page.on('console', (m) => { if (m.type() === 'error' && !/Failed to load resource|React Router Future/.test(m.text())) errors.push(m.text().slice(0, 200)); });
page.on('pageerror', (e) => errors.push('pageerror ' + e.message));
const step = (t) => console.log('  ✓ ' + t);
const wait = (ms) => page.waitForTimeout(ms);
const num = (s) => Number(String(s).replace(/\./g, '').match(/\d+/)?.[0] ?? NaN);

console.log('e2e · Peta Dashboard tanpa Aceh (BPMA)');
await page.goto(BASE + '/analitik'); await wait(400);
await page.evaluate(() => localStorage.clear());
await page.goto(BASE + '/analitik'); await wait(600);
await page.getByRole('button', { name: /^Menu akun/ }).click();
await page.getByRole('menu').getByText('Pengawas SKK', { exact: true }).first().click();
await wait(1500);

// aset: reg-sbu.svg tanpa path Aceh (versi desain, sha256 7e6137f2…)
const svg = await page.evaluate(async () => (await fetch('/peta/reg-sbu.svg')).text());
assert.ok(!svg.includes('M49,24.6'), 'reg-sbu.svg masih memuat daratan Aceh');
assert.equal((svg.match(/<path/g) ?? []).length, 4);
assert.equal(await page.locator('img[src="/peta/reg-lines.svg"]').count(), 1, 'garis batas wilayah tetap ada');
step('reg-sbu.svg versi desain (4 path, tanpa daratan Aceh); garis batas wilayah tetap');

// kartu wilayah: Sumbagut 3 WK; KPI Insiden = jumlah enam kartu
const cards = await page.locator('.db-wcard').evaluateAll((els) => els.map((e) => e.innerText.split('\n').map((x) => x.trim()).filter(Boolean)));
assert.equal(cards.length, 6, 'enam kartu wilayah');
const sbu = cards.find((c) => c[0] === 'Sumbagut');
assert.match(sbu.join(' | '), /3 WK · kerugian US\$\d+( rb)?/);
const nSbu = num(sbu[1]);
const total = cards.reduce((x, c) => x + (Number.isFinite(num(c[1])) ? num(c[1]) : 0), 0);
const kpi = num((await page.locator('.db-k5 > *').first().innerText()).split('\n').map((x) => x.trim()).filter(Boolean)[1]);
assert.equal(kpi, total, `KPI Insiden ${kpi} ≠ jumlah kartu ${total}`);
assert.ok(!/Serambi|Aceh Timur/.test(await page.locator('main').innerText()), 'tidak ada sisa Serambi/Aceh Timur');
await page.screenshot({ path: `${OUT}/peta-nasional.png`, fullPage: true });
step(`kartu Sumbagut "${sbu.slice(1).join(' · ')}"; KPI Insiden ${kpi} = jumlah 6 kartu`);

// zoom Sumbagut: 3 lingkaran WK, tanpa label/lingkaran Aceh; Tabel insiden ikut cakupan Sumbagut
await page.locator('.db-wcard', { hasText: 'Sumbagut' }).click();
await wait(1400);
const circles = await page.locator('.db-cntc').count();
const labels = await page.locator('.db-lbl').evaluateAll((els) => els.map((e) => e.innerText.replace(/\s+/g, ' ').trim()));
assert.equal(circles, 3, 'zoom Sumbagut: 3 lingkaran WK, dapat ' + circles);
for (const wk of ['WK Deli Hilir', 'WK Lintas Utara', 'WK Lintas Selatan']) assert.ok(labels.some((l) => l.includes(wk)), 'label ' + wk);
assert.ok(!labels.some((l) => /Aceh|Serambi/.test(l)), 'label Aceh masih ada: ' + labels.join(' / '));
const tabel = await page.locator('section', { has: page.getByRole('heading', { name: 'Tabel insiden' }) }).innerText();
// baris Total tabel: "Total\t{n}\t100%\t…"
const totalRow = tabel.split('\n').map((x) => x.trim()).find((x) => /^Total\t/.test(x));
assert.ok(totalRow, 'baris Total di Tabel insiden');
const tTotal = num(totalRow.split('\t')[1]);
assert.equal(tTotal, nSbu, `Tabel insiden Sumbagut ${tTotal} ≠ kartu Sumbagut ${nSbu}`);
await page.screenshot({ path: `${OUT}/peta-sumbagut.png`, fullPage: true });
step(`zoom Sumbagut: 3 lingkaran (Deli Hilir, Lintas Utara, Lintas Selatan), tanpa Aceh; Tabel insiden Total ${nSbu} = kartu`);

assert.deepEqual(errors, [], 'console bersih');
step('console bersih');
await browser.close();
console.log('E2E peta tanpa Aceh OK');
