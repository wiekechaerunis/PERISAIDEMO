// e2e penyesuaian Dashboard insiden ke board 3 Des 2026 (kriteria terima prompt "Penyesuaian Dashboard insiden di perisaidemo").
// Jalankan dev server dulu (npx vite --port 5200), lalu: node e2e/dashboard-3des.e2e.mjs
// Memakai playwright-core + Chrome terpasang. Env: E2E_URL, CHROME_PATH. Screenshot 1366 px ke e2e/out/dashboard-*.png.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { chromium } from 'playwright-core';

const BASE = process.env.E2E_URL ?? 'http://localhost:5200';
const OUT = 'e2e/out';
const STORE = 'perisai-insiden-demo/insiden/v3';
fs.mkdirSync(OUT, { recursive: true });
const b = await chromium.launch({ executablePath: process.env.CHROME_PATH ?? 'C:/Program Files/Google/Chrome/Application/chrome.exe' });
const page = await b.newPage({ viewport: { width: 1366, height: 900 }, deviceScaleFactor: 1 });
const errs = [];
page.on('pageerror', (e) => errs.push('pageerror ' + e.message));
page.on('console', (m) => { if (m.type() === 'error' && !/Failed to load resource|React Router Future/.test(m.text())) errs.push(m.text().slice(0, 200)); });
const wait = (ms) => page.waitForTimeout(ms);
const text = () => page.locator('body').innerText();
const shot = (name, full = true) => page.screenshot({ path: `${OUT}/dashboard-${name}.png`, fullPage: full });
const ROLE_LABEL = { pengawas: 'Pengawas SKK', pejabat: 'Pejabat Berwenang KKKS' };
const setRole = async (role) => {
  await page.getByRole('button', { name: /^Menu akun/ }).click();
  await page.getByText(ROLE_LABEL[role], { exact: true }).first().click(); await wait(500);
};
const open = async () => { await page.goto(BASE + '/analitik'); await wait(1200); };
const kpi = async () => page.locator('.db-k5 .it').evaluateAll((els) => els.map((e) => ({ l: e.querySelector('.l').textContent, v: e.querySelector('.v b').textContent.trim(), s: e.querySelector('.s').textContent })));
const top = (sel) => page.locator(sel).first().evaluate((e) => Math.round(e.getBoundingClientRect().top + window.scrollY));
const card = (n) => page.locator('.db-wcard', { hasText: n });
const r = {};

// data seed bersih, peran Pengawas SKK
await page.goto(BASE + '/insiden'); await page.evaluate(() => localStorage.clear());
await page.goto(BASE + '/insiden'); await wait(600);
await setRole('pengawas');
await open();
const t0 = await text();

// §2 filter satu baris, tanpa Hitung DTT; §1 urutan dan tanpa Temuan AI
r.dtt = /Hitung DTT/.test(t0);
r.filterH = await page.locator('.db-filters').evaluate((e) => Math.round(e.getBoundingClientRect().height));
r.filterTxt = (await page.locator('.db-filters').innerText()).replace(/\s+/g, ' ');
r.ai = await page.locator('.db-ai').count();
r.order = {
  kpi: await top('.db-k5'), map: await top('.db-mapc'), act: await top('.db-attc'), pres: await top('[aria-label="Prestasi pengamanan"]'),
  kat: await top('h2:text("Kategori insiden terbanyak")'), tren: await top('h2:text("Tren per bulan")'), tabel: await top('h2:text("Tabel insiden")'),
};
r.sameH = await page.evaluate(() => {
  const a = document.querySelector('.db-attc').getBoundingClientRect(), p = document.querySelector('[aria-label="Prestasi pengamanan"]').getBoundingClientRect();
  return [Math.round(a.height), Math.round(p.height), Math.round(a.width), Math.round(p.width)];
});
r.kpi0 = await kpi();
// §7 tidak ada nama kategori lama
r.oldCat = (t0.match(/Pencurian\/Perampokan|Illegal tapping|Illegal drilling|Penghentian kegiatan\/operasi|Kebakaran/g) ?? []);
// §4 nasional: 6 kartu wilayah, tanpa area panas; Ringkasan tertutup
r.cards = await page.locator('.db-wcard').count();
r.heat0 = await page.locator('.db-heat').count();
r.hint = await page.locator('.db-hint').innerText();
r.panel0 = await page.locator('.db-panel').count();
r.cardSbs = (await card('Sumbagsel').innerText()).replace(/\n/g, ' | ');
// §6 Prestasi nasional
r.pres0 = (await page.locator('.db-prk b').allInnerTexts());
r.presRows = await page.locator('.db-prr').count();
await shot('skk-nasional');

// Ringkasan dan Legenda buka-tutup
await page.getByRole('button', { name: 'Ringkasan', exact: true }).click(); await wait(400);
r.panel1 = await page.locator('.db-panel').count();
await page.screenshot({ path: `${OUT}/dashboard-skk-ringkasan.png` });
await page.getByRole('button', { name: 'Sembunyikan panel' }).click(); await wait(300);
r.panel2 = await page.locator('.db-panel').count();
await page.getByRole('button', { name: 'Legenda' }).click(); await wait(200);
r.leg1 = await page.locator('.db-leg').count();
await page.getByRole('button', { name: 'Legenda' }).click(); await wait(200);
r.leg2 = await page.locator('.db-leg').count();

// §3 filter Kerawanan dan Insiden mengganti isi KPI
await page.getByRole('radio', { name: 'Kerawanan', exact: true }).click(); await wait(300);
r.kpiKrw = (await kpi()).map((k) => k.l);
await page.getByRole('radio', { name: 'Insiden', exact: true }).click(); await wait(300);
r.kpiIns = (await kpi())[1];
await page.getByRole('radio', { name: 'Insiden & kerawanan' }).click(); await wait(300);

// §5 Peta | Grafik
await page.getByRole('radio', { name: 'Grafik' }).click(); await wait(400);
r.grRows = (await page.locator('.db-grr').allInnerTexts()).map((t) => t.replace(/\n/g, ' | '));
r.grHd = await page.locator('.db-gr .hd').innerText();
r.mapHidden = await page.locator('.db-map').first().evaluate((e) => e.offsetParent === null);
await shot('skk-grafik');
await page.locator('.db-grr', { hasText: 'Sumbagsel' }).click(); await wait(900);
r.afterGr = { crumb: (await page.locator('.db-crumb').innerText()).replace(/\n/g, ' '), peta: await page.getByRole('radio', { name: 'Peta' }).getAttribute('aria-checked'), heat: await page.locator('.db-heat').count() };
// §6 Prestasi ikut zoom wilayah
r.presSbs = await page.locator('.db-prk b').allInnerTexts();
r.presRowsSbs = await page.locator('.db-prr').count();
await shot('skk-zoom-sumbagsel');
// klik area -> titik
await page.locator('.db-heat').first().click(); await wait(1000);
r.pts = await page.locator('.db-pt').count();
await shot('skk-titik', false);

// §4 klik kartu wilayah dari nasional
await page.getByRole('button', { name: 'Kembali ke seluruh Indonesia' }).click(); await wait(900);
await card('Sumbagsel').click(); await wait(900);
r.cardClick = { crumb: (await page.locator('.db-crumb').innerText()).replace(/\n/g, ' '), heat: await page.locator('.db-heat').count() };

// KKKS: Prestasi wilayah kerja sendiri
await setRole('pejabat'); await open();
r.kkksKpi = await kpi();
r.kkksPres = await page.locator('.db-prk b').allInnerTexts();
r.kkksCards = await page.locator('.db-wcard').count();
r.kkksDtt = /Hitung DTT/.test(await text());
await shot('kkks');
await page.getByRole('radio', { name: 'Grafik' }).click(); await wait(400);
r.kkksGr = (await page.locator('.db-grr').allInnerTexts()).map((t) => t.replace(/\n/g, ' | '));
await page.getByRole('radio', { name: 'Peta' }).click(); await wait(300);

// §8 insiden Tinggi Menunggu pemeriksaan disetujui -> KPI Insiden +1, Tinggi & Kritis +1, kartu Sumbagsel +1.
// Persetujuan lewat layar review diuji di e2e/demo-e2e.spec.mjs; di sini status di store diubah seperti hasil Setujui.
await setRole('pengawas'); await open();
const before = { k: await kpi(), c: Number((await card('Sumbagsel').locator('b').innerText()).trim()) };
await page.evaluate(([k]) => {
  const o = JSON.parse(localStorage.getItem(k));
  const i = o.state.incidents.find((x) => x.no === 'INS-SEN-2026-0007');
  i.status = 'dalam-penanganan'; i.pic = 'Andi Pratama';
  localStorage.setItem(k, JSON.stringify(o));
}, [STORE]);
await open();
const after = { k: await kpi(), c: Number((await card('Sumbagsel').locator('b').innerText()).trim()) };
r.approve = { insiden: [before.k[0].v, after.k[0].v], tk: [before.k[2].v, after.k[2].v], sbs: [before.c, after.c] };

console.log(JSON.stringify(r, null, 1));
// ---- pemeriksaan ----
assert.equal(r.dtt, false, 'tidak ada Hitung DTT');
assert.ok(r.filterH < 64, 'filter satu baris');
assert.match(r.filterTxt, /^Insiden & kerawanan Insiden Kerawanan Wilayah Semua KKKS Semua Kategori Semua Level Semua/);
assert.equal(r.ai, 0, 'Temuan AI disembunyikan');
const o = r.order;
assert.ok(o.kpi < o.map && o.map < o.act && o.act === o.pres && o.pres < o.kat && o.kat < o.tren && o.tren < o.tabel, 'urutan bagian §1');
assert.equal(r.sameH[0], r.sameH[1], 'Perlu tindakan dan Prestasi sama tinggi');
assert.ok(r.sameH[2] < r.sameH[3], 'Perlu tindakan lebih sempit dari Prestasi');
assert.deepEqual(r.kpi0.map((k) => k.l), ['Insiden', 'Kerawanan', 'Tinggi & Kritis', 'Kerugian', 'Upaya digagalkan']);
assert.match(r.kpi0[2].s, /masih terbuka/);
assert.deepEqual(r.oldCat, [], 'tanpa nama kategori lama');
assert.equal(r.cards, 6);
assert.equal(r.heat0, 0, 'nasional tanpa area panas');
assert.equal(r.hint, 'Klik wilayah untuk melihat status tiap WK di dalamnya');
assert.equal(r.panel0, 0, 'Ringkasan tertutup saat dibuka');
assert.equal(r.panel1, 1);
assert.equal(r.panel2, 0);
assert.ok(r.leg1 === 1 && r.leg2 === 0, 'Legenda buka-tutup');
assert.deepEqual(r.pres0, ['78', '29', '69']);
assert.equal(r.presRows, 5);
assert.deepEqual(r.kpiKrw, ['Kerawanan', 'Upaya digagalkan', 'Naik jadi insiden', 'Pelaku tertangkap', 'KKKS melapor (Nov 2026)']);
assert.deepEqual([r.kpiIns.v, r.kpiIns.s], ['–', 'disembunyikan oleh filter']);
assert.ok(r.grRows.length >= 4 && r.mapHidden, 'Grafik menggantikan peta');
assert.match(r.grHd, /Insiden terbanyak · per wilayah SKK/);
assert.match(r.afterGr.crumb, /Sumbagsel/);
assert.equal(r.afterGr.peta, 'true');
assert.ok(r.afterGr.heat > 0, 'zoom wilayah dengan area panas');
assert.deepEqual(r.presSbs, ['27', '9', '24']);
assert.equal(r.presRowsSbs, 0);
assert.ok(r.pts > 0, 'klik area -> titik');
assert.match(r.cardClick.crumb, /Sumbagsel/);
assert.ok(r.cardClick.heat > 0);
assert.deepEqual(r.kkksPres, ['15', '6', '18']);
assert.equal(r.kkksCards, 0);
assert.equal(r.kkksDtt, false);
assert.match(r.kkksGr[0] ?? '', /WK /);
assert.equal(Number(r.approve.insiden[1]), Number(r.approve.insiden[0]) + 1, 'KPI Insiden +1');
assert.equal(Number(r.approve.tk[1]), Number(r.approve.tk[0]) + 1, 'Tinggi & Kritis +1');
assert.equal(r.approve.sbs[1], r.approve.sbs[0] + 1, 'kartu Sumbagsel +1');
assert.deepEqual(errs, [], 'console bersih');
console.log('e2e Dashboard 3 Des lolos');
await b.close();
