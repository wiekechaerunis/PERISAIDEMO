// e2e skenario demo end-to-end Insiden (weekly 4 Des 2026, INS-ADJ2). Dari Reset data sampai Dashboard insiden KKKS dan SKK.
// Jalankan dev server dulu (npx vite --port 5173), lalu: node e2e/demo-e2e.spec.mjs
// Memakai playwright-core + Chrome terpasang. Env: E2E_URL, CHROME_PATH. Screenshot tiap langkah ke e2e/out/.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { chromium } from 'playwright-core';

const BASE = process.env.E2E_URL ?? 'http://localhost:5173';
const OUT = 'e2e/out';
fs.mkdirSync(OUT, { recursive: true });
const b = await chromium.launch({ executablePath: process.env.CHROME_PATH ?? 'C:/Program Files/Google/Chrome/Application/chrome.exe' });
const ctx = await b.newContext({ viewport: { width: 1440, height: 960 }, deviceScaleFactor: 1 });
const page = await ctx.newPage();
const errs = [];
page.on('pageerror', (e) => errs.push('pageerror ' + e.message));
page.on('console', (m) => { if (m.type() === 'error' && !/Failed to load resource|React Router Future|tile\.openstreetmap/.test(m.text())) errs.push(m.text().slice(0, 200)); });
const wait = (ms) => page.waitForTimeout(ms);
let n = 0;
const shot = async (name) => { n++; await page.screenshot({ path: `${OUT}/${String(n).padStart(2, '0')}-${name}.png`, fullPage: false }); };
const log = (...a) => console.log('·', ...a);
const STORE = 'perisai-insiden-demo/insiden/v3';
const NO = 'INS-SEN-2026-0042';
const STORY = 'Tadi jam 1 malam patroli BUJP menemukan kabel listrik pompa sumur ADR-07 dipotong orang tak dikenal, sekitar 40 meter hilang. Pompa mati kira-kira 6 jam. Danru BUJP yang lapor ke saya. Sudah lapor Polsek.';

const asRole = async (label) => {
  await page.goto(BASE + '/insiden'); await wait(400);
  await page.getByRole('button', { name: /^Menu akun/ }).click();
  await page.getByText(label, { exact: true }).first().click();
  await wait(300);
};
const btn = (name) => page.getByRole('button', { name, exact: typeof name === 'string' });
const text = () => page.locator('body').innerText();
/** Berikutnya di footer form; bila tidak pindah langkah, tampilkan galat di halaman */
const next = async () => { const u = page.url(); await page.locator('button, a', { hasText: /^Berikutnya$/ }).last().click({ timeout: 8000 }).catch(async (e) => { console.log('URL', page.url()); console.log((await text()).slice(0, 1500)); throw e; }); await wait(500); if (page.url() === u) console.log('tidak pindah dari', u, (await text()).match(/(Pilih|Isi|Lengkapi)[^\n]*/g)); };
/** angka kartu dashboard */
const dash = async () => {
  await page.goto(BASE + '/analitik'); await wait(1200);
  const t = await text();
  const num = (re) => Number((t.match(re) ?? [])[1] ?? NaN);
  return {
    // 3 Des: KPI ringkas 5 angka; angka pertama berlabel "Insiden" (dulu "Insiden terverifikasi")
    verif: num(/\nInsiden\n(\d+)/), tk: num(/Tinggi & Kritis\n(\d+)/), pending: num(/(\d+) laporan belum diperiksa/) || 0,
    dp: num(/Dalam penanganan\n(\d+)/), mp: num(/Menunggu penutupan\n(\d+)/), dt: num(/\nDitutup\n(\d+)/), t,
  };
};
const noCopilot = async (where) => assert.ok(!/Copilot/.test(await text()), `teks "Copilot" tampil di ${where}`);

// ===== 1. Reset data, peran Budi (Pelapor), angka awal dashboard KKKS =====
await page.goto(BASE + '/insiden'); await wait(300);
await page.evaluate(() => { localStorage.clear(); sessionStorage.clear(); });
await asRole('Pelapor KKKS');
const d0 = await dash();
log('awal KKKS', JSON.stringify({ ...d0, t: undefined }));
await shot('dashboard-kkks-awal');
await asRole('Pengawas SKK');
const s0 = await dash();
log('awal SKK', s0.verif);
await asRole('Pelapor KKKS');

// ===== 2. Buat laporan lewat Asisten PERISAI =====
await page.goto(BASE + '/insiden/baru/temuan'); await wait(600);
await noCopilot('form langkah 1');
await page.getByRole('textbox', { name: 'Ceritakan kejadian' }).fill(STORY);
await btn('Kirim').click();
await page.getByRole('button', { name: /Pakai semua yang tersisa/ }).waitFor({ timeout: 8000 });
// P1-3: satu kartu aktif "Saran 1 dari N", pertanyaan lokasi belum muncul
assert.equal(await page.locator('.cp-sg .cp-s:not(.cp-s-row)').count(), 1, 'satu kartu saran aktif');
assert.match(await page.locator('.cp-sg .cp-s:not(.cp-s-row) .k').innerText(), /^SARAN 1 DARI \d+ · JENIS LAPORAN/);
assert.ok(!(await text()).includes('Titik koordinatnya tidak saya tebak'), 'pertanyaan lokasi menunggu semua saran dijawab');
await shot('asisten-saran-satu-per-satu');
await page.locator('.cp-sg .cp-s:not(.cp-s-row)').getByRole('button', { name: /Pakai/ }).click(); await wait(200);
assert.match(await page.locator('.cp-s-row').first().innerText(), /✓ Jenis laporan: Insiden/);
assert.match(await page.locator('.cp-sg .cp-s:not(.cp-s-row) .k').innerText(), /^SARAN 2 DARI/);
await page.getByRole('button', { name: /Pakai semua yang tersisa/ }).click(); await wait(300);
const rows = await page.locator('.cp-s-row').allInnerTexts();
log('saran', rows.join(' | '));
assert.ok(rows.some((r) => /Dilaporkan oleh: Laporan pihak lain · Danru BUJP/.test(r)), 'saran Dilaporkan oleh');
assert.ok(rows.some((r) => /Kategori: Pencurian$/.test(r.split('\n')[0])), 'kategori Pencurian');
assert.ok(rows.some((r) => /Status saat melapor: Belum selesai/.test(r)), 'status saat melapor');
assert.ok(rows.some((r) => /Kondisi operasi: Berhenti · sekitar 6 jam/.test(r)), 'operasi berhenti 6 jam');
assert.ok(rows.some((r) => /Sudah menangani: BUJP/.test(r)), 'BUJP');
await shot('asisten-semua-saran-dipakai');
await btn('Buka peta').click(); await wait(400);
await btn('Pilih lokasi ini').click(); await wait(400);
assert.equal(await page.getByLabel('Dilaporkan oleh').inputValue(), 'Danru BUJP');
assert.match(await text(), /Kab\. Musi Banyuasin · Dalam WK Andalas Darat/);
await shot('langkah1-dilaporkan-oleh');
await next();
assert.match(page.url(), /kejadian$/);
assert.equal(await page.getByRole('radio', { name: 'Belum selesai' }).getAttribute('aria-checked'), 'true');
await shot('langkah2-status-saat-melapor');
await next();
await next();
const ring = await text();
assert.match(ring, /Sumber informasi\nLaporan pihak lain · Danru BUJP/);
assert.match(ring, /Status saat melapor\nBelum selesai/);
assert.match(ring, /Keparahan\nTinggi/);
assert.match(ring, new RegExp(NO));
await shot('ringkasan');
await btn('Ajukan').click(); await wait(400);
await page.getByRole('dialog').getByRole('button', { name: 'Ajukan laporan' }).click(); await wait(800);
assert.match(page.url(), new RegExp(`/insiden/${NO}$`), 'Ajukan membuka Detail (tidak tertahan dialog Tinggalkan halaman)');
assert.match(await text(), /Menunggu pemeriksaan/);
await shot('detail-menunggu-pemeriksaan');

// ===== 3. Pejabat: dashboard belum berubah, laporan belum diperiksa +1 =====
await asRole('Pejabat Berwenang KKKS');
const d1 = await dash();
log('setelah ajukan', JSON.stringify({ ...d1, t: undefined }));
assert.equal(d1.verif, d0.verif, 'angka utama belum berubah');
assert.equal(d1.pending, d0.pending + 1, 'laporan belum diperiksa +1');
await shot('dashboard-pejabat-belum-diperiksa');

// ===== 4. Review: banner kemungkinan ganda dengan 0007, Setujui tetap aktif =====
await page.goto(BASE + `/insiden/${NO}/review`); await wait(800);
const rv = await text();
assert.match(rv, /Sepertinya sudah dilaporkan\./);
assert.match(rv, /INS-SEN-2026-0007/);
assert.match(rv, /Laporan pihak lain · Danru BUJP/);
assert.equal(await btn('Tautkan').count(), 0);
assert.equal(await btn('Tetap sebagai insiden terpisah').count(), 0);
assert.ok(await btn('Batalkan laporan').isVisible());
assert.notEqual(await btn('Setujui').getAttribute('aria-disabled'), 'true', 'Setujui tetap aktif');
await shot('review-banner-ganda');
await btn('Setujui').click(); await wait(400);
await page.getByRole('dialog').getByRole('button', { name: 'Setujui insiden' }).click(); await wait(900);
const d2 = await dash();
log('setelah setujui', JSON.stringify({ ...d2, t: undefined }));
assert.equal(d2.verif, d0.verif + 1, 'Insiden terverifikasi +1');
assert.equal(d2.tk, d0.tk + 1, 'Tinggi & Kritis +1');
assert.equal(d2.dp, d0.dp + 1, 'Dalam penanganan +1');
assert.equal(d2.pending, d0.pending, 'belum diperiksa kembali');
await shot('dashboard-kkks-setelah-setujui');
// titik di zoom WK Andalas Darat (lewat Lihat di dashboard dari Detail)
await page.goto(BASE + `/analitik?lokasi=mub&sorot=${NO}`); await wait(1500);
assert.ok(await page.locator(`.db-pt[aria-label^="${NO}"]`).count() === 1, 'titik insiden di peta');
assert.match(await text(), new RegExp(`${NO}Baru`));
await shot('dashboard-titik-adr07');

// ===== 5. Hendra (SKK): notifikasi Tinggi di lonceng → Detail; angka nasional +1 =====
await page.evaluate(([k]) => { const o = JSON.parse(localStorage.getItem(k)); o.state.role = 'pengawas'; localStorage.setItem(k, JSON.stringify(o)); }, [STORE]);
await page.goto(BASE + '/insiden'); await wait(600);
const bell = page.locator('.p-bell').first();
assert.match(await bell.getAttribute('aria-label'), /belum dibaca/);
await bell.click(); await wait(300);
const pop = page.getByRole('dialog', { name: 'Notifikasi' });
assert.match(await pop.innerText(), new RegExp(`Insiden Tinggi disetujui: ${NO}`));
await shot('skk-lonceng');
await pop.getByRole('link').filter({ hasText: `Insiden Tinggi disetujui: ${NO}` }).first().click(); await wait(800);
assert.match(page.url(), new RegExp(`/insiden/${NO}$`));
await shot('skk-detail');
const s1 = await dash();
assert.equal(s1.verif, s0.verif + 1, 'angka nasional +1');
await shot('dashboard-skk');

// ===== 6. Andi (PIC): catatan + Hasil tindakan sebelumnya, Ajukan penutupan =====
await page.evaluate(([k]) => { const o = JSON.parse(localStorage.getItem(k)); o.state.role = 'pic'; localStorage.setItem(k, JSON.stringify(o)); }, [STORE]);
await page.goto(BASE + `/insiden/${NO}/tangani`); await wait(800);
await page.getByRole('textbox', { name: 'Catatan penanganan' }).fill('Kabel sementara dipasang, patroli BUJP ditambah di jalur sumur.');
await page.getByRole('radio', { name: 'Berhasil', exact: true }).click();
await shot('pic-catatan-hasil');
await btn('Simpan catatan').click(); await wait(500);
assert.match(await text(), /Hasil tindakan sebelumnya: Berhasil/);
await page.goto(BASE + `/insiden/${NO}/tangani?state=belum-lengkap`); await wait(800);
// data penutupan contoh (state demo belum-lengkap) + isian yang masih kosong
const fillIfEmpty = async (label, v) => { const el = page.getByRole('textbox', { name: label, exact: true }); if ((await el.count()) && !(await el.inputValue())) await el.fill(v); };
await fillIfEmpty('Ringkasan penanganan', 'Kabel diganti, panel dikunci, patroli malam ditambah. Sudah dilaporkan ke Polsek.');
await fillIfEmpty('Penjelasan penyebab', 'Panel listrik di lokasi terpencil tanpa CCTV.');
const res = page.getByRole('radiogroup', { name: 'Hasil pengamanan' }).getByRole('radio').first();
if ((await res.getAttribute('aria-checked')) !== 'true') await res.click();
await page.locator('input[aria-label="Pilih file bukti"]').setInputFiles({ name: 'bukti-panel.jpg', mimeType: 'image/jpeg', buffer: Buffer.alloc(2048, 1) }).catch(() => {});
await wait(300);
const cause = page.getByRole('button', { name: 'Penyebab utama', exact: true });
if (await cause.count()) { await cause.click(); await page.getByRole('listbox', { name: 'Penyebab utama' }).getByRole('option').first().click(); await wait(200); }
await shot('pic-data-penutupan');
const submitClose = btn('Ajukan penutupan');
if ((await submitClose.getAttribute('aria-disabled')) === 'true') console.log('belum lengkap:', (await text()).match(/Lengkapi[^\n]*/g));
await submitClose.click(); await wait(600);
console.log('setelah klik Ajukan penutupan:', page.url(), ((await text()).match(/[^\n]*(Lengkapi|lengkap|Penutupan diajukan|gagal)[^\n]*/g) ?? []).slice(0, 5));
if (await page.getByRole('dialog').count()) {
  const dl = page.getByRole('dialog').last();
  const ok = dl.getByRole('button').filter({ hasText: /Ajukan|Kirim/ }).last();
  await ok.click(); await wait(800);
}
const afterPic = await page.evaluate(([k, no]) => JSON.parse(localStorage.getItem(k)).state.incidents.find((i) => i.no === no).status, [STORE, NO]);
log('status setelah PIC', afterPic, (await text()).match(/Lengkapi[^\n]*/g)?.join(' / ') ?? '');
assert.equal(afterPic, 'minta-ditutup', 'Ajukan penutupan');
await shot('pic-ajukan-penutupan');

// ===== 7. Sari: Tutup insiden =====
await page.evaluate(([k]) => { const o = JSON.parse(localStorage.getItem(k)); o.state.role = 'pejabat'; localStorage.setItem(k, JSON.stringify(o)); }, [STORE]);
await page.goto(BASE + `/insiden/${NO}`); await wait(900);
await page.locator('button:visible', { hasText: /^Tutup insiden$/ }).first().click(); await wait(400);
if (await page.getByRole('alertdialog').count()) { await page.getByRole('alertdialog').getByRole('button', { name: 'Tetap tutup' }).click(); await wait(300); }
const tdl = page.getByRole('dialog', { name: 'Tutup insiden ini?' });
const boxes = tdl.getByRole('checkbox');
for (let i = 0; i < (await boxes.count()); i++) if (!(await boxes.nth(i).isChecked())) await boxes.nth(i).check().catch(() => {});
await tdl.getByRole('button', { name: /Tutup insiden/ }).click(); await wait(900);
const closed = await page.evaluate(([k, no]) => JSON.parse(localStorage.getItem(k)).state.incidents.find((i) => i.no === no).status, [STORE, NO]);
assert.equal(closed, 'ditutup');
await shot('pejabat-tutup');

// ===== 8. Dashboard KKKS lalu SKK =====
const d3 = await dash();
log('setelah ditutup', JSON.stringify({ ...d3, t: undefined }));
assert.equal(d3.verif, d0.verif + 1);
assert.equal(d3.dt, d0.dt + 1, 'pindah ke Ditutup');
assert.equal(d3.dp, d0.dp, 'keluar dari Dalam penanganan');
assert.match(d3.t, /Kategori insiden terbanyak[\s\S]*Pencurian/); // 3 Des ADJ2-01: judul kartu "Kategori"
assert.match(d3.t, /Median lama penanganan\n\d+/);
await page.getByRole('button', { name: /^Ditutup/ }).first().click(); await wait(400);
assert.match(await text(), new RegExp(`${NO}Baru`), 'badge Baru di Ditutup');
await shot('dashboard-kkks-ditutup-baru');
await page.evaluate(([k]) => { const o = JSON.parse(localStorage.getItem(k)); o.state.role = 'pengawas'; localStorage.setItem(k, JSON.stringify(o)); }, [STORE]);
const s2 = await dash();
log('SKK', s1.verif, '→', s2.verif);
assert.equal(s2.verif, s1.verif, 'angka nasional tetap terhitung setelah ditutup');
await shot('dashboard-skk-akhir');

// ===== 9a. Variasi: waktu kejadian 2 hari lalu → Alasan terlambat lapor, tag Dilaporkan > 24 jam =====
await page.evaluate(([k]) => { const o = JSON.parse(localStorage.getItem(k)); o.state.role = 'pelapor'; localStorage.setItem(k, JSON.stringify(o)); }, [STORE]);
await page.goto(BASE + '/insiden/baru/temuan'); await wait(600);
await page.getByRole('textbox', { name: 'Ceritakan kejadian' }).fill(STORY.replace('Tadi jam 1 malam', 'Kemarin lusa jam 1 malam'));
await btn('Kirim').click();
await page.getByRole('button', { name: /Pakai semua yang tersisa/ }).click({ timeout: 8000 }); await wait(300);
await btn('Buka peta').click(); await wait(300); await btn('Pilih lokasi ini').click(); await wait(300);
await page.getByRole('textbox', { name: 'Tanggal' }).fill('26 Okt 2026').catch(() => {});
await page.evaluate(() => {
  const k = 'perisai-insiden-demo/draft/v1'; const o = JSON.parse(localStorage.getItem(k) ?? 'null');
  if (o?.state?.draft) { o.state.draft.date = '2026-10-26'; localStorage.setItem(k, JSON.stringify(o)); }
});
await page.reload(); await wait(800);
assert.match(await text(), /Dilaporkan lebih dari 24 jam setelah kejadian/);
await page.getByLabel('Alasan terlambat lapor').fill('Lokasi terpencil tanpa sinyal, kejadian baru diketahui saat patroli pagi.');
await shot('variasi-alasan-terlambat');
await next(); await next(); await next();
await btn('Ajukan').click(); await wait(300);
await page.getByRole('dialog').getByRole('button', { name: 'Ajukan laporan' }).click(); await wait(800);
const lateNo = page.url().split('/').pop();
assert.match(await text(), /Dilaporkan > 24 jam/);
await shot('variasi-detail-terlambat');

// ===== 9b. Review: Gabung ke 0007 → V23/V24 =====
await page.evaluate(([k]) => { const o = JSON.parse(localStorage.getItem(k)); o.state.role = 'pejabat'; localStorage.setItem(k, JSON.stringify(o)); }, [STORE]);
await page.goto(BASE + '/insiden'); await wait(500);
assert.match(await text(), /Dilaporkan > 24 jam/, 'tag di Daftar');
await page.goto(BASE + `/insiden/${lateNo}/review`); await wait(800);
await page.getByRole('radio', { name: /INS-SEN-2026-0007/ }).first().click();
await btn('Gabung ke INS-SEN-2026-0007').click(); await wait(300);
await page.getByRole('dialog', { name: 'Gabung laporan ini?' }).getByRole('button', { name: 'Gabung', exact: true }).click(); await wait(900);
assert.ok(page.url().endsWith("INS-SEN-2026-0007?detail=1"), page.url());
const tg = await text();
assert.match(tg, new RegExp(`${lateNo} digabung ke insiden ini\\. Pelapornya sudah diberi tahu\\.`));
assert.match(tg, /Laporan yang digabung · 1/);
await shot('gabung-tujuan');
await page.goto(BASE + `/insiden/${lateNo}`); await wait(700);
assert.match(await text(), /Digabung ke INS-SEN-2026-0007/);
assert.match(await text(), /Dibatalkan/);
await shot('gabung-sumber');

// ===== 9c. WhatsApp: draf berisi ringkasan kronologi AI =====
await page.evaluate(([k]) => { const o = JSON.parse(localStorage.getItem(k)); o.state.role = 'pelapor'; localStorage.setItem(k, JSON.stringify(o)); }, [STORE]);
await page.goto(BASE + '/insiden/wa/pesan/WAM-009'); await wait(800);
await page.getByRole('button', { name: /Jadikan draf laporan/ }).first().click(); await wait(1800);
const story = await page.getByLabel('Apa yang terjadi?').inputValue();
log('kronologi WA', story);
assert.match(story, /^Sekitar pukul 02\.30/);
assert.ok(!/Lapor ndan|Mohon petunjuk|Joko/.test(story));
assert.match(await text(), /Laporan pihak lain · Joko \(Danru BUJP\)/);
await shot('wa-kronologi');
await btn('Bandingkan dengan pesan asli').click(); await wait(400);
assert.ok(await page.locator('mark').count() > 0, 'bagian yang dipakai AI disorot');
await shot('wa-bandingkan');

// ===== 10. Kategori ADJ2-01 di filter Daftar =====
await page.goto(BASE + '/insiden'); await wait(500);
await page.getByRole('button', { name: /Filter/ }).first().click(); await wait(300);
await page.getByRole('button', { name: /^Kategori:/ }).click(); await wait(300);
const kat = await page.getByRole('dialog', { name: 'Filter insiden' }).innerText();
for (const k of ['Blokade', 'Pencurian Minyak', 'Penyanderaan', 'Trespassing', 'Unjuk Rasa', 'Lainnya']) assert.ok(kat.includes(k), k);
for (const k of ['Kebakaran', 'Kecelakaan kerja', 'Pencurian/Perampokan', 'Kasus tanah']) assert.ok(!kat.includes(k), k);
await shot('filter-kategori');
await noCopilot('daftar');

assert.deepEqual(errs, [], 'console bersih');
console.log('\nE2E demo OK ·', n, 'screenshot di', OUT);
await b.close();
