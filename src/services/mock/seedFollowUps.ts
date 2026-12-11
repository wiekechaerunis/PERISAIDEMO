// Seed tindak lanjut. Inti (0034, 0039, 0041) mengikuti desain Insiden; K6 (10 Des): TL-0041 = pagar beton, PIC Andi, Diperiksa sendiri.
// Tidak mengimpor seed.ts agar tidak melingkar. Waktu layar TL memakai TL_NOW (workflow.followup.ts).
// Tambahan demo 11 Des (TL yang dilihat SKK): semua tanggal pengajuan, pemeriksaan, arahan, dan riwayat ≤ DEMO_NOW (Rab 28 Okt 2026 13.00),
// tenggat awal ≥ tanggal dibuat, hari terlambat di Riwayat = Rincian = tabel. Pengecualian: 0034/0039/0041 bersumber INS-SEN-2026-0007 yang
// masih Menunggu pemeriksaan, jadi belum tampil di mana pun (useFollowUps, B11); tanggalnya dipakai alur Insiden setelah disetujui.
import type { FollowUp, TimelineEntry } from '../types';


type X = Pick<FollowUp, 'no' | 'incidentNo' | 'action' | 'pic' | 'createdBy' | 'dueAt' | 'status'> & Partial<FollowUp>;
// TLJ-01 v1.5: sumber Insiden selalu punya Tujuan (bawaan seed Pemulihan bila tidak disebut); semua seed punya Jenis tindakan.
const tl = (x: X): FollowUp => ({
  source: 'manual', createdAt: '2026-10-20T09:00:00', evidence: [], notes: [],
  history: [{ at: x.createdAt ?? '2026-10-20T09:00:00', by: x.createdBy, text: `Membuat tindak lanjut dan menugaskan ke ${x.pic}.` }],
  ...(x.incidentNo ? { tujuan: 'pemulihan' as const } : {}),
  jenis: 'Pengamanan fisik',
  ...x,
});
const filesAt = (at: string, ...n: [string, number][]) => n.map(([name, sizeKb]) => ({ name, sizeKb, at }));
/** Riwayat standar: dibuat → mulai → (diajukan [terlambat n]) → (diperiksa). */
const hist = (h: { by: string; pic: string; created: string; start?: string; submit?: string; late?: number; verify?: string; via?: string }): TimelineEntry[] => [
  { at: h.created, by: h.by, text: `Membuat tindak lanjut${h.via ?? ''} dan menugaskan ke ${h.pic}.` },
  ...(h.start ? [{ at: h.start, by: h.pic, text: 'Mulai dikerjakan.' }] : []),
  ...(h.submit ? [{ at: h.submit, by: h.pic, text: `Mengajukan selesai.${h.late ? ` Terlambat ${h.late} hari kerja.` : ''}` }] : []),
  ...(h.verify ? [{ at: h.verify, by: h.by, text: 'Diperiksa selesai.' }] : []),
];

const EXTRA: FollowUp[] = [
  // Demo 11 Des · TL utama SKK: arahan Hendra di Detail INS-SEN-2026-0010, sudah diajukan, menunggu pemeriksaan Andi (PIC insiden).
  tl({
    no: 'TL-SEN-2026-0028', incidentNo: 'INS-SEN-2026-0010', source: 'arahan-skk', sourceLabel: 'Hendra Wijaya', tujuan: 'pencegahan', jenis: 'Patroli',
    action: 'Jadwalkan patroli drone balasan di sekitar sumur ADR-07 tiap malam', pic: 'Rudi Hartono', createdBy: 'Andi Pratama',
    createdAt: '2026-10-19T13:30:00', dueAt: '2026-10-30T17:00:00', status: 'menunggu-pemeriksaan', expectedEvidence: 'Jadwal patroli dan log 3 malam',
    submittedAt: '2026-10-27T16:40:00',
    completionNote: 'Patroli drone balasan berjalan 3 malam (20–22 Okt), pukul 21.00–03.00, 4 sorti per malam. Tidak ada drone asing tertangkap kamera. Satu sinyal tak dikenal 21 Okt pukul 23.40 sudah dilaporkan ke Polsek Banyuasin. Jadwal tetap jalan tiap malam sampai 30 Nov.',
    evidence: [
      { name: 'jadwal-patroli-drone-adr07.pdf', sizeKb: 280, at: '2026-10-20T07:55:00' },
      { name: 'log-patroli-drone-20-22okt.pdf', sizeKb: 410, at: '2026-10-23T08:30:00' },
      { name: 'briefing-tim-drone-20okt.jpg', sizeKb: 1843, at: '2026-10-20T20:40:00' },
      { name: 'rekaman-drone-21okt.mp4', sizeKb: 6246, at: '2026-10-22T07:10:00' },
    ],
    // catatan progres: hanya untuk PIC dan pemberi tugas (tidak tampil untuk SKK, TLJ-01 A-6)
    notes: [
      { at: '2026-10-20T08:15:00', by: 'Rudi Hartono', text: 'Jadwal patroli disusun bersama tim drone BUJP: 4 sorti per malam, 21.00–03.00.' },
      { at: '2026-10-22T07:20:00', by: 'Rudi Hartono', text: 'Malam kedua: satu sinyal tak dikenal pukul 23.40, sudah dilaporkan ke Polsek Banyuasin.' },
    ],
    history: hist({ by: 'Andi Pratama', pic: 'Rudi Hartono', via: ' dari arahan SKK', created: '2026-10-19T13:30:00', start: '2026-10-20T08:15:00', submit: '2026-10-27T16:40:00' }),
  }),
  // TLJ-01 v1.5 · perpanjangan disetujui lalu Selesai: tenggat awal tetap dipakai untuk ketepatan (FR-TL-33). Terlambat 2 hari kerja (26–27 Okt).
  tl({
    no: 'TL-SEN-2026-0024', incidentNo: 'INS-SEN-2026-0005', tujuan: 'pencegahan', jenis: 'Pengamanan fisik',
    action: 'Pasang portal besi di jalan akses SP Batu Ampar', pic: 'Dedi Kurniawan', createdBy: 'Andi Pratama', createdAt: '2026-10-16T09:00:00',
    dueAt: '2026-10-27T17:00:00', dueAtOriginal: '2026-10-23T17:00:00', status: 'selesai', expectedEvidence: 'Foto portal terpasang dan terkunci',
    evidence: filesAt('2026-10-27T10:40:00', ['portal-batu-ampar.jpg', 2200]), submittedAt: '2026-10-27T11:00:00', finishedAt: '2026-10-27T11:00:00',
    completionNote: 'Portal besi terpasang di KM 1 jalan akses dan dikunci; kunci dipegang pos jaga SP Batu Ampar.',
    verifiedAt: '2026-10-28T09:00:00', verifiedBy: 'Andi Pratama',
    ext: { at: '2026-10-22T10:00:00', by: 'Dedi Kurniawan', date: '2026-10-27', reason: 'Pengelasan menunggu izin warga sekitar', status: 'disetujui', decidedAt: '2026-10-22T14:00:00', decidedBy: 'Andi Pratama', approvedDate: '2026-10-27' },
    history: [
      { at: '2026-10-16T09:00:00', by: 'Andi Pratama', text: 'Membuat tindak lanjut dan menugaskan ke Dedi Kurniawan.' },
      { at: '2026-10-19T09:00:00', by: 'Dedi Kurniawan', text: 'Mulai dikerjakan.' },
      { at: '2026-10-22T10:00:00', by: 'Dedi Kurniawan', text: 'Meminta perpanjangan ke 2026-10-27. Alasan: Pengelasan menunggu izin warga sekitar' },
      { at: '2026-10-22T14:00:00', by: 'Andi Pratama', text: 'Menyetujui perpanjangan ke 2026-10-27.' },
      { at: '2026-10-27T11:00:00', by: 'Dedi Kurniawan', text: 'Mengajukan selesai. Terlambat 2 hari kerja.' },
      { at: '2026-10-28T09:00:00', by: 'Andi Pratama', text: 'Diperiksa selesai.' },
    ],
  }),
  // TLJ-01 v1.5 · sumber Rencana mitigasi: tanpa Batalkan (FR-TL-37); SKK belum boleh melihat (belum final).
  tl({
    no: 'TL-SEN-2026-0032', incidentNo: '', sourceKind: 'mitigasi', risk: { no: 'RSK-SEN-2026-0012', title: 'Pencurian kabel di cluster sumur ADR' }, jenis: 'Teknologi/CCTV',
    action: 'Pasang sensor getar pada kotak panel cluster ADR', pic: 'Dedi Kurniawan', createdBy: 'Sari Wulandari', createdAt: '2026-10-21T08:00:00',
    dueAt: '2026-11-20T17:00:00', status: 'berjalan', expectedEvidence: 'Foto sensor terpasang dan uji alarm',
    history: [
      { at: '2026-10-21T08:00:00', by: 'Sistem', text: 'Membuat tindak lanjut dari rencana mitigasi dan menugaskan ke Dedi Kurniawan.' },
      { at: '2026-10-26T09:00:00', by: 'Dedi Kurniawan', text: 'Mulai dikerjakan.' },
    ],
  }),
  // TLJ-01 v1.5 · sumber dibatalkan → tindak lanjut ikut batal oleh sistem (FR-TL-36, TL-K4).
  tl({
    no: 'TL-SEN-2026-0026', incidentNo: '', sourceKind: 'kerawanan', krwNo: 'KRW-SEN-2026-0044', jenis: 'Perbaikan aset',
    action: 'Ganti gembok pintu pompa ADR-07', pic: 'Rudi Hartono', createdBy: 'Sari Wulandari', createdAt: '2026-10-15T09:00:00',
    dueAt: '2026-10-22T17:00:00', status: 'dibatalkan', cancelReason: 'Sumber KRW-SEN-2026-0044 dibatalkan', cancelledAt: '2026-10-19T10:00:00', cancelledBy: 'Sistem',
    history: [
      { at: '2026-10-15T09:00:00', by: 'Sari Wulandari', text: 'Membuat tindak lanjut dan menugaskan ke Rudi Hartono.' },
      { at: '2026-10-19T10:00:00', by: 'Sistem', text: 'Dibatalkan: Sumber KRW-SEN-2026-0044 dibatalkan' },
    ],
  }),
  // Kasus "arahan-belum" (PgKartu) dari sisi PIC demo Rudi Hartono. Nomor 0042 dipilih agar nomor TL berikutnya tetap 0046.
  tl({
    no: 'TL-SEN-2026-0042', incidentNo: '', sourceKind: 'arahan', source: 'arahan-skk', action: 'Tambah titik patroli di jalur pipa KM 12', pic: 'Rudi Hartono',
    createdBy: 'Sari Wulandari', createdAt: '2026-10-28T10:10:00', dueAt: '2026-11-07T17:00:00', status: 'belum-dimulai',
    expectedEvidence: 'Jadwal patroli baru dan log patroli 1 minggu',
    arahan: { date: '2026-10-27', channel: 'Rapat', giver: 'Bambang Sutrisno · Kepala Divisi Pengamanan, SKK Migas', title: 'Rapat koordinasi pengamanan 27 Okt 2026', doc: 'Notulen rapat koordinasi 27 Okt.pdf' },
  }),
  // Kasus "cctv-belum" (PgKartu) dari sisi PIC demo Rudi Hartono, pemberi tugas Andi Pratama.
  // Bersumber INS-SEN-2026-0010 (Dalam penanganan) agar tampil sejak awal; nomor di bawah 0045 agar nomor TL berikutnya tetap 0046.
  // Demo 11 Des (Detail TL tampilan baru, board TLS2/T14N): Dikerjakan, dibuat 22 Okt, mulai 23 Okt, tenggat 6 Nov.
  tl({
    no: 'TL-SEN-2026-0035', incidentNo: 'INS-SEN-2026-0010', action: 'Pasang lampu sorot tambahan di sekitar sumur ADR-07', pic: 'Rudi Hartono',
    tujuan: 'pencegahan', createdBy: 'Andi Pratama', createdAt: '2026-10-22T14:00:00', dueAt: '2026-11-06T17:00:00', status: 'berjalan',
    expectedEvidence: 'Foto lampu terpasang dan menyala malam hari, dari 3 sisi sumur',
    notes: [{ at: '2026-10-26T16:30:00', by: 'Rudi Hartono', text: 'Tiang lampu sisi utara dan timur sudah berdiri; kabel sisi barat menunggu material.' }],
    history: hist({ by: 'Andi Pratama', pic: 'Rudi Hartono', created: '2026-10-22T14:00:00', start: '2026-10-23T08:15:00' }),
  }),
  // Demo 11 Des: TL Selesai bersumber INS-SEN-2026-0010 (board TLS2 "Laporkan kejadian ke Polsek Banyuasin").
  tl({
    no: 'TL-SEN-2026-0020', incidentNo: 'INS-SEN-2026-0010', action: 'Laporkan kejadian ke Polsek Banyuasin', pic: 'Dedi Kurniawan', tujuan: 'pemulihan', jenis: 'Lapor aparat',
    createdBy: 'Andi Pratama', createdAt: '2026-10-16T10:00:00', dueAt: '2026-10-21T17:00:00', status: 'selesai',
    expectedEvidence: 'Tanda terima laporan dari Polsek Banyuasin',
    evidence: filesAt('2026-10-17T09:20:00', ['tanda-terima-polsek-banyuasin.pdf', 220]),
    submittedAt: '2026-10-17T09:30:00', finishedAt: '2026-10-17T09:30:00',
    completionNote: 'Laporan diterima Polsek Banyuasin 17 Okt; polsek menambah patroli malam di sekitar ADR-07.',
    verifiedAt: '2026-10-17T15:00:00', verifiedBy: 'Andi Pratama', verifyNote: 'Tanda terima sesuai, nomor laporan tercatat.',
    history: hist({ by: 'Andi Pratama', pic: 'Dedi Kurniawan', created: '2026-10-16T10:00:00', start: '2026-10-16T13:00:00', submit: '2026-10-17T09:30:00', verify: '2026-10-17T15:00:00' }),
  }),
  tl({
    no: 'TL-SEN-2026-0045', incidentNo: '', sourceKind: 'arahan', source: 'arahan-skk', action: 'Perketat patroli malam di jalur pipa KM 10–16', pic: 'Joko Susilo',
    createdBy: 'Dedi Kurniawan', createdAt: '2026-10-28T09:40:00', dueAt: '2026-11-07T17:00:00', status: 'belum-dimulai',
    expectedEvidence: 'Jadwal patroli baru dan log patroli 1 minggu',
    arahan: { date: '2026-10-27', channel: 'Rapat', giver: 'Bambang Sutrisno · Kepala Divisi Pengamanan, SKK Migas', title: 'Rapat koordinasi pengamanan 27 Okt 2026', doc: 'Notulen rapat koordinasi 27 Okt.pdf' },
  }),
  tl({
    no: 'TL-SEN-2026-0044', incidentNo: '', sourceKind: 'kerawanan', krwNo: 'KRW-SEN-2026-0047', action: 'Pasang satu CCTV yang mengarah ke pagar sisi barat ADR-07', pic: 'Dedi Kurniawan',
    createdBy: 'Sari Wulandari', createdAt: '2026-10-06T16:10:00', dueAt: '2026-10-20T17:00:00', status: 'belum-dimulai',
    expectedEvidence: 'Foto CCTV terpasang dan tangkapan layar tampilan kamera ke pagar sisi barat',
  }),
  tl({
    no: 'TL-SEN-2026-0033', incidentNo: '', sourceKind: 'kerawanan', krwNo: 'KRW-SEN-2026-0047', action: 'Perbaiki pagar sisi barat sumur ADR-07', pic: 'Rudi Hartono',
    createdBy: 'Sari Wulandari', createdAt: '2026-10-19T09:15:00', dueAt: '2026-11-02T17:00:00', status: 'belum-dimulai',
    expectedEvidence: 'Foto pagar setelah diperbaiki dari dua sisi',
  }),
  // Demo 11 Des: sumber dipindah dari INS-SEN-2026-0006 (Perlu perbaikan, tanpa PIC) ke INS-SEN-2026-0004 (Terminal Arunika, ada PIC).
  tl({
    no: 'TL-SEN-2026-0038', incidentNo: 'INS-SEN-2026-0004', action: 'Tambah lampu sorot di pagar perimeter terminal', pic: 'Joko Susilo',
    createdBy: 'Andi Pratama', createdAt: '2026-10-20T09:00:00', dueAt: '2026-10-29T17:00:00', status: 'menunggu-pemeriksaan',
    expectedEvidence: 'Foto lampu terpasang dan menyala malam hari',
    evidence: filesAt('2026-10-26T19:30:00', ['lampu-sorot-1.jpg', 2100], ['lampu-sorot-2.jpg', 1900]),
    submittedAt: '2026-10-27T10:20:00', completionNote: 'Dua lampu sorot baru terpasang di pagar perimeter sisi timur dan menyala malam hari.',
    history: hist({ by: 'Andi Pratama', pic: 'Joko Susilo', created: '2026-10-20T09:00:00', start: '2026-10-21T08:00:00', submit: '2026-10-27T10:20:00' }),
  }),
  // Kartu uji jalur pemeriksa: Andi Pratama (pemeriksa) menunggu memeriksa hasil Rudi Hartono.
  tl({
    no: 'TL-SEN-2026-0043', incidentNo: 'INS-SEN-2026-0003', action: 'Pasang papan peringatan di gerbang 2', pic: 'Rudi Hartono',
    createdBy: 'Andi Pratama', createdAt: '2026-10-20T09:00:00', dueAt: '2026-11-06T17:00:00', status: 'menunggu-pemeriksaan', expectedEvidence: 'Foto papan terpasang di gerbang 2',
    evidence: filesAt('2026-10-27T14:10:00', ['papan-gerbang-2.jpg', 1700]),
    submittedAt: '2026-10-27T14:30:00', completionNote: 'Papan peringatan terpasang di gerbang 2.',
    history: hist({ by: 'Andi Pratama', pic: 'Rudi Hartono', created: '2026-10-20T09:00:00', start: '2026-10-22T08:30:00', submit: '2026-10-27T14:30:00' }),
  }),
  tl({
    no: 'TL-SEN-2026-0029', incidentNo: 'INS-SEN-2026-0004', action: 'Ganti gembok gudang suku cadang', pic: 'Dedi Kurniawan',
    createdBy: 'Sari Wulandari', createdAt: '2026-10-23T13:15:00', dueAt: '2026-10-30T17:00:00', status: 'dikembalikan',
    expectedEvidence: 'Foto gembok baru terpasang dan kunci diserahkan ke kepala gudang',
    evidence: filesAt('2026-10-26T15:10:00', ['gembok-gudang.jpg', 1800], ['berita-acara-kunci.pdf', 400]),
    notes: [{ at: '2026-10-26T15:20:00', by: 'Dedi Kurniawan', text: 'Gembok sudah diganti, menunggu serah terima kunci.' }],
    submittedAt: '2026-10-27T08:40:00', returnReason: 'Foto belum menunjukkan gembok baru terpasang di pintu gudang. Tambahkan foto dari jarak dekat.', returnedAt: '2026-10-27T14:05:00', returnedBy: 'Sari Wulandari',
    history: [
      ...hist({ by: 'Sari Wulandari', pic: 'Dedi Kurniawan', created: '2026-10-23T13:15:00', start: '2026-10-26T08:00:00', submit: '2026-10-27T08:40:00' }),
      { at: '2026-10-27T14:05:00', by: 'Sari Wulandari', text: 'Mengembalikan: Foto belum menunjukkan gembok baru terpasang di pintu gudang. Tambahkan foto dari jarak dekat.' },
    ],
  }),
  // Demo 11 Des · penanda terlambat: Dikerjakan, tenggat Sen 26 Okt → "Terlambat 2 hari" pada 28 Okt (TLJ-01 A-8); perpanjangan menunggu Andi.
  tl({
    no: 'TL-SEN-2026-0040', incidentNo: 'INS-SEN-2026-0003', action: 'Perbaiki CCTV gerbang 2', pic: 'Dedi Kurniawan', jenis: 'Teknologi/CCTV',
    createdBy: 'Andi Pratama', createdAt: '2026-10-19T09:40:00', dueAt: '2026-10-26T17:00:00', status: 'berjalan',
    expectedEvidence: 'Foto CCTV menyala dan tangkapan layar rekaman',
    notes: [{ at: '2026-10-23T15:00:00', by: 'Dedi Kurniawan', text: 'Kamera pengganti dipesan; vendor kirim Senin.' }],
    ext: { at: '2026-10-26T10:00:00', by: 'Dedi Kurniawan', date: '2026-10-30', reason: 'Kamera pengganti dari vendor baru tiba hari ini', status: 'menunggu' },
    history: [
      ...hist({ by: 'Andi Pratama', pic: 'Dedi Kurniawan', created: '2026-10-19T09:40:00', start: '2026-10-20T08:30:00' }),
      { at: '2026-10-26T10:00:00', by: 'Dedi Kurniawan', text: 'Meminta perpanjangan ke 2026-10-30. Alasan: Kamera pengganti dari vendor baru tiba hari ini' },
    ],
  }),
  // Demo 11 Des: sumber dipindah dari INS-SEN-2026-0006 (Perlu perbaikan) ke INS-SEN-2026-0003 (gerbang 2, ada PIC).
  tl({
    no: 'TL-SEN-2026-0027', incidentNo: 'INS-SEN-2026-0003', action: 'Perbarui buku tamu di pos jaga 2', pic: 'Joko Susilo',
    createdBy: 'Andi Pratama', createdAt: '2026-10-13T09:00:00', dueAt: '2026-10-22T17:00:00', status: 'berjalan', expectedEvidence: 'Foto buku tamu baru di pos jaga 2',
    evidence: filesAt('2026-10-21T10:00:00', ['buku-tamu.jpg', 1200]),
    history: hist({ by: 'Andi Pratama', pic: 'Joko Susilo', created: '2026-10-13T09:00:00', start: '2026-10-14T08:00:00' }),
  }),
  // Demo 11 Des · TL arahan SKK yang sudah Selesai (judul board TLS1): kartu Hasil + bukti Resmi.
  tl({
    no: 'TL-SEN-2026-0030', incidentNo: 'INS-SEN-2026-0005', source: 'arahan-skk', sourceLabel: 'Hendra Wijaya', tujuan: 'pencegahan', jenis: 'Pengamanan fisik',
    action: 'Latih ulang regu jaga malam tentang rute patroli baru', pic: 'Dedi Kurniawan', createdBy: 'Andi Pratama', createdAt: '2026-10-12T13:00:00',
    dueAt: '2026-10-23T17:00:00', status: 'selesai', expectedEvidence: 'Daftar hadir pelatihan dan foto kegiatan',
    evidence: filesAt('2026-10-22T15:05:00', ['absensi-pelatihan.pdf', 340], ['foto-pelatihan.jpg', 1946]),
    notes: [{ at: '2026-10-19T16:05:00', by: 'Dedi Kurniawan', text: 'Sesi pertama selesai untuk regu A; regu B dan C menyusul.' }],
    submittedAt: '2026-10-22T15:20:00', finishedAt: '2026-10-22T15:20:00',
    completionNote: 'Pelatihan rute baru untuk 3 regu malam selesai 21 Okt; semua anggota sudah ikut.',
    verifiedAt: '2026-10-23T09:00:00', verifiedBy: 'Andi Pratama', verifyNote: 'Daftar hadir lengkap 18 orang, foto sesuai.',
    history: hist({ by: 'Andi Pratama', pic: 'Dedi Kurniawan', via: ' dari arahan SKK', created: '2026-10-12T13:00:00', start: '2026-10-13T08:00:00', submit: '2026-10-22T15:20:00', verify: '2026-10-23T09:00:00' }),
  }),
  tl({
    no: 'TL-SEN-2026-0025', incidentNo: 'INS-SEN-2026-0005', action: 'Pasang CCTV di jalur truk logistik', pic: 'Dedi Kurniawan', tujuan: 'pencegahan', jenis: 'Teknologi/CCTV',
    createdBy: 'Andi Pratama', createdAt: '2026-10-12T09:00:00', dueAt: '2026-10-21T17:00:00', status: 'selesai', expectedEvidence: 'Foto CCTV terpasang dan tangkapan layar rekaman',
    evidence: filesAt('2026-10-20T16:50:00', ['cctv-gerbang3.jpg', 2400], ['rekaman-24jam.png', 880]), submittedAt: '2026-10-20T17:05:00', finishedAt: '2026-10-20T17:05:00',
    completionNote: 'CCTV terpasang dan merekam normal 24 jam; sudah tersambung ke NVR pos 1.', verifiedAt: '2026-10-21T14:10:00', verifiedBy: 'Andi Pratama',
    history: hist({ by: 'Andi Pratama', pic: 'Dedi Kurniawan', created: '2026-10-12T09:00:00', start: '2026-10-13T09:00:00', submit: '2026-10-20T17:05:00', verify: '2026-10-21T14:10:00' }),
  }),
  tl({
    no: 'TL-SEN-2026-0019', incidentNo: 'INS-SEN-2026-0004', action: 'Pasang lampu sorot cadangan di area tangki T-04', pic: 'Rudi Hartono',
    createdBy: 'Sari Wulandari', createdAt: '2026-10-19T13:00:00', dueAt: '2026-10-23T17:00:00', status: 'selesai', expectedEvidence: 'Foto lampu cadangan menyala di area tangki',
    evidence: filesAt('2026-10-22T09:40:00', ['lampu-t04-1.jpg', 2000], ['lampu-t04-2.jpg', 1800], ['lampu-t04-3.jpg', 1700]),
    submittedAt: '2026-10-22T10:00:00', finishedAt: '2026-10-22T10:00:00', verifiedAt: '2026-10-22T15:00:00', verifiedBy: 'Sari Wulandari',
    history: hist({ by: 'Sari Wulandari', pic: 'Rudi Hartono', created: '2026-10-19T13:00:00', start: '2026-10-20T08:00:00', submit: '2026-10-22T10:00:00', verify: '2026-10-22T15:00:00' }),
  }),
  tl({
    no: 'TL-SEN-2026-0036', incidentNo: 'INS-SEN-2026-0004', action: 'Perbarui daftar kontak darurat di pos jaga', pic: 'Rudi Hartono',
    createdBy: 'Andi Pratama', createdAt: '2026-10-19T14:00:00', dueAt: '2026-10-26T17:00:00', status: 'selesai', expectedEvidence: 'Foto daftar kontak darurat terpasang di pos jaga',
    evidence: filesAt('2026-10-23T09:50:00', ['kontak-darurat.jpg', 900]),
    submittedAt: '2026-10-23T10:00:00', finishedAt: '2026-10-23T10:00:00', verifiedAt: '2026-10-23T15:00:00', verifiedBy: 'Andi Pratama',
    history: hist({ by: 'Andi Pratama', pic: 'Rudi Hartono', created: '2026-10-19T14:00:00', start: '2026-10-20T09:00:00', submit: '2026-10-23T10:00:00', verify: '2026-10-23T15:00:00' }),
  }),
  tl({
    no: 'TL-SEN-2026-0037', incidentNo: 'INS-SEN-2026-0005', action: 'Cat ulang marka jalur kendaraan di area gudang', pic: 'Dedi Kurniawan',
    createdBy: 'Andi Pratama', createdAt: '2026-10-12T09:30:00', dueAt: '2026-10-19T17:00:00', status: 'selesai', expectedEvidence: 'Foto marka jalur setelah dicat',
    evidence: filesAt('2026-10-16T09:45:00', ['marka-jalur.jpg', 1300]),
    submittedAt: '2026-10-16T10:00:00', finishedAt: '2026-10-16T10:00:00', verifiedAt: '2026-10-16T15:00:00', verifiedBy: 'Andi Pratama',
    history: hist({ by: 'Andi Pratama', pic: 'Dedi Kurniawan', created: '2026-10-12T09:30:00', start: '2026-10-13T08:30:00', submit: '2026-10-16T10:00:00', verify: '2026-10-16T15:00:00' }),
  }),
  tl({
    no: 'TL-SEN-2026-0031', incidentNo: 'INS-SEN-2026-0010', action: 'Tambah rambu larangan masuk di sekitar sumur ADR-07', pic: 'Dedi Kurniawan',
    createdBy: 'Sari Wulandari', createdAt: '2026-10-19T11:05:00', dueAt: '2026-10-27T17:00:00', status: 'dibatalkan', expectedEvidence: 'Foto rambu terpasang di sekitar sumur',
    notes: [{ at: '2026-10-20T15:30:00', by: 'Dedi Kurniawan', text: 'Sudah minta penawaran dua vendor rambu, menunggu harga.' }],
    cancelReason: 'Rambu sudah dipasang pemerintah desa bersama Dinas Perhubungan pada 22 Okt, jadi pengadaan sendiri tidak diperlukan.', cancelledAt: '2026-10-23T10:15:00', cancelledBy: 'Sari Wulandari',
    history: [
      { at: '2026-10-19T11:05:00', by: 'Sari Wulandari', text: 'Membuat tindak lanjut dan menugaskan ke Dedi Kurniawan.' },
      { at: '2026-10-20T15:30:00', by: 'Dedi Kurniawan', text: 'Mulai dikerjakan.' },
      { at: '2026-10-23T10:15:00', by: 'Sari Wulandari', text: 'Membatalkan: Rambu sudah dipasang pemerintah desa bersama Dinas Perhubungan pada 22 Okt, jadi pengadaan sendiri tidak diperlukan.' },
    ],
  }),
];

/**
 * Demo 11 Des: dua KKKS lain di cakupan SKK (filter KKKS di daftar SKK). Sumbernya insiden Dashboard yang dibuat di store saat dibuka
 * (useEnsureIncident); KKKS-nya dibaca dari baris Dashboard (orgOf). Tiap KKKS: Selesai tepat waktu, Selesai terlambat, Dikerjakan,
 * Menunggu pemeriksaan. Pemberi tugas = PIC insiden KKKS itu (openIncident.picOf).
 */
const OTHER_KKKS: FollowUp[] = [
  // PT Deli Raya Hulu · WK Deli Hilir · PIC insiden Fajar Nugroho
  tl({
    no: 'TL-DRH-2026-0011', incidentNo: 'INS-DRH-2026-0025', action: 'Pasang pagar kawat berduri di sekeliling laydown area', pic: 'Agus Salim', tujuan: 'pencegahan',
    createdBy: 'Fajar Nugroho', createdAt: '2026-09-30T10:00:00', dueAt: '2026-10-09T17:00:00', status: 'selesai', expectedEvidence: 'Foto pagar kawat terpasang di keempat sisi',
    evidence: filesAt('2026-10-08T13:40:00', ['pagar-laydown-1.jpg', 2050], ['pagar-laydown-2.jpg', 1980]), submittedAt: '2026-10-08T14:00:00', finishedAt: '2026-10-08T14:00:00',
    completionNote: 'Pagar kawat berduri terpasang di empat sisi laydown area, gerbang dikunci.', verifiedAt: '2026-10-09T09:30:00', verifiedBy: 'Fajar Nugroho',
    history: hist({ by: 'Fajar Nugroho', pic: 'Agus Salim', created: '2026-09-30T10:00:00', start: '2026-10-01T08:00:00', submit: '2026-10-08T14:00:00', verify: '2026-10-09T09:30:00' }),
  }),
  tl({
    no: 'TL-DRH-2026-0012', incidentNo: 'INS-DRH-2026-0026', action: 'Ganti grating besi dengan grating komposit di jalur pipa KM 4', pic: 'Rizki Ramadhan', jenis: 'Perbaikan aset',
    createdBy: 'Fajar Nugroho', createdAt: '2026-10-12T09:00:00', dueAt: '2026-10-16T17:00:00', status: 'selesai', expectedEvidence: 'Foto grating komposit terpasang',
    evidence: filesAt('2026-10-20T10:30:00', ['grating-km4.jpg', 2300]), submittedAt: '2026-10-20T11:00:00', finishedAt: '2026-10-20T11:00:00',
    completionNote: 'Dua belas grating besi diganti komposit; material datang terlambat dari pemasok.', verifiedAt: '2026-10-21T08:45:00', verifiedBy: 'Fajar Nugroho',
    history: hist({ by: 'Fajar Nugroho', pic: 'Rizki Ramadhan', created: '2026-10-12T09:00:00', start: '2026-10-13T08:00:00', submit: '2026-10-20T11:00:00', late: 2, verify: '2026-10-21T08:45:00' }),
  }),
  tl({
    no: 'TL-DRH-2026-0013', incidentNo: 'INS-DRH-2026-0022', action: 'Kawal kendaraan logistik dengan patroli BUJP di ruas rawan', pic: 'Agus Salim', tujuan: 'pencegahan', jenis: 'Patroli',
    createdBy: 'Fajar Nugroho', createdAt: '2026-10-23T14:00:00', dueAt: '2026-11-03T17:00:00', status: 'berjalan', expectedEvidence: 'Jadwal pengawalan dan log perjalanan 1 minggu',
    history: hist({ by: 'Fajar Nugroho', pic: 'Agus Salim', created: '2026-10-23T14:00:00', start: '2026-10-26T07:30:00' }),
  }),
  tl({
    no: 'TL-DRH-2026-0014', incidentNo: 'INS-DRH-2026-0025', action: 'Pasang CCTV yang mengarah ke laydown area', pic: 'Rizki Ramadhan', tujuan: 'pencegahan', jenis: 'Teknologi/CCTV',
    createdBy: 'Fajar Nugroho', createdAt: '2026-10-01T09:00:00', dueAt: '2026-10-30T17:00:00', status: 'menunggu-pemeriksaan', expectedEvidence: 'Foto CCTV terpasang dan tangkapan layar rekaman',
    evidence: filesAt('2026-10-27T10:40:00', ['cctv-laydown.jpg', 2150], ['rekaman-laydown.png', 760]), submittedAt: '2026-10-27T11:00:00',
    completionNote: 'Dua kamera terpasang di tiang sudut laydown area, rekaman masuk ke NVR pos utama.',
    history: hist({ by: 'Fajar Nugroho', pic: 'Rizki Ramadhan', created: '2026-10-01T09:00:00', start: '2026-10-05T08:00:00', submit: '2026-10-27T11:00:00' }),
  }),
  // PT Bara Jambi Energi · WK Bara Timur · PIC insiden Lestari Handayani
  tl({
    no: 'TL-BJE-2026-0021', incidentNo: 'INS-BJE-2026-0013', action: 'Tambah pos jaga sementara di simpang jalan logistik', pic: 'Yusuf Hidayat', tujuan: 'pencegahan',
    createdBy: 'Lestari Handayani', createdAt: '2026-09-21T10:00:00', dueAt: '2026-10-02T17:00:00', status: 'selesai', expectedEvidence: 'Foto pos jaga dan jadwal jaga',
    evidence: filesAt('2026-10-01T15:20:00', ['pos-jaga-simpang.jpg', 1900], ['jadwal-jaga.pdf', 220]), submittedAt: '2026-10-01T15:30:00', finishedAt: '2026-10-01T15:30:00',
    completionNote: 'Pos jaga sementara berdiri dan dijaga dua regu bergantian.', verifiedAt: '2026-10-02T09:15:00', verifiedBy: 'Lestari Handayani',
    history: hist({ by: 'Lestari Handayani', pic: 'Yusuf Hidayat', created: '2026-09-21T10:00:00', start: '2026-09-22T08:00:00', submit: '2026-10-01T15:30:00', verify: '2026-10-02T09:15:00' }),
  }),
  tl({
    no: 'TL-BJE-2026-0022', incidentNo: 'INS-BJE-2026-0015', action: 'Tutup lubang sumur tua dengan pelat beton', pic: 'Maya Sari', jenis: 'Perbaikan aset',
    createdBy: 'Lestari Handayani', createdAt: '2026-10-08T09:00:00', dueAt: '2026-10-15T17:00:00', status: 'selesai', expectedEvidence: 'Foto pelat beton terpasang',
    evidence: filesAt('2026-10-19T13:00:00', ['pelat-sumur-tua.jpg', 2400]), submittedAt: '2026-10-19T13:30:00', finishedAt: '2026-10-19T13:30:00',
    completionNote: 'Tiga lubang sumur tua ditutup pelat beton; alat berat sempat tertahan hujan.', verifiedAt: '2026-10-20T10:00:00', verifiedBy: 'Lestari Handayani',
    history: hist({ by: 'Lestari Handayani', pic: 'Maya Sari', created: '2026-10-08T09:00:00', start: '2026-10-09T08:00:00', submit: '2026-10-19T13:30:00', late: 2, verify: '2026-10-20T10:00:00' }),
  }),
  tl({
    no: 'TL-BJE-2026-0023', incidentNo: 'INS-BJE-2026-0006', action: 'Perbaiki pagar area sumur yang dirusak dengan panel beton', pic: 'Yusuf Hidayat', jenis: 'Perbaikan aset',
    createdBy: 'Lestari Handayani', createdAt: '2026-10-14T09:00:00', dueAt: '2026-10-30T17:00:00', status: 'berjalan', expectedEvidence: 'Foto pagar setelah diperbaiki',
    history: hist({ by: 'Lestari Handayani', pic: 'Yusuf Hidayat', created: '2026-10-14T09:00:00', start: '2026-10-15T08:00:00' }),
  }),
  tl({
    no: 'TL-BJE-2026-0024', incidentNo: 'INS-BJE-2026-0013', action: 'Sosialisasi keamanan jalur logistik ke tiga desa sekitar', pic: 'Maya Sari', tujuan: 'pencegahan', jenis: 'Lainnya',
    createdBy: 'Lestari Handayani', createdAt: '2026-09-22T09:00:00', dueAt: '2026-11-06T17:00:00', status: 'menunggu-pemeriksaan', expectedEvidence: 'Daftar hadir dan foto kegiatan',
    evidence: filesAt('2026-10-26T14:00:00', ['daftar-hadir-sosialisasi.pdf', 310], ['foto-sosialisasi.jpg', 1750]), submittedAt: '2026-10-26T14:30:00',
    completionNote: 'Sosialisasi di tiga desa selesai, dihadiri 64 warga dan perangkat desa.',
    history: hist({ by: 'Lestari Handayani', pic: 'Maya Sari', created: '2026-09-22T09:00:00', start: '2026-09-28T08:00:00', submit: '2026-10-26T14:30:00' }),
  }),
];

export function seedFollowUps(): FollowUp[] {
  return [
    {
      no: 'TL-SEN-2026-0034', incidentNo: 'INS-SEN-2026-0007', action: 'Pasang lampu sorot di gerbang ADR-07',
      pic: 'Rudi Hartono', dueAt: '2026-11-03T17:00:00', status: 'dikembalikan', source: 'manual', createdBy: 'Andi Pratama', tujuan: 'pencegahan', jenis: 'Pengamanan fisik',
      createdAt: '2026-10-28T16:05:00', expectedEvidence: 'Foto lampu menyala malam hari',
      evidence: [{ name: 'lampu-sorot-gerbang.jpg', sizeKb: 2310 }], notes: [],
      submittedAt: '2026-10-29T10:30:00', completionNote: 'Lampu sorot terpasang di gerbang.',
      returnReason: 'Foto belum menunjukkan lampu menyala malam hari.', returnedAt: '2026-10-29T15:00:00', returnedBy: 'Andi Pratama',
      history: [
        { at: '2026-10-28T16:05:00', by: 'Andi Pratama', text: 'Membuat tindak lanjut dan menugaskan ke Rudi Hartono.' },
        { at: '2026-10-29T10:30:00', by: 'Rudi Hartono', text: 'Mengajukan selesai.' },
        { at: '2026-10-29T15:00:00', by: 'Andi Pratama', text: 'Mengembalikan: Foto belum menunjukkan lampu menyala malam hari.' },
      ],
    },
    {
      no: 'TL-SEN-2026-0039', incidentNo: 'INS-SEN-2026-0007', action: 'Pasang gembok anti potong di panel ADR-07',
      pic: 'Dedi Kurniawan', dueAt: '2026-11-05T17:00:00', status: 'menunggu-pemeriksaan', source: 'manual', createdBy: 'Andi Pratama', tujuan: 'pencegahan', jenis: 'Pengamanan fisik',
      createdAt: '2026-10-29T09:00:00', expectedEvidence: 'Foto gembok terpasang',
      evidence: [{ name: 'gembok-panel-adr07.jpg', sizeKb: 1900 }], notes: [], submittedAt: '2026-11-04T10:00:00', completionNote: 'Gembok anti potong terpasang di panel.',
      history: [
        { at: '2026-10-29T09:00:00', by: 'Andi Pratama', text: 'Membuat tindak lanjut dan menugaskan ke Dedi Kurniawan.' },
        { at: '2026-11-04T10:00:00', by: 'Dedi Kurniawan', text: 'Mengajukan selesai.' },
      ],
    },
    {
      no: 'TL-SEN-2026-0041', incidentNo: 'INS-SEN-2026-0007', action: 'Perbaiki pagar sisi panel ADR-07 dengan panel beton',
      pic: 'Andi Pratama', dueAt: '2026-11-06T17:00:00', status: 'belum-dimulai', source: 'manual', createdBy: 'Andi Pratama', tujuan: 'pemulihan', jenis: 'Perbaikan aset',
      createdAt: '2026-10-30T16:05:00', expectedEvidence: 'Foto pagar setelah diperbaiki',
      evidence: [], notes: [],
      history: [{ at: '2026-10-30T16:05:00', by: 'Andi Pratama', text: 'Membuat tindak lanjut dan menugaskan ke Andi Pratama.' }],
    },
    // Data tambahan modul Tindak Lanjut (artifact TLJ-01: T11, T11b, T21, T22, T35): organisasi yang sama, sumber insiden, kerawanan, dan arahan SKK.
    ...EXTRA,
    ...OTHER_KKKS,
  ];
}
