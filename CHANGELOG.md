# Changelog

## 10 Des 2026 · Adjustment ke PRD baru 8–10 Des (INS-09, TLJ-01, INS-10, KIN-02, WhatsApp)

- Keparahan PTK + Keadaan, jalur cepat dihapus, Tindak lanjut TLJ-01 v1.5, Dashboard INS-10, Konfigurasi Insiden 5 halaman, WhatsApp 10 Des. Rincian lengkap: CHANGELOG-10DES.md; asumsi A173–A231; inventaris GAP-10DES.md.

## 3 Des 2026 · Asisten Lapor cepat membaca cerita dengan benar

- Satu pengurai cerita untuk form web dan Lapor cepat (`services/mock/ceritaParser.ts`): kategori sesuai P0-5 ("dipotong" + kabel = Pencurian), judul tanpa "Kejadian", waktu dari ungkapan seperti "jam 1 malam tadi", kerugian dan durasi operasi.
- Lapor cepat: waktu dari cerita bertanda "Dari cerita · Perlu dicek"; Asisten tidak menanyakan isian yang sudah terjawab, pertanyaan pertama titik lokasi; ringkasan "Saya isi:" menunjukkan waktu, operasi, kerugian, penanganan, status.
- Tombol Demo tidak lagi menutupi thumbnail di layar Cerita.
- Tes: `ceritaParser.test.ts` (6 cerita contoh), `node e2e/lapor-cepat-asisten.e2e.mjs`. Lihat ASSUMPTIONS A168–A172.

## 3 Des 2026 · Perbaikan hasil gladi demo weekly (A–H)

- Tangani insiden: modal "Ajukan penutupan?" dengan Disetujui oleh; 6 isian wajib (Hasil pengamanan dan Penjelasan penyebab ikut dihitung); kelompok Dampak akhir di Bagian 2 menggantikan Perbarui dampak, keparahan dihitung ulang saat disimpan; saran pemeriksa yang dijadikan TL tersimpan; Rapikan dengan AI lebih kuat.
- Detail Menunggu penutupan dan Ditutup: kartu Data penutupan sama untuk semua peran (Hasil pengamanan, Proses hukum + LP, Dampak akhir); kabupaten dari titik peta; daftar TL berjalan setelah ditutup.
- Notifikasi SKK untuk laporan Tinggi/Kritis yang diajukan dan kenaikan level; Tugas saya "dari" Pejabat penyetuju/PIC; label kerugian Belum diketahui vs Belum diisi.
- Dashboard Mulai kosong: kerawanan dari store, tanpa Lokasi berulang 1 insiden, kerugian Rp18,5 jt, median sama dengan layar Pejabat; panel Bahan pertimbangan dan Kondisi sekitar disembunyikan.
- Jam demo bersama yang maju per aksi (jam kerja), Mulai kosong mulai 3 Des 07:00.
- Asisten: hitungan = validasi, saran foto per kategori, durasi video dari metadata. Pratinjau berkas (FileViewer) untuk lampiran, bukti TL, dan bukti penutupan.
- E2E: `node e2e/gladi-weekly.spec.ts`. Lihat ASSUMPTIONS A153–A165.

## 3 Des 2026 · Penanda di menu peran + perbaikan kecil demo

- Menu peran: rata kiri, berkelompok KKKS / SKK Migas, avatar inisial, nama, jabatan, ✓ peran aktif, badge jumlah Tugas saya tiap peran.
- Penanda "Berikutnya" + keterangan (mis. "Periksa INS-SEN-2026-0042") untuk peran yang bertindak berikutnya pada insiden yang sedang/terakhir dibuka; Hendra bertag "Diberi tahu" untuk Tinggi/Kritis yang belum diperiksa.
- Ganti peran ke peran tanpa akses → Tugas saya, bukan halaman tanpa akses.
- Perbaikan: menu peran solid di atas konten di semua lebar (≤ 900 px tidak lagi tembus pandang).
- Perbaikan: setelah pindah halaman fokus ke judul; tooltip hanya terbuka karena hover atau fokus keyboard, tertutup saat mouse keluar dan Escape.
- Ringkasan langkah 4: peta kecil dengan pin titik laporan dan batas WK; klik → langkah Waktu & lokasi.
- E2E: `node e2e/menu-peran.spec.ts`. Lihat ASSUMPTIONS A148–A152.

## 3 Des 2026 · Keparahan bisa diubah pelapor

- Kartu "Seberapa parah?" (desktop dan mobile): tombol "Pilih level lain" membuka 5 level, chip saran bertanda "· saran". Bila level berbeda dari saran: tag "Dipilih pelapor", "Saran sistem: {x}", alasan wajib minimal 10 karakter. Perbaikan: tombol pemilih sebelumnya tersembunyi oleh CSS lama, dan titik "·" nyasar sebelum "Otomatis" dihapus.
- Notifikasi SKK memakai level tertinggi di antara saran dan pilihan pelapor (usulan PM).
- Ringkasan, modal Ajukan, Detail, Periksa Pejabat, dialog Setujui, dan Riwayat menampilkan pilihan pelapor, saran sistem, dan alasan. Simpan draf menyimpan pilihan dan alasan.
- Asisten menjawab pertanyaan pelapor sebagai bantuan pengisian (dampak, keparahan, kerugian, lokasi), tidak lagi menjawab "Saya belum menemukan isian baru".
- E2E: `node e2e/keparahan-pelapor.spec.ts`. Lihat ASSUMPTIONS A142–A147.

## 3 Des 2026 · SKK melihat tindak lanjut insiden yang belum final (revisi D16 Insiden)

- SKK bisa membuka tindak lanjut insiden yang sudah disetujui walau belum final, hanya baca, tanpa halaman buntu "belum tersedia". Draf bukti tidak tampil; bukti yang diajukan bertag "Belum diperiksa PIC insiden". Tindak lanjut kerawanan tetap aturan lama. Lihat ASSUMPTIONS A141.

## 3 Des 2026 (lanjutan) · Rincian Prestasi, Data demo, Detail Ditutup semua peran

- Prestasi pengamanan: tiga kotak angka bisa diklik; rincian di bawahnya berisi 5 laporan terbaru sesuai cakupan peta (nasional, wilayah, atau WK KKKS), chip status proses hukum di tingkat nasional SKK, klik baris membuka Detail.
- Data demo di menu peran: Data contoh atau Mulai kosong (dengan konfirmasi), juga lewat `?demo=kosong` / `?demo=contoh`. Semua halaman tampil kosong tanpa NaN/Infinity; laporan pertama yang disetujui langsung jadi angka 1 di dashboard, dan setelah ditutup dengan Hasil pengamanan masuk ke Prestasi.
- Detail insiden Ditutup sama untuk Pelapor, Pejabat, PIC, SKK, dan pengguna WK lain: Hasil penanganan, Tindak lanjut, Isi laporan; kartu Insiden ditutup. Perbarui proses hukum untuk Pejabat dan PIC (tercatat di Riwayat, status tetap Ditutup).
- Seed insiden Ditutup dirapikan: riwayat lengkap, tanggal urut, isi laporan awal, kategori ADJ2-01, tanggal tindak lanjut.
- E2E: `node e2e/prestasi-kosong.e2e.mjs`, `node e2e/ditutup-semua-peran.spec.ts`. Lihat ASSUMPTIONS A130–A140.

## 3 Des 2026 · Demo end-to-end Insiden (INS-ADJ2, weekly 4 Des)

- Dashboard insiden membaca data yang sama dengan Daftar: laporan yang disetujui langsung menambah angka, peta, jenis terbanyak, tren, status penanganan, dan tabel; Menunggu pemeriksaan hanya masuk "laporan belum diperiksa · belum masuk angka". Periode 1 Jan – 3 Des 2026, tren Jan–Des. Temuan AI dan Perlu tindakan dihitung dari data. Badge Baru dan tombol "Lihat di dashboard" dari Detail.
- Lonceng notifikasi: Pengawas SKK menerima insiden Tinggi/Kritis yang disetujui; PIC menerima pengingat perkembangan.
- 11 kategori ADJ2-01 (urut abjad, Lainnya terakhir) dengan jenis Pencurian Minyak, Penyanderaan, Trespassing di semua form, filter, konfigurasi, dashboard, seed, dan Asisten.
- Teks AI Copilot → Asisten PERISAI.
- Dilaporkan oleh, Status saat melapor, Alasan terlambat lapor + tag Dilaporkan > 24 jam, Hasil tindakan sebelumnya, email EI19, deskripsi Kerawanan baru.
- Saran Asisten satu per satu (Saran i dari N, baris ringkas + Batalkan).
- Banner kemungkinan ganda: Setujui tetap aktif, hanya Gabung dan Batalkan laporan; hasil gabung di Detail tujuan dan sumber.
- Draf WhatsApp: Apa yang terjadi? berisi ringkasan kronologi AI, Bandingkan dengan pesan asli.
- Perbaikan: Ajukan form tidak lagi tertahan dialog Tinggalkan halaman; Ajukan penutupan dari data contoh; total kerugian Tabel insiden.
- Store demo di `perisai-insiden-demo/insiden/v3` (data lama tidak dibawa). E2E `node e2e/demo-e2e.spec.mjs`. Lihat ASSUMPTIONS A112–A129 dan TRACEABILITY.

## 1 Des 2026 · INS-08 Lapor cepat (prototype UI)

- Rute baru `/insiden/lapor-cepat` (panduan 3 layar, Kamera, Cerita bersama Asisten PERISAI), hanya mobile; layar ≥ 768 px dialihkan ke form langkah 1 dengan banner (LC7). Sheet Buat laporan di daftar mobile: Lapor cepat atau Isi form (LC0).
- Media hanya di memori sampai terunggah: kompres video dengan progres, unggah, Menunggu sinyal (diulang otomatis dari awal), Gagal + Coba lagi, video > 10 MB tidak diunggah. Batas 10 file dan 3 video di kamera.
- Cek waktu/lokasi foto dari metadata (exifr untuk file sungguhan): Tag caution di Lampiran dan Ringkasan, "{n} foto akan ditandai untuk pemeriksa", "{n} lampiran perlu dicek" + pembanding di Periksa laporan (Pejabat Berwenang).
- Lampiran form (mobile dan desktop) menerima video; teks batas 10 MB per file setelah dikompres; panel AI Lampiran desktop menjadi Asisten PERISAI yang tidak membaca isi gambar.
- Ringkasan draf Lapor cepat: tag AI / Dari foto / Perlu dicek, tombol AI, Ajukan nonaktif selama unggahan belum selesai/gagal, draf otomatis bila Ajukan gagal. Draf Lapor cepat dibuka di Ringkasan.
- Kamera sungguhan: pratinjau kamera HP/laptop, potret dan rekam video asli, ganti kamera, flash (torch). Izin ditolak → layar LC1b. Demo › Kamera contoh memakai media contoh bermetadata.
- Panel Demo: Offline, AI tidak tersedia, Ajukan gagal, Simpan draf gagal, Unggahan gagal, Kamera contoh, Reset panduan, Isi media contoh.
- Tes: 22 unit (`src/features/insiden/lapor-cepat/logic/logic.test.ts`), e2e `node e2e/lapor-cepat.e2e.mjs` (SK-150..158). Lihat TRACEABILITY dan ASSUMPTIONS A94–A110.

## 27 Nov 2026 · Pembanding Semua waktu ikut periode

- Periode bawaan **Semua waktu** (1 Jan – 30 Jun 2026) kini dibandingkan dengan "vs 1 Jan–30 Jun 2025", bukan "vs Sem. I 2025", di kartu angka, kalimat Temuan AI, dan catatan Jenis terbanyak. Laporan PDF Semester I 2026 tetap membandingkan dengan Semester I 2025.

## 26 Nov 2026 (malam) · Tabel insiden: susunan Baris · Kolom · Nilai (TD0–TD20), angka per bulan satu sumber

- Kontrol "› Rincian" diganti chip **Baris** (maks. 3, pemisah ›), **Kolom** (maks. 2, pemisah ×), dan **Nilai** (hanya saat Kolom terisi). Klik chip = ganti dimensi, × = hapus (chip Baris terakhir tidak bisa dihapus), **+ Tambah** = menu "Rincikan baris menurut" / "Jadikan kolom" / "Pecah kolom menurut". Satu dimensi tidak bisa dipakai dua kali.
- Baris bertingkat juga tanpa Kolom (TD18): baris induk abu-abu = subtotal 7 ukuran, − / +, "{n} {dimensi}", rincian menjorok 28 px per tingkat, "Buka semua · Lipat semua". Kolom 2 tingkat (TD19): header 2 baris, satu kolom Total, garis di awal tiap grup kolom, kolom nama menempel saat digulir.
- Popover sel di tingkat mana pun membawa semua filter sel; setelah Rincikan tabel kembali ke satu Baris. × Reset mengosongkan Baris tambahan, Kolom, dan status lipat. URL: `baris`, `kolom`, `nilai`, `lipat` (+ jejak); param lama `rincian`/`kelompok` dihapus.
- Angka per bulan satu sumber: kartu angka, Tren per bulan, Insiden dan kerawanan, Jenis terbanyak, Status penanganan, dan Tabel insiden dihitung dari insiden yang sama lewat `src/analytics/incAgg.ts`. Seed: bulan kejadian 4 insiden KKKS dipindah supaya sebaran KKKS = 3, 4, 3, 5, 5, 4 (sebelumnya tabel 4, 2, 3, 3, 6, 6). Lihat DEVIATIONS D-TD13.
- Tes: unit pohon baris 1–3 tingkat, kolom 1–2 tingkat, batas maks., dimensi ganda, filter popover baris anak, total per bulan = Tren (SKK/KKKS, dengan/tanpa filter); e2e `node e2e/tabel-drill.e2e.mjs` menambah TD9–TD11, TD17–TD20.

## 26 Nov 2026 · Tabel insiden: pivot 2 tingkat (TD9–TD16)

- Bar kontrol Tabel insiden kini **Baris**, **› Rincian**, **Kolom**, **Nilai** (komponen TabelDrill terbaru). Kolom mengubah tabel jadi pivot satu nilai (Insiden, Kerugian, Tinggi & Kritis, Meninggal, Luka, Masih terbuka) dengan kolom Total dan baris Total; Kolom bisa Kategori dan Triwulan, Triwulan juga bisa jadi Baris atau Rincian.
- › Rincian (hanya bila Kolom terisi) membuat tabel 2 tingkat dalam satu kolom nama: baris grup abu-abu dengan angka tebal = subtotal, tombol − / +, teks "{n} {dimensi}"; rincian menjorok 28px; grup dengan lebih dari 10 rincian tertutup secara bawaan; "Buka semua · Tutup semua". Kolom nama tetap saat tabel digulir ke samping.
- Klik angka grup atau rincian membuka popover yang sama; Lihat insiden, Rincikan, dan Saring halaman membawa grup + rincian + kolom. Kolom, Rincian, dan Nilai tersimpan di URL (`kolom`, `rincian`, `nilai`).
- Perbaikan: klik di luar popover tidak lagi memicu galat console bila targetnya bukan elemen.
- Tes: 7 unit baru di `src/analytics/tabelDrill.test.ts` (subtotal = jumlah rincian, buka/tutup, popover rincian, TD14–TD16, URL); e2e `node e2e/tabel-drill.e2e.mjs` menambah TD14, TD15, TD16 dan uji sticky.

## 26 Nov 2026 · Dashboard: pembanding tahun lalu, kartu KKKS melapor, kolom Tabel insiden

- Pembanding "vs …" = periode yang sama tahun lalu, ikut tombol Periode: Semester I 2026 → "vs Sem. I 2025", Tahun berjalan → "vs 1 Jan–30 Jun 2025", Bulan ini → "vs Jun 2025", rentang lain digeser satu tahun. Berlaku di kartu KPI, kalimat Temuan AI (naik/turun % dihitung), tooltip dan catatan Jenis terbanyak. "Sem. II 2025" tidak dipakai lagi, termasuk di Laporan PDF dan contoh Excel (keduanya isi tetap Semester I 2026).
- Kartu KKKS melapor: sub-teks "mengirim laporan insiden atau kerawanan", tautan "Lihat per KKKS".
- Tabel insiden: kolom "Insiden (jumlah)" dan "Insiden (%)"; bar tipis pindah ke kolom Insiden (%) dengan panjang = porsi; catatan kaki "Insiden (%) = porsi dari n insiden di tampilan ini."

## 26 Nov 2026 · Responsif tablet dan mobile

- Shell semua halaman: tablet (768–1279 px) memakai rail ikon 72 px, mobile (< 768 px) tanpa sidebar; tombol menu di bar atas membuka laci navigasi 280 px (Esc, klik luar, dan pindah halaman menutupnya). Desktop tidak berubah.
- Konten: grid 12 kolom jadi satu kolom di mobile, KPI dashboard 2 kolom, filter dan toolbar boleh turun baris, tabel lebar (Tugas, Insiden, inbox WhatsApp, Tabel insiden) bergeser ke samping di dalam kartu, peta dashboard selebar layar dengan panel ringkasan di bawahnya, stepper Pengerjaan TL bersusun.
- Aturan di `src/styles/features/responsive.css`; titik henti mengikuti DS D11. Screenshot di `screenshots/responsif/`.
- e2e `tanya-data.e2e.mjs` sudah usang sejak Tanya data pindah ke dalam kartu (commit d293942), bukan karena perubahan ini.

## 26 Nov 2026 · Tabel insiden: tabel ringkasan + drill-down (TabelDrill)

- Kartu Tabel insiden 1:1 komponen TabelDrill (board TD1–TD8): satu tampilan = satu tingkat, breadcrumb + × Reset, Kelompokkan menurut (SKK 7 dimensi, KKKS 5), kolom Insiden (bar), %, Kerugian, Tinggi & Kritis, Meninggal, Luka, Masih terbuka; klik angka membuka popover Lihat n insiden / Rincikan menurut / Saring halaman; tingkat insiden 10 per halaman, klik baris membuka Detail.
- "Saring halaman" memasang filter halaman sungguhan; Unduh CSV mengunduh file; jejak drill di URL (`?tabel=…&lihat=…`), bertahan saat reload dan Back.
- Korban (Meninggal, Luka = jumlah orang; PIC menggantikan pelapor setelah Ditutup; Belum diketahui tidak dihitung) di `src/analytics/casualties.ts`; data korban demo di `src/data/dashboardIncidentMeta.ts`. Pivot sebelumnya dihapus.
- Tes: `src/analytics/tabelDrill.test.ts` (20 unit, termasuk Total = kartu angka), e2e `node e2e/tabel-drill.e2e.mjs`, screenshot per board di `screenshots/tabel-drill/`. Penyimpangan: DEVIATIONS D-TD1..D-TD9.

## 26 Nov 2026 · Nomor insiden demo tidak lagi dobel

- Area tambahan Batanghari (`jbi`, PT Bara Jambi Energi) memakai nomor INS-BJE-2026-0001..0004 yang sudah dipakai WK Bara Timur (`tjb`, KKKS yang sama). Nomor area tambahan kini melanjutkan nomor KKKS yang sudah ada (jbi = INS-BJE-2026-0007..0010), jadi tautan Detail dari Dashboard membuka insiden yang benar. Tes `src/data/dashboardExtra.test.ts` menjaga semua nomor unik.

## 26 Nov 2026 · Tabel insiden di Dashboard

- Kartu "Kategori × wilayah" di bawah Dashboard diganti **Tabel insiden** (board Dashboard dan Dashboard-Tabel, Desain v2): Baris [Kategori] › [+ Rincikan] dan Kolom [Wilayah] (SKK: Wilayah, KKKS, Wilayah kerja, Kategori, Level; KKKS: Wilayah kerja, Kategori, Level), Jumlah | Kerugian, sel berwarna tipis, baris dan kolom Total, kolom nama tetap saat digulir.
- Klik nama baris membuka rinciannya (atau daftar insiden bila tanpa rincian); klik angka menyaring insiden ke kolom itu (klik lagi melepas). Maksimal 5 insiden per kelompok + "Buka di daftar insiden"; baris insiden membuka Detail.
- Data mengikuti filter halaman (zoom, KKKS, level, kategori, Periode). Total tabel = KPI Insiden terverifikasi dan Kerugian. Penyimpangan di DEVIATIONS.md D-T1..D-T5.
- Tes: `src/features/dashboard/incidentTable.test.ts` (14 unit), e2e `node e2e/tabel-insiden.e2e.mjs`, screenshot di `screenshots/tabel-insiden/`.

## 25 Nov 2026 · Tanya data di Temuan AI

- Kolom "Tanya data" bisa diketik: saran saat fokus (↑/↓, Enter), "Dipahami sebagai" dengan chip yang bisa dihapus (debounce 250 ms), "Menghitung..." 500 ms, lalu jawaban di popover. Intent: saring, peringkat, banding, lokasi, tindakan; hasil 0, tidak dikenali, dan pembatasan peran KKKS.
- Jawaban dihitung dari data demo dengan aturan saring yang sama seperti dashboard (`src/ask/`); "Terapkan ke dashboard" memasang filter di bar filter, "Sorot di Tren" menyorot bulan, lokasi membuka peta. Bukan AI (dicatat di docs/dashboard/DEVIATIONS.md).
- Tes: 20 unit `parseQuery`, 10 unit `answer` (jumlah sama dengan kartu dashboard), e2e `node e2e/tanya-data.e2e.mjs`, screenshot di `screenshots/tanya-data/`.

## 25 Nov 2026 · Masukan PM setelah Iterasi 3

- Tampilan nasional kembali ke gaya lama: provinsi putih bergaris abu tipis di atas laut, tanpa bidang wilayah berwarna dan tanpa garis antarwilayah. Keterangan peta nasional ikut kembali ("Area panas di lokasi insiden. ..."). Hover provinsi menyorot tipis seluruh wilayah SKK-nya, chip wilayah tetap hanya saat hover.
- Tingkat wilayah dan WK tetap memakai lapisan Iterasi 3 (cakupan WK, batas WK, fasilitas, tombol Lapisan).
- Tombol periode ("Semester I 2026") bisa dibuka: Semester, Kuartal, Tahun. Data demo hanya Semester I 2026, jadi periode lain tampil tapi belum bisa dipilih ("Data demo hanya Semester I 2026").
- Klik titik insiden di peta atau baris insiden di panel membuka halaman Detail insiden aplikasi (`/insiden/<ID>`). Insiden dashboard yang belum ada di data aplikasi dibuat sekali dari data dashboard (ID, judul, kategori, level, status, tanggal, lokasi, WK, KKKS) dengan isi detail lain dipinjam dari insiden contoh berstatus sama (`src/features/dashboard/openIncident.ts`). Pelapor, PIC, dan kondisi operasi pada insiden buatan ini adalah isi contoh.

## 25 Nov 2026 · Iterasi 3 · disetujui PM 25 Nov

Peta wilayah SKK, cakupan WK, dan fasilitas. Desain dan `public/peta/` (68 file) dari zip terbaru.

- Lapisan nasional: `id-land.svg` (tanpa garis provinsi) → 6 bidang wilayah SKK (`.db-msk` + mask `reg-<w>.svg`; level tertinggi 16%, abu 10% bila 0 insiden, arsir bila belum ada laporan) → `reg-lines.svg` → area panas.
- Lapisan wilayah: `z-<w>.svg` (opacity ikut lapisan Batas administrasi) → bidang WK (mask `wk-<id>.svg`; level 18%, abu untuk WK tanpa insiden dan WK lain milik KKKS lain, khusus SKK) → area panas + label WK.
- Lapisan WK: `l-<id>.svg` → bidang WK terpilih 12%, WK lain 5% → `wkl-<id>.svg` (garis putus-putus) → `wka-<id>.svg` (fasilitas, jalur pipa, anjungan lepas pantai) → chip lokasi aset dengan ikon dan titik insiden.
- Tombol "Lapisan" di kontrol peta: Wilayah kerja, Fasilitas & jalur pipa, Batas administrasi (default menyala); tutup dengan klik di luar atau Esc.
- Teks: breadcrumb "WK Andalas Darat · Musi Banyuasin", petunjuk "Klik WK untuk melihat titik insiden", keterangan peta per tingkat, nama lokasi aset dari konstanta SITES.
- Penyesuaian iterasi 2: panel ringkasan tersembunyi di nasional dan muncul otomatis saat zoom ke wilayah/WK; area panas nasional 1,5×; hover area panas di tingkat wilayah menaikkan bidang WK yang sama ke 30%.
- Perbaikan: kartu hover yang terbuka sebelum zoom tidak lagi tertinggal di tingkat berikutnya.

**Menyimpang dari prompt Iterasi 3**
- Perilaku iterasi 2b dipertahankan: chip wilayah hanya muncul saat hover, dan provinsi tetap bisa di-hover/diklik. Provinsi kini jadi area klik tak terlihat (tanpa garis provinsi); hover menyorot bidang wilayah SKK-nya.
- Kontrol peta ada di kiri (aturan iterasi 2), jadi popover Lapisan membuka ke kanan, bukan ke kiri seperti di desain.

## 25 Nov 2026 · Iterasi 2b (masukan PM)

- Peta nasional: 38 provinsi bisa di-hover dan diklik (path dari `id-prov.svg`, data di `src/data/provinsi.ts`, dibuat oleh `scripts/build-provinsi.mjs`). Hover menyorot provinsi dan wilayah SKK-nya, kartu menampilkan nama provinsi, wilayah, dan jumlah insiden di provinsi itu. Klik atau scroll naik = zoom ke wilayah SKK provinsi tersebut, termasuk Kalsul dan Pamalu (memakai peta dasar karena belum ada peta detail).
- Chip wilayah ("Jabanusa 3 insiden") hanya muncul saat wilayahnya di-hover (provinsi, area panas, atau baris panel).
- Dropdown filter Wilayah, KKKS, dan Kategori (KKKS: Wilayah kerja, Kategori) bisa dibuka; memilih opsi mengubah seluruh halaman. Filter KKKS baru: menyaring area dan insiden ke KKKS itu, muncul di Filter aktif, ikut terhapus di "Hapus semua". Tutup dengan klik di luar atau Esc.
- Hint peta lebih halus (latar terang, teks abu-abu), teks: "Klik provinsi atau area panas untuk zoom".
- Catatan kaki dipersingkat.
- ASUMSI: Sumatera Barat dan Kepulauan Riau masuk wilayah Sumbagut (konfirmasi PM).

## 25 Nov 2026 · Analitik diganti Dashboard insiden

- Halaman `/analitik` sekarang memakai Dashboard insiden dari `design/dashboard/Dashboard.dc.html` (PRD di `docs/dashboard/`). Halaman lain (Insiden, Tindak lanjut, WhatsApp, Konfigurasi) tidak berubah.
- Peran SKK/KKKS dashboard mengikuti peran demo aplikasi (menu akun di Sidebar). Sidebar memakai Sidebar aplikasi.
- Rute baru `/laporan`: Laporan PDF 5 halaman A4 dari menu Unduh.
- Kode dashboard digenerate oleh `scripts/dc-to-tsx.mjs` (`node scripts/dc-to-tsx.mjs`). File hasil: `src/generated/`, `src/data/dashboard.ts`, `src/features/dashboard/components/*` (kecuali IncidentMap, MapStage, MapPanel), `src/features/laporan/Pdf*.tsx`, `src/styles/dashboard.css`, `src/styles/laporan.css`.
- Halaman Analitik lama beserta tesnya (`analitik.test.tsx`, 8 tes) dihapus. `logic/analitik.ts` dan `analitik.css` dibiarkan, tidak dipakai lagi.

## Iterasi 2 · disetujui PM 25 Nov

**A. Zoom titik (sinkron desain terbaru)**
- A1–A3: titik insiden digambar di lapisan layar di atas peta, bulatan 12px dengan bayangan, dikelompokkan di 3 lokasi aset berlabel (Sumur ADR-07, Stasiun pengumpul ADR, Jalur pipa ADR km 12).
- A4: peta dasar `id-prov.svg` memudar (opacity 0, .3s) di luar tingkat nasional.
- A5: label area hanya di tingkat wilayah.

**B. Bug tata letak**
- B1: menu sidebar tanpa garis bawah.
- B2: pill wilayah digeser setelah render supaya ≥ 8px dari tepi peta dan tidak tertutup panel.
- B3: legenda menjadi tombol "Legenda" di kiri bawah; kartu legenda isinya sama, tertutup bawaan, tutup dengan klik di luar atau Esc.
- B4: label area diurutkan dari insiden terbanyak; label yang bertabrakan (lebar = jumlah karakter × 6,6px) dilewati. Nama area tetap ada di kartu hover.

**C. Peta seperti fitur WK**
- C1: tinggi peta 560px; stage 1000×400 di-fit "contain", sisa ruang berwarna laut.
- C2: panel ringkasan melayang di kanan (360px), menggantikan strip di bawah peta: nasional = per wilayah, wilayah = ringkasan + area, titik = ringkasan + insiden. Tombol "Sembunyikan panel"; saat tersembunyi muncul tombol "Ringkasan". Rumus zoom memakai lebar peta − 376px saat panel terbuka. Kontrol zoom (−, rumah, +) di kiri atas.
- C3: kartu hover untuk area panas, pill, dan titik (120ms). Area yang di-hover membesar 1,08×. Baris panel ikut tersorot, dan hover baris panel memberi ring 2px pada area di peta.
- C4: scroll naik = masuk ke wilayah/area di bawah kursor, scroll turun = naik satu tingkat (debounce 250ms, halaman tidak ikut bergulir). Klik-tahan lalu geser, dibatasi 20%. Double-click = scroll naik. Tombol + = zoom ke area dengan insiden terbanyak.

**D. Gerak**
- D1: `useAnimatedNumber` / `AnimNum` (400ms ease-out) di kartu angka utama, panel ringkasan, Temuan AI, status penanganan, insiden & kerawanan.
- D2: lebar/tinggi bar bertransisi .35s.
- D3: panel, Temuan AI, daftar status, dan matriks fade + geser 4px (150ms) saat isi berganti.
- D4: area panas muncul fade + scale .85→1 (200ms, bertahap 20ms) setiap tingkat zoom berubah.
- D5: kartu yang angkanya berubah mendapat kilatan outline 2px `--action` 600ms.
- D6: `prefers-reduced-motion` mematikan semua animasi di atas.

**E. Hover dan klik**
- E1: bar tren: tooltip bulan, jumlah, kerugian, perubahan dari bulan sebelumnya; klik → `/insiden?bulan=<n>`.
- E2: baris jenis insiden: tooltip jumlah, porsi, kerugian, Semester II 2025.
- E3: bar insiden & kerawanan: tooltip bulan, insiden, kerawanan, naik jadi insiden.
- E4: kartu angka utama bisa diklik → `/insiden` dengan query filter (mis. `level=tinggi,kritis&status=terbuka`).
- E5: satu komponen tooltip (`TipLayer`, atribut `data-tip`): latar `--ink`, 12px, 120ms, menempel ke elemen, tidak keluar layar.

**Menyimpang dari prompt Iterasi 2**
- Lokasi: dikerjakan di `perisai-insiden-demo` (halaman Analitik), bukan di prototype terpisah (localhost:5199), atas permintaan PM.
- E2 "kerugian" per jenis tidak ada di data desain; ditampilkan sebagai "Kerugian (perkiraan)" = kerugian total × porsi jenis.
- E3 "naik jadi insiden" per bulan dihitung dengan rasio desain (8,3% SKK, 9% KKKS) karena desain hanya punya totalnya.
- E1/E4: Daftar insiden belum membaca query `bulan`, `level`, `status`, `kkks`, `urut`, `wilayah`; tautan sudah membawa query-nya.
- C2 di tingkat nasional: peta ikut mengecil ke lebar peta − 376px (Indonesia ~70% lebar) supaya Pamalu tidak tertutup panel.
- C4 batas geser: 20% dari kotak peta yang terlihat, bukan dari kotak area.
- Titik di Musi Banyuasin (15) mengikuti rumus `pts` desain; sebagian saling tumpuk di 3 lokasi aset.
- Screenshot diambil dengan `playwright-core` + Chrome terpasang (bukan paket `@playwright/test`), di `screenshots/iterasi-2/`.
