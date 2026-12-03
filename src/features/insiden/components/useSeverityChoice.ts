// Pilihan keparahan pelapor (keputusan 18 Nov bagian B, ADJ-07, prompt 3 Des 2026 "Keparahan bisa diubah pelapor").
// Saran sistem dari matriks; pelapor boleh memilih level lain dengan alasan; Pejabat menetapkan level resmi; AI tidak memilih.
// Dipakai form desktop dan mobile supaya perilakunya sama.
import { useEffect } from 'react';
import { SEV_LABEL, isHighOrCritical, sevRank, type Severity } from '@/lib/severity';
import type { ModuleConfig } from '@/services/types';
import { unknownImpacts, type ReportDraft } from '../logic/draft';
import { suggestedSeverityOf } from '../logic/submit';

export interface SeverityChoice {
  /** saran sistem; null = belum bisa disarankan (semua dampak Belum diketahui, ADJ-07) */
  suggested: Severity | null;
  /** level yang berlaku; null bila belum bisa disarankan dan belum dipilih */
  level: Severity | null;
  /** ada dampak yang Belum diketahui (saran sementara) */
  unknown: boolean;
  noSug: boolean;
  /** pelapor memilih level berbeda dari saran (alasan wajib) */
  differs: boolean;
  pick: (k: Severity) => void;
}

/** Tidak ada saran dan ada dampak yang belum diketahui (B-11, ADJ-07). */
export const cannotSuggest = (suggested: Severity | null, unknown: boolean) => suggested === null && unknown;

/** Logika murni; dipakai hook dan uji. */
export function severityChoiceOf(d: ReportDraft, cfg: ModuleConfig) {
  const unknown = unknownImpacts(d).length > 0;
  const raw = suggestedSeverityOf(d, cfg);
  // tanpa dampak sama sekali (belum memilih sumbu) tetap memakai saran terendah seperti sebelumnya
  const suggested: Severity | null = raw ?? (unknown ? null : 'sangat-rendah');
  const noSug = cannotSuggest(suggested, unknown);
  const level: Severity | null = d.severityManual && d.severity ? d.severity : suggested;
  const differs = !noSug && level !== null && level !== suggested;
  return { suggested, level, unknown, noSug, differs };
}

/** Notifikasi langsung ke SKK memakai level yang lebih tinggi di antara saran dan pilihan pelapor (usulan PM 3 Des). */
export const notifiesSkk = (suggested: Severity | null, level: Severity | null) => isHighOrCritical(level) || isHighOrCritical(suggested);

export function useSeverityChoice(d: ReportDraft, cfg: ModuleConfig, patch: (p: Partial<ReportDraft>) => void): SeverityChoice {
  const c = severityChoiceOf(d, cfg);
  const { suggested, noSug } = c;
  // Saran berubah dan kini sama dengan pilihan pelapor → perlakukan seperti kembali ke saran (alasan dibuang)
  const sameAsSug = !noSug && d.severityManual && d.severity !== null && d.severity === suggested;
  useEffect(() => {
    if (sameAsSug) patch({ severity: null, severityManual: false, severityReason: '' });
  }, [sameAsSug, patch]);
  const pick = (k: Severity) =>
    patch(!noSug && k === suggested ? { severity: null, severityManual: false, severityReason: '' } : { severity: k, severityManual: true });
  return { ...c, pick };
}

/** Level tertinggi di antara dua level (untuk jalur cepat SKK). */
export const maxSeverity = (a: Severity | null, b: Severity | null): Severity | null =>
  !a ? b : !b ? a : sevRank(a) >= sevRank(b) ? a : b;

/** Pelapor memilih level berbeda dari saran sistem. */
export const pickedByReporter = (level: Severity | null, suggested: Severity | null, manual: boolean) =>
  manual && !!level && level !== suggested;

/** Ringkasan/modal Ajukan (ADJ-19): "Tinggi · dipilih pelapor (saran sistem Sedang)" atau "Sedang · sesuai saran sistem". */
export function severityLine(level: Severity | null, suggested: Severity | null, manual: boolean): string {
  if (!level) return 'Belum ditentukan';
  if (!pickedByReporter(level, suggested, manual)) return `${SEV_LABEL[level]} · sesuai saran sistem`;
  return suggested ? `${SEV_LABEL[level]} · dipilih pelapor (saran sistem ${SEV_LABEL[suggested]})` : `${SEV_LABEL[level]} · dipilih pelapor`;
}
