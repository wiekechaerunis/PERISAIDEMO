# Tindak Lanjut (TLJ-01)

Status ClickUp: scoping · ID z8pmx9pkvn · disinkron ke ClickUp 10 Des 2026 (v1.5)

Sumber: SOW B.6 (Mitigation/action plan, Monitoring tindak lanjut, Evidence/document attachment, Verification/approval) · SOW B.7 #9 Action/Treatment, #10 Status monitoring · SOW 8.2 #15 dan 8.3 #16 Follow-up · QTN §3–§4 action tracker · Business Process 5.7 Follow-up actions · BRD BR-TLJ-01 s.d. BR-TLJ-05, AB-12, PU-03, PU-05, PU-09, PU-10, PU-13 · Decision Log DL-58, DL-60, DL-78; DL-164 s.d. DL-170 (suggestion; DL-167 diganti, lihat Tabel A-1)

Ditulis ulang dari nol pada 10 Des 2026 dan menggantikan seluruh isi TLJ-01 versi 26 Okt s.d. 19 Nov (belum pernah diserahkan ke dev; versi lama ada di riwayat versi dokumen). ID FR memakai satu skema baru FR-TL-nn; ID lama FR-TL dan FR-KT tidak berlaku lagi.

Mesin tindak lanjut sudah dibangun sebagian lewat INS-06 §4.6 (tindak lanjut dari halaman insiden, status ClickUp testing). PRD ini menjadi satu-satunya sumber aturan mesin tindak lanjut untuk semua modul. Perilaku yang sudah dibangun dipertahankan, kecuali yang tercantum di Tabel A-2.

Tabel A-1 Arahan Mino yang dipakai (belum di Decision Log)

| # | Arahan | Tanggal | Dipakai di |
| --- | --- | --- | --- |
| A-1 | Daftar tindak lanjut hanya berupa tabel. Tampilan Papan dan seret kartu dikeluarkan; menggantikan DL-167 dan P-10/P-10a lama | 10 Des | 4.3 |
| A-2 | PIC bisa meminta perpanjangan tenggat; pemberi tugas menyetujui atau menolak. Tenggat awal tetap dipakai untuk ukuran tepat waktu (BP 5.7, BR-TLJ-04) | 10 Des | 4.6 |
| A-3 | Ringkasan angka tindak lanjut (BR-TLJ-05) ditampilkan sebagai strip ringkasan di halaman Tindak Lanjut yang mengikuti filter. Tidak ada PRD rekap terpisah. Kartu ringkas di Ikhtisar/Executive Dashboard ditulis di PRD Executive Dashboard dan diarahkan ke halaman ini | 10 Des | 4.3, §6 |
| A-4 | "Diperiksa sendiri" dipertahankan: pemberi tugas boleh menunjuk dirinya sebagai PIC dan memeriksa hasilnya sendiri, dengan penanda dan filter | 10 Des | 4.2, 4.5 |
| A-5 | PRD lama diganti total karena belum diserahkan ke dev | 10 Des | — |
| A-6 | SKK melihat tindak lanjut bersumber Insiden di semua status, hanya baca. Sumber lain tetap hanya yang final. Strip ringkasan dan % tepat waktu SKK hanya menghitung yang final. Menegaskan keputusan 3 Des (revisi D16 untuk Insiden) | 10 Des | FR-TL-13, FR-TL-16, R-2 |
| A-7 | Sumber = objek asal tugas; Asal = cara tugas muncul (Ditugaskan langsung, Saran pemeriksa, Arahan SKK). Filter Asal = Arahan SKK menangkap sumber Arahan SKK dan tindak lanjut insiden dari arahan SKK. Arahan SKK tidak diberi nomor sendiri | 10 Des | FR-TL-01, FR-TL-12, FR-TL-14, F-1 |
| A-8 | Satu komponen Penanda tenggat untuk seluruh platform dengan dua kepadatan (tabel: ikon + tooltip; kartu, Detail, mobile: teks singkat). Kata yang dipakai: Terlambat | 10 Des | FR-TL-15; §8 D-13 (INS-03 tidak diubah) |
| A-9 | Detail dan Pengerjaan tindak lanjut versi mobile wajib saat Go-Live | 10 Des | NFR-TL-07 |
| A-10 | Tindak lanjut bersumber Insiden wajib punya Tujuan: Pemulihan atau Pencegahan. Selaras dengan kolom jenis di daftar tindak lanjut Detail insiden dan dipakai Analitik Insiden (INS-10) | 10 Des | F-1, FR-TL-12, FR-TL-14, FR-TL-16, FR-TL-17 |

Tabel A-2 Selisih dengan perilaku INS-06 yang sudah dibangun

| Perilaku INS-06 | Aturan PRD ini | Dasar |
| --- | --- | --- |
| Unggah lampiran pertama mengubah status ke Dikerjakan (FR-INS-120) | Unggah bukti tidak mengubah status (FR-TL-20) | DL-170 |
| Label "Menunggu verifikasi", aksi "Verifikasi" | "Menunggu pemeriksaan", aksi "Periksa" | DL-164 |
| Tenggat tindak lanjut hanya bisa diubah pemberi tugas | PIC juga bisa meminta perpanjangan (FR-TL-30 s.d. 33) | A-2 |
| Belum ada halaman Tindak Lanjut | Menu dan halaman daftar (4.3) | A-1, A-3 |
| SKK hanya melihat tindak lanjut Selesai atau Dibatalkan, ditambah jumlah yang berjalan (FR-INS-116, P-02) | SKK melihat tindak lanjut insiden di semua status, hanya baca; draf bukti dan catatan progres tidak tampil (FR-TL-16) | A-6 |
| Asal "Saran verifikator" | Asal "Saran pemeriksa" (Tabel F-1) | A-7, DL-164 |
| Penanda tenggat ATB-03 | "Terlambat {n} hari" atau "{n} hari lagi" (FR-TL-15) | A-8, D-13 |
| Tidak ada isian Tujuan | Tujuan (Pemulihan / Pencegahan) wajib untuk tindak lanjut insiden, tampil di baris tindak lanjut Detail insiden, dipakai Analitik Insiden (INS-10) | A-10, Tabel F-1 |
| Pemeriksa melihat bukti selesai, lampiran, dan catatan penyelesaian | Halaman pemeriksaan menampilkan semua isian PIC: daftar bukti dengan pratinjau, catatan progres beserta foto, Rincian, dan alasan pengembalian sebelumnya (FR-TL-23 a–d) | FR-TL-23 |
| Desain board 9.x di artifact Desain Insiden | Detail, pengerjaan, pemeriksaan, tampilan SKK, dan mobile mengikuti §8 Tabel D-1 s.d. D-4. Board 9.x tetap acuan untuk kartu Tindak lanjut di Detail insiden dan Tangani insiden | §8 |

INS-06 sudah dibangun dan tidak diubah. Tabel ini satu-satunya catatan selisih: dev membacanya saat mengerjakan tindak lanjut insiden, dan aturan PRD ini yang berlaku bila berbeda dengan teks INS-06 (PR-02).

## 1. Problem Statement

Setelah ada temuan keamanan, misalnya pencurian kabel, risiko Tinggi, atau KPI kontrak BUJP tidak tercapai, selalu ada pekerjaan lanjutan: memperbaiki pagar, menambah patroli, memasang CCTV, mengawal laporan ke polisi. Saat ini pekerjaan itu ditugaskan lewat rapat, surat, atau pesan, lalu dipantau dengan cara yang berbeda-beda di tiap KKKS \[FAKTA: arahan Mino 10 Des, "semua manual dan beda-beda"\].

Akibatnya ada empat masalah.

1. **Tugas tidak jelas pemiliknya dan mudah terlupa.** Tidak ada satu tempat yang mencatat siapa mengerjakan apa sampai kapan.
2. **Keterlambatan baru ketahuan saat sudah menjadi masalah.** Tidak ada pengingat atau eskalasi.
3. **"Sudah selesai" tanpa bukti.** Pemberi tugas dan SKK Migas tidak bisa membedakan pekerjaan yang benar-benar tuntas dengan yang sekadar dilaporkan tuntas.
4. **Tiap modul punya tindak lanjutnya sendiri.** Insiden, risiko, kontrak, dan arahan SKK menghasilkan pekerjaan yang sama jenisnya, tetapi tidak bisa dipantau di satu daftar \[FAKTA: DL-58, QTN §4 "satu action tracker"\].

Untuk siapa:

- **Pemberi tugas** (PIC insiden, PIC risiko, Pejabat Berwenang KKKS, penyetuju evaluasi kontrak, atau pembuat tindak lanjut Arahan SKK): menugaskan, memantau, dan memeriksa hasil.
- **PIC tindak lanjut** (pengguna KKKS R-04, R-05, R-06): mengerjakan, mencatat kemajuan, dan mengajukan selesai dengan bukti.
- **Pengawas SKK dan Pimpinan SKK** (R-02, R-01): hanya melihat tindak lanjut yang sudah final beserta bukti dan ketepatan waktunya, tanpa aksi (PU-13, KD-01).

Solusi: satu mesin tindak lanjut untuk semua sumber. Setiap tindak lanjut punya satu sumber, satu PIC, satu tenggat, dan satu pemberi tugas yang memeriksa. Selesai hanya lewat bukti yang diperiksa. Terlambat ditandai dan dieskalasi otomatis. Semua tindak lanjut bisa dipantau di satu halaman dengan tabel, filter, dan strip ringkasan.

## 2. Goals & Success Metrics

| Goal | Metric |
| --- | --- |
| Setiap tugas jelas pemiliknya | 100% tindak lanjut punya satu PIC aktif, tenggat, pemberi tugas, dan sumber yang bisa dibuka (BR-TLJ-01) |
| Tugas selesai tepat waktu | ≥ 80% tindak lanjut Selesai sebelum tenggat awal (KPI-06) \[ASUMSI target 80%\] |
| Keterlambatan tidak luput | 100% tindak lanjut terlambat mendapat notifikasi ke PIC dan eskalasi ke pemberi tugas sesuai FR-TL-28 |
| Tenggat tidak dilonggarkan diam-diam | 100% perubahan tenggat menyimpan tenggat awal, pelaku, dan alasan (BR-TLJ-04) |
| Selesai selalu berbukti | 0 tindak lanjut Selesai tanpa minimal satu bukti dan tanpa keputusan pemeriksa (PU-10) |
| Pemeriksaan tidak menahan pekerjaan | ≥ 90% pengajuan selesai diperiksa dalam batas pengingat pemeriksaan (bawaan 3 hari kerja) \[ASUMSI target\] |
| Pemantauan tanpa rekap manual | Pemberi tugas dan SKK bisa melihat jumlah Terlambat dan % tepat waktu per KKKS atau per sumber dari halaman Tindak Lanjut dalam ≤ 3 klik filter |

Guardrail: pengingat dan eskalasi tidak dikirim untuk tindak lanjut Selesai atau Dibatalkan, atau selama Menunggu pemeriksaan; gagal unggah bukti tidak menghapus catatan atau isian lain.

## 3. User Stories

- Sebagai pemberi tugas, saya ingin menugaskan pekerjaan dengan PIC, tenggat, dan bukti yang diminta, agar hasilnya bisa saya periksa.
- Sebagai pemberi tugas, saya ingin melihat semua tugas yang saya berikan beserta yang terlambat dan yang menunggu pemeriksaan saya, agar saya tahu harus turun tangan di mana.
- Sebagai pemberi tugas, saya ingin mengubah tenggat, mengganti PIC, atau membatalkan dengan alasan, agar tugas tetap realistis tanpa menghapus catatan tenggat awal.
- Sebagai pemberi tugas untuk tugas kecil, saya ingin menunjuk diri sendiri sebagai PIC, agar tidak perlu membuat tugas atas nama orang lain.
- Sebagai pengguna KKKS yang ditunjuk sebagai PIC, saya ingin melihat semua tugas saya diurutkan dari tenggat terdekat, agar tahu apa yang dikerjakan lebih dulu.
- Sebagai PIC, saya ingin mencatat kemajuan dengan foto, agar pemberi tugas tahu kondisinya tanpa bertanya.
- Sebagai PIC, saya ingin meminta perpanjangan tenggat dengan alasan, agar tidak tercatat terlambat karena hal di luar kendali saya tanpa sepengetahuan pemberi tugas.
- Sebagai PIC, saya ingin mengunggah bukti lalu mengajukan selesai, dan keterlambatan dihitung sampai saya mengajukan, agar saya tidak tercatat terlambat karena pemeriksaan yang lambat.
- Sebagai Pejabat Berwenang KKKS (R-06), saya ingin melihat ringkasan tindak lanjut organisasi saya per sumber dan wilayah kerja, agar tahu di mana pekerjaan tertahan.
- Sebagai Pengawas SKK (R-02) atau Pimpinan SKK (R-01), saya ingin melihat tindak lanjut yang sudah final beserta bukti dan ketepatan waktunya per KKKS, agar yakin penanganan memang terjadi.

## 4. Requirements & Acceptance Criteria

Prioritas: Wajib harus tersedia saat Go-Live; Penting dapat menyusul.

### 4.1 Sumber dan pemberi tugas

Setiap tindak lanjut punya tepat satu sumber. Aturan kapan tindak lanjut dibuat dan siapa yang boleh membuatnya ditulis di PRD modul sumber; PRD ini memuat ringkasannya di Tabel R-1 agar mesin bisa dibangun tanpa membaca semua PRD modul. Jenis sumber disimpan sebagai daftar yang bisa diperluas (DL-58).

Tabel R-1 Sumber, pembuat, dan pemberi tugas

| Jenis sumber | Dibuat | Siapa yang membuat | Pemberi tugas (juga pemeriksa) | PRD modul |
| --- | --- | --- | --- | --- |
| Insiden | Manual, saat insiden Dalam penanganan | PIC insiden atau Pejabat Berwenang KKKS organisasi | PIC insiden yang sedang berlaku; ikut pindah bila PIC insiden berganti | INS-06 |
| Kerawanan | Manual, selama kerawanan tercatat dan belum naik jadi insiden | Pejabat Berwenang KKKS | Pembuat. Bila kerawanan naik jadi insiden, tindak lanjut yang belum final pindah ke insiden dan pemberi tugasnya menjadi PIC insiden | INS (keputusan 18 Nov §3) |
| Rencana mitigasi | Otomatis, satu per langkah mitigasi saat risiko disetujui | Sistem | PIC risiko yang sedang berlaku | RSK-02 |
| Observasi | Manual, dari Observasi Difinalisasi | Pejabat Berwenang KKKS | Pembuat | RSK-01 |
| Evaluasi kinerja kontrak | Otomatis, satu per butir "Usulkan tindak lanjut" saat evaluasi disetujui di tingkat terakhir | Sistem | Penyetuju tingkat terakhir di sisi KKKS (bawaan R-06); pengguna SKK tidak pernah menjadi pemberi tugas (DL-60) | OPK-04 |
| Arahan SKK | Manual, dari menu Tindak Lanjut | Pengguna KKKS dengan izin "Buat tindak lanjut Arahan SKK" (bawaan R-04, R-05, R-06) | Pembuat | PRD ini (DL-78) |

| ID | Kebutuhan | Kriteria penerimaan | Prioritas |
| --- | --- | --- | --- |
| FR-TL-01 | Setiap tindak lanjut punya tepat satu sumber yang bisa dibuka dua arah | Detail tindak lanjut menampilkan kartu sumber (jenis, nomor, judul, tautan). Detail sumber menampilkan daftar tindak lanjutnya. Pengecualian: sumber Arahan SKK tidak punya halaman sendiri; kartu sumbernya menampilkan tanggal arahan, cara penyampaian, pemberi arahan, dan dokumen, tanpa tautan (A-7). Jenis sumber dan ID sumber disimpan; sumber baru ditambahkan lewat PRD modulnya tanpa mengubah aturan PRD ini | Wajib |
| FR-TL-02 | Pemberi tugas ditentukan sistem menurut Tabel R-1 dan tidak bisa dipilih di form | Given sumber Insiden dan PIC insiden diganti, Then pemberi tugas semua tindak lanjut yang belum Selesai atau Dibatalkan ikut pindah; PIC tindak lanjut, pemberi tugas lama, dan pemberi tugas baru diberi tahu; Riwayat mencatat perpindahan. Aturan yang sama berlaku untuk PIC risiko pada sumber Rencana mitigasi | Wajib |
| FR-TL-03 | Bila pemberi tugas nonaktif, Pejabat Berwenang KKKS lain di organisasi itu bisa mengambil alih peran pemberi tugas | Aksi "Ambil alih pemeriksaan" tampil bagi R-06 organisasi pada tindak lanjut yang pemberi tugasnya nonaktif. Tercatat di Riwayat. Tindak lanjut seperti ini tampil di Tugas saya R-06 sebagai "Pemberi tugas nonaktif" (RKJ-03) | Wajib |
| FR-TL-04 | Tindak lanjut Arahan SKK dibuat dari aksi "Tambah tindak lanjut" di halaman Tindak Lanjut | Aksi tampil hanya bagi pengguna dengan izin "Buat tindak lanjut Arahan SKK"; izin diatur Admin SKK di Role › hak akses (bawaan R-04, R-05, R-06, masing-masing bisa dimatikan). Given pengguna tanpa izin, Then aksi tidak tampil dan permintaan API ditolak (403). Form Tabel F-1 ditambah isian arahan (Tabel F-2). Satu poin arahan = satu tindak lanjut | Wajib |

### 4.2 Buat tindak lanjut

| ID | Kebutuhan | Kriteria penerimaan | Prioritas |
| --- | --- | --- | --- |
| FR-TL-05 | Satu form untuk semua sumber manual | Form berupa dialog (layar penuh di mobile) dengan kartu ringkas sumber di atas dan isian Tabel F-1. Kartu sumber berganti menurut jenis; isian sama. Dari sumber Arahan SKK, isian Tabel F-2 tampil di atas isian F-1. Batal menutup dialog tanpa menyimpan. Sumber otomatis (Rencana mitigasi, Evaluasi kinerja kontrak) tidak memakai form ini; isiannya disalin dari sumber | Wajib |
| FR-TL-06 | PIC dipilih dari pengguna KKKS aktif di organisasi sumber yang cakupannya meliputi lokasi sumber | Combobox dengan pencarian nama. Tiap opsi menampilkan nama, jabatan, dan jumlah tindak lanjut aktif orang itu. Pengguna di luar cakupan (PU-03) dan mitra (BUJP, satuan TNI/Polri) tidak muncul. Pemberi tugas boleh memilih dirinya sendiri (FR-TL-07) | Wajib |
| FR-TL-07 | Pemberi tugas yang menunjuk dirinya sendiri sebagai PIC ditandai "Diperiksa sendiri" (A-4) | Given PIC = pemberi tugas, Then Detail dan baris tabel menampilkan Tag "Diperiksa sendiri", Riwayat mencatat "Dikerjakan dan diperiksa sendiri" saat Selesai, dan tidak ada pemeriksaan kedua. Untuk sumber Insiden, pemeriksaan kedua terjadi saat penutupan insiden (INS-03). Tag ini juga tampil di tampilan SKK dan bisa disaring (FR-TL-12) | Wajib |
| FR-TL-08 | Tenggat diisi sebagai durasi (bawaan) atau tanggal pasti | Durasi \[nilai\]\[satuan\]: Hari kerja (bawaan), Minggu, Bulan; batas 1–180 hari kerja, 1–36 minggu, 1–8 bulan. 1 minggu = 5 hari kerja. 1 bulan = tanggal sama di bulan berikutnya, digeser ke hari kerja berikutnya bila jatuh di akhir pekan atau libur. Durasi dihitung dari hari dibuat (manual) atau hari sumber disetujui (otomatis); perkiraan tanggal tampil di bawah isian. Tanggal pasti tidak boleh sebelum hari ini. Kalender kerja RSK-05, zona WIB. Given 1 Minggu dibuat Senin 19 Okt 2026, Then tenggat Senin 26 Okt 2026. Given 1 Bulan dibuat Kamis 15 Okt 2026, Then 15 Nov jatuh Minggu sehingga tenggat Senin 16 Nov 2026 | Wajib |
| FR-TL-09 | Setiap tindak lanjut mendapat nomor unik | Format TL-\[kode KKKS\]-\[tahun\]-\[urut 4 digit\], mis. TL-SEN-2026-0041. Urutan dipakai bersama semua sumber dalam satu organisasi. Nomor tidak berubah dan tidak dipakai ulang | Wajib |
| FR-TL-10 | Status awal Belum dimulai; PIC dan pemberi tugas diberi tahu | Toast "Tindak lanjut {nomor} ditugaskan ke {nama}." PIC mendapat notifikasi di aplikasi dan email tugas baru (RSK-07). Detail sumber langsung menampilkan baris baru. Given sisa tenggat sejak dibuat ≤ 3 hari kerja, Then pengingat tenggat dikirim bersamaan dengan notifikasi tugas baru (menutup P-06 lama) | Wajib |

Tabel F-1 Isian tindak lanjut

| Isian | Wajib | Aturan | Label UI |
| --- | --- | --- | --- |
| Sumber | — | Terisi otomatis, tidak bisa diubah | Kartu sumber |
| Asal | — | Terisi otomatis menurut cara pembuatan: Ditugaskan langsung, Saran pemeriksa, atau Arahan SKK (INS-06 FR-INS-111, 112). Sumber Arahan SKK selalu berasal Arahan SKK. Tidak bisa diubah | Label di bawah kartu sumber: "Dari saran pemeriksa" atau "Dari arahan SKK" |
| Tindakan | Ya | Teks 10–300 karakter | "Tindakan" |
| Jenis tindakan | Ya | Pilih satu: Lapor aparat, Perbaikan aset, Pengamanan fisik, Patroli, Teknologi/CCTV, Lainnya. Sumber otomatis memakai Lainnya bila tidak disalin dari sumbernya | "Jenis tindakan" |
| Tujuan | Ya, untuk sumber Insiden | Pilih satu: Pemulihan (memulihkan kondisi akibat insiden) atau Pencegahan (mencegah insiden serupa terulang). Hanya tampil untuk sumber Insiden, dari asal mana pun; sumber lain tidak menyimpan isian ini \[ASUMSI: belum ada kebutuhan di modul lain\]. Tanpa nilai bawaan, kecuali form dibuka dari tombol "Buat tindak lanjut pencegahan" di Analitik Insiden (INS-10 FR-ANI-44): terisi Pencegahan dan tetap bisa diubah. Bisa diubah pemberi tugas selama belum Selesai/Dibatalkan, tercatat di Riwayat. Dipakai INS-10 untuk hitungan TL Pencegahan dan tanda insiden berulang tanpa pencegahan. Berbeda dari Jenis tindakan: Jenis tindakan = apa yang dikerjakan, Tujuan = untuk apa (A-10) | "Tujuan"; opsi "Pemulihan", "Pencegahan" |
| PIC | Ya | FR-TL-06 | "Dikerjakan oleh" |
| Tenggat | Ya | FR-TL-08 | "Tenggat" |
| Bukti yang diminta | Tidak | Teks maks. 200 karakter, mis. "Foto pagar setelah diperbaiki" | "Bukti yang diminta" |

Tabel F-2 Isian tambahan sumber Arahan SKK

| Isian | Wajib | Aturan |
| --- | --- | --- |
| Tanggal arahan | Ya | Tidak di masa depan |
| Cara penyampaian | Ya | Rapat, Surat, Kunjungan lapangan, Lisan, Lainnya |
| Pemberi arahan | Ya | Teks maks. 120 karakter, mis. nama dan jabatan di SKK Migas |
| Dokumen arahan | Tidak | Lampiran, aturan Tabel L-1 |

### 4.3 Halaman Tindak Lanjut

Menu "Tindak lanjut" tampil di sidebar untuk semua role bisnis. Halaman berisi strip ringkasan, filter, dan tabel. Tidak ada tampilan Papan (A-1).

| ID | Kebutuhan | Kriteria penerimaan | Prioritas |
| --- | --- | --- | --- |
| FR-TL-11 | Pintasan cakupan untuk pengguna KKKS: Ditugaskan ke saya (bawaan), Saya tugaskan, Semua | Ditugaskan ke saya = PIC adalah pengguna itu. Saya tugaskan = pemberi tugas adalah pengguna itu (termasuk Diperiksa sendiri). Semua = seluruh tindak lanjut organisasi dalam cakupan pengguna (PU-03). Pintasan terakhir yang dipilih diingat per pengguna. Pengguna SKK tidak mendapat pintasan ini | Wajib |
| FR-TL-12 | Filter dan pencarian | Cari nomor atau tindakan. Pengguna KKKS: status, Terlambat, Tenggat minggu ini, jenis sumber, asal, tujuan, PIC, pemberi tugas, wilayah kerja, Diperiksa sendiri, Tampilkan yang dibatalkan. Pengguna SKK: KKKS (pilih banyak), status (semua status untuk sumber Insiden; Selesai dan Dibatalkan untuk sumber lain, FR-TL-16), ketepatan (Tepat waktu, Terlambat), jenis sumber, asal, tujuan, wilayah kerja, periode selesai, Diperiksa sendiri. Given filter Asal = Arahan SKK, Then hasilnya memuat tindak lanjut bersumber Arahan SKK dan tindak lanjut bersumber Insiden yang dibuat dari arahan SKK. Beberapa filter = DAN. Filter aktif tampil sebagai AppliedFilter dengan Hapus semua. Filter dan pencarian tersimpan di URL agar bisa dibagikan | Wajib |
| FR-TL-13 | Strip ringkasan di atas tabel mengikuti pintasan, filter, dan pencarian yang aktif (A-3) | KKKS: Belum dimulai · Dikerjakan · Menunggu pemeriksaan · Terlambat · Selesai · % tepat waktu. SKK: Selesai · Dibatalkan · % tepat waktu · Terlambat saat selesai. Strip SKK hanya menghitung tindak lanjut Selesai dan Dibatalkan; tindak lanjut insiden yang belum final tampil di tabel tetapi tidak dihitung (FR-TL-16). % tepat waktu = Selesai dengan tanggal pengajuan ≤ tenggat awal ÷ semua Selesai dalam filter; tampil "—" bila belum ada yang Selesai. Klik satu angka menerapkan filter itu. Given filter KKKS = A dan jenis sumber = Insiden, Then semua angka hanya menghitung tindak lanjut KKKS A bersumber Insiden. Given pengguna KKKS memilih Saya tugaskan, Then angka Menunggu pemeriksaan sama dengan jumlah pengajuan yang menunggu keputusannya | Wajib |
| FR-TL-14 | Tabel tindak lanjut | Kolom KKKS: Nomor, Tindakan (maks. 2 baris), Sumber (ikon jenis + nomor, bisa diklik; sumber Arahan SKK tampil "Arahan SKK · {tanggal arahan} · {cara penyampaian}" tanpa tautan; label "Dari saran pemeriksa" atau "Dari arahan SKK" di bawahnya bila asal bukan Ditugaskan langsung), PIC, Pemberi tugas, Tenggat, Status. Kolom SKK: KKKS, Nomor, Tindakan, Sumber, Status, Tanggal selesai, Ketepatan. Urutan bawaan: Terlambat (paling lama di atas), lalu tenggat terdekat; Selesai dan Dibatalkan paling bawah. Kolom bisa diurutkan. Klik baris membuka Detail. 25 baris per halaman (Pagination). Baris yang menunggu tindakan pengguna (PIC: Belum dimulai, Dikerjakan, dikembalikan; pemberi tugas: Menunggu pemeriksaan, permintaan perpanjangan) diberi label "Perlu Anda kerjakan" atau "Perlu Anda periksa" | Wajib |
| FR-TL-15 | Tampilan tenggat | Satu komponen Penanda tenggat untuk seluruh platform dengan dua kepadatan (A-8). Tabel desktop: tanggal lengkap ("28 Okt 2026"), lalu ikon di kanannya: peringatan merah bila terlambat, jam kuning bila sisa ≤ 3 hari kerja; tanggal ikut berwarna. Jumlah hari tampil di tooltip yang terbuka lewat hover dan fokus keyboard: "Terlambat {n} hari kerja" atau "{n} hari kerja lagi"; pembaca layar membaca teks yang sama. Kartu, Detail, dan mobile (< 768 px): tanggal + teks singkat "Terlambat {n} hari" atau "{n} hari lagi", tanpa bergantung pada tooltip. Menunggu pemeriksaan: jumlah hari berhenti di tanggal pengajuan (FR-TL-27). Tenggat yang pernah diubah tidak diberi penanda di tabel; Detail menampilkan "Tenggat awal {tanggal}" bila berbeda dari tenggat berlaku. Warna tidak menjadi satu-satunya penanda (bentuk ikon berbeda) | Wajib |
| FR-TL-16 | Pengguna SKK melihat tindak lanjut menurut jenis sumbernya (A-6) | Sumber Insiden: SKK melihat semua tindak lanjut dari insiden yang sudah disetujui, di semua status, hanya baca. Yang tampil: tindakan, jenis tindakan, tujuan, PIC, pemberi tugas, status, tenggat, tenggat awal, Riwayat, dan bukti yang sudah diajukan (bertag "Belum diperiksa" sampai disetujui; daftar file dengan ukuran, pengunggah, waktu unggah, dan Pratinjau). Given asal Arahan SKK, Then tampil kartu Arahan SKK berisi isi arahan, pemberi arahan, dan waktu disampaikan. Draf bukti dan catatan progres tidak tampil dan tidak dikirim ke browser \[catatan progres: ASUMSI, konfirmasi ke KKKS\]. Sumber lain: SKK hanya melihat tindak lanjut Selesai atau Dibatalkan yang sumbernya sudah final menurut PRD modulnya; status lain tidak dikirim ke browser. Given SKK membuka tautan tindak lanjut non-insiden yang belum final, Then tampil StatusPage "Tindak lanjut ini belum tersedia", bukan akses ditolak. SKK tidak punya aksi apa pun (PU-13, KD-01) | Wajib |
| FR-TL-17 | Unduh daftar | Tombol Unduh mengunduh baris sesuai filter aktif sebagai Excel (.xlsx), dengan kolom tabel ditambah Jenis tindakan, Tujuan, Tenggat awal, Tanggal pengajuan, Tanggal selesai, Ketepatan, Diperiksa sendiri. Maks. 10.000 baris; lebih dari itu tampil pesan V-1. Setiap unduhan tercatat di Jejak Audit | Penting |

### 4.4 Detail dan pengerjaan

Detail tindak lanjut berisi kartu judul (nomor, tindakan, Tag status, Tag Diperiksa sendiri bila ada), kartu Sumber, kartu Pengerjaan, dan kolom kanan Rincian (PIC, pemberi tugas, tenggat, tenggat awal bila berbeda, jenis tindakan, tujuan untuk sumber Insiden) serta Riwayat. Kartu Pengerjaan mengikuti board T14N.

Tabel S-1 Status

| Status | Tag | Arti | Masuk lewat |
| --- | --- | --- | --- |
| Belum dimulai | netral | Ditugaskan, belum ada aktivitas | Dibuat (FR-TL-10) |
| Dikerjakan | info | PIC sudah mulai | Mulai kerjakan atau catatan progres pertama (FR-TL-19), Kembalikan (FR-TL-24), Tarik pengajuan (FR-TL-22) |
| Menunggu pemeriksaan | caution | Bukti diajukan, menunggu pemberi tugas | Ajukan selesai (FR-TL-21) |
| Selesai | success | Bukti disetujui; final | Setujui (FR-TL-23) |
| Dibatalkan | muted | Tidak berlaku lagi; data tetap | Batalkan (FR-TL-35) atau sumber dibatalkan (FR-TL-36) |

Terlambat bukan status, melainkan Tag yang dihitung saat dibaca. Tindak lanjut yang dikembalikan berstatus Dikerjakan dengan Tag tambahan "Dikembalikan" sampai diajukan lagi.

Tabel T-1 Aksi dan transisi

| Aksi | Dari | Ke | Siapa | Syarat |
| --- | --- | --- | --- | --- |
| Mulai kerjakan / catatan progres pertama | Belum dimulai | Dikerjakan | PIC | — |
| Ajukan selesai | Belum dimulai, Dikerjakan | Menunggu pemeriksaan | PIC | ≥ 1 bukti; tidak ada bukti yang masih mengunggah atau gagal |
| Tarik pengajuan | Menunggu pemeriksaan | Dikerjakan | PIC | Pemberi tugas belum memutuskan |
| Setujui | Menunggu pemeriksaan | Selesai | Pemberi tugas | Konfirmasi dialog |
| Kembalikan | Menunggu pemeriksaan | Dikerjakan | Pemberi tugas | Alasan 10–500 karakter |
| Batalkan | Semua kecuali Selesai, Dibatalkan | Dibatalkan | Pemberi tugas | Alasan 10–500 karakter; tidak tersedia untuk sumber Rencana mitigasi (FR-TL-37) |

| ID | Kebutuhan | Kriteria penerimaan | Prioritas |
| --- | --- | --- | --- |
| FR-TL-18 | Kartu Pengerjaan menampilkan stepper status | Stepper 4 langkah: Belum dimulai → Dikerjakan → Menunggu pemeriksaan → Selesai. Dikembalikan tetap di langkah Dikerjakan. Dibatalkan mengganti stepper dengan banner alasan pembatalan | Wajib |
| FR-TL-19 | Status Belum dimulai berubah ke Dikerjakan hanya lewat tindakan PIC | Lewat tombol "Mulai kerjakan" (satu kali tekan, tanpa konfirmasi) atau catatan progres pertama, mana yang lebih dulu. Unggah bukti tidak mengubah status (FR-TL-20). Waktu dan pelaku tercatat di Riwayat. Pemberi tugas tidak diberi notifikasi. Status tidak bisa kembali ke Belum dimulai. Gagal simpan → status tetap dan PIC diminta mencoba lagi | Wajib |
| FR-TL-20 | PIC menambah catatan progres dan mengunggah bukti | Catatan progres: teks 1–500 karakter, boleh dengan foto (Tabel L-1), bisa ditambah berkali-kali pada Belum dimulai, Dikerjakan, dan Menunggu pemeriksaan; tidak bisa diubah atau dihapus; pemberi tugas mendapat notifikasi di aplikasi. Bukti: diunggah di bagian "Selesaikan" (Tabel L-1), berstatus "belum diajukan" dan bisa dihapus sampai diajukan. Bila "Bukti yang diminta" diisi, isinya tampil di atas area unggah. Unggah bukti tidak mengubah status (DL-170) | Wajib |
| FR-TL-21 | PIC mengajukan selesai | Tombol "Ajukan selesai" aktif bila ada ≥ 1 bukti dan tidak ada yang masih mengunggah atau gagal; tanpa bukti, tombol nonaktif dengan teks bantu "Lampirkan minimal satu bukti untuk mengajukan selesai." dan server menolak (PU-10). Catatan penyelesaian opsional, maks. 500 karakter. Dialog konfirmasi menampilkan ringkasan bukti. Berhasil → status Menunggu pemeriksaan, bukti terkunci, tanggal pengajuan tercatat, pemberi tugas mendapat notifikasi dan email | Wajib |
| FR-TL-22 | PIC menarik pengajuan sebelum diperiksa | Tombol "Tarik pengajuan" tampil selama Menunggu pemeriksaan. Berhasil → Dikerjakan, bukti terbuka lagi, tanggal pengajuan itu tidak dipakai. Given pemberi tugas sudah memutuskan lebih dulu, Then toast gagal "Pengajuan sudah diperiksa oleh {nama} dan tidak bisa ditarik." dan halaman memuat status terbaru | Wajib |

### 4.5 Pemeriksaan

| ID | Kebutuhan | Kriteria penerimaan | Prioritas |
| --- | --- | --- | --- |
| FR-TL-23 | Pemberi tugas memeriksa lalu menyetujui | Bagian Pemeriksaan tampil bagi pemberi tugas saat Menunggu pemeriksaan: bukti yang diminta, daftar bukti dengan pratinjau di halaman (SidePanel), catatan penyelesaian, catatan progres, tanggal pengajuan, dan apakah diajukan tepat waktu. Setujui lewat dialog yang menyebut bahwa tindak lanjut tidak bisa dibuka kembali. Berhasil → Selesai, bukti menjadi resmi, tanggal selesai = tanggal pengajuan, PIC diberi tahu. Given Diperiksa sendiri, Then dialog berjudul "Periksa pekerjaan Anda sendiri?" dan tetap bisa dilanjutkan. Semua isian PIC harus terlihat tanpa membuka tab lain: (a) bukti tampil sebagai daftar file: jenis, nama, ukuran, pengunggah, waktu unggah, dengan Pratinjau (panel samping) dan Unduh per file serta Unduh semua; (b) catatan progres tampil di kolom utama di bawah bagian Pemeriksaan, lengkap beserta tautan foto progresnya; (c) Rincian tampil di halaman yang sama: jenis tindakan, tujuan, asal, tenggat, tenggat awal; (d) Given pengajuan ke-2 atau lebih setelah Dikembalikan, Then di atas bukti tampil "Dikembalikan sebelumnya" berisi alasan, pemeriksa, dan waktu, dan bukti yang ditambahkan setelah dikembalikan bertag "Baru" (PR-13) | Wajib |
| FR-TL-24 | Pemberi tugas mengembalikan dengan alasan | Alasan 10–500 karakter. Berhasil → Dikerjakan dengan Tag "Dikembalikan", bukti boleh dihapus atau diganti, alasan tampil sebagai banner di atas kartu Pengerjaan bagi PIC, PIC mendapat notifikasi dan email, hitungan keterlambatan berjalan lagi | Wajib |
| FR-TL-25 | Selesai bersifat final | Tidak ada aksi membuka kembali. Bila ternyata belum tuntas, pemberi tugas membuat tindak lanjut baru dari sumber yang sama (PU-09) | Wajib |
| FR-TL-26 | Pemberi tugas diingatkan bila pemeriksaan tertunda | Given pengajuan belum diputus selama batas pengingat pemeriksaan (Konfigurasi Modul grup "Tindak lanjut", bawaan 3 hari kerja, nilai 1–10; DL-166), Then pemberi tugas mendapat satu pengingat. Nilai yang berlaku disimpan per pengajuan. Pengajuan itu tampil di Tugas saya pemberi tugas sebagai "Periksa tindak lanjut" dengan lama menunggu (RKJ-03) | Wajib |

### 4.6 Tenggat, keterlambatan, dan perpanjangan

| ID | Kebutuhan | Kriteria penerimaan | Prioritas |
| --- | --- | --- | --- |
| FR-TL-27 | Keterlambatan dihitung sampai tanggal pengajuan yang akhirnya disetujui | Terlambat {n} = hari kerja sejak tenggat yang berlaku sampai hari ini, atau sampai tanggal pengajuan bila Menunggu pemeriksaan. Given diajukan sebelum tenggat lalu disetujui sesudahnya, Then tepat waktu. Given dikembalikan, Then hitungan berjalan lagi sampai pengajuan berikutnya. Ketepatan untuk KPI-06 dan % tepat waktu (FR-TL-13) memakai tenggat awal | Wajib |
| FR-TL-28 | Pengingat dan eskalasi | Saat sisa ≤ 3 hari kerja: Tag Mendekati batas dan satu pengingat ke PIC (aplikasi + email). Hari pertama terlambat: notifikasi ke PIC. Terlambat 3 hari kerja: eskalasi ke pemberi tugas, tercatat di Riwayat. Masing-masing sekali per tenggat; dihitung ulang bila tenggat berubah. Tidak dikirim selama Menunggu pemeriksaan, dan berhenti saat Selesai atau Dibatalkan (BR-TLJ-03, AB-12 \[USULAN 3 hari kerja\]) | Wajib |
| FR-TL-29 | Pemberi tugas mengubah tenggat langsung dengan alasan | Aksi "Ubah tenggat" untuk semua status kecuali Selesai dan Dibatalkan. Alasan 10–500 karakter. Tenggat awal tetap tersimpan dan tampil. PIC diberi tahu | Wajib |
| FR-TL-30 | PIC meminta perpanjangan tenggat (A-2) | Aksi "Minta perpanjangan" bagi PIC pada Belum dimulai dan Dikerjakan, tidak tersedia bila PIC = pemberi tugas (cukup Ubah tenggat). Isian: tenggat baru (setelah tenggat yang berlaku, maks. +180 hari kerja) dan alasan 10–500 karakter. Satu permintaan menunggu per tindak lanjut; selama menunggu, aksi berganti "Batalkan permintaan". Pemberi tugas mendapat notifikasi, email, dan item Tugas saya "Perpanjangan tenggat" | Wajib |
| FR-TL-31 | Pemberi tugas memutus permintaan perpanjangan | Banner di Detail: "{PIC} meminta tenggat diundur ke {tanggal}: {alasan}" dengan Setujui dan Tolak. Setujui → tenggat berlaku = tanggal yang diminta, tenggat awal tetap. Tolak → alasan 10–500 karakter wajib, tenggat tidak berubah. PIC diberi tahu. Pemberi tugas boleh mengubah tanggal sebelum menyetujui; yang tersimpan adalah tanggal yang disetujui | Wajib |
| FR-TL-32 | Permintaan perpanjangan gugur otomatis | Given permintaan masih menunggu saat PIC mengajukan selesai, tindak lanjut dibatalkan, atau pemberi tugas mengubah tenggat langsung, Then permintaan berstatus Gugur dan tercatat di Riwayat | Wajib |
| FR-TL-33 | Permintaan diajukan setelah terlambat tetap dihitung terlambat | Given PIC meminta perpanjangan saat sudah terlambat lalu disetujui, Then Tag Terlambat hilang mulai saat disetujui, tetapi ketepatan untuk KPI-06 tetap dihitung dari tenggat awal | Wajib |
| FR-TL-34 | Pemberi tugas mengganti PIC dengan alasan | Aksi "Ganti PIC" pada Belum dimulai dan Dikerjakan; pilihan mengikuti FR-TL-06; alasan 10–500 karakter. PIC lama dan baru diberi tahu; bukti yang belum diajukan tetap tersimpan. Bila PIC nonaktif, Admin KKKS (R-04) juga bisa mengganti PIC; tindak lanjut seperti ini tampil di Tugas saya R-04 dan pemberi tugas sebagai "PIC tindak lanjut nonaktif" | Wajib |

### 4.7 Pembatalan dan dampak ke sumber

| ID | Kebutuhan | Kriteria penerimaan | Prioritas |
| --- | --- | --- | --- |
| FR-TL-35 | Pemberi tugas membatalkan dengan alasan | Dialog destructive dengan alasan 10–500 karakter. Berhasil → Dibatalkan, tidak dihitung terlambat, PIC diberi tahu. Tidak bisa dibatalkan bila Selesai | Wajib |
| FR-TL-36 | Tindak lanjut ikut batal bila sumbernya dibatalkan | Given Observasi atau kerawanan sumber dibatalkan, atau kontrak sumber dianulir, Then tindak lanjut yang belum Selesai menjadi Dibatalkan dengan alasan "Sumber {nomor} dibatalkan" dan PIC diberi tahu. Penutupan insiden dan risiko tidak otomatis membatalkan; penutup memilih Lanjutkan atau Batalkan semua (INS-06 FR-INS-56, RSK-02 FR-MT-18). Untuk sumber Insiden, perilaku saat insiden ditutup, Dibatalkan, diubah jenis, Digabung (tindak lanjut pindah ke insiden tujuan, pemberi tugas menjadi PIC insiden tujuan, Riwayat "Dipindah dari {nomor} karena digabung"), dan Dibuka kembali mengikuti INS-06 FR-INS-56. Detail tindak lanjut yang insidennya sudah ditutup menampilkan banner "Insiden sumber sudah ditutup {tanggal}. Tindak lanjut ini tetap berjalan sampai diperiksa." | Wajib |
| FR-TL-37 | Tindak lanjut dari Rencana mitigasi tidak bisa dibatalkan langsung | Aksi Batalkan tidak tampil; Detail menampilkan "Untuk menghentikannya, lakukan penilaian ulang risiko." Pembatalan hanya lewat penilaian ulang, penutupan, atau pembatalan risiko (RSK-02) | Wajib |
| FR-TL-38 | Kemajuan tercermin di sumber | Detail sumber menampilkan daftar tindak lanjut dengan status dan tenggat terbaru. Given semua tindak lanjut Rencana mitigasi Selesai, Then risiko ditandai Perlu ditinjau (RSK-02) | Wajib |

### 4.8 Lampiran

Tabel L-1 Lampiran tindak lanjut (aturan unggah Insiden 7 Des, LC-06)

| Jenis | Format | Batas |
| --- | --- | --- |
| Foto | JPG, PNG, HEIC; dikompres otomatis | Maks. 10 MB per file |
| Dokumen | PDF, DOCX, XLSX | Maks. 10 MB per file |
| Video | MP4, MOV, WEBM; dikompres ke MP4 | Maks. 10 MB setelah kompresi, maks. 3 video |
| Total | — | Maks. 10 file per catatan progres, 10 file bukti per pengajuan |

Dokumen (DOCX, XLSX) hanya untuk bukti dan dokumen arahan, tidak untuk foto catatan progres. Teks batas dan pesan galat sama dengan unggah di modul Insiden.

Tabel R-2 Hak per role

| Aksi | Pemberi tugas | PIC | R-06 organisasi | R-04 Admin KKKS | Pengguna KKKS lain dalam cakupan | R-01, R-02 SKK |
| --- | --- | --- | --- | --- | --- | --- |
| Lihat daftar dan detail | Ya | Ya | Ya | Ya | Ya | Insiden: semua status, hanya baca; sumber lain: hanya Selesai/Dibatalkan (FR-TL-16) |
| Buat tindak lanjut | Menurut Tabel R-1 | Menurut Tabel R-1 | Menurut Tabel R-1 | Arahan SKK (izin) | Arahan SKK (izin) | Tidak |
| Ubah tenggat, ganti PIC, batalkan, putus perpanjangan | Ya | Tidak, kecuali juga pemberi tugas | Hanya saat mengambil alih (FR-TL-03) | Hanya ganti PIC nonaktif | Tidak | Tidak |
| Mulai, catatan progres, bukti, ajukan, tarik, minta perpanjangan | Hanya bila juga PIC | Ya | Tidak | Tidak | Tidak | Tidak |
| Setujui atau kembalikan | Ya | Tidak, kecuali juga pemberi tugas | Hanya saat mengambil alih | Tidak | Tidak | Tidak |
| Lihat bukti | Ya | Ya | Ya | Ya | Ya | Bukti resmi tindak lanjut Selesai; untuk sumber Insiden juga bukti yang sudah diajukan, bertag "Belum diperiksa"; tiap lihat dan unduh tercatat di log akses |

Tabel V-1 Validasi

| Isian | Kondisi | Pesan | Posisi |
| --- | --- | --- | --- |
| Tindakan | Kosong atau < 10 karakter | Tulis tindakan minimal 10 karakter. | Di bawah isian |
| Tujuan (sumber Insiden) | Kosong | Pilih tujuan tindak lanjut. | Di bawah isian |
| PIC | Kosong | Pilih siapa yang mengerjakan. | Di bawah isian |
| Tenggat (durasi) | Di luar batas | Isi durasi antara 1 dan {batas} {satuan}. | Di bawah isian |
| Tenggat (tanggal) | Sebelum hari ini | Tanggal tidak boleh sebelum hari ini. | Di bawah isian |
| Tenggat baru (perpanjangan) | Tidak setelah tenggat yang berlaku | Pilih tanggal setelah {tenggat berlaku}. | Di bawah isian |
| Alasan | < 10 karakter | Tulis alasan minimal 10 karakter. | Di bawah isian |
| Catatan progres | Kosong | Tulis catatan progres. | Di bawah isian |
| Tanggal arahan | Di masa depan | Tanggal arahan tidak boleh setelah hari ini. | Di bawah isian |
| Ajukan selesai | Tanpa bukti (API) | Lampirkan minimal satu bukti untuk mengajukan selesai. | Respons 422 |
| Ajukan selesai | Bukti masih mengunggah atau gagal (API) | Tunggu semua lampiran selesai diunggah atau hapus yang gagal. | Respons 409 |
| Unduh | > 10.000 baris | Terlalu banyak baris untuk diunduh. Persempit filter, maks. 10.000 baris. | Toast |

Tabel U-1 Umpan balik UI

| # | Kondisi | Yang terjadi | Komponen |
| --- | --- | --- | --- |
| 1 | Daftar memuat | Skeleton baris tabel dan strip ringkasan | Skeleton |
| 2 | Daftar gagal dimuat | StatusPage dengan Muat ulang | StatusPage |
| 3 | Ditugaskan ke saya kosong | "Tidak ada tugas untuk Anda." | EmptyState |
| 4 | Hasil filter kosong | "Tidak ada tindak lanjut yang cocok." + Hapus filter | EmptyState |
| 5 | Tindak lanjut dibuat | Toast "Tindak lanjut {nomor} ditugaskan ke {nama}." | Toast |
| 6 | Mulai kerjakan | Status berubah tanpa toast | Stepper |
| 7 | Catatan progres ditambah | Toast "Catatan ditambahkan." | Toast |
| 8 | Ajukan selesai | Toast "Tindak lanjut diajukan untuk diperiksa." | Toast |
| 9 | PIC membuka tindak lanjut yang dikembalikan | Banner berisi siapa, kapan, alasan, dan "Keterlambatan dihitung lagi sejak dikembalikan." | Banner |
| 10 | Setujui | Toast "Tindak lanjut {nomor} selesai." | Toast |
| 11 | Kembalikan | Toast "Tindak lanjut dikembalikan ke {nama PIC}." | Toast |
| 12 | Permintaan perpanjangan dikirim | Toast "Permintaan perpanjangan dikirim ke {nama}." | Toast |
| 13 | Perpanjangan disetujui/ditolak | PIC melihat banner hasil dan alasan (bila ditolak) di Detail | Banner |
| 14 | Simpan gagal (server) di dialog | Pesan galat di dalam dialog, isian tidak hilang | Banner |
| 15 | Membuka tindak lanjut di luar cakupan | StatusPage "Anda tidak punya akses ke tindak lanjut ini." | StatusPage |
| 16 | Status berubah oleh orang lain saat halaman terbuka | Toast "Tindak lanjut ini baru saja diubah oleh {nama}." dan Detail memuat ulang | Toast |

Tabel H-1 Riwayat (terbaru di atas; catatan progres tidak masuk Riwayat)

| # | Kejadian | Isi baris |
| --- | --- | --- |
| 1 | Dibuat | "Dibuat oleh {nama}" atau "Dibuat dari {jenis sumber} oleh sistem" |
| 2 | Mulai dikerjakan | "Mulai dikerjakan oleh {nama}" |
| 3 | Tenggat diubah | "Tenggat diubah oleh {nama}" · "{lama} → {baru}" + alasan |
| 4 | Perpanjangan diminta / disetujui / ditolak / gugur | "{nama} meminta perpanjangan ke {tanggal}" + alasan; "Disetujui oleh {nama}"; "Ditolak oleh {nama}" + alasan; "Permintaan gugur" + sebab |
| 5 | PIC diganti | "PIC diganti oleh {nama}" · "{lama} → {baru}" + alasan |
| 6 | Pemberi tugas berpindah | "Pemberi tugas berpindah ke {nama}" · sebab (PIC insiden/risiko berganti, ambil alih) |
| 7 | Eskalasi | "Eskalasi terlambat {n} hari kerja dikirim ke {nama}" |
| 8 | Diajukan selesai | "Diajukan selesai oleh {nama}" + Tag Terlambat bila setelah tenggat + catatan penyelesaian |
| 9 | Pengajuan ditarik | "Pengajuan ditarik oleh {nama}" |
| 10 | Dikembalikan | "Dikembalikan oleh {nama}" + alasan |
| 11 | Selesai | "Diperiksa selesai oleh {nama}" atau "Dikerjakan dan diperiksa sendiri oleh {nama}" |
| 12 | Dibatalkan | "Dibatalkan oleh {nama}" + alasan, atau "Dibatalkan sistem: sumber {nomor} dibatalkan" |

### 4.9 Skenario Utama

**SK-01 · PIC insiden menugaskan perbaikan pagar (FR-TL-05, 06, 08, 10)**\
Given Andi Pratama adalah PIC insiden INS-SEN-2026-0010 yang Dalam penanganan\
When ia menambah tindak lanjut "Perbaiki pagar Pos 3" dengan PIC Rudi Hartono dan tenggat 5 hari kerja pada Jumat 30 Okt 2026\
Then terbentuk TL-SEN-2026-0041 berstatus Belum dimulai dengan tenggat Jumat 6 Nov 2026, pemberi tugas Andi, dan Rudi mendapat notifikasi serta email

**SK-02 · Unggah bukti tidak memulai pekerjaan (FR-TL-19, 20)**\
Given TL-SEN-2026-0041 Belum dimulai\
When Rudi mengunggah foto pagar ke bagian Selesaikan\
Then status tetap Belum dimulai dan foto berstatus "belum diajukan"; When Rudi menambah catatan progres "Material sudah dipesan", Then status menjadi Dikerjakan dan Riwayat mencatat "Mulai dikerjakan oleh Rudi Hartono"

**SK-03 · Diajukan tepat waktu, diperiksa terlambat (FR-TL-21, 23, 27)**\
Given tenggat Jumat 6 Nov 2026\
When Rudi mengajukan selesai Kamis 5 Nov dan Andi menyetujui Selasa 10 Nov\
Then status Selesai dengan tanggal selesai 5 Nov dan ketepatan Tepat waktu

**SK-04 · Dikembalikan lalu terlambat (FR-TL-24, 27)**\
Given Rudi mengajukan Kamis 5 Nov\
When Andi mengembalikan Jumat 6 Nov dengan alasan "Foto belum menunjukkan pagar sisi timur" dan Rudi mengajukan lagi Senin 9 Nov\
Then Tag "Dikembalikan" tampil sampai pengajuan kedua, dan setelah disetujui ketepatan tercatat Terlambat 1 hari kerja

**SK-05 · Perpanjangan disetujui (FR-TL-30, 31, 33)**\
Given tenggat berlaku Jumat 6 Nov 2026\
When Rudi meminta perpanjangan ke Jumat 13 Nov dengan alasan "Material dari vendor terlambat" dan Andi menyetujui\
Then tenggat berlaku 13 Nov, tenggat awal 6 Nov tetap tampil, dan bila Rudi mengajukan 12 Nov ketepatan untuk KPI-06 dihitung Terlambat terhadap tenggat awal

**SK-06 · Diperiksa sendiri (FR-TL-07, 23)**\
Given Andi menambah tindak lanjut "Lapor ke Polsek" dengan PIC dirinya sendiri\
When Andi mengajukan selesai lalu menyetujui\
Then dialog berjudul "Periksa pekerjaan Anda sendiri?", Riwayat mencatat "Dikerjakan dan diperiksa sendiri", dan Tag Diperiksa sendiri tampil juga bagi SKK

**SK-07 · Pejabat melihat ringkasan per sumber (FR-TL-11, 12, 13)**\
Given R-06 KKKS Sentosa membuka Tindak lanjut › Semua\
When ia memilih jenis sumber Insiden dan wilayah kerja Andalas Selatan\
Then strip ringkasan dan tabel hanya menghitung tindak lanjut bersumber Insiden di WK itu, dan klik angka Terlambat menyaring tabel ke yang terlambat

**SK-08 · SKK membandingkan KKKS (FR-TL-13, 16)**\
Given Pengawas SKK membuka Tindak lanjut\
When ia memilih KKKS A lalu KKKS B\
Then strip menampilkan Selesai, Dibatalkan, dan % tepat waktu masing-masing yang hanya menghitung tindak lanjut final; tindak lanjut insiden yang belum final tetap tampil di tabel (hanya baca), sedangkan tindak lanjut sumber lain yang belum final tidak tampil

**SK-09 · Pemeriksa lambat (FR-TL-26, 28)**\
Given pengajuan menunggu 3 hari kerja dan tenggat sudah lewat selama itu\
Then pemberi tugas mendapat satu pengingat pemeriksaan dan PIC tidak mendapat eskalasi keterlambatan

**Tabel E-1 Kasus tepi** (keputusan PM 10 Des, mengikat; dicatat sebagai kandidat Decision Log)

| No. | Kondisi | Perilaku | Pesan / tampilan | FR |
| --- | --- | --- | --- | --- |
| E-01 | Tidak ada pengguna aktif dalam cakupan WK saat memilih PIC | Daftar PIC kosong; Simpan tetap nonaktif | Di Combobox: "Belum ada pengguna aktif di wilayah kerja ini. Hubungi Admin KKKS." | FR-TL-06 |
| E-02 | PIC diganti saat permintaan perpanjangan masih menunggu | Permintaan gugur otomatis; PIC lama dan pemberi tugas diberi tahu; PIC baru boleh mengajukan ulang | Riwayat: "Permintaan perpanjangan gugur karena PIC diganti" | FR-TL-32, 34 |
| E-03 | PIC menjadi nonaktif saat permintaan perpanjangan atau pengajuan selesai menunggu | Permintaan perpanjangan gugur. Pengajuan selesai tetap bisa diperiksa: Setujui berjalan biasa; Kembalikan tidak tersedia sampai PIC diganti | Banner di Detail: "PIC nonaktif. Ganti PIC sebelum mengembalikan."; item "PIC nonaktif" di Tugas saya | FR-TL-23, 24, 32, 34 |
| E-04 | Tanggal pasti jatuh di Sabtu, Minggu, atau hari libur nasional | Tanggal itu tidak bisa dipilih di DatePicker; durasi dihitung dalam hari kerja | Tooltip tanggal nonaktif: "Bukan hari kerja" | FR-TL-08, 29, 30 |
| E-05 | Pemberi tugas berpindah (mis. PIC insiden berganti) saat tindak lanjut Menunggu pemeriksaan | Pemeriksaan pindah ke pemberi tugas baru; item Periksa berpindah di Tugas saya; pengajuan dan bukti tetap | Riwayat: "Pemberi tugas berpindah ke {nama}"; pemberi tugas baru diberi tahu | FR-TL-02, 03, 26 |
| E-06 | Tenggat baru (Ubah tenggat atau perpanjangan) sebelum hari ini | Ditolak di form dan di server | V-1: "Tenggat baru tidak boleh sebelum hari ini." | FR-TL-29, 30 |

## 5. Non-Functional Requirements

| ID | Kategori | Kebutuhan |
| --- | --- | --- |
| NFR-TL-01 | Kinerja | Halaman Tindak lanjut (strip + 25 baris) tampil ≤ 2 detik untuk organisasi dengan 5.000 tindak lanjut, dan ≤ 3 detik untuk SKK dengan 50.000, pada koneksi 10 Mbps \[USULAN\] |
| NFR-TL-02 | Keandalan | Penjadwal pengingat dan eskalasi berjalan minimal tiap jam; idempoten per tindak lanjut per jenis notifikasi per tenggat |
| NFR-TL-03 | Integritas | Nomor unik walau dibuat bersamaan. Ajukan, Setujui, Kembalikan, Tarik, dan perubahan status lampiran terjadi dalam satu transaksi; dua keputusan bersamaan tidak keduanya tersimpan |
| NFR-TL-04 | Keamanan | Hak aksi, cakupan, dan aturan SKK hanya final diperiksa di server untuk setiap permintaan; tombol yang disembunyikan bukan pengaman |
| NFR-TL-05 | Audit | Semua transisi, perubahan tenggat, perpanjangan, ganti PIC, pindah pemberi tugas, pembatalan, dan unduhan tercatat di Jejak Audit dengan pelaku, waktu, dan alasan |
| NFR-TL-06 | Waktu | Semua hitungan memakai kalender hari kerja RSK-05 dan WIB |
| NFR-TL-07 | Layar | Halaman dapat dipakai di lebar ≥ 375 px; di < 768 px tabel berubah menjadi daftar kartu dengan isi kolom yang sama. Detail tindak lanjut dan Pengerjaan (catatan progres dengan foto dari kamera, unggah bukti, Ajukan selesai, Tarik pengajuan) tersedia penuh di ≥ 375 px dan wajib saat Go-Live; dialog tampil layar penuh di < 768 px (A-9) |

## 6. Out of Scope

- Tampilan Papan dan seret kartu (A-1).
- Kartu ringkasan tindak lanjut di Ikhtisar/Executive Dashboard (SOW B.12 Management Action/Follow-up) → PRD Executive Dashboard; kartu itu mengarah ke halaman ini dengan filter terpasang (A-3).
- Aturan kapan tindak lanjut dibuat di tiap modul → PRD modul sumber (Tabel R-1).
- Sumber berikutnya yang disebut Skema Data Bab 11 (temuan WP&B, MoM, bahan peledak, anomali, rekomendasi analitik, peringatan) → ditambahkan lewat PRD modulnya.
- Persentase progres dan estimasi biaya.
- Membuka kembali tindak lanjut Selesai.
- Prioritas tindak lanjut terpisah dari tenggat.
- Eskalasi pemeriksa yang lambat ke atasan (hanya pengingat).

## 7. Technical Notes

- Model data mengikuti Skema Data Bab 11: `follow_ups` (source\_type, source\_id, assigned\_by, pic\_user\_id, original\_due\_at, due\_at, status, evidence\_attachment\_count, overdue\_flagged\_at, escalation\_level) dan `follow_up_extension_requests` (current\_due\_at, proposed\_due\_at, reason, status, decided\_by, decision\_note). Perlu penyesuaian skema, lihat PR-01.
- Nama status di basis data disarankan: NOT\_STARTED, IN\_PROGRESS, AWAITING\_REVIEW, DONE, CANCELLED; label UI di Tabel S-1. Pengajuan disimpan per percobaan (tanggal ajukan, catatan, hasil: menunggu, disetujui, dikembalikan, ditarik) agar tanggal selesai = tanggal pengajuan yang disetujui.
- Pemberi tugas disimpan per tindak lanjut dan diperbarui oleh event dari modul sumber (PIC insiden/risiko berganti, kerawanan naik jadi insiden).
- Tag Terlambat, Mendekati batas, dan angka strip ringkasan dihitung saat dibaca, bukan disimpan sebagai status. % tepat waktu memakai original\_due\_at.
- Strip ringkasan dan tabel memakai satu query dengan filter yang sama di server, agar angka selalu sama dengan baris (pelajaran WA-S4).
- Lampiran memakai layanan unggah bersama modul Insiden (aturan 7 Des): kunci saat Ajukan, resmikan saat Setujui, buka kunci saat Kembalikan atau Tarik.
- Notifikasi dan email lewat RSK-07; isi pesan per kejadian di RSK-07 Tabel N-1 (asal TLJ-01), perlu baris baru untuk perpanjangan (PR-05).
- Komponen yang sudah dibangun untuk INS-06 dipakai ulang; selisihnya di Tabel A-2.

## Pertanyaan Terbuka

| # | Pertanyaan | Ke siapa | Dampak bila belum dijawab |
| --- | --- | --- | --- |
| Q-TL-01 | Apakah SKK menerima tindak lanjut "Diperiksa sendiri" sebagai bukti tuntas? BR-TLJ-04, BP 5.7, dan Skema Data mensyaratkan pemeriksa ≠ PIC | Mino, lalu SKK/Medco | Bila ditolak, FR-TL-07 diganti: pemeriksaan pindah ke R-06 organisasi |
| Q-TL-02 | Konfirmasi AB-12: eskalasi ke pemberi tugas setelah 3 hari kerja terlambat, dan apakah perlu eskalasi kedua ke R-06 | Mino, SKK | Dipakai 3 hari kerja tanpa eskalasi kedua |
| Q-TL-03 | Target KPI-06 (% tepat waktu) | SKK | Dipakai 80% \[ASUMSI\] |
| Q-TL-04 | Apakah PIC boleh meminta perpanjangan lebih dari sekali? | Mino | Dipakai: boleh, satu permintaan menunggu dalam satu waktu |

## Catatan review (belum diterapkan)

| # | Tab | Temuan | Dampak | Usulan |
| --- | --- | --- | --- | --- |
| PR-01 | Skema Data Bab 11 (sudah diserahkan ke Medco) | Aturan DB "DONE diverifikasi orang selain PIC" bertentangan dengan A-4 (Diperiksa sendiri). Status AWAITING\_EVIDENCE dan OPEN memakai istilah lama. "Pemutus ≠ peminta" pada perpanjangan sudah sesuai FR-TL-30 | Dev yang mengikuti skema akan menolak Diperiksa sendiri | Revisi skema: izinkan DONE oleh PIC bila PIC = assigned\_by dengan penanda; ganti nama status. Beri tahu Medco bersama revisi dokumen |
| PR-02 | INS-06 §4.6 | Mesin tindak lanjut ditulis di INS-06 dan sudah dibangun (testing) | Dua sumber aturan | INS-06 tidak diubah karena sudah dibangun; selisih dicatat di Tabel A-2 PRD ini |
| PR-03 | Decision Log | DL-167 (Papan) dan DL-164–170 masih suggestion; A-1 s.d. A-5 belum dicatat | Keputusan tidak terlacak | Catat A-1 s.d. A-5; DL-167 diganti A-1 |
| PR-04 | BRD BR-TLJ-02, BR-TLJ-04 | Status Dibatalkan dan Menunggu pemeriksaan belum ada; Diperiksa sendiri bertentangan | Konflik BRD vs PRD | RV BRD |
| PR-05 | RSK-07 Tabel N-1 | Belum ada notifikasi permintaan perpanjangan, keputusan perpanjangan, dan pemberi tugas berpindah | Notifikasi tidak terkirim | Tambah baris asal TLJ-01 |
| PR-06 | RKJ-03 Tugas saya | Item baru: Perpanjangan tenggat, Pemberi tugas nonaktif | Pekerjaan pemberi tugas tidak muncul di Tugas saya | Tambah jenis item di RKJ-03 |
| PR-07 | Desain | Board daftar dan Papan lama (T11, T21, T22, T35D/R/M/P) tidak sesuai 4.3; perpanjangan belum ada desain | Dev tidak punya acuan | Desain ulang halaman daftar (strip + pintasan + tabel) dan dialog perpanjangan |
| PR-08 | PRD Executive Dashboard | Tab Management Action/Follow-up masih kosong | SOW B.12 belum tertulis | Tulis kartu ringkas yang mengarah ke halaman ini (A-3) |
| PR-09 | Tabel U-1 #3; desain TL-F1 langkah 6a | Pengguna tanpa izin Arahan SKK tidak melihat tombol Tambah tindak lanjut di halaman Tindak lanjut (FR-TL-04), dan halaman tidak memberi petunjuk bahwa tindak lanjut dibuat dari halaman sumber | Pengguna mencari tombol yang tidak ada | Opsi A (arahan Mino 10 Des): U-1 #3 diberi deskripsi "Tindak lanjut dibuat dari halaman insiden, kerawanan, atau observasi." Tanpa tombol baru. Opsi B (tombol untuk semua + pilih sumber) tidak diambil karena menambah scope. Desain TL-F1 6a dan TL-D5 sudah mengikuti |
| PR-10 | FR-TL-17 Unduh daftar; Decision Log | Tidak ada butir SOW yang khusus menyebut unduh/ekspor tindak lanjut; FR-TL-17 hanya menumpang pada SOW B.6 Monitoring tindak lanjut. Kebutuhan rekap Excel terlihat di MoM weekly 23 Nov (rekap SKK per perwakilan dan per KKKS per bulan) | Trace lemah, bisa dipertanyakan saat review scope | Dipertahankan sebagai Penting (arahan Mino 10 Des). Catat sebagai kandidat keputusan di Decision Log agar ter-trace |
| PR-11 | INS-03, INS-06 | Keputusan A-6 dan A-8 belum tercermin di modul Insiden: INS-06 masih membatasi SKK ke tindak lanjut final (P-02) dan memakai "Menunggu verifikasi" serta "Saran verifikator"; INS-03 memakai "lewat N hari" dan pintasan "Lewat tenggat" | Dev membangun dua aturan dan dua istilah yang berbeda di satu layar Detail insiden | Adjustment INS-03/INS-06: SKK melihat tindak lanjut insiden semua status (hanya baca); kata "Terlambat" dan komponen Penanda tenggat bersama; asal "Saran pemeriksa". Catat A-6 s.d. A-9 dan revisi D16 (Insiden) di Decision Log. Diterapkan 10 Des: INS-03 dan INS-06 tidak diubah karena sudah dibangun; selisih dicatat di Tabel A-2 dan §8 Tabel D-3 aturan D-13; draf Decision Log di claude/draf-dl-tlj01-10des.md |
| PR-12 | Desain | Desain belum mengikuti v1.1: TL-D4 dan T27X masih hanya final; label asal dan kartu sumber Arahan SKK tanpa tautan belum ada; Penanda tenggat versi kartu/mobile belum ada; Detail dan Pengerjaan mobile belum ada | Dev tidak punya acuan untuk A-6 s.d. A-9 | Perbarui board daftar SKK, tambahkan label asal, desain Detail dan Pengerjaan mobile. Diterapkan 10 Des: semua layar desktop dan mobile dipetakan di §8 Tabel D-1 s.d. D-4 |
| PR-13 | Desain + FR-TL-23, FR-TL-16 | Review POV pemeriksa dan SKK 10 Des: foto progres tidak tampil di halaman pemeriksa; bukti hanya nama file; Rincian (jenis, tujuan, asal) tidak ada di halaman pemeriksa; alasan pengembalian sebelumnya tidak tampil saat pengajuan ulang; detail SKK tanpa info arahan, nama KKKS dan info file tidak konsisten | Isian yang sudah diisi PIC tidak terlihat oleh pemeriksa dan SKK; persetujuan tanpa melihat foto | Diterapkan 10 Des: kriteria (a)–(d) di FR-TL-23, pratinjau dan kartu Arahan SKK di FR-TL-16; desain T17, TL-S1, T27S, T27D diperbarui. Bukti memakai daftar file (bukan thumbnail), arahan Mino 10 Des |

## Design Reference

Status desain: lengkap untuk PRD v1.5 (10 Des 2026), desktop dan mobile. Semua board ada di artifact [PERISAI · Tindak Lanjut · Desain](https://claude.ai/artifact/7i194j7BZnLAJEmyPaRzjd). Komponen mengikuti PERISAI Design System v2 · Lime (masih usulan, K1–K6 belum di Decision Log). Board di luar tabel di bawah bukan acuan. Setiap kode board di Tabel D-1 dan D-2 adalah tautan yang langsung membuka board itu di kanvas; kolom Page membuka page-nya.

**Tabel D-1 Peta layar desktop**

| Layar | Board | Page | FR / tabel | Peran |
| --- | --- | --- | --- | --- |
| Daftar · Ditugaskan ke saya | [TL-D1](https://claude.ai/artifact/7i194j7BZnLAJEmyPaRzjd#artboard-TLD1-DitugaskanKeSaya) | [TLJ-01 v1.0](https://claude.ai/artifact/7i194j7BZnLAJEmyPaRzjd#page-tljv1) | FR-TL-11, 13–15 | PIC |
| Daftar · Saya tugaskan | [TL-D2](https://claude.ai/artifact/7i194j7BZnLAJEmyPaRzjd#artboard-TLD2-SayaTugaskan) | [TLJ-01 v1.0](https://claude.ai/artifact/7i194j7BZnLAJEmyPaRzjd#page-tljv1) | FR-TL-07, 11, 13–15 | Pemberi tugas |
| Daftar · Semua, filter, Unduh | [TL-D3](https://claude.ai/artifact/7i194j7BZnLAJEmyPaRzjd#artboard-TLD3-SemuaFilter) | [TLJ-01 v1.0](https://claude.ai/artifact/7i194j7BZnLAJEmyPaRzjd#page-tljv1) | FR-TL-12, 13, 17 | Pejabat Berwenang KKKS |
| Daftar SKK | [TL-D4](https://claude.ai/artifact/7i194j7BZnLAJEmyPaRzjd#artboard-TLD4-SKK) | [TLJ-01 v1.0](https://claude.ai/artifact/7i194j7BZnLAJEmyPaRzjd#page-tljv1) | FR-TL-13, 16 | Pengawas SKK |
| State daftar: memuat, gagal, kosong, filter kosong | [TL-D5](https://claude.ai/artifact/7i194j7BZnLAJEmyPaRzjd#artboard-TLD5-State) | [TLJ-01 v1.0](https://claude.ai/artifact/7i194j7BZnLAJEmyPaRzjd#page-tljv1) | FR-TL-11, U-1 #1–4 | Semua |
| Panel filter KKKS / SKK | [T36](https://claude.ai/artifact/7i194j7BZnLAJEmyPaRzjd#artboard-T36-PanelFilter), [T36K](https://claude.ai/artifact/7i194j7BZnLAJEmyPaRzjd#artboard-T36K-PanelFilterSKK) | [Alur 3 · layar](https://claude.ai/artifact/7i194j7BZnLAJEmyPaRzjd#page-alur3) | FR-TL-12 | KKKS / SKK |
| Buat tindak lanjut: dialog, pilih PIC, galat, simpan, Diperiksa sendiri, Arahan SKK | [TL-F1](https://claude.ai/artifact/7i194j7BZnLAJEmyPaRzjd#artboard-TLF1-BuatTL) | [TLJ-01 v1.0](https://claude.ai/artifact/7i194j7BZnLAJEmyPaRzjd#page-tljv1) | FR-TL-04–10, F-1, F-2, V-1, A-10 | Pembuat |
| Detail · Belum dimulai, baru dimulai | [T13](https://claude.ai/artifact/7i194j7BZnLAJEmyPaRzjd#artboard-T13-Terbuka), [T13M](https://claude.ai/artifact/7i194j7BZnLAJEmyPaRzjd#artboard-T13M-BaruDimulai); kerawanan [T13R](https://claude.ai/artifact/7i194j7BZnLAJEmyPaRzjd#artboard-T13R-TerbukaDariRisiko); Arahan SKK [T13A](https://claude.ai/artifact/7i194j7BZnLAJEmyPaRzjd#artboard-T13A-DetailArahan) | [Alur 3 · layar](https://claude.ai/artifact/7i194j7BZnLAJEmyPaRzjd#page-alur3) | FR-TL-01, 18, 19 | PIC |
| Detail · Dikerjakan, kartu Pengerjaan | [T14](https://claude.ai/artifact/7i194j7BZnLAJEmyPaRzjd#artboard-T14-Dikerjakan), [T14N](https://claude.ai/artifact/7i194j7BZnLAJEmyPaRzjd#artboard-T14N-PengerjaanSatuKartu), komponen [PgKartu](https://claude.ai/artifact/7i194j7BZnLAJEmyPaRzjd#artboard-PgKartu) | [Alur 3 · layar](https://claude.ai/artifact/7i194j7BZnLAJEmyPaRzjd#page-alur3), [Detail TL](https://claude.ai/artifact/7i194j7BZnLAJEmyPaRzjd#page-u18nov) | FR-TL-18–21 | PIC |
| Ajukan selesai, gagal | [T15](https://claude.ai/artifact/7i194j7BZnLAJEmyPaRzjd#artboard-T15-Ajukan), [T32](https://claude.ai/artifact/7i194j7BZnLAJEmyPaRzjd#artboard-T32-AjukanGagal) | [Alur 3 · layar](https://claude.ai/artifact/7i194j7BZnLAJEmyPaRzjd#page-alur3) | FR-TL-21 | PIC |
| Detail · Menunggu pemeriksaan, Tarik pengajuan, kalah cepat | [T16](https://claude.ai/artifact/7i194j7BZnLAJEmyPaRzjd#artboard-T16-Menunggu), [T31](https://claude.ai/artifact/7i194j7BZnLAJEmyPaRzjd#artboard-T31-TarikKalahCepat) | [Alur 3 · layar](https://claude.ai/artifact/7i194j7BZnLAJEmyPaRzjd#page-alur3) | FR-TL-21, 22 | PIC |
| Detail · Dikembalikan | [T23](https://claude.ai/artifact/7i194j7BZnLAJEmyPaRzjd#artboard-T23-Dikembalikan) | [Alur 3 · layar](https://claude.ai/artifact/7i194j7BZnLAJEmyPaRzjd#page-alur3) | FR-TL-24, 27 | PIC |
| Pemeriksaan | [T17](https://claude.ai/artifact/7i194j7BZnLAJEmyPaRzjd#artboard-T17-Verifikasi) | [Alur 3 · layar](https://claude.ai/artifact/7i194j7BZnLAJEmyPaRzjd#page-alur3) | FR-TL-23 | Pemberi tugas |
| Pemeriksaan · diajukan ulang | [T17U](https://claude.ai/artifact/7i194j7BZnLAJEmyPaRzjd#artboard-T17U-PengajuanUlang) | [Alur 3 · layar](https://claude.ai/artifact/7i194j7BZnLAJEmyPaRzjd#page-alur3) | FR-TL-23 (d), 24 | Pemberi tugas |
| Kembalikan ke PIC | [T17K](https://claude.ai/artifact/7i194j7BZnLAJEmyPaRzjd#artboard-T17K-Kembalikan) | [Alur 3 · layar](https://claude.ai/artifact/7i194j7BZnLAJEmyPaRzjd#page-alur3) | FR-TL-24 | Pemberi tugas |
| Dialog Setujui, Diperiksa sendiri, gagal simpan, diubah orang lain | [TL-K1](https://claude.ai/artifact/7i194j7BZnLAJEmyPaRzjd#artboard-TLK1-Pemeriksaan) | [TLJ-01 v1.1](https://claude.ai/artifact/7i194j7BZnLAJEmyPaRzjd#page-tljv11) | FR-TL-07, 23, U-1 #10, 14, 16 | Pemberi tugas |
| Detail · Selesai | [T18](https://claude.ai/artifact/7i194j7BZnLAJEmyPaRzjd#artboard-T18-Selesai) | [Alur 3 · layar](https://claude.ai/artifact/7i194j7BZnLAJEmyPaRzjd#page-alur3) | FR-TL-23, 25 | Pemberi tugas, PIC |
| Detail · Dibatalkan | [T30](https://claude.ai/artifact/7i194j7BZnLAJEmyPaRzjd#artboard-T30-DetailDibatalkan) | [Alur 3 · layar](https://claude.ai/artifact/7i194j7BZnLAJEmyPaRzjd#page-alur3) | FR-TL-35 | PIC, pemberi tugas |
| Detail dari kerawanan, tenggat diubah | [T24](https://claude.ai/artifact/7i194j7BZnLAJEmyPaRzjd#artboard-T24-DariRisiko) | [Alur 3 · layar](https://claude.ai/artifact/7i194j7BZnLAJEmyPaRzjd#page-alur3) | FR-TL-15, 29 | Pemberi tugas |
| Dialog Ubah tenggat, Ganti PIC, Batalkan | [T25](https://claude.ai/artifact/7i194j7BZnLAJEmyPaRzjd#artboard-T25-Dialog) | [Alur 3 · layar](https://claude.ai/artifact/7i194j7BZnLAJEmyPaRzjd#page-alur3) | FR-TL-29, 34, 35 | Pemberi tugas |
| Minta perpanjangan | [TL-P1](https://claude.ai/artifact/7i194j7BZnLAJEmyPaRzjd#artboard-TLP1-MintaPerpanjangan) | [TLJ-01 v1.0](https://claude.ai/artifact/7i194j7BZnLAJEmyPaRzjd#page-tljv1) | FR-TL-30, V-1, U-1 #12 | PIC |
| Keputusan perpanjangan, gugur | [TL-P2](https://claude.ai/artifact/7i194j7BZnLAJEmyPaRzjd#artboard-TLP2-KeputusanPerpanjangan) | [TLJ-01 v1.0](https://claude.ai/artifact/7i194j7BZnLAJEmyPaRzjd#page-tljv1) | FR-TL-31–33, U-1 #13 | Pemberi tugas, PIC |
| Tenggat tanggal pasti, batas durasi, tanggal arahan, unduh > 10.000 | [TL-K2](https://claude.ai/artifact/7i194j7BZnLAJEmyPaRzjd#artboard-TLK2-TenggatGalat) | [TLJ-01 v1.1](https://claude.ai/artifact/7i194j7BZnLAJEmyPaRzjd#page-tljv11) | FR-TL-08, 17, F-2, V-1 | Pembuat |
| Ambil alih pemeriksaan, PIC nonaktif | [TL-K3](https://claude.ai/artifact/7i194j7BZnLAJEmyPaRzjd#artboard-TLK3-AmbilAlihPICNonaktif) | [TLJ-01 v1.1](https://claude.ai/artifact/7i194j7BZnLAJEmyPaRzjd#page-tljv11) | FR-TL-03, 34 | Pejabat Berwenang KKKS, Admin KKKS |
| Sumber berubah, Dibatalkan sistem, Rencana mitigasi tanpa Batalkan | [TL-K4](https://claude.ai/artifact/7i194j7BZnLAJEmyPaRzjd#artboard-TLK4-SumberBerubah) | [TLJ-01 v1.1](https://claude.ai/artifact/7i194j7BZnLAJEmyPaRzjd#page-tljv11) | FR-TL-36, 37, H-1 | Semua |
| Item di Tugas saya | [TL-K5](https://claude.ai/artifact/7i194j7BZnLAJEmyPaRzjd#artboard-TLK5-TugasSayaTL) | [TLJ-01 v1.1](https://claude.ai/artifact/7i194j7BZnLAJEmyPaRzjd#page-tljv11) | FR-TL-03, 26, 30, 34 | Semua |
| Detail SKK · berjalan (insiden), Selesai, Dibatalkan, belum final non-insiden | [TL-S1](https://claude.ai/artifact/7i194j7BZnLAJEmyPaRzjd#artboard-TLS1-DetailSKK), [T27S](https://claude.ai/artifact/7i194j7BZnLAJEmyPaRzjd#artboard-T27S-SKKSelesai), [T27D](https://claude.ai/artifact/7i194j7BZnLAJEmyPaRzjd#artboard-T27D-SKKDibatalkan), [T27X](https://claude.ai/artifact/7i194j7BZnLAJEmyPaRzjd#artboard-T27X-SKKBelumFinal) | [TLJ-01 v1.1](https://claude.ai/artifact/7i194j7BZnLAJEmyPaRzjd#page-tljv11), [Alur 3 · layar](https://claude.ai/artifact/7i194j7BZnLAJEmyPaRzjd#page-alur3) | FR-TL-16, 36 | Pengawas SKK |
| Tab Riwayat setiap Detail | [T13R-Riwayat](https://claude.ai/artifact/7i194j7BZnLAJEmyPaRzjd#artboard-T13R-Riwayat), [T13AR-Riwayat](https://claude.ai/artifact/7i194j7BZnLAJEmyPaRzjd#artboard-T13AR-Riwayat), [T13MR-Riwayat](https://claude.ai/artifact/7i194j7BZnLAJEmyPaRzjd#artboard-T13MR-Riwayat), [T13RR-Riwayat](https://claude.ai/artifact/7i194j7BZnLAJEmyPaRzjd#artboard-T13RR-Riwayat), [T14R-Riwayat](https://claude.ai/artifact/7i194j7BZnLAJEmyPaRzjd#artboard-T14R-Riwayat), [T14NR-Riwayat](https://claude.ai/artifact/7i194j7BZnLAJEmyPaRzjd#artboard-T14NR-Riwayat), [T16R-Riwayat](https://claude.ai/artifact/7i194j7BZnLAJEmyPaRzjd#artboard-T16R-Riwayat), [T17R-Riwayat](https://claude.ai/artifact/7i194j7BZnLAJEmyPaRzjd#artboard-T17R-Riwayat), [T17UR-Riwayat](https://claude.ai/artifact/7i194j7BZnLAJEmyPaRzjd#artboard-T17UR-Riwayat), [T18R-Riwayat](https://claude.ai/artifact/7i194j7BZnLAJEmyPaRzjd#artboard-T18R-Riwayat), [T23R-Riwayat](https://claude.ai/artifact/7i194j7BZnLAJEmyPaRzjd#artboard-T23R-Riwayat), [T24R-Riwayat](https://claude.ai/artifact/7i194j7BZnLAJEmyPaRzjd#artboard-T24R-Riwayat), [T30R-Riwayat](https://claude.ai/artifact/7i194j7BZnLAJEmyPaRzjd#artboard-T30R-Riwayat), [T31R-Riwayat](https://claude.ai/artifact/7i194j7BZnLAJEmyPaRzjd#artboard-T31R-Riwayat), [TLS1R-RiwayatSKK](https://claude.ai/artifact/7i194j7BZnLAJEmyPaRzjd#artboard-TLS1R-RiwayatSKK), [T27SR-SKKSelesaiRiwayat](https://claude.ai/artifact/7i194j7BZnLAJEmyPaRzjd#artboard-T27SR-SKKSelesaiRiwayat), [T27DR-SKKDibatalkanRiwayat](https://claude.ai/artifact/7i194j7BZnLAJEmyPaRzjd#artboard-T27DR-SKKDibatalkanRiwayat); spesifikasi kejadian [LR-SpekRiwayatTL](https://claude.ai/artifact/7i194j7BZnLAJEmyPaRzjd#artboard-LR-SpekRiwayatTL) | [Tab Riwayat](https://claude.ai/artifact/7i194j7BZnLAJEmyPaRzjd#page-riwayat), [Alur 3 · per flow](https://claude.ai/artifact/7i194j7BZnLAJEmyPaRzjd#page-alur3f) | Tabel H-1 | Semua |
| Toast, banner, tag, empty state | [T26](https://claude.ai/artifact/7i194j7BZnLAJEmyPaRzjd#artboard-T26-Umpan) | [Alur 3 · layar](https://claude.ai/artifact/7i194j7BZnLAJEmyPaRzjd#page-alur3) | U-1, U-2 | Semua |
| Di luar cakupan | [T34](https://claude.ai/artifact/7i194j7BZnLAJEmyPaRzjd#artboard-T34-AksesDitolak) | [Alur 3 · layar](https://claude.ai/artifact/7i194j7BZnLAJEmyPaRzjd#page-alur3) | PU-03 | KKKS |
| Notifikasi dan email | [N3](https://claude.ai/artifact/7i194j7BZnLAJEmyPaRzjd#artboard-N3-PanelDedi), [E9](https://claude.ai/artifact/7i194j7BZnLAJEmyPaRzjd#artboard-E9-PICNonaktif), [E10](https://claude.ai/artifact/7i194j7BZnLAJEmyPaRzjd#artboard-E10-TLBaru), [E11](https://claude.ai/artifact/7i194j7BZnLAJEmyPaRzjd#artboard-E11-Pengingat), [E12](https://claude.ai/artifact/7i194j7BZnLAJEmyPaRzjd#artboard-E12-Eskalasi), [E13](https://claude.ai/artifact/7i194j7BZnLAJEmyPaRzjd#artboard-E13-Diajukan), [E14](https://claude.ai/artifact/7i194j7BZnLAJEmyPaRzjd#artboard-E14-Hasil), [E19](https://claude.ai/artifact/7i194j7BZnLAJEmyPaRzjd#artboard-E19-TLDialihkan), [E20](https://claude.ai/artifact/7i194j7BZnLAJEmyPaRzjd#artboard-E20-RisikoDitutupTL) | [Alur 3 · layar](https://claude.ai/artifact/7i194j7BZnLAJEmyPaRzjd#page-alur3), [Notifikasi & email](https://claude.ai/artifact/7i194j7BZnLAJEmyPaRzjd#page-notif) | FR-TL-10, 26, 28 | Semua |
| Flow per alur (rangkuman, bukan layar baru) | [TFB](https://claude.ai/artifact/7i194j7BZnLAJEmyPaRzjd#artboard-TFB-Kerjakan), [TFC](https://claude.ai/artifact/7i194j7BZnLAJEmyPaRzjd#artboard-TFC-Pemeriksaan), [TFD](https://claude.ai/artifact/7i194j7BZnLAJEmyPaRzjd#artboard-TFD-Kelola), [TFE](https://claude.ai/artifact/7i194j7BZnLAJEmyPaRzjd#artboard-TFE-SKK) | [Alur 3 · per flow](https://claude.ai/artifact/7i194j7BZnLAJEmyPaRzjd#page-alur3f) | — | — |

**Tabel D-2 Peta layar mobile (< 768 px)**

| Layar | Board | FR / tabel |
| --- | --- | --- |
| Daftar kartu dikelompokkan | [TL-D6](https://claude.ai/artifact/7i194j7BZnLAJEmyPaRzjd#artboard-TLD6-Mobile) | FR-TL-11, 14, NFR-TL-07 |
| Detail · Dikerjakan + dikembalikan | [TL-M1](https://claude.ai/artifact/7i194j7BZnLAJEmyPaRzjd#artboard-TLM1-DetailMobile) | FR-TL-18–20, 24, A-9 |
| Tambah catatan progres (sheet, kamera) | [TL-M2](https://claude.ai/artifact/7i194j7BZnLAJEmyPaRzjd#artboard-TLM2-CatatanMobile) | FR-TL-20 |
| Ajukan selesai layar penuh, lampiran mengunggah | [TL-M3](https://claude.ai/artifact/7i194j7BZnLAJEmyPaRzjd#artboard-TLM3-AjukanMobile) | FR-TL-21, V-1 |
| Tambah tindak lanjut layar penuh | [TL-M4](https://claude.ai/artifact/7i194j7BZnLAJEmyPaRzjd#artboard-TLM4-TambahMobile) | FR-TL-05, A-10 |
| Detail · Belum dimulai, Menunggu pemeriksaan, Selesai, Dibatalkan | [TLM5](https://claude.ai/artifact/7i194j7BZnLAJEmyPaRzjd#artboard-TLM5-DetailStatusMobile) | FR-TL-18, 19, 21–23, 25, 35 |
| Tarik pengajuan, kalah cepat | [TLM6](https://claude.ai/artifact/7i194j7BZnLAJEmyPaRzjd#artboard-TLM6-TarikMobile) | FR-TL-22 |
| Riwayat layar penuh | [TLM7](https://claude.ai/artifact/7i194j7BZnLAJEmyPaRzjd#artboard-TLM7-RiwayatMobile) | Tabel H-1 |
| Perpanjangan: minta, menunggu, putuskan, tolak | [TLM8](https://claude.ai/artifact/7i194j7BZnLAJEmyPaRzjd#artboard-TLM8-PerpanjanganMobile) | FR-TL-30, 31 |
| Pemeriksaan, diajukan ulang, Kembalikan, konfirmasi Setujui | [TLM9](https://claude.ai/artifact/7i194j7BZnLAJEmyPaRzjd#artboard-TLM9-PemeriksaanMobile) | FR-TL-23, 24 |
| Menu ⋯, Ubah tenggat, Ganti PIC, Batalkan | [TLM10](https://claude.ai/artifact/7i194j7BZnLAJEmyPaRzjd#artboard-TLM10-KelolaMobile) | FR-TL-29, 34, 35 |
| SKK: daftar dan detail hanya baca | [TLM11](https://claude.ai/artifact/7i194j7BZnLAJEmyPaRzjd#artboard-TLM11-SKKMobile) | FR-TL-16 |
| Memuat, gagal, kosong, filter | [TLM12](https://claude.ai/artifact/7i194j7BZnLAJEmyPaRzjd#artboard-TLM12-StateMobile) | FR-TL-11, 12, U-1 #1–3 |

**Tabel D-3 Aturan desain yang wajib diikuti dev**

| No. | Aturan |
| --- | --- |
| D-01 | Detail desktop: kolom utama 8/12 berisi kartu judul (nomor, tindakan, chip sumber, PIC, tenggat), kartu kerja atau hasil, lalu Catatan progres. Kolom kanan 4/12 berisi Sumber, Arahan SKK (bila asal Arahan SKK), Rincian |
| D-02 | Riwayat tidak tampil sebagai kartu. Riwayat ada di tab "Detail \| Riwayat {n}" yang menempel di header (Tabs DS, pola sama dengan Insiden). Di mobile, Riwayat berupa baris navigasi ke layar penuh |
| D-03 | Urutan Rincian tetap: Jenis tindakan, Tujuan (hanya sumber Insiden), Asal, PIC, Pemberi tugas, Tenggat, Tenggat awal, Tanggal selesai (bila Selesai). Status tidak diulang di Rincian karena sudah ada di Tag header |
| D-04 | Halaman pemeriksaan: Bukti yang diminta → catatan penyelesaian (teks ukuran isi, bukan label kecil) → daftar bukti → Catatan progres. Bar keputusan (Kembalikan, Setujui selesai) menempel di bawah layar selebar konten. Detail Selesai memakai susunan yang sama tanpa bar keputusan |
| D-05 | Pengajuan ulang: callout "Dikembalikan sebelumnya" berisi alasan terakhir, pemeriksa, waktu, di atas hasil; bukti yang ditambahkan setelah dikembalikan bertag "Baru". Tidak tampil di pengajuan pertama |
| D-06 | Bukti tampil sebagai daftar file: jenis, nama, ukuran, pengunggah, waktu unggah, Pratinjau (panel samping) dan Unduh per file, serta Unduh semua. Tidak memakai thumbnail besar |
| D-07 | Catatan progres tampil sebagai timeline (p-tl): nama, waktu, isi, lalu foto progres sebagai tautan file. Terbaru di atas. Pola sama di PIC, pemeriksa, Detail Selesai/Dibatalkan, desktop dan mobile |
| D-08 | Penanda tenggat mengikuti A-8. Penanda tahap: empat segmen, lime sampai tahap sekarang, abu-abu sisanya, dengan teks "Tahap n dari 4 · {status}" |
| D-09 | Tarik pengajuan tampil di header Detail dan di kaki kartu Pengerjaan selama Menunggu pemeriksaan |
| D-10 | Isian Tujuan: dua chip pilihan tunggal (role radio) dengan teks bantuan. Jenis tindakan: Select di desktop, chip di mobile. PIC: Combobox berisi jabatan dan jumlah tindak lanjut aktif |
| D-11 | Mobile: section selebar layar dipisah jarak 8 px. Kepala: nomor dan status, judul, tahap, lalu tiga fakta berikon (tenggat merah bila terlambat dan kuning bila ≤ 3 hari kerja, PIC, sumber yang bisa diketuk). Satu tombol utama di kaki, tinggi 48 px. Aksi jarang (Ubah tenggat, Ganti PIC, Batalkan) di menu ⋯ berupa bottom sheet yang menyebut akibatnya. Form dan dialog tampil layar penuh dengan satu tombol. Rincian grid dua kolom. Target sentuh ≥ 44 px, chip ≥ 36 px |
| D-12 | Aksen visual hanya dari token DS v2: kepala dan kartu putih; lime untuk ikon fakta, titik judul section, dan garis kotak "Bukti yang diminta"; kuning untuk callout peringatan; merah hanya untuk terlambat dan Batalkan |
| D-13 | INS-03 sudah dibangun dan tidak diubah oleh PRD ini. Tenggat penanganan insiden tetap memakai label INS-03 ("Lewat tenggat", "Lewat {n} hari", ambang Mendekati tenggat H-1). Penanda tenggat "Terlambat" (A-8) berlaku untuk tindak lanjut, termasuk baris tindak lanjut di kartu Tindak lanjut pada Detail insiden. Jadi satu layar Detail insiden bisa memuat dua istilah: "Lewat {n} hari" untuk insiden dan "Terlambat {n} hari" untuk tindak lanjutnya. Penyamaan istilah insiden ditunda ke paket adjustment Insiden berikutnya dan perlu keputusan terpisah (ambang insiden H-1 berbeda dengan tindak lanjut ≤ 3 hari kerja) |

**Tabel D-4 Pola yang belum ada di DS v2 (usulan, perlu ditambahkan ke DS)**

| Pola | Dipakai di |
| --- | --- |
| Bar keputusan menempel di bawah | T17, T17U, TLM9 |
| Bottom sheet mobile | TLM6, TLM9, TLM10, TLM12, TL-M2 |
| Baris fakta berikon | Semua board mobile |
| Baris file dengan badge jenis | Semua board mobile |
| Penanda tahap segmen | Semua board mobile, TL-S1 |
| Tooltip, Skeleton, textarea, KpiCard ringkas | TL-D1–D5 |

## Changelog

| Tanggal | Versi | Bagian | Perubahan | Sumber / alasan |
| --- | --- | --- | --- | --- |
| 10 Des 2026 | 1.5 | 4 Tabel E-1; Catatan review PR-11 | Kasus tepi E-01 s.d. E-06 diputus (PIC kosong, PIC diganti atau nonaktif saat permintaan menunggu, hari libur, pemberi tugas berpindah, tenggat ke masa lalu). PR-11 diterapkan: INS-06 tidak diubah, selisihnya ditambahkan ke Tabel A-2; SK-08 diselaraskan dengan A-6. §8 Tabel D-1 dan D-2: setiap board diberi tautan langsung. INS-03 tidak diubah, selisih istilah dicatat di D-13 | Arahan Mino 10 Des ("bereskan semua"); audit cakupan desain 10 Des |
| 10 Des 2026 | 1.4 | 8 Design Reference; Catatan review PR-12 | Design Reference ditulis ulang: Tabel D-1 peta layar desktop, D-2 peta layar mobile, D-3 aturan desain wajib (Riwayat sebagai tab, urutan Rincian, halaman pemeriksaan + bar keputusan, bukti sebagai daftar file, catatan progres timeline, pola mobile), D-4 pola yang belum ada di DS v2. Board usang (Papan, daftar lama, T12A) dikeluarkan dari acuan | Arahan Mino 10 Des; iterasi desain 10 Des |
| 10 Des 2026 | 1.3 | 4.3 FR-TL-16; 4.5 FR-TL-23; Catatan review PR-13 | Semua isian PIC terlihat oleh pemeriksa dan SKK: daftar bukti lengkap dengan Pratinjau, catatan progres + foto progres di kolom utama, Rincian di halaman pemeriksa, alasan pengembalian sebelumnya saat pengajuan ulang, kartu Arahan SKK di tampilan SKK | Review POV pemeriksa dan SKK, arahan Mino 10 Des |
| 10 Des 2026 | 1.2 | 4.2 Tabel F-1, V-1; 4.3 FR-TL-12, Unduh, tampilan SKK, Detail; A-1 | Isian Tujuan (Pemulihan/Pencegahan) wajib untuk sumber Insiden: form, filter, Rincian Detail, unduhan, tampilan SKK; terisi Pencegahan dari tombol Analitik (A-10) | Arahan Mino 10 Des; selaras desain Insiden (baris TL berjenis Pemulihan/Pencegahan, 8 Des) dan INS-10 FR-ANI-44 |
| 10 Des 2026 | 1.1 | 4.1 FR-TL-01; 4.2 Tabel F-1; 4.3 FR-TL-12 s.d. 16; 4.7 FR-TL-36; R-2; NFR-TL-07; A-1; Catatan review | SKK melihat tindak lanjut insiden semua status (hanya baca); isian Asal dan filter Asal; kartu sumber Arahan SKK tanpa tautan; Penanda tenggat dua kepadatan; siklus hidup insiden merujuk FR-INS-56; Detail dan Pengerjaan mobile wajib; PR-11, PR-12 | Arahan Mino 10 Des (A-6 s.d. A-9); review PM + designer 10 Des |
| 10 Des 2026 | 1.0 | Semua | Ditulis ulang dari nol menggantikan TLJ-01 versi 26 Okt–19 Nov. Satu skema FR-TL-01 s.d. 38. Papan dikeluarkan; strip ringkasan mengikuti filter; pintasan Ditugaskan ke saya / Saya tugaskan / Semua; permintaan perpanjangan oleh PIC; Tabel R-1 sumber dan pemberi tugas; lampiran mengikuti aturan Insiden 7 Des; selisih dengan INS-06 di Tabel A-2 | Arahan Mino 10 Des (A-1 s.d. A-5) |
