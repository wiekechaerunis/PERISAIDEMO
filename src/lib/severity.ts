// Keparahan PTK + Keadaan (prompt 10 Des P0-1). Saran dihitung dengan aturan, tanpa AI.
// Keparahan = fakta dampak (5 aspek PTK, level = aspek tertinggi). Keadaan = situasi terkini (Mendesak/Darurat/Krisis),
// disarankan dari pemicu; tidak diturunkan dari keparahan. Ambang dan pemetaan bisa diubah di Konfigurasi › Matriks keparahan.
export type Severity = 'sangat-rendah' | 'rendah' | 'sedang' | 'tinggi' | 'kritis';
export const SEVERITIES: Severity[] = ['sangat-rendah', 'rendah', 'sedang', 'tinggi', 'kritis'];
export const SEV_LABEL: Record<Severity, string> = {
  'sangat-rendah': 'Sangat rendah',
  rendah: 'Rendah',
  sedang: 'Sedang',
  tinggi: 'Tinggi',
  kritis: 'Kritis',
};
export const SEV_EQUIV: Record<Severity, string> = {
  'sangat-rendah': 'Insignificant',
  rendah: 'Minor',
  sedang: 'Moderate',
  tinggi: 'Significant',
  kritis: 'Catastrophic',
};
/** class Tag dari bundle.css/ins.css */
export const SEV_TAG_CLS: Record<Severity, string> = {
  'sangat-rendah': 's-vlow',
  rendah: 's-low',
  sedang: 's-med',
  tinggi: 's-high',
  kritis: 's-crit',
};
export const SEV_DOT: Record<Severity, string> = {
  'sangat-rendah': 'var(--ink-subtle)',
  rendah: 'var(--sev-low-dot)',
  sedang: 'var(--sev-medium-dot)',
  tinggi: 'var(--sev-high-dot)',
  kritis: 'var(--sev-critical-dot)',
};
export const sevRank = (s: Severity) => SEVERITIES.indexOf(s);
/** @deprecated notifikasi SKK kini mengikuti Keadaan (`notifiesSkkKeadaan`). */
export const isHighOrCritical = (s?: Severity | null) => s === 'tinggi' || s === 'kritis';

export type OpsImpact = 'tidak' | 'sebagian' | 'berhenti';
export type CasualtyKind = 'p3k' | 'klinik' | 'berat' | 'meninggal' | 'belum';

/** Perhatian media (menggantikan "Lingkungan pengamanan", FR-INS-215). Tidak dipilih = tidak ada perhatian media. */
export type Media = 'berpotensi' | 'setempat' | 'setempat-luas' | 'nasional' | 'internasional' | 'belum';
export const MEDIA_OPTS: [Media, string][] = [
  ['berpotensi', 'Berpotensi diliput'],
  ['setempat', 'Sedikit diliput media setempat'],
  ['setempat-luas', 'Sorotan luas media setempat'],
  ['nasional', 'Media nasional'],
  ['internasional', 'Media internasional'],
  ['belum', 'Belum diketahui'],
];
export const MEDIA_LABEL = Object.fromEntries(MEDIA_OPTS) as Record<Media, string>;

export type Evakuasi = 'tidak' | 'sebagian' | 'seluruh' | 'belum';
export const EVAKUASI_OPTS: [Evakuasi, string][] = [['tidak', 'Tidak ada'], ['sebagian', 'Sebagian'], ['seluruh', 'Seluruh'], ['belum', 'Belum diketahui']];
export const EVAKUASI_LABEL = Object.fromEntries(EVAKUASI_OPTS) as Record<Evakuasi, string>;

export type Tumpahan = 'tidak' | 'tier1' | 'tier2' | 'tier3' | 'belum';
export const TUMPAHAN_OPTS: [Tumpahan, string][] = [
  ['tidak', 'Tidak ada'],
  ['tier1', 'Tier 1 · tim darurat setempat'],
  ['tier2', 'Tier 2 · butuh tim KKKS dan SKK Migas'],
  ['tier3', 'Tier 3 · butuh bantuan nasional/internasional'],
  ['belum', 'Belum diketahui'],
];
export const TUMPAHAN_LABEL = Object.fromEntries(TUMPAHAN_OPTS) as Record<Tumpahan, string>;
/** Tumpahan hanya ditanyakan untuk kategori ini (FR-INS-216) */
export const TUMPAHAN_KATEGORI = ['Pencurian Minyak', 'Sabotase', 'Perusakan Material'];
/** Kunci kategori tumpahan; nama aktif diisi ulang saat kategori diganti nama di Konfigurasi (daftarSync) */
export const TUMPAHAN_KEYS = ['pm', 'sb', 'pk'];
export const askTumpahan = (category: string | null | undefined) =>
  !!category && TUMPAHAN_KATEGORI.some((k) => k.toLowerCase() === category.toLowerCase());

export type DataBocor = 'terbatas' | 'besar' | 'belum';
export const DATA_BOCOR_OPTS: [DataBocor, string][] = [['terbatas', 'Data terbatas'], ['besar', 'Data penting skala besar'], ['belum', 'Belum diketahui']];
export const DATA_BOCOR_LABEL = Object.fromEntries(DATA_BOCOR_OPTS) as Record<DataBocor, string>;
export type Sistem = 'tidak' | 'sebagian' | 'seluruh' | 'belum';
export const SISTEM_OPTS: [Sistem, string][] = [['tidak', 'Tidak'], ['sebagian', 'Sebagian'], ['seluruh', 'Seluruh'], ['belum', 'Belum diketahui']];
export const SISTEM_LABEL = Object.fromEntries(SISTEM_OPTS) as Record<Sistem, string>;

/** Batas bawah USD level 2–5 (Kerugian aset). Konfigurasi › Matriks keparahan. */
export interface LossThresholds {
  rendah: number;
  sedang: number;
  tinggi: number;
  kritis: number;
}
/** PTK: < 100 rb, 100 rb–1 jt, 1–10 jt, 10–100 jt, > 100 jt USD */
export const LOSS_PTK: LossThresholds = { rendah: 100_000, sedang: 1_000_000, tinggi: 10_000_000, kritis: 100_000_000 };
/** Kurs contoh desain; produksi memakai JISDOR BI tanggal kejadian (ASSUMPTIONS). */
export const KURS_CONTOH = 16_000;

/** Pemetaan jawaban form → level aspek (Tabel F-1). Bisa diubah inline di Konfigurasi. */
export interface AspekMap {
  korban: Record<'p3k' | 'klinik' | 'berat' | 'meninggal1' | 'meninggalBanyak', Severity>;
  media: Record<Exclude<Media, 'belum'>, Severity>;
  tumpahan: Record<'tier1' | 'tier2' | 'tier3', Severity>;
}
export const ASPEK_PTK: AspekMap = {
  korban: { p3k: 'sangat-rendah', klinik: 'rendah', berat: 'sedang', meninggal1: 'tinggi', meninggalBanyak: 'kritis' },
  media: { berpotensi: 'sangat-rendah', setempat: 'rendah', 'setempat-luas': 'sedang', nasional: 'tinggi', internasional: 'kritis' },
  tumpahan: { tier1: 'sangat-rendah', tier2: 'sedang', tier3: 'kritis' },
};

export interface ImpactInput {
  /** tidak dipakai untuk keparahan (FR-INS-202); tetap diterima supaya pemanggil lama tidak berubah */
  ops?: OpsImpact | null;
  casualties?: Partial<Record<CasualtyKind, number>>;
  /** kerugian dalam Rupiah, dikonversi memakai kurs pada tanggal kejadian */
  lossIdr?: number;
  kursIdrPerUsd?: number;
  /** null/undefined = tidak dipilih (tidak ada perhatian media) */
  media?: Media | null;
  /** null/undefined = tidak ditanyakan */
  tumpahan?: Tumpahan | null;
  /** @deprecated sumbu lama; diabaikan */
  environment?: boolean;
  /** @deprecated Data dan informasi tidak punya level sendiri (masuk lewat kerugian dan media) */
  data?: boolean;
}

export function lossSeverity(lossIdr: number, kurs: number, t: LossThresholds): Severity | null {
  if (!lossIdr || !kurs) return null;
  const usd = lossIdr / kurs;
  if (usd >= t.kritis) return 'kritis';
  if (usd >= t.tinggi) return 'tinggi';
  if (usd >= t.sedang) return 'sedang';
  if (usd >= t.rendah) return 'rendah';
  return 'sangat-rendah';
}

export const fmtUsd = (n: number) => Math.round(n).toLocaleString('id-ID');
/** 100000 → "100 ribu", 1000000 → "1 juta" */
export const usdShort = (n: number) => (n >= 1_000_000 ? `${(n / 1_000_000).toLocaleString('id-ID')} juta` : `${(n / 1_000).toLocaleString('id-ID')} ribu`);
/** Kalimat ambang untuk alasan saran: "di bawah USD 100 ribu" */
export function lossBand(level: Severity, t: LossThresholds): string {
  const b = [t.rendah, t.sedang, t.tinggi, t.kritis];
  const i = sevRank(level);
  if (i === 0) return `di bawah USD ${usdShort(b[0])}`;
  if (i === 4) return `di atas USD ${usdShort(b[3])}`;
  return `USD ${usdShort(b[i - 1])}–${usdShort(b[i])}`;
}

export interface AspekHasil {
  aspek: 'keselamatan' | 'kerugian' | 'reputasi' | 'lingkungan';
  level: Severity;
  frasa: string;
}
export interface SaranKeparahan {
  /** null = belum bisa disarankan (semua aspek belum diketahui) */
  level: Severity | null;
  aspek: AspekHasil[];
  /** ada isian aspek yang "Belum diketahui" */
  unknown: boolean;
  /** "Sangat rendah karena kerugian ± USD 1.156 (di bawah USD 100 ribu) dan tanpa korban." */
  alasan: string;
}

/** Gabung frasa: "a, b dan c" */
export const joinDan = (xs: string[]) => (xs.length <= 1 ? (xs[0] ?? '') : `${xs.slice(0, -1).join(', ')} dan ${xs[xs.length - 1]}`);

const MEDIA_FRASA: Record<Exclude<Media, 'belum'>, string> = {
  berpotensi: 'berpotensi diliput media',
  setempat: 'sedikit diliput media setempat',
  'setempat-luas': 'sorotan luas media setempat',
  nasional: 'sorotan media nasional',
  internasional: 'sorotan media internasional',
};

/**
 * Saran keparahan (INS-09 Tabel F-1 + aturan 1–5): setiap aspek terisi → satu level; saran = level tertinggi;
 * "Belum diketahui" tidak menyumbang; semua belum diketahui → null; kondisi operasi dan Data dan informasi tidak menyumbang.
 */
export function saranKeparahan(input: ImpactInput, t: LossThresholds = LOSS_PTK, m: AspekMap = ASPEK_PTK): SaranKeparahan {
  const aspek: AspekHasil[] = [];
  let unknown = false;
  const c = input.casualties ?? {};
  const kinds = (Object.keys(c) as CasualtyKind[]).filter((k) => k !== 'belum');
  if ('belum' in c) unknown = true;
  if (kinds.length) {
    const cands: AspekHasil[] = kinds.map((k) => {
      if (k === 'meninggal') {
        const many = (c.meninggal ?? 1) > 1;
        return { aspek: 'keselamatan', level: many ? m.korban.meninggalBanyak : m.korban.meninggal1, frasa: many ? 'korban lebih dari 1 meninggal' : 'korban 1 meninggal' };
      }
      const kk = k as 'p3k' | 'klinik' | 'berat';
      const fr = { p3k: 'korban luka ringan (P3K)', klinik: 'korban dibawa ke klinik atau RS', berat: 'korban luka berat atau cacat tetap' }[kk];
      return { aspek: 'keselamatan', level: m.korban[kk], frasa: fr };
    });
    // beberapa kondisi → yang terberat (catatan aturan F-1)
    aspek.push(cands.reduce((a, b) => (sevRank(b.level) > sevRank(a.level) ? b : a)));
  }
  const kurs = input.kursIdrPerUsd || KURS_CONTOH;
  if (input.lossIdr && input.lossIdr > 0) {
    const lv = lossSeverity(input.lossIdr, kurs, t)!;
    aspek.push({ aspek: 'kerugian', level: lv, frasa: `kerugian ± USD ${fmtUsd(input.lossIdr / kurs)} (${lossBand(lv, t)})` });
  }
  if (input.media === 'belum') unknown = true;
  else if (input.media) aspek.push({ aspek: 'reputasi', level: m.media[input.media], frasa: MEDIA_FRASA[input.media] });
  if (input.tumpahan === 'belum') unknown = true;
  else if (input.tumpahan && input.tumpahan !== 'tidak') {
    aspek.push({ aspek: 'lingkungan', level: m.tumpahan[input.tumpahan], frasa: `tumpahan ${input.tumpahan.replace('tier', 'Tier ')}` });
  }
  const top = aspek.length ? aspek.reduce((a, b) => (sevRank(b.level) > sevRank(a.level) ? b : a)).level : null;
  const level: Severity | null = top ?? (unknown ? null : 'sangat-rendah');
  const parts = aspek.map((a) => a.frasa);
  if (!kinds.length && !('belum' in c)) parts.push('tanpa korban');
  const alasan = level
    ? `${SEV_LABEL[level]} karena ${joinDan(parts)}.`
    : 'Sistem belum bisa menyarankan karena dampaknya belum diketahui. Pilih sendiri.';
  return { level, aspek, unknown, alasan };
}

/** Saran keparahan singkat. null bila tidak ada aspek yang bisa dihitung (pemanggil memutuskan Sangat rendah atau belum bisa). */
export function suggestSeverity(input: ImpactInput, t: LossThresholds = LOSS_PTK, m: AspekMap = ASPEK_PTK): Severity | null {
  const s = saranKeparahan(input, t, m);
  return s.aspek.length ? s.level : null;
}

// ─────────────────────────────── Keadaan ───────────────────────────────

export type Keadaan = 'mendesak' | 'darurat' | 'krisis';
export const KEADAAN: Keadaan[] = ['mendesak', 'darurat', 'krisis'];
export const KEADAAN_LABEL: Record<Keadaan, string> = { mendesak: 'Mendesak', darurat: 'Darurat', krisis: 'Krisis' };
export const keadaanRank = (k: Keadaan | null | undefined) => (k ? KEADAAN.indexOf(k) + 1 : 0);
/** Tag warna Keadaan (kelas yang sudah ada) */
export const KEADAAN_TAG_CLS: Record<Keadaan, string> = { mendesak: 't-caution', darurat: 's-high', krisis: 's-crit' };
/** Deskripsi dampak di OptionCard Ubah keadaan */
export const KEADAAN_DESC: Record<Keadaan, string> = {
  mendesak: 'Tampil di dashboard SKK Migas tanpa notifikasi. Update tiap 12 jam.',
  darurat: 'SKK Migas langsung diberi tahu. Update tiap 12 jam.',
  krisis: 'SKK Migas langsung diberi tahu. Update tiap 6 jam.',
};
/** Darurat/Krisis memicu notifikasi + email ke SKK setelah disetujui (Tabel R-2) */
export const notifiesSkkKeadaan = (k: Keadaan | null | undefined) => k === 'darurat' || k === 'krisis';

/** Kunci jawaban form yang bisa memicu keadaan (Tabel R-1); nilainya diatur di Konfigurasi. */
export type PemicuKey =
  | 'ops.terganggu' | 'tni.ya'
  | 'media.berpotensi' | 'media.setempat' | 'media.setempat-luas' | 'media.nasional' | 'media.internasional'
  | 'evakuasi.sebagian' | 'evakuasi.seluruh'
  | 'korban.klinik' | 'korban.berat' | 'korban.meninggal' | 'korban.luar'
  | 'tumpahan.tier1' | 'tumpahan.tier2' | 'tumpahan.tier3'
  | 'sistem.sebagian' | 'sistem.seluruh';
export type PemicuMap = Record<PemicuKey, Keadaan | null>;
export const PEMICU_PTK: PemicuMap = {
  'ops.terganggu': 'mendesak',
  'tni.ya': 'mendesak',
  'media.berpotensi': 'mendesak',
  'media.setempat': 'darurat',
  'media.setempat-luas': 'darurat',
  'media.nasional': 'krisis',
  'media.internasional': 'krisis',
  'evakuasi.sebagian': 'darurat',
  'evakuasi.seluruh': 'krisis',
  'korban.klinik': 'darurat',
  'korban.berat': 'darurat',
  'korban.meninggal': 'darurat',
  'korban.luar': 'krisis',
  'tumpahan.tier1': 'darurat',
  'tumpahan.tier2': 'krisis',
  'tumpahan.tier3': 'krisis',
  'sistem.sebagian': 'darurat',
  'sistem.seluruh': 'krisis',
};
export const PEMICU_KEYS = Object.keys(PEMICU_PTK) as PemicuKey[];
/** Grup isian + label jawaban (Konfigurasi › Pemicu keadaan) dan frasa penjelasan (Tabel U-1). */
export const PEMICU_INFO: Record<PemicuKey, { isian: string; jawaban: string; frasa: string }> = {
  'ops.terganggu': { isian: 'Kondisi operasi', jawaban: 'Terganggu sebagian atau berhenti', frasa: 'operasi terganggu' },
  'tni.ya': { isian: 'Bantuan TNI/Polri', jawaban: 'Dimobilisasi', frasa: 'bantuan keamanan TNI/Polri dimobilisasi' },
  'media.berpotensi': { isian: 'Perhatian media', jawaban: 'Berpotensi diliput', frasa: 'berpotensi diliput media' },
  'media.setempat': { isian: 'Perhatian media', jawaban: 'Sedikit diliput media setempat', frasa: 'diliput media setempat' },
  'media.setempat-luas': { isian: 'Perhatian media', jawaban: 'Sorotan luas media setempat', frasa: 'diliput media setempat' },
  'media.nasional': { isian: 'Perhatian media', jawaban: 'Media nasional', frasa: 'diliput media nasional' },
  'media.internasional': { isian: 'Perhatian media', jawaban: 'Media internasional', frasa: 'diliput media internasional' },
  'evakuasi.sebagian': { isian: 'Evakuasi personel', jawaban: 'Sebagian', frasa: 'evakuasi sebagian personel' },
  'evakuasi.seluruh': { isian: 'Evakuasi personel', jawaban: 'Seluruh', frasa: 'evakuasi seluruh personel' },
  'korban.klinik': { isian: 'Korban', jawaban: 'Dibawa ke klinik atau RS', frasa: 'ada korban dirawat' },
  'korban.berat': { isian: 'Korban', jawaban: 'Luka berat atau cacat', frasa: 'ada korban luka berat' },
  'korban.meninggal': { isian: 'Korban', jawaban: 'Meninggal', frasa: 'ada korban meninggal' },
  'korban.luar': { isian: 'Korban', jawaban: 'Di luar kemampuan KKKS menanggulangi', frasa: 'korban di luar kemampuan KKKS menanggulangi' },
  'tumpahan.tier1': { isian: 'Tumpahan minyak/gas', jawaban: 'Tier 1 · tim darurat setempat', frasa: 'tumpahan Tier 1' },
  'tumpahan.tier2': { isian: 'Tumpahan minyak/gas', jawaban: 'Tier 2 · butuh tim KKKS dan SKK Migas', frasa: 'tumpahan Tier 2' },
  'tumpahan.tier3': { isian: 'Tumpahan minyak/gas', jawaban: 'Tier 3 · butuh bantuan nasional/internasional', frasa: 'tumpahan Tier 3' },
  'sistem.sebagian': { isian: 'Gangguan jaringan atau sistem', jawaban: 'Sebagian', frasa: 'sebagian jaringan atau data terganggu' },
  'sistem.seluruh': { isian: 'Gangguan jaringan atau sistem', jawaban: 'Seluruh', frasa: 'seluruh jaringan atau data terganggu' },
};

/** Tujuh isian pemicu keadaan. null/undefined = tidak dipilih/tidak ditanyakan (tidak memicu). */
export interface IsianKeadaan {
  ops?: OpsImpact | null;
  opsUnknown?: boolean;
  /** "Sudah ada yang menangani?" memuat TNI atau Polri → bantuan dimobilisasi (ASSUMPTIONS) */
  tniPolri?: boolean;
  media?: Media | null;
  evakuasi?: Evakuasi | null;
  casualties?: Partial<Record<CasualtyKind, number>>;
  korbanLuar?: boolean;
  tumpahan?: Tumpahan | null;
  sistem?: Sistem | null;
}

export interface PemicuHasil { key: PemicuKey; keadaan: Keadaan; frasa: string }
export interface SaranKeadaan {
  /** 'ada' = ada pemicu; 'kosong' = semua dijawab tanpa pemicu; 'belum' = belum bisa disarankan */
  status: 'ada' | 'kosong' | 'belum';
  keadaan: Keadaan | null;
  pemicu: PemicuHasil[];
  /** ada isian pemicu yang "Belum diketahui" */
  unknown: boolean;
}

/** Checkbox "Di luar kemampuan KKKS menanggulangi" hanya untuk korban dirawat, luka berat, atau meninggal (FR-INS-276) */
export const korbanLuarBerlaku = (c: Partial<Record<CasualtyKind, number>> | undefined) => !!c && ('klinik' in c || 'berat' in c || 'meninggal' in c);

/** Jawaban isian → kunci pemicu yang cocok (tanpa melihat konfigurasi). */
export function pemicuKeys(i: IsianKeadaan): { keys: PemicuKey[]; unknown: boolean } {
  const keys: PemicuKey[] = [];
  let unknown = false;
  if (i.opsUnknown) unknown = true;
  else if (i.ops === 'sebagian' || i.ops === 'berhenti') keys.push('ops.terganggu');
  if (i.tniPolri) keys.push('tni.ya');
  if (i.media === 'belum') unknown = true;
  else if (i.media) keys.push(`media.${i.media}` as PemicuKey);
  if (i.evakuasi === 'belum') unknown = true;
  else if (i.evakuasi === 'sebagian' || i.evakuasi === 'seluruh') keys.push(`evakuasi.${i.evakuasi}`);
  const c = i.casualties ?? {};
  if ('belum' in c) unknown = true;
  if ('klinik' in c) keys.push('korban.klinik');
  if ('berat' in c) keys.push('korban.berat');
  if ('meninggal' in c) keys.push('korban.meninggal');
  if (i.korbanLuar && korbanLuarBerlaku(c)) keys.push('korban.luar');
  if (i.tumpahan === 'belum') unknown = true;
  else if (i.tumpahan && i.tumpahan !== 'tidak') keys.push(`tumpahan.${i.tumpahan}` as PemicuKey);
  if (i.sistem === 'belum') unknown = true;
  else if (i.sistem === 'sebagian' || i.sistem === 'seluruh') keys.push(`sistem.${i.sistem}`);
  return { keys, unknown };
}

/** Saran keadaan (Tabel R-1, cara menghitung 1–5). */
export function saranKeadaan(i: IsianKeadaan, map: PemicuMap = PEMICU_PTK): SaranKeadaan {
  const { keys, unknown } = pemicuKeys(i);
  const pemicu: PemicuHasil[] = [];
  for (const k of keys) {
    const kd = map[k];
    if (kd && !pemicu.some((p) => p.frasa === PEMICU_INFO[k].frasa && p.keadaan === kd)) pemicu.push({ key: k, keadaan: kd, frasa: PEMICU_INFO[k].frasa });
  }
  if (pemicu.length) {
    const keadaan = pemicu.reduce((a, b) => (keadaanRank(b.keadaan) > keadaanRank(a.keadaan) ? b : a)).keadaan;
    return { status: 'ada', keadaan, pemicu, unknown };
  }
  return { status: unknown ? 'belum' : 'kosong', keadaan: null, pemicu, unknown };
}

/** Penjelasan saran keadaan, persis Tabel U-1. */
export function teksSaranKeadaan(s: SaranKeadaan): string {
  if (s.status === 'belum') return 'Sistem belum bisa menyarankan karena sebagian isian belum diketahui. Pilih sendiri bila perlu.';
  if (s.status === 'kosong') return 'Tidak ada isian yang memicu Mendesak, Darurat, atau Krisis.';
  const top = s.pemicu.filter((p) => p.keadaan === s.keadaan).map((p) => p.frasa);
  const lain = s.pemicu.filter((p) => p.keadaan !== s.keadaan);
  let t = `Disarankan ${KEADAAN_LABEL[s.keadaan!]} karena ${joinDan(top)}.`;
  if (lain.length) t += ` Pemicu lain: ${lain.map((p) => `${p.frasa} (${KEADAAN_LABEL[p.keadaan]})`).join(', ')}.`;
  if (s.unknown) t += ' Bisa naik bila isian "Belum diketahui" dilengkapi.';
  return t;
}

/** Pemicu singkat untuk kartu Keadaan PIC: "Operasi terganggu" */
export const pemicuSingkat = (s: SaranKeadaan) => {
  const f = s.pemicu.filter((p) => p.keadaan === s.keadaan).map((p) => p.frasa);
  return f.length ? f[0][0].toUpperCase() + f[0].slice(1) + (f.length > 1 ? ` +${f.length - 1}` : '') : '';
};

/** Batas waktu dan jadwal (Tabel R-2, Konfigurasi › Pemeriksaan laporan masuk / Waktu penanganan). */
export interface KeadaanWaktu {
  batasLaporKeadaan: number;
  batasLaporTanpa: number;
  update: Record<Keadaan, number>;
}
export const KEADAAN_WAKTU: KeadaanWaktu = { batasLaporKeadaan: 6, batasLaporTanpa: 24, update: { mendesak: 12, darurat: 12, krisis: 6 } };
export const batasLaporJam = (k: Keadaan | null | undefined, w: KeadaanWaktu = KEADAAN_WAKTU) => (k ? w.batasLaporKeadaan : w.batasLaporTanpa);
export const updateJam = (k: Keadaan, w: KeadaanWaktu = KEADAAN_WAKTU) => w.update[k];

/** Pilihan pelapor lebih rendah atau kosong dari saran → wajib alasan (FR-INS-208). */
export const keadaanButuhAlasan = (pilih: Keadaan | null, saran: Keadaan | null) => keadaanRank(pilih) < keadaanRank(saran);
