// e2e Panel "Insiden di lokasi ini": tag Keadaan, warna titik = Keadaan, tab Membaik (prompt 11 Des; board Dashboard 11 Des), 1366 px.
// Jalankan dev server, lalu: E2E_URL=http://localhost:5173 node e2e/panel-keadaan-11des.e2e.mjs
// Screenshot: e2e/out/demo/panel-titik-keadaan.png, peta-titik-keadaan.png, membaik-*.png
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { chromium } from 'playwright-core';

const BASE = process.env.E2E_URL ?? 'http://localhost:5173';
const OUT = 'e2e/out/demo';
fs.mkdirSync(OUT, { recursive: true });
const b = await chromium.launch({ executablePath: process.env.CHROME_PATH ?? 'C:/Program Files/Google/Chrome/Application/chrome.exe' });
const page = await (await b.newContext({ viewport: { width: 1366, height: 900 } })).newPage();
const errs = [];
page.on('pageerror', (e) => errs.push('pageerror ' + e.message));
page.on('console', (m) => { if (m.type() === 'error' && !/Failed to load resource|React Router Future/.test(m.text())) errs.push(m.text().slice(0, 200)); });
const wait = (ms) => page.waitForTimeout(ms);
const step = (t) => console.log('  ✓ ' + t);
const asRole = async (n) => { await page.getByRole('button', { name: /^Menu akun/ }).click(); await page.getByRole('menuitemradio', { name: new RegExp(n) }).click(); await wait(500); };
const dash = async () => { await page.goto(BASE + '/analitik'); await wait(1500); };
const openPanel = async () => { const btn = page.locator('.db-sumbtn'); if (await btn.count()) { await btn.click(); await wait(400); } };
const zoomTo = async (label) => {
  await page.locator('.db-wcard', { hasText: 'Sumbagsel' }).click(); await wait(900);
  const cell = page.locator(`.db-heat[aria-label*="${label}"]`).first();
  if (!(await cell.count())) return false;
  await cell.click(); await wait(1000); await openPanel();
  return true;
};
console.log('e2e · Panel titik Keadaan 11 Des');

await page.goto(BASE + '/insiden'); await page.evaluate(() => { localStorage.clear(); sessionStorage.clear(); }); await page.goto(BASE + '/insiden?demo=contoh'); await wait(800);
await asRole('Hendra Wijaya');

// 1. WK merah: baris teratas bertag Darurat/Krisis outline merah di samping tag keparahan
await dash();
assert.ok(await zoomTo('Krisis/Darurat'), 'ada WK merah di Sumbagsel');
const first = page.locator('.pn-inc').first();
const kdTag = first.locator('.db-kd');
assert.equal(await kdTag.count(), 1, 'baris teratas punya tag keadaan');
assert.match(await kdTag.innerText(), /Darurat|Krisis/);
assert.equal(await kdTag.getAttribute('title'), 'Keadaan aktif, penentu warna WK di peta');
assert.ok(await first.locator('.db-sev:not(.db-kd)').count(), 'tag keparahan tetap ada');
assert.match(await page.locator('.db-panel').innerText(), /Yang sedang dalam keadaan Mendesak, Darurat, atau Krisis di atas, lalu dari level tertinggi\./);
await page.locator('.db-mapc').screenshot({ path: `${OUT}/panel-titik-keadaan.png` });
step('WK merah: baris teratas bertag ' + (await kdTag.innerText()).trim() + ' + keparahan; teks kaki baru');

// 2. Titik: merah berdenyut, abu (masih ditangani), hijau (ditutup); tanpa warna keparahan
const kinds = await page.locator('.db-pt').evaluateAll((els) => els.map((e) => [e.dataset.kind, getComputedStyle(e).backgroundColor, getComputedStyle(e).animationName]));
const has = (k) => kinds.some((x) => x[0] === k);
assert.ok(has('m') && has('o') && has('c'), 'titik merah, abu, dan hijau ada: ' + JSON.stringify([...new Set(kinds.map((x) => x[0]))]));
assert.ok(kinds.filter((x) => x[0] === 'm').every((x) => x[2] === 'dbpulse'), 'titik merah berdenyut');
assert.equal(kinds.filter((x) => !['m', 'k', 'o', 'c'].includes(x[0])).length, 0, 'setiap titik punya jenis keadaan');
const colors = [...new Set(kinds.map((x) => x[1]))];
assert.ok(colors.length <= 4, 'paling banyak 4 warna titik: ' + colors.join(' | '));
// hover titik merah: tooltip memuat keparahan dan tag Darurat/Krisis outline
const red = page.locator('.db-pt[data-kind="m"]').first();
await red.hover(); await wait(300);
const card = page.locator('.db-card');
assert.ok(await card.locator('.db-sev[title="Tingkat keparahan"]').count(), 'tooltip memuat tag keparahan');
assert.match(await card.locator('.db-kd').innerText(), /Darurat|Krisis/);
await page.mouse.move(5, 5); await wait(200);
// legenda di level titik
await page.getByRole('button', { name: 'Legenda' }).click(); await wait(200);
assert.match(await page.locator('.db-leg').innerText(), /Titik insiden[\s\S]*Darurat\/Krisis berlangsung[\s\S]*Mendesak berlangsung[\s\S]*Masih ditangani[\s\S]*Ditutup[\s\S]*Tingkat keparahan tampil di tooltip titik dan daftar insiden\./);
await page.locator('.db-mapc').screenshot({ path: `${OUT}/peta-titik-keadaan.png` });
step(`titik: ${kinds.length} (merah ${kinds.filter((x) => x[0] === 'm').length} berdenyut, abu, hijau); tooltip + legenda "Titik insiden"`);

// 3. WK kuning: tag Mendesak, atau tanpa tag; tidak ada Darurat/Krisis
await dash();
if (await zoomTo('Waspada')) {
  const tags = await page.locator('.pn-inc .db-kd:not(.none):not(.past)').allInnerTexts();
  assert.ok(tags.every((t) => /Mendesak/.test(t)), 'WK kuning hanya tag Mendesak: ' + tags.join(','));
  step('WK kuning: tag ' + (tags.length ? tags.map((t) => t.trim()).join(', ') : 'tidak ada (kuning karena lewat tenggat/insiden baru)'));
}

// 4. Insiden Ditutup tidak pernah bertag keadaan (semua WK di Sumbagsel)
await dash();
await page.locator('.db-wcard', { hasText: 'Sumbagsel' }).click(); await wait(900);
const cells = await page.locator('.db-heat').count();
for (let i = 0; i < cells; i++) {
  await page.locator('.db-heat').nth(i).click(); await wait(700); await openPanel();
  const rows = await page.locator('.pn-inc').evaluateAll((els) => els.map((e) => [e.innerText.includes('Ditutup'), !!e.querySelector('.db-kd:not(.none):not(.past)'), !!e.querySelector('.db-kd')]));
  assert.ok(rows.every(([closed, kd]) => !(closed && kd)), 'insiden Ditutup bertag keadaan aktif');
  // setiap insiden punya dua status: keparahan + keadaan (aktif, "… · berakhir", atau "Tanpa keadaan")
  assert.ok(rows.every((r) => r[2]), 'setiap insiden punya tag keadaan (aktif, berakhir, atau Tanpa keadaan)');
  await page.goBack().catch(() => {}); await dash(); await page.locator('.db-wcard', { hasText: 'Sumbagsel' }).click(); await wait(700);
}
step(`insiden Ditutup tanpa tag keadaan di ${cells} WK Sumbagsel`);

// 5. Membaik: Andi mengakhiri Darurat INS-SEN-2026-0013 → titik abu, WK turun, muncul di tab Membaik
await asRole('Andi Pratama');
await dash();
await page.getByRole('radio', { name: /^Membaik · / }).click(); await wait(300);
const before = await page.locator('.db-attc').innerText();
await page.locator('.db-attc').screenshot({ path: `${OUT}/membaik-sebelum.png` });
await page.goto(BASE + '/insiden/INS-SEN-2026-0013'); await wait(1200);
await page.getByRole('button', { name: 'Akhiri keadaan' }).first().click(); await wait(400);
await page.getByLabel('Keterangan keadaan berakhir').fill('Massa membubarkan diri setelah mediasi dengan Polsek; akses SP-3 dibuka.');
await page.getByRole('dialog').getByRole('button', { name: 'Akhiri keadaan' }).click(); await wait(800);
await dash();
await page.getByRole('radio', { name: /^Membaik · / }).click(); await wait(300);
const after = await page.locator('.db-attc').innerText();
assert.match(after, /INS-SEN-2026-0013 · Darurat berakhir/);
assert.notEqual(before, after);
await page.locator('.db-attc').screenshot({ path: `${OUT}/membaik-sesudah.png` });
await page.getByRole('radio', { name: /^Perlu perhatian · / }).click(); await wait(200);
assert.doesNotMatch(await page.locator('.db-attc').innerText(), /INS-SEN-2026-0013 · Darurat sejak/);
step('Andi mengakhiri Darurat 0013 → muncul "INS-SEN-2026-0013 · Darurat berakhir" di Membaik, hilang dari Perlu perhatian');
// titik 0013 di WK-nya sekarang abu; WK tidak merah lagi karena 0013
await page.goto(BASE + '/insiden'); await asRole('Hendra Wijaya'); await dash();
await page.locator('.db-wcard', { hasText: 'Sumbagsel' }).click(); await wait(900);
const stillRed = await page.locator('.db-heat[aria-label*="Krisis/Darurat"]').count();
step(`WK berwarna Krisis/Darurat di Sumbagsel sesudah: ${stillRed}`);

const hs = await page.evaluate(() => [document.documentElement.scrollWidth, document.documentElement.clientWidth]);
assert.ok(hs[0] <= hs[1], 'tanpa scroll horizontal');
assert.deepEqual(errs, [], 'console bersih');
step('console bersih, tanpa scroll horizontal');
await b.close();
console.log('E2E panel titik Keadaan 11 Des OK');
