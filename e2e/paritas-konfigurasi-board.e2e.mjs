// Screenshot board Konfigurasi (design-ref/project, runtime dc dari support.js) di 1366 px, DSF 1, untuk dibandingkan dengan
// e2e/out/paritas/konfigurasi-*-{rina,dewi}.png. Jalankan: node e2e/paritas-konfigurasi-board.e2e.mjs (server statis di port 5197).
import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import { chromium } from 'playwright-core';

const ROOT = path.resolve('design-ref/project');
const OUT = 'e2e/out/paritas';
fs.mkdirSync(OUT, { recursive: true });
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml', '.png': 'image/png', '.json': 'application/json', '.woff2': 'font/woff2' };
const srv = http.createServer((req, res) => {
  const p = path.join(ROOT, decodeURIComponent(new URL(req.url, 'http://x').pathname));
  if (!p.startsWith(ROOT) || !fs.existsSync(p) || fs.statSync(p).isDirectory()) { res.writeHead(404); res.end(); return; }
  res.writeHead(200, { 'content-type': TYPES[path.extname(p)] ?? 'application/octet-stream' });
  fs.createReadStream(p).pipe(res);
}).listen(5197);
const BOARDS = [
  ['daftar', 'CFG-Daftar'], ['matriks', 'CFG-MatriksKeparahan'], ['pemeriksaan', 'CFG-PemeriksaanLaporan'], ['tenggat', 'CFG-Tenggat'],
  ['kategori', 'CFG-KategoriJenis'], ['kategori-hanyalihat', 'CFG-KategoriJenis-HanyaLihat'], ['kategori-tambah', 'CFG-KategoriJenis-Tambah'],
  ['kategori-riwayat', 'CFG-KategoriJenis-Riwayat'], ['penyebab', 'CFG-PenyebabFaktor'], ['penyebab-tambah', 'CFG-PenyebabFaktor-Tambah'],
];
const b = await chromium.launch({ executablePath: process.env.CHROME_PATH ?? 'C:/Program Files/Google/Chrome/Application/chrome.exe' });
const page = await b.newPage({ viewport: { width: 1366, height: 900 }, deviceScaleFactor: 1 });
for (const [n, f] of BOARDS) {
  await page.goto(`http://localhost:5197/${f}.dc.html`); await page.waitForTimeout(2500);
  await page.screenshot({ path: `${OUT}/konfigurasi-${n}-board.png`, fullPage: true });
  console.log('·', n, (await page.locator('body').innerText()).length, 'karakter');
}
await b.close();
srv.close();
