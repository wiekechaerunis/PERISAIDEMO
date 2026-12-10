// Screenshot board desain Tindak lanjut (artifact 7i194j7BZnLAJEmyPaRzjd) yang disimpan di design-ref/tl/project, untuk dibandingkan
// berdampingan dengan screenshot aplikasi (e2e/paritas-tl.e2e.mjs). Board butuh support.js (runtime dc) + ds/ yang disalin dari
// design-ref/project. Server statis kecil di port acak. Hasil: e2e/out/paritas/tl-{list|detail}-{persona}-board.png
// Jalankan: node e2e/paritas-tl-board.mjs
import { chromium } from 'playwright-core';
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';

const ROOT = path.resolve('design-ref/tl/project');
const OUT = 'e2e/out/paritas';
const CHROME = process.env.CHROME_PATH ?? 'C:/Program Files/Google/Chrome/Application/chrome.exe';
fs.mkdirSync(OUT, { recursive: true });
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml', '.json': 'application/json' };
const server = http.createServer((req, res) => {
  const f = path.join(ROOT, decodeURIComponent(new URL(req.url, 'http://x').pathname));
  if (!f.startsWith(ROOT) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { res.writeHead(404); res.end(); return; }
  res.writeHead(200, { 'content-type': TYPES[path.extname(f)] ?? 'application/octet-stream' });
  fs.createReadStream(f).pipe(res);
}).listen(0);
const PORT = server.address().port;

const BOARDS = [
  ['TLD1-DitugaskanKeSaya', 'list-rudi', 900],
  ['TLD2-SayaTugaskan', 'list-andi', 900],
  ['TLD3-SemuaFilter', 'list-sari', 900],
  ['TLD4-SKK', 'list-hendra', 900],
  ['T14N-PengerjaanSatuKartu', 'detail-rudi', 1500],
  ['T17-Verifikasi', 'detail-andi', 1400],
  ['TLS1-DetailSKK', 'detail-hendra', 1300],
  ['TLP1-MintaPerpanjangan', 'dialog-perpanjangan-rudi', 1240],
];
const browser = await chromium.launch({ executablePath: CHROME, headless: true });
for (const [file, name, h] of BOARDS) {
  const page = await (await browser.newContext({ viewport: { width: 1366, height: h }, deviceScaleFactor: 1 })).newPage();
  await page.goto(`http://localhost:${PORT}/${file}.dc.html`);
  await page.waitForTimeout(1500);
  await page.screenshot({ path: `${OUT}/tl-${name}-board.png`, fullPage: true });
  console.log('  ✓ ' + name + '-board');
}
await browser.close();
server.close();
