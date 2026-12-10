// Perbarui dampak selama penanganan dan Koreksi data setelah ditutup (ADJ-07; board PD1, PD1m, PD2, PD3). Fungsi murni.
// - Naik: level baru langsung berlaku (PTK, INS-09 FR-INS-248); tenggat = min(tenggat lama, waktu kenaikan + tenggat level baru);
// - Keadaan (FR-INS-246/247): saran naik hanya saran; PIC memilih Pakai (SKK diberi tahu bila D/K) atau Tetap (alasan wajib).
//   Pemicu hilang: keadaan tetap sampai diakhiri.
//   Pejabat Berwenang bisa "Kembalikan ke level sebelumnya" dengan alasan.
// - Turun: level lama tetap sampai Pejabat Berwenang mengonfirmasi; tenggat tidak diperpanjang.
// - Diperbarui Pejabat Berwenang: level berubah langsung tanpa konfirmasi.
// - Setiap pembaruan menjadi entri Riwayat dengan nilai sebelum → sesudah; nilai lama tidak hilang.
import { demoNow } from '@/services/mock/clock';
import { addWorkingDays } from '@/lib/workdays';
import { formatRupiah } from '@/lib/format';
import {
  EVAKUASI_LABEL, KEADAAN_LABEL, SEV_LABEL, SISTEM_LABEL, TUMPAHAN_LABEL, keadaanRank, notifiesSkkKeadaan, sevRank, updateJam,
  type CasualtyKind, type Evakuasi, type Keadaan, type OpsImpact, type SaranKeadaan, type Severity, type Sistem, type Tumpahan,
} from '@/lib/severity';
import { addHours, isianOfIncident, keadaanAktif, saranKeadaanOf, saranKeparahanOf, waktuOf, type IsianDampak } from '@/features/insiden/logic/keadaan';
import type { Incident, IncidentDetail } from '../types';
import type { DecisionResult, Slice } from './workflow';

export const MIN_IMPACT_REASON = 10;

export interface ImpactPatch {
  ops: OpsImpact | null;
  opsHours: number | null;
  ongoing: boolean;
  opsUnknown?: boolean;
  casualties: Partial<Record<CasualtyKind, number>>;
  lossIdr: number | null;
  lossUnknown?: boolean;
  /** INS-09: isian baru (undefined = tidak diubah) */
  evakuasi?: Evakuasi | null;
  tumpahan?: Tumpahan | null;
  /** Perhatian media (label, seperti envNote); '' = tidak ada */
  media?: string;
  sistem?: Sistem | null;
  korbanLuar?: boolean;
  /** saran keadaan naik: pakai saran atau tetap (alasan wajib) */
  keadaanPilih?: 'pakai' | 'tetap';
  keadaanAlasan?: string;
  reason: string;
}

/** Perubahan level yang menunggu Pejabat (turun) atau yang bisa dikembalikan Pejabat (naik). */
export interface LevelChange {
  dir: 'up' | 'down';
  from: Severity;
  to: Severity;
  at: string;
  by: string;
  /** tenggat sebelum kenaikan (untuk Kembalikan) */
  dueBefore?: string;
}

const find = (s: Slice, no: string) => s.incidents.find((i) => i.no === no);
const put = (s: Slice, i: Incident): Slice => ({ ...s, incidents: s.incidents.map((x) => (x.no === i.no ? i : x)) });

const OPS_LBL: Record<OpsImpact, string> = { tidak: 'Tidak terganggu', sebagian: 'Terganggu sebagian', berhenti: 'Berhenti' };
export const opsLine = (d: Pick<IncidentDetail, 'ops' | 'opsHours' | 'opsUnknown'>) =>
  d.opsUnknown ? 'Belum diketahui' : d.ops ? `${OPS_LBL[d.ops]}${d.ops !== 'tidak' && d.opsHours ? ` ${d.opsHours} jam` : ''}` : '—';
export const lossLine = (d: Pick<IncidentDetail, 'lossIdr' | 'lossUnknown'>) => (d.lossUnknown ? 'Belum diketahui' : d.lossIdr ? formatRupiah(d.lossIdr) : '—');
const casLine = (c: Partial<Record<CasualtyKind, number>>) => {
  const e = Object.entries(c) as [CasualtyKind, number][];
  if (!e.length) return 'Tidak ada';
  return e.map(([k, n]) => (k === 'belum' ? 'Belum diketahui' : `${n} ${k === 'p3k' ? 'luka ringan' : k === 'klinik' ? 'dirawat' : k === 'berat' ? 'luka berat' : 'meninggal'}`)).join(', ');
};

/** Isian dampak insiden setelah patch diterapkan. */
export function mergedIsian(i: Incident, p: ImpactPatch): IsianDampak {
  const base = isianOfIncident(i) ?? { axes: [], ops: null, lossIdr: null, casualties: {} };
  const media = p.media === undefined ? base.envNote : p.media;
  const axes = [...base.axes];
  if (Object.keys(p.casualties).length && !axes.includes('man')) axes.push('man');
  if (media && !axes.includes('ling')) axes.push('ling');
  if (p.ops && !axes.includes('prop')) axes.push('prop');
  return {
    ...base, axes, ops: p.opsUnknown ? null : p.ops, opsUnknown: !!p.opsUnknown, casualties: p.casualties,
    lossIdr: p.lossUnknown ? null : p.lossIdr, lossUnknown: !!p.lossUnknown, envNote: media ?? '',
    evakuasi: p.evakuasi === undefined ? base.evakuasi : p.evakuasi,
    tumpahan: p.tumpahan === undefined ? base.tumpahan : p.tumpahan,
    sistem: p.sistem === undefined ? base.sistem : p.sistem,
    korbanLuar: p.korbanLuar === undefined ? base.korbanLuar : p.korbanLuar,
  };
}

/** Saran level dari dampak baru (Tabel F-1 PTK; kurs disimpan di insiden). */
export function suggestFrom(p: ImpactPatch, s: Slice, _axes: IncidentDetail['axes'] = [], i?: Incident): Severity | null {
  const isian = i ? mergedIsian(i, p) : { axes: _axes, ops: p.ops, opsUnknown: p.opsUnknown, casualties: p.casualties, lossIdr: p.lossIdr, lossUnknown: p.lossUnknown };
  return saranKeparahanOf(isian, s.config, i?.kursUsd).level;
}

/** Saran keadaan dari dampak baru dan arahnya terhadap keadaan aktif (FR-INS-246/247). */
export function keadaanPreview(i: Incident, p: ImpactPatch, s: Slice): { saran: SaranKeadaan; aktif: Keadaan | null; naik: boolean; hilang: boolean } {
  const saran = saranKeadaanOf(mergedIsian(i, p), s.config);
  const aktif = keadaanAktif(i);
  return { saran, aktif, naik: keadaanRank(saran.keadaan) > keadaanRank(aktif), hilang: !!aktif && saran.status !== 'ada' };
}

/** Pratinjau akibat pembaruan (dipakai dialog PD1 sebelum disimpan). */
export function previewImpact(i: Incident, p: ImpactPatch, s: Slice, byPejabat: boolean): { to: Severity | null; dir: 'up' | 'down' | 'same'; applies: boolean } {
  const to = suggestFrom(p, s, i.detail?.axes, i);
  const from = i.severity;
  if (!to || !from || to === from) return { to, dir: 'same', applies: false };
  const dir = sevRank(to) > sevRank(from) ? 'up' : 'down';
  return { to, dir, applies: byPejabat || dir === 'up' };
}

/** `source: 'dampak-akhir'`: dari kelompok Dampak akhir di Data penutupan (keputusan Mino 3 Des): alasan tidak diminta, Riwayat satu entri
 *  "Dampak diperbarui: {isian} {lama} → {baru} · keparahan {lama} → {baru}. Alasan: …"; alasan wajib (sama dengan Perbarui dampak). */
export function updateImpact(s: Slice, no: string, by: string, p: ImpactPatch, byPejabat: boolean, source?: 'dampak-akhir'): DecisionResult & { level?: 'up' | 'down' | 'same' } {
  const i = find(s, no);
  if (!i) return { ok: false, reason: 'Insiden tidak ditemukan.' };
  if (i.status !== 'dalam-penanganan') return { ok: false, reason: 'Dampak hanya bisa diperbarui selama Dalam penanganan. Setelah ditutup, pakai Koreksi data.' };
  if (p.reason.trim().length < MIN_IMPACT_REASON) return { ok: false, reason: `Tulis alasan atau sumber info, minimal ${MIN_IMPACT_REASON} karakter.` };
  const d = i.detail!;
  const changes: string[] = [];
  const before = { ops: opsLine(d), cas: casLine(d.casualties), loss: lossLine(d) };
  const after = { ops: opsLine(p), cas: casLine(p.casualties), loss: lossLine(p) };
  if (before.ops !== after.ops) changes.push(`Kondisi operasi: ${before.ops} → ${after.ops}`);
  if (before.cas !== after.cas) changes.push(`Korban: ${before.cas} → ${after.cas}`);
  if (before.loss !== after.loss) changes.push(`Perkiraan kerugian: ${before.loss} → ${after.loss}`);
  const lbl = <T extends string>(m: Record<T, string>, v: T | null | undefined) => (v ? m[v] : 'Tidak ada');
  if (p.evakuasi !== undefined && (p.evakuasi ?? null) !== (d.evakuasi ?? null)) changes.push(`Evakuasi personel: ${lbl(EVAKUASI_LABEL, d.evakuasi)} → ${lbl(EVAKUASI_LABEL, p.evakuasi)}`);
  if (p.tumpahan !== undefined && (p.tumpahan ?? null) !== (d.tumpahan ?? null)) changes.push(`Tumpahan: ${lbl(TUMPAHAN_LABEL, d.tumpahan)} → ${lbl(TUMPAHAN_LABEL, p.tumpahan)}`);
  if (p.media !== undefined && p.media !== (d.envNote ?? '')) changes.push(`Perhatian media: ${d.envNote || 'Tidak ada'} → ${p.media || 'Tidak ada'}`);
  if (p.sistem !== undefined && (p.sistem ?? null) !== (d.sistem ?? null)) changes.push(`Jaringan atau sistem terganggu: ${lbl(SISTEM_LABEL, d.sistem)} → ${lbl(SISTEM_LABEL, p.sistem)}`);
  if (p.korbanLuar !== undefined && !!p.korbanLuar !== !!d.korbanLuar) changes.push(`Korban di luar kemampuan KKKS: ${d.korbanLuar ? 'Ya' : 'Tidak'} → ${p.korbanLuar ? 'Ya' : 'Tidak'}`);
  if (!changes.length) return { ok: false, reason: 'Belum ada dampak yang berubah.' };
  const now = demoNow();
  const pv = previewImpact(i, p, s, byPejabat);
  const kp = keadaanPreview(i, p, s);
  if (kp.naik && !p.keadaanPilih) return { ok: false, reason: `Pilih: pakai ${KEADAAN_LABEL[kp.saran.keadaan!]} atau tetap ${kp.aktif ? KEADAAN_LABEL[kp.aktif] : 'tanpa keadaan'}.` };
  if (kp.naik && p.keadaanPilih === 'tetap' && (p.keadaanAlasan ?? '').trim().length < MIN_IMPACT_REASON) return { ok: false, reason: 'Tulis alasan memilih keadaan ini (min. 10 karakter).' };
  const m = mergedIsian(i, p);
  const detail: IncidentDetail = {
    ...d, ops: p.opsUnknown ? null : p.ops, opsHours: p.opsHours, ongoing: p.ongoing, opsUnknown: !!p.opsUnknown,
    casualties: p.casualties, lossIdr: p.lossUnknown ? null : p.lossIdr, lossUnknown: !!p.lossUnknown, suggestedSeverity: pv.to,
    axes: m.axes, envNote: m.envNote, evakuasi: m.evakuasi, tumpahan: m.tumpahan, sistem: m.sistem, korbanLuar: m.korbanLuar,
  };
  const text = [`Memperbarui dampak. ${changes.join('; ')}. Alasan: ${p.reason.trim()}`];
  let next: Incident = { ...i, detail, impactProvisional: true, keadaanSaran: kp.saran.keadaan };
  if (kp.naik && p.keadaanPilih === 'pakai' && kp.saran.keadaan) {
    const to = kp.saran.keadaan;
    const notify = notifiesSkkKeadaan(to) && !notifiesSkkKeadaan(kp.aktif);
    next = {
      ...next, keadaan: to, keadaanMulai: kp.aktif ? i.keadaanMulai : now, keadaanBerakhir: undefined, keadaanUpdateTerakhir: now,
      updateBerikutnya: addHours(now, updateJam(to, waktuOf(s.config))), skkKeadaanNotifiedAt: notify ? now : i.skkKeadaanNotifiedAt,
    };
    text.push(`Keadaan: ${kp.aktif ? KEADAAN_LABEL[kp.aktif] : 'Tanpa keadaan'} → ${KEADAAN_LABEL[to]} (saran dari dampak baru).`);
    if (notify) text.push(`SKK Migas diberi tahu: keadaan naik ke ${KEADAAN_LABEL[to]}.`);
  } else if (kp.naik && p.keadaanPilih === 'tetap') {
    text.push(`Keadaan tetap ${kp.aktif ? KEADAAN_LABEL[kp.aktif] : 'tanpa keadaan'} (saran ${KEADAAN_LABEL[kp.saran.keadaan!]}). Alasan: ${p.keadaanAlasan!.trim()}`);
  }
  if (pv.to && i.severity && pv.dir !== 'same') {
    if (pv.applies) {
      const days = s.config.deadlines[pv.to];
      const fromRise = `${addWorkingDays(now, days).slice(0, 10)}T${now.slice(11, 19)}`;
      // ADJ-07 butir 4: tenggat tidak boleh lebih lama dari tenggat sebelumnya
      const due = pv.dir === 'up' && i.handleDueAt && i.handleDueAt < fromRise ? i.handleDueAt : pv.dir === 'up' ? fromRise : i.handleDueAt;
      next = {
        ...next, severity: pv.to, handleDueAt: due,
        levelChange: !byPejabat ? { dir: 'up', from: i.severity, to: pv.to, at: now, by, dueBefore: i.handleDueAt } : undefined,
      };
      text.push(`Keparahan: ${SEV_LABEL[i.severity]} → ${SEV_LABEL[pv.to]}${byPejabat ? ' (diperbarui Pejabat Berwenang, tanpa konfirmasi)' : ''}.`);
    } else {
      next = { ...next, levelChange: { dir: 'down', from: i.severity, to: pv.to, at: now, by } };
      text.push(`Saran keparahan turun ke ${SEV_LABEL[pv.to]}; ${SEV_LABEL[i.severity]} tetap berlaku sampai Pejabat Berwenang mengonfirmasi.`);
    }
  }
  if (source === 'dampak-akhir') {
    const lv = next.severity !== i.severity && i.severity && next.severity
      ? ` · keparahan ${SEV_LABEL[i.severity]} → ${SEV_LABEL[next.severity]}`
      : next.levelChange?.dir === 'down' ? ` · saran keparahan turun ke ${SEV_LABEL[next.levelChange.to]}, menunggu konfirmasi Pejabat Berwenang` : '';
    text.splice(0, 1, `Dampak diperbarui: ${changes.join('; ')}${lv}. Alasan: ${p.reason.trim()}`);
    text.splice(1, text.length, ...text.slice(1).filter((t) => t.startsWith('Keadaan') || t.startsWith('SKK')));
  }
  next = { ...next, timeline: [...(i.timeline ?? []), ...text.map((t) => ({ at: now, by, text: t }))] };
  return { ok: true, state: put(s, next), level: pv.dir };
}

/**
 * Pejabat Berwenang memutus perubahan level (PD2): turun → Turunkan (terima) / Tetap; naik → Biarkan / Kembalikan ke level
 * sebelumnya (alasan wajib, SKK diberi tahu koreksinya).
 */
export function resolveLevelChange(s: Slice, no: string, by: string, accept: boolean, reason = ''): DecisionResult {
  const i = find(s, no);
  const lc = i?.levelChange;
  if (!i || !lc) return { ok: false, reason: 'Tidak ada perubahan level yang menunggu.' };
  const now = demoNow();
  if (lc.dir === 'up' && !accept && !reason.trim()) return { ok: false, reason: 'Tulis alasan mengembalikan level.' };
  let next: Incident = { ...i, levelChange: undefined };
  let text: string;
  if (lc.dir === 'down') {
    next = accept ? { ...next, severity: lc.to } : next;
    text = accept ? `Mengonfirmasi penurunan level: ${SEV_LABEL[lc.from]} → ${SEV_LABEL[lc.to]}.` : `Level tetap ${SEV_LABEL[lc.from]} (penurunan tidak dikonfirmasi).`;
  } else {
    next = accept ? next : { ...next, severity: lc.from, handleDueAt: lc.dueBefore ?? i.handleDueAt };
    text = accept ? `Membiarkan kenaikan level ke ${SEV_LABEL[lc.to]}.` : `Mengembalikan level ke ${SEV_LABEL[lc.from]}. Alasan: ${reason.trim()}.`;
  }
  return { ok: true, state: put(s, { ...next, timeline: [...(i.timeline ?? []), { at: now, by, text }] }) };
}

/** Koreksi data setelah ditutup (PD3, ADJ-07 butir 8): status tetap Ditutup; Riwayat mencatat sebelum → sesudah. */
export function correctClosedData(s: Slice, no: string, by: string, lossFinalIdr: number, reason: string): DecisionResult {
  const i = find(s, no);
  if (!i) return { ok: false, reason: 'Insiden tidak ditemukan.' };
  if (i.status !== 'ditutup') return { ok: false, reason: 'Koreksi data hanya untuk insiden yang sudah ditutup.' };
  if (reason.trim().length < MIN_IMPACT_REASON) return { ok: false, reason: `Tulis alasan koreksi, minimal ${MIN_IMPACT_REASON} karakter.` };
  const c = i.handling?.closure;
  const prev = c?.lossFinalIdr ?? null;
  if (prev === lossFinalIdr) return { ok: false, reason: 'Nilai baru sama dengan nilai sebelumnya.' };
  const handling = { ...i.handling!, closure: { ...c!, lossFinalIdr } };
  const text = `Koreksi data: Kerugian final ${prev != null ? formatRupiah(prev) : '—'} → ${formatRupiah(lossFinalIdr)}. Alasan: ${reason.trim()}`;
  return { ok: true, state: put(s, { ...i, handling, timeline: [...(i.timeline ?? []), { at: demoNow(), by, text }] }) };
}
