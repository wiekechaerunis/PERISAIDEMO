// Jam demo tunggal (B7, gladi 3 Des H7): semua logika demo membaca `demoNow()`, bukan jam browser.
// Data contoh mulai 28 Okt 2026 13:00 WIB; Mulai kosong mulai 3 Des 2026 07:00 WIB (sesuai "data per 3 Des" di dashboard).
// Aturan maju (ASSUMPTIONS A160): setiap aksi demo +2 jam; lewat 17:00 → 07:00 hari kerja berikutnya; "Mulai kerjakan" dan
// "Ajukan selesai" tindak lanjut +1 hari kerja. Jam disimpan di localStorage supaya tidak mundur setelah muat ulang.
import { addWorkingDays, WORK_CALENDAR } from '@/lib/workdays';
import { isEmptyMode } from './demoMode';

export const DEMO_START = '2026-10-28T13:00:00';
export const DEMO_START_KOSONG = '2026-12-03T07:00:00';
const KEY = 'perisai-insiden-demo/clock/v1';
const OPEN = 7;
const CLOSE = 17;

const startFor = () => (isEmptyMode() ? DEMO_START_KOSONG : DEMO_START);
const modeKey = () => (isEmptyMode() ? 'kosong' : 'contoh');

const load = (): string => {
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) {
      const v = JSON.parse(raw) as { mode: string; at: string };
      if (v.mode === modeKey() && /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}$/.test(v.at)) return v.at;
    }
  } catch {
    /* tanpa localStorage (uji) */
  }
  return startFor();
};
let current = load();
const persist = () => {
  try { localStorage.setItem(KEY, JSON.stringify({ mode: modeKey(), at: current })); } catch { /* abaikan */ }
};

const pad = (n: number) => String(n).padStart(2, '0');
const fmt = (ms: number) => {
  const d = new Date(ms);
  return `${d.getUTCFullYear()}-${pad(d.getUTCMonth() + 1)}-${pad(d.getUTCDate())}T${pad(d.getUTCHours())}:${pad(d.getUTCMinutes())}:${pad(d.getUTCSeconds())}`;
};
const isWorkday = (day: string) => {
  const w = new Date(day + 'T00:00:00Z').getUTCDay();
  return w !== 0 && w !== 6 && !WORK_CALENDAR.includes(day);
};
/** Geser ke jam kerja: sebelum 07:00 → 07:00; lewat 17:00 atau hari libur → 07:00 hari kerja berikutnya. */
export function toWorkHours(iso: string): string {
  const day = iso.slice(0, 10);
  const h = Number(iso.slice(11, 13)) + Number(iso.slice(14, 16)) / 60;
  if (!isWorkday(day) || h > CLOSE) return `${addWorkingDays(day, 1)}T${pad(OPEN)}:00:00`;
  if (h < OPEN) return `${day}T${pad(OPEN)}:00:00`;
  return iso;
}

/** Waktu demo sekarang (ISO lokal WIB tanpa zona). */
export const demoNow = (): string => current;
/** Maju `minutes` menit apa adanya (dipakai uji dan alat lama). */
export const advanceDemo = (minutes: number): string => {
  current = fmt(new Date(current + 'Z').getTime() + minutes * 60_000);
  persist();
  return current;
};
/** Satu aksi demo: +2 jam, dibatasi jam kerja 07:00–17:00 hari kerja. */
export const tickAction = (): string => {
  current = toWorkHours(fmt(new Date(current + 'Z').getTime() + 120 * 60_000));
  persist();
  return current;
};
/** "Mulai kerjakan" / "Ajukan selesai" tindak lanjut: +1 hari kerja, jam tetap. */
export const tickWorkDay = (): string => {
  current = toWorkHours(addWorkingDays(current, 1));
  persist();
  return current;
};
export const setDemoNow = (iso: string) => { current = iso; persist(); };
export const resetDemoClock = () => { current = startFor(); persist(); };
