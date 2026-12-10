// Keparahan PTK + Keadaan untuk draf dan insiden (prompt 10 Des P0). Fungsi hitung ada di lib/severity; di sini hanya
// pemetaan isian draf/insiden → masukan fungsi hitung, dan nilai konfigurasi yang dipakai.
import {
  ASPEK_PTK, KEADAAN_WAKTU, PEMICU_PTK, askTumpahan, saranKeadaan, saranKeparahan,
  type IsianKeadaan, type ImpactInput, type Keadaan, type SaranKeadaan, type SaranKeparahan,
} from '@/lib/severity';
import type { Incident, ModuleConfig } from '@/services/types';
import type { ReportDraft } from './draft';
import { dataBocorOf, mediaOf } from '../components/step2Data';

export const pemicuOf = (cfg: ModuleConfig) => cfg.pemicu ?? PEMICU_PTK;
export const aspekOf = (cfg: ModuleConfig) => cfg.aspek ?? ASPEK_PTK;
export const waktuOf = (cfg: ModuleConfig) => cfg.waktuKeadaan ?? KEADAAN_WAKTU;

/** Isian dampak bersama draf dan insiden (bentuk yang sama dengan IncidentDetail). */
export interface IsianDampak {
  axes: ReportDraft['axes'];
  ops: ReportDraft['ops'];
  opsUnknown?: boolean;
  lossIdr: number | null;
  lossUnknown?: boolean;
  casualties: ReportDraft['casualties'];
  envNote?: string;
  dataNote?: string;
  handledBy?: ReportDraft['handledBy'];
  evakuasi?: ReportDraft['evakuasi'];
  tumpahan?: ReportDraft['tumpahan'];
  sistem?: ReportDraft['sistem'];
  korbanLuar?: boolean;
  category?: string | null;
}

export function impactInputOfIsian(d: IsianDampak, cfg: ModuleConfig, kurs?: number): ImpactInput {
  return {
    ops: d.axes.includes('prop') && !d.opsUnknown ? d.ops : null,
    casualties: d.axes.includes('man') ? d.casualties : {},
    lossIdr: d.axes.includes('prop') && !d.lossUnknown ? (d.lossIdr ?? 0) : 0,
    kursIdrPerUsd: kurs ?? cfg.kursIdrPerUsd,
    media: mediaOf(d.axes, d.envNote),
    tumpahan: askTumpahan(d.category) ? (d.tumpahan ?? null) : null,
  };
}

export function isianKeadaanOf(d: IsianDampak): IsianKeadaan {
  return {
    ops: d.axes.includes('prop') ? d.ops : null,
    opsUnknown: d.axes.includes('prop') && !!d.opsUnknown,
    tniPolri: !!d.handledBy?.some((h) => h === 'tni' || h === 'polri'),
    media: mediaOf(d.axes, d.envNote),
    evakuasi: d.evakuasi ?? null,
    casualties: d.axes.includes('man') ? d.casualties : {},
    korbanLuar: d.axes.includes('man') && !!d.korbanLuar,
    tumpahan: askTumpahan(d.category) ? (d.tumpahan ?? null) : null,
    sistem: d.axes.includes('data') ? (d.sistem ?? null) : null,
  };
}

export const saranKeparahanOf = (d: IsianDampak, cfg: ModuleConfig, kurs?: number): SaranKeparahan =>
  saranKeparahan(impactInputOfIsian(d, cfg, kurs), cfg.lossThresholdsUsd, aspekOf(cfg));
export const saranKeadaanOf = (d: IsianDampak, cfg: ModuleConfig): SaranKeadaan => saranKeadaan(isianKeadaanOf(d), pemicuOf(cfg));

/** Isian dampak insiden tersimpan. */
export function isianOfIncident(i: Incident): IsianDampak | null {
  const d = i.detail;
  if (!d) return null;
  return {
    axes: d.axes, ops: d.ops, opsUnknown: d.opsUnknown, lossIdr: d.lossIdr, lossUnknown: d.lossUnknown, casualties: d.casualties,
    envNote: d.envNote, dataNote: d.dataNote, handledBy: d.handledBy, evakuasi: d.evakuasi, tumpahan: d.tumpahan, sistem: d.sistem,
    korbanLuar: d.korbanLuar, category: i.category,
  };
}

/** Keadaan masih berlaku (belum diakhiri). */
export const keadaanAktif = (i: Pick<Incident, 'keadaan' | 'keadaanBerakhir'>): Keadaan | null =>
  i.keadaan && !i.keadaanBerakhir ? i.keadaan : null;

/** Data bocor (hanya dicatat). */
export const dataBocorOfIsian = (d: IsianDampak) => dataBocorOf(d.axes, d.dataNote);

/** Tambah jam ke waktu ISO lokal (tanpa zona). */
export const addHours = (iso: string, h: number) =>
  new Date(new Date(iso + 'Z').getTime() + h * 3_600_000).toISOString().slice(0, 19);
