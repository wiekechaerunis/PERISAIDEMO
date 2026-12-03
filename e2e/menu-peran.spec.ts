// e2e Menu peran dengan penanda + perbaikan kecil demo (prompt 3 Des 2026): badge tugas, "Berikutnya"/"Diberi tahu",
// pindah ke Tugas saya bila tanpa akses, menu solid di 800 px, fokus ke judul + tooltip, peta kecil di Ringkasan.
// Jalankan dev server (npx vite --port 5173), lalu: node e2e/menu-peran.spec.ts  (Node ≥ 22.6, tanpa build).
// Memakai playwright-core + Chrome terpasang. Env: E2E_URL, CHROME_PATH. Screenshot ke e2e/out/menu-peran-*.png, tooltip-fokus.png, ringkasan-peta.png.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { chromium } from 'playwright-core';

const BASE = process.env.E2E_URL ?? 'http://localhost:5173';
const OUT = 'e2e/out';
fs.mkdirSync(OUT, { recursive: true });
const STORE = 'perisai-insiden-demo/insiden/v3';
const STORY = 'Tadi jam 1 malam patroli BUJP menemukan kabel listrik pompa sumur ADR-07 dipotong orang tak dikenal, sekitar 40 meter hilang. Pompa mati kira-kira 6 jam. Danru BUJP yang lapor ke saya. Sudah lapor Polsek.';

const b = await chromium.launch({ executablePath: process.env.CHROME_PATH ?? 'C:/Program Files/Google/Chrome/Application/chrome.exe' });
const page = await b.newContext({ viewport: { width: 1440, height: 960 } }).then((c) => c.newPage());
const errs: string[] = [];
page.on('pageerror', (e) => errs.push('pageerror ' + e.message));
page.on('console', (m) => { if (m.type() === 'error' && !/Failed to load resource|React Router Future|tile\.openstreetmap/.test(m.text())) errs.push(m.text().slice(0, 200)); });
const wait = (ms: number) => page.waitForTimeout(ms);
const text = () => page.locator('body').innerText();
const btn = (name: string | RegExp) => page.getByRole('button', { name, exact: typeof name === 'string' });
const next = async () => { await page.locator('button, a', { hasText: /^Berikutnya$/ }).last().click(); await wait(500); };
const menu = () => page.getByRole('menu', { name: 'Ganti peran demo' });
const openMenu = async () => { if (!(await menu().count())) await page.getByRole('button', { name: /^Menu akun/ }).click(); await wait(300); };
const closeMenu = async () => { await page.keyboard.press('Escape'); await wait(150); };
const item = (name: string) => menu().getByRole('menuitemradio', { name: new RegExp(name) });
const NAMES = { pelapor: 'Budi Santoso', pejabat: 'Sari Wulandari', pic: 'Andi Pratama', pengawas: 'Hendra Wijaya', admin: 'Rina Hapsari' } as const;
const asRole = async (r: keyof typeof NAMES) => { await openMenu(); await item(NAMES[r]).click(); await wait(400); };
/** angka badge Tugas saya di sidebar peran aktif (0 bila tidak tampil) */
const sidebarTasks = async () => {
  const c = page.getByRole('link', { name: /Tugas saya/ }).first().locator('.p-count');
  return (await c.count()) ? Number(await c.innerText()) : 0;
};
const menuBadge = async (name: string) => {
  const c = item(name).locator('.p-count');
  return (await c.count()) ? Number(await c.innerText()) : 0;
};

// Data contoh bersih
await page.goto(BASE + '/insiden?demo=contoh'); await wait(400);
await page.evaluate(() => { localStorage.clear(); sessionStorage.clear(); localStorage.setItem('perisai-insiden-demo/mode/v1', 'contoh'); });
await page.goto(BASE + '/insiden'); await wait(600);

// ---- 1. Tata letak: berkelompok, avatar, nama, jabatan, ✓ peran aktif ----
await asRole('pelapor');
await openMenu();
const groups = await menu().getByRole('group').allInnerTexts();
assert.match(groups[0], /^KKKS · PT Samudra Energi Nusantara/);
assert.match(groups[1], /^SKK Migas/);
for (const n of ['Budi Santoso', 'Sari Wulandari', 'Andi Pratama', 'Rudi Hartono', 'Dewi Lestari']) assert.ok(groups[0].includes(n), `KKKS: ${n}`);
for (const n of ['Hendra Wijaya', 'Pimpinan SKK', 'Rina Hapsari']) assert.ok(groups[1].includes(n), `SKK: ${n}`);
assert.equal(await item('Budi Santoso').getAttribute('aria-checked'), 'true');
assert.equal(await item('Budi Santoso').locator('svg').count() > 0, true, 'ikon ✓ peran aktif');
assert.equal(await menu().locator('.rm-av').count(), 8, 'avatar inisial tiap baris');
await page.screenshot({ path: `${OUT}/menu-peran-awal.png` });

// ---- 2. Badge tugas = badge Tugas saya peran itu (Budi, Sari, Andi) ----
const badges = { pelapor: await menuBadge('Budi Santoso'), pejabat: await menuBadge('Sari Wulandari'), pic: await menuBadge('Andi Pratama') };
await closeMenu();
for (const r of ['pelapor', 'pejabat', 'pic'] as const) {
  await asRole(r);
  assert.equal(await sidebarTasks(), badges[r], `${NAMES[r]}: badge menu = badge Tugas saya`);
}
console.log('· badge', JSON.stringify(badges));

// ---- 6. Peran tanpa akses ke halaman yang dibuka → Tugas saya ----
await asRole('admin');
await page.goto(BASE + '/konfigurasi'); await wait(600);
await asRole('pelapor');
assert.match(page.url(), /\/tugas$/, 'tanpa akses → Tugas saya');
assert.ok(!/Anda tidak punya akses/.test(await text()));
// halaman yang bisa diakses: tetap di tempat
await page.goto(BASE + '/insiden/INS-SEN-2026-0003'); await wait(600);
await asRole('pejabat');
assert.match(page.url(), /\/insiden\/INS-SEN-2026-0003$/, 'halaman bisa diakses → tetap');
await asRole('pelapor');

// ---- Budi mengajukan laporan Tinggi baru; peta kecil di Ringkasan ----
await page.goto(BASE + '/insiden/baru/temuan'); await wait(600);
await page.getByRole('textbox', { name: 'Ceritakan kejadian' }).fill(STORY);
await btn('Kirim').click();
await page.getByRole('button', { name: /Pakai semua yang tersisa/ }).waitFor({ timeout: 8000 });
await page.getByRole('button', { name: /Pakai semua yang tersisa/ }).click(); await wait(300);
await btn('Buka peta').click(); await wait(400);
await btn('Pilih lokasi ini').click(); await wait(400);
await next(); await next(); await next();
assert.match(page.url(), /ringkasan$/);
const peta = page.getByRole('button', { name: /^Peta titik laporan .*Ubah titik lokasi$/ });
assert.equal(await peta.count(), 1, 'peta kecil di Ringkasan');
const coord = await page.evaluate(() => { const d = JSON.parse(localStorage.getItem('perisai-insiden-demo/draft/v1')!).state.draft; return `${d.lat}, ${d.lng}`; });
assert.ok((await peta.getAttribute('aria-label'))!.includes(coord), 'pin di koordinat laporan');
assert.equal(Math.round((await peta.boundingBox())!.height), 160);
await peta.scrollIntoViewIfNeeded();
await page.screenshot({ path: `${OUT}/ringkasan-peta.png` });
await peta.click(); await wait(500);
assert.match(page.url(), /temuan$/, 'klik peta → langkah Waktu & lokasi');
await next(); await next(); await next();
await btn('Ajukan').click(); await wait(400);
await page.getByRole('dialog').getByRole('button', { name: 'Ajukan laporan' }).click(); await wait(900);
const NO = page.url().match(/(INS-SEN-\d{4}-\d{4})$/)![1];

// ---- 7. Fokus dan tooltip setelah Ajukan ----
assert.equal(await page.evaluate(() => document.activeElement?.tagName), 'H1', 'fokus ke judul halaman');
const visibleTips = () => page.evaluate(() => [...document.querySelectorAll('.in-tip')].filter((t) => getComputedStyle(t).display !== 'none').length);
assert.equal(await visibleTips(), 0, 'tanpa tooltip terbuka setelah Ajukan');
await page.mouse.move(5, 5);
for (let k = 0; k < 40 && !(await page.evaluate(() => document.activeElement?.getAttribute('aria-label') === 'Penjelasan waktu registrasi')); k++) await page.keyboard.press('Tab');
assert.equal(await page.evaluate(() => document.activeElement?.getAttribute('aria-label')), 'Penjelasan waktu registrasi', 'Tab sampai ke ⓘ');
assert.equal(await visibleTips(), 1, 'Tab ke ⓘ membuka tooltip');
await page.screenshot({ path: `${OUT}/tooltip-fokus.png` });
await page.keyboard.press('Escape'); await wait(100);
assert.equal(await visibleTips(), 0, 'Escape menutup tooltip');

// ---- 3. Setelah Ajukan: Sari Berikutnya · Periksa, Hendra Diberi tahu ----
await openMenu();
let sari = await item('Sari Wulandari').innerText();
assert.match(sari, /Berikutnya/);
assert.ok(sari.includes(`Periksa ${NO}`));
const hendra = await item('Hendra Wijaya').innerText();
assert.match(hendra, /Diberi tahu/);
assert.ok(hendra.includes(`Lihat ${NO} · belum diperiksa`));
assert.ok(!(await item('Budi Santoso').innerText()).includes('Berikutnya'));
await page.screenshot({ path: `${OUT}/menu-peran-setelah-ajukan.png` });

// ---- 4. Sari menyetujui dengan PIC Andi → Andi "Tangani" ----
await item('Sari Wulandari').click(); await wait(800);
await page.goto(BASE + `/insiden/${NO}/review`); await wait(800);
await btn('Setujui').click(); await wait(400);
await page.getByRole('dialog').getByRole('button', { name: 'Setujui insiden' }).click(); await wait(900);
const inc = await page.evaluate(([k, n]) => JSON.parse(localStorage.getItem(k)!).state.incidents.find((i: { no: string }) => i.no === n), [STORE, NO]);
assert.equal(inc.pic, 'Andi Pratama');
await openMenu();
const andi = await item('Andi Pratama').innerText();
assert.match(andi, /Berikutnya/);
assert.ok(andi.includes(`Tangani ${NO}`));
assert.ok(!(await item('Sari Wulandari').innerText()).includes('Berikutnya'));
await page.screenshot({ path: `${OUT}/menu-peran-setelah-setujui.png` });

// ---- 5. Andi mengajukan penutupan → Sari "Periksa penutupan" ----
await item('Andi Pratama').click(); await wait(500);
await page.goto(BASE + `/insiden/${NO}/tangani?state=belum-lengkap`); await wait(800);
const fillIfEmpty = async (label: string, v: string) => { const el = page.getByRole('textbox', { name: label, exact: true }); if ((await el.count()) && !(await el.inputValue())) await el.fill(v); };
await fillIfEmpty('Ringkasan penanganan', 'Kabel diganti, panel dikunci, patroli malam ditambah. Sudah dilaporkan ke Polsek.');
await fillIfEmpty('Penjelasan penyebab', 'Panel listrik di lokasi terpencil tanpa CCTV.');
const res = page.getByRole('radiogroup', { name: 'Hasil pengamanan' }).getByRole('radio').first();
if ((await res.getAttribute('aria-checked')) !== 'true') await res.click();
await page.locator('input[aria-label="Pilih file bukti"]').setInputFiles({ name: 'bukti-panel.jpg', mimeType: 'image/jpeg', buffer: Buffer.alloc(2048, 1) }).catch(() => {});
await wait(300);
const cause = page.getByRole('button', { name: 'Penyebab utama', exact: true });
if (await cause.count()) { await cause.click(); await page.getByRole('listbox', { name: 'Penyebab utama' }).getByRole('option').first().click(); await wait(200); }
await btn('Ajukan penutupan').click(); await wait(600);
if (await page.getByRole('dialog').count()) { await page.getByRole('dialog').last().getByRole('button').filter({ hasText: /Ajukan|Kirim/ }).last().click(); await wait(800); }
const st = await page.evaluate(([k, n]) => JSON.parse(localStorage.getItem(k)!).state.incidents.find((i: { no: string }) => i.no === n).status, [STORE, NO]);
assert.equal(st, 'minta-ditutup');
await openMenu();
sari = await item('Sari Wulandari').innerText();
assert.match(sari, /Berikutnya/);
assert.ok(sari.includes(`Periksa penutupan ${NO}`));
assert.ok(!(await item('Andi Pratama').innerText()).includes(`Tangani ${NO}`));
await page.screenshot({ path: `${OUT}/menu-peran-setelah-penutupan.png` });
await closeMenu();

// ---- 8. Lebar 800 px: menu solid di atas konten ----
await page.setViewportSize({ width: 800, height: 900 });
await page.goto(BASE + '/insiden'); await wait(700);
await openMenu(); await wait(300);
const solid = await page.evaluate(() => {
  const m = document.querySelector('[role="menu"][aria-label="Ganti peran demo"]') as HTMLElement;
  const r = m.getBoundingClientRect();
  const pts = [[r.left + 40, r.top + 30], [r.left + r.width / 2, r.top + r.height / 2], [r.right - 30, r.bottom - 60]];
  return { bg: getComputedStyle(m).backgroundColor, top: pts.every(([x, y]) => m.contains(document.elementFromPoint(x, y))) };
});
assert.equal(solid.bg, 'rgb(255, 255, 255)', 'latar solid --surface');
assert.ok(solid.top, 'menu di atas konten');
await page.screenshot({ path: `${OUT}/menu-peran-800.png` });

assert.deepEqual(errs, [], 'console bersih');
console.log('\nE2E Menu peran OK');
await b.close();
