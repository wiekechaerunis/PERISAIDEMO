# Analitik Insiden (INS-10)

Dec 9, 2026 · @Wieke

| ClickUp ID | Status ClickUp | Induk |
| --- | --- | --- |
| [z8pmx9rdew](https://app.clickup.com/t/z8pmx9rdew) | backlog · disinkron 9 Des (v1.2) | Security Incident Management |

Sumber: SOW B.9 Descriptive Analytics (per wilayah/area, repeat incident), B.10 Heat Map, Trend & Pattern (lintas KKKS, drill-down, perbandingan periode), B.11 Early Warning & Alert, B.12 Executive Dashboard & Report · Quotation §3 Executive Dashboard dan 9.1 B3 Report Generator (ringkasan eksekutif AI) · MoM kick-off 2 Nov (ukuran per kejadian dan kerugian, executive report PDF) · MoM SKK 2 Des §4 dan §8 · MoM Weekly V 4 Des (Pak Indarto) · PTK 049 bagian 2.5 Tingkatan Status Keamanan · Decision Log: belum ada. Arahan Mino di Tabel A-1 perlu dicatat sebagai kandidat KD.

Bahan: dokumen [PERISAI · Analisis Analitik Insiden](https://claude.ai/artifact/U2J3pgeidMfFfeHy1pU1He) (8 Des) dan desain "Dashboard insiden (usulan 25 Nov)". Kode ANL-01 sudah dipakai Analitik WP&B, jadi PRD ini memakai INS-10 dengan skema ID FR-ANI-nn.

Tabel A-1 Arahan Mino yang dipakai (belum di Decision Log)

| # | Arahan | Tanggal | Dipakai di |
| --- | --- | --- | --- |
| A-1 | SKK dapat melihat dan membandingkan semua KKKS. Pengguna KKKS hanya melihat data KKKS sendiri, termasuk warna dan agregat; tanpa data KKKS lain dalam bentuk anonim maupun rata-rata | 18 Nov, ditegaskan 8 Des | 4.1 |
| A-2 | Semua role bisnis dapat membuka Analitik dengan data sesuai cakupannya. Analitik adalah submenu sendiri di atas Insiden | 18 Nov | 4.1 |
| A-3 | Tidak ada laporan nihil. KPI SKK memakai "KKKS mengirim laporan", tanpa label patuh/tidak patuh | 18 Nov | 4.6 |
| A-4 | Periode: Bulan ini, 3 bulan terakhir, Semester berjalan, Tahun berjalan (bawaan), 12 bulan terakhir, Tahun lalu, Rentang khusus; pembanding = periode yang sama tahun sebelumnya | 18 Nov | 4.2 |
| A-5 | Peta menjadi bagian utama halaman. Drill-down lewat klik di peta. KKKS langsung mulai di WK miliknya | 25 Nov | 4.3 |
| A-6 | Warna status WK memakai 3 tingkat PTK 049 + abu-abu "Belum ada data", dihitung dari Keadaan insiden (bukan Keparahan). Darurat aktif = Merah. Jendela "kejadian baru" diatur di Konfigurasi, bawaan 30 hari (KIN-02 FR-KIN-47). Tanpa oranye | 8 Des | 4.3 |
| A-7 | Warna status WK disimpan sekali sehari sebagai riwayat; PDF dan Excel memakai snapshot | 8 Des | 4.3, 4.8, 4.9 |
| A-8 | Level 1 peta untuk SKK = wilayah Perwakilan → WK/KKKS → insiden → detail | 8 Des | 4.3 |
| A-9 | Status surat bantuan TNI/Polri diambil dari data laporan insiden saja, bukan dari PKS/PKT | 8 Des | 4.5 |
| A-10 | Aset dan tautan insiden ke aset terdekat dari PRF-02 dipakai sebagai lapisan peta dan rincian per aset | 9 Des | 4.7 |

## 1. Problem Statement

Pimpinan SKK ingin membuka satu halaman dan langsung tahu wilayah mana yang masih bermasalah, apakah kondisinya membaik, dan apa yang sudah dilakukan KKKS. Saat ini jawaban itu disusun manual dari rekap Excel yang dikirim KKKS. \[FAKTA: rekap SKK Jan–Jun 2026\] Hanya 7–14 dari 131 KKKS mengisi rekap per bulan, dan dua sheet di file yang sama memberi total berbeda (523 vs 528 kasus).

Dashboard insiden usulan 25 Nov sudah menjawab *berapa* dan *di mana*. Dashboard itu belum menjawab tiga hal:

1. **Seberapa gawat sekarang.** Warna di peta diambil dari keparahan, padahal hampir semua insiden security masuk keparahan Sangat rendah \[FAKTA: TRIS PHR, 415 insiden level 1\]. Akibatnya semua wilayah akan tampil sama.
2. **Apa upaya KKKS.** Tindak lanjut pencegahan, bantuan TNI/Polri, dan hasil pengamanan sudah diisi di laporan insiden, tetapi tidak dirangkum \[FAKTA: permintaan Pak Indarto, MoM 4 Des\].
3. **Laporan yang bisa dibawa ke rapat.** Belum ada PDF atau Excel yang angkanya tetap sama bila dicetak ulang \[FAKTA: MoM kick-off 2 Nov, executive report PDF\].

Untuk siapa:

| Pembaca | Yang ingin diketahui | Sumber |
| --- | --- | --- |
| Pimpinan SKK | Tren per wilayah, wilayah tertinggi, upaya KKKS dan status penyelesaian, jumlah YTD | \[FAKTA: MoM SKK 2 Des §4, usul PetroChina\] |
| Pengawas SKK | Indikator warna, mitigasi, personel pengamanan, status surat bantuan, perhatian media | \[FAKTA: MoM Weekly V 4 Des\] |
| Perwakilan SKK | Peta per wilayah Perwakilan, drill-down ke WK, KKKS, dan insiden | \[FAKTA: MoM SKK 2 Des §8\] |
| Manajemen KKKS (Admin KKKS, Pejabat Berwenang KKKS) | Hal yang sama, hanya untuk KKKS sendiri | \[FAKTA: MoM SKK 2 Des §8\] |

&#91;ASUMSI\] Pimpinan membuka halaman ini menjelang rapat atau saat ada kejadian besar, bukan setiap hari. Siapa penggunanya dan seberapa sering masih terbuka (Q-078).

## 2. Goals & Success Metrics

| Goal | Metric |
| --- | --- |
| Layar pertama menjawab "wilayah mana yang bermasalah" | Di lebar 1366 px, peta status dan ringkasan jumlah WK per warna tampil tanpa menggulir; setiap wilayah dan WK berwarna selalu disertai label teks |
| Dari ringkasan ke kasus dengan cepat | Maks. 2 klik dari peta level 1 ke daftar insiden sebuah WK, dan 3 klik ke detail insiden |
| Angka bisa dipercaya | Semua angka di halaman, PDF, dan Excel untuk filter dan tanggal snapshot yang sama identik (diuji dengan 3 kombinasi filter saat UAT) |
| Laporan siap rapat | PDF 5 halaman A4 terunduh ≤ 30 detik \[USULAN\]; PDF yang sama dicetak ulang menghasilkan angka dan warna yang sama |
| Isolasi data | 0 angka, warna, atau nama KKKS lain yang terlihat oleh pengguna KKKS di halaman, PDF, maupun Excel |

Guardrail: isi rencana tindak lanjut tidak tampil di Analitik, PDF, atau Excel; hanya jumlah dan status (MoM SKK 2 Des §3).

## 3. User Stories

- Sebagai Pimpinan SKK, saya ingin melihat warna status setiap wilayah Perwakilan dan jumlah WK per warna, agar saya tahu wilayah mana yang perlu ditanyakan di rapat.
- Sebagai Pimpinan SKK, saya ingin melihat apakah jumlah insiden naik atau turun dibanding periode lalu, agar saya tahu kondisinya membaik atau memburuk.
- Sebagai Pengawas SKK, saya ingin daftar insiden Krisis/Darurat yang masih aktif, lewat tenggat, atau tidak diperbarui, agar saya bisa menindaklanjuti ke KKKS.
- Sebagai Pengawas SKK, saya ingin melihat upaya KKKS per WK (tindak lanjut pencegahan, personel TNI/Polri, status surat bantuan, hasil pengamanan), agar saya bisa menilai apakah penanganannya cukup.
- Sebagai Pengawas SKK, saya ingin diberi tanda bila satu lokasi berulang kali terkena insiden tanpa tindak lanjut pencegahan, agar saya bisa meminta KKKS bertindak.
- Sebagai Pimpinan SKK, saya ingin mengunduh laporan PDF yang angkanya tidak berubah bila dicetak ulang, agar bisa saya bawa ke rapat atau teruskan lewat email.
- Sebagai staf SKK, saya ingin mengunduh data dalam Excel per wilayah dan per bulan, agar saya bisa menyusun rekap sendiri.
- Sebagai Admin KKKS atau Pejabat Berwenang KKKS, saya ingin melihat analitik yang sama untuk WK organisasi saya saja, agar saya bisa memantau dan melapor ke manajemen.
- Sebagai Pengawas SKK, saya ingin melihat fasilitas mana yang paling sering terkena insiden, agar pengamanan bisa difokuskan.

## 4. Requirements & Acceptance Criteria

Prioritas: Wajib harus tersedia saat Go-Live; Penting dapat menyusul. Hanya insiden yang sudah disetujui Pejabat Berwenang KKKS yang dihitung (DL-261). Urutan halaman mengikuti 5 pertanyaan atasan: peta status → perlu perhatian → upaya & mitigasi → tren → angka YTD.

### 4.1 Akses dan cakupan data

| ID | Kebutuhan | Kriteria penerimaan | Prioritas |
| --- | --- | --- | --- |
| FR-ANI-01 | Analitik adalah halaman sendiri di sidebar, di atas Insiden | Halaman punya izin sendiri di Role › hak akses (Lihat, Ekspor). Bawaan Lihat: Pimpinan SKK, Pengawas SKK, Admin SKK, Admin KKKS, Pejabat Berwenang KKKS, Pelapor KKKS. Bawaan Ekspor: semua kecuali Pelapor KKKS \[USULAN\] | Wajib |
| FR-ANI-02 | Data mengikuti cakupan data pengguna | SKK melihat semua KKKS dalam cakupannya. Pengguna KKKS hanya melihat KKKS sendiri; Pelapor KKKS hanya WK yang diberikan kepadanya | Wajib |
| FR-ANI-03 | Pengguna KKKS tidak melihat data KKKS lain dalam bentuk apa pun | Tidak ada nama, angka, warna, rata-rata, atau peringkat KKKS lain di halaman, PDF, Excel, maupun API. Permintaan API dengan ID KKKS lain ditolak (403) | Wajib |
| FR-ANI-04 | Insiden berklasifikasi terbatas | Dihitung di angka agregat, tetapi tidak muncul di daftar, peta titik, PDF, atau Excel bagi pengguna tanpa akses ke insiden itu \[ASUMSI, Q-274\] | Wajib |

### 4.2 Periode dan filter

| ID | Kebutuhan | Kriteria penerimaan | Prioritas |
| --- | --- | --- | --- |
| FR-ANI-10 | Pilihan periode | Bulan ini, 3 bulan terakhir, Semester berjalan, Tahun berjalan (bawaan), 12 bulan terakhir, Tahun lalu, Rentang khusus (maks. 24 bulan) | Wajib |
| FR-ANI-11 | Pembanding | Setiap angka utama menampilkan perubahan dibanding periode yang sama tahun sebelumnya. Bila data periode pembanding mencakup < 80% hari (mis. KKKS baru melapor, data sebelum PERISAI tidak dimigrasi), ▲▼ dan persen tidak ditampilkan; diganti teks abu "Belum ada pembanding". Tidak ada migrasi data lama untuk keperluan pembanding (9 Des, Mino) | Wajib |
| FR-ANI-12 | Filter | Tiga kontrol di bar filter: (1) Jenis laporan: Insiden & kerawanan / Insiden / Kerawanan; (2) Lokasi: satu pilihan bertingkat Wilayah › KKKS › WK (SKK), atau Wilayah kerja (KKKS); ikut berubah saat peta diklik; (3) tombol Filter (FilterPanel) berisi Status WK, Kategori, Level, dengan angka jumlah filter aktif dan tombol "Atur ulang". Filter aktif tampil sebagai AppliedFilter yang bisa dihapus satu per satu dan "Hapus semua" (9 Des, Mino) | Wajib |
| FR-ANI-13 | Cap data | Di kepala halaman tampil "Data per {tanggal jam} WIB" | Wajib |

### 4.3 Peta status dan warna WK

Tabel P-1 Wilayah Perwakilan SKK Migas \[FAKTA: dikoreksi SKK di grup 9 Des, dipakai sebagai default sementara\]

| Wilayah | Provinsi |
| --- | --- |
| Sumbagut (Sumatra Bagian Utara) | Sumatera Utara, Riau, Sumatera Barat, Kepulauan Riau. WK di Aceh yang dicatat di PERISAI ikut Sumbagut \[USULAN\]: daratan dan laut ≤ 12 mil Aceh adalah kewenangan BPMA (PP 23/2015), laut > 12 mil kewenangan SKK |
| Sumbagsel (Sumatra Bagian Selatan) | Sumatera Selatan, Jambi, Lampung, Bengkulu, Kepulauan Bangka Belitung |
| Jabanusa (Jawa, Bali, Nusa Tenggara) | Jawa Tengah, DI Yogyakarta, Jawa Timur, Bali, NTB, NTT |
| Kalsul (Kalimantan dan Sulawesi) | Seluruh provinsi di Kalimantan dan Sulawesi |
| Pamalu (Papua dan Maluku) | Seluruh provinsi di Papua dan Maluku |
| Kantor Pusat | Banten, DKI Jakarta, Jawa Barat |

Tabel W-1 Aturan warna status WK (dicek berurutan, aturan pertama yang cocok dipakai)

| Warna | Label | Aturan |
| --- | --- | --- |
| Merah | Krisis/Darurat | Ada insiden aktif dengan keadaan Krisis atau Darurat |
| Kuning | Waspada | Ada insiden aktif dengan keadaan Mendesak, atau ada insiden lewat tenggat penanganan, atau ada insiden/kerawanan baru dalam N hari terakhir (N dari KIN-02 FR-KIN-47, bawaan 30) |
| Hijau | Normal | WK punya laporan, tetapi tidak memenuhi aturan di atas |
| Abu-abu | Belum ada data | WK belum pernah punya laporan di PERISAI |

| ID | Kebutuhan | Kriteria penerimaan | Prioritas |
| --- | --- | --- | --- |
| FR-ANI-20 | Warna status per WK dihitung otomatis menurut Tabel W-1 | Warna dihitung ulang paling lambat 15 menit setelah insiden berubah keadaan atau status \[USULAN\]. Warna diambil dari Keadaan, bukan Keparahan | Wajib |
| FR-ANI-21 | Warna selalu disertai label teks | Label tampil di peta, kartu, tabel, PDF, dan Excel; tidak memakai oranye | Wajib |
| FR-ANI-22 | Peta level 1 untuk SKK = wilayah Perwakilan | Level 1 = 6 wilayah pada Tabel P-1 (5 Perwakilan + Kantor Pusat), semuanya bidang di peta. Setiap wilayah diberi warna status terburuk dari WK di dalamnya, plus jumlah WK per warna. Wilayah sebuah WK diturunkan otomatis dari provinsi di cakupan WK (PRF-01); daratan Aceh tidak diwarnai karena bukan kewenangan SKK \[Q-ANI-01\] | Wajib |
| FR-ANI-23 | Drill-down | Klik wilayah → WK/KKKS dengan warna per WK → daftar insiden WK → detail insiden. Tombol kembali ke level sebelumnya selalu ada | Wajib |
| FR-ANI-24 | KKKS mulai di level WK | Pengguna KKKS langsung melihat WK organisasinya; tidak bisa naik ke level wilayah atau nasional | Wajib |
| FR-ANI-25 | Jumlah WK per status di kepala peta | Kepala kartu peta menampilkan "Status WK: 3 Krisis/Darurat · 7 Waspada · 41 Normal · 12 Belum ada data" untuk cakupan yang sedang dilihat. Hanya informasi, tidak bisa diklik; memfilter memakai filter Status WK (FR-ANI-12). Diubah 9 Des (Mino) agar tidak dobel dengan filter | Wajib |
| FR-ANI-26 | Panah tren terpisah dari warna | ▲ memburuk atau ▼ membaik dari jumlah insiden 30 hari terakhir dibanding 30 hari sebelumnya (mis. 10 Nov–9 Des vs 11 Okt–9 Nov), tidak bergantung pada periode yang dipilih; tanpa panah bila selisih 0; berlaku untuk kartu wilayah, tabel per wilayah, panel Ringkasan, PDF, dan Excel; legenda menulis "▲▼ vs 30 hari sebelumnya" (9 Des, Mino) | Penting |
| FR-ANI-27 | Riwayat warna | Status WK disimpan sekali sehari pukul 00.00 WIB. Kartu WK menampilkan "{warna} sejak {tanggal} · {n} hari"; detail WK menampilkan strip 30 hari | Wajib |

### 4.4 Perlu perhatian

| ID | Kebutuhan | Kriteria penerimaan | Prioritas |
| --- | --- | --- | --- |
| FR-ANI-30 | Daftar insiden yang perlu perhatian | Berisi insiden aktif berkeadaan Krisis/Darurat, insiden lewat tenggat, insiden yang tidak diperbarui melewati batas pengingat (INS-09 K-5), dan aset dengan insiden berulang tanpa pencegahan (FR-ANI-44). Satu baris per insiden: nomor, keadaan atau kondisi, kategori, KKKS/WK, sejak, lama, update terakhir. Insiden berulang satu baris per aset: nama aset, WK, jumlah insiden dalam 90 hari. Maks. 5 baris per jenis, sisanya satu baris "dan {n} lainnya". Antrean verifikasi dan wilayah tanpa laporan tidak masuk daftar ini. Klik baris insiden membuka detail insiden; klik "dan {n} lainnya" membuka Daftar insiden dengan filter itu; klik baris berulang membuka daftar insiden aset tersebut di bagian Upaya & mitigasi (9 Des, Mino) | Wajib |
| FR-ANI-31 | Urutan | Krisis/Darurat dulu, lalu lewat tenggat, lalu tidak diperbarui, lalu berulang tanpa pencegahan; di dalamnya yang paling lama di atas. Insiden yang memenuhi dua kondisi tampil sekali, di jenis paling atas | Wajib |
| FR-ANI-32 | Kosong | Bila tidak ada, tampil "Tidak ada insiden yang perlu perhatian." | Wajib |

### 4.5 Upaya dan mitigasi

Semua angka diambil dari data yang sudah diisi di laporan insiden dan tindak lanjut; tidak ada form baru. Hanya jumlah dan status yang tampil, bukan isi rencana.

| ID | Kebutuhan | Kriteria penerimaan | Prioritas |
| --- | --- | --- | --- |
| FR-ANI-40 | TL Pencegahan per WK | Jumlah TL jenis Pencegahan berjalan, selesai, dan lewat tenggat (INS-09, TLJ-01) | Wajib |
| FR-ANI-41 | Bantuan TNI/Polri per WK | Jumlah personel TNI/Polri dan status surat bantuan dari Tim terlibat di laporan insiden (A-9) | Wajib |
| FR-ANI-42 | Hasil pengamanan | Jumlah upaya digagalkan, pelaku tertangkap, dan masuk proses hukum dari data penutupan (INS-03 F-2) | Penting |
| FR-ANI-43 | Perhatian media | Jumlah insiden dengan isian Perhatian media (INS-09) | Penting |
| FR-ANI-44 | Tanda insiden berulang tanpa pencegahan | Peringatan bila ≥ 2 insiden dalam 90 hari tertaut ke aset yang sama (PRF-02 FR-ASL-41), atau, untuk insiden tanpa aset tertaut, berjarak ≤ 500 m satu sama lain; dan tidak ada TL Pencegahan yang berjalan atau selesai. Radius dan jendela hari diatur di Konfigurasi, bawaan 500 m dan 90 hari (Q-ANI-03, disetujui 9 Des) | Penting |

### 4.6 Tren dan angka YTD

| ID | Kebutuhan | Kriteria penerimaan | Prioritas |
| --- | --- | --- | --- |
| FR-ANI-50 | KPI ringkas | Insiden, kerawanan, kerugian (USD), upaya digagalkan, dan (SKK) KKKS mengirim laporan; masing-masing dengan pembanding FR-ANI-11 | Wajib |
| FR-ANI-51 | Tren bulanan | Insiden dan kerawanan per bulan dalam periode, dengan garis periode yang sama tahun lalu | Wajib |
| FR-ANI-52 | Kategori terbanyak dan matriks kategori × wilayah | 10 kategori + Lainnya (MoM 2 Des); sel bisa diklik untuk memfilter | Penting |
| FR-ANI-53 | 0 insiden dibedakan dari belum ada data | KKKS/WK tanpa laporan sama sekali tampil "Belum ada data", bukan 0 (A-3) | Wajib |

### 4.7 Aset

| ID | Kebutuhan | Kriteria penerimaan | Prioritas |
| --- | --- | --- | --- |
| FR-ANI-60 | Lapisan "Fasilitas & jalur pipa" | Peta level WK dapat menampilkan ikon aset (PRF-02 FR-ASL-45); bawaan mati | Penting |
| FR-ANI-61 | Insiden per aset | Di level WK, daftar 5 aset dengan insiden tertaut terbanyak dalam periode, termasuk penanda objek vital (PRF-02 FR-ASL-43). Catatan "dihitung dari titik terdekat" tampil di bawah daftar | Penting |

### 4.8 Laporan PDF

| ID | Kebutuhan | Kriteria penerimaan | Prioritas |
| --- | --- | --- | --- |
| FR-ANI-70 | PDF 5 halaman A4 | Isi mengikuti bagian dashboard: Hal. 1 Ringkasan (cakupan dan filter, KPI dengan pembanding, jumlah WK per status, peta status per wilayah atau WK sesuai tingkat yang sedang dilihat); Hal. 2 Perlu perhatian (empat jenis FR-ANI-30, maks. 15 baris, sisanya "dan {n} lainnya"; jenis tanpa baris ditulis "Tidak ada") + ringkasan status penanganan (dalam penanganan, menunggu penutupan, ditutup + median lama, lewat tenggat) \[USULAN 9 Des\]; Hal. 3 Upaya & mitigasi (tindak lanjut pencegahan, bantuan TNI/Polri, upaya digagalkan, per wilayah atau WK, daftar aset berulang tanpa pencegahan); Hal. 4 Tren per bulan, kategori terbanyak, insiden dan kerawanan; Hal. 5 Lampiran (daftar ringkas insiden, legenda warna dan aturannya, catatan data) | Wajib |
| FR-ANI-71 | Angka dari snapshot | PDF memakai snapshot terakhir untuk periode dan filter yang dipilih; dicetak ulang hasilnya sama | Wajib |
| FR-ANI-72 | Filter ikut ke PDF | Isi unduhan sama dengan yang tampil saat tombol Unduh ditekan: periode, jenis laporan, wilayah atau tingkat zoom peta (nasional, wilayah, WK), KKKS, WK, kategori, Status WK, dan level ikut diterapkan ke semua angka, tabel, peta, dan pembanding. Judul dan kepala setiap halaman menyebut cakupannya, mis. "Wilayah Sumbagsel · Kategori Pencurian · Jan–9 Des 2026". Menu Unduh menampilkan "Mengikuti filter aktif: …" sebelum diunduh. Bila filter tidak menghasilkan data, file tetap dibuat dengan keterangan "Tidak ada data untuk filter ini" (9 Des, Mino) | Wajib |
| FR-ANI-73 | Versi KKKS | Hanya data KKKS sendiri; hal. 1 menampilkan WK miliknya, bukan peta nasional | Wajib |
| FR-ANI-74 | Jejak unduhan | PDF tidak memuat nama pengunduh (9 Des, Mino). Setiap unduhan PDF, Excel, dan CSV tercatat di Jejak Audit: pengguna, waktu, jenis file, periode, filter, dan tingkat zoom | Wajib |
| FR-ANI-75 | Ringkasan di hal. 1 PDF | Kotak "Ringkasan" di atas KPI, maks. 4 poin untuk pimpinan, hanya dari angka di laporan yang sama (filter dan zoom ikut FR-ANI-72). Bawaan: dibuat AI, berlabel "Dibuat AI dari angka di laporan ini · periksa sebelum dibagikan"; setiap angka di kalimat AI harus sama dengan angka di laporan, kalau tidak sama atau AI gagal/tidak tersedia, pakai ringkasan otomatis. Ringkasan otomatis (berlabel "Ringkasan otomatis dari angka di laporan ini"): (1) tren insiden dan kerugian vs periode sama tahun lalu, + "kerugian naik lebih cepat" bila selisih ≥ 10 poin, + wilayah dengan porsi kerugian − porsi insiden ≥ 15 poin, + kategori terbanyak bila ≥ 40%; (2) WK Krisis/Darurat (maks. 3, terlama di atas, + belum diperbarui); (3) lewat tenggat, tindak lanjut pencegahan lewat tenggat, aset berulang tanpa pencegahan (yang 0 tidak ditulis); (4) data belum lengkap bila KKKS melapor < 50% atau ada wilayah tanpa laporan. Poin 2–4 hanya muncul bila syaratnya terpenuhi; bila tidak ada: "Tidak ada hal yang perlu perhatian khusus pada periode ini." Semua ambang = nilai awal, bisa diubah di Konfigurasi tanpa perubahan kode. Trace: Quotation §3 Executive Dashboard "ringkasan eksekutif AI" dan 9.1 B3 Report Generator; tidak ada di SOW. Bila model AI berjalan di luar lingkungan PERISAI, data dikirim mengikuti aturan penyamaran Tech Req 6 dan angka di kalimat diisi dari laporan, bukan dari AI. Masih terbuka: Q-289, apakah ringkasan AI perlu ditinjau sebelum PDF dibagikan atau cukup berlabel (9 Des, Mino) | Penting |

### 4.9 Unduhan Excel

| ID | Kebutuhan | Kriteria penerimaan | Prioritas |
| --- | --- | --- | --- |
| FR-ANI-80 | 9 sheet sesuai dashboard | Ringkasan (cakupan, filter, KPI), Status WK (status saat ini + riwayat harian), Per wilayah, Perlu perhatian, Upaya & mitigasi, Kategori × wilayah, Rekap bulanan format SKK, Daftar insiden, Keterangan | Wajib |
| FR-ANI-81 | Grafik bawaan Excel | Chart Excel yang membaca data di sheet yang sama (bukan gambar) di Ringkasan, Per wilayah, dan Kategori × wilayah; Riwayat status memakai warna sel | Penting |
| FR-ANI-82 | Warna ditulis sebagai teks | Kolom status berisi Krisis/Darurat, Waspada, Normal, Belum ada data | Wajib |
| FR-ANI-83 | Versi KKKS | Hanya data KKKS sendiri; tanpa sheet Per wilayah dan Rekap bulanan format SKK | Wajib |
| FR-ANI-84 | Aturan sama dengan PDF | Filter dan tingkat zoom ikut seperti FR-ANI-72 (baris di luar filter tidak ikut di sheet mana pun; sheet Keterangan mencatat filternya), angka dari snapshot, tanpa nama pengunduh, unduhan tercatat (FR-ANI-74) | Wajib |

### 4.10 Cara kerja interaksi dashboard

Menjelaskan apa yang terjadi saat pengguna mengklik atau mengarahkan kursor. Semua angka dan daftar mengikuti filter aktif dan tingkat peta yang sedang dilihat (nasional, wilayah, WK).

| ID | Kebutuhan | Kriteria penerimaan | Prioritas |
| --- | --- | --- | --- |
| FR-ANI-90 | Tingkat peta dan tombol kembali | Nasional: 6 bidang wilayah (Tabel P-1) + kartu per wilayah (nama, jumlah insiden, status WK, ▲▼, kerugian). Klik kartu atau bidang → tingkat wilayah: bidang WK diwarnai status WK, satu lingkaran angka per lokasi (angka = jumlah insiden; warna dan cahaya mengikuti status WK; makin lebar cahaya makin banyak insiden). Klik lingkaran → tingkat WK: satu titik per insiden, warna titik = level. Breadcrumb dan tombol −/rumah selalu bisa kembali satu tingkat atau ke nasional. KKKS mulai di tingkat WK miliknya (FR-ANI-24) | Wajib |
| FR-ANI-91 | Tooltip titik insiden | Arahkan kursor ke titik → kartu kecil: nomor insiden, judul, badge level, status, nama aset/lokasi. Klik titik membuka detail insiden | Penting |
| FR-ANI-92 | Panel Ringkasan | Tombol "Ringkasan" di kanan atas peta membuka panel samping; tertutup saat halaman dibuka; ditutup dengan ›. Nasional: satu kartu per wilayah (status WK + ▲▼, Insiden · Kerugian · Melapor dengan persen dan bar); klik nama → zoom. Wilayah: Insiden, Kerugian, sebaran level, kategori terbanyak, daftar lokasi · KKKS (klik → zoom ke WK). WK: ringkasan, KKKS · wilayah kerja, status WK sejak kapan, aset dengan insiden terbanyak (FR-ANI-61), daftar insiden di lokasi itu (klik → detail) | Wajib |
| FR-ANI-93 | Legenda | Tombol "Legenda" di kiri bawah membuka dua baris: warna status WK, contoh lingkaran "Jumlah insiden" dan arti ▲▼. Merah–kuning–hijau hanya dipakai untuk status WK (FR-ANI-21) | Penting |
| FR-ANI-94 | Tampilan Grafik | Segmen Peta \| Grafik di kepala kartu. Grafik = satu baris per wilayah (nasional) atau per WK (zoom/KKKS), terbanyak di atas, batang bertumpuk per level. Arahkan kursor ke potongan batang → "{level}: n insiden (p%)"; level berjumlah 0 tidak digambar. Klik baris → kembali ke Peta dan zoom ke wilayah/WK itu | Penting |
| FR-ANI-95 | Kartu Upaya & mitigasi bisa dibuka | Tiga kartu (Tindak lanjut pencegahan, Personel TNI/Polri, Upaya digagalkan); klik kartu → rincian di bawahnya, klik lagi atau × untuk menutup, satu rincian terbuka sekaligus. Tindak lanjut: judul, insiden asal (nama), WK, status + tenggat, lewat tenggat di atas. Personel: insiden, instansi · jumlah personel, status surat bantuan. Upaya digagalkan: laporan terbaru + hasil pengamanan; di nasional juga rincian status proses hukum. Maks. 5 baris + tautan "Lihat semua". Klik baris → detail insiden | Wajib |
| FR-ANI-96 | Insiden berulang tanpa pencegahan | Muncul di Perlu perhatian (FR-ANI-30) dan sebagai banner di bawah Upaya & mitigasi dengan tombol "Lihat insidennya". Keduanya membuka daftar insiden di aset itu (nomor, judul, tanggal, status, tautan detail) dan catatan "n insiden dalam 90 hari di aset yang sama; belum ada tindak lanjut pencegahan". Tombol bawah: SKK "Buka insiden terbaru" (SKK hanya melihat, KD-01); KKKS "Buat tindak lanjut pencegahan di insiden terbaru". Hilang otomatis setelah ada tindak lanjut pencegahan berjalan atau selesai | Penting |
| FR-ANI-97 | Penanda di tren bulanan | Tanpa AI. Bulan dengan kenaikan terbesar dibanding bulan sebelumnya ditandai ① bila naik ≥ 3 insiden dan ≥ 25% (nilai awal, bisa diubah di Konfigurasi tanpa perubahan kode). Catatan di bawah grafik: "{bulan}: insiden naik dari a jadi b." + penyumbang terbesar (kategori/WK). Bila tidak ada yang memenuhi: "Tidak ada kenaikan berarti dalam periode ini." Tidak ada label "Dibuat AI" | Penting |
| FR-ANI-98 | Klik di Perlu perhatian | Baris insiden → detail insiden; "dan {n} lainnya" → Daftar insiden dengan filter yang sama; baris berulang → halaman turun ke Upaya & mitigasi dan daftar FR-ANI-96 terbuka. Kartu menampilkan maks. 5 baris; baris berikutnya digulir di dalam kartu (tinggi kartu tetap), angka di badge tetap menghitung semua baris | Wajib |
| FR-ANI-99 | Klik ke Daftar insiden membawa filter | Setiap klik dari dashboard yang membuka Daftar insiden (bukan detail satu insiden) membuka daftar yang sudah tersaring oleh: (1) filter aktif di dashboard: periode, wilayah/WK sesuai zoom, level, kategori, Status WK, jenis; dan (2) hal yang diklik, mis. kategori Pencurian, status penanganan, lewat tenggat, Darurat/Krisis terbuka, sel tabel pivot. Filter tampil sebagai chip AppliedFilter di Daftar insiden dan bisa dihapus satu per satu. Jumlah baris di daftar = angka yang diklik di dashboard. Tautan menyebut filternya (mis. "Daftar langsung tersaring: Jan–9 Des 2026 · Sumbagsel · Pencurian"). Klik satu insiden tetap membuka detail tanpa filter. Ketergantungan: Daftar insiden harus menerima filter dari tautan (parameter URL) | Wajib |

### 4.11 Tabel insiden (pivot dan unduh CSV)

Tabel di bagian bawah dashboard untuk menyusun sendiri rekap insiden: pengguna memilih baris, kolom, dan nilai seperti pivot, lalu bisa menelusuri sampai daftar insiden dan mengunduh hasilnya. Tabel mengikuti filter halaman. Desain: board TabelDrill dan catatan TD0 di canvas Dashboard.

| ID | Kebutuhan | Kriteria penerimaan | Prioritas |
| --- | --- | --- | --- |
| FR-ANI-100 | Susunan Baris · Kolom · Nilai | Bar kontrol di atas tabel: Baris (maks. 3 tingkat, mis. Kategori › Wilayah SKK › KKKS), Kolom (opsional, maks. 2 tingkat, mis. Triwulan × Level), Nilai (satu ukuran, muncul saat Kolom dipilih). Tiap dimensi tampil sebagai chip yang bisa diganti atau dihapus; "+ Tambah" menambah dimensi; satu dimensi tidak boleh dipakai dua kali | Wajib |
| FR-ANI-101 | Dimensi | SKK: Kategori, Wilayah SKK (6 wilayah Tabel P-1), KKKS, Wilayah kerja, Level, Keadaan, Triwulan, Bulan, Status penanganan. KKKS: tanpa KKKS dan Wilayah SKK. Kolom hanya untuk dimensi ≤ 12 nilai (Bulan, Triwulan, Level, Keadaan, Status penanganan, Wilayah SKK) | Wajib |
| FR-ANI-102 | Ukuran | Tanpa Kolom: tabel ringkasan dengan kolom Insiden, Insiden (%) + bar, Kerugian, Darurat & Krisis, Meninggal, Luka, Masih terbuka. Dengan Kolom: satu ukuran pilihan. Meninggal dan Luka dihitung jumlah orang, bukan jumlah insiden. Angka 0 ditulis "–" dan tidak bisa diklik. Tanpa heatmap | Wajib |
| FR-ANI-103 | Baris bertingkat | Baris grup berisi subtotal (abu-abu, tebal) dengan tombol −/+ per grup dan Buka semua / Lipat semua. Isinya tetap angka agregat; daftar insiden selalu tampilan terpisah | Penting |
| FR-ANI-104 | Klik angka atau sel | Popover aksi: "Lihat n insiden", "Rincikan menurut ›" (pilih dimensi berikutnya), "Saring halaman ke {nilai}". Klik nama baris membuka popover dengan submenu Rincikan terbuka. Syarat "Lihat insiden" mengikuti kolomnya (mis. Darurat & Krisis hanya insiden berkeadaan Darurat/Krisis; Masih terbuka hanya yang belum Ditutup). Di pivot, semua filter sel (tingkat baris + kolom) dipasang sekaligus | Wajib |
| FR-ANI-105 | Jejak telusur | Setiap rincikan menambah jejak (breadcrumb) di atas tabel; tiap segmen bisa diklik untuk kembali; "× Reset" kembali ke semua insiden. "Saring halaman" memasang filter halaman sehingga semua kartu ikut berubah | Wajib |
| FR-ANI-106 | Tingkat daftar insiden | 10 baris per halaman, urut level tertinggi lalu terbaru; klik baris membuka detail insiden; "Buka di daftar insiden" membawa filter yang sama | Wajib |
| FR-ANI-107 | Sortir dan geser | Header kolom bisa diklik untuk sortir; bawaan Insiden menurun, dimensi berurutan alami (Bulan, Level, Status) memakai urutannya. Pivot lebar boleh digeser horizontal dengan kolom nama baris menempel di kiri; kolom Total di kanan | Penting |
| FR-ANI-108 | Unduh CSV | Tombol "Unduh CSV" mengunduh isi tabel persis seperti yang tampil: susunan baris/kolom/nilai, jejak telusur, filter halaman, dan sortir. Baris grup ditulis dengan kolom tingkat terpisah (bukan sel gabungan) agar bisa diolah ulang di Excel. Nama file menyebut cakupan dan tanggal. Unduhan tercatat di jejak audit; izin unduh mengikuti matriks hak akses | Wajib |

### 4.12 Skenario Utama

**SK-01 · Pimpinan SKK membuka Analitik menjelang rapat (FR-ANI-20, 22, 25, 27)**\
Given WK Andalas Darat punya 1 insiden aktif berkeadaan Darurat sejak 3 Des\
When Pimpinan SKK membuka Analitik pada 8 Des\
Then wilayah Sumbagsel tampil Merah "Krisis/Darurat", ringkasan menyebut "1 WK Krisis/Darurat", dan kartu WK Andalas Darat menulis "Merah sejak 3 Des · 5 hari"

**SK-02 · Pengguna KKKS tidak melihat KKKS lain (FR-ANI-03, 24)**\
Given Admin KKKS PT Andalas Energi Hulu membuka Analitik\
When ia memilih periode Tahun berjalan\
Then peta langsung menampilkan WK miliknya, tidak ada level wilayah, dan PDF serta Excel yang diunduh tidak memuat nama atau angka KKKS lain

**SK-03 · PDF yang sama dicetak ulang (FR-ANI-71)**\
Given Pengawas SKK mengunduh PDF Jan–Nov pada 1 Des\
When sebuah insiden Oktober diubah keadaannya pada 3 Des, lalu PDF dengan periode dan tanggal snapshot yang sama diunduh lagi\
Then angka dan warna di kedua PDF identik

**SK-04 · Tanda insiden berulang (FR-ANI-44)**\
Given dua insiden pencurian kabel dalam radius 300 m dalam 40 hari di WK Andalas Darat, tanpa TL Pencegahan\
When Pengawas SKK membuka bagian Upaya & mitigasi\
Then WK itu ditandai "Insiden berulang tanpa pencegahan" dengan tautan ke kedua insiden

## 5. Non-Functional Requirements

- Halaman Analitik tampil lengkap ≤ 3 detik untuk periode Tahun berjalan dan seluruh KKKS pada koneksi 10 Mbps \[USULAN\].
- Klik drill-down menampilkan level berikutnya ≤ 1,5 detik \[USULAN\].
- PDF terunduh ≤ 30 detik dan Excel ≤ 20 detik untuk periode 12 bulan seluruh KKKS \[USULAN\].
- Snapshot warna harian selesai sebelum pukul 01.00 WIB; bila gagal, snapshot hari sebelumnya dipakai dan tampil catatan "Data warna per {tanggal}".
- Warna memenuhi kontras teks 4,5:1 dengan labelnya, dan tetap terbaca di cetakan hitam-putih karena selalu disertai label.
- Isolasi data diperiksa di server untuk setiap permintaan, termasuk endpoint unduhan.
- Halaman dapat dipakai di lebar layar ≥ 1280 px; tampilan ponsel cukup membaca (tanpa unduhan) \[USULAN\].

## 6. Out of Scope

- Temuan AI di dashboard (apa yang berubah, tanya data). Menunggu scope AI (DL-104, DL-107). Ringkasan AI di hal. 1 PDF tidak termasuk; diatur FR-ANI-75 (9 Des, Mino).
- Prediksi dan rekomendasi (SOW B.9.3, B.9.4). Butuh histori dan definisi (Q-077, Q-266).
- Laporan nihil dan kepatuhan lapor (A-3).
- Berita media dari luar PERISAI ("IOC versi security"); hanya isian Perhatian media di laporan insiden yang dihitung.
- Data bantuan dari modul PKS/PKT (A-9).
- Notifikasi dan peringatan otomatis saat warna WK berubah. Diatur PRD Notifikasi; dasar notifikasi ke SKK = keadaan Darurat/Krisis (Q-ANI-04, 9 Des).
- Pengelolaan tabel Wilayah WK. Sudah ada di Konfigurasi Anggaran WP&B.
- Lapisan peta selain status WK dan aset (heat map kepadatan titik).

## 7. Technical Notes

- Tabel snapshot harian \[USULAN\]: wk\_status\_daily (tanggal, working\_area\_id, warna, alasan, jumlah insiden aktif per keadaan, jumlah lewat tenggat). Dihitung oleh job harian; warna saat ini dihitung ulang saat insiden berubah (FR-ANI-20).
- PDF dan Excel dibuat di server dari snapshot + data insiden per tanggal snapshot. Excel memakai chart bawaan (mis. lewat pustaka penulis XLSX yang mendukung chart), bukan gambar.
- Pengelompokan WK → wilayah diturunkan dari kode provinsi di cakupan WK (PRF-01, kode Kemendagri 2 digit) dengan tabel referensi provinsi → wilayah (Tabel P-1) di Data Referensi M-18. Dengan cara ini 17 WK yang belum dipetakan di tabel Wilayah WK Konfigurasi WP&B \[FAKTA: staging 9 Des\] tidak perlu dipetakan manual. WK tanpa cakupan tampil di kelompok "Belum ada cakupan".
- Jendela N hari untuk Kuning dibaca dari KIN-02 FR-KIN-47.
- Insiden per aset memakai linked\_asset\_id dari PRF-02 (FR-ASL-41 s.d. 43); PR-02 di PRF-02 harus selesai lebih dulu.
- Lokasi sama untuk tanda insiden berulang = aset tertaut yang sama; bila tanpa aset, radius 500 m dari titik; jendela 90 hari. Radius dan jendela jadi parameter Konfigurasi (perlu ditambahkan ke KIN-02 seperti FR-KIN-47) (disetujui 9 Des); aturan ini sebaiknya sama dengan aturan insiden berulang dan radius penautan aset di PRF-02 (Q-ASL-08).
- Semua unduhan tercatat di Jejak Audit dengan filter yang dipakai.

## Pertanyaan Terbuka

| # | Pertanyaan | Ke siapa | Dampak bila belum dijawab |
| --- | --- | --- | --- |
| Q-ANI-01 | Peta level 1: terjawab 9 Des (SKK, grup), daftar provinsi per wilayah di Tabel P-1 menjadi default sementara; Kantor Pusat punya area (Banten, DKI Jakarta, Jawa Barat); Aceh di luar karena BPMA. Masih terbuka: (b) WK lintas wilayah ikut wilayah mana, (c) WK Aceh di laut > 12 mil ikut Sumbagut atau tidak, (d) apakah tabel Wilayah WK di Konfigurasi WP&B diganti turunan otomatis ini | SKK | Lembar konfirmasi dikirim ke grup 9 Des. Sambil menunggu, pengembangan jalan dengan Tabel P-1 dan aturan ini: wilayah dari provinsi cakupan WK; WK lintas wilayah ikut wilayah dengan luas cakupan terbesar. Koreksi cukup mengubah tabel referensi, tanpa perubahan kode |
| Q-ANI-02 | Terjawab 9 Des (Mino): dipakai. Abu-abu "Belum ada data" dan panah tren belum berasal dari MoM. Apakah sesuai kebutuhan SKK? | SKK (Pak Indarto) | Tidak ada; FR-ANI-26 dan Tabel W-1 baris Abu-abu tetap. Sudah disetujui (Mino, 9 Des) |
| Q-ANI-03 | Terjawab 9 Des (Mino): disetujui. "Lokasi sama" untuk insiden berulang: radius 500 m dalam 90 hari? | Mino, SKK | Tidak ada; FR-ANI-44 memakai aset yang sama, atau 500 m bila tanpa aset, dalam 90 hari; angka bisa diatur di Konfigurasi |
| Q-ANI-04 | Terjawab 9 Des (Mino): notifikasi ke SKK berdasarkan keadaan Darurat/Krisis, selaras INS-09 dan warna status di PRD ini. Notifikasi ke SKK: MoM 4 Des "insiden tinggi/kritis" vs INS-09 keadaan Darurat/Krisis | Mino, weekly | Tidak ada. Perlu dicatat di Decision Log karena berbeda dari MoM 4 Des, dan disampaikan di weekly. Alasan (Mino 9 Des): aturan matriks keparahan berubah sehingga hampir semua insiden jatuh di keparahan rendah, dan kini ada aspek baru Keadaan (Mendesak/Darurat/Krisis) yang lebih membedakan |
| Q-ANI-05 | Terjawab 9 Des (Mino): isi prototype Dashboard sudah ditunjukkan ke SKK dan tidak ada bagian yang dianggap tidak perlu; struktur halaman dipakai. Lima pertanyaan atasan dan PDF 5 halaman belum dikonfirmasi ke pimpinan SKK; contoh laporan pimpinan saat ini belum ada (Q-078, Q-262) | SKK | Struktur halaman dan PDF bisa berubah |
| Q-ANI-06 | 25 Nov menetapkan maks. 4 angka utama; KPI ringkas sekarang 5 (termasuk KKKS mengirim laporan untuk SKK) | Mino | Terima 5: SKK melihat 5 KPI (Insiden, Kerawanan, Kerugian, Upaya digagalkan, KKKS melapor); KKKS melihat 4 (tanpa KKKS melapor). Sudah disetujui (Mino, 9 Des) |

## Draf KD dari PRD ini

Arahan A-1 s.d. A-10 di atas perlu dicatat sebagai KD. Yang paling mendesak: A-6 (warna dari Keadaan, Darurat = Merah, tanpa oranye) karena berbeda dari PTK 049 (Merah di PTK 049 adalah pernyataan manajemen KKKS, di PERISAI dihitung otomatis), dan A-1 (isolasi data KKKS, termasuk agregat). Tambahan 9 Des: notifikasi ke SKK berdasarkan keadaan Darurat/Krisis, menggantikan "insiden tinggi/kritis" di MoM 4 Des, karena aturan matriks keparahan berubah dan ada aspek baru Keadaan (Q-ANI-04).

## Catatan review (belum diterapkan)

| # | Tab | Temuan | Dampak | Usulan |
| --- | --- | --- | --- | --- |
| PR-01 | Desain Dashboard 25 Nov | Warna peta masih dari keparahan; belum ada Perlu perhatian, Upaya & mitigasi, warna per wilayah | Desain tidak sesuai PRD ini | Selesai 9 Des: board Dashboard dan PDF1–5 diperbarui |
| PR-02 | PRF-02 | Insiden per aset bergantung pada field sistem aset tertaut | FR-ANI-61 tidak bisa dibangun | Selesaikan PRF-02 PR-02 lebih dulu |
| PR-03 | INS-03 F-2 | Data penutupan (digagalkan, tertangkap, proses hukum) masih \[USULAN 19 Nov\] | FR-ANI-42 tanpa sumber pasti | Pastikan F-2 final |

## Design Reference

Status desain: canvas [PERISAI ·](https://claude.ai/artifact/PyLjQVtjsxj1gYcPqsSssD)[ ](https://claude.ai/artifact/PyLjQVtjsxj1gYcPqsSssD)[Dashboard ](https://claude.ai/artifact/PyLjQVtjsxj1gYcPqsSssD)[I](https://claude.ai/artifact/PyLjQVtjsxj1gYcPqsSssD)[nsiden ](https://claude.ai/artifact/PyLjQVtjsxj1gYcPqsSssD)[· Desain v2](https://claude.ai/artifact/PyLjQVtjsxj1gYcPqsSssD) (dipindah dari canvas Desain v2 Insiden 9 Des agar halaman Insiden tidak berat) sudah diperbarui mengikuti PRD ini (PR-01 selesai). Isi: peta 6 wilayah termasuk Kantor Pusat (FR-ANI-22), jumlah WK per status di kepala peta (FR-ANI-25), bar filter Jenis · Lokasi · Filter (FR-ANI-12), Perlu perhatian maks. 5 baris lalu digulir (FR-ANI-98), cap "Data per" (FR-ANI-13), periode bawaan Tahun berjalan dengan pembanding periode sama tahun lalu (FR-ANI-10, 11), KPI Insiden · Kerawanan · Kerugian (USD) · Upaya digagalkan · KKKS melapor (FR-ANI-50), tanda insiden berulang per aset (FR-ANI-44), lapisan aset bawaan mati dan daftar 5 aset di level WK (FR-ANI-60, 61), menu Unduh PDF 5 halaman dan Excel 9 sheet (FR-ANI-70, 80). Board PDF1–PDF5 sudah diperbarui 9 Des (contoh SKK nasional tanpa filter). Contoh Excel SKK 9 sheet dibuat 9 Des (Contoh-unduhan-Laporan-Insiden-SKK-Jan-9Des-2026.xlsx, sheet Daftar insiden 93 baris jadi sumber semua rumus), dan versi KKKS 7 sheet (Contoh-unduhan-Laporan-Insiden-KKKS-Jan-9Des-2026.xlsx, 24 insiden PT Samudra Energi Nusantara). Dashboard, Tabel insiden, PDF, dan Excel memakai satu daftar 93 insiden yang sama. Komponen mengikuti PERISAI Design System v2 · Lime (masih usulan, K1–K6 belum di Decision Log): KpiCard, Chart, DataTable, FilterPanel, AppliedFilter, Tag, SidePanel, EmptyState. Peta dan strip riwayat warna belum ada di DS v2.

Tabel D-1 Pemetaan board desain ke FR (klik nama board untuk membukanya)

| Board | Isi dan state | FR | Status |
| --- | --- | --- | --- |
| [Dashboard](https://claude.ai/artifact/PyLjQVtjsxj1gYcPqsSssD#play-Dashboard) | SKK, interaktif: bar filter, KPI, peta 6 wilayah → wilayah → WK, Peta/Grafik, Perlu perhatian, Upaya & mitigasi, kategori, insiden dan kerawanan, tren, status penanganan, Tabel insiden, menu Unduh. State lain (zoom, titik, panel, filter, Unduh) dibuka dengan mengklik board | FR-ANI-10–13, 20–27, 30–32, 40–44, 50–53, 60–61, 90–99 | Lengkap |
| [Dashboard-KKKS](https://claude.ai/artifact/PyLjQVtjsxj1gYcPqsSssD#play-Dashboard-KKKS) | Versi KKKS: mulai di WK sendiri, 4 KPI, tanpa level wilayah dan data KKKS lain | FR-ANI-02, 03, 24, 50 | Lengkap |
| [Dashboard-Terbuka](https://claude.ai/artifact/PyLjQVtjsxj1gYcPqsSssD#play-Dashboard-Terbuka) | SKK dengan Legenda dan panel Ringkasan terbuka | FR-ANI-92, 93 | Lengkap |
| [Dashboard-PDF1](https://claude.ai/artifact/PyLjQVtjsxj1gYcPqsSssD#play-Dashboard-PDF1) | PDF hal. 1 Ringkasan: ringkasan AI, KPI, jumlah WK per status, peta status, tabel per wilayah | FR-ANI-70, 72, 74, 75 | Lengkap (contoh SKK nasional) |
| [Dashboard-PDF2](https://claude.ai/artifact/PyLjQVtjsxj1gYcPqsSssD#play-Dashboard-PDF2) | PDF hal. 2 Perlu perhatian (4 jenis) + status penanganan | FR-ANI-30, 31, 70 | Lengkap; status penanganan \[USULAN\] |
| [Dashboard-PDF3](https://claude.ai/artifact/PyLjQVtjsxj1gYcPqsSssD#play-Dashboard-PDF3) | PDF hal. 3 Upaya & mitigasi: per wilayah, tindak lanjut pencegahan, bantuan TNI/Polri, upaya digagalkan, proses hukum | FR-ANI-40–42, 70 | Lengkap |
| [Dashboard-PDF4](https://claude.ai/artifact/PyLjQVtjsxj1gYcPqsSssD#play-Dashboard-PDF4) | PDF hal. 4 Tren & kategori: insiden per bulan + penanda, kategori, level per wilayah, insiden dan kerawanan | FR-ANI-51, 52, 70, 97 | Lengkap; garis tahun lalu (FR-ANI-51) belum |
| [Dashboard-PDF5](https://claude.ai/artifact/PyLjQVtjsxj1gYcPqsSssD#play-Dashboard-PDF5) | PDF hal. 5 Lampiran: insiden masih terbuka, keterangan warna, catatan data | FR-ANI-21, 70 | Lengkap |
| [TabelDrill](https://claude.ai/artifact/PyLjQVtjsxj1gYcPqsSssD#play-TabelDrill) | Komponen Tabel insiden: baris/kolom/nilai, rincikan, jejak telusur, daftar insiden, Unduh CSV (prop peran, tingkat) | FR-ANI-100–108 | Lengkap |
| [TD0-Catatan](https://claude.ai/artifact/PyLjQVtjsxj1gYcPqsSssD#play-TD0-Catatan) | Catatan aturan Tabel insiden: masalah, aturan korban, gap | FR-ANI-100–108 | Referensi |
| [Sidebar](https://claude.ai/artifact/PyLjQVtjsxj1gYcPqsSssD#play-Sidebar) | Komponen sidebar, menu Analitik di atas Insiden | FR-ANI-01 | Salinan dari canvas Insiden |
| Excel SKK dan KKKS (file, bukan board) | Contoh-unduhan-Laporan-Insiden-SKK-Jan-9Des-2026.xlsx (9 sheet), Contoh-unduhan-Laporan-Insiden-KKKS-Jan-9Des-2026.xlsx (7 sheet) | FR-ANI-80–84 | Lengkap; chart Excel (FR-ANI-81) belum |

Belum ada board: PDF versi KKKS (FR-ANI-73), PDF dengan filter atau zoom wilayah (FR-ANI-72), keadaan kosong "Tidak ada data untuk filter ini" dan "Tidak ada insiden yang perlu perhatian" (FR-ANI-32, 72), "Belum ada pembanding" (FR-ANI-11), dan Daftar insiden yang menerima filter dari tautan (FR-ANI-99, canvas Insiden).

Tabel D-2 State di dalam board interaktif Dashboard (muncul saat board diklik di mode Play; tidak terlihat di gambar diam)

| # | State | Cara membuka di Play | Di kode (Dashboard.dc.html) | FR |
| --- | --- | --- | --- | --- |
| D2-01 | Peta nasional, 6 kartu wilayah | Bawaan saat dibuka (SKK) | prop `zoom=nat`; state `z='nat'` | FR-ANI-22, 25, 90 |
| D2-02 | Zoom wilayah: bidang WK berwarna status, lingkaran jumlah insiden + cahaya | Klik kartu atau bidang wilayah, mis. Sumbagsel | state `z` = `sbu`/`sbs`/`pst`/`jbn`; prop `zoom` | FR-ANI-23, 90 |
| D2-03 | Zoom WK: titik per insiden, warna = level | Klik lingkaran angka di wilayah | state `loc`; prop `zoom=loc` | FR-ANI-90 |
| D2-04 | Tooltip titik insiden | Arahkan kursor ke titik di zoom WK | elemen `.db-pt` + `.db-ptip` | FR-ANI-91 |
| D2-05 | Kembali satu tingkat / ke nasional | Breadcrumb di kepala peta, tombol − atau rumah | `zoomOut`, `zoomHome`, `crumb` | FR-ANI-90 |
| D2-06 | Panel Ringkasan (nasional, wilayah, WK) | Tombol "Ringkasan" kanan atas peta; tutup dengan › | state `rk`; prop `ringkasan` | FR-ANI-92 |
| D2-07 | Legenda | Tombol "Legenda" kiri bawah peta | state `leg`; prop `legenda` | FR-ANI-93 |
| D2-08 | Lapisan peta (WK, fasilitas & jalur pipa, batas administrasi) | Tombol lapisan di kiri atas peta | state `layOpen`, `lay`; prop `lapisanAset` | FR-ANI-60 |
| D2-09 | Tampilan Grafik (batang bertumpuk per level, tooltip per potongan) | Segmen Peta \| Grafik di kepala peta; arahkan kursor ke batang | state `view`; `grRows` | FR-ANI-94 |
| D2-10 | Jenis laporan Insiden & kerawanan / Insiden / Kerawanan | Segmen paling kiri di bar filter | state `jenis` | FR-ANI-12, 50 |
| D2-11 | Lokasi bertingkat | Tombol "Lokasi" di bar filter (ikut berubah saat peta diklik) | `lokK`, `lokV`, mengikuti `z` dan `loc` | FR-ANI-12 |
| D2-12 | Panel Filter: Status WK, Kategori, Level, Atur ulang | Tombol "Filter"; angka di tombol = jumlah filter aktif | state `lvOpen`, `stF`, `kat`, `lv`; prop `statusWk` | FR-ANI-12 |
| D2-13 | Chip filter aktif + Hapus semua | Muncul di bawah bar filter setelah memilih filter atau zoom | `af`, `clearAll` | FR-ANI-12 |
| D2-14 | Perlu perhatian: maks. 5 baris lalu gulir; klik baris berulang turun ke Upaya & mitigasi | Gulir di kartu; klik baris | `attn`; `.db-attl` | FR-ANI-30, 31, 98 |
| D2-15 | Rincian kartu Upaya & mitigasi (tindak lanjut pencegahan, personel, digagalkan) | Klik salah satu dari tiga kartu; klik lagi atau × untuk menutup | state `prOpen` = `tl`/`ps`/0 | FR-ANI-95 |
| D2-16 | Insiden berulang tanpa pencegahan | Banner "Lihat insidennya" di bawah Upaya & mitigasi, atau baris berulang di Perlu perhatian | state `prOpen='b'` | FR-ANI-96 |
| D2-17 | Saring halaman dari kategori | Klik baris di "Kategori insiden terbanyak" | state `kat` | FR-ANI-52 |
| D2-18 | Tren: Jumlah / Kerugian, penanda ① | Segmen di kepala kartu Tren | state `m`; `trend`, `NOTE` | FR-ANI-51, 97 |
| D2-19 | Daftar insiden per status penanganan | Klik baris status di kartu Status penanganan | state `stOpen`; prop `statusTerbuka` | FR-ANI-99 |
| D2-20 | Menu Unduh (PDF / Excel) dengan cakupan filter aktif | Tombol "Unduh" di kepala halaman | state `dl`; prop `menuUnduh`; `dlScope` | FR-ANI-70, 72, 80, 84 |
| D2-21 | Tabel insiden: pivot, rincikan, jejak telusur, daftar, CSV | Klik angka, nama baris, "+ Tambah" di Baris/Kolom | komponen TabelDrill (state `path`, `pop`, `list`); prop `tabel` | FR-ANI-100–108 |
| D2-22 | Versi KKKS | Board Dashboard-KKKS, atau prop `peran=kkks` | prop `peran` | FR-ANI-02, 03, 24 |

Catatan untuk tim dev dan Claude Code: desain ini berupa kode (HTML + JavaScript), jadi semua state di Tabel D-2 bisa dibaca dari file board, tidak hanya dari gambar. File utama di artifact canvas: `project/Dashboard.dc.html` (tata letak + logika `renderVals`, data contoh), `project/TabelDrill.dc.html` (Tabel insiden, data contoh di `data()`), `project/Dashboard-PDF1.dc.html` s.d. `PDF5`, `project/pdf.css`, dan token/komponen DS v2 di `project/ds/perisailime/`. Gambar peta disimpan sebagai aset artifact. Data contoh di semua board berasal dari satu daftar 93 insiden (`INC` di Dashboard, `R` di TabelDrill), jadi angka yang sama bisa dipakai sebagai data uji. Yang mengikat tetap teks PRD ini: bila kode desain berbeda dari FR, FR yang menang. Data contoh, nama KKKS/WK, dan kurs Rp16.000/US$ hanya contoh, bukan requirement. Sisa kode lama yang tidak dipakai: prop `dtt` (sakelar DTT sudah dihapus) dan prop `tanya`. Bar "Tanya data" di kepala Dashboard sengaja dibiarkan di desain untuk sementara (Mino, 9 Des), tetapi tetap di luar scope PRD ini (bagian 6) sampai scope AI dashboard diputuskan; jangan dibangun dari PRD ini. Canvas desain sudah dibagikan ke organisasi (9 Des) sehingga file board bisa dibaca tim dev.

## Changelog

| Tanggal | Versi | Bagian | Perubahan | Sumber / alasan |
| --- | --- | --- | --- | --- |
| 9 Des 2026 | 0.1 | Semua | Draf pertama dari dokumen Analisis Analitik Insiden 8 Des. 0.2 (9 Des): Tabel P-1 wilayah Perwakilan dari sumber publik, wilayah WK diturunkan dari provinsi cakupan; dipakai sementara sambil menunggu konfirmasi SKK. 0.3 (9 Des): desain Dashboard diselaraskan dengan PRD (Design Reference). 0.4 (9 Des): Tabel P-1 dan FR-ANI-22 mengikuti koreksi SKK, 6 wilayah termasuk Kantor Pusat, Aceh di luar (BPMA). 0.5 (9 Des): FR-ANI-30/31 Perlu perhatian per insiden + jenis berulang tanpa pencegahan, tujuan klik. 0.6 (9 Des): FR-ANI-70/72/80/84 isi PDF dan Excel mengikuti bagian dashboard, unduhan mengikuti semua filter dan tingkat zoom. 0.7 (9 Des): 4.10 Cara kerja interaksi dashboard (FR-ANI-90 s.d. 98). 0.8 (9 Des): 4.11 Tabel insiden pivot dan unduh CSV (FR-ANI-100 s.d. 108). 0.9 (9 Des): FR-ANI-98 Perlu perhatian maks. 5 baris lalu digulir; FR-ANI-99 klik ke Daftar insiden membawa filter dashboard + hal yang diklik; perbaikan kolom FR-ANI-94. 1.0 (9 Des): desain PDF1–PDF5 diperbarui; FR-ANI-70 hal. 2 ditambah ringkasan status penanganan \[USULAN\]; FR-ANI-75 ringkasan hal. 1 PDF (AI, cadangan ringkasan otomatis berbasis aturan). 1.1 (9 Des): keputusan Mino: FR-ANI-26 ▲▼ vs 30 hari sebelumnya; FR-ANI-11 "Belum ada pembanding" tanpa migrasi; ambang FR-ANI-75/97 jadi nilai awal yang bisa diatur; FR-ANI-74 PDF tanpa nama pengunduh; FR-ANI-12 bar filter 3 kontrol; nomor 4.12 Skenario; Design Reference diselaraskan; data contoh disatukan (93 insiden, US$) dan contoh Excel SKK dibuat. 1.2 (9 Des): ringkasan AI PDF tetap (Mino); Out of Scope diselaraskan, FR-ANI-75 diberi trace Quotation §3 dan 9.1 B3, aturan penyamaran Tech Req 6, Q-289 | Arahan Mino 18 Nov, 25 Nov, 8 Des, 9 Des |
| 9 Des 2026 | 1.2 | Lokasi dokumen | Dipindah dari doc terpisah ke PRD master (subtab Security Incident Management). Isi tidak berubah; komentar lama tetap di doc lama | Arahan Mino 9 Des |
