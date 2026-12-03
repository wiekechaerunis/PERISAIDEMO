// Daftar kategori dan jenis insiden (INS-ADJ2 · ADJ2-01, DL-267; urutan ADJ2-03: abjad, Lainnya terakhir).
// Satu sumber untuk form web/mobile, Lapor cepat, WhatsApp, Review, filter Daftar, Konfigurasi, dashboard, seed, dan mock AI.
// Salinan daftar nama ada di src/services/ai/schema.ts (fungsi serverless tidak boleh memakai alias "@/").

/** [kunci, label, deskripsi, jenis (abjad)] */
export const KATEGORI: [string, string, string, string[]][] = [
  ['bl', 'Blokade', 'Akses jalan atau lokasi ditutup atau dihadang pihak lain', []],
  ['pe', 'Pemerasan', 'Meminta uang atau barang dengan ancaman', []],
  ['pc', 'Pencurian', 'Aset, material, atau barang diambil tanpa hak', []],
  ['pm', 'Pencurian Minyak', 'Minyak mentah, kondensat, atau BBM diambil tanpa hak', ['Dari tangki/fasilitas', 'Drilling', 'Tapping']],
  ['ps', 'Penyanderaan', 'Aset atau orang ditahan pihak lain', ['Aset', 'Orang']],
  ['pr', 'Perampokan', 'Barang diambil dengan kekerasan atau ancaman terhadap orang', []],
  ['pk', 'Perusakan Material', 'Material atau fasilitas dirusak tanpa ada yang hilang', []],
  ['sb', 'Sabotase', 'Aset sengaja dirusak untuk mengganggu operasi', []],
  ['tr', 'Trespassing', 'Masuk tanpa izin ke area atau fasilitas terbatas', ['Offshore (DTT)', 'Onshore']],
  ['ur', 'Unjuk Rasa', 'Aksi massa menyampaikan tuntutan', []],
  ['ln', 'Lainnya', 'Tidak cocok dengan kategori di atas; jelaskan singkat', []],
];

export const KATEGORI_NAMES = KATEGORI.map((k) => k[1]);

export interface MappedCategory {
  category: string;
  jenis: string | null;
  /** isian bebas bila jatuh ke Lainnya */
  other?: string;
}

/**
 * Pemetaan kategori lama ke daftar ADJ2-01 (dicatat di ASSUMPTIONS.md A112). Judul dipakai untuk membedakan
 * Pencurian vs Perampokan dan Blokade vs Unjuk Rasa. Kategori yang sudah baru dikembalikan apa adanya.
 */
export function mapKategori(cat: string | null | undefined, title = ''): MappedCategory {
  const c = (cat ?? '').trim();
  const t = title.toLowerCase();
  if (KATEGORI_NAMES.includes(c)) return { category: c, jenis: null };
  const lc = c.toLowerCase();
  const orang = /rampok|todong|penodong|menodong|ancam pekerja|kekerasan/.test(t);
  if (lc === 'pencurian/perampokan' || lc === 'pencurian') return { category: orang ? 'Perampokan' : 'Pencurian', jenis: null };
  if (lc === 'perampokan') return { category: 'Perampokan', jenis: null };
  if (lc === 'illegal tapping') return { category: 'Pencurian Minyak', jenis: 'Tapping' };
  if (lc === 'illegal drilling') return { category: 'Pencurian Minyak', jenis: 'Drilling' };
  if (lc === 'pencurian minyak') {
    const jenis = /tapping|sambungan|sadap/.test(t) ? 'Tapping' : /bor|drilling/.test(t) ? 'Drilling' : 'Dari tangki/fasilitas';
    return { category: 'Pencurian Minyak', jenis };
  }
  if (lc === 'penghentian kegiatan/operasi') {
    return /unjuk|demo|aksi|warga menghentikan|massa/.test(t) ? { category: 'Unjuk Rasa', jenis: null } : { category: 'Blokade', jenis: null };
  }
  if (lc === 'blokade area' || lc === 'blokade') return { category: 'Blokade', jenis: null };
  if (lc === 'penyanderaan aset') return { category: 'Penyanderaan', jenis: 'Aset' };
  if (lc === 'penculikan') return { category: 'Penyanderaan', jenis: 'Orang' };
  if (lc === 'unjuk rasa') return { category: 'Unjuk Rasa', jenis: null };
  if (lc === 'perusakan material' || lc === 'vandalisme') return { category: 'Perusakan Material', jenis: null };
  if (lc === 'sabotase') return { category: 'Sabotase', jenis: null };
  if (lc === 'pemerasan') return { category: 'Pemerasan', jenis: null };
  if (lc === 'dtt' || lc === 'daerah terbatas terlarang') return { category: 'Trespassing', jenis: 'Offshore (DTT)' };
  if (!c) return { category: '', jenis: null };
  return { category: 'Lainnya', jenis: null, other: c === 'Lainnya' ? undefined : c };
}

/** Label kategori + jenis untuk tampilan, mis. "Pencurian Minyak · Tapping". */
export const kategoriLabel = (category: string, jenis?: string | null) => (jenis ? `${category} · ${jenis}` : category);
