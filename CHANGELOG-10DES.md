# CHANGELOG 10 Des 2026 · Adjustment perisaidemo ke PRD 8–10 Des

Sumber: INS-09 (v0.5), TLJ-01 (v1.5), INS-10 (v1.2), KIN-02 (v0.1), prompt "Adjustment perisaidemo ke PRD baru 8–10 Des 2026". Inventaris awal: `GAP-10DES.md`. PRD tersimpan di `docs/prd-10des/`. Asumsi: ASSUMPTIONS A173–A231. Belum di-push atau di-deploy.

## P0 · Keparahan PTK dan Keadaan (INS-09) — selesai, sebagian kecil dicatat

- `lib/severity.ts`: `saranKeparahan` (Tabel F-1: Keselamatan & kesehatan, Kerugian USD, Reputasi/Perhatian media, Lingkungan/Tumpahan; level tertinggi; operasi dan Data dan informasi tidak menyumbang; kurs contoh Rp16.000), `saranKeadaan` (Tabel R-1, satu pemicu cukup, Kosong / Belum bisa disarankan), `teksSaranKeadaan` (Tabel U-1 persis), batas lapor 6/24 jam, jadwal update 12/12/6 jam. 17 tes di `severity.test.ts`.
- Model: insiden punya `keadaan`, `keadaanSaran`, `keadaanAlasan`, `keadaanMulai`, `keadaanBerakhir`, `keadaanKeteranganAkhir`, `updateBerikutnya`, `kursUsd`, `batasLaporJam`, `matriksVersi`; detail punya `evakuasi`, `tumpahan`, `sistem`, `korbanLuar`; Perhatian media memakai sumbu lama "ling".
- Form langkah 2 (desktop + mobile): chip Perhatian media + 6 opsi, Evakuasi personel, Tumpahan (Pencurian Minyak/Sabotase/Perusakan Material), dua isian Data dan informasi, checkbox "Di luar kemampuan KKKS menanggulangi", kartu keparahan dengan alasan PTK, kartu Keadaan (saran + U-1, pilih lain, alasan wajib bila lebih rendah/kosong, jam wajib bila ada keadaan), banner hanya Darurat/Krisis, teks bantuan dinamis dan placeholder Penanganan awal dua varian. Lapor cepat memakai fungsi yang sama.
- Ringkasan (desktop + mobile) dan modal Ajukan: Keparahan, Keadaan, isian baru, tag "Dalam WK …"/"Di luar cakupan WK"; tanpa teks jalur cepat/"SKK sudah diberi tahu".
- Jalur cepat dihapus: SKK tidak melihat insiden Menunggu pemeriksaan di daftar, detail (tautan langsung), lonceng, pintasan. Setujui: Darurat/Krisis → lonceng SKK + Riwayat "SKK Migas diberi tahu: keadaan …"; Mendesak hanya dashboard.
- Review Pejabat: field Keadaan (pelapor + saran, "Beda dari saran" + alasan, ubah dengan alasan); teks keparahan memakai alasan PTK.
- Detail PIC (desktop + mobile, urutan MP2): kartu Keadaan (pemicu, Tiap 12/6 jam, Update berikutnya, status SKK), Ubah keadaan (pilihan berdeskripsi, "· saat ini", alasan; naik ke D/K → SKK diberi tahu), Akhiri keadaan ("Keadaan sudah terkendali?", waktu tidak sebelum dimulai/setelah sekarang, keterangan). Catatan penanganan = update keadaan. Lonceng PIC "Perbarui keadaan" bila jadwal lewat. Kartu Keadaan juga tampil (hanya baca) untuk Pejabat dan SKK.
- Perbarui dampak: isian baru 2 kolom, "Berubah"/"Sebelumnya: …" hanya pada isian berubah, saran keadaan naik → "Pakai {X} · SKK langsung diberi tahu" / "Tetap … · alasan wajib", pemicu hilang → info, "Keadaan tidak ikut berubah"; tanpa notifikasi SKK berbasis keparahan.
- Penutupan: keadaan aktif → isian wajib "Keadaan … berakhir pada" (bawaan waktu operasi pulih) + Keterangan, keadaan diakhiri saat penutupan diajukan; sudah berakhir → satu baris. Baris Keadaan di Hasil penanganan dan dialog Tutup.
- Daftar: kolom Keadaan sebelum Keparahan, filter Keadaan (desktop + mobile, di atas Keparahan), filter dari URL (`?keadaan=&keparahan=&status=&kategori=&wk=&q=`), tag Keadaan sebelum Keparahan di mobile; pintasan SKK Darurat & Krisis · Mendesak · Dieskalasi.
- Detail: tile Evakuasi, Tumpahan, Perhatian media; Pemicu keadaan; isian data hanya bila terdampak.
- Email (`/dev/email`): EI.2 "Insiden berkeadaan Darurat", EI.21/22/23 baru, EI.3/4/10 dihapus, tanpa "jalur cepat".
- Data contoh P0-11 (0007/0009 Mendesak, 0005 Rendah dipilih pelapor, 0013/0014 Darurat); store v10.
- Sebagian: tabel "Perubahan dari laporan" khusus (FR-INS-254) diwujudkan sebagai baris di kartu Hasil penanganan; Pilih lokasi tidak diubah (sudah punya tag WK); koreksi data setelah ditutup masih 1 isian (Kerugian final), belum dropdown 6 pilihan (FR-INS-258); FR-INS-283/284 tidak diubah.

## P1 · Tindak lanjut (TLJ-01 v1.5) — selesai, sebagian kecil dicatat

Dikerjakan di branch `p1-tlj01` lalu digabung. Lihat `docs/prd-10des/notes-P1.md` untuk rincian. Ringkas: Papan dihapus; pintasan diingat; strip ringkasan sama dengan baris tabel; filter + cari di URL; kolom FR-TL-14; Unduh Excel (.xlsx tanpa dependensi, `lib/xlsx.ts`); `DeadlineMarker` dua kepadatan ("Terlambat {n} hari", K5); satu dialog Buat tindak lanjut dengan Tujuan; Diperiksa sendiri lewat pemeriksaan; perpanjangan tenggat (tenggat awal dipakai % tepat waktu); detail dengan tab Riwayat; pemeriksaan satu halaman; SKK hanya baca di semua status TL insiden (K1); mobile Detail/Pengerjaan/Pemeriksaan/Perpanjangan; Tugas saya + lonceng TL. Dilewati: ambil alih/PIC nonaktif, pemberi tugas berpindah otomatis.

## P2 · Dashboard insiden (INS-10) — selesai untuk kriteria terima, beberapa butir sebagian

Dikerjakan di branch `p2-ins10` lalu digabung. Asumsi A218–A231. Rincian di `docs/prd-10des/notes-P2.md`.

- Warna status WK dari Keadaan (Tabel W-1): Merah Krisis/Darurat, Kuning Waspada (Mendesak aktif, lewat tenggat, kejadian/kerawanan baru dalam N hari dari Konfigurasi "Jendela status Waspada"), Hijau Normal, Abu-abu Belum ada data; selalu berlabel; kartu wilayah = status terburuk + "n WK: …" + ▲▼ 30 hari; lingkaran angka per WK di zoom wilayah berwarna status; panel Ringkasan menulis "{warna} sejak {tgl} · n hari".
- Kepala peta "Status WK: n Krisis/Darurat · n Waspada · n Normal · n Belum ada data" untuk cakupan yang dilihat; filter Status WK (dropdown + chip).
- 6 wilayah Tabel P-1, "Pusat" → "Kantor Pusat"; `?zoom=` menerima kls dan pml.
- KPI SKK 5 (Insiden, Kerawanan, Kerugian (USD), Upaya digagalkan, KKKS mengirim laporan), KKKS 4; angka bisa diklik ke Daftar.
- K7: "Tinggi & Kritis" → "Darurat & Krisis" (keadaan aktif) di logika dashboard, Tabel insiden (kolom, popover, CSV), PDF statis, analitik lama.
- Perlu perhatian: 4 jenis berurutan, maks. 5 per jenis + "dan n lainnya", kartu digulir; klik insiden → Detail, "lainnya" → Daftar tersaring, berulang → Upaya & mitigasi.
- Upaya & mitigasi (pengganti Prestasi pengamanan): TL Pencegahan (isian Tujuan P1), Personel TNI/Polri, Upaya digagalkan; rincian maks. 5; per wilayah; banner insiden berulang tanpa pencegahan dengan "Lihat insidennya" dan (KKKS) "Buat tindak lanjut pencegahan" → `/tindak-lanjut/baru?insiden=…&tujuan=pencegahan`.
- Semua tautan ke Daftar insiden membawa periode, WK sesuai zoom/KKKS/Status WK, kategori, level + hal yang diklik (FR-ANI-99); tautan Tabel insiden memakai parameter Daftar yang baru.
- Unduh: Excel 9 sheet (SKK) / 7 sheet (KKKS) dari data terfilter dan zoom; PDF 5 halaman dari snapshot yang sama; tanpa nama pengunduh; menu menulis "Mengikuti filter aktif: …".
- "Data per {tanggal jam} WIB" di subjudul; periode bawaan Tahun berjalan; catatan kaki tanpa kata "demo"; label "Dibuat AI" dihapus dari penanda tren.
- Generator: `scripts/dashboard-ins10.mjs` (patch logika, impor, komponen tulisan tangan ActionList/Prestasi/KpiRow/HandlingStatus, patch PDF), didaftarkan di `scripts/dc-to-tsx.mjs`.

Status per butir:

| Butir | Status | Catatan |
|---|---|---|
| Warna status WK W-1, wilayah terburuk, jumlah per status, sejak, ▲▼ | Selesai | strip 30 hari belum |
| 0013 Merah + teratas di Perlu perhatian; akhiri keadaan → turun tanpa reload | Selesai | e2e |
| Jendela Waspada dari Konfigurasi (30 → 14) | Selesai | e2e (WK Sengkang) |
| K7 Darurat & Krisis + klik ke Daftar | Selesai | |
| 6 wilayah, Kantor Pusat, zoom 6 kunci | Selesai | |
| Perlu perhatian 4 jenis, maks. 5 + gulir | Selesai | |
| Upaya & mitigasi 3 kartu + banner + Buat TL pencegahan | Selesai | personel/surat contoh (P2-A6) |
| Mode kosong tanpa NaN/Infinity/–%, WK abu-abu | Selesai | |
| Isolasi KKKS (halaman, Excel, PDF) | Selesai | |
| Unduh Excel 9/7 sheet, PDF 5 hal. ikut filter/zoom | Selesai | PDF sederhana, chart Excel (FR-ANI-81) belum |
| Bar filter 3 kontrol (Jenis · Lokasi bertingkat · panel Filter) | Sebagian | dropdown lama + Status WK; Lokasi bertingkat dan panel belum |
| Periode 7 opsi PRD, Belum ada pembanding < 80% | Sebagian | bawaan Tahun berjalan saja (P2-A14) |
| Kategori 10 + Lainnya | Sebagian | di PDF/Excel; kartu dashboard tetap 6 teratas |
| Tren penanda ① tanpa AI | Sebagian | label AI dihapus; aturan ≥ 3 dan ≥ 25% belum |
| Lapisan aset FR-ANI-60/61 | Dilewati | bergantung PRF-02 |
| Temuan AI | Tetap tersembunyi | `SHOW_AI_FINDINGS=false` |

## P3 · Konfigurasi Insiden (KIN-02) — selesai, sebagian kecil dicatat

- Daftar › Insiden = 5 baris dengan satu nilai pendek; Admin KKKS melihat semuanya hanya baca dengan banner "Hanya Admin SKK yang bisa mengubah nilai ini."
- Setiap halaman: tab Pengaturan | Riwayat {n}, satu tombol Simpan (nonaktif bila tak berubah/galat), dialog yang menyebut bagian berubah dan kapan berlaku, toast "Perubahan disimpan. {aturan}.".
- Matriks keparahan: tabel level × aspek (Kerugian USD level 2–5 berformat ribuan, V-1 per isian + bar "n isian perlu diperbaiki"), pemetaan jawaban Keselamatan & kesehatan/Reputasi/Lingkungan bisa dipindah level inline, pemicu keadaan per jawaban dengan ringkasan per keadaan, teks kurs JISDOR, dasar perubahan ≥ 10 karakter, simpan = versi baru, draf terbuka dihitung ulang, insiden yang sudah diajukan tetap.
- Pemeriksaan laporan masuk (baru): batas lapor 6/24 jam, pengingat 1 jam, ganda 1.000 m ±6 jam, foto 6/72 jam/5 km.
- Waktu penanganan (menggantikan Tenggat): tenggat hari kerja Sangat rendah → Kritis (validasi urutan), update keadaan M/D/K, pengingat PIC, PIC grup, buka kembali (dialog menyebut insiden Ditutup yang berubah), sakelar Arahan SKK, jendela Waspada.
- Nilai dipakai: saran keparahan/keadaan, batas lapor ("Dilaporkan > n jam"), jadwal update, tenggat saat Setujui, deteksi ganda WhatsApp, buka kembali, tombol Beri arahan, jendela Waspada (Dashboard).
- Sebagian: Kategori & jenis serta Penyebab & faktor tetap daftar hanya baca.

## P4 · WhatsApp dan Asisten dokumen — P4-1 selesai, P4-2 sebagian (mock)

- K1–K3: pesan dari nomor organisasi ikut ditangkap (tetap kena Abaikan), nama pengirim = nama WhatsApp di simulasi.
- K5: baris "+{n} kabar lanjutan dari WhatsApp · terakhir {waktu}" di kartu Sumber WhatsApp; lampiran pesan tertaut tidak lagi masuk Lampiran insiden.
- K6: pratinjau lampiran di langkah 3 draf WhatsApp memakai panel pratinjau, bukan tab baru.
- Pagar Tautkan kemungkinan ganda: peringatan bila insiden terpilih berkeadaan Darurat/Krisis.
- P4-2 Asisten membaca dokumen (mock, desktop): PDF/DOCX ≤ 10 MB, maks. 3, jadi lampiran, progres baca, saran lewat kartu yang sama, kasus tepi dari nama file; contoh di public/contoh/. Belum: sumber per kartu, nilai berdampingan, Lapor cepat/mobile (A217). WA-10des.md tidak tersedia: hanya teks prompt.

## Selisih PRD vs board / antar-sumber yang ditemukan

- Board desain (Desain v2, Tindak Lanjut) tidak terbaca dari sesi ini; selisih dicek dari PRD dan prompt saja (A173).
- INS-09 FR-INS-287 vs TLJ-01 A-6: diputus K1 (SKK melihat TL insiden di semua status).
- TLJ-01 SK-01 memakai TL-0041 (PIC Rudi) vs seed desain TL-0041 (PIC Andi): diputus K6; SK-01 menghasilkan TL baru.
- TLJ-01 §1 masih menulis SKK hanya melihat TL final, bertentangan dengan A-6/FR-TL-16.
- TLJ-01 SK-07 menyebut "Andalas Selatan"; data demo memakai WK Andalas Darat dan WK Batu Ampar.
- Board Dashboard `kpi5` tidak memuat "Darurat & Krisis", sedangkan prompt K7 meminta penggantian "di mana pun" (lihat P2-A10).
- Board Dashboard: lingkaran angka per lokasi berwarna status, tetapi titik insiden di zoom WK tetap warna level (FR-ANI-90); legenda FR-ANI-93 menyebut merah–kuning–hijau hanya untuk status WK. Prototype mengikuti FR-ANI-90.
- FR-ANI-96 tombol SKK "Buka insiden terbaru" vs prompt P2 "Buat tindak lanjut pencegahan": prototype memakai FR (SKK hanya membuka, KKKS membuat).
- Board `STW` dan contoh "sejak" adalah angka tetap; prototype menghitungnya dari data (P2-A4).
- FR-ANI-44: radius/jendela "diatur di Konfigurasi", tetapi KIN-02 belum punya isiannya.
- INS-09 FR-INS-271 masih menyebut KPI "Darurat & Krisis" di Dashboard, sedangkan INS-10 FR-ANI-50 tidak punya KPI itu (A227).
- KIN-02 belum punya isian radius/jendela "insiden berulang" yang diminta INS-10 FR-ANI-44.
- MoM 4 Des (hapus "Status saat melapor") vs INS-09 FR-INS-286: diikuti INS-09 (K3), pertanyaan terbuka untuk PM.

## Hasil pemeriksaan

Pada hasil gabungan P0–P4 (branch demo-e2e-4des):

- tsc -b --noEmit: bersih. eslint src: bersih. vite build: berhasil.
- Unit test: 76 file, 678/678 lulus (termasuk severity.test.ts 17 tes, konfigurasi.test.tsx 11 tes, ins10.test.ts 9 tes; tes lama yang memuat aturan jalur cepat/keparahan lama diperbarui, bukan dihapus).
- E2E (dev server localhost:5173, console bersih): e2e/keadaan-p0.e2e.mjs (kriteria terima P0), e2e/tlj01.e2e.mjs (SK-01..SK-09 + kriteria P1), e2e/dashboard-ins10.e2e.mjs (kriteria P2), e2e/asisten-dokumen.e2e.mjs (P4-2), e2e/lapor-cepat-asisten.e2e.mjs (regresi). Kriteria P3 diuji di konfigurasi.test.tsx (SK-20..SK-23).
- Teks jalur cepat, Lingkungan pengamanan, Sangat tinggi, dan Tinggi & Kritis tidak ada lagi di teks UI src/ (hanya di komentar kode).
- Screenshot di e2e/out/: keadaan-p0-*.png, tlj01-sk-*.png, dashboard-ins10-*.png, asisten-dokumen.png.
