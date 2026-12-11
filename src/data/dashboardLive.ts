// Dashboard insiden membaca satu sumber data (demo 4 Des 2026, P0-1): data dasar dashboard (src/data/dashboard.ts, Jan–Nov 2026)
// digabung dengan insiden di store demo (seed Daftar + yang dibuat/diubah saat demo). Larik INC, A0, dan CAT diperbarui di
// tempat, jadi semua pemakai (logika dashboard, Tabel insiden, Tanya data) melihat angka yang sama.
// Aturan hitung (PRD dashboard: hanya insiden terverifikasi): Dalam penanganan, Menunggu penutupan, Ditutup dihitung;
// Menunggu pemeriksaan hanya masuk "Perlu tindakan"; Draf, Perlu perbaikan, Dibatalkan, Digabung tidak dihitung.
// Insiden store yang nomornya sama dengan baris data dasar menggantikan baris itu (store menang).
// PRODUKSI: dashboard membaca agregat dari API yang sama dengan Daftar insiden.
import { LEGAL_STATUS_LABEL, SECURITY_OUTCOME_LABEL } from '@/services/types';
import type { Incident, Kerawanan } from '@/services/types';
import { A0, CAT, INC, SEN } from './dashboard';
import { demoMode, isEmptyMode } from '@/services/mock/demoMode';
import { DEMO_START } from '@/services/mock/clock';
import { DASH_CASUALTIES } from './dashboardIncidentMeta';

type Row = unknown[];

/** Salinan data dasar sebelum digabung (baris dan kerugian area). */
const BASE: Row[] = INC.map((r) => [...(r as Row)]);
const BASE_LOSS: Record<string, number> = {};
(A0 as unknown as Row[]).forEach((a) => {
  const id = String(a[0]);
  const all = BASE.filter((r) => r[1] === id).length;
  const h1 = BASE.filter((r) => r[1] === id && (r[9] as number) < 6).length;
  // kerugian desain = Jan–Jun; ikut naik sebanding jumlah insiden Jul–Nov
  BASE_LOSS[id] = Math.round((a[6] as number) * (h1 ? all / h1 : 1));
});

const STATUS_ROW: Partial<Record<Incident['status'], number>> = { 'dalam-penanganan': 0, 'minta-ditutup': 1, ditutup: 2 };
const LV_ROW: Record<string, number> = { 'sangat-rendah': 0, rendah: 1, sedang: 2, tinggi: 3, kritis: 4 };
/**
 * Keadaan data dasar Dashboard (permintaan pengguna 11 Des): baris data dasar tidak punya isian keadaan, jadi diturunkan tetap dari
 * level (Tabel R-1 disederhanakan): Sedang → Mendesak, Tinggi → Darurat, Kritis → Krisis bila ada korban meninggal (selain itu Darurat).
 * Keadaan masih aktif hanya untuk insiden yang belum ditutup dan terjadi ≤ 14 hari sebelum DEMO_NOW; lainnya tercatat sudah berakhir.
 * Update terakhir keadaan aktif dibuat 1–8 jam sebelum DEMO_NOW supaya tidak dianggap terlambat diperbarui.
 */
const KD_WINDOW = 14;
const kdOfBase = (r: Row): 'mendesak' | 'darurat' | 'krisis' | null => {
  const lv = r[3] as number;
  if (lv >= 4) return (DASH_CASUALTIES as Record<string, { pelapor?: { meninggal?: number } }>)[String(r[0])]?.pelapor?.meninggal ? 'krisis' : 'darurat';
  return lv === 3 ? 'darurat' : lv === 2 ? 'mendesak' : null;
};
const hoursBefore = (iso: string, h: number) => new Date(Date.parse(iso + 'Z') - h * 3_600_000).toISOString().slice(0, 19);
const daysTo = (a: string, b: string) => Math.round((Date.parse(b.slice(0, 10) + 'T00:00:00Z') - Date.parse(a.slice(0, 10) + 'T00:00:00Z')) / 86_400_000);
const MON = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];

/** Nilai pendukung untuk logika dashboard (lewat patch di scripts/dc-to-tsx.mjs). */
export const DASH_LIVE = {
  /** laporan Menunggu pemeriksaan: KKKS sendiri dan semua */
  pending: { own: 0, all: 0 },
  /** pembanding periode yang sama 2025 (dari data dasar, tidak ikut berubah saat demo) */
  prev: { nat: 0, own: 0, rNat: 0, rOwn: 0 },
  /** nomor insiden yang dibuat/diubah saat demo (badge "Baru") */
  baru: new Set<string>(),
  /** Prestasi pengamanan (board 3 Des): selisih store demo terhadap seed, [upaya digagalkan, pelaku tertangkap, proses hukum] */
  pres: { w: {} as Record<string, number[]>, own: [0, 0, 0] },
  /** rincian Prestasi (klik angka): laporan store yang memenuhi filter dan tidak ada di seed (dibuat/diubah saat demo) */
  presItems: [] as PresItem[],
  /** Data demo "Mulai kosong": tanpa data dasar dashboard, angka board (Prestasi) dan teks kurasi dinolkan */
  empty: false,
  /** gladi 3 Des H2: kerawanan per bulan dari store (mode kosong), semua dan KKKS sendiri; naik jadi insiden */
  krw: { all: Array(12).fill(0) as number[], own: Array(12).fill(0) as number[], upAll: 0, upOwn: 0 },
  version: 0,
};

/** Nomor yang sudah dipakai data dasar dashboard; nomor insiden baru di aplikasi melewati nomor ini (mode kosong: tidak ada). */
const RESERVED: string[] = BASE.map((r) => String(r[0]));
export const reservedNos = (): string[] => (isEmptyMode() ? [] : RESERVED);
/** Data dasar sesuai Data demo: Mulai kosong = tanpa data dasar. */
const baseRows = () => (isEmptyMode() ? [] : BASE);

const daysBetween = (a: string, b: string) => Math.max(1, Math.round((new Date(b).getTime() - new Date(a).getTime()) / 86_400_000));

/** Baris INC dari insiden store, atau null bila tidak dihitung / tidak punya area di peta. */
export function rowOfIncident(i: Incident, baru: boolean): Row | null {
  const st = STATUS_ROW[i.status];
  if (st === undefined || !i.occurredAt.startsWith('2026-')) return null;
  const area = (A0 as unknown as Row[]).find((a) => a[8] === i.wk && a[7] === i.org) ?? (A0 as unknown as Row[]).find((a) => a[8] === i.wk);
  if (!area) return null;
  const cat = (CAT as unknown as Row[]).findIndex((c) => c[0] === i.category);
  const m = Number(i.occurredAt.slice(5, 7)) - 1;
  const d = Number(i.occurredAt.slice(8, 10));
  const closedAt = i.handling?.closure?.closedAt ?? [...(i.timeline ?? [])].reverse().find((t) => /menutup|ditutup/i.test(t.text))?.at;
  // gladi 3 Des H7 (mode kosong): lama penanganan = disetujui → ditutup (ADJ-10), sama dengan layar Periksa penutupan
  const appr = i.verifiedAt ?? i.timeline?.find((t) => t.text.startsWith('Menyetujui insiden'))?.at;
  const days = st === 2
    ? (isEmptyMode() && closedAt && appr ? Math.max(0, (new Date(closedAt + 'Z').getTime() - new Date(appr + 'Z').getTime()) / 86_400_000) : closedAt ? daysBetween(i.occurredAt, closedAt) : 5)
    : 0;
  const loss = i.detail?.lossIdr ? i.detail.lossIdr / 1_000_000 : null;
  // INS-10 (P2): kolom tambahan untuk warna status WK, Perlu perhatian, Upaya & mitigasi (lihat ROW_X di bawah)
  const kd = i.keadaan && !i.keadaanBerakhir ? i.keadaan : null;
  const lastUpd = i.keadaanUpdateTerakhir ?? i.timeline?.[i.timeline.length - 1]?.at ?? i.occurredAt;
  return [i.no, area[0], cat < 0 ? CAT.length - 1 : cat, LV_ROW[i.severity ?? 'sedang'] ?? 2, st, i.late ? 1 : 0, `${d} ${MON[m]}`, i.title, days, m, i.detail?.jenis ?? null, baru ? 1 : 0, loss,
    kd, i.occurredAt.slice(0, 10), kd ? (i.keadaanMulai ?? i.occurredAt) : null, lastUpd, i.detail?.lat ?? null, i.detail?.lng ?? null, i.detail?.handledBy ?? [], i.handleDueAt ?? null, 1,
    i.keadaan && i.keadaanBerakhir ? i.keadaan : null];
}

/**
 * Indeks kolom tambahan baris INC (INS-10, P2). Baris data dasar hanya punya ISO (tanggal kejadian) dari tanggal + bulan.
 * kd = keadaan yang masih aktif; store = 1 bila baris berasal dari insiden store (punya data keadaan dan update).
 */
export const ROW_X = { kd: 13, iso: 14, kdFrom: 15, upd: 16, lat: 17, lng: 18, by: 19, due: 20, store: 21, kdPast: 22 } as const;
const isoOfBase = (r: Row) => {
  if (typeof r[14] === 'string') return r[14];
  const d = Number(String(r[6]).trim().split(' ')[0]);
  return `2026-${String((r[9] as number) + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
};

let lastKey = '';

/** Pembanding tahun lalu dihitung sekali dari data awal demo (data dasar + seed Daftar), jadi tidak ikut berubah saat demo. */
function setPrev() {
  const areas = A0 as unknown as Row[];
  const sen = (id: unknown) => areas.find((a) => a[0] === id)?.[7] === SEN;
  const rows = INC as unknown as Row[];
  const loss = (f: (a: Row) => boolean) => areas.filter(f).reduce((s, a) => s + (a[6] as number), 0);
  DASH_LIVE.prev = {
    nat: Math.round(rows.length * 0.84),
    own: Math.round(rows.filter((r) => sen(r[1])).length * 0.86),
    rNat: Math.round(loss(() => true) * 0.8),
    rOwn: Math.round(loss((a) => a[7] === SEN) * 0.8),
  };
}
let prevSet = false;

/**
 * Gabungkan insiden store ke data dashboard (di tempat). Dipanggil setiap render Dashboard; hanya menghitung ulang bila
 * daftar insiden atau tanda "Baru" berubah.
 */
export function syncDashboard(incidents: Incident[], baru: string[] = []) {
  const key = demoMode() + '@' + incidents.map((i) => `${i.no}:${i.status}:${i.severity}:${i.category}:${i.late ? 1 : 0}:${i.detail?.lossIdr ?? ''}:${i.timeline?.length ?? 0}:${i.keadaan ?? ''}:${i.keadaanBerakhir ?? ''}:${i.keadaanUpdateTerakhir ?? ''}`).join('|') + '#' + baru.join(',');
  if (key === lastKey) return DASH_LIVE.version;
  lastKey = key;
  const baruSet = new Set(baru);
  DASH_LIVE.baru = baruSet;
  // insiden yang dibuat dari data dashboard (klik titik) dan belum diubah = baris dasar yang sama; baris dasar dipakai
  const store = incidents.filter((i) => !(i.fromDash && !baruSet.has(i.no)));
  const storeNos = new Set(store.map((i) => i.no));
  DASH_LIVE.empty = isEmptyMode();
  const rows: Row[] = baseRows().filter((r) => !storeNos.has(String(r[0]))).map((r) => {
    const c = [...r];
    while (c.length < 14) c.push(null);
    c[13] = null;
    c[14] = isoOfBase(r);
    while (c.length < 23) c.push(null);
    const k = kdOfBase(c);
    const age = daysTo(String(c[14]), DEMO_START);
    if (k && (c[4] as number) < 2 && age >= 0 && age <= KD_WINDOW) {
      let h = 7; for (const ch of String(c[0])) h = (h * 31 + ch.charCodeAt(0)) % 9973;
      c[13] = k; c[15] = String(c[14]) + 'T08:00:00'; c[16] = hoursBefore(DEMO_START, 1 + (h % 8));
    } else c[22] = k;
    return c;
  });
  store.forEach((i) => {
    const r = rowOfIncident(i, baruSet.has(i.no));
    if (r) rows.push(r);
  });
  INC.length = 0;
  (INC as unknown as Row[]).push(...rows);
  const ownOrg = (i: Incident) => i.org === SEN;
  const pend = incidents.filter((i) => i.status === 'review-internal');
  DASH_LIVE.pending = { own: pend.filter(ownOrg).length, all: pend.length };
  // level per area, kerugian per area, hitungan kategori per wilayah dan per area KKKS
  const areas = A0 as unknown as Row[];
  areas.forEach((a) => {
    const id = String(a[0]);
    const own = rows.filter((r) => r[1] === id);
    a[5] = [0, 1, 2, 3, 4].map((l) => own.filter((r) => r[3] === l).length);
    // kerugian insiden store (data dasar tidak punya kerugian per baris)
    a[6] = (isEmptyMode() ? 0 : BASE_LOSS[id]) + own.reduce((s, r) => s + (typeof r[12] === 'number' ? r[12] : 0), 0);
  });
  (CAT as unknown as [string, Record<string, number>, Record<string, number>][]).forEach((c, ci) => {
    const byW: Record<string, number> = {};
    const byA: Record<string, number> = {};
    rows.filter((r) => r[2] === ci).forEach((r) => {
      const a = areas.find((x) => x[0] === r[1])!;
      byW[a[1] as string] = (byW[a[1] as string] || 0) + 1;
      if (a[7] === SEN) byA[a[0] as string] = (byA[a[0] as string] || 0) + 1;
    });
    c[1] = byW;
    c[2] = byA;
  });
  DASH_LIVE.version++;
  return DASH_LIVE.version;
}

/** Hitung pembanding dari seed (dipanggil sekali oleh Dashboard sebelum sinkron pertama). */
let prevMode = '';
export function initDashPrev(seedIncidents: () => Incident[]) {
  if (prevSet && prevMode === demoMode()) return;
  prevSet = true;
  prevMode = demoMode();
  syncDashboard(seedIncidents(), []);
  setPrev();
  lastKey = '';
}

// angka awal (tanpa store) supaya pemakai di luar Dashboard (Tanya data, uji) tetap konsisten
syncDashboard([]);
setPrev();

// ===== Prestasi pengamanan (board Dashboard 3 Des, usulan) =====
// Angka board (data dasar) ditambah selisih data store terhadap seed, supaya tampilan awal sama dengan board dan aksi demo
// (menutup insiden dengan Hasil pengamanan, mengisi Proses hukum, mencatat kerawanan Upaya digagalkan) menambah angkanya.
// Aturan: upaya digagalkan = kerawanan berjenis "Upaya digagalkan" + insiden ditutup dengan Hasil pengamanan "Aksi digagalkan"
// atau "Keduanya"; pelaku tertangkap = Hasil pengamanan "Pelaku tertangkap" atau "Keduanya"; proses hukum = insiden dengan
// status Proses hukum selain "Tidak diproses".
type PresCount = { w: Record<string, number[]>; own: number[] };
/** Baris rincian Prestasi (format PRL board Dashboard 3 Des): jenis K = kerawanan, I = insiden; h = hasil; hk/lp = proses hukum */
export interface PresItem { no: string; jenis: 'K' | 'I'; t: string; d: string; w: string; kk: string; h: string; hk?: string; lp?: string; at: string }
const MON3 = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];
const dm = (iso: string) => `${Number(iso.slice(8, 10))} ${MON3[Number(iso.slice(5, 7)) - 1]}`;
/** Laporan store yang masuk rincian Prestasi (kerawanan Upaya digagalkan; insiden ditutup dengan Hasil pengamanan; Proses hukum). */
export function presItemsOf(incidents: Incident[], kerawanan: Kerawanan[]): PresItem[] {
  const out: PresItem[] = [];
  incidents.forEach((x) => {
    if (NOT_COUNTED.has(x.status) || x.restricted || x.fromDash) return;
    const c = x.handling?.closure;
    const r = x.status === 'ditutup' ? c?.result : undefined;
    const lg = c?.legal?.status;
    const legal = lg && lg !== 'tidak-diproses';
    if (!(r && r !== 'tidak-ada') && !legal) return;
    const a = areaOf(x.wk, x.org);
    out.push({
      no: x.no, jenis: 'I', t: x.title, d: `${x.detail?.patokan || x.location} · ${x.wk} · ${dm(x.occurredAt)}`, w: String(a?.[1] ?? ''), kk: x.org === SEN ? SEN : 'x',
      h: r ? SECURITY_OUTCOME_LABEL[r] : 'Tidak ada', hk: legal ? LEGAL_STATUS_LABEL[lg!] : undefined, lp: legal ? (c?.legal?.lpNo ?? '–') : undefined, at: x.occurredAt,
    });
  });
  kerawanan.forEach((k) => {
    if (k.kind !== 'Upaya digagalkan' || k.fromDash) return;
    const a = areaOf(k.wk, k.org);
    out.push({ no: k.no, jenis: 'K', t: k.title, d: `${k.patokan || k.location} · ${k.wk} · ${dm(k.observedAt)}`, w: String(a?.[1] ?? ''), kk: k.org === SEN ? SEN : 'x', h: 'Aksi digagalkan', at: k.observedAt });
  });
  return out.sort((p, q) => q.at.localeCompare(p.at));
}
const NOT_COUNTED = new Set(['draf', 'review-internal', 'perlu-perbaikan', 'dibatalkan', 'digabung']);
function areaOf(wk: string, org: string): Row | undefined {
  const areas = A0 as unknown as Row[];
  return areas.find((a) => a[8] === wk && a[7] === org) ?? areas.find((a) => a[8] === wk);
}
export function countPrestasi(incidents: Incident[], kerawanan: Kerawanan[]): PresCount {
  const out: PresCount = { w: {}, own: [0, 0, 0] };
  const add = (wk: string, org: string, i: number) => {
    const a = areaOf(wk, org);
    if (a) (out.w[a[1] as string] ??= [0, 0, 0])[i]++;
    if (org === SEN) out.own[i]++;
  };
  incidents.forEach((x) => {
    if (NOT_COUNTED.has(x.status) || x.fromDash) return;
    const r = x.handling?.closure?.result;
    if (x.status === 'ditutup' && (r === 'digagalkan' || r === 'keduanya')) add(x.wk, x.org, 0);
    if (x.status === 'ditutup' && (r === 'tertangkap' || r === 'keduanya')) add(x.wk, x.org, 1);
    const lg = x.handling?.closure?.legal?.status;
    if (lg && lg !== 'tidak-diproses') add(x.wk, x.org, 2);
  });
  kerawanan.forEach((k) => { if (k.kind === 'Upaya digagalkan' && !k.fromDash) add(k.wk, k.org, 0); });
  return out;
}
let presBase: PresCount | null = null;
let presSeedNos = new Set<string>();
let presMode = '';
let presKey = '';
/** Hitung selisih Prestasi pengamanan; `seed` dipanggil sekali untuk dasar pembanding. */
export function syncPrestasi(incidents: Incident[], kerawanan: Kerawanan[], seed: () => { incidents: Incident[]; kerawanan: Kerawanan[] }) {
  syncKerawanan(incidents, kerawanan);
  if (!presBase || presMode !== demoMode()) {
    const sd = seed();
    presBase = countPrestasi(sd.incidents, sd.kerawanan);
    presSeedNos = new Set(presItemsOf(sd.incidents, sd.kerawanan).map((x) => x.no));
    presMode = demoMode();
    presKey = '';
  }
  const key = demoMode() + '@' + incidents.map((i) => `${i.no}:${i.status}:${i.handling?.closure?.result ?? ''}:${i.handling?.closure?.legal?.status ?? ''}:${i.handling?.closure?.legal?.lpNo ?? ''}`).join('|') + '#' + kerawanan.map((k) => `${k.no}:${k.kind ?? ''}`).join('|');
  if (key === presKey) return;
  presKey = key;
  const cur = countPrestasi(incidents, kerawanan);
  const base = presBase;
  const w: Record<string, number[]> = {};
  new Set([...Object.keys(cur.w), ...Object.keys(base.w)]).forEach((id) => {
    w[id] = [0, 1, 2].map((i) => (cur.w[id]?.[i] ?? 0) - (base.w[id]?.[i] ?? 0));
  });
  DASH_LIVE.pres = { w, own: [0, 1, 2].map((i) => cur.own[i] - base.own[i]) };
  // laporan seed sudah diwakili baris contoh board (PRL); yang baru dari demo tampil paling atas
  DASH_LIVE.presItems = presItemsOf(incidents, kerawanan).filter((x) => !presSeedNos.has(x.no));
  DASH_LIVE.version++;
}

/** gladi 3 Des H2: kerawanan per bulan pengamatan dari store; naik jadi insiden = insiden yang berasal dari kerawanan. */
export function syncKerawanan(incidents: Incident[], kerawanan: Kerawanan[]) {
  const all = Array(12).fill(0) as number[];
  const own = Array(12).fill(0) as number[];
  kerawanan.forEach((k) => {
    if (!k.observedAt?.startsWith('2026-') || k.fromDash) return;
    const m = Number(k.observedAt.slice(5, 7)) - 1;
    all[m]++;
    if (k.org === SEN) own[m]++;
  });
  const up = incidents.filter((i) => i.fromKrw && ['dalam-penanganan', 'minta-ditutup', 'ditutup'].includes(i.status));
  DASH_LIVE.krw = { all, own, upAll: up.length, upOwn: up.filter((i) => i.org === SEN).length };
}

/** Lama dalam hari pecahan → teks seperti layar Periksa penutupan ("1 hari 4 jam", "6 jam"). */
export function durDays(days: number): string {
  const m = Math.max(0, Math.round(days * 1440));
  const p = [Math.floor(m / 1440) && `${Math.floor(m / 1440)} hari`, Math.floor((m % 1440) / 60) && `${Math.floor((m % 1440) / 60)} jam`, m % 60 && `${m % 60} menit`].filter(Boolean);
  return p.join(' ') || '0 menit';
}
