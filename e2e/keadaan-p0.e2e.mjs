// e2e P0 Keparahan PTK + Keadaan (prompt 10 Des, Kriteria terima P0). Jalankan dev server (npx vite --port 5173), lalu:
// node e2e/keadaan-p0.e2e.mjs. Screenshot ke e2e/out/keadaan-p0-*.png.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { chromium } from 'playwright-core';

const BASE = process.env.E2E_URL ?? 'http://localhost:5173';
const OUT = 'e2e/out';
fs.mkdirSync(OUT, { recursive: true });
const STORE = 'perisai-insiden-demo/insiden/v3';
const DRAFT = 'perisai-insiden-demo/draft/v1';

const b = await chromium.launch({ executablePath: process.env.CHROME_PATH ?? 'C:/Program Files/Google/Chrome/Application/chrome.exe' });
const page = await b.newContext({ viewport: { width: 1440, height: 960 } }).then((c) => c.newPage());
const errs = [];
page.on('pageerror', (e) => errs.push('pageerror ' + e.message));
page.on('console', (m) => { if (m.type() === 'error' && !/Failed to load resource|React Router Future|tile\.openstreetmap/.test(m.text())) errs.push(m.text().slice(0, 200)); });
const wait = (ms) => page.waitForTimeout(ms);
const shot = (name, full = true) => page.screenshot({ path: `${OUT}/keadaan-p0-${name}.png`, fullPage: full });
const text = () => page.locator('body').innerText();
const LBL = { pelapor: 'Pelapor KKKS', pejabat: 'Pejabat Berwenang KKKS', pic: 'Koordinator Security', pengawas: 'Pengawas SKK' };
const asRole = async (role, url) => {
  await page.goto(BASE + '/insiden'); await wait(500);
  await page.getByRole('button', { name: /^Menu akun/ }).click();
  await page.getByRole('menu').getByText(LBL[role], { exact: true }).first().click();
  await wait(250);
  await page.goto(BASE + url); await wait(700);
};
const patchDraft = async (p) => {
  await page.evaluate(([k, p]) => { const E = { hasImpact: null, kind: 'insiden', date: '', time: '', title: '', locationName: '', lat: null, lng: null, wk: '', patokan: '', story: '', infoSource: null, reportedBy: '', statusAwal: null, lateReason: '', category: null, categoryOther: '', jenis: null, jenisOther: '', securityImpact: '', axes: [], lossIdr: null, lossUnknown: false, ops: null, opsUnknown: false, opsHours: null, ongoing: false, casualties: {}, envNote: '', dataNote: '', sistem: null, evakuasi: null, tumpahan: null, korbanLuar: false, keadaan: null, keadaanManual: false, keadaanAlasan: '', severity: null, severityManual: false, severityReason: '', handledBy: [], handledOther: null, initialAction: '', reviewers: null, attachments: [], aiFilled: [] };
    const o = JSON.parse(localStorage.getItem(k)) ?? { state: { draft: E, baseline: '' }, version: 3 };
    o.state.draft = { ...E, ...o.state.draft, ...p }; localStorage.setItem(k, JSON.stringify(o)); }, [DRAFT, p]);
};

// data contoh bersih
await page.goto(BASE + '/insiden'); await wait(400);
await page.evaluate(() => { localStorage.clear(); sessionStorage.clear(); localStorage.setItem('perisai-insiden-demo/mode/v1', 'contoh'); });
await page.goto(BASE + '/insiden'); await wait(800);
await asRole('pelapor', '/insiden/baru/temuan');

// 1 · Cerita ADR-07: Sangat rendah "kerugian ± USD 1.156", Mendesak "karena operasi terganggu", tanpa banner
const ADR07 = {
  hasImpact: 'ya', kind: 'insiden', date: '2026-10-28', time: '01:00', title: 'Pencurian kabel pompa sumur ADR-07 (uji 10 Des)',
  locationName: 'Sumur ADR-07', lat: -2.98512, lng: 104.04213, wk: 'WK Andalas Darat', patokan: 'Sumur ADR-07', infoSource: 'langsung', lateReason: 'Uji e2e P0, laporan susulan.',
  story: 'Kabel pompa dipotong orang tak dikenal, pompa mati 6 jam.', statusAwal: 'belum', category: 'Pencurian', securityImpact: 'Kabel pompa hilang.',
  axes: ['prop'], lossIdr: 18_500_000, ops: 'berhenti', opsHours: 6, evakuasi: 'tidak',
  initialAction: 'Area panel diberi garis pembatas, aliran listrik pompa dimatikan.',
};
await patchDraft(ADR07);
await page.goto(BASE + '/insiden/baru/kejadian'); await wait(800);
let t = await text();
assert.match(t, /Sangat rendah karena kerugian ± USD 1\.156 \(di bawah USD 100 ribu\) dan tanpa korban\./);
assert.match(t, /Disarankan Mendesak karena operasi terganggu\./);
assert.ok(!t.includes('SKK Migas langsung diberi tahu setelah Pejabat Berwenang menyetujui'), 'Mendesak tanpa banner');
await shot('1-adr07-mendesak');

// 2 · Evakuasi sebagian → Darurat + banner kuning
await page.getByRole('radiogroup', { name: 'Evakuasi personel' }).getByRole('radio', { name: 'Sebagian personel', exact: true }).click(); await wait(300);
t = await text();
assert.match(t, /Disarankan Darurat karena evakuasi sebagian personel\./);
assert.match(t, /SKK Migas langsung diberi tahu setelah Pejabat Berwenang menyetujui, karena keadaan Darurat\./);
await shot('2-evakuasi-darurat');

// 3 · Menurunkan saran tanpa alasan → galat V-1
await page.getByRole('button', { name: 'Pilih keadaan lain' }).click();
await page.getByRole('radio', { name: /Tanpa keadaan/ }).click(); await wait(200);
await page.getByRole('button', { name: 'Berikutnya' }).click(); await wait(300);
assert.match(await text(), /Tulis alasan memilih keadaan ini \(min\. 10 karakter\)\./);
await shot('3-turun-tanpa-alasan');
await page.getByRole('radio', { name: /Darurat/ }).click(); await wait(200);

// 4 · Ajukan sebagai Budi
await page.getByRole('button', { name: 'Berikutnya' }).click(); await wait(500);
await page.goto(BASE + '/insiden/baru/ringkasan'); await wait(800);
await page.getByRole('button', { name: /^Ajukan/ }).last().click(); await wait(400);
const dlg = page.getByRole('dialog', { name: 'Ajukan laporan?' });
assert.match(await dlg.innerText(), /Darurat/);
await dlg.getByRole('button', { name: /Ajukan laporan/ }).click(); await wait(900);
const no = page.url().match(/INS-SEN-\d{4}-\d{4}/)?.[0];
assert.ok(no, 'nomor insiden baru: ' + page.url());
console.log('· diajukan', no);

// 5 · Hendra (SKK) tidak melihat insiden ini di daftar, detail, lonceng
await asRole('pengawas', '/insiden');
assert.ok(!(await text()).includes(ADR07.title), 'SKK tidak melihat di daftar');
await page.goto(BASE + '/insiden/' + no); await wait(700);
assert.ok(!(await text()).includes(ADR07.title), 'SKK tidak melihat lewat tautan langsung');
await shot('5-skk-tidak-melihat');

// 6 · Sari menyetujui → Hendra melihat, lonceng berisi notifikasi
await asRole('pejabat', `/insiden/${no}/review`);
await page.getByRole('button', { name: 'Setujui' }).first().click(); await wait(300);
await page.getByRole('dialog').getByRole('button', { name: /Setujui insiden/ }).click(); await wait(900);
await asRole('pengawas', '/insiden');
assert.ok((await text()).includes(ADR07.title), 'SKK melihat setelah disetujui');
await page.getByRole('button', { name: /^Notifikasi/ }).first().click(); await wait(300);
assert.match(await page.getByRole('dialog', { name: 'Notifikasi' }).innerText(), new RegExp(`${no} · keadaan Darurat`));
await shot('6-skk-lonceng');
await page.goto(BASE + '/dev/email/ei2'); await wait(500);
assert.match(await text(), /Insiden berkeadaan Darurat/);
await shot('6b-email-ei2');

// 7 · Andi: 0005 Mendesak → Ubah keadaan Darurat (alasan) → SKK diberi tahu; Akhiri keadaan
await asRole('pic', '/insiden/INS-SEN-2026-0005');
await page.getByRole('button', { name: 'Ubah keadaan' }).click(); await wait(200);
await page.getByRole('radio', { name: /Darurat/ }).click();
await page.getByLabel('Alasan perubahan keadaan').fill('Satu petugas dirawat di RS setelah bentrok.');
await page.getByRole('dialog').getByRole('button', { name: 'Simpan' }).click(); await wait(500);
assert.match(await text(), /SKK Migas diberi tahu/);
await shot('7-ubah-keadaan');
await page.getByRole('button', { name: 'Akhiri keadaan' }).click(); await wait(200);
await page.getByLabel('Keterangan keadaan berakhir').fill('Massa membubarkan diri, akses dibuka.');
await page.getByRole('dialog').getByRole('button', { name: 'Akhiri keadaan' }).click(); await wait(500);
assert.match(await text(), /berakhir/);
await shot('7b-akhiri-keadaan');
await asRole('pengawas', '/insiden');
await page.getByRole('button', { name: /^Notifikasi/ }).first().click(); await wait(300);
const bell = await page.getByRole('dialog', { name: 'Notifikasi' }).innerText();
assert.match(bell, /INS-SEN-2026-0005 · keadaan naik ke Darurat/);
assert.match(bell, /INS-SEN-2026-0005 · keadaan Darurat berakhir/);

// 8 · Daftar dengan filter dari URL (?keadaan=darurat,krisis)
await asRole('pengawas', '/insiden?keadaan=darurat,krisis');
t = await text();
assert.match(t, /Keadaan: Darurat/);
assert.ok(t.includes('Blokade akses SP-3 oleh massa'));
await shot('8-filter-url');

assert.deepEqual(errs, [], 'console bersih');
console.log('\nE2E P0 keadaan OK');
await b.close();
