// "Rapikan dengan AI" (INS-04 FR-INS-72, 73) di layanan AI mock: merapikan ejaan dan kapitalisasi tanpa mengubah fakta.
// Pemeriksa fakta membandingkan angka, tanggal, jam, dan nama antara tulisan asli dan usulan; bila berbeda, usulan tidak ditampilkan (R6).

/** Panjang minimal tulisan agar bisa dirapikan (parameter; di produksi dari konfigurasi). */
export const MIN_TIDY = 20;

const MONTHS: Record<string, string> = { jan: 'Jan', feb: 'Feb', mar: 'Mar', apr: 'Apr', mei: 'Mei', jun: 'Jun', jul: 'Jul', agu: 'Agu', sep: 'Sep', okt: 'Okt', nov: 'Nov', des: 'Des' };

/** Singkatan instansi dan istilah yang selalu ditulis kapital/baku (prompt gladi 3 Des E5). */
const ABBR: Record<string, string> = { bujp: 'BUJP', polsek: 'Polsek', polres: 'Polres', polda: 'Polda', tni: 'TNI', polri: 'Polri', cctv: 'CCTV', pic: 'PIC', skk: 'SKK', kkks: 'KKKS', hsse: 'HSSE', danru: 'Danru', koramil: 'Koramil' };
/** Kata tidak baku → baku. "sama" hanya bila berarti "bersama" (tidak diikuti "dengan"/"sekali"/"saja"). */
const BAKU: [RegExp, string][] = [
  [/\bketangkep\b/gi, 'tertangkap'], [/\bketangkap\b/gi, 'tertangkap'], [/\bnangkep\b/gi, 'menangkap'], [/\bnyisir\b/gi, 'menyisir'],
  [/\bsama\b(?!\s+(dengan|sekali|saja|seperti))/gi, 'bersama'], [/\b(gk|ga|nggak)\b/gi, 'tidak'], [/\btp\b/gi, 'tetapi'],
  [/\bjg\b/gi, 'juga'], [/\borg\b/gi, 'orang'], [/\bdpt\b/gi, 'dapat'], [/\bskrg\b/gi, 'sekarang'], [/\blgsg\b/gi, 'langsung'],
  [/\btrs\b/gi, 'lalu'], [/\babis\b/gi, 'habis'], [/\bbgt\b/gi, 'sekali'],
];
/** Angka 1–10 di awal kalimat ditulis dengan huruf (pedoman ejaan); nilainya tetap sama bagi pemeriksa fakta. */
const NUM_WORD = ['nol', 'satu', 'dua', 'tiga', 'empat', 'lima', 'enam', 'tujuh', 'delapan', 'sembilan', 'sepuluh'];
/** Kalimat dipecah di ", lalu/terus/kemudian" dan sebelum klausa baru yang diawali angka (", 2 pelaku …"). */
const splitLong = (t: string) =>
  t.replace(/,\s+(lalu|terus|kemudian)\s+/gi, '. $1 ').replace(/,\s+(\d{1,2})\s+(?=[a-z])/g, '. $1 ');

const sentence = (t: string) => {
  const x = t.trim();
  return x ? x.charAt(0).toUpperCase() + x.slice(1) + (/[.!?]$/.test(x) ? '' : '.') : '';
};

/** Aturan rapikan sederhana (mock): ejaan umum, satuan, bulan, kapitalisasi, tanda baca. */
function tidy(text: string): string {
  let t = text.replace(/\s+/g, ' ').trim();
  // contoh yang sengaja salah: usulan mengubah angka (memicu R6 pada pemeriksa fakta)
  if (/cuma 1,5 m/i.test(t)) return 'Pagar sisi panel hanya setinggi 1,2 m.';
  t = t
    .replace(/(\d)\s?m\b/gi, '$1 m')
    .replace(/,\s*pompa nyala lg\b/gi, ' dan pompa menyala lagi pada')
    .replace(/\bnyala lg\b/gi, 'menyala lagi pada')
    .replace(/\bjam (\d)/gi, 'pukul $1')
    .replace(/\budh lapor polisi\b/gi, 'Laporan polisi sudah dibuat')
    .replace(/\bganti yg anti potong\b/gi, 'diganti dengan tipe anti potong')
    .replace(/\b(dkernakain|dikernakan|dikarnakan|dikarenakan|krn|karna|karnaa)\b/gi, 'karena')
    .replace(/\btdk\b/gi, 'tidak')
    .replace(/\bdgn\b/gi, 'dengan')
    .replace(/\butk\b/gi, 'untuk')
    .replace(/\bsdh\b/gi, 'sudah')
    .replace(/\bblm\b/gi, 'belum')
    .replace(/\bspt\b/gi, 'seperti')
    .replace(/\byg\b/gi, 'yang')
    .replace(/\budh\b/gi, 'sudah')
    .replace(/\blg\b/gi, 'lagi')
    .replace(/\bgak\b/gi, 'tidak')
    .replace(/\b(jan|feb|mar|apr|mei|jun|jul|agu|sep|okt|nov|des)\b/gi, (m) => MONTHS[m.toLowerCase()]);
  for (const [re, to] of BAKU) t = t.replace(re, to);
  t = t.replace(/\b[a-z]+\b/gi, (w) => ABBR[w.toLowerCase()] ?? w);
  t = splitLong(t);
  return t
    .split(/(?<=[.!?])\s+/)
    .map((p) => sentence(p.replace(/^(10|[1-9])\s+(?=[a-z])/, (_m, n: string) => NUM_WORD[Number(n)] + ' ')))
    .join(' ');
}

/** Token fakta: angka (termasuk desimal, jam, tanggal) dan kata berhuruf kapital di tengah kalimat (nama, lokasi). */
export function factTokens(text: string): { nums: string[]; names: string[] } {
  // angka yang ditulis dengan huruf di awal kalimat dihitung sebagai angka yang sama
  const asDigits = text.replace(/(^|[.!?]\s+)(satu|dua|tiga|empat|lima|enam|tujuh|delapan|sembilan|sepuluh)\b/gi, (_m, pre: string, w: string) => pre + NUM_WORD.indexOf(w.toLowerCase()));
  const nums = (asDigits.match(/\d+(?:[.,:]\d+)*/g) ?? []).map((n) => n.replace(/\.$/, ''));
  const names = [...text.matchAll(/(?<=[a-zA-Z0-9,]\s)([A-Z][a-zA-Z0-9-]+)/g)].map((m) => m[1].toLowerCase()).filter((n) => !(n in MONTHS));
  return { nums: nums.sort(), names: [...new Set(names)].sort() };
}

/** Fakta sama bila semua angka identik dan semua nama/lokasi di tulisan asli masih ada di usulan. */
export function sameFacts(original: string, suggestion: string): boolean {
  const a = factTokens(original);
  const b = factTokens(suggestion);
  if (a.nums.join('|') !== b.nums.join('|')) return false;
  const low = suggestion.toLowerCase();
  return a.names.every((n) => low.includes(n));
}

export interface TidyResult {
  /** usulan tulisan rapi; kosong bila tidak ditampilkan */
  suggestion: string;
  /** false bila angka, tanggal, waktu, nama, atau lokasi berubah (R6) */
  ok: boolean;
}

export function rapikan(text: string): TidyResult {
  const s = tidy(text);
  return sameFacts(text, s) ? { suggestion: s, ok: true } : { suggestion: '', ok: false };
}
