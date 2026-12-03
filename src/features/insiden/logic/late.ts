// ADJ2-07 (masih usulan, nilai usulan dipakai): laporan awal 1×24 jam.
// - Tag "Dilaporkan > 24 jam" bila waktu diajukan > 24 jam setelah waktu kejadian (Detail, Daftar, Review).
// - "Alasan terlambat lapor" wajib di langkah 1 bila waktu kejadian > 24 jam sebelum sekarang.
import { demoNow } from '@/services/mock/clock';
import type { Incident } from '@/services/types';

export const LATE_HOURS = 24;
export const LATE_TAG = 'Dilaporkan > 24 jam';

const ms = (iso: string) => new Date(iso.length === 16 ? iso + ':00' : iso).getTime();

/** Selisih jam antara dua waktu lokal ISO (b − a). */
export const hoursBetween = (a: string, b: string) => (ms(b) - ms(a)) / 3_600_000;

/** Langkah 1: waktu kejadian lebih dari 24 jam sebelum sekarang (jam demo). */
export function needsLateReason(date: string, time: string, now = demoNow()): boolean {
  if (!date || !time) return false;
  return hoursBetween(`${date}T${time}:00`, now) > LATE_HOURS;
}

/** Waktu insiden pertama kali diajukan (entri riwayat "Mengajukan laporan"). */
export function submittedAt(i: Incident): string | null {
  return i.timeline?.find((t) => /^Mengajukan laporan/.test(t.text))?.at ?? null;
}

/** Tag "Dilaporkan > 24 jam": diajukan lebih dari 24 jam setelah kejadian. */
export function reportedLate(i: Incident): boolean {
  if (i.status === 'draf') return false;
  const at = submittedAt(i);
  return !!at && hoursBetween(i.occurredAt, at) > LATE_HOURS;
}

/** "3 hari 8 jam" / "26 jam" untuk banner dan kartu Dilaporkan > 24 jam (board I12t/I15t). */
export function durText(h: number): string {
  const t = Math.max(0, Math.round(h));
  const d = Math.floor(t / 24), r = t % 24;
  return d ? `${d} hari${r ? ` ${r} jam` : ''}` : `${r} jam`;
}
