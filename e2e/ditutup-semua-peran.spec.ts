// e2e Detail insiden Ditutup untuk semua peran (lanjutan 3 Des 2026 §3, board P24/P35, FR-INS-57a).
// Jalankan dev server (npx vite --port 5173), lalu: node e2e/ditutup-semua-peran.spec.ts  (Node ≥ 22.6, tanpa build).
// Memakai playwright-core + Chrome terpasang. Env: E2E_URL, CHROME_PATH. Screenshot ke e2e/out/ditutup-{peran}-*.png.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { chromium } from 'playwright-core';

const BASE = process.env.E2E_URL ?? 'http://localhost:5173';
const OUT = 'e2e/out';
fs.mkdirSync(OUT, { recursive: true });
const STORE = 'perisai-insiden-demo/insiden/v2';
const CLOSED = ['INS-SEN-2026-0004', 'INS-SEN-2026-0003', 'INS-SEN-2026-0001', 'INS-SEN-2025-0098'];
const ROLES: [string, string, boolean][] = [['pelapor', 'budi', false], ['pejabat', 'sari', true], ['pic', 'andi', true], ['pengawas', 'hendra', false]];

const b = await chromium.launch({ executablePath: process.env.CHROME_PATH ?? 'C:/Program Files/Google/Chrome/Application/chrome.exe' });
const page = await b.newContext({ viewport: { width: 1366, height: 900 } }).then((c) => c.newPage());
const errs: string[] = [];
page.on('pageerror', (e) => errs.push('pageerror ' + e.message));
page.on('console', (m) => { if (m.type() === 'error' && !/Failed to load resource|React Router Future|tile\.openstreetmap/.test(m.text())) errs.push(m.text().slice(0, 200)); });
const wait = (ms: number) => page.waitForTimeout(ms);
const text = () => page.locator('body').innerText();
const NAMES: Record<string, string> = { pelapor: 'Budi Santoso', pejabat: 'Sari Wulandari', pic: 'Andi Pratama', pengawas: 'Hendra Wijaya' };
/** ganti peran lewat menu akun (store tersimpan setelahnya) */
const setRole = async (role: string) => {
  if (!page.url().includes('/insiden')) { await page.goto(BASE + '/insiden'); await wait(400); }
  await page.getByRole('button', { name: /^Menu akun/ }).click();
  await page.getByRole('menuitemradio', { name: new RegExp(NAMES[role]) }).click(); await wait(300);
};
const incident = (no: string) => page.evaluate(([k, n]) => JSON.parse(localStorage.getItem(k)!).state.incidents.find((i: { no: string }) => i.no === n), [STORE, no]);

// Data contoh bersih
await page.goto(BASE + '/insiden?demo=contoh'); await wait(500);
await page.evaluate(() => { localStorage.removeItem('perisai-insiden-demo/insiden/v2'); localStorage.setItem('perisai-insiden-demo/mode/v1', 'contoh'); });
await page.goto(BASE + '/insiden'); await wait(600);
await page.getByRole('button', { name: /^Menu akun/ }).click();
await page.getByText('Pelapor KKKS', { exact: true }).first().click(); await wait(300);

// 1–2. Halaman detail empat insiden Ditutup untuk Budi, Sari, Andi, Hendra; tombol Perbarui proses hukum hanya Andi dan Sari
for (const [role, name, canUpdate] of ROLES) {
  await setRole(role);
  for (const no of CLOSED) {
    await page.goto(BASE + `/insiden/${no}`); await wait(700);
    const t = await text();
    for (const k of ['Hasil penanganan', 'Ringkasan penanganan', 'Hasil pengamanan', 'Proses hukum', 'Ditutup oleh']) assert.ok(t.includes(k), `${name} ${no}: ${k}`);
    assert.equal(await page.getByRole('button', { name: 'Perbarui proses hukum' }).count() > 0, canUpdate, `${name} ${no}: Perbarui proses hukum`);
    if (role === 'pejabat') assert.ok(!t.includes('sebagai pengguna di wilayah kerja'), 'banner wilayah kerja tidak untuk Pejabat');
    // keputusan 3 Des: semua peran melihat daftar tindak lanjut lengkap (TL belum final ikut dirinci)
    if (no === 'INS-SEN-2026-0003') assert.ok(t.includes('TL-SEN-2026-0043') && !t.includes('masih berjalan. Rinciannya'), `${name}: daftar TL lengkap`);
    if (no === CLOSED[0]) await page.screenshot({ path: `${OUT}/ditutup-${name}-${no.slice(-4)}.png`, fullPage: true });
  }
  console.log('·', name, 'OK');
}

// 4. Riwayat setiap insiden Ditutup ≥ 6 entri, urut waktu, entri terakhir "Ditutup"; tanggal konsisten
for (const no of CLOSED) {
  const i = await incident(no);
  const tl: { at: string; text: string }[] = i.timeline;
  assert.ok(tl.length >= 6, `${no}: riwayat ${tl.length} entri`);
  assert.deepEqual(tl.map((e) => e.at), [...tl.map((e) => e.at)].sort(), `${no}: urut waktu`);
  assert.match(tl[tl.length - 1].text, /^Ditutup/, `${no}: entri terakhir Ditutup`);
  const submitted = tl.find((e) => e.text.startsWith('Mengajukan laporan'))!.at;
  assert.ok(submitted >= i.occurredAt, `${no}: diajukan ≥ waktu kejadian`);
  assert.equal(i.handling.closure.closedAt, tl[tl.length - 1].at, `${no}: Ditutup oleh … waktu = riwayat`);
}
const fus = await page.evaluate(([k]) => JSON.parse(localStorage.getItem(k)!).state.followUps, [STORE]);
const incs = await page.evaluate(([k]) => JSON.parse(localStorage.getItem(k)!).state.incidents, [STORE]);
for (const f of fus) {
  const i = incs.find((x: { no: string }) => x.no === f.incidentNo);
  if (!i) continue;
  for (const k of ['createdAt', 'dueAt', 'submittedAt', 'finishedAt', 'verifiedAt']) if (f[k]) assert.ok(f[k] >= i.occurredAt, `${f.no} ${k} ${f[k]} sebelum kejadian ${i.no}`);
}
await setRole('pejabat');
await page.goto(BASE + `/insiden/${CLOSED[0]}?tab=riwayat`); await wait(700);
await page.screenshot({ path: `${OUT}/ditutup-sari-riwayat.png`, fullPage: true });

// 3. Sari memperbarui proses hukum 0003 → Penyidikan + nomor LP; Hendra melihat yang baru; status tetap Ditutup; Riwayat +1
const before = (await incident('INS-SEN-2026-0003')).timeline.length;
await page.goto(BASE + '/insiden/INS-SEN-2026-0003'); await wait(700);
await page.getByRole('button', { name: 'Perbarui proses hukum' }).click(); await wait(300);
const dlg = page.getByRole('dialog', { name: 'Perbarui proses hukum' });
await dlg.getByLabel('Status proses hukum').selectOption('penyidikan');
await dlg.getByLabel('Nomor laporan polisi').fill('LP/B/455/IX/2026');
await page.screenshot({ path: `${OUT}/ditutup-sari-perbarui-proses-hukum.png` });
await dlg.getByRole('button', { name: 'Simpan' }).click(); await wait(500);
assert.match(await text(), /Proses hukum diperbarui/);
const after = await incident('INS-SEN-2026-0003');
assert.equal(after.status, 'ditutup');
assert.equal(after.timeline.length, before + 1);
assert.match(after.timeline[after.timeline.length - 1].text, /^Proses hukum diperbarui: Tidak diproses → Penyidikan/);
await setRole('pengawas');
await page.goto(BASE + '/insiden/INS-SEN-2026-0003'); await wait(700);
const th = await text();
assert.match(th, /Penyidikan/);
assert.match(th, /LP\/B\/455\/IX\/2026/);
assert.match(th, /diperbarui .* oleh Sari Wulandari/);
await page.screenshot({ path: `${OUT}/ditutup-hendra-proses-hukum-baru.png`, fullPage: true });
// Revisi D16 Insiden (3 Des): Hendra melihat tindak lanjut 0003 yang belum final dan membukanya (hanya baca)
assert.ok(await page.getByRole('link', { name: /TL-SEN-2026-0043/ }).count() > 0, 'SKK melihat TL belum final di insiden');
await page.getByRole('link', { name: /TL-SEN-2026-0043/ }).first().click(); await wait(700);
const tlT = await text();
assert.ok(!tlT.includes('Tindak lanjut ini belum tersedia'), 'bukan halaman buntu');
assert.match(tlT, /Belum diperiksa PIC insiden/);
assert.equal(await page.getByRole('button', { name: /Setujui selesai|Kembalikan|Ajukan selesai/ }).count(), 0, 'tanpa aksi');
await page.screenshot({ path: `${OUT}/ditutup-hendra-tl-belum-final.png`, fullPage: true });

assert.deepEqual(errs, [], 'console bersih');
console.log('\nE2E Ditutup semua peran OK');
await b.close();
