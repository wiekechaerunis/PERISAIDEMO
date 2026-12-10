// Daftar Kategori & jenis insiden dan Penyebab & faktor pendukung (KIN-02 4.4–4.5, board CFG-KategoriJenis dan CFG-PenyebabFaktor).
// Disimpan di store demo (`config.daftar`); form lapor, filter Daftar insiden, Analitik, dan form penutupan membaca daftar yang sama
// lewat larik hidup di kategori.ts/penyebab.ts (lihat daftarSync.ts). Fungsi di sini murni: menerima state, mengembalikan state baru.
import type { Incident, Kerawanan, ModuleConfig } from '@/services/types';

export type DaftarKind = 'kategori' | 'penyebab' | 'faktor';

export interface DaftarItem {
  code: string;
  name: string;
  active: boolean;
  /** jumlah insiden yang memakai (data contoh board); butir baru dihitung dari store */
  used?: number;
  /** ISO tanpa zona (WIB) */
  at: string;
  by: string;
  /** kunci lama form (KATEGORI[0]); butir baru memakai kode */
  key?: string;
  /** deskripsi untuk form lapor (tidak tampil di halaman Konfigurasi) */
  desc?: string;
  jenis?: DaftarItem[];
}

export interface DaftarLog {
  at: string;
  by: string;
  role: string;
  t: string;
  code: string;
  obj: string;
  /** daftar asal (hanya Penyebab & faktor) */
  list?: string;
}

export interface DaftarState {
  kategori: DaftarItem[];
  penyebab: DaftarItem[];
  faktor: DaftarItem[];
  logKategori: DaftarLog[];
  logPenyebab: DaftarLog[];
}

export const LAINNYA = 'Lainnya';
const SEED_AT = '2026-12-03T09:00:00';
const I = (code: string, name: string, used: number, key?: string, desc?: string, jenis?: DaftarItem[]): DaftarItem => ({
  code, name, active: true, used, at: SEED_AT, by: 'Sistem', ...(key ? { key } : {}), ...(desc ? { desc } : {}), ...(jenis ? { jenis } : {}),
});

/** Isi awal Go-Live (board KAT, PN, FP). Urutan kategori = abjad, Lainnya terakhir (ADJ2-03 dan tampilan board). */
export function seedDaftar(): DaftarState {
  return {
    kategori: [
      I('KI06', 'Blokade', 12, 'bl', 'Akses jalan atau lokasi ditutup atau dihadang pihak lain'),
      I('KI05', 'Pemerasan', 4, 'pe', 'Meminta uang atau barang dengan ancaman'),
      I('KI01', 'Pencurian', 42, 'pc', 'Aset, material, atau barang diambil tanpa hak'),
      I('KI03', 'Pencurian Minyak', 29, 'pm', 'Minyak mentah, kondensat, atau BBM diambil tanpa hak', [
        I('KI03-03', 'Dari tangki/fasilitas', 2), I('KI03-01', 'Drilling', 6), I('KI03-02', 'Tapping', 21),
      ]),
      I('KI07', 'Penyanderaan', 1, 'ps', 'Aset atau orang ditahan pihak lain', [I('KI07-01', 'Aset', 1), I('KI07-02', 'Orang', 0)]),
      I('KI02', 'Perampokan', 3, 'pr', 'Barang diambil dengan kekerasan atau ancaman terhadap orang'),
      I('KI04', 'Perusakan Material', 17, 'pk', 'Material atau fasilitas dirusak tanpa ada yang hilang'),
      I('KI08', 'Sabotase', 0, 'sb', 'Aset sengaja dirusak untuk mengganggu operasi'),
      I('KI10', 'Trespassing', 13, 'tr', 'Masuk tanpa izin ke area atau fasilitas terbatas', [I('KI10-01', 'Offshore (DTT)', 5), I('KI10-02', 'Onshore', 8)]),
      I('KI09', 'Unjuk Rasa', 9, 'ur', 'Aksi massa menyampaikan tuntutan'),
      I('KI11', LAINNYA, 6, 'ln', 'Tidak cocok dengan kategori di atas; jelaskan singkat'),
    ],
    penyebab: [
      I('PN01', 'Celah pengamanan fisik', 14), I('PN02', 'Faktor ekonomi masyarakat', 9), I('PN03', 'Konflik sosial', 5),
      I('PN04', 'Kelalaian prosedur', 3), I('PN05', 'Jaringan pelaku terorganisir', 2), I('PN06', LAINNYA, 1),
    ],
    faktor: [
      I('FP01', 'Celah pagar', 11), I('FP02', 'Lemahnya pengawasan malam', 8), I('FP03', 'Penerangan kurang', 6),
      I('FP04', 'CCTV tidak menjangkau', 4), I('FP05', 'Akses jalan terbuka', 2), I('FP06', 'Cuaca buruk', 0),
    ],
    // Board menulis riwayat bertanggal Jan 2027 (setelah jam demo); prototype hanya memuat isi awal (notes-B PB-9).
    logKategori: [{ at: SEED_AT, by: 'Sistem', role: 'Isi awal Go-Live', t: 'Isi awal: 11 kategori dan 7 jenis dari rapat SKK–KKKS 2 Des 2026', code: '–', obj: 'Semua' }],
    logPenyebab: [{ at: SEED_AT, by: 'Sistem', role: 'Isi awal Go-Live', t: 'Isi awal: 6 penyebab utama dan 6 faktor pendukung (contoh)', code: '–', obj: 'Semua', list: 'Kedua daftar' }],
  };
}

export const daftarOf = (c: ModuleConfig): DaftarState => c.daftar ?? seedDaftar();

export const LIST_TITLE: Record<DaftarKind, string> = { kategori: 'Kategori', penyebab: 'Penyebab utama', faktor: 'Faktor pendukung' };
const PREFIX: Record<DaftarKind, string> = { kategori: 'KI', penyebab: 'PN', faktor: 'FP' };
const pad = (n: number) => String(n).padStart(2, '0');
const norm = (s: string) => s.trim().replace(/\s+/g, ' ').toLowerCase();
export const MAX_NAMA = 100;

/** Kode berikutnya: KI12, PN07, FP07; jenis KI03-04. */
export function nextCode(d: DaftarState, kind: DaftarKind, parent?: string): string {
  if (parent) {
    const p = d.kategori.find((k) => k.code === parent);
    const max = (p?.jenis ?? []).reduce((m, j) => Math.max(m, Number(j.code.split('-')[1]) || 0), 0);
    return `${parent}-${pad(max + 1)}`;
  }
  const max = d[kind].reduce((m, k) => Math.max(m, Number(k.code.slice(2)) || 0), 0);
  return `${PREFIX[kind]}${pad(max + 1)}`;
}

/** Galat nama (board + KIN-02 Tabel V-1). `self` = kode yang sedang diganti namanya. */
export function namaError(d: DaftarState, kind: DaftarKind, name: string, opts: { parent?: string; self?: string } = {}): string | null {
  const n = norm(name);
  if (!n) return 'Nama wajib diisi.';
  if (name.trim().length > MAX_NAMA) return `Maksimal ${MAX_NAMA} karakter.`;
  const same = (x: DaftarItem) => x.code !== opts.self && norm(x.name) === n;
  if (opts.parent) {
    const p = d.kategori.find((k) => k.code === opts.parent);
    return (p?.jenis ?? []).some(same) ? 'Nama ini sudah dipakai di kategori ini.' : null;
  }
  if (kind === 'kategori') return d.kategori.some(same) ? 'Nama ini sudah dipakai di daftar kategori.' : null;
  // KIN-02 V-1: nama sama tidak boleh ada di daftar Penyebab utama maupun Faktor pendukung
  for (const k of ['penyebab', 'faktor'] as const) {
    if (d[k].some(same)) return `${name.trim()} sudah ada di daftar ${LIST_TITLE[k]}.`;
  }
  return null;
}

export interface Actor { name: string; role: string }
export type DaftarResult = { ok: true; d: DaftarState } | { ok: false; err: string };

const logKey = (kind: DaftarKind): 'logKategori' | 'logPenyebab' => (kind === 'kategori' ? 'logKategori' : 'logPenyebab');
const withLog = (d: DaftarState, kind: DaftarKind, e: Omit<DaftarLog, 'list'>): DaftarState => ({
  ...d, [logKey(kind)]: [{ ...e, ...(kind === 'kategori' ? {} : { list: LIST_TITLE[kind] }) }, ...d[logKey(kind)]],
});

/** Cari butir (kategori, jenis, penyebab, faktor) menurut kode. */
export function findItem(d: DaftarState, kind: DaftarKind, code: string): { item: DaftarItem; parent?: DaftarItem } | null {
  for (const it of d[kind]) {
    if (it.code === code) return { item: it };
    const j = it.jenis?.find((x) => x.code === code);
    if (j) return { item: j, parent: it };
  }
  return null;
}

/** Ubah satu butir (atau jenis) menurut kode. */
function mapItem(d: DaftarState, kind: DaftarKind, code: string, fn: (x: DaftarItem) => DaftarItem): DaftarState {
  return {
    ...d,
    [kind]: d[kind].map((it) => (it.code === code ? fn(it) : it.jenis?.some((j) => j.code === code) ? { ...it, jenis: it.jenis.map((j) => (j.code === code ? fn(j) : j)) } : it)),
  };
}

/** Lainnya selalu terakhir. */
const lainnyaLast = (xs: DaftarItem[]) => [...xs.filter((x) => x.name !== LAINNYA), ...xs.filter((x) => x.name === LAINNYA)];

export function addItem(d: DaftarState, kind: DaftarKind, name: string, actor: Actor, at: string, parent?: string): DaftarResult {
  const err = namaError(d, kind, name, { parent });
  if (err) return { ok: false, err };
  const code = nextCode(d, kind, parent);
  const item: DaftarItem = { code, name: name.trim().replace(/\s+/g, ' '), active: true, at, by: actor.name };
  if (parent) {
    const p = d.kategori.find((k) => k.code === parent)!;
    const next: DaftarState = { ...d, kategori: d.kategori.map((k) => (k.code === parent ? { ...k, jenis: [...(k.jenis ?? []), item], at, by: actor.name } : k)) };
    return { ok: true, d: withLog(next, kind, { at, by: actor.name, role: actor.role, t: `Jenis ditambah: ${item.name}`, code, obj: p.name }) };
  }
  const next: DaftarState = { ...d, [kind]: lainnyaLast([...d[kind], item]) };
  return { ok: true, d: withLog(next, kind, { at, by: actor.name, role: actor.role, t: 'Ditambah', code, obj: item.name }) };
}

export function renameItem(d: DaftarState, kind: DaftarKind, code: string, name: string, used: number, actor: Actor, at: string): DaftarResult {
  const f = findItem(d, kind, code);
  if (!f) return { ok: false, err: 'Pilihan tidak ditemukan.' };
  const err = namaError(d, kind, name, { parent: f.parent?.code, self: code });
  if (err) return { ok: false, err };
  const nn = name.trim().replace(/\s+/g, ' ');
  if (nn === f.item.name) return { ok: false, err: 'Nama baru sama dengan nama sekarang.' };
  const next = mapItem(d, kind, code, (x) => ({ ...x, name: nn, at, by: actor.name }));
  return { ok: true, d: withLog(next, kind, { at, by: actor.name, role: actor.role, t: `Ganti nama: "${f.item.name}" menjadi "${nn}" (${used} insiden ikut berubah)`, code, obj: nn }) };
}

export function setActive(d: DaftarState, kind: DaftarKind, code: string, active: boolean, actor: Actor, at: string): DaftarResult {
  const f = findItem(d, kind, code);
  if (!f || f.item.name === LAINNYA) return { ok: false, err: 'Pilihan ini tidak bisa dinonaktifkan.' };
  const next = mapItem(d, kind, code, (x) => ({ ...x, active, at, by: actor.name }));
  return { ok: true, d: withLog(next, kind, { at, by: actor.name, role: actor.role, t: active ? 'Diaktifkan kembali' : 'Dinonaktifkan', code, obj: f.item.name }) };
}

export function removeItem(d: DaftarState, kind: DaftarKind, code: string, used: number, actor: Actor, at: string): DaftarResult {
  const f = findItem(d, kind, code);
  if (!f || f.item.name === LAINNYA) return { ok: false, err: 'Pilihan ini tidak bisa dihapus.' };
  if (used > 0) return { ok: false, err: 'Pilihan yang sudah dipakai tidak bisa dihapus. Nonaktifkan saja.' };
  const next: DaftarState = f.parent
    ? { ...d, kategori: d.kategori.map((k) => (k.code === f.parent!.code ? { ...k, jenis: (k.jenis ?? []).filter((j) => j.code !== code) } : k)) }
    : { ...d, [kind]: d[kind].filter((x) => x.code !== code) };
  return { ok: true, d: withLog(next, kind, { at, by: actor.name, role: actor.role, t: 'Dihapus', code, obj: f.item.name }) };
}

/** Simpan urutan kategori (kode berurutan); Lainnya tetap terakhir. */
export function reorderKategori(d: DaftarState, order: string[], actor: Actor, at: string): DaftarResult {
  const by = new Map(d.kategori.map((k) => [k.code, k]));
  const list = lainnyaLast(order.map((c) => by.get(c)).filter((x): x is DaftarItem => !!x));
  if (list.length !== d.kategori.length) return { ok: false, err: 'Urutan tidak lengkap.' };
  const moved = list.filter((k, i) => d.kategori[i]?.code !== k.code).length;
  if (!moved) return { ok: false, err: 'Belum ada perubahan urutan.' };
  return { ok: true, d: withLog({ ...d, kategori: list }, 'kategori', { at, by: actor.name, role: actor.role, t: `Urutan diubah (${moved} kategori berpindah)`, code: '–', obj: 'Semua' }) };
}

/** Jumlah insiden di store yang memakai nama ini (kategori, jenis, penyebab, faktor). */
export function liveUse(incidents: Incident[], kind: DaftarKind, name: string, parentName?: string, onlyDraft = false): number {
  return incidents.filter((i) => {
    if (onlyDraft ? !isDraft(i, kind) : false) return false;
    if (kind === 'kategori') return parentName ? i.category === parentName && i.detail?.jenis === name : i.category === name;
    const c = i.handling?.closure;
    return kind === 'penyebab' ? c?.cause === name : !!c?.factors?.includes(name);
  }).length;
}
/** Draf yang perlu ganti pilihan bila dinonaktifkan: laporan belum diajukan (kategori) atau penutupan belum diajukan (penyebab/faktor). */
const isDraft = (i: Incident, kind: DaftarKind) =>
  kind === 'kategori' ? i.status === 'draf' : i.status === 'dalam-penanganan';

/** Jumlah "Dipakai di": data contoh board untuk isi awal; butir baru dihitung dari insiden di store. */
export const usedOf = (it: DaftarItem, incidents: Incident[], kind: DaftarKind, parentName?: string) =>
  it.used ?? liveUse(incidents, kind, it.name, parentName);
/** Kategori dipakai bila kategori atau salah satu jenisnya dipakai. */
export const usedDeep = (it: DaftarItem, incidents: Incident[], kind: DaftarKind) =>
  usedOf(it, incidents, kind) + (it.jenis ?? []).reduce((s, j) => s + usedOf(j, incidents, kind, it.name), 0);

/** Ganti nama di data insiden (kategori disimpan sebagai nama; kode tetap di daftar). */
export function renameInIncidents(incidents: Incident[], kind: DaftarKind, from: string, to: string, parentName?: string): Incident[] {
  return incidents.map((i) => {
    if (kind === 'kategori' && !parentName && i.category === from) return { ...i, category: to };
    if (kind === 'kategori' && parentName && i.category === parentName && i.detail?.jenis === from) return { ...i, detail: { ...i.detail, jenis: to } };
    const c = i.handling?.closure;
    if (kind === 'penyebab' && c?.cause === from) return { ...i, handling: { ...i.handling!, closure: { ...c, cause: to } } };
    if (kind === 'faktor' && c?.factors?.includes(from)) return { ...i, handling: { ...i.handling!, closure: { ...c, factors: c.factors.map((x) => (x === from ? to : x)) } } };
    return i;
  });
}
export function renameInKerawanan(list: Kerawanan[], from: string, to: string): Kerawanan[] {
  return list.map((k) => (k.category === from ? { ...k, category: to } : k));
}

/** "3 Des 2026" dan "09:00 WIB" dari ISO. */
export const splitWib = (iso: string) => {
  const B = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];
  const [y, m, d] = iso.slice(0, 10).split('-').map(Number);
  return { d: `${d} ${B[m - 1]} ${y}`, tm: `${iso.slice(11, 16)} WIB` };
};
