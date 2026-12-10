// e2e paritas 1:1 /analitik dengan board Dashboard (UI audit 10 Des 2026, bagian A + X-2).
// Jalankan dev server dulu: npx vite --port 5182 --strictPort, lalu: node e2e/paritas-analitik.e2e.mjs
// Env: E2E_URL (bawaan http://localhost:5182), CHROME_PATH, BOARD_URL (opsional: folder design/dashboard-fresh disajikan statis,
// mis. http://localhost:5199; bila ada, screenshot board ikut dibuat). Screenshot: e2e/out/paritas/analitik-*.png
import { chromium } from 'playwright-core';
import fs from 'node:fs';
import assert from 'node:assert/strict';

const BASE = process.env.E2E_URL ?? 'http://localhost:5182';
const BOARD = process.env.BOARD_URL ?? '';
const CHROME = process.env.CHROME_PATH ?? 'C:/Program Files/Google/Chrome/Application/chrome.exe';
const OUT = 'e2e/out/paritas';
fs.mkdirSync(OUT, { recursive: true });
const ROLE = { hendra: 'Pengawas SKK', budi: 'Pelapor KKKS' };

const browser = await chromium.launch({ executablePath: CHROME, headless: true });
const ctx = await browser.newContext({ viewport: { width: 1366, height: 900 }, deviceScaleFactor: 1 });
const page = await ctx.newPage();
const errors = [];
page.on('console', (m) => { if (m.type() === 'error' && !/Failed to load resource|React Router Future/.test(m.text())) errors.push(m.text().slice(0, 200)); });
// 403 /@fs/…: worktree memakai node_modules tertaut di luar root Vite (font @fontsource), artefak lingkungan
page.on('response', (r) => { if (r.status() >= 400 && !r.url().endsWith('/favicon.ico') && !(r.status() === 403 && r.url().includes('/@fs/'))) errors.push(r.status() + ' ' + r.url()); });
page.on('pageerror', (e) => errors.push('pageerror ' + e.message));

const step = (t) => console.log('  ✓ ' + t);
const wait = (ms) => page.waitForTimeout(ms);
const asRole = async (who) => {
  await page.getByRole('button', { name: /^Menu akun/ }).click();
  await page.getByRole('menu').getByText(ROLE[who], { exact: true }).first().click();
  await wait(600);
};
const noHScroll = async (label) => {
  const w = await page.evaluate(() => ({ s: document.documentElement.scrollWidth, c: document.documentElement.clientWidth }));
  assert.ok(w.s <= w.c, `${label}: scroll horizontal ${w.s} > ${w.c}`);
};
const noRp = async (label) => {
  const t = await page.locator('body').innerText();
  const m = t.match(/.{0,30}\bRp\s?\d.{0,10}/);
  assert.ok(!m, `${label}: ada "Rp": ${m?.[0]}`);
};
const overlaps = (a, b) => a.x < b.x + b.width && a.x + a.width > b.x && a.y < b.y + b.height && a.y + a.height > b.y;
const cardsApart = async (label) => {
  const boxes = await page.locator('.db-wcard').evaluateAll((els) => els.map((e) => { const r = e.getBoundingClientRect(); return { x: r.x, y: r.y, width: r.width, height: r.height, t: e.querySelector('.wn')?.textContent }; }));
  assert.equal(boxes.length, 6, `${label}: 6 kartu wilayah`);
  for (let i = 0; i < boxes.length; i++) for (let j = i + 1; j < boxes.length; j++) assert.ok(!overlaps(boxes[i], boxes[j]), `${label}: kartu ${boxes[i].t} menimpa ${boxes[j].t}`);
};

console.log('e2e · paritas /analitik (board Dashboard)');
await page.goto(BASE + '/analitik?demo=contoh');
await wait(600);
await page.evaluate(() => { for (const k of Object.keys(localStorage)) if (k.startsWith('perisai-insiden-demo/') && !k.endsWith('/mode/v1')) localStorage.removeItem(k); });
await page.goto(BASE + '/analitik');
await wait(800);

// ===== Hendra (Pengawas SKK) =====
await asRole('hendra');
await page.goto(BASE + '/analitik');
await wait(1500);
await noHScroll('Hendra');
step('Hendra: tanpa scroll horizontal di 1366 px');
const body = await page.locator('body').innerText();
assert.match(body, /Data per 28 Okt 2026 13\.00 WIB · hanya insiden terverifikasi/); // A294: jam demo, bukan 9 Des board
assert.match(await page.getByRole('button', { name: /Periode/ }).first().innerText(), /Tahun berjalan · 2026/);
for (const t of ['Insiden', 'Kerawanan', 'Kerugian', 'Upaya digagalkan', 'KKKS melapor (Okt 2026)', 'Periode sama 2025: ']) assert.ok(body.includes(t), 'KPI ' + t);
assert.match(body, /US\$\d+ rb/);
step('bar atas + KPI bentuk board (Periode sama 2025, US$; angka = data demo 28 Okt, A294)');
// A-1: bar filter 3 kontrol
const fb = page.getByRole('region', { name: 'Filter' }).first();
assert.equal(await fb.locator('.db-sel').count(), 2, 'Lokasi + Filter');
assert.match(await fb.locator('.db-sel').first().innerText(), /Lokasi\s*Semua/);
await fb.getByRole('button', { name: /^Filter/ }).click();
const pop = page.getByRole('group', { name: 'Filter' });
for (const t of ['Status WK', 'Kategori', 'Level', 'Atur ulang', 'Selesai']) assert.ok((await pop.innerText()).includes(t), 'popover Filter: ' + t);
await pop.getByRole('button', { name: 'Waspada' }).click();
await pop.getByRole('button', { name: 'Selesai' }).click();
assert.equal(await fb.locator('.db-fcnt').innerText(), '1');
assert.match(await page.locator('.db-af').innerText(), /Filter aktif:[\s\S]*Status WK: Waspada[\s\S]*Hapus semua/);
await page.locator('.db-af').getByRole('button', { name: 'Hapus semua' }).click();
await wait(300);
step('bar filter: Jenis · Lokasi · Filter (Status WK, Kategori, Level) + jumlah filter + chip Filter aktif');
// A-4: peta nasional
const regs = await page.locator('[data-reg]').evaluateAll((els) => els.map((e) => ({ w: e.dataset.reg, bg: getComputedStyle(e).backgroundColor, img: getComputedStyle(e).backgroundImage })));
assert.equal(regs.length, 6, '6 bidang wilayah');
const pml = regs.find((r) => r.w === 'pml');
assert.match(pml.img, /repeating-linear-gradient/, 'Pamalu diarsir');
for (const r of regs.filter((x) => x.w !== 'pml')) assert.ok(r.bg !== 'rgba(0, 0, 0, 0)' && r.bg !== 'transparent', 'wilayah berwarna ' + r.w);
const lines = page.getByTestId('reg-lines');
assert.equal(await lines.count(), 1, 'garis batas wilayah');
assert.ok(await lines.evaluate((i) => i.complete && i.naturalWidth > 0), 'reg-lines.svg termuat');
const sbu = await page.locator('.db-wcard', { hasText: 'Sumbagsel' }).innerText();
assert.match(sbu, /Krisis\/Darurat/);
assert.match(await page.locator('.db-wcard', { hasText: 'Kalsul' }).innerText(), /WK · kerugian US\$|Tidak ada insiden/); // A294: data demo, Kalsul tidak nihil
assert.match(await page.locator('.db-wcard', { hasText: 'Pamalu' }).innerText(), /Belum ada data[\s\S]*0 dari 12 KKKS melapor/);
assert.match(await page.locator('.db-wcard', { hasText: 'Jabanusa' }).innerText(), /Waspada|Normal|Krisis.Darurat/);
assert.ok((await page.locator('.db-hint').innerText()).includes('Klik wilayah untuk melihat status tiap WK di dalamnya'));
assert.equal(await page.locator('.db-ctl').getByRole('button', { name: /^Perbesar/ }).count(), 0, 'tanpa tombol +');
await cardsApart('nasional');
step('peta nasional: 6 wilayah berwarna, Pamalu diarsir, garis batas, kartu satu baris, kontrol −/rumah/lapisan');
await noRp('Hendra nasional');
step('tidak ada "Rp" di halaman');
assert.ok(!/Darurat & Krisis\s*\d+\s*Buka di Daftar/.test(await page.locator('section', { hasText: 'Status penanganan' }).last().innerText()), 'A-9');
await page.screenshot({ path: `${OUT}/analitik-hendra.png`, fullPage: true });

// Legenda + Ringkasan terbuka (board Dashboard-Terbuka)
await page.getByRole('button', { name: 'Legenda' }).click();
const leg = await page.locator('.db-leg').innerText();
assert.ok(!/Status WK/.test(leg) && /Jumlah insiden/.test(leg) && /▲▼ vs 30 hari sebelumnya/.test(leg), 'legenda board');
await page.getByRole('button', { name: 'Ringkasan' }).click();
await wait(600);
await cardsApart('panel Ringkasan terbuka');
const panel = await page.getByRole('complementary', { name: 'Ringkasan peta' }).innerText();
assert.ok(panel.includes('Melapor') && panel.includes('Tidak ada laporan insiden maupun nihil'), 'panel Ringkasan');
assert.ok(!/\d+ WK: /.test(panel) && !/Kuning|Merah/.test(panel), 'panel tanpa baris "n WK: …" dan nama warna');
step('Ringkasan terbuka: kartu wilayah tidak saling menimpa; panel Melapor + catatan board');
await noHScroll('Hendra panel terbuka');
await page.screenshot({ path: `${OUT}/analitik-hendra-terbuka.png`, fullPage: true });
await page.getByRole('button', { name: 'Sembunyikan panel' }).click();
await page.keyboard.press('Escape');

// zoom Sumbagsel
await page.locator('.db-wcard', { hasText: 'Sumbagsel' }).click();
await wait(1200);
const wk = await page.locator('.db-msk').evaluateAll((els) => els.filter((e) => /wk-/.test(e.style.maskImage || e.style.webkitMaskImage)).map((e) => getComputedStyle(e).backgroundColor));
assert.ok(wk.length >= 4, 'bidang WK di zoom Sumbagsel: ' + wk.length);
assert.ok(wk.every((c) => c !== 'rgba(0, 0, 0, 0)'), 'bidang WK berwarna');
const circ = await page.locator('.db-cntc').evaluateAll((els) => els.map((e) => getComputedStyle(e).boxShadow));
assert.ok(circ.length >= 3 && circ.every((s) => /rgb\(255, 255, 255\)/.test(s)), 'lingkaran angka bercincin putih');
assert.ok((await page.locator('.db-lbl .lst').count()) >= 3, 'label WK + status');
step('zoom Sumbagsel: bidang WK berwarna status, lingkaran angka bercincin + cahaya, label WK + status');
await noRp('Hendra zoom');
await page.screenshot({ path: `${OUT}/analitik-hendra-zoom.png`, fullPage: true });

// ===== Budi (Pelapor KKKS) =====
await page.goto(BASE + '/analitik');
await wait(600);
await asRole('budi');
await page.goto(BASE + '/analitik');
await wait(1500);
await noHScroll('Budi');
const bb = await page.locator('body').innerText();
assert.match(await page.getByRole('region', { name: 'Filter' }).first().locator('.db-sel').first().innerText(), /Wilayah kerja\s*Semua/);
assert.ok(!bb.includes('Arsir'), 'KKKS tanpa kalimat Arsir');
assert.ok(!/Sumbagut|PT Deli Raya Hulu/.test(bb), 'isolasi KKKS');
await noRp('Budi');
step('Budi: tanpa scroll horizontal, "Wilayah kerja Semua", tanpa Arsir, tanpa "Rp", isolasi KKKS');
await page.screenshot({ path: `${OUT}/analitik-budi.png`, fullPage: true });

// demo=kosong tanpa error
await page.goto(BASE + '/analitik?demo=kosong');
await wait(1500);
const kb = await page.locator('body').innerText();
assert.ok(!/NaN|Infinity|–%/.test(kb), 'mode kosong tanpa NaN');
step('?demo=kosong tanpa error');
await page.goto(BASE + '/analitik?demo=contoh');
await wait(500);

assert.deepEqual(errors, [], 'console bersih');
step('console bersih');

// ===== board (opsional) =====
if (BOARD) {
  const bp = await ctx.newPage();
  const board = async (file, name, act) => {
    await bp.goto(`${BOARD}/project/${file}`);
    await bp.waitForTimeout(3000);
    if (act) { await act(bp); await bp.waitForTimeout(1200); }
    await bp.screenshot({ path: `${OUT}/${name}.png`, fullPage: true });
  };
  await board('Dashboard.dc.html', 'analitik-hendra-board');
  await board('Dashboard-KKKS.dc.html', 'analitik-budi-board');
  await board('Dashboard-Terbuka.dc.html', 'analitik-hendra-terbuka-board');
  await board('Dashboard.dc.html', 'analitik-hendra-zoom-board', (p) => p.locator('.db-wcard', { hasText: 'Sumbagsel' }).first().click());
  step('screenshot board disimpan');
}

await browser.close();
console.log('selesai');
