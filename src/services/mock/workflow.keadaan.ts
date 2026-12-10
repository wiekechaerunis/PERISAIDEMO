// Keadaan selama penanganan (INS-09 FR-INS-241..244, 250): Ubah keadaan, Akhiri keadaan, update berkala.
// SKK diberi tahu (lonceng + email) bila keadaan naik ke Darurat/Krisis, dan bila keadaan Darurat/Krisis berakhir.
import { demoNow } from '@/services/mock/clock';
import { KEADAAN_LABEL, keadaanRank, notifiesSkkKeadaan, updateJam, type Keadaan } from '@/lib/severity';
import { addHours, keadaanAktif, waktuOf } from '@/features/insiden/logic/keadaan';
import type { Incident } from '../types';
import type { DecisionResult, Slice } from './workflow';

const stamp = (by: string, text: string, at = demoNow()) => ({ at, by, text });
const find = (s: Slice, no: string) => s.incidents.find((i) => i.no === no);
const put = (s: Slice, i: Incident): Slice => ({ ...s, incidents: s.incidents.map((x) => (x.no === i.no ? i : x)) });
export const MIN_ALASAN_KEADAAN = 10;
const ACTIVE = ['dalam-penanganan', 'minta-ditutup'];

/** Ubah keadaan (P12k): alasan wajib. Naik ke Darurat/Krisis → SKK diberi tahu (EI.21). Kosong tidak dipakai di sini (pakai Akhiri). */
export function ubahKeadaan(s: Slice, no: string, by: string, to: Keadaan, reason: string): DecisionResult {
  const i = find(s, no);
  if (!i || !ACTIVE.includes(i.status)) return { ok: false, reason: 'Insiden tidak dalam penanganan.' };
  if (reason.trim().length < MIN_ALASAN_KEADAAN) return { ok: false, reason: 'Tulis alasan memilih keadaan ini (min. 10 karakter).' };
  const from = keadaanAktif(i);
  if (from === to) return { ok: false, reason: 'Pilih keadaan yang berbeda dari keadaan saat ini.' };
  const now = demoNow();
  const naikKeSkk = notifiesSkkKeadaan(to) && keadaanRank(to) > keadaanRank(from) && !notifiesSkkKeadaan(from);
  const next: Incident = {
    ...i, keadaan: to, keadaanMulai: from ? i.keadaanMulai : now, keadaanBerakhir: undefined, keadaanKeteranganAkhir: undefined, keadaanBerakhirOleh: undefined,
    keadaanUpdateTerakhir: now, updateBerikutnya: addHours(now, updateJam(to, waktuOf(s.config))),
    skkKeadaanNotifiedAt: naikKeSkk ? now : i.skkKeadaanNotifiedAt,
    timeline: [
      ...(i.timeline ?? []),
      stamp(by, `Keadaan: ${from ? KEADAAN_LABEL[from] : 'Tanpa keadaan'} → ${KEADAAN_LABEL[to]}. Alasan: ${reason.trim()}`),
      ...(naikKeSkk ? [stamp('Sistem', `SKK Migas diberi tahu: keadaan naik ke ${KEADAAN_LABEL[to]}.`)] : []),
    ],
  };
  return { ok: true, state: put(s, next), skkNotified: naikKeSkk };
}

/** Kesalahan waktu berakhir: tidak sebelum keadaan dinyatakan, tidak setelah sekarang (FR-INS-243). */
export function berakhirError(i: Incident, at: string, now = demoNow()): string | null {
  if (!at) return 'Isi waktu keadaan berakhir.';
  const start = i.keadaanMulai ?? i.occurredAt;
  if (at < start.slice(0, 16)) return 'Waktu berakhir tidak boleh sebelum keadaan dinyatakan.';
  if (at > now.slice(0, 16)) return 'Waktu berakhir tidak boleh setelah sekarang.';
  return null;
}

/** Akhiri keadaan (P12b, juga dipakai saat Ajukan penutupan FR-INS-250): pengingat berhenti; bila D/K, SKK diberi tahu (EI.23). */
export function akhiriKeadaan(s: Slice, no: string, by: string, at: string, keterangan: string): DecisionResult {
  const i = find(s, no);
  if (!i) return { ok: false, reason: 'Insiden tidak ditemukan.' };
  const kd = keadaanAktif(i);
  if (!kd) return { ok: false, reason: 'Keadaan sudah berakhir.' };
  const bad = berakhirError(i, at);
  if (bad) return { ok: false, reason: bad };
  if (!keterangan.trim()) return { ok: false, reason: 'Isi keterangan.' };
  const iso = at.length === 16 ? at + ':00' : at;
  const dk = notifiesSkkKeadaan(kd);
  const next: Incident = {
    ...i, keadaanBerakhir: iso, keadaanKeteranganAkhir: keterangan.trim(), keadaanBerakhirOleh: by, updateBerikutnya: undefined,
    timeline: [
      ...(i.timeline ?? []),
      stamp(by, `Keadaan ${KEADAAN_LABEL[kd]} berakhir ${iso.slice(0, 16).replace('T', ' ')}. Keterangan: ${keterangan.trim()}`),
      ...(dk ? [stamp('Sistem', `SKK Migas diberi tahu: keadaan ${KEADAAN_LABEL[kd]} berakhir.`)] : []),
    ],
  };
  return { ok: true, state: put(s, next), skkNotified: dk };
}

/** Catatan penanganan saat keadaan aktif dihitung sebagai update keadaan (jadwal berikutnya dihitung ulang). */
export function touchKeadaanUpdate(i: Incident, cfg: Slice['config'], now = demoNow()): Partial<Incident> {
  const kd = keadaanAktif(i);
  return kd ? { keadaanUpdateTerakhir: now, updateBerikutnya: addHours(now, updateJam(kd, waktuOf(cfg))) } : {};
}
