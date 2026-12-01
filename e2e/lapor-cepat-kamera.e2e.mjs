// e2e kamera sungguhan Lapor cepat (getUserMedia + MediaRecorder) memakai kamera palsu Chrome.
// Jalankan dev server dulu: npx vite --port 5200, lalu node e2e/lapor-cepat-kamera.e2e.mjs.
import assert from 'node:assert/strict';
import { chromium } from 'playwright-core';

const BASE = process.env.E2E_URL ?? 'http://localhost:5200';
const b = await chromium.launch({
  executablePath: process.env.CHROME_PATH ?? 'C:/Program Files/Google/Chrome/Application/chrome.exe',
  args: ['--use-fake-ui-for-media-stream', '--use-fake-device-for-media-stream'],
});
const ctx = await b.newContext({ viewport: { width: 375, height: 812 }, permissions: ['camera'] });
const page = await ctx.newPage();
const errs = [];
page.on('pageerror', (e) => errs.push('pageerror ' + e.message));
page.on('console', (m) => { if (m.type() === 'error' && !/Failed to load resource|React Router Future/.test(m.text())) errs.push(m.text().slice(0, 200)); });
const wait = (ms) => page.waitForTimeout(ms);

await page.goto(BASE + '/insiden'); await wait(300);
await page.evaluate(() => { localStorage.setItem('perisai-insiden-demo/lc-panduan/v1', JSON.stringify(['Budi Santoso'])); });
await page.goto(BASE + '/insiden'); await wait(500);
await page.getByRole('button', { name: 'Buat laporan' }).click();
await page.getByRole('dialog', { name: 'Buat laporan' }).getByRole('button', { name: 'Lanjut' }).click();
await wait(1500);
const live = await page.evaluate(() => { const v = document.querySelector('.lc .vf video'); return { shown: v && getComputedStyle(v).display !== 'none', w: v?.videoWidth, playing: v && !v.paused }; });
assert.ok(live.shown && live.w > 0, 'pratinjau kamera tampil: ' + JSON.stringify(live));
const sh = page.locator('.lc .shut');
await sh.dispatchEvent('pointerdown'); await sh.dispatchEvent('pointerup'); await wait(600);
await sh.dispatchEvent('pointerdown'); await wait(2200); await sh.dispatchEvent('pointerup'); await wait(1500);
const media = await page.evaluate(() => [...document.querySelectorAll('.lc .strip .th')].map((t) => ({ aria: t.getAttribute('aria-label'), img: !!t.querySelector('img') })));
assert.equal(media.length, 2);
assert.ok(media[0].img, 'foto dari kamera tampil di thumbnail');
assert.match(media[1].aria, /^Video 0:0[12]/);
await page.screenshot({ path: 'screenshots/lapor-cepat/LC1-KameraLive.png' });
// putar video hasil rekaman di penampil
await wait(3000);
await page.locator('.lc .strip .th').nth(1).click(); await wait(300);
const vid = await page.evaluate(() => { const v = document.querySelector('.viewer-img video'); return v ? { src: !!v.src } : null; });
// Chrome dengan kamera palsu tidak bisa memulai MediaRecorder; rekaman lalu jatuh ke video contoh (LC1u). Di HP sungguhan
// video hasil rekaman diputar di penampil.
const canRecord = await page.evaluate(() => { try { const r = new MediaRecorder(document.querySelector('.lc .vf video')?.srcObject ?? new MediaStream()); r.start(); r.stop(); return true; } catch { return false; } });
if (canRecord) assert.ok(vid?.src, 'video rekaman bisa diputar');
else assert.ok(await page.getByText('Video tidak bisa diputar di browser ini.').isVisible(), 'cadangan LC1u');
console.log(JSON.stringify({ live, media }, null, 1));
console.log('console errors:', errs.length ? errs : 'tidak ada');
assert.equal(errs.length, 0);
await b.close();
