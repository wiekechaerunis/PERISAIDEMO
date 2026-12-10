// Pengurai cerita bersama (prompt 3 Des "Asisten Lapor cepat membaca cerita dengan benar", R1): satu modul untuk Asisten form web
// (services/ai/mock) dan Asisten Lapor cepat (lapor-cepat/logic/assistant). Mock deterministik berbasis kata kunci, tanpa jaringan.
// Cerita yang sama menghasilkan isian yang sama di kedua jalur: jenis laporan, judul, waktu, kategori, yang terdampak, kondisi
// operasi + durasi, kerugian, sudah menangani, status saat melapor, patokan. Setiap `src` = potongan persis dari cerita.
import { demoNow } from '@/services/mock/clock';
import type { Extraction, Found, HandledBy, ImpactAxisKey } from '@/services/ai/types';

const found = <T>(value: T, src: string, confidence: 'hi' | 'md'): Found<T> => ({ value, src, confidence });
const LOC = /(sumur|flowline|terminal|tangki|gerbang|pos jaga|wellpad|anjungan)\s+([A-Z]{0,4}-?\d+[A-Za-z]?|arunika|blok\s+[A-Za-z]+)/i;
const cap = (s: string) => s.replace(/(^|\s)([a-z])/g, (_, a, b) => a + b.toUpperCase());
const sentenceCase = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);
const NUM: Record<string, number> = { satu: 1, dua: 2, tiga: 3, empat: 4, lima: 5 };
const pad = (n: number) => String(n).padStart(2, '0');

// ================= Waktu (R3) =================

const MON: Record<string, number> = { jan: 1, feb: 2, mar: 3, apr: 4, mei: 5, jun: 6, jul: 7, agu: 8, agt: 8, sep: 9, okt: 10, nov: 11, des: 12 };
const addDays = (day: string, n: number) => {
  const d = new Date(day + 'T00:00:00Z');
  d.setUTCDate(d.getUTCDate() + n);
  return d.toISOString().slice(0, 10);
};
const isoOf = (ms: number) => new Date(ms).toISOString().slice(0, 16);
const msOf = (iso: string) => new Date(iso.slice(0, 16) + ':00Z').getTime();

export interface StoryTime {
  date: string;
  time: string;
  /** potongan cerita yang jadi dasar */
  src: string;
}

/**
 * Ungkapan waktu → tanggal + jam memakai jam demo (R3). Tidak pernah setelah `now`: bila jatuh di masa depan, mundur satu hari.
 * "jam 1 malam tadi" → hari ini 01:00 (kemarin bila sekarang < 01:00); "tadi pagi jam 7" → hari ini 07:00; "tadi malam jam 10" /
 * "semalam pukul 22.00" → kemarin 22:00; "kemarin sore" → kemarin 16:00; "barusan" → sekarang dibulatkan ke 5 menit;
 * "2 jam lalu" → sekarang − 2 jam; "28 Okt jam 01.00" → tanggal itu.
 */
export function parseStoryTime(text: string, now: string = demoNow()): StoryTime | null {
  const s = text.replace(/\s+/g, ' ');
  const low = s.toLowerCase();
  const today = now.slice(0, 10);
  const nowMs = msOf(now);
  const clamp = (date: string, time: string, src: string): StoryTime => {
    let d = date;
    if (msOf(`${d}T${time}`) > nowMs) d = addDays(d, -1);
    return { date: d, time, src };
  };
  // barusan / baru saja
  const br = s.match(/\b(barusan|baru saja)\b/i);
  if (br) {
    const r = Math.floor(nowMs / 300_000) * 300_000;
    const iso = isoOf(r);
    return { date: iso.slice(0, 10), time: iso.slice(11, 16), src: br[0] };
  }
  // n jam yang lalu / sejam yang lalu
  const ago = s.match(/\b(\d{1,2}|se|satu|dua|tiga|empat|lima)\s*jam\s+(yang\s+)?lalu\b/i);
  if (ago) {
    const w = ago[1].toLowerCase();
    const n = w === 'se' ? 1 : NUM[w] ?? Number(w);
    const iso = isoOf(nowMs - n * 3_600_000);
    return { date: iso.slice(0, 10), time: iso.slice(11, 16), src: ago[0] };
  }
  // jam: "jam 1", "pukul 22.00", "jam 06.10 pagi", "pagi ini 07.30", "sejak jam 6"
  const tm = s.match(/\b(?:jam|pukul)\s+(\d{1,2})(?:[.:](\d{2}))?(?:\s*(malam|pagi|siang|sore|dini hari))?/i)
    ?? s.match(/\b(pagi|siang|sore|malam) ini\s+(?:jam\s+|pukul\s+)?(\d{1,2})[.:](\d{2})/i);
  let h: number | null = null;
  let mm = '00';
  let part = '';
  let src = '';
  if (tm) {
    if (/ ini /i.test(tm[0]) && !/^(jam|pukul)/i.test(tm[0])) { part = tm[1].toLowerCase(); h = Number(tm[2]); mm = tm[3]; }
    else { h = Number(tm[1]); mm = tm[2] ?? '00'; part = (tm[3] ?? '').toLowerCase(); }
    src = tm[0];
  }
  const ctxPart = /\b(tadi malam|semalam)\b/.test(low) ? 'tadi-malam' : /\bdini hari\b/.test(low) ? 'dini' : /\b(tadi pagi|pagi ini|pagi tadi)\b/.test(low) ? 'pagi'
    : /\bkemarin sore\b/.test(low) ? 'kemarin-sore' : /\bkemarin\b/.test(low) ? 'kemarin' : /\bmalam\b/.test(low) ? 'malam' : '';
  // tanggal eksplisit "28 Okt", "28 Oktober 2026"
  const dm = s.match(/\b(\d{1,2})\s+(jan|feb|mar|apr|mei|jun|jul|agu|agt|sep|okt|nov|des)[a-z]*\.?(?:\s+(\d{4}))?/i);
  const explicit = dm ? `${dm[3] ?? today.slice(0, 4)}-${pad(MON[dm[2].toLowerCase().slice(0, 3)] ?? 1)}-${pad(Number(dm[1]))}` : null;
  if (h !== null) {
    if ((part === 'sore' || part === 'siang') && h < 12) h += 12;
    if (part === 'malam' && h >= 6 && h < 12) h += 12;
    // "jam 10" tanpa keterangan, konteks "tadi malam/semalam" → 22:00
    if (!part && ctxPart === 'tadi-malam' && h >= 6 && h < 12) h += 12;
    if (!part && ctxPart === 'kemarin-sore' && h < 12) h += 12;
    const time = `${pad(h % 24)}:${mm}`;
    if (explicit) return { date: explicit, time, src: dm![0] + ' ' + src };
    const evening = h >= 12;
    const day = ctxPart === 'kemarin' || ctxPart === 'kemarin-sore' || (ctxPart === 'tadi-malam' && evening) ? addDays(today, -1) : today;
    return clamp(day, time, src);
  }
  // tanpa jam
  if (explicit) return { date: explicit, time: '00:00', src: dm![0] };
  const word = (re: RegExp) => s.match(re)?.[0] ?? '';
  if (ctxPart === 'tadi-malam') return clamp(addDays(today, -1), '22:00', word(/tadi malam|semalam/i));
  if (ctxPart === 'pagi') return clamp(today, '07:00', word(/tadi pagi|pagi ini|pagi tadi/i));
  if (ctxPart === 'kemarin-sore') return clamp(addDays(today, -1), '16:00', word(/kemarin sore/i));
  return null;
}

// ================= Kerugian dan durasi (R5) =================

const WORDNUM: Record<string, number> = {
  satu: 1, dua: 2, tiga: 3, empat: 4, lima: 5, enam: 6, tujuh: 7, delapan: 8, sembilan: 9, sepuluh: 10, sebelas: 11,
  'dua belas': 12, 'tiga belas': 13, 'empat belas': 14, 'lima belas': 15, 'enam belas': 16, 'tujuh belas': 17, 'delapan belas': 18,
  'sembilan belas': 19, 'dua puluh': 20, seratus: 100,
};
/** Kerugian dari cerita: "18,5 juta", "18.5 jt", "Rp 18.500.000", "delapan belas setengah juta". `unknown` = "belum tahu/masih dihitung". */
export function parseLoss(text: string): { idr: number | null; unknown: boolean; src: string } | null {
  const s = text.replace(/\s+/g, ' ');
  const unk = s.match(/(?:kerugian|rugi)[^.]*?(belum (?:tahu|diketahui)|masih dihitung)/i) ?? s.match(/(?:kerugian|rugi)\s+(?:belum (?:tahu|diketahui)|masih dihitung)/i);
  if (unk) return { idr: null, unknown: true, src: unk[0] };
  const rp = s.match(/rp\.?\s*(\d{1,3}(?:\.\d{3})+)(?!\s*(?:juta|jt|miliar|m\b))/i);
  if (rp) return { idr: Number(rp[1].replace(/\./g, '')), unknown: false, src: rp[0] };
  // angka + juta/jt/miliar yang didahului kata kerugian/rugi/Rp ("40 m" = meter, bukan miliar)
  for (const num of s.matchAll(/(?:(?:kerugian|rugi)[^.]*?)?(?:rp\.?\s*)?(\d+(?:[.,]\d+)?)\s*(juta|jt|miliar)\b/gi)) {
    if (!/(kerugian|rugi|rp)/i.test(num[0] + s.slice(Math.max(0, (num.index ?? 0) - 25), num.index))) continue;
    const v = parseFloat(num[1].replace(',', '.'));
    return { idr: Math.round(v * (/miliar/i.test(num[2]) ? 1e9 : 1e6)), unknown: false, src: num[0] };
  }
  const words = s.match(/(?:kerugian|rugi)[^.]*?\b((?:se|satu|dua|tiga|empat|lima|enam|tujuh|delapan|sembilan|sepuluh|sebelas|seratus)(?:\s+(?:belas|puluh))?(?:\s+setengah)?)\s+(juta|miliar)/i);
  if (words) {
    const w = words[1].toLowerCase().replace(/\s+setengah$/, '');
    const base = w === 'se' ? 1 : WORDNUM[w] ?? 0;
    const half = /setengah/.test(words[1].toLowerCase()) ? 0.5 : 0;
    if (base) return { idr: Math.round((base + half) * (/miliar/i.test(words[2]) ? 1e9 : 1e6)), unknown: false, src: words[0] };
  }
  return null;
}

/** Durasi operasi: "mati 6 jam", "berhenti sekitar 6 jam", "padam setengah hari" (12 jam); "masih mati" → masih berlangsung. */
export function parseOps(text: string): { state: 'berhenti' | 'sebagian' | 'tidak'; hours: number | null; ongoing: boolean; src: string } | null {
  const s = text.replace(/\s+/g, ' ');
  const low = s.toLowerCase();
  const still = s.match(/masih (mati|berhenti|padam)[^.,]*/i);
  if (still) return { state: 'berhenti', hours: null, ongoing: true, src: still[0] };
  const om = s.match(/(pompa|produksi|operasi|listrik|sumur|genset|kompresor)?[^.]*?(mati|berhenti|terhenti|padam)[^.]*?(\d+)\s*jam/i);
  if (om) return { state: 'berhenti', hours: parseInt(om[3], 10), ongoing: false, src: om[0].trim() };
  const half = s.match(/(mati|berhenti|terhenti|padam)[^.]*?setengah hari/i);
  if (half) return { state: 'berhenti', hours: 12, ongoing: false, src: half[0] };
  const day = s.match(/(mati|berhenti|terhenti|padam)[^.]*?(se|satu|\d+)\s*hari/i);
  if (day) return { state: 'berhenti', hours: (day[2] === 'se' || day[2] === 'satu' ? 1 : Number(day[2])) * 24, ongoing: false, src: day[0] };
  if (/pompa mati|operasi berhenti|produksi berhenti/.test(low)) return { state: 'berhenti', hours: null, ongoing: false, src: s.match(/pompa mati|operasi berhenti|produksi berhenti/i)![0] };
  if (/terganggu sebagian|sebagian terganggu|tertahan/.test(low)) {
    const h = s.match(/(?:tertahan|terganggu)[^.]*?(\d+)\s*jam/i);
    return { state: 'sebagian', hours: h ? parseInt(h[1], 10) : null, ongoing: false, src: s.match(/[^.,]*(?:terganggu sebagian|sebagian terganggu|tertahan)[^.,]*/i)![0].trim() };
  }
  const no = s.match(/tidak (terganggu|ada gangguan)/i);
  if (no) return { state: 'tidak', hours: null, ongoing: false, src: no[0] };
  return null;
}

// ================= Kategori (R2, P0-5 / ADJ2-01) =================

/**
 * Urutan pengecekan: yang lebih spesifik dulu (Pencurian Minyak, Perampokan) supaya "minyak dicuri" dan "ancam senjata + ambil
 * barang" tidak jatuh ke Pencurian (ASSUMPTIONS A168). Selebihnya sesuai urutan tabel R2. Tidak cocok → kosong (ditanyakan).
 */
export const KATEGORI_RULES: [RegExp, string][] = [
  [/tapping|sadap(an)? pipa|menyadap|drilling liar|pengeboran liar|minyak (dicuri|diambil|hilang)|solar|bbm|kondensat|curi minyak/, 'Pencurian Minyak'],
  [/rampok|dirampok|todong|ditodong|menodong|dirampas|merampas|ancam\w* (dengan )?senjata/, 'Perampokan'],
  [/\b(curi|dicuri|mencuri|pencuri|pencurian|hilang|digasak|gasak|diambil|ambil|maling)\b|dibawa kabur|(dipotong|memotong|potong)[^.]*\b(kabel|pipa|besi|aset)|(kabel|pipa|besi|aset)[^.]*\b(dipotong|memotong)/, 'Pencurian'],
  [/disandera|menyandera|sandera/, 'Penyanderaan'],
  [/memeras|diperas|pemerasan|pungli|minta uang/, 'Pemerasan'],
  [/sabotase/, 'Sabotase'],
  [/\brusak|dirusak|merusak|perusakan|dijebol|jebol|dibakar|membakar|roboh|pagar|cctv/, 'Perusakan Material'],
  [/blokade|hadang|dihadang|menghadang|palang jalan|memalang|dipalang|tutup akses|menutup akses|warga menutup|portal/, 'Blokade'],
  [/unjuk rasa|\bdemo\b|demonstrasi|massa|aksi warga/, 'Unjuk Rasa'],
  [/masuk tanpa izin|menyusup|penyusup|menerobos|trespass|masuk (ke )?(area )?dtt|kapal[^.]*masuk/, 'Trespassing'],
  [/dipukul|dikeroyok|diserang|penyerangan|ancaman bom|\bbom\b|drone/, 'Lainnya'],
];
/** Kalimat penyangkalan dibuang sebelum mencari kata kategori/dampak ("tidak ada yang hilang"). */
const NEGATED = /tidak ada( yang)? (korban|kerugian|luka|hilang|dicuri|diambil)|tanpa korban|tidak (ada )?yang hilang|tidak (terganggu|ada gangguan)/gi;

export function kategoriOf(text: string): { value: string; src: string } | null {
  const low = text.toLowerCase().replace(NEGATED, ' ');
  const hit = KATEGORI_RULES.find(([re]) => re.test(low));
  if (!hit) return null;
  const src = text.replace(NEGATED, ' ').match(new RegExp(hit[0].source, 'i'))?.[0] ?? '';
  return { value: hit[1], src };
}

/** Objek judul: "kabel pompa", "kabel listrik", "pipa", "pagar", … (satu kata penjelas setelah kabel). */
function objekOf(low: string): string {
  const kb = low.match(/\bkabel(?:\s+(listrik|pompa|instrumen|panel|tembaga|data))?/);
  if (kb) return kb[0];
  const o = low.match(/\b(pipa|pagar|cctv|solar|besi grating|besi|panel listrik|genset|trafo|baterai|kendaraan|truk logistik|jalan akses|kapal nelayan)\b/);
  return o ? (o[1] === 'cctv' ? 'CCTV' : o[1]) : '';
}
const TITLE_HEAD: Record<string, string> = {
  Pencurian: 'Pencurian', 'Pencurian Minyak': 'Pencurian', Perampokan: 'Perampokan', 'Perusakan Material': 'Perusakan',
  Blokade: 'Blokade', 'Unjuk Rasa': 'Unjuk rasa di', Penyanderaan: 'Penyanderaan di', Pemerasan: 'Pemerasan di',
  Sabotase: 'Sabotase', Trespassing: 'Masuk tanpa izin di', Lainnya: 'Ancaman di',
};

// ================= Ekstraksi utama =================

/**
 * Ekstraksi deterministik berbasis kata kunci. `now` = acuan "hari ini" (ISO lokal) untuk waktu relatif; bawaan jam demo.
 */
export function extractStory(story: string, now: string = demoNow()): Extraction {
  const s = story.trim();
  const low = s.toLowerCase();
  const empty: Extraction = {
    kind: null, time: null, title: null, patokan: null, category: null, securityImpact: null,
    ops: null, casualty: null, lossIdr: null, handledBy: null, axes: null, chronology: null, initialAction: null,
    locationName: null, locationMention: null, k3: false,
  };
  if (s.length < 12) return empty;
  const sentences = s.split(/(?<=[.!?])\s+/).map((x) => x.trim()).filter(Boolean);

  const jm = s.match(/jalan akses\s+SP\s+([A-Za-z]+(?:\s+[A-Za-z]+)?)/i);
  const locM = s.match(LOC) ?? jm;
  const locationName = jm && !s.match(LOC)
    ? `Jalan akses SP ${cap(jm[1])}`
    : locM
      ? cap(locM[0].replace(/\s+/g, ' ')).replace(/^(\w+) ([a-z]+-\d+)/i, (_, a, b) => `${a} ${b.toUpperCase()}`)
      : null;
  const bm = s.match(/\bblok\s+[A-Za-z]+/i) ?? s.match(/\bWK\s+[A-Za-z]+(?:\s+[A-Za-z]+)?/);
  const locationMention = bm ? cap(bm[0].replace(/\s+/g, ' ')) : null;

  // waktu (R3)
  const st = parseStoryTime(s, now);
  const time: Extraction['time'] = st ? found({ date: st.date, time: st.time }, st.src, 'md') : null;

  // kategori (R2); K3 bukan kategori PERISAI (ADJ2-01): peringatan K3 tetap muncul, kategori Lainnya
  const k3Re = /tabrakan|kecelakaan|laka lantas|menabrak|terjepit|tertimpa|terjatuh|terpeleset|tersengat|jatuh dari ketinggian|kebakar|\bapi\b/;
  const kat = kategoriOf(s);
  const k3 = !kat && k3Re.test(low);
  const catHit: { value: string; src: string } | null = kat ?? (k3 ? { value: 'Lainnya', src: s.match(new RegExp(k3Re.source, 'i'))?.[0] ?? '' } : null);

  // ADJ2-02: "Danru BUJP yang lapor ke saya" → Laporan pihak lain · Danru BUJP
  let reportedBy: Extraction['reportedBy'] = null;
  for (const sen of sentences) {
    const m = sen.match(/^(.{2,60}?)\s+yang\s+(?:lapor|melapor|laporkan|melaporkan)(?:kan)?\b/i) ?? sen.match(/(?:dilaporkan oleh|laporan dari|info dari)\s+([^,.]{2,60})/i);
    if (m) { reportedBy = found(m[1].trim().replace(/^(tadi|yang)\s+/i, ''), sen.replace(/[.!?]$/, ''), 'hi'); break; }
  }

  // judul "{Kategori} {objek} {lokasi}" (tanpa kata "Kejadian")
  let title: Extraction['title'] = null;
  if (catHit) {
    const head = TITLE_HEAD[catHit.value] ?? catHit.value;
    const obj = objekOf(low);
    const loc = locM ? locM[0].replace(/\s+/g, ' ') : '';
    const parts = [head, obj, loc].filter(Boolean);
    if (parts.length > 1) {
      const src = s.match(/kabel[^.]*?(dipotong|dicuri|hilang)[^.,]*/i)?.[0] ?? catHit.src;
      title = found(parts.join(' ').replace(/ di$/, ''), src, 'hi');
    }
  }
  const panel = low.includes('panel listrik');
  const patokan = locationName
    ? found(panel ? `${locationName}, sisi panel listrik` : locationName, (locM?.[0] ?? locationName).replace(/\s+/g, ' '), 'md')
    : null;

  // dampak keamanan
  const meter = s.match(/sekitar\s+(\d+)\s*m\b[^.]*hilang[^.]*/i);
  let securityImpact: Extraction['securityImpact'] = null;
  const lowPos = low.replace(NEGATED, ' ');
  if (meter) {
    securityImpact = found(`Sekitar ${meter[1]} m kabel hilang.${panel ? ' Panel listrik pompa terbuka.' : ''}`, meter[0], 'hi');
  } else if (/hilang|dicuri|rusak|dipotong|dijebol/.test(lowPos)) {
    const m = s.match(/[^.]*(hilang|dicuri|rusak|dipotong|dijebol)[^.]*/i)!;
    securityImpact = found(m[0].trim() + '.', m[0].trim(), 'md');
  }

  // operasi (R5)
  const op = parseOps(s);
  const ops: Extraction['ops'] = op ? found({ state: op.state, hours: op.hours, ...(op.ongoing ? { ongoing: true } : {}) }, op.src, 'md') : null;

  // korban: meninggal > luka berat > klinik/RS > P3K/luka ringan
  let casualty: Extraction['casualty'] = null;
  const noCasualty = s.match(/tidak ada( yang)? (korban|luka)|tanpa korban/i);
  const cnt = s.match(/\b(\d+|satu|dua|tiga|empat|lima)\s+(orang|pekerja|karyawan|satpam|warga|petugas)/i);
  const n = cnt ? (NUM[cnt[1].toLowerCase()] ?? parseInt(cnt[1], 10)) : 1;
  const klinik = s.match(/(?:dibawa|dirujuk|dilarikan)[^.,]*?(?:klinik|rumah sakit|puskesmas|\brs\b)[^.,]*/i);
  if (noCasualty) casualty = found({ kind: 'none', count: 0 }, noCasualty[0], 'hi');
  else if (/meninggal|tewas/.test(low)) casualty = found({ kind: 'meninggal', count: n }, s.match(/meninggal|tewas/i)![0], 'md');
  else if (/luka berat|cacat/.test(low)) casualty = found({ kind: 'berat', count: n }, 'luka berat', 'md');
  else if (klinik) casualty = found({ kind: 'klinik', count: n }, klinik[0].trim(), 'md');
  else if (/luka|p3k|memar|berdarah|lecet/.test(low)) casualty = found({ kind: 'p3k', count: n }, s.match(/luka\w*|p3k|memar|berdarah|lecet/i)![0], 'md');
  const hurt = casualty && casualty.value.kind !== 'none';
  if (!securityImpact && hurt) {
    const inj = sentences.find((x) => /terjepit|luka|memar|berdarah|dipukul|diserang|patah|tersengat|terjatuh|tertimpa/i.test(x));
    if (inj) securityImpact = found(inj, inj, 'md');
  }

  // kerugian (R5)
  const ls = parseLoss(s);
  const lossIdr: Extraction['lossIdr'] = ls?.idr != null ? found(ls.idr, ls.src, 'md') : null;
  const lossUnknown: Extraction['lossUnknown'] = ls?.unknown ? found(true, ls.src, 'md') : null;

  // sudah menangani
  let handledBy: Extraction['handledBy'] = null;
  const hm: [RegExp, HandledBy][] = [[/bujp|garda|security|satpam/i, 'bujp'], [/\btni\b|koramil/i, 'tni'], [/polri|polisi|polsek|polres/i, 'polri']];
  for (const [re, v] of hm) {
    const m = s.match(re);
    if (m) { handledBy = found(v, s.match(/[^.]*\b(?:bujp|garda|security|satpam|tni|koramil|polri|polisi|polsek|polres)\b[^.]*/i)?.[0].trim() ?? m[0], 'md'); break; }
  }

  // tindakan awal
  const act = sentences.find((x) => /\b(p3k|dibawa ke|dilarikan|dirujuk|dievakuasi|dilaporkan|melapor|lapor ke|dipasang|diamankan|mengamankan|dipadamkan|dijaga|ditutup sementara|diberi)\b/i.test(x));
  const initialAction = act ? found(sentenceCase(act.replace(/^langsung\s+/i, '')), act, 'md') : null;

  // sumbu terdampak (urutan tetap: properti, manusia, lingkungan, data)
  const pos = s.replace(NEGATED, '').replace(/tidak ada( yang)? (kebocoran|tumpahan)/gi, '');
  const axes: ImpactAxisKey[] = [];
  const axSrc: string[] = [];
  if (ops && ops.value.state !== 'tidak' || lossIdr || lossUnknown || (securityImpact && !hurt)) { axes.push('prop'); axSrc.push((ops ?? lossIdr ?? lossUnknown ?? securityImpact)!.src); }
  if (hurt) { axes.push('man'); axSrc.push(casualty!.src); }
  const env = pos.match(/tumpah\w*|bocor\w*|pencemaran|minyak keluar/i);
  if (env) { axes.push('ling'); axSrc.push(env[0]); }
  const dat = pos.match(/\b(data|laptop|server|dokumen rahasia)\b/i);
  if (dat) { axes.push('data'); axSrc.push(dat[0]); }
  const axesF = axes.length ? found(axes, axSrc[0], 'md') : null;

  const chronology = s.length >= 25 && (catHit || time || locationName || hurt || ops) ? found(sentences.slice(0, 2).join(' '), sentences[0], 'hi') : null;

  // jenis laporan: insiden bila ada kerugian, korban, atau operasi terganggu (ASSUMPTIONS A168)
  const impactWords = /hilang|dicuri|dipotong|luka|tewas|meninggal|berhenti|mati|padam|rusak berat|kerugian|rugi|terganggu|tertahan|dipukul|diserang|terjepit|memar|berdarah|klinik|p3k|minyak keluar/i;
  const withoutNegated = s.replace(NEGATED, '');
  const hasImpact = impactWords.test(withoutNegated) || !!hurt;
  const kind =
    hasImpact || catHit || locationName || time
      ? found<'insiden' | 'kerawanan'>(
          hasImpact ? 'insiden' : 'kerawanan',
          withoutNegated.match(impactWords)?.[0] ?? noCasualty?.[0] ?? (catHit?.src || s.slice(0, 50)), 'hi',
        )
      : null;
  // ADJ2-07 (usulan): status saat melapor dari cerita
  const doneM = s.match(/sudah (aman|ditangani|tertangani|normal|kembali normal|menyala lagi|diatasi|selesai)/i);
  const openM = s.match(/(pompa mati[^.,]*|mati sekitar[^.,]*|belum (bisa|menyala|selesai|ditemukan|tertangkap)[^.,]*|masih (berlangsung|berhenti|mati)[^.,]*|tertahan[^.,]*)/i);
  const statusAwal: Extraction['statusAwal'] = kind?.value === 'insiden'
    ? (doneM ? found<'tertangani' | 'belum'>('tertangani', doneM[0], 'md') : openM ? found<'tertangani' | 'belum'>('belum', openM[0], 'md') : null)
    : null;
  return {
    kind, time, title, patokan, category: catHit ? found(catHit.value, catHit.src, 'hi') : null, securityImpact, ops, casualty, lossIdr,
    lossUnknown, handledBy, axes: axesF, chronology, initialAction, locationName, locationMention, k3, reportedBy, statusAwal,
  };
}

/** "BUJP · lapor ke Polsek" untuk ringkasan Asisten Lapor cepat. */
export function handledLine(text: string): string | null {
  const parts: string[] = [];
  if (/bujp|garda|security|satpam/i.test(text)) parts.push('BUJP');
  if (/\btni\b|koramil/i.test(text)) parts.push('TNI');
  const pol = text.match(/lapor(?:kan)? ke (polsek|polres|polisi)/i) ?? text.match(/\b(polsek|polres)\b/i);
  if (pol) parts.push(`lapor ke ${pol[1].charAt(0).toUpperCase() + pol[1].slice(1).toLowerCase()}`);
  return parts.length ? parts.join(' · ') : null;
}
