import type { Incident, IncidentStatus, Kerawanan, LegalStatus, SecurityOutcome } from '@/services/types';
import { A0, CAT, INC, LV } from '@/data/dashboard';
import { ORG } from '@/services/mock/seed';
import type { Severity } from '@/lib/severity';
import { DASH_CASUALTIES, jamKejadian } from '@/data/dashboardIncidentMeta';

// Klik titik insiden / baris insiden di peta membuka halaman Detail insiden aplikasi (masukan PM 25 Nov).
// Data dashboard (106 insiden demo) belum semuanya ada di data aplikasi. Insiden yang belum ada dibuat sekali
// dari data dashboard (ID, judul, kategori, level, status, tanggal, lokasi, WK, KKKS) dengan meminjam isi detail
// insiden contoh yang statusnya sama, lalu dibuka di /insiden/<ID>. PRODUKSI: dashboard dan detail membaca sumber yang sama.

export type IncInfo = {
  id?: string;
  t: string;
  lv: string;
  st?: string;
  cat?: string;
  tgl?: string;
  late?: boolean;
  site?: string;
  area?: string;
  wk?: string;
  kk?: string;
};

const SEV: Record<string, Severity> = { 'Sangat rendah': 'sangat-rendah', Rendah: 'rendah', Sedang: 'sedang', Tinggi: 'tinggi', Kritis: 'kritis' };
const MO = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];

const statusOf = (st?: string): IncidentStatus =>
  st?.startsWith('Ditutup') ? 'ditutup' : st?.startsWith('Menunggu penutupan') ? 'minta-ditutup' : 'dalam-penanganan';

const dateOf = (tgl?: string, jam = '09:00'): string | null => {
  const m = tgl?.match(/^(\d{1,2}) (\w+)/);
  const mi = m ? MO.indexOf(m[2]) : -1;
  if (!m || mi < 0) return null;
  return `2026-${String(mi + 1).padStart(2, '0')}-${m[1].padStart(2, '0')}T${jam}:00`;
};

const addDays = (iso: string, d: number) => {
  const t = new Date(iso);
  t.setDate(t.getDate() + d);
  return `${t.getFullYear()}-${String(t.getMonth() + 1).padStart(2, '0')}-${String(t.getDate()).padStart(2, '0')}T09:00:00`;
};

const addMinutes = (iso: string, m: number) => {
  const t = new Date(iso);
  t.setMinutes(t.getMinutes() + m);
  const p = (n: number) => String(n).padStart(2, '0');
  return `${t.getFullYear()}-${p(t.getMonth() + 1)}-${p(t.getDate())}T${p(t.getHours())}:${p(t.getMinutes())}:00`;
};

const ST_TXT = ['Dalam penanganan', 'Menunggu penutupan', 'Ditutup'];
/**
 * Data dashboard untuk satu nomor insiden (baris INC + area A0), atau null bila nomor tidak ada di data dashboard.
 * Dipakai resolver rute /insiden/:no supaya tautan dari Dashboard tidak pernah jatuh ke "tidak punya akses" (jalur demo 11 Des D0-1).
 */
export function dashInfoOf(no: string): (IncInfo & { id: string }) | null {
  const r = (INC as unknown as unknown[][]).find((x) => x[0] === no);
  if (!r) return null;
  const a = (A0 as unknown as unknown[][]).find((x) => x[0] === r[1]);
  const cat = (CAT as unknown as unknown[][])[r[2] as number];
  return {
    id: no, t: String(r[7]), lv: (LV as unknown as string[][])[r[3] as number][0], st: ST_TXT[r[4] as number] ?? 'Dalam penanganan',
    cat: cat ? String(cat[0]) : '', tgl: String(r[6]), late: !!r[5], area: a ? String(a[2]) : undefined, wk: a ? String(a[8]) : undefined, kk: a ? String(a[7]) : undefined,
  };
}
const slugOf = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 24).replace(/-+$/, '');
const KAT_KALIMAT: Record<string, string> = {
  Pencurian: 'Barang milik perusahaan hilang; dugaan pelaku masuk dari sisi pagar yang tidak terpantau.',
  'Pencurian Minyak': 'Ditemukan bekas pengambilan minyak tanpa izin; volume yang hilang masih dihitung.',
  Perampokan: 'Pelaku membawa barang dengan ancaman terhadap petugas di lokasi.',
  Blokade: 'Akses ke lokasi tertutup sementara oleh sekelompok warga.',
  'Unjuk Rasa': 'Sekelompok warga berkumpul di depan gerbang menyampaikan tuntutan.',
  'Perusakan Material': 'Fasilitas ditemukan rusak dan perlu diganti.',
  Trespassing: 'Orang tak berizin terlihat di dalam area operasi.',
};

/** Insiden aplikasi untuk ID dashboard: yang sudah ada dipakai apa adanya, selain itu dibuat dari data dashboard. */
/** PIC insiden KKKS lain (tambahan demo 11 Des: pemberi tugas TL contoh PT Deli Raya Hulu dan PT Bara Jambi Energi). */
const PIC_KKKS: Record<string, string> = { 'PT Deli Raya Hulu': 'Fajar Nugroho', 'PT Bara Jambi Energi': 'Lestari Handayani' };
export const picOf = (kk?: string) => (kk && PIC_KKKS[kk]) || 'Petugas keamanan KKKS';
/** KKKS insiden Dashboard yang belum ada di store (filter KKKS daftar Tindak lanjut SKK). */
export const dashOrgOf = (no: string): string | undefined => (no ? dashInfoOf(no)?.kk : undefined);
export const dashWkOf = (no: string): string | undefined => (no ? dashInfoOf(no)?.wk : undefined);

export function incidentFromDashboard(info: IncInfo & { id: string }, all: Incident[]): Incident | null {
  const status = statusOf(info.st);
  const tpl = all.find((i) => i.status === status && i.detail) ?? all.find((i) => i.status === 'dalam-penanganan' && i.detail);
  if (!tpl) return null;
  // jam kejadian dan korban sama dengan kartu Tabel insiden (src/data/dashboardIncidentMeta.ts)
  const at = dateOf(info.tgl, jamKejadian(info.id)) ?? tpl.occurredAt;
  const kb = DASH_CASUALTIES[info.id];
  const place = info.site ?? info.area ?? tpl.location;
  // jalur demo 11 Des D0-1/D0-3: isi dibuat dari baris dashboard sendiri (bukan meminjam cerita, PIC, mitra, dan bukti insiden lain)
  const own = (info.kk ?? tpl.org) === ORG;
  const pic = own ? 'Andi Pratama' : picOf(info.kk);
  const reporter = own ? 'Budi Santoso' : 'Petugas KKKS';
  const story = `${info.t} di ${place}. ${KAT_KALIMAT[info.cat ?? ''] ?? 'Kejadian dicatat petugas keamanan dan diteruskan ke PIC.'}`;
  const s = slugOf(info.t);
  return {
    ...tpl,
    pic, reporter, picKind: 'perorangan', verifiedBy: own ? 'Sari Wulandari' : 'Pejabat Berwenang KKKS',
    keadaan: null, keadaanSaran: null, keadaanMulai: undefined, keadaanBerakhir: undefined, skkKeadaanNotifiedAt: undefined,
    no: info.id,
    title: info.t,
    category: info.cat || tpl.category,
    location: place,
    area: [info.area, place].filter(Boolean).join(' · ') || tpl.area,
    wk: info.wk ?? tpl.wk,
    org: info.kk ?? tpl.org,
    severity: SEV[info.lv] ?? tpl.severity,
    occurredAt: at,
    status,
    handleDueAt: addDays(at, 7),
    late: !!info.late,
    restricted: false,
    hiddenFor: undefined,
    mergedInto: undefined,
    possibleDuplicate: false,
    source: 'form',
    fromDash: true,
    detail: tpl.detail
      ? {
          ...tpl.detail,
          securityImpact: info.t,
          story,
          patokan: place,
          // tanpa TNI/Polri: angka Upaya & mitigasi di Dashboard tidak berubah hanya karena detail dibuka
          handledBy: ['bujp'],
          tim: [{ nama: 'PT Garda Nusantara Sejahtera', jenis: 'BUJP', personel: 4, ref: 'KTR-2026-0014' }],
          attachments: [{ name: `${s}-1.jpg`, sizeKb: 2860, caption: `Kondisi ${place} saat kejadian` }],
          reporterSeverity: SEV[info.lv] ?? tpl.detail.reporterSeverity,
          suggestedSeverity: SEV[info.lv] ?? tpl.detail.suggestedSeverity,
          casualties: kb ? { ...kb.pelapor } : {},
          axes: kb ? [...new Set([...tpl.detail.axes, 'man' as const])] : tpl.detail.axes.filter((a) => a !== 'man'),
        }
      : tpl.detail,
    handling: tpl.handling
      ? {
        ...tpl.handling,
        notes: [{ at: addMinutes(at, 240), by: pic, text: 'Lokasi diperiksa bersama BUJP, kondisi diamankan dan patroli ditambah.' }],
        followUps: [],
        closure: tpl.handling.closure
          ? {
            ...tpl.handling.closure,
            casualtiesFinal: kb ? { ...(kb.pic ?? kb.pelapor) } : {},
            partners: ['bujp'], partnerNames: ['PT Garda Nusantara Sejahtera (BUJP)'], contracts: [{ partner: 'PT Garda Nusantara Sejahtera', ref: 'KTR-2026-0014' }],
            result: 'tidak-ada', legal: { status: 'tidak-diproses' }, lpo: undefined,
            lossFinalIdr: tpl.handling.closure.lossFinalIdr,
            evidence: [
              { name: `kondisi-akhir-${s}.jpg`, sizeKb: 2240, caption: 'Kondisi akhir setelah ditangani' },
              { name: `berita-acara-${s}.pdf`, sizeKb: 612, caption: 'Berita acara penanganan' },
            ],
            requestedBy: pic, closedBy: own ? 'Sari Wulandari' : 'Pejabat Berwenang KKKS',
            closedAt: addDays(at, 6), requestedAt: addDays(at, 5),
          }
          : undefined,
      }
      : tpl.handling,
    timeline: [
      { at: addMinutes(at, 40), by: reporter, text: 'Draf dibuat' },
      { at: addMinutes(at, 60), by: reporter, text: 'Mengajukan laporan.' },
      { at: addMinutes(at, 120), by: own ? 'Sari Wulandari' : 'Pejabat Berwenang KKKS', text: `Menyetujui insiden. PIC penanganan: ${pic}.` },
    ],
  };
}

/** Baris rincian Prestasi pengamanan (format PRL board / PresItem store). */
export interface PresRow { no: string; jenis: 'K' | 'I'; t: string; d: string; w: string; kk: string; h: string; hk?: string; lp?: string }

const OUTCOME: Record<string, SecurityOutcome> = { 'Aksi digagalkan': 'digagalkan', 'Pelaku tertangkap': 'tertangkap', Keduanya: 'keduanya', 'Tidak ada': 'tidak-ada' };
const LEGAL: Record<string, LegalStatus> = { 'Dilaporkan ke polisi': 'dilaporkan', Penyidikan: 'penyidikan', 'Penuntutan atau sidang': 'penuntutan', Putusan: 'putusan', Dihentikan: 'dihentikan' };
/** "Sumur ADR-11 · WK Andalas Darat · 1 Des" → lokasi, WK, tanggal */
const partsOf = (d: string) => {
  const p = d.split(' · ');
  const tgl = p[p.length - 1];
  const wk = p.find((x) => x.startsWith('WK ')) ?? '';
  const loc = p[0].startsWith('WK ') ? wk : p[0];
  return { loc, wk, tgl };
};
const orgOf = (wk: string, kk: string) =>
  kk !== 'x' ? kk : ((A0 as unknown as unknown[][]).find((a) => a[8] === wk)?.[7] as string | undefined) ?? 'KKKS lain';
const catOf = (t: string) => (/tapping|solar|minyak|kondensat/i.test(t) ? 'Pencurian Minyak' : /rampok/i.test(t) ? 'Perampokan' : /perusakan|rusak/i.test(t) ? 'Perusakan Material' : /penyusup|masuk/i.test(t) ? 'Trespassing' : 'Pencurian');

/** Insiden Ditutup dari baris rincian Prestasi; Hasil pengamanan dan Proses hukum mengikuti baris. */
export function incidentFromPres(r: PresRow, all: Incident[]): Incident | null {
  const { loc, wk, tgl } = partsOf(r.d);
  const inc = incidentFromDashboard({ id: r.no, t: r.t, lv: 'Sedang', st: 'Ditutup', cat: catOf(r.t), tgl, area: loc, site: loc, wk, kk: orgOf(wk, r.kk) }, all);
  if (!inc || !inc.handling?.closure) return inc;
  const lg = r.hk ? LEGAL[r.hk] : undefined;
  return {
    ...inc,
    handling: {
      ...inc.handling,
      closure: { ...inc.handling.closure, result: OUTCOME[r.h] ?? inc.handling.closure.result, legal: lg ? { status: lg, lpNo: r.lp } : { status: 'tidak-diproses' } },
    },
  };
}

/** Kerawanan "Upaya digagalkan" dari baris rincian Prestasi. */
export function kerawananFromPres(r: PresRow): Kerawanan {
  const { loc, wk, tgl } = partsOf(r.d);
  const at = (dateOf(tgl, '02:00') ?? '2026-11-01T02:00:00');
  return {
    no: r.no, title: r.t, category: catOf(r.t), location: loc, wk, org: orgOf(wk, r.kk), reporter: 'Petugas KKKS', observedAt: at,
    kind: 'Upaya digagalkan', story: r.t + '.', patokan: loc, source: 'Patroli', fromDash: true,
  };
}
