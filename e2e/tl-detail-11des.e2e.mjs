// e2e Detail tindak lanjut tampilan 11 Des (board TLS2-DetailSKKBerjalan, TLS1-DetailSKK, T14N-PengerjaanSatuKartu), 1366 px.
// Jalankan dev server (npx vite --port 5173), lalu: node e2e/tl-detail-11des.e2e.mjs  (E2E_URL untuk port lain)
// Screenshot berdampingan: e2e/out/demo/tl-detail-{tls2-normal|tls2-dekat|tls2-terlambat|tls1-menunggu|tls1-selesai|t14n-belum|t14n-dikerjakan|t14n-menunggu}.png
// dan pasangan board …-board.png (board dirender lokal dari design-ref/tl/project dengan Tweaks diganti lewat server).
// Data: jalur demo 11 Des (DEMO_NOW 28 Okt 2026 13.00). TL-0035 di seed Belum dimulai; varian Dikerjakan memakai data prompt
// (dibuat 22 Okt, mulai 23 Okt, tenggat 6 Nov) yang dipasang ke store browser. PIC = Rudi (tidak ada persona Dedi; ASSUMPTIONS).
import { chromium } from 'playwright-core';
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import assert from 'node:assert/strict';

const BASE = process.env.E2E_URL ?? 'http://localhost:5173';
const CHROME = process.env.CHROME_PATH ?? 'C:/Program Files/Google/Chrome/Application/chrome.exe';
const OUT = 'e2e/out/demo';
const STORE = 'perisai-insiden-demo/insiden/v3';
fs.mkdirSync(OUT, { recursive: true });
const ROLE = { rudi: 'Teknisi pengamanan', hendra: 'Pengawas SKK' };

const browser = await chromium.launch({ executablePath: CHROME, headless: true });
const ctx = await browser.newContext({ viewport: { width: 1366, height: 900 }, deviceScaleFactor: 1 });
const page = await ctx.newPage();
const errors = [];
page.on('console', (m) => { if (m.type() === 'error' && !/Failed to load resource|React Router Future/.test(m.text())) errors.push(m.text().slice(0, 200)); });
page.on('response', (r) => { if (r.status() >= 400 && !r.url().endsWith('/favicon.ico') && !(r.status() === 403 && r.url().includes('/node_modules/@fontsource/'))) errors.push(r.status() + ' ' + r.url()); });
page.on('pageerror', (e) => errors.push('pageerror ' + e.message));

const step = (t) => console.log('  ✓ ' + t);
const wait = (ms) => page.waitForTimeout(ms);
const go = async (p) => { await page.goto(BASE + p); await wait(500); };
const asRole = async (who) => {
  await page.getByRole('button', { name: /^Menu akun/ }).click();
  await page.getByRole('menu').getByText(ROLE[who], { exact: true }).first().click();
  await wait(300);
};
/** Mulai dari data seed (localStorage kosong), lalu ubah satu TL di store tersimpan. */
const fresh = async () => { await go('/tindak-lanjut'); await page.evaluate(() => localStorage.clear()); await go('/tindak-lanjut'); };
const patch = async (no, p) => {
  await page.evaluate(([key, no, p]) => {
    const s = JSON.parse(localStorage.getItem(key));
    s.state.followUps = s.state.followUps.map((f) => (f.no === no ? { ...f, ...p } : f));
    localStorage.setItem(key, JSON.stringify(s));
  }, [STORE, no, p]);
};
/** Detail TL sebagai persona: seed bersih, ganti persona (store tersimpan), patch TL bila ada, muat ulang. */
const open = async (no, who, p) => {
  await fresh();
  await go('/tindak-lanjut/' + no);
  await asRole(who);
  if (p) { await patch(no, p); await go('/tindak-lanjut/' + no); }
};
const DIKERJAKAN = (due) => ({
  status: 'berjalan', createdAt: '2026-10-22T14:00:00', dueAt: due, expectedEvidence: 'Foto lampu terpasang dan menyala malam hari, dari 3 sisi sumur',
  history: [
    { at: '2026-10-22T14:00:00', by: 'Andi Pratama', text: 'Membuat tindak lanjut dan menugaskan ke Rudi Hartono.' },
    { at: '2026-10-23T08:15:00', by: 'Rudi Hartono', text: 'Mulai dikerjakan.' },
  ],
  notes: [{ at: '2026-10-24T09:00:00', by: 'Rudi Hartono', text: 'Tiang lampu sisi utara sudah berdiri.' }],
  evidence: [{ name: 'draf-tiang.jpg', sizeKb: 800, at: '2026-10-24T09:05:00' }],
});
const stepper = () => page.evaluate(() => {
  const ol = document.querySelector('ol[aria-label="Alur tindak lanjut"]');
  if (!ol) return null;
  const li = [...ol.querySelectorAll('li')];
  const tops = new Set(li.map((x) => Math.round(x.getBoundingClientRect().top)));
  return { on: li.find((x) => x.getAttribute('aria-current') === 'step')?.textContent ?? null, done: li.filter((x) => x.classList.contains('done')).length, rows: tops.size, err: li.some((x) => x.classList.contains('err')) };
});
const layout = async (label) => {
  const w = await page.evaluate(() => ({ s: document.documentElement.scrollWidth, c: document.documentElement.clientWidth }));
  assert.ok(w.s <= w.c, `${label}: scroll horizontal ${w.s} > ${w.c}`);
  const st = await stepper();
  if (st) assert.equal(st.rows, 1, `${label}: stepper terbungkus ke baris kedua`);
};
const shot = (name) => page.screenshot({ path: `${OUT}/tl-detail-${name}.png`, fullPage: true });
const text = () => page.locator('main').innerText();

console.log('e2e · Detail tindak lanjut 11 Des (TLS2, TLS1, T14N)');

// ---- PIC Rudi (T14N): Belum dimulai → Mulai kerjakan → Dikerjakan → Ajukan selesai → Menunggu pemeriksaan ----
await open('TL-SEN-2026-0035', 'rudi', { status: 'belum-dimulai', createdAt: '2026-10-26T09:40:00', notes: [], evidence: [], history: [{ at: '2026-10-26T09:40:00', by: 'Andi Pratama', text: 'Membuat tindak lanjut dan menugaskan ke Rudi Hartono.' }] }); // seed kini Dikerjakan
let st = await stepper();
assert.deepEqual([st.on, st.done], ['1Belum dimulai', 0], 'T14N belum: langkah sekarang Belum dimulai (Tabel S-1)');
assert.match(await page.locator('main').innerText(), /Berikutnya: mulai kerjakan, lalu ajukan selesai dengan bukti/);
assert.equal(await page.getByRole('link', { name: 'Beri arahan di insiden' }).count(), 0, 'PIC tanpa Beri arahan');
assert.match(await page.getByRole('region', { name: 'Tindak lanjut insiden ini' }).innerText(), /PIC Anda/);
assert.equal(await page.getByRole('region', { name: 'Riwayat terakhir' }).count(), 1);
await layout('T14N belum');
await shot('t14n-belum');
await page.getByRole('button', { name: 'Mulai kerjakan' }).first().click(); await wait(500);
st = await stepper();
assert.equal(st.on, '2Dikerjakan', 'Mulai kerjakan memindah Alur ke Dikerjakan');
step('Rudi · Belum dimulai: Alur di Belum dimulai + kalimat T14N; Mulai kerjakan jalan → Dikerjakan; kolom kanan tanpa Beri arahan, "PIC Anda"');

await open('TL-SEN-2026-0035', 'rudi', DIKERJAKAN('2026-11-06T17:00:00'));
st = await stepper();
assert.equal(st.on, '2Dikerjakan');
assert.match(await text(), /Tiang lampu sisi utara/, 'PIC melihat catatan progres');
await layout('T14N dikerjakan');
await shot('t14n-dikerjakan');
const card = page.getByRole('region', { name: 'Pengerjaan' });
await card.getByLabel('Pilih file bukti').setInputFiles({ name: 'lampu-menyala.jpg', mimeType: 'image/jpeg', buffer: Buffer.alloc(4096) });
await wait(300);
await page.getByRole('button', { name: 'Ajukan selesai' }).first().click(); await wait(300);
await page.getByRole('dialog').getByRole('button', { name: 'Ajukan selesai' }).click(); await wait(600);
st = await stepper();
assert.deepEqual([st.on, st.done], ['3Menunggu pemeriksaan', 2], 'setelah Ajukan: langkah Menunggu pemeriksaan');
await layout('T14N menunggu');
await shot('t14n-menunggu');
await page.getByRole('button', { name: 'Tarik pengajuan' }).first().click(); await wait(300);
await page.getByRole('dialog').getByRole('button', { name: 'Tarik pengajuan' }).click(); await wait(500);
assert.equal((await stepper()).on, '2Dikerjakan', 'Tarik pengajuan kembali ke Dikerjakan');
step('Rudi · Dikerjakan → unggah bukti + Ajukan selesai → Menunggu pemeriksaan → Tarik pengajuan → Dikerjakan');

// ---- SKK Hendra (TLS2): normal, dekat, terlambat ----
const TLS2 = [
  ['normal', '2026-11-06T17:00:00', null, null],
  ['dekat', '2026-10-30T17:00:00', 'Tenggat 2 hari lagi dan tindak lanjut ini belum diajukan selesai.', 'Tenggat 30 Okt 2026 · 2 hari lagi'],
  ['terlambat', '2026-10-26T17:00:00', 'Terlambat 2 hari dan belum diajukan selesai. Rudi Hartono meminta perpanjangan ke 6 Nov 2026; menunggu persetujuan Andi Pratama.', 'Terlambat 2 hari'],
];
for (const [k, due, banner, urg] of TLS2) {
  await open('TL-SEN-2026-0035', 'hendra', {
    ...DIKERJAKAN(due),
    ...(k === 'terlambat' ? { ext: { at: '2026-10-27T10:00:00', by: 'Rudi Hartono', date: '2026-11-06', reason: 'Lampu sorot dari vendor baru tiba 3 Nov', status: 'menunggu' } } : {}),
  });
  st = await stepper();
  assert.deepEqual([st.on, st.done], ['2Dikerjakan', 1], `TLS2 ${k}: stepper langkah 2`);
  const t = await text();
  assert.match(t, /Berikutnya: Rudi Hartono mengajukan selesai, lalu Andi Pratama memeriksa/);
  assert.match(t, /Bukti belum diajukan/);
  assert.match(t, /Yang tampil untuk SKK setelah diajukan/);
  assert.equal(await page.getByRole('region', { name: 'Riwayat terakhir' }).locator('li').count(), 2, 'Riwayat terakhir 2 entri');
  assert.equal(await page.getByRole('link', { name: 'Beri arahan di insiden' }).count(), 1);
  const ini = await page.getByRole('region', { name: 'Tindak lanjut insiden ini' }).innerText();
  assert.match(ini, /TL-SEN-2026-0035 · dibuka/);
  assert.match(ini, /1 dari 4 selesai/, 'INS-0010: 4 TL, 1 Selesai (TL-0020)');
  const html = await page.content();
  assert.ok(!/Tiang lampu sisi utara|draf-tiang\.jpg/.test(html), `TLS2 ${k}: catatan progres/draf bukti ada di DOM`);
  const b = page.locator('.tl-dlbanner');
  if (banner) { assert.equal((await b.innerText()).trim(), banner); assert.equal((await page.locator('.lk-meta.urg').innerText()).trim(), urg); }
  else assert.equal(await b.count(), 0);
  await layout(`TLS2 ${k}`);
  await shot(`tls2-${k}`);
  step(`Hendra · TL-0035 Dikerjakan (${k})${banner ? ': banner ' + (k === 'dekat' ? 'kuning' : 'merah') : ': tanpa banner'}; tanpa catatan progres/draf bukti di DOM`);
}

// data demo apa adanya (tanpa patch): TL-0035 Dikerjakan sejak 23 Okt untuk Hendra
await open('TL-SEN-2026-0035', 'hendra');
st = await stepper();
assert.deepEqual([st.on, st.done], ['2Dikerjakan', 1], 'seed: TL-0035 Dikerjakan');
assert.match(await text(), /Dikerjakan Rudi Hartono sejak 23 Okt 2026 · belum diajukan selesai/);
assert.match(await text(), /Bukti belum diajukan/);
step('data demo: Hendra membuka TL-0035 → Dikerjakan sejak 23 Okt, ilustrasi bukti');

// klik baris lain di "Tindak lanjut insiden ini" → Detail TL itu, bukan akses ditolak
await page.getByRole('region', { name: 'Tindak lanjut insiden ini' }).getByRole('link', { name: /TL-SEN-2026-0028/ }).click(); await wait(600);
assert.match(page.url(), /\/tindak-lanjut\/TL-SEN-2026-0028$/);
assert.ok(!/tidak punya akses|belum tersedia/.test(await text()), 'baris lain membuka Detail tanpa akses ditolak');
step('klik TL-0028 di "Tindak lanjut insiden ini" membuka Detail-nya');

// ---- TLS1 menunggu: TL-0028 ----
st = await stepper();
assert.deepEqual([st.on, st.done], ['3Menunggu pemeriksaan', 2]);
const kerja = page.getByRole('region', { name: 'Pengerjaan' });
assert.ok((await kerja.getByText('Belum diperiksa').count()) > 0, 'bukti bertag Belum diperiksa');
await layout('TLS1 menunggu');
await shot('tls1-menunggu');
await kerja.getByRole('button', { name: /^Pratinjau / }).first().click(); await wait(600);
assert.equal(await page.getByRole('dialog', { name: /^Pratinjau / }).count(), 1, 'pratinjau membuka panel');
await page.screenshot({ path: `${OUT}/tl-detail-tls1-menunggu-pratinjau.png` });
await page.keyboard.press('Escape'); await wait(300);
step('Hendra · TL-0028 Menunggu pemeriksaan: Alur di Menunggu pemeriksaan, bukti "Belum diperiksa", pratinjau panel samping');

// ---- TLS1 selesai: TL-0030 ----
await go('/tindak-lanjut/TL-SEN-2026-0030');
st = await stepper();
assert.deepEqual([st.on, st.done], [null, 4], 'Selesai: 4 langkah tercentang');
assert.equal(await page.getByRole('group', { name: 'Hasil pemeriksaan' }).count(), 1);
assert.ok((await page.getByText('Resmi', { exact: true }).count()) > 0, 'bukti Resmi');
assert.match(await page.getByRole('region', { name: 'Rincian' }).innerText(), /Tanggal selesai/);
await layout('TLS1 selesai');
await shot('tls1-selesai');
step('Hendra · TL-0030 Selesai: Hasil pemeriksaan, bukti Resmi, Tanggal selesai, 4 langkah tercentang');

assert.deepEqual(errors, [], 'console bersih');
step('console bersih');
await ctx.close();

// ---- board: render lokal dengan Tweaks diganti ----
const ROOT = path.resolve('design-ref/tl/project');
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml', '.json': 'application/json' };
const server = http.createServer((req, res) => {
  const u = new URL(req.url, 'http://x');
  const f = path.join(ROOT, decodeURIComponent(u.pathname));
  if (!f.startsWith(ROOT) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { res.writeHead(404); res.end(); return; }
  res.writeHead(200, { 'content-type': TYPES[path.extname(f)] ?? 'application/octet-stream' });
  let body = fs.readFileSync(f);
  const v = u.searchParams.get('v');
  if (v && f.endsWith('.html')) body = Buffer.from(body.toString().replace(/("(?:kondisi|status)":\{[^}]*"default":")[^"]+"/, `$1${v}"`));
  res.end(body);
}).listen(0);
const PORT = server.address().port;
const BOARDS = [
  ['TLS2-DetailSKKBerjalan', 'normal', 'tls2-normal', 1420], ['TLS2-DetailSKKBerjalan', 'dekat', 'tls2-dekat', 1420], ['TLS2-DetailSKKBerjalan', 'terlambat', 'tls2-terlambat', 1420],
  ['TLS1-DetailSKK', 'menunggu', 'tls1-menunggu', 1530], ['TLS1-DetailSKK', 'selesai', 'tls1-selesai', 1530],
  ['T14N-PengerjaanSatuKartu', 'belum', 't14n-belum', 1500], ['T14N-PengerjaanSatuKartu', 'dikerjakan', 't14n-dikerjakan', 1500], ['T14N-PengerjaanSatuKartu', 'menunggu', 't14n-menunggu', 1500],
];
for (const [file, v, name, h] of BOARDS) {
  const bp = await (await browser.newContext({ viewport: { width: 1366, height: h }, deviceScaleFactor: 1 })).newPage();
  await bp.goto(`http://localhost:${PORT}/${file}.dc.html?v=${v}`);
  await bp.waitForTimeout(1500);
  await bp.screenshot({ path: `${OUT}/tl-detail-${name}-board.png`, fullPage: true });
}
server.close();
step('board TLS2 ×3, TLS1 ×2, T14N ×3 dirender ke e2e/out/demo/tl-detail-*-board.png');
await browser.close();
console.log('E2E Detail tindak lanjut 11 Des OK');
