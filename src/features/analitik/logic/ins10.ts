// Dashboard insiden INS-10 (P2, prompt 10 Des): aturan murni yang dipakai logika dashboard (lewat patch
// scripts/dashboard-ins10.mjs), panel, unduhan PDF dan Excel. Tidak membaca store atau jam browser; semua masukan dioper.
//
// Baris insiden = baris INC dashboard (src/data/dashboardLive.ts): [no, area, kat, level, status, late, 'd Mon', judul, hari,
// bulan, jenis, baru, kerugian, kd, iso, kdFrom, upd, lat, lng, handledBy, due, store]. Lihat ROW_X.

/** Status WK (Tabel W-1): m = Merah Krisis/Darurat, k = Kuning Waspada, h = Hijau Normal, a = Abu-abu Belum ada data. */
export type WkKey = 'm' | 'k' | 'h' | 'a';
export const ST_ORDER: WkKey[] = ['m', 'k', 'h', 'a'];
export const ST_DEF: Record<WkKey, { l: string; warna: string; dot: string; bg: string; ink: string }> = {
  m: { l: 'Krisis/Darurat', warna: 'Merah', dot: 'var(--sev-critical-dot)', bg: 'var(--sev-critical-bg)', ink: 'var(--sev-critical-ink)' },
  k: { l: 'Waspada', warna: 'Kuning', dot: 'var(--sev-medium-dot)', bg: 'var(--caution-bg)', ink: 'var(--caution-ink)' },
  h: { l: 'Normal', warna: 'Hijau', dot: 'var(--sev-low-dot)', bg: 'var(--status-success-bg)', ink: 'var(--status-success-ink)' },
  a: { l: 'Belum ada data', warna: 'Abu-abu', dot: 'var(--border-control)', bg: 'var(--status-neutral-bg)', ink: 'var(--status-neutral-ink)' },
};
/** Aturan W-1 per warna, untuk legenda, PDF hal. 5, dan sheet Keterangan. */
export const ST_RULE: Record<WkKey, (n: number) => string> = {
  m: () => 'Ada insiden aktif dengan keadaan Krisis atau Darurat.',
  k: (n) => `Ada insiden aktif berkeadaan Mendesak, insiden lewat tenggat penanganan, atau insiden/kerawanan baru dalam ${n} hari terakhir.`,
  h: () => 'WK punya laporan, tetapi tidak memenuhi aturan di atas.',
  a: () => 'WK belum pernah punya laporan di PERISAI.',
};

type Row = unknown[];
const I = { no: 0, area: 1, kat: 2, lv: 3, st: 4, late: 5, tgl: 6, t: 7, m: 9, kd: 13, iso: 14, kdFrom: 15, upd: 16, lat: 17, lng: 18, by: 19, due: 20, store: 21 } as const;
export const rNo = (r: Row) => String(r[I.no]);
export const rArea = (r: Row) => String(r[I.area]);
export const rIso = (r: Row) => String(r[I.iso] ?? '');
export const rKd = (r: Row) => (r[I.kd] as 'mendesak' | 'darurat' | 'krisis' | null) ?? null;
export const rActive = (r: Row) => (r[I.st] as number) < 2;
export const rLate = (r: Row) => !!r[I.late] && rActive(r);
export const isDK = (r: Row) => rActive(r) && (rKd(r) === 'darurat' || rKd(r) === 'krisis');

/* ---------------- tanggal (tanpa jam browser; aritmetika UTC atas tanggal WIB) ---------------- */
const BL = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];
const dayMs = 86_400_000;
const tOf = (iso: string) => Date.parse(iso.slice(0, 10) + 'T00:00:00Z');
export const addDays = (iso: string, n: number) => new Date(tOf(iso) + n * dayMs).toISOString().slice(0, 10);
export const diffDays = (a: string, b: string) => Math.round((tOf(a) - tOf(b)) / dayMs);
/** "3 Des" atau "3 Des 2026" */
export const tglPendek = (iso: string, year = false) => `${Number(iso.slice(8, 10))} ${BL[Number(iso.slice(5, 7)) - 1]}${year ? ' ' + iso.slice(0, 4) : ''}`;
/** Selisih waktu ISO (jam ikut dihitung) dalam jam. */
const hoursBetween = (later: string, earlier: string) => (Date.parse(later + (later.length > 10 ? '' : 'T00:00:00') + 'Z') - Date.parse(earlier + (earlier.length > 10 ? '' : 'T00:00:00') + 'Z')) / 3_600_000;
export const lamaTeks = (h: number) => (h < 48 ? `${Math.max(1, Math.round(h))} jam` : `${Math.round(h / 24)} hari`);
/** "Data per 3 Des 2026 08.00 WIB" dari ISO lokal WIB. */
export const dataPer = (iso: string) => `Data per ${tglPendek(iso, true)} ${iso.slice(11, 13) || '00'}.${iso.slice(14, 16) || '00'} WIB`;

/* ---------------- status WK (FR-ANI-20, 21, 26, 27) ---------------- */
export interface Krw { wk: string; org: string; observedAt: string }
export interface WkSt {
  k: WkKey;
  /** tanggal warna ini mulai berlaku (riwayat dihitung dari data, sama dengan snapshot harian) */
  since: string | null;
  days: number | null;
  /** jumlah insiden 30 hari terakhir dan 30 hari sebelumnya (FR-ANI-26) */
  n30: number;
  n30p: number;
  last: string | null;
}
export interface WkInput {
  rows: Row[];
  /** baris A0: [id, wilayah, nama, x, y, lv, rp, KKKS, WK] */
  areas: Row[];
  /** WK tanpa laporan (konteks peta SKK): [id, wilayah, nama WK] */
  extra?: Row[];
  kerawanan: Krw[];
  /** "hari ini" ISO lokal */
  ref: string;
  waspadaHari: number;
  /** area tanpa insiden yang KKKS-nya melapor nihil: Normal, bukan Belum ada data (paritas board 10 Des, Kalsul) */
  nihil?: string[];
}
const areaOfKrw = (areas: Row[], k: Krw) => (areas.find((a) => a[8] === k.wk && a[7] === k.org) ?? areas.find((a) => a[8] === k.wk))?.[0] as string | undefined;

export function wkStatuses(inp: WkInput): Record<string, WkSt> {
  const ref = inp.ref.slice(0, 10);
  const win = addDays(ref, -inp.waspadaHari);
  const out: Record<string, WkSt> = {};
  const krwBy: Record<string, string[]> = {};
  inp.kerawanan.forEach((k) => {
    const id = areaOfKrw(inp.areas, k);
    if (id && k.observedAt && k.observedAt.slice(0, 10) <= ref) (krwBy[id] ??= []).push(k.observedAt.slice(0, 10));
  });
  const rowsBy: Record<string, Row[]> = {};
  inp.rows.forEach((r) => { if (rIso(r) && rIso(r) <= ref) (rowsBy[rArea(r)] ??= []).push(r); });
  inp.areas.forEach((a) => {
    const id = String(a[0]);
    const rs = rowsBy[id] ?? [];
    const ev = [...rs.map(rIso), ...(krwBy[id] ?? [])].sort();
    const n30 = rs.filter((r) => rIso(r) > addDays(ref, -30)).length;
    const n30p = rs.filter((r) => rIso(r) > addDays(ref, -60) && rIso(r) <= addDays(ref, -30)).length;
    const last = ev.length ? ev[ev.length - 1] : null;
    const mk = (k: WkKey, since: string | null): WkSt => ({ k, since, days: since ? Math.max(0, diffDays(ref, since)) : null, n30, n30p, last });
    if (!ev.length) { out[id] = inp.nihil?.includes(id) ? mk('h', null) : mk('a', null); return; }
    const dk = rs.filter(isDK);
    if (dk.length) { out[id] = mk('m', dk.map((r) => String(r[I.kdFrom] ?? rIso(r)).slice(0, 10)).sort()[0]); return; }
    const kSince = [
      ...rs.filter((r) => rActive(r) && rKd(r) === 'mendesak').map((r) => String(r[I.kdFrom] ?? rIso(r)).slice(0, 10)),
      ...rs.filter(rLate).map((r) => String(r[I.due] ?? rIso(r)).slice(0, 10)),
      ...ev.filter((d) => d >= win),
    ].sort();
    if (kSince.length) { out[id] = mk('k', kSince[0]); return; }
    const g = addDays(last!, inp.waspadaHari + 1);
    out[id] = mk('h', g <= ref ? g : ref);
  });
  (inp.extra ?? []).forEach((x) => { out[String(x[0])] = { k: 'a', since: null, days: null, n30: 0, n30p: 0, last: null }; });
  return out;
}

/** Warna terburuk (m > k > h > a); daftar kosong = Belum ada data. */
export const worst = (ks: WkKey[]): WkKey => ST_ORDER.find((k) => ks.includes(k)) ?? 'a';
export const countBy = (ks: WkKey[]) => Object.fromEntries(ST_ORDER.map((k) => [k, ks.filter((x) => x === k).length])) as Record<WkKey, number>;
/** "Status WK: 1 Krisis/Darurat · 7 Waspada · 4 Normal · 6 Belum ada data" (FR-ANI-25) */
export const countText = (c: Record<WkKey, number>) => 'Status WK: ' + ST_ORDER.map((k) => `${c[k]} ${ST_DEF[k].l}`).join(' · ');
/** ▲ memburuk / ▼ membaik, tanpa panah bila selisih 0 (FR-ANI-26). Tanpa Infinity: bila 30 hari sebelumnya 0, tampil jumlahnya. */
export function trendText(n: number, p: number): string {
  if (n === p) return '';
  const up = n > p;
  return (up ? '▲ ' : '▼ ') + (p > 0 ? Math.round((Math.abs(n - p) / p) * 100) + '%' : Math.abs(n - p) + ' insiden');
}
/** "Merah sejak 3 Des · 5 hari" (FR-ANI-27) */
// Paritas board 10 Des (A-7): nama warna (Merah/Kuning) tidak dipakai sebagai label; board stSej = "sejak 5 Des · 4 hari"
export const sinceText = (s: WkSt) => (s.since ? `sejak ${tglPendek(s.since)} · ${s.days} hari` : '');

/* ---------------- insiden berulang tanpa pencegahan (FR-ANI-44, 96) ---------------- */
export interface FuLite { no: string; incidentNo: string; tujuan?: string; status: string; dueAt: string; action: string }
export interface RepGroup { key: string; aset: string; areaId: string; nos: string[]; latest: string; n: number }
/** Aset tertaut contoh untuk baris data dasar (lapisan aset PRF-02 belum ada; dipakai hanya untuk tanda berulang). */
export const ASET_CONTOH: Record<string, string> = {
  'INS-DRH-2026-0026': 'Jalur pipa DH km 12', 'INS-DRH-2026-0028': 'Jalur pipa DH km 12', 'INS-DRH-2026-0029': 'Jalur pipa DH km 12',
  'INS-SEN-2026-0033': 'Sumur ADR-07', 'INS-SEN-2026-0034': 'Sumur ADR-07', 'INS-SEN-2026-0035': 'Sumur ADR-07',
};
const distM = (a: [number, number], b: [number, number]) => {
  const R = 6_371_000, rad = Math.PI / 180;
  const dLat = (b[0] - a[0]) * rad, dLng = (b[1] - a[1]) * rad;
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(a[0] * rad) * Math.cos(b[0] * rad) * Math.sin(dLng / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(h));
};
/** TL Pencegahan yang dihitung "ada": semua status kecuali Dibatalkan (asumsi P2-A5). */
export const hasPencegahan = (fus: FuLite[], no: string) => fus.some((f) => f.incidentNo === no && f.tujuan === 'pencegahan' && f.status !== 'dibatalkan');

export function repeatGroups(rows: Row[], fus: FuLite[], ref: string, opt: { windowDays?: number; radiusM?: number; aset?: Record<string, string>; place?: Record<string, string> } = {}): RepGroup[] {
  const w = opt.windowDays ?? 90, rad = opt.radiusM ?? 500, aset = opt.aset ?? ASET_CONTOH;
  const from = addDays(ref.slice(0, 10), -w);
  const pool = rows.filter((r) => rIso(r) >= from && rIso(r) <= ref.slice(0, 10));
  const groups: { aset: string; area: string; rs: Row[] }[] = [];
  const byAset: Record<string, Row[]> = {};
  pool.forEach((r) => { const a = aset[rNo(r)]; if (a) (byAset[a + '|' + rArea(r)] ??= []).push(r); });
  Object.entries(byAset).forEach(([k, rs]) => groups.push({ aset: k.split('|')[0], area: rArea(rs[0]), rs }));
  // tanpa aset tertaut: titik ≤ radius satu sama lain (gabungan berantai)
  const pts = pool.filter((r) => !aset[rNo(r)] && typeof r[I.lat] === 'number' && typeof r[I.lng] === 'number');
  const seen = new Set<number>();
  pts.forEach((_, i) => {
    if (seen.has(i)) return;
    const comp = [i];
    seen.add(i);
    for (let q = 0; q < comp.length; q++) {
      pts.forEach((p, j) => {
        if (seen.has(j)) return;
        const a = pts[comp[q]];
        if (distM([a[I.lat] as number, a[I.lng] as number], [p[I.lat] as number, p[I.lng] as number]) <= rad) { seen.add(j); comp.push(j); }
      });
    }
    if (comp.length >= 2) {
      const rs = comp.map((c) => pts[c]);
      const lt = [...rs].sort((x, y) => rIso(y).localeCompare(rIso(x)))[0];
      groups.push({ aset: opt.place?.[rNo(lt)] || 'Lokasi ' + rNo(lt), area: rArea(lt), rs });
    }
  });
  return groups
    .filter((g) => g.rs.length >= 2 && !g.rs.some((r) => hasPencegahan(fus, rNo(r))))
    .map((g) => {
      const rs = [...g.rs].sort((x, y) => rIso(y).localeCompare(rIso(x)) || rNo(y).localeCompare(rNo(x)));
      return { key: g.aset + '|' + g.area, aset: g.aset, areaId: g.area, nos: rs.map(rNo), latest: rNo(rs[0]), n: rs.length };
    })
    .sort((a, b) => b.n - a.n || a.aset.localeCompare(b.aset));
}

/* ---------------- Perlu perhatian (FR-ANI-30, 31, 32, 98) ---------------- */
export interface AreaLite { id: string; w: string; name: string; kk: string; wk: string }
export interface AttnRow {
  k: 'c' | 'w' | 'a';
  jenis: 'kd' | 'late' | 'stale' | 'rep';
  t: string;
  d: string;
  /** nomor insiden (baris insiden) */
  no?: string;
  /** baris "dan {n} lainnya" */
  more?: boolean;
  /** kunci grup berulang */
  rep?: string;
}
export interface AttnInput {
  rows: Row[];
  areaOf: (id: string) => AreaLite | undefined;
  catName: (i: number) => string;
  groups: RepGroup[];
  ref: string;
  /** batas update (jam) per keadaan dan tanpa keadaan */
  staleH: { mendesak: number; darurat: number; krisis: number; tanpa: number };
  /** tampilkan nama KKKS (SKK) */
  skk: boolean;
}
export function attention(inp: AttnInput) {
  const used = new Set<string>();
  const ref = inp.ref;
  const lbl = (id: string) => { const a = inp.areaOf(id); return a ? `${a.wk} (${a.name})` : id; };
  const upd = (r: Row) => String(r[I.upd] ?? rIso(r));
  const staleOf = (r: Row) => {
    if (!r[I.store]) return null;
    const lim = rKd(r) ? inp.staleH[rKd(r)!] : inp.staleH.tanpa;
    const h = hoursBetween(ref, upd(r));
    return h > lim ? h : null;
  };
  const kd = inp.rows.filter(isDK).sort((a, b) => String(a[I.kdFrom] ?? rIso(a)).localeCompare(String(b[I.kdFrom] ?? rIso(b))));
  kd.forEach((r) => used.add(rNo(r)));
  const late = inp.rows.filter((r) => rLate(r) && !used.has(rNo(r))).sort((a, b) => rIso(a).localeCompare(rIso(b)));
  late.forEach((r) => used.add(rNo(r)));
  const stale = inp.rows.filter((r) => rActive(r) && !used.has(rNo(r)) && staleOf(r) != null).sort((a, b) => (staleOf(b) ?? 0) - (staleOf(a) ?? 0));
  const out: AttnRow[] = [];
  const cap = <T,>(list: T[], f: (x: T) => AttnRow, more: (n: number) => AttnRow) => {
    list.slice(0, 5).forEach((x) => out.push(f(x)));
    if (list.length > 5) out.push(more(list.length - 5));
  };
  cap(kd, (r) => {
    const from = String(r[I.kdFrom] ?? rIso(r));
    const lu = hoursBetween(ref, upd(r));
    const st = staleOf(r);
    return {
      k: 'c', jenis: 'kd', no: rNo(r),
      t: `${rNo(r)} · ${rKd(r) === 'krisis' ? 'Krisis' : 'Darurat'} sejak ${tglPendek(from)}`,
      d: `${inp.catName(r[I.kat] as number)} · ${lbl(rArea(r))} · ${Math.max(1, diffDays(ref, from))} hari · ${st != null ? 'belum diperbarui ' + lamaTeks(st) : 'update ' + lamaTeks(lu) + ' lalu'}`,
    };
  }, (n) => ({ k: 'c', jenis: 'kd', more: true, t: `dan ${n} insiden Krisis/Darurat lainnya`, d: 'Buka Daftar insiden, tersaring Darurat & Krisis' }));
  cap(late, (r) => ({ k: 'w', jenis: 'late', no: rNo(r), t: `${rNo(r)} · lewat tenggat`, d: `${String(r[I.t])} · ${lbl(rArea(r))} · lapor ${String(r[I.tgl])}` }),
    (n) => ({ k: 'w', jenis: 'late', more: true, t: `dan ${n} insiden lewat tenggat lainnya`, d: 'Buka Daftar insiden, tersaring lewat tenggat' }));
  cap(stale, (r) => ({ k: 'w', jenis: 'stale', no: rNo(r), t: `${rNo(r)} · tidak diperbarui ${lamaTeks(staleOf(r)!)}`, d: `${String(r[I.t])} · ${lbl(rArea(r))}${rKd(r) ? ' · keadaan Mendesak' : ''}` }),
    (n) => ({ k: 'w', jenis: 'stale', more: true, t: `dan ${n} insiden tidak diperbarui lainnya`, d: 'Buka Daftar insiden, tersaring dalam penanganan' }));
  cap(inp.groups, (g) => ({ k: 'a', jenis: 'rep', rep: g.key, t: `Berulang tanpa pencegahan · ${g.aset}`, d: `${inp.areaOf(g.areaId)?.wk ?? ''} · ${g.n} insiden dalam 90 hari · belum ada tindak lanjut pencegahan` }),
    (n) => ({ k: 'a', jenis: 'rep', more: true, t: `dan ${n} lokasi berulang lainnya`, d: 'Lihat di Upaya & mitigasi' }));
  const counts = { kd: kd.length, late: late.length, stale: stale.length, rep: inp.groups.length };
  return { rows: out, counts, total: counts.kd + counts.late + counts.stale + counts.rep };
}

/* ---------------- Upaya & mitigasi (FR-ANI-40, 41, 95) ---------------- */
const hash = (s: string) => { let h = 0; for (const ch of s) h = (h * 31 + ch.charCodeAt(0)) % 100_003; return h; };
/** Personel TNI/Polri dan status surat bantuan (contoh deterministik; isian jumlah personel belum ada di laporan, asumsi P2-A6). */
export function bantuanOf(no: string, by: string[], areaName: string) {
  const h = hash(no);
  const tni = by.includes('tni'), polri = by.includes('polri');
  const inst = [polri ? 'Polsek ' + areaName : '', tni ? 'Koramil ' + areaName : ''].filter(Boolean).join(' · ');
  return { personel: 2 + (h % 6) + (tni && polri ? 2 : 0), instansi: inst, surat: h % 3 === 0 ? 'Surat belum disetujui' : 'Surat disetujui', belum: h % 3 === 0 };
}
export function tlPencegahan(fus: FuLite[], nos: Set<string>, ref: string) {
  const list = fus.filter((f) => f.tujuan === 'pencegahan' && f.status !== 'dibatalkan' && nos.has(f.incidentNo));
  const lewat = (f: FuLite) => f.status !== 'selesai' && f.dueAt.slice(0, 10) < ref.slice(0, 10);
  return {
    list: [...list].sort((a, b) => Number(lewat(b)) - Number(lewat(a)) || a.dueAt.localeCompare(b.dueAt)),
    total: list.length,
    berjalan: list.filter((f) => f.status !== 'selesai').length,
    selesai: list.filter((f) => f.status === 'selesai').length,
    lewat: list.filter(lewat).length,
    lewatOf: lewat,
  };
}
const FU_ST: Record<string, string> = { 'belum-dimulai': 'Belum dimulai', berjalan: 'Berjalan', 'menunggu-pemeriksaan': 'Menunggu pemeriksaan', dikembalikan: 'Dikembalikan', selesai: 'Selesai', dibatalkan: 'Dibatalkan' };
export const fuStatusText = (f: FuLite, lewat: boolean) => (lewat ? 'Lewat tenggat · ' + tglPendek(f.dueAt) : (FU_ST[f.status] ?? f.status) + (f.status === 'selesai' ? '' : ' · tenggat ' + tglPendek(f.dueAt)));

/* ---------------- Tautan ke Daftar insiden (FR-ANI-99) ---------------- */
export const SEV_ID = ['sangat-rendah', 'rendah', 'sedang', 'tinggi', 'kritis'];
export const ACTIVE_ST = 'dalam-penanganan,minta-ditutup';
export const STATUS_ID = ['dalam-penanganan', 'minta-ditutup', 'ditutup'];
export interface ListBase {
  /** parameter periode dashboard (`periode=tahun` atau `dari=…&sampai=…`), sama formatnya dengan Daftar insiden */
  periode: Record<string, string>;
  wk: string[] | null;
  kategori: string | null;
  levels: number[] | null;
}
export function listUrl(b: ListBase, extra: Record<string, string> = {}): string {
  const q = new URLSearchParams();
  Object.entries(b.periode).forEach(([k, v]) => q.set(k, v));
  if (b.wk && b.wk.length) q.set('wk', b.wk.join(','));
  if (b.kategori) q.set('kategori', b.kategori);
  if (b.levels && b.levels.length < 5) q.set('keparahan', b.levels.map((i) => SEV_ID[i]).join(','));
  Object.entries(extra).forEach(([k, v]) => q.set(k, v));
  const s = q.toString();
  return '/insiden' + (s ? '?' + s : '');
}

/* ---------------- angka aman (mode kosong: tanpa NaN, Infinity, "–%") ---------------- */
export const pct = (a: number, b: number) => (b > 0 && Number.isFinite(a) ? Math.round((a / b) * 100) : 0);
export const kursUsd = (jt: number, kurs: number) => (kurs > 0 ? (jt * 1_000_000) / kurs : 0);
/** Ringkas untuk KPI, kartu peta, panel, dan Tabel insiden (jalur demo 11 Des D1): "US$860", "US$86 rb", "US$1,25 jt" */
export function usdS(v: number): string {
  if (!Number.isFinite(v) || v <= 0) return 'US$0';
  if (v >= 1_000_000) return 'US$' + (v / 1_000_000).toFixed(2).replace('.', ',') + ' jt';
  if (v >= 1_000) return 'US$' + Math.round(v / 1_000) + ' rb';
  return 'US$' + Math.round(v);
}
/** "US$12.500", "US$1,25 jt" */
export function usd(v: number): string {
  if (!Number.isFinite(v) || v <= 0) return 'US$0';
  if (v >= 1_000_000) return 'US$' + (v / 1_000_000).toFixed(2).replace('.', ',') + ' jt';
  return 'US$' + Math.round(v).toLocaleString('id-ID');
}

/* ---------------- Ringkasan otomatis berbasis aturan (FR-ANI-75, tanpa AI) ---------------- */
export interface SumInput {
  periode: string;
  n: number; nPrev: number | null;
  rp: number; rpPrev: number | null;
  /** per wilayah [nama, insiden, kerugian]; SKK nasional saja */
  wil?: [string, number, number][];
  topCat?: [string, number] | null;
  dkWk: { wk: string; since: string; stale: boolean }[];
  late: number; tlLate: number; rep: number;
  melapor?: { rep: number; total: number } | null;
  wilKosong?: string[];
}
export function ringkasan(s: SumInput): string[] {
  const out: string[] = [];
  const chg = (a: number, b: number | null) => (b == null || b <= 0 ? null : Math.round(((a - b) / b) * 100));
  const cn = chg(s.n, s.nPrev), cr = chg(s.rp, s.rpPrev);
  let p1 = `${s.periode}: ${s.n} insiden` + (cn == null ? ' (belum ada pembanding)' : `, ${cn >= 0 ? 'naik' : 'turun'} ${Math.abs(cn)}% dari periode yang sama tahun lalu`) + '.';
  if (cn != null && cr != null && cr - cn >= 10) p1 += ' Kerugian naik lebih cepat.';
  if (s.wil && s.n > 0) {
    const tn = s.wil.reduce((a, w) => a + w[1], 0), tr = s.wil.reduce((a, w) => a + w[2], 0);
    const w = s.wil.find((x) => pct(x[2], tr) - pct(x[1], tn) >= 15);
    if (w) p1 += ` ${w[0]} menyumbang ${pct(w[2], tr)}% kerugian dari ${pct(w[1], tn)}% insiden.`;
  }
  if (s.topCat && s.n > 0 && pct(s.topCat[1], s.n) >= 40) p1 += ` ${s.topCat[0]} ${pct(s.topCat[1], s.n)}% dari insiden.`;
  out.push(p1);
  if (s.dkWk.length) {
    const l = [...s.dkWk].sort((a, b) => a.since.localeCompare(b.since)).slice(0, 3);
    out.push(`WK berstatus Krisis/Darurat: ${l.map((x) => `${x.wk} sejak ${tglPendek(x.since)}${x.stale ? ' (belum diperbarui)' : ''}`).join(', ')}.`);
  }
  const p3 = [s.late ? `${s.late} insiden lewat tenggat` : '', s.tlLate ? `${s.tlLate} tindak lanjut pencegahan lewat tenggat` : '', s.rep ? `${s.rep} lokasi berulang tanpa pencegahan` : ''].filter(Boolean);
  if (p3.length) out.push(p3.join(', ').replace(/^./, (c) => c.toUpperCase()) + '.');
  const lowRep = s.melapor && s.melapor.total > 0 && s.melapor.rep / s.melapor.total < 0.5;
  if (lowRep || (s.wilKosong && s.wilKosong.length)) {
    out.push('Data belum lengkap: ' + [lowRep ? `${s.melapor!.rep} dari ${s.melapor!.total} KKKS mengirim laporan` : '', s.wilKosong?.length ? `${s.wilKosong.join(', ')} belum ada laporan` : ''].filter(Boolean).join('; ') + '.');
  }
  if (out.length === 1 && !s.dkWk.length && !p3.length) out.push('Tidak ada hal yang perlu perhatian khusus pada periode ini.');
  return out.slice(0, 4);
}

/* ---------------- Keadaan di panel titik dan warna titik (11 Des, KD-ANI-06, FR-ANI-28/29/90/91) ---------------- */
/** Keadaan aktif insiden ("Krisis" / "Darurat" / "Mendesak") atau '' bila tidak ada, sudah berakhir, atau insiden Ditutup. */
export const KD_LABEL = { krisis: 'Krisis', darurat: 'Darurat', mendesak: 'Mendesak' } as const;
/** keadaan yang pernah berlaku dan sudah berakhir (kolom 22), untuk tag "{Keadaan} · berakhir" */
export const kdPast = (r: Row): '' | 'Krisis' | 'Darurat' | 'Mendesak' => {
  const k = r[22] as keyof typeof KD_LABEL | null | undefined;
  return k && KD_LABEL[k] && !kdActive(r) ? KD_LABEL[k] : '';
};
export const kdActive = (r: Row): '' | 'Krisis' | 'Darurat' | 'Mendesak' => (rActive(r) && rKd(r) ? KD_LABEL[rKd(r)!] : '');
const KD_ORD: Record<string, number> = { Krisis: 0, Darurat: 1, Mendesak: 2 };
/** urutan daftar "Insiden di lokasi ini": keadaan aktif (Krisis, Darurat, Mendesak), lalu level tertinggi, lalu terbaru */
export const locIncOrder = (a: Row, b: Row) =>
  (KD_ORD[kdActive(a)] ?? 9) - (KD_ORD[kdActive(b)] ?? 9) || (b[I.lv] as number) - (a[I.lv] as number) || rIso(b).localeCompare(rIso(a));
/** Warna tag Keadaan = warna status WK: Darurat/Krisis = merah (m), Mendesak = kuning (k). */
export const kdColor = (kd: string) => (kd === 'Mendesak' ? ST_DEF.k : kd ? ST_DEF.m : null);
/** Jenis titik di peta: m = Darurat/Krisis berlangsung, k = Mendesak berlangsung, o = masih ditangani tanpa keadaan, c = Ditutup. */
export type PtKind = 'm' | 'k' | 'o' | 'c';
export const ptKind = (r: Row): PtKind => { const kd = kdActive(r); return kd === 'Mendesak' ? 'k' : kd ? 'm' : rActive(r) ? 'o' : 'c'; };
export const PT_DOT: Record<PtKind, string> = { m: 'var(--sev-critical-dot)', k: 'var(--sev-medium-dot)', o: 'var(--ink-subtle)', c: 'var(--sev-low-dot)' };

/* ---------------- Membaik 7 hari terakhir (FR-ANI-33) ---------------- */
export interface BaikInc {
  no: string; title: string; cat: string; wk: string; area: string; own: boolean;
  /** keadaan yang berakhir dan waktunya */
  kd?: 'mendesak' | 'darurat' | 'krisis' | null; kdEnd?: string | null;
  /** waktu ditutup dan apakah tepat waktu */
  closedAt?: string | null; onTime?: boolean; active: boolean;
}
export interface BaikRow { t: string; d: string; no?: string; area?: string; own: boolean; at: string }
const RANK: Record<WkKey, number> = { m: 3, k: 2, h: 1, a: 0 };
/**
 * Baris tab Membaik: keadaan berakhir atau insiden ditutup dalam 7 hari terakhir terhadap `ref`, dan WK yang warnanya turun
 * (warna sekarang lebih rendah dari warna 7 hari lalu). Terbaru di atas.
 */
export function membaik(p: { incs: BaikInc[]; ref: string; now: Record<string, WkSt>; prev: Record<string, WkSt>; areaName: (id: string) => { wk: string; own: boolean } | null }): BaikRow[] {
  const ref = p.ref.slice(0, 10), from = addDays(ref, -7);
  const inWin = (iso?: string | null) => !!iso && iso.slice(0, 10) > from && iso.slice(0, 16) <= p.ref.slice(0, 16);
  const out: BaikRow[] = [];
  p.incs.forEach((i) => {
    if (i.kd && inWin(i.kdEnd)) out.push({ t: `${i.no} · ${KD_LABEL[i.kd]} berakhir`, d: `${i.title} · ${i.wk} · ${tglPendek(i.kdEnd!)}${i.active ? ' · masih ditangani' : ''}`, no: i.no, own: i.own, at: i.kdEnd! });
    else if (!i.active && inWin(i.closedAt)) out.push({ t: `${i.no} · ${i.onTime ? 'Ditutup tepat waktu' : 'Ditutup'}`, d: `${i.title} · ${i.wk} · ${tglPendek(i.closedAt!)}`, no: i.no, own: i.own, at: i.closedAt! });
  });
  Object.entries(p.now).forEach(([id, s]) => {
    const pv = p.prev[id];
    if (!pv || pv.k === 'a' || s.k === 'a' || RANK[s.k] >= RANK[pv.k]) return;
    const a = p.areaName(id);
    if (!a) return;
    out.push({ t: `${a.wk} · ${ST_DEF[pv.k].l} → ${ST_DEF[s.k].l}`, d: s.since ? `sejak ${tglPendek(s.since)}` : 'dalam 7 hari terakhir', area: id, own: a.own, at: s.since ?? ref });
  });
  return out.sort((a, b) => b.at.localeCompare(a.at));
}
