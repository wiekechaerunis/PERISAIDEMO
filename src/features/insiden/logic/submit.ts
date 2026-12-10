import type { ReportDraft } from './draft';
import { matrixVersion } from '@/services/mock/workflow.config';
import { demoNow } from '@/services/mock/clock';
import type { Incident, Kerawanan, ModuleConfig } from '@/services/types';
import { KEADAAN_LABEL, SEV_LABEL, keadaanButuhAlasan, type ImpactInput } from '@/lib/severity';
import { impactInputOfIsian, saranKeadaanOf, saranKeparahanOf } from './keadaan';
import { reservedNos } from '@/data/dashboardLive';


const YEAR = '2026';

/** Kabupaten dari lokasi contoh (pemilih lokasi masih daftar; board I14 menampilkan "Kab. … · WK …"). */
export const siteArea = (name: string): string =>
  ({ 'Sumur ADR-07': 'Kab. Musi Banyuasin', 'Terminal Arunika': 'Kab. Musi Banyuasin', 'Flowline ADR-03': 'Kab. Musi Banyuasin', 'Jalan akses SP Batu Ampar': 'Kab. Banyuasin' })[name] ?? '';

/**
 * Nomor berikutnya untuk awalan (INS-SEN / KRW-SEN): maks yang ada + 1, 4 digit. Demo 4 Des 2026: nomor INS yang sudah dipakai
 * data dasar dashboard (Jan–Nov 2026) ikut dihitung supaya insiden baru tidak bentrok dengan baris dashboard.
 */
export function nextNumber(prefix: 'INS-SEN' | 'KRW-SEN' | 'TL-SEN', existing: string[]): string {
  const max = (prefix === 'INS-SEN' ? [...existing, ...reservedNos()] : existing)
    .filter((n) => n.startsWith(`${prefix}-${YEAR}-`))
    .map((n) => parseInt(n.slice(-4), 10))
    .reduce((a, b) => Math.max(a, b), 0);
  return `${prefix}-${YEAR}-${String(max + 1).padStart(4, '0')}`;
}

export function impactInputOf(d: ReportDraft, cfg: ModuleConfig): ImpactInput {
  // B-11: isian "Belum diketahui" tidak dihitung; saran memakai dampak yang sudah diketahui saja (PTK, prompt 10 Des)
  return impactInputOfIsian(d, cfg);
}

/** Saran keparahan sistem dari draf (Tabel F-1 PTK). null bila tidak ada aspek yang terisi. */
export const suggestedSeverityOf = (d: ReportDraft, cfg: ModuleConfig) => {
  const s = saranKeparahanOf(d, cfg);
  return s.aspek.length ? s.level : null;
};

/** Saran keadaan dari draf (Tabel R-1) */
export const suggestedKeadaanOf = (d: ReportDraft, cfg: ModuleConfig) => saranKeadaanOf(d, cfg);
/** Keadaan yang berlaku untuk draf: pilihan pelapor bila diubah, selain itu saran */
export const keadaanOfDraft = (d: ReportDraft, cfg: ModuleConfig) => (d.keadaanManual ? d.keadaan : saranKeadaanOf(d, cfg).keadaan);

export const occurredIso = (d: ReportDraft) => `${d.date || demoNow().slice(0, 10)}T${d.time || '00:00'}:00`;

/** Ajukan draf Insiden: masuk Menunggu pemeriksaan, dikirim ke Pejabat Berwenang. */
export function buildIncident(d: ReportDraft, no: string, reporter: string, org: string, cfg: ModuleConfig): Incident {
  const severity = d.severity ?? suggestedSeverityOf(d, cfg);
  const suggested = suggestedSeverityOf(d, cfg);
  // pelapor memilih level lain (keputusan 18 Nov B, prompt 3 Des): tercatat di Riwayat saat Ajukan
  const picked = d.severityManual && !!severity && severity !== suggested;
  const pickedText = picked
    ? `Keparahan dipilih pelapor: ${SEV_LABEL[severity!]}${suggested ? ` (saran sistem ${SEV_LABEL[suggested]})` : ''}.`
    : null;
  const category = d.category === 'Lainnya' && d.categoryOther ? d.categoryOther : (d.category ?? 'Lainnya');
  const sug = saranKeadaanOf(d, cfg).keadaan;
  const kd = d.keadaanManual ? d.keadaan : sug;
  const kdLower = d.keadaanManual && keadaanButuhAlasan(kd, sug);
  const kdText = d.keadaanManual && kd !== sug
    ? `Keadaan dipilih pelapor: ${kd ? KEADAAN_LABEL[kd] : 'Tanpa keadaan'} (saran sistem ${sug ? KEADAAN_LABEL[sug] : 'tanpa keadaan'}).${kdLower && d.keadaanAlasan.trim() ? ` Alasan: ${d.keadaanAlasan.trim()}` : ''}`
    : null;
  return {
    no, title: d.title, category, location: d.patokan || d.locationName, area: `${d.locationName} · ${d.wk}`,
    wk: d.wk, org, severity, occurredAt: occurredIso(d), status: 'review-internal', pic: null, reporter,
    // ASSUMPTION: batas pemeriksaan 24 jam sejak diajukan (V11 menampilkan tenggat pemeriksaan).
    verifyDueAt: new Date(new Date(demoNow() + 'Z').getTime() + 24 * 3_600_000).toISOString().slice(0, 19),
    source: 'form',
    detail: {
      story: d.story, securityImpact: d.securityImpact, axes: d.axes, ops: d.ops, opsHours: d.opsHours, ongoing: d.ongoing,
      lossIdr: d.lossUnknown ? null : d.lossIdr, casualties: d.casualties, handledBy: d.handledBy, initialAction: d.initialAction, patokan: d.patokan, lat: d.lat, lng: d.lng,
      infoSource: d.infoSource ?? undefined, reportedBy: d.infoSource === 'pihak-lain' && d.reportedBy.trim() ? d.reportedBy.trim() : undefined,
      statusAwal: d.statusAwal ?? undefined, lateReason: d.lateReason.trim() || undefined, lossUnknown: d.lossUnknown, opsUnknown: d.opsUnknown, envNote: d.envNote, dataNote: d.dataNote,
      handledOther: d.handledOther ?? undefined, locationName: d.locationName,
      evakuasi: d.evakuasi, tumpahan: d.tumpahan, sistem: d.axes.includes('data') ? d.sistem : null, korbanLuar: d.korbanLuar || undefined,
      attachments: d.attachments.map((a) => ({ name: a.name, sizeKb: a.sizeKb, caption: a.caption, kind: a.kind, takenAt: a.takenAt, lat: a.lat, lng: a.lng, durationSec: a.durationSec })),
      origin: d.origin,
      reporterSeverity: severity, severityReason: picked ? d.severityReason.trim() : '', suggestedSeverity: suggested, jenis: d.jenis,
    },
    // INS-09: keadaan dari pelapor (saran atau pilihan); SKK baru diberi tahu setelah Pejabat menyetujui
    keadaan: kd,
    keadaanSaran: sug,
    keadaanAlasan: kdLower ? d.keadaanAlasan.trim() : undefined,
    keadaanMulai: kd ? occurredIso(d) : undefined,
    kursUsd: cfg.kursIdrPerUsd,
    batasLaporJam: kd ? (cfg.waktuKeadaan?.batasLaporKeadaan ?? 6) : (cfg.waktuKeadaan?.batasLaporTanpa ?? 24),
    matriksVersi: matrixVersion(cfg),
    timeline: [
      { at: demoNow(), by: reporter, text: 'Mengajukan laporan.' },
      ...(kdText ? [{ at: demoNow(), by: reporter, text: kdText }] : []),
      ...(pickedText ? [{ at: demoNow(), by: reporter, text: pickedText + (d.severityReason.trim() ? ` Alasan: ${d.severityReason.trim()}` : '') }] : []),
    ],
  };
}

/** Draf tersimpan sebagai insiden berstatus Draf (B-1, B-9): bernomor, terlihat rekan organisasi (ADJ-18). */
export function buildDraftIncident(d: ReportDraft, no: string, reporter: string, org: string, cfg: ModuleConfig, prev?: Incident): Incident {
  const i = buildIncident(d, no, reporter, org, cfg);
  // laporan Perlu perbaikan tetap berstatus itu saat disimpan (catatan pemeriksa dipertahankan)
  const keep = prev && prev.status !== 'draf' ? { ...prev, status: prev.status } : {};
  return {
    ...keep,
    ...i, title: d.title.trim() || 'Draf tanpa judul', category: d.category ? i.category : '', status: prev && prev.status !== 'draf' ? prev.status : 'draf', verifyDueAt: undefined,
    severity: d.severity ?? suggestedSeverityOf(d, cfg),
    timeline: [...(prev?.timeline ?? []), { at: demoNow(), by: reporter, text: prev ? 'Menyimpan draf.' : 'Draf dibuat' }],
  };
}

/** Kerawanan langsung tercatat tanpa pemeriksaan. */
export function buildKerawanan(d: ReportDraft, no: string, reporter: string, org: string): Kerawanan {
  return {
    no, title: d.title, category: d.category ?? 'Lainnya', location: d.patokan || d.locationName, wk: d.wk, org,
    reporter, observedAt: occurredIso(d),
  };
}
