// Sinkron daftar Konfigurasi (store `config.daftar`) ke larik hidup yang dibaca fitur lain tanpa mengganti impor:
// - KATEGORI (= KAT di step2Data): kategori aktif menurut urutan, dengan jenis aktif → form lapor, Lapor cepat, koreksi Pemeriksaan.
// - KATEGORI_NAMES (= KATEGORI_OPTIONS): semua kategori termasuk nonaktif → filter Daftar insiden, pemetaan insiden lama.
// - CAT (data Analitik): nama kategori diganti di tempat saat diganti nama (indeks tidak diubah supaya data dasar tetap benar).
// - CAUSE_OPTS / FACTOR_OPTS: penyebab dan faktor aktif → form penutupan.
import { TUMPAHAN_KATEGORI, TUMPAHAN_KEYS } from '@/lib/severity';
import { KATEGORI, KATEGORI_NAMES } from '@/features/insiden/logic/kategori';
import { CAUSE_OPTS, FACTOR_OPTS } from '@/features/insiden/logic/penyebab';
import { CAT } from '@/data/dashboard';
import { LAINNYA, seedDaftar, type DaftarItem, type DaftarState } from './daftar';

const refill = <T,>(arr: T[], items: T[]) => {
  arr.length = 0;
  arr.push(...items);
};
/** Lainnya selalu terakhir di pilihan penutupan; lainnya abjad seperti board. */
const sortPilihan = (xs: DaftarItem[]) =>
  xs.filter((x) => x.active).map((x) => x.name).sort((a, b) => Number(a === LAINNYA) - Number(b === LAINNYA) || a.localeCompare(b, 'id'));

let names: Record<string, string> = Object.fromEntries(seedDaftar().kategori.map((k) => [k.code, k.name]));
let last: DaftarState | null = null;

export function syncDaftar(d: DaftarState) {
  if (d === last) return;
  last = d;
  const cat = CAT as unknown as [string, ...unknown[]][];
  d.kategori.forEach((k) => {
    const old = names[k.code];
    if (old && old !== k.name) cat.forEach((c) => { if (c[0] === old) c[0] = k.name; });
  });
  names = Object.fromEntries(d.kategori.map((k) => [k.code, k.name]));
  refill(KATEGORI, d.kategori.filter((k) => k.active).map((k): [string, string, string, string[]] => [
    k.key ?? k.code.toLowerCase(), k.name, k.desc ?? '', (k.jenis ?? []).filter((j) => j.active).map((j) => j.name),
  ]));
  refill(KATEGORI_NAMES, d.kategori.map((k) => k.name));
  // pertanyaan Tumpahan mengikuti kunci kategori, jadi tetap muncul setelah ganti nama
  refill(TUMPAHAN_KATEGORI, d.kategori.filter((k) => TUMPAHAN_KEYS.includes(k.key ?? k.code.toLowerCase())).map((k) => k.name));
  refill(CAUSE_OPTS, sortPilihan(d.penyebab));
  refill(FACTOR_OPTS, sortPilihan(d.faktor));
}
