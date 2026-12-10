# INS-09 · Pelaporan & Penanganan: Keparahan PTK + Keadaan

Dec 8, 2026 · @Wieke

Status ClickUp: scoping · ID z8pmx9rck7 (subtask Security Incident Management) · Draf v0.5 · disinkron 8 Des 2026 (malam)

Sumber: SOW B.7.a (Incident reporting), 7.6 (Severity/Priority), D-22 (Mobile/Field Reporting) · QTN-8.2 (AI report intake), QTN-9.1-B1/B4/B5 · PTK 005 Rev 02 (Lamp III Tabel 3.1; Bab VI Tabel 6.1, 3.2, 5) · DL-247, DL-261 · Arsitektur Skema Data Bab 8 (M-17) · BR-AIG-02/04 · claude/catatan-prd-pelaporan-8des.md, claude/catatan-prd-review-8des.md, claude/usulan-asisten-baca-dokumen-8des.md

PRD ini mengganti INS-01 s.d. INS-05 dan INS-08 hanya pada butir keparahan, notifikasi SKK (termasuk jalur cepat), keadaan, penutupan, dan aturan unggah DOCX. Butir lain di PRD itu tetap berlaku. Rinciannya di tabel di bawah. Keputusan 7 Des "tidak dibuat tab INS-ADJ3" diganti: aturan baru dikumpulkan di INS-09.

## PRD lama yang digantikan

PRD lama tidak diubah (aturan Core 10 Nov). Bila bertentangan, bagian di bawah ini yang berlaku.

| PRD lama | Bagian / FR | Diganti oleh (INS-09) |
| --- | --- | --- |
| INS-01 | FR-INS-03: saran keparahan dari matriks 3 sumbu di Konfigurasi Modul | FR-INS-200 s.d. 205, Tabel F-1 (5 aspek PTK) |
| INS-01 | FR-INS-04 dan Tabel F-1 baris "Apa saja yang terdampak?": Lingkungan pengamanan (sebaran), Data dan informasi sebagai sumbu keparahan | FR-INS-215, 216, 275, 277 |
| INS-01 | FR-INS-09, 10, 15, U-1 panel "Setelah Anda ajukan": jalur cepat ke SKK saat Ajukan bila Tinggi/Kritis; SKK melihat insiden yang belum diperiksa | FR-INS-206 s.d. 214, 260, 270 (notifikasi ikut keadaan, setelah disetujui; DL-261) |
| INS-01 | FR-INS-18: aturan unggah lampiran (tanpa DOCX) | FR-INS-223 |
| INS-02 | FR-INS-23, 24: skala keparahan Rendah–Kritis di review | FR-INS-224 s.d. 229 |
| INS-02 | FR-INS-25, 26: penerima jalur cepat diberi tahu saat digabung/dibatalkan | FR-INS-260 s.d. 265 |
| INS-03 | 4.1 Jalur Cepat ke SKK (FR-INS-40, 41, 42), Tabel N-1 baris jalur cepat, AB-03 | FR-INS-206 s.d. 214, 241 s.d. 244, 260 s.d. 265 |
| INS-03 | FR-INS-54, 55, Tabel F-2 Data penutupan; notifikasi penutupan ke penerima jalur cepat bila Tinggi/Kritis | FR-INS-250 s.d. 259, 279 s.d. 283 |
| INS-03 | FR-INS-53: pintasan SKK "Jalur cepat" dan filter keparahan | FR-INS-266 s.d. 270, 285 |
| INS-03 | Email EI.2, EI.3, EI.4, EI.10 | FR-INS-260, 264 |
| INS-04 | FR-INS-66, 86, SK-62: Copilot menjelaskan akibat keparahan Tinggi/Kritis bagi SKK | FR-INS-217, 218 (akibat bagi SKK ikut keadaan). Asisten membaca dokumen (FR-INS-230 s.d. 240) adalah tambahan |
| INS-05 | Pagar keparahan di Tautkan kemungkinan ganda (ADJ2-08, DL-273) | Pagar keadaan Darurat/Krisis (PR-06) |
| INS-08 | Lapor cepat: saran keparahan, notifikasi SKK, dan aturan unggah dokumen | Sama dengan baris INS-01 di atas; Asisten membaca dokumen di Lapor cepat: FR-INS-230 |

## 1. Problem Statement

Cara PERISAI menilai dan mengabarkan insiden tidak sesuai aturan SKK Migas, sehingga SKK bisa dikabari untuk hal yang salah dan tidak melihat situasi yang sedang berlangsung.

1. **Keparahan belum memakai matriks resmi SKK.** SKK Migas sudah menetapkan matriks keparahan di PTK 005 (Lampiran III Tabel 3.1: 5 tingkat × 5 aspek dampak). Form saat ini masih memakai sumbu dan pemetaan dari matriks internal TKO (keputusan 18 Nov), sehingga, misalnya, operasi berhenti bisa menaikkan insiden ke Tinggi padahal aspek itu tidak dihitung di PTK.
2. **Notifikasi SKK salah pemicu.** SKK diberi tahu karena keparahan Tinggi/Kritis, termasuk lewat jalur cepat sebelum laporan diperiksa. PTK memakai Keadaan Mendesak/Darurat/Krisis \[FAKTA: PTK 005 Bab VI Tabel 6.1\], dan DL-261 menetapkan SKK diberi tahu setelah Pejabat Berwenang menyetujui.
3. **Situasi terkini tidak terlihat.** Keparahan tidak turun saat situasi membaik, jadi tidak bisa menjawab "masih bermasalah atau sudah membaik" .
4. **Isi dokumen harus disalin ulang.** Saat melapor, pelapor sering sudah memegang dokumen yang memuat sebagian besar isian form: surat tanda lapor Polsek, berita acara, kronologi dari pos jaga, atau MoM. Isinya tetap harus disalin manual ke form. Stakeholder meminta Asisten bisa membaca dokumen tersebut dan mengisikan sarannya.

Yang terdampak: Pelapor dan Pejabat Berwenang KKKS, PIC penanganan, dan SKK Migas.

## 2. Goals & Success Metrics

| Goal | Metric |
| --- | --- |
| Keparahan sesuai PTK 005 | 100% saran keparahan pada set uji (≥ 20 kasus contoh, termasuk 0005, 0007, 0009, 0013, 0014) sama dengan hitungan manual Lamp III Tabel 3.1 |
| SKK dikabari sesuai Keadaan | 0 notifikasi ke SKK untuk insiden tanpa keadaan atau Mendesak; 100% insiden Darurat/Krisis memicu notifikasi + email ke SKK ≤ 1 menit setelah Pejabat menyetujui |
| SKK hanya melihat insiden disetujui | 0 insiden berstatus Menunggu pemeriksaan tampil di daftar, dashboard, atau notifikasi SKK |
| Situasi terkini terlihat | Setiap insiden berkeadaan aktif punya update ≤ 12 jam (Krisis ≤ 6 jam) atau pengingat terkirim ke PIC; diukur dari Riwayat |
| Keadaan ditutup rapi | 0 insiden berstatus Ditutup dengan keadaan masih aktif |
| Dokumen mengurangi ketik ulang | \[ASUMSI, baseline belum ada\] ≥ 50% saran dari dokumen dipakai (Pakai) pada uji dengan 10 dokumen contoh; median waktu isi langkah 1–2 turun dibanding tanpa dokumen |

## 3. User Stories

- Sebagai **Pelapor KKKS**, saya ingin sistem menyarankan keparahan dan keadaan dari isian dampak, agar laporan saya sesuai PTK tanpa harus menghafal tabelnya.
- Sebagai **Pelapor KKKS**, saya ingin melampirkan surat tanda lapor atau kronologi ke Asisten, agar isiannya tidak perlu saya ketik ulang.
- Sebagai **Pejabat Berwenang KKKS**, saya ingin melihat saran sistem di samping pilihan pelapor, agar saya tahu kapan keparahan atau keadaan perlu diperiksa ulang.
- Sebagai **Pejabat Berwenang KKKS**, saya ingin satu daftar masalah saat menyetujui penutupan, agar saya tidak melewatkan klaim tanpa bukti.
- Sebagai **PIC penanganan**, saya ingin mengubah dan mengakhiri keadaan dari halaman penanganan, agar status yang dilihat SKK selalu terkini.
- Sebagai **PIC penanganan**, saya ingin diingatkan saat update keadaan jatuh tempo, agar kewajiban update berkala PTK terpenuhi.
- Sebagai **SKK Migas**, saya ingin langsung diberi tahu insiden Darurat/Krisis yang sudah disetujui, agar bisa menindaklanjuti dalam batas 6 jam PTK.
- Sebagai **SKK Migas**, saya ingin melihat insiden Mendesak yang masih aktif di dashboard, agar bisa memantau tanpa menerima notifikasi berlebihan.

Nama role mengikuti katalog BRD 6.2 per 8 Des; Usulan Role v2 (1 Des) belum diputus.

## 4. Requirements & Acceptance Criteria

Prioritas: Wajib harus tersedia saat Go-Live; Penting dapat menyusul. Insiden punya dua ukuran terpisah (K-1): Keparahan menyatakan fakta dampak, Keadaan menyatakan situasi terkini. Keadaan tidak diturunkan otomatis dari keparahan.

### 4.1 Keparahan PTK

| ID | Kebutuhan | Kriteria penerimaan | Prioritas |
| --- | --- | --- | --- |
| FR-INS-200 | Saran keparahan dihitung dari aspek PTK; tingkat = aspek tertinggi. Kesehatan dan Keselamatan digabung jadi satu aspek **Keselamatan & kesehatan** lewat isian Kondisi korban (cedera atau sakit/keracunan) karena form tidak punya isian kesehatan terpisah (keputusan Mino 8 Des; perlu dikonfirmasi SKK, PTK memisahkan keduanya). Aspek yang dihitung: Keselamatan & kesehatan, Kerugian aset USD, Lingkungan, Reputasi | Untuk tiap kombinasi di Tabel F-1, saran sama dengan level di kolom Level | Wajib |
| FR-INS-201 | Nama level 1–5: Sangat rendah, Rendah, Sedang, Tinggi, Kritis (mengikuti desain form [I13](https://claude.ai/artifact/AxCr55XPx96uGm3mLYpuwy#artboard-I13-Kejadian)) | Semua layar, email, dan filter memakai satu set nama yang sama | Wajib |
| FR-INS-202 | Kondisi operasi dan lama operasi berhenti tidak menaikkan keparahan | Operasi berhenti 39 jam tanpa aspek lain = Sangat rendah | Wajib |
| FR-INS-203 | Kerugian dikonversi ke USD; ambang <100K, 100K–1M, 1M–10M, 10M–100M, >100M = level 1–5. Ikut aturan matriks 18 Nov (CFG-MatriksKeparahan): ambang disimpan dalam USD, Pelapor mengisi Rp, dikonversi dengan kurs JISDOR BI tanggal kejadian, kurs disimpan bersama insiden, tampil Rp + USD; insiden lama tidak dihitung ulang bila matriks/kurs berubah | Rp21,4 jt = Sangat rendah; kurs yang dipakai = JISDOR tanggal kejadian dan tersimpan di insiden; mengubah matriks tidak mengubah level insiden lama | Wajib |
| FR-INS-204 | Pelapor boleh memilih level selain saran; alasan wajib | Ajukan nonaktif sampai alasan ≥ 10 karakter terisi; pilihan + alasan tampil di review dan Riwayat | Wajib |
| FR-INS-205 | Saran keparahan menampilkan alasannya | Contoh teks: "Sangat rendah karena kerugian < US$100 rb dan tanpa korban." | Wajib |

**Tabel F-1 · Pemetaan isian ke level (logika saran keparahan)**

Logika yang dipakai form (board [I13](https://claude.ai/artifact/AxCr55XPx96uGm3mLYpuwy#artboard-I13-Kejadian), sama dengan keputusan 8 Des):

1. Setiap aspek dampak yang diisi Pelapor menghasilkan satu level menurut tabel di bawah.
2. Saran keparahan = level tertinggi dari semua aspek \[ASUMSI: PTK tidak menyebut cara menggabungkan aspek\].
3. Isian "Belum diketahui" tidak menyumbang level. Bila semua aspek belum diketahui, saran = "Belum bisa disarankan" dan Pelapor memilih sendiri.
4. Kondisi operasi dan lama operasi berhenti tidak menyumbang level (hanya pemicu Keadaan).
5. Alasan saran menyebut semua aspek yang terisi, mis. "kerugian ± USD 1.156 (di bawah USD 100 ribu), korban luka ringan (P3K)".

| Aspek (PTK Lamp III Tabel 3.1, 7.2.1–7.2.4) | 1 Sangat rendah | 2 Rendah | 3 Sedang | 4 Tinggi | 5 Kritis |
| --- | --- | --- | --- | --- | --- |
| Kesehatan (di PERISAI digabung ke Keselamatan lewat Kondisi korban) | Terpapar, tanpa gejala | Sakit ringan, pulih | Efek sedang, menetap | Efek berat, mengancam jiwa | Efek berat pada beberapa orang |
| Keselamatan | P3K | Perlu perawatan medis | Cacat tetap | 1 kematian | Banyak kematian |
| Kerugian aset (USD) | < 100K | 100K–1M | 1M–10M | 10M–100M | > 100M |
| Lingkungan | Ringan, cepat pulih (tier 1, ditangani sendiri) | Lokal, area biasa (tier 1) | Lokal, area sensitif (tier 2, bantuan regional) | Cukup luas, area sensitif (tier 2) | Besar, butuh bantuan internasional (tier 3) |
| Reputasi | Belum jadi perhatian publik | Sedikit diliput media setempat | Sorotan luas media setempat | Sorotan media nasional | Sorotan media internasional |

**Isian form → aspek PTK**

| Isian di form | Aspek | Level |
| --- | --- | --- |
| Korban: luka ringan atau gejala ringan (P3K) / dibawa ke klinik atau RS / luka berat atau cacat tetap / 1 meninggal / lebih dari 1 meninggal. Teks bantuan: "Termasuk sakit atau keracunan akibat kejadian." | Keselamatan | 1 / 2 / 3 / 4 / 5 |
| Perkiraan kerugian (Rp → USD) | Kerugian aset | sesuai ambang |
| Perhatian media: tidak ada atau berpotensi / setempat sedikit / setempat luas / nasional / internasional | Reputasi | 1 / 2 / 3 / 4 / 5 |
| Tumpahan: Tier 1 · tim darurat setempat / Tier 2 · butuh tim KKKS dan SKK Migas / Tier 3 · butuh bantuan nasional/internasional | Lingkungan | Tier 1 → 1 · Tier 2 → 3 · Tier 3 → 5 (batas bawah tiap tier; Pejabat menaikkan ke 2 atau 4 bila area sensitif atau kerusakan cukup luas, Lamp III 7.2.3) |

**Isian Data dan informasi** tetap ada di form (permintaan SKK/KKKS saat meeting offline). Isian ini bukan aspek di Tabel 3.1 PTK, jadi levelnya tidak dihitung sendiri. Dampaknya masuk ke keparahan lewat dua aspek PTK:

| Akibat insiden data | Masuk ke aspek | Cara di form |
| --- | --- | --- |
| Biaya pemulihan sistem/data, tebusan, denda, kehilangan data bernilai | Kerugian aset | Dijumlahkan ke Perkiraan kerugian (Rp → USD) |
| Kebocoran data diberitakan atau jadi sorotan publik | Reputasi | Dipilih di Perhatian media |
| Jaringan atau data terganggu sebagian/seluruh | Bukan keparahan, tapi pemicu Keadaan | Tabel R-1 (Darurat/Krisis) |

Dengan begitu kebocoran data tidak dihitung dua kali, dan isiannya tetap tersimpan untuk analitik jenis insiden siber/data.

**Aturan tampil.** Bila pelapor memilih "Data dan informasi" di "Apa saja yang terdampak?", ada dua isian yang muncul di form (I13, M2), di kartu isi detail (InsIsi; mobile [MP2dt](https://claude.ai/artifact/AxCr55XPx96uGm3mLYpuwy#artboard-MP2dt-DetailData)), dan di Perbarui dampak / Dampak akhir ([PD1md](https://claude.ai/artifact/AxCr55XPx96uGm3mLYpuwy#artboard-PD1md-PerbaruiDampakData)):

- "Data dicuri atau bocor": Data terbatas / Data penting skala besar / Belum diketahui. Hanya dicatat, tidak mengubah saran keparahan maupun keadaan.
- "Jaringan atau sistem terganggu": Tidak / Sebagian / Seluruh / Belum diketahui. Pilihannya memicu keadaan sesuai Tabel R-1.

Bila "Data dan informasi" tidak dipilih, kedua isian disembunyikan dan dianggap tidak terdampak.

Sumber: board 13–15 kanvas "Data Insiden KKKS: Cara Baca & Pemetaan ke PERISAI". Nama level dan cara menggabungkan aspek (ambil yang tertinggi) adalah usulan yang ada di ringkasan 1 halaman untuk SKK.

Catatan aturan:

- Kerugian dalam rupiah dikonversi ke USD dengan kurs JISDOR BI tanggal kejadian (contoh desain memakai Rp16.000/USD, sehingga Rp18,5 jt ≈ USD 1.156 = level 1).
- Tumpahan hanya ditanyakan untuk kategori Pencurian minyak, Sabotase, dan Perusakan material.
- Bila beberapa korban dengan kondisi berbeda dipilih, yang dipakai kondisi terberat.
- Perubahan dari pemetaan 18 Nov: operasi berhenti/terganggu tidak lagi dihitung; luka berat/cacat turun dari 4 ke 3; 1 meninggal turun dari 5 ke 4; "sebaran dampak" diganti Perhatian media; tumpahan ditambahkan.

Akibat yang perlu disadari: dengan ambang PTK hampir semua insiden security menjadi Sangat rendah. Data TRIS PHR menunjukkan pola yang sama (415 insiden, semuanya level 1).

### 4.2 Keadaan, batas waktu, notifikasi SKK

| ID | Kebutuhan | Kriteria penerimaan | Prioritas |
| --- | --- | --- | --- |
| FR-INS-206 | Field Keadaan: Mendesak, Darurat, Krisis, atau kosong | Keempat nilai bisa dipilih di form, review, dan penanganan | Wajib |
| FR-INS-207 | Sistem menyarankan keadaan dari pemicu Tabel R-1; satu pemicu cukup; bila beberapa cocok dipakai yang paling gawat | Evakuasi sebagian + operasi berhenti → saran Darurat | Wajib |
| FR-INS-208 | Menurunkan atau mengosongkan saran wajib beralasan; pilihan pelapor yang lebih ketat dari saran langsung berlaku | Saran Darurat, pilih Mendesak tanpa alasan → Ajukan nonaktif | Wajib |
| FR-INS-209 | Keadaan dinyatakan KKKS; deklarasi tertulis tetap di luar PERISAI (K-6); setiap perubahan tercatat di Riwayat | Riwayat memuat nilai lama, nilai baru, alasan, nama, waktu | Wajib |
| FR-INS-210 | Batas laporan masuk: 6 jam bila ada keadaan, 24 jam bila tidak; jam kejadian wajib bila ada keadaan | Keadaan Mendesak + jam kosong → Ajukan nonaktif dengan pesan V-1 | Wajib |
| FR-INS-211 | Naik keadaan saat penanganan tidak membuat laporan dihitung terlambat | Laporan masuk 10 jam setelah kejadian tanpa keadaan, lalu naik Darurat → tidak bertanda Terlambat | Wajib |
| FR-INS-212 | Notifikasi ke SKK mengikuti Tabel R-2 dan baru dikirim setelah Pejabat Berwenang menyetujui (DL-261) | Uji 4 nilai keadaan; hanya D/K yang memicu notifikasi + email | Wajib |
| FR-INS-213 | Konsep jalur cepat dan aturan "keparahan Tinggi/Kritis langsung ke SKK" dihapus | Tidak ada teks "jalur cepat" di UI/email; insiden Menunggu pemeriksaan tidak terlihat SKK | Wajib |
| FR-INS-214 | Semua angka batas waktu dan jadwal update diatur di Konfigurasi Modul Insiden | Admin mengubah 12 jam → 8 jam; pengingat berikutnya memakai 8 jam | Penting |

**Tabel R-1 · Pemicu keadaan (PTK Bab VI Tabel 6.1)**

Saran keadaan dihitung dari 7 isian di form. Setiap jawaban punya satu hasil: Mendesak, Darurat, Krisis, atau tidak memicu.

| Isian di form | Tidak memicu | Mendesak | Darurat | Krisis |
| --- | --- | --- | --- | --- |
| Kondisi operasi | Tidak terganggu | Terganggu sebagian atau berhenti | — | — |
| Bantuan TNI/Polri | Tidak | Dimobilisasi | — | — |
| Perhatian media | Tidak dipilih | Berpotensi diliput | Sedikit diliput media setempat · Sorotan luas media setempat | Media nasional · Media internasional |
| Evakuasi personel | Tidak ada | — | Sebagian | Seluruh |
| Korban | Tidak ada · luka ringan | — | 1 meninggal atau 1–3 orang dirawat di RS | Di luar kemampuan KKKS menanggulangi |
| Tumpahan minyak/gas | Tidak ada | — | Tier 1 · tim darurat setempat | Tier 2 · butuh tim KKKS dan SKK Migas · Tier 3 · butuh bantuan nasional/internasional |
| Gangguan siber (isian Data dan informasi) | Tidak | — | Sebagian jaringan atau data | Seluruh |

"Belum diketahui" ada di setiap isian dan tidak memicu apa pun.

**Cara menghitung**

1. Cek ketujuh isian. Setiap jawaban yang memicu menghasilkan satu keadaan.
2. Satu pemicu sudah cukup. Bila beberapa memicu, yang dipakai keadaan paling tinggi (Krisis > Darurat > Mendesak).
3. Tidak ada pemicu dan semua isian dijawab: saran **Kosong** (alur biasa, batas lapor 24 jam).
4. Tidak ada pemicu tapi minimal satu isian "Belum diketahui": **Belum bisa disarankan**, batas lapor 24 jam + catatan "pemicu belum lengkap". Pelapor tetap boleh memilih keadaan sendiri.
5. Saran dihitung ulang setiap kali isian pemicu berubah, termasuk saat PIC melengkapi "Belum diketahui" di tahap penanganan.

**Contoh**

- Pencurian kabel, operasi berhenti, tidak ada korban, media "Belum diketahui" → **Mendesak**.
- Perusakan pipa, tumpahan Tier 1, evakuasi sebagian → **Darurat** (dua pemicu Darurat).
- Demo, media nasional, operasi terganggu → **Krisis** (Krisis lebih tinggi dari Mendesak).

Konsekuensi: banyak pencurian dan perusakan yang menghentikan operasi menjadi Mendesak.

Sumber: PTK Bab VI Tabel 6.1 (butir 3 tumpahan: aktivasi Tier I → Darurat, Tier II/III → Krisis) dan Bab III 10.2 (definisi Tier 1/2/3), dipetakan di kanvas [Data Insiden KKKS](https://claude.ai/artifact/XB3fMj2eeDBwfYEbwnmAC8) board 15.

**Tabel R-2 · Keadaan, notifikasi, dan batas waktu (K-5, K-8)**

| Keadaan | Ke SKK Migas setelah disetujui | Batas laporan masuk | Update berkala |
| --- | --- | --- | --- |
| Krisis | Notifikasi langsung + email EI.2 | 6 jam | Tiap 6 jam |
| Darurat | Notifikasi langsung + email EI.2 | 6 jam | Tiap 12 jam |
| Mendesak | Tampil di dashboard SKK, tanpa notifikasi | 6 jam | Tiap 12 jam |
| Kosong | Alur biasa | 24 jam | — |

### 4.3 Form lapor dan Ringkasan

Form tetap 4 langkah (INS-01). Yang berubah ada di langkah 2 (Dampak), Ringkasan, dan Lokasi.

| ID | Kebutuhan | Kriteria penerimaan | Prioritas |
| --- | --- | --- | --- |
| FR-INS-215 | Chip "Perhatian media" di "Apa saja yang terdampak?"; tidak dipilih = tidak ada perhatian media | Bila dipilih tampil 6 opsi: Berpotensi diliput / Sedikit diliput media setempat / Sorotan luas media setempat / Media nasional / Media internasional / Belum diketahui | Wajib |
| FR-INS-216 | Isian Evakuasi personel (Tidak ada / Sebagian / Seluruh / Belum diketahui) dan Tumpahan (Tidak ada / Tier 1 · tim darurat setempat / Tier 2 · butuh tim KKKS dan SKK Migas / Tier 3 · butuh bantuan nasional/internasional / Belum diketahui), mengikuti tingkat respon PTK Bab III 10.2 | Tumpahan tampil hanya untuk kategori Pencurian minyak, Sabotase, Perusakan material \[ASUMSI\] | Wajib |
| FR-INS-217 | Bagian Keadaan menampilkan saran + penjelasan sesuai Tabel U-1 | Lima kondisi Tabel U-1 menghasilkan teks persis | Wajib |
| FR-INS-218 | Banner Darurat/Krisis: "SKK Migas langsung diberi tahu setelah Pejabat Berwenang menyetujui, karena keadaan {X}." Tidak ada banner untuk Mendesak; tidak ada teks batas 6 jam di banner | Keadaan Mendesak → tanpa banner; Darurat → banner kuning | Wajib |
| FR-INS-219 | Placeholder "Penanganan awal" mengikuti "Sudah ada yang menangani?" | Belum ada → "mis. Memantau dari jarak aman, sudah lapor ke Danru, menunggu tim."; lainnya → "mis. Area diamankan, panel ditutup sementara, Polsek dihubungi." | Penting |
| FR-INS-220 | Ringkasan menampilkan Keparahan, Keadaan, dan kartu Lokasi dengan peta mini (batas WK + label) | Titik di luar WK → tag "Di luar cakupan WK" | Wajib |
| FR-INS-221 | Pilih lokasi memakai batas WK nyata; area di luar WK organisasi digelapkan; chip Lompat ke WK (Combobox bila > 15 WK); legenda; tag "Dalam WK …" / "Di luar cakupan WK" | Tanpa peta mini Indonesia dan tanpa teks "geser pin" | Wajib |
| FR-INS-222 | WK tanpa poligon: label bergaris putus-putus "batas belum tersedia" + tag "Batas WK belum tersedia" · "Titik tidak bisa dicek otomatis" | Board [LP1d](https://claude.ai/artifact/AxCr55XPx96uGm3mLYpuwy#artboard-LP1d-LokasiTanpaBatas) | Penting |
| FR-INS-223 | Aturan unggah form lapor kini menerima DOCX (maks. 10 MB), selain foto/video/PDF | DOCX 8 MB diterima; XLSX ditolak dengan pesan Tabel V-1 | Wajib |
| FR-INS-275 | Bila "Data dan informasi" dipilih, muncul dua isian: "Data dicuri atau bocor" (Data terbatas / Data penting skala besar / Belum diketahui; hanya dicatat, tidak menentukan keparahan) dan "Jaringan atau sistem terganggu?" (Tidak / Sebagian / Seluruh / Belum diketahui; pemicu keadaan Tabel R-1) | Data bocor saja → saran keparahan dan keadaan tidak berubah; Sebagian → saran Darurat; Seluruh → Krisis. Board [I13](https://claude.ai/artifact/AxCr55XPx96uGm3mLYpuwy#artboard-I13-Kejadian), [I13all](https://claude.ai/artifact/AxCr55XPx96uGm3mLYpuwy#artboard-I13all-SemuaIsian), [M2](https://claude.ai/artifact/AxCr55XPx96uGm3mLYpuwy#artboard-M2-Kejadian) | Wajib |
| FR-INS-276 | Bila korban dibawa ke klinik/RS, luka berat, atau meninggal, muncul checkbox "Di luar kemampuan KKKS menanggulangi" dengan bantuan "Centang bila perlu bantuan medis atau evakuasi korban dari luar."; dicentang → saran Krisis. Luka berat ikut memicu Darurat | Board [I13all](https://claude.ai/artifact/AxCr55XPx96uGm3mLYpuwy#artboard-I13all-SemuaIsian): Darurat → Krisis setelah dicentang; korban P3K saja → checkbox tidak tampil | Wajib |
| FR-INS-277 | Label sumbu dampak memakai "Perhatian media" di semua layar (menggantikan "Lingkungan pengamanan") | Tidak ada teks "Lingkungan pengamanan" di form, ringkasan, dan draf. Board [I14](https://claude.ai/artifact/AxCr55XPx96uGm3mLYpuwy#artboard-I14-Ringkasan), [S06](https://claude.ai/artifact/AxCr55XPx96uGm3mLYpuwy#artboard-S06-DrafBentrok) | Wajib |
| FR-INS-286 | Teks bantuan dan label yang menyesuaikan isian di langkah 2: (a) Status saat melapor: "Sudah tertangani" → "Kejadian sudah selesai ditangani di lokasi. PIC tetap mencatat hasil akhirnya."; "Belum selesai" → "Masih berlangsung atau belum tuntas. PIC diingatkan memperbarui perkembangan bila 3 hari kerja tanpa catatan baru." (b) Label durasi: Berhenti → "Berapa lama operasi berhenti?"; Terganggu sebagian → "Berapa lama operasi terganggu?" (c) Bantuan durasi: "Masih berlangsung" dicentang → "Isi lama sampai saat ini. Perbarui setelah operasi pulih."; tidak → "Dari mulai terganggu sampai pulih. Perkiraan boleh." (d) Bantuan kerugian: "Belum diketahui" → "Laporan tetap bisa diajukan. PIC atau Pejabat Berwenang memperbaruinya selama penanganan; saran keparahan dihitung dari isian lain dulu dan ikut diperbarui."; terisi → "Isi dalam Rupiah. Sistem mengonversi ke USD dengan kurs tanggal kejadian untuk menghitung saran keparahan." (e) Bantuan Jenis: kategori berjenis → "Pilihan menyesuaikan kategori. Nanti ditetapkan ulang saat pemeriksaan."; tanpa jenis → "Kategori ini tidak dibagi lagi menjadi jenis." (Jenis nonaktif). Placeholder Penanganan awal: FR-INS-219 | Setiap kondisi menampilkan teks persis seperti di kolom Kebutuhan; teks berganti langsung saat isian pemicunya diubah. Board [I13](https://claude.ai/artifact/AxCr55XPx96uGm3mLYpuwy#artboard-I13-Kejadian), [I13u](https://claude.ai/artifact/AxCr55XPx96uGm3mLYpuwy#artboard-I13u-KerugianBelum), [M2](https://claude.ai/artifact/AxCr55XPx96uGm3mLYpuwy#artboard-M2-Kejadian) | Penting |
| FR-INS-287 | Baris tindak lanjut di detail insiden (PIC, Pejabat Berwenang, SKK; desktop dan mobile) menampilkan uraian, jenis (Pemulihan/Pencegahan), PIC, tenggat, jumlah bukti, dan status, lalu bisa diklik untuk membuka Detail TL (TLJ-01). Rincian pengerjaan (catatan progres, bukti, riwayat pemeriksaan) hanya ada di Detail TL, tidak diulang di insiden | Klik baris membuka Detail TL di tab baru (desktop: panah › dan sorot saat kursor di atasnya). Kartu TL di layar PIC menulis jenis setelah nama PIC, mis. "Rudi Hartono · Pencegahan". Board [P22](https://claude.ai/artifact/AxCr55XPx96uGm3mLYpuwy#artboard-P22-ReviewTutup), [P24](https://claude.ai/artifact/AxCr55XPx96uGm3mLYpuwy#artboard-P24-Ditutup), [P35](https://claude.ai/artifact/AxCr55XPx96uGm3mLYpuwy#artboard-P35-DitutupSKK), [P36](https://claude.ai/artifact/AxCr55XPx96uGm3mLYpuwy#artboard-P36-ReviewTutupSKK), [P14](https://claude.ai/artifact/AxCr55XPx96uGm3mLYpuwy#artboard-P14-Tangani), [P16](https://claude.ai/artifact/AxCr55XPx96uGm3mLYpuwy#artboard-P16-DataPenutupan), [P17](https://claude.ai/artifact/AxCr55XPx96uGm3mLYpuwy#artboard-P17-MenungguPenutupan), [P31](https://claude.ai/artifact/AxCr55XPx96uGm3mLYpuwy#artboard-P31-DetailSKK), [MP2](https://claude.ai/artifact/AxCr55XPx96uGm3mLYpuwy#artboard-MP2-Penanganan), [MP7](https://claude.ai/artifact/AxCr55XPx96uGm3mLYpuwy#artboard-MP7-SetujuiTutup), [MP8](https://claude.ai/artifact/AxCr55XPx96uGm3mLYpuwy#artboard-MP8-Ditutup); tujuan [T14N Detail TL](https://claude.ai/artifact/7i194j7BZnLAJEmyPaRzjd#artboard-T14N-PengerjaanSatuKartu). Akses Detail TL mengikuti TLJ-01 (SKK hanya TL final, FR-INS-116) | Penting |

**Tabel U-1 · Penjelasan saran keadaan**

| Kondisi | Teks |
| --- | --- |
| Ada pemicu | "Disarankan {Keadaan} karena {pemicu level tertinggi, dipisah koma, 'dan' sebelum yang terakhir}." |
| Ada pemicu level lebih rendah | tambahan " Pemicu lain: {pemicu} ({Keadaan}), …" |
| Ada isian "Belum diketahui" | tambahan " Bisa naik bila isian "Belum diketahui" dilengkapi." |
| Tidak ada pemicu | "Tidak ada isian yang memicu Mendesak, Darurat, atau Krisis." |
| Belum bisa disarankan | "Sistem belum bisa menyarankan karena sebagian isian belum diketahui. Pilih sendiri bila perlu." |

Frasa pemicu: operasi terganggu; bantuan keamanan TNI/Polri dimobilisasi; berpotensi diliput media; evakuasi sebagian/seluruh personel; ada korban dirawat / ada korban meninggal / korban di luar kemampuan KKKS menanggulangi; diliput media setempat / nasional/internasional; tumpahan Tier 1 / Tier 2 / Tier 3; sebagian/seluruh jaringan atau data terganggu.

**Tabel V-1 · Validasi**

| Field | Kondisi | Pesan Error | Posisi | Sumber |
| --- | --- | --- | --- | --- |
| Waktu kejadian (jam) | Keadaan terisi, jam kosong | "Isi jam kejadian. Wajib bila ada keadaan." | Di bawah field | K-5 |
| Alasan keparahan | Level beda dari saran, alasan < 10 karakter | "Tulis alasan memilih level ini (min. 10 karakter)." | Di bawah field | FR-INS-204 |
| Alasan keadaan | Keadaan lebih rendah/kosong dari saran, alasan < 10 karakter | "Tulis alasan memilih keadaan ini (min. 10 karakter)." | Di bawah field | FR-INS-208 |
| Dokumen | Bukan PDF/DOCX | "File .{ext} belum bisa dibaca. Unggah PDF atau DOCX." | Di pesan Asisten | FR-INS-223 |
| Dokumen | > 10 MB | "Ukuran {n} MB melebihi batas 10 MB." | Di pesan Asisten | FR-INS-230 |

### 4.4 Review Pejabat Berwenang

| ID | Kebutuhan | Kriteria penerimaan | Prioritas |
| --- | --- | --- | --- |
| FR-INS-224 | Panel review menampilkan keparahan resmi (bisa diubah, alasan wajib) dengan alasan dari ambang USD | Level dipilih pelapor ≠ saran → kedua nilai + alasan pelapor tampil | Wajib |
| FR-INS-225 | Field Keadaan menampilkan pilihan pelapor dan saran sistem; bila berbeda tampil tanda "Beda dari saran" + alasan pelapor | Board [V12k](https://claude.ai/artifact/AxCr55XPx96uGm3mLYpuwy#artboard-V12k-ReviewKeadaanBeda) | Wajib |
| FR-INS-226 | Pejabat boleh mengubah keadaan dengan alasan \[ASUMSI; Pejabat adalah KKKS, sesuai K-3\] | Perubahan tercatat di Riwayat dan dipakai untuk notifikasi | Wajib |
| FR-INS-227 | Saat disetujui: insiden masuk dashboard SKK; bila D/K, notifikasi + email EI.2 terkirim | Disetujui pukul 10:00 → EI.2 terkirim ≤ 10:01 | Wajib |
| FR-INS-228 | Prioritas tetap tampil sampai Q-200 (SOW 7.6) diputus | Tidak ada perubahan perilaku Prioritas | Wajib |
| FR-INS-229 | Teks lama "nilai contoh, menunggu matriks SKK" dan riwayat "jalur cepat" dihapus dari panel review | Tidak ditemukan di UI | Wajib |

### 4.5 Asisten membaca dokumen PDF/DOCX

Permintaan stakeholder (disampaikan Mino 8 Des). Ter-trace ke M-17 Intake dan Ekstraksi Dokumen; belum tercatat di Decision Log. Berlaku di form lapor (desktop dan mobile) dan Lapor cepat; draf dari WhatsApp tidak.

| ID | Kebutuhan | Kriteria penerimaan | Prioritas |
| --- | --- | --- | --- |
| FR-INS-230 | Tombol lampiran di Asisten form lapor menerima PDF dan DOCX, maks. 10 MB per file; foto/video tetap lewat langkah Lampiran. Di Lapor cepat, tombol tambah di Cerita juga menerima dokumen | Pemilih file hanya menampilkan PDF/DOCX; file lain dan > 10 MB ditolak (Tabel V-1) | Wajib |
| FR-INS-231 | Dokumen yang diunggah ke Asisten otomatis menjadi lampiran laporan | Dokumen tampil di langkah 3 Lampiran dan di detail setelah diajukan | Wajib |
| FR-INS-232 | Tanpa batas halaman; progres baca per langkah: Terunggah → Teks dibaca hal. X–Y → Menyamarkan nama dan nomor identitas → Menyusun saran | Dokumen 46 halaman terbaca utuh; Pelapor bisa mengisi form selama proses | Wajib |
| FR-INS-233 | Saran dari dokumen memakai kartu saran yang sama dengan saran dari cerita: Pakai / Tidak, Batalkan, Pakai semua yang tersisa; sumber "dari dokumen · hal. N: “kutipan”" dan label YAKIN / PERLU DICEK | Hanya saran yang dipilih Pakai yang masuk form | Wajib |
| FR-INS-234 | Saran dibuat per langkah; saran Dampak tampil saat Pelapor sampai di langkah 2 | Saran langkah 2 tidak tampil di langkah 1 | Penting |
| FR-INS-235 | Nilai dokumen yang berbeda dengan cerita atau isian ditampilkan berdampingan; Pelapor memilih; isian tidak ditimpa diam-diam | Cerita 01:00, dokumen 02:00 → dua tombol "Pakai 01:00" / "Pakai 02:00" | Wajib |
| FR-INS-236 | Dokumen berisi beberapa kejadian: Pelapor memilih satu kejadian | Laporan mingguan 3 kejadian → 3 pilihan; saran hanya dari yang dipilih | Penting |
| FR-INS-237 | Data sensitif disamarkan sebelum dikirim ke AI sesuai Tabel R-3; nama/NIK tidak dipakai untuk isian | Payload ke AI tidak memuat NIK, telepon, nama orang (cek Network) | Wajib |
| FR-INS-238 | Halaman scan dibaca dengan OCR di server PERISAI; gambar halaman tidak dikirim ke AI pihak ketiga (kecuali private LLM) | Payload ke AI hanya berisi teks | Wajib |
| FR-INS-239 | Edge case: sandi, teks tidak terbaca, dokumen tidak relevan, AI gagal/kuota habis, unggah gagal → file tetap jadi lampiran; tidak ada saran; pesan sesuai board [S30](https://claude.ai/artifact/AxCr55XPx96uGm3mLYpuwy#artboard-S30-AsistenDokumenEdge) | 12 kasus board [S30](https://claude.ai/artifact/AxCr55XPx96uGm3mLYpuwy#artboard-S30-AsistenDokumenEdge) lulus | Wajib |
| FR-INS-240 | Asisten membaca maksimal 3 dokumen per laporan; dokumen ke-4 dan seterusnya tetap bisa jadi lampiran biasa tanpa dibaca Asisten (keputusan Mino 8 Des, PR-04) | Dokumen ke-4 ditolak dengan pesan "Maksimal 3 dokumen per laporan" | Penting |

**Tabel R-3 · Penyamaran sebelum ke AI (usulan jawaban Q-301; disetujui Mino 8 Des, menunggu SKK)**

| Perlakuan | Data |
| --- | --- |
| Disamarkan dan dibuang (tidak pernah masuk isian) | NIK/KTP/SIM, nomor telepon, email, nomor rekening, alamat rumah pribadi, pelat kendaraan, tanda tangan |
| Ditokenisasi, nilai asli dikembalikan untuk saran | Nilai uang (kerugian), lokasi persis (koordinat, alamat titik, nama sumur/fasilitas), nomor laporan polisi |
| Nama orang diganti peran | Nama pelapor, saksi, pelaku, petugas, mis. "\[ORANG\_1\] (Danru BUJP)" |
| Selalu disamarkan dan ditandai | Lokasi gudang bahan peledak (K-19): saran lokasi tidak diberikan |
| Tidak disamarkan | Nama KKKS, WK, kategori kejadian, satuan TNI/Polri, BUJP |

### 4.6 Penanganan PIC dan Perbarui dampak

| ID | Kebutuhan | Kriteria penerimaan | Prioritas |
| --- | --- | --- | --- |
| FR-INS-241 | Kartu Keadaan di Detail PIC (kolom kanan desktop; di mobile di bawah kartu tugas): level, pemicu singkat (mis. "Operasi terganggu"), jadwal update ("Tiap 12 jam"), status SKK ("Di dashboard, tanpa notifikasi" / "SKK sudah diberi tahu"), tombol Ubah keadaan dan Akhiri keadaan | Board [P12](https://claude.ai/artifact/AxCr55XPx96uGm3mLYpuwy#artboard-P12-Penanganan), [MP2](https://claude.ai/artifact/AxCr55XPx96uGm3mLYpuwy#artboard-MP2-Penanganan) | Wajib |
| FR-INS-242 | Ubah keadaan: pilihan berupa OptionCard (Mendesak / Darurat / Krisis) dengan deskripsi dampak; keadaan saat ini bertanda "· saat ini"; alasan wajib | Naik ke D/K → notifikasi + email EI.21 ke SKK saat disimpan | Wajib |
| FR-INS-243 | Akhiri keadaan: panel "Keadaan sudah terkendali?"; waktu berakhir (tidak sebelum dinyatakan, tidak setelah sekarang) + keterangan wajib | Pengingat berhenti; tercatat di Riwayat; terlihat SKK; bila sebelumnya D/K, email EI.23 ke SKK | Wajib |
| FR-INS-244 | Pengingat update ke PIC lewat notifikasi + email EI.22 tiap 12 jam (Mendesak, Darurat) dan tiap 6 jam (Krisis), sampai keadaan diakhiri; detail hanya menampilkan "Update berikutnya" | Update terakhir 08:00, Darurat → pengingat 20:00 | Wajib |
| FR-INS-245 | Perbarui dampak ([PD1](https://claude.ai/artifact/AxCr55XPx96uGm3mLYpuwy#artboard-PD1-PerbaruiDampak)/[PD1m](https://claude.ai/artifact/AxCr55XPx96uGm3mLYpuwy#artboard-PD1m-PerbaruiDampak)): isian dropdown, 2 kolom di desktop: Kondisi operasi + lama, Korban, Kerugian, Evakuasi personel, Tumpahan, Perhatian media; tanda "Berubah" dan "Sebelumnya: …" hanya pada isian yang berubah; alasan wajib | Isian tak berubah tidak bertanda | Wajib |
| FR-INS-246 | Perbarui dampak yang memicu keadaan lebih tinggi hanya memberi saran; PIC memilih radio "Pakai Darurat · SKK langsung diberi tahu" atau "Tetap Mendesak · alasan wajib" | Pakai Darurat → EI.21 ke SKK | Wajib |
| FR-INS-247 | Perbarui dampak yang menghapus pemicu menampilkan "Pemicu keadaan sudah tidak ada"; keadaan tetap sampai PIC mengakhirinya | Keadaan tidak berubah otomatis | Wajib |
| FR-INS-248 | Keparahan saat Perbarui dampak ikut PTK; Pejabat bisa mengembalikan ([PD2](https://claude.ai/artifact/AxCr55XPx96uGm3mLYpuwy#artboard-PD2-KonfirmasiLevel)) | Korban dirawat → Sangat rendah ke Rendah; lama operasi berhenti tidak mengubah level | Wajib |
| FR-INS-249 | Detail insiden menampilkan semua isian baru: tile Evakuasi personel, Tumpahan, Perhatian media; baris Pemicu keadaan; Status saat melapor; Penanganan awal | Board [I15all](https://claude.ai/artifact/AxCr55XPx96uGm3mLYpuwy#artboard-I15all-DetailSemuaIsian) (semua isian) | Wajib |
| FR-INS-278 | Detail insiden dan Perbarui dampak / Dampak akhir menampilkan "Data dicuri atau bocor" dan "Jaringan atau sistem terganggu" hanya bila Data dan informasi terdampak | Board [I15all](https://claude.ai/artifact/AxCr55XPx96uGm3mLYpuwy#artboard-I15all-DetailSemuaIsian), [MP2dt](https://claude.ai/artifact/AxCr55XPx96uGm3mLYpuwy#artboard-MP2dt-DetailData), [PD1md](https://claude.ai/artifact/AxCr55XPx96uGm3mLYpuwy#artboard-PD1md-PerbaruiDampakData); kasus ADR-07 (tanpa data) → kedua isian tidak tampil | Wajib |

### 4.7 Penutupan dan koreksi data

| ID | Kebutuhan | Kriteria penerimaan | Prioritas |
| --- | --- | --- | --- |
| FR-INS-250 | Keadaan wajib berakhir sebelum insiden ditutup, tetapi tidak memblokir: bila masih aktif, Data penutupan menampilkan isian wajib "Keadaan berakhir pada" (bawaan: waktu operasi pulih) dan "Keterangan"; keadaan berakhir saat penutupan diajukan | Ajukan penutupan dengan keadaan aktif → keadaan berakhir otomatis pada waktu yang diisi; tidak ada insiden Ditutup dengan keadaan aktif | Wajib |
| FR-INS-251 | Bila keadaan sudah diakhiri sebelumnya, Data penutupan menampilkan satu baris "Keadaan berakhir {waktu} · {nama}" | Board [P16](https://claude.ai/artifact/AxCr55XPx96uGm3mLYpuwy#artboard-P16-DataPenutupan), [MP3](https://claude.ai/artifact/AxCr55XPx96uGm3mLYpuwy#artboard-MP3-DataPenutupan) | Wajib |
| FR-INS-252 | Dampak akhir di Data penutupan memuat Kondisi operasi, Korban, Evakuasi/tumpahan/media, Kerugian, LPO; Ubah dampak membuka semua isian sekaligus, termasuk kartu "Dampak lain" | Board [P16d](https://claude.ai/artifact/AxCr55XPx96uGm3mLYpuwy#artboard-P16d-DampakAkhirUbah), [MP3d](https://claude.ai/artifact/AxCr55XPx96uGm3mLYpuwy#artboard-MP3d-DampakAkhirUbah) | Wajib |
| FR-INS-253 | Saran keparahan di Ubah dampak mengikuti F-1; teks "Keadaan tidak ikut berubah" menggantikan teks lama "SKK diberi tahu karena level…" | Tidak ada teks pemberitahuan SKK berbasis keparahan | Wajib |
| FR-INS-254 | Tabel "Perubahan dari laporan" di tampilan Pejabat/SKK memuat baris Evakuasi/tumpahan/media dan Keadaan ({level} → Berakhir {waktu} + keterangan); baris ini ada di urutan pertama Rincian dan langsung terbuka | Board [P22](https://claude.ai/artifact/AxCr55XPx96uGm3mLYpuwy#artboard-P22-ReviewTutup), [P24](https://claude.ai/artifact/AxCr55XPx96uGm3mLYpuwy#artboard-P24-Ditutup), [P35](https://claude.ai/artifact/AxCr55XPx96uGm3mLYpuwy#artboard-P35-DitutupSKK), [P36](https://claude.ai/artifact/AxCr55XPx96uGm3mLYpuwy#artboard-P36-ReviewTutupSKK), [MP7](https://claude.ai/artifact/AxCr55XPx96uGm3mLYpuwy#artboard-MP7-SetujuiTutup), [MP8](https://claude.ai/artifact/AxCr55XPx96uGm3mLYpuwy#artboard-MP8-Ditutup) | Wajib |
| FR-INS-255 | Satu daftar masalah: temuan AI "Perlu dicek · N AI" tampil di kartu Butuh persetujuan, bukan di Ringkasan AI; Ringkasan AI 4 poin (Kejadian, Yang dilakukan, Dampak akhir, Masih berjalan); jumlah temuan mengikuti data | Tanpa TL → N = 2; ada klaim tanpa bukti → N = 3 | Wajib |
| FR-INS-256 | Ringkasan AI Dampak akhir menyebut "operasi pulih dan keadaan berakhir {waktu}" bila keduanya sama waktunya | Board [MP7r](https://claude.ai/artifact/AxCr55XPx96uGm3mLYpuwy#artboard-MP7r-RingkasanDibuka) | Penting |
| FR-INS-257 | Dialog Tutup ([P23](https://claude.ai/artifact/AxCr55XPx96uGm3mLYpuwy#artboard-P23-Tutup)/[MP5](https://claude.ai/artifact/AxCr55XPx96uGm3mLYpuwy#artboard-MP5-Tutup)) menampilkan baris Keadaan | "Mendesak · berakhir 29 Okt, 16:10" | Wajib |
| FR-INS-258 | Koreksi data setelah ditutup ([PD3](https://claude.ai/artifact/AxCr55XPx96uGm3mLYpuwy#artboard-PD3-KoreksiData)): "Yang dikoreksi" berupa dropdown: kerugian, korban, kondisi operasi, evakuasi personel, tumpahan, perhatian media; alasan wajib; status tetap Ditutup | Koreksi tercatat di Riwayat dengan nilai sebelum dan sesudah | Wajib |
| FR-INS-259 | Hasil pengamanan: chip di desktop, dropdown di mobile&#32; | Opsi sama: Aksi digagalkan / Pelaku tertangkap / Keduanya / Tidak ada | Penting |
| FR-INS-279 | Data penutupan bisa diisi bertahap: teks di bawah judul "Bisa diisi bertahap; tersimpan sebagai draf sampai diajukan." | Isian tersimpan sebagai draf tanpa Ajukan; dibuka lagi → isian masih ada. Board [P16](https://claude.ai/artifact/AxCr55XPx96uGm3mLYpuwy#artboard-P16-DataPenutupan), [MP3](https://claude.ai/artifact/AxCr55XPx96uGm3mLYpuwy#artboard-MP3-DataPenutupan) | Penting |
| FR-INS-280 | Bukti penyelesaian: minimal 1 file; tiap file punya keterangan; tombol "Tambah file"; bantuan "Minimal 1 file: foto kondisi akhir, berita acara, atau laporan polisi." | Ajukan tanpa file → ditolak dengan pesan di isian Bukti. Board [P16](https://claude.ai/artifact/AxCr55XPx96uGm3mLYpuwy#artboard-P16-DataPenutupan), [MP3](https://claude.ai/artifact/AxCr55XPx96uGm3mLYpuwy#artboard-MP3-DataPenutupan) | Wajib |
| FR-INS-281 | Proses hukum berupa dua isian berlabel: Status dan Nomor laporan polisi | Board [P16](https://claude.ai/artifact/AxCr55XPx96uGm3mLYpuwy#artboard-P16-DataPenutupan), [MP3](https://claude.ai/artifact/AxCr55XPx96uGm3mLYpuwy#artboard-MP3-DataPenutupan) | Penting |
| FR-INS-282 | Layar Tangani insiden hanya menyediakan "Ubah dampak" di Dampak akhir; "Perbarui dampak" hanya ada di halaman Penanganan | Board [P16](https://claude.ai/artifact/AxCr55XPx96uGm3mLYpuwy#artboard-P16-DataPenutupan), [MP3](https://claude.ai/artifact/AxCr55XPx96uGm3mLYpuwy#artboard-MP3-DataPenutupan): tidak ada tombol Perbarui dampak | Wajib |
| FR-INS-283 | "Rapikan dengan AI" berupa link di bawah isian teks (desktop dan mobile), dengan penghitung karakter di kanan; nonaktif sampai teks ≥ 20 karakter | 19 karakter → link nonaktif; 20 karakter → aktif. Board [MP3](https://claude.ai/artifact/AxCr55XPx96uGm3mLYpuwy#artboard-MP3-DataPenutupan), [P16](https://claude.ai/artifact/AxCr55XPx96uGm3mLYpuwy#artboard-P16-DataPenutupan) | Penting |
| FR-INS-284 | Kartu Butuh persetujuan di mobile ringkas: judul + batas waktu satu baris ("s.d. 3 Nov, 09:00"); butir yang sudah aman digabung satu baris ("✓ Data lengkap · 2 bukti · 2 TL berjalan"); temuan AI berupa daftar singkat yang bisa ditekan. Tombol "Ringkas" (AI) di kanan judul Ringkasan AI | Board [MP7](https://claude.ai/artifact/AxCr55XPx96uGm3mLYpuwy#artboard-MP7-SetujuiTutup), [MP7s](https://claude.ai/artifact/AxCr55XPx96uGm3mLYpuwy#artboard-MP7s-LayarPertama) | Penting |

### 4.8 Email notifikasi

| ID | Kebutuhan | Kriteria penerimaan | Prioritas |
| --- | --- | --- | --- |
| FR-INS-260 | EI.2 "Insiden berkeadaan Darurat/Krisis" ke SKK, dikirim saat Pejabat menyetujui (menggantikan email Tinggi/Kritis) | Contoh INS-SEN-2026-0013 Blokade SP-3 | Wajib |
| FR-INS-261 | EI.21 Keadaan naik ke D/K saat penanganan, ke SKK | Terkirim saat Ubah keadaan atau Pakai Darurat disimpan | Wajib |
| FR-INS-262 | EI.22 Pengingat update keadaan ke PIC, tiap 12 jam (M, D) / 6 jam (K) sampai keadaan diakhiri; selama keadaan aktif EI.22 menggantikan EI.19&#32; | Penutup: "Dikirim tiap 12 jam (Krisis tiap 6 jam) sampai keadaan diakhiri." | Wajib |
| FR-INS-263 | EI.23 Keadaan berakhir, ke SKK, hanya bila sebelumnya Darurat/Krisis; Mendesak tanpa email&#32; | Berisi rentang waktu, lama keadaan, keterangan PIC, "insiden tetap dalam penanganan" | Penting |
| FR-INS-264 | EI.3, EI.4, EI.10 dihapus karena SKK tidak lagi menerima insiden sebelum diperiksa | Tidak ada di katalog email | Wajib |
| FR-INS-265 | Email lain (EI.1, 5, 6, 8, 8b, 12, 13, 16, 17) memakai keparahan PTK dan tanpa istilah "jalur cepat" | Cek katalog email | Wajib |

### 4.9 Daftar, filter, detail, mobile

| ID | Kebutuhan | Kriteria penerimaan | Prioritas |
| --- | --- | --- | --- |
| FR-INS-266 | Daftar insiden (desktop) punya kolom Keadaan sebelum Keparahan | Board [Main](https://claude.ai/artifact/AxCr55XPx96uGm3mLYpuwy#artboard-Main), [P11](https://claude.ai/artifact/AxCr55XPx96uGm3mLYpuwy#artboard-P11-DaftarPIC), [P21](https://claude.ai/artifact/AxCr55XPx96uGm3mLYpuwy#artboard-P21-DaftarR06), [V11](https://claude.ai/artifact/AxCr55XPx96uGm3mLYpuwy#artboard-V11-Daftar) | Wajib |
| FR-INS-267 | Filter desktop: Status, Keadaan (Krisis/Darurat/Mendesak/Tanpa keadaan), Keparahan, Kategori, WK, PIC berupa Combobox multi-pilih; rentang waktu chip pilih satu; "Lainnya" (Lewat tenggat, Dieskalasi, Kemungkinan ganda) checkbox; pilihan aktif tampil sebagai chip terapan | Pilih Keadaan Darurat + Krisis → hanya insiden D/K tampil | Wajib |
| FR-INS-268 | Filter mobile (sheet [M1](https://claude.ai/artifact/AxCr55XPx96uGm3mLYpuwy#artboard-M1-Daftar)): grup Keadaan di atas Keparahan, ikut hitungan filter aktif | Board [M1](https://claude.ai/artifact/AxCr55XPx96uGm3mLYpuwy#artboard-M1-Daftar) | Penting |
| FR-INS-269 | Daftar mobile: tag Keadaan sebelum tag Keparahan | Board [M1](https://claude.ai/artifact/AxCr55XPx96uGm3mLYpuwy#artboard-M1-Daftar), [MP1](https://claude.ai/artifact/AxCr55XPx96uGm3mLYpuwy#artboard-MP1-DaftarPIC) | Wajib |
| FR-INS-270 | SKK hanya melihat insiden yang sudah disetujui; daftar SKK punya kolom/filter Keadaan (Darurat & Krisis / Mendesak / Dieskalasi) | Board [I31](https://claude.ai/artifact/AxCr55XPx96uGm3mLYpuwy#artboard-I31-DaftarSKK), [M12](https://claude.ai/artifact/AxCr55XPx96uGm3mLYpuwy#artboard-M12-DaftarSKK) | Wajib |
| FR-INS-271 | Dashboard/Analitik memakai "Darurat & Krisis" sebagai KPI perhatian SKK, menggantikan "Tinggi & Kritis"; logika hitung berpindah ke keadaan (fase Analitik) | Label sudah berubah; logika belum (PR-03) | Penting |
| FR-INS-272 | Mobile: kartu tugas ("Butuh … dari Anda") selalu tepat di bawah header, untuk semua role | [MP2](https://claude.ai/artifact/AxCr55XPx96uGm3mLYpuwy#artboard-MP2-Penanganan): Butuh penanganan → Kejadian → Dampak → Keadaan → TL → Lampiran → Info | Wajib |
| FR-INS-273 | Mobile Setujui penutupan ([MP7](https://claude.ai/artifact/AxCr55XPx96uGm3mLYpuwy#artboard-MP7-SetujuiTutup)): Butuh persetujuan → Ringkasan AI → Hasil penanganan → Tindak lanjut → Laporan awal (terlipat) → Info laporan; Kondisi sekitar tidak tampil di mobile | Board [MP7](https://claude.ai/artifact/AxCr55XPx96uGm3mLYpuwy#artboard-MP7-SetujuiTutup), [MP7s](https://claude.ai/artifact/AxCr55XPx96uGm3mLYpuwy#artboard-MP7s-LayarPertama), [MP7r](https://claude.ai/artifact/AxCr55XPx96uGm3mLYpuwy#artboard-MP7r-RingkasanDibuka) | Wajib |
| FR-INS-274 | Mobile: tombol aksi di bawah layar ≥ 44 px; "Rapikan dengan AI" dan "Lampirkan" berupa link di bawah isian | Board [MP3](https://claude.ai/artifact/AxCr55XPx96uGm3mLYpuwy#artboard-MP3-DataPenutupan), [MP3d](https://claude.ai/artifact/AxCr55XPx96uGm3mLYpuwy#artboard-MP3d-DampakAkhirUbah) | Wajib |
| FR-INS-285 | Filter Keparahan memakai skala PTK dengan level 5 bernama Kritis (Kritis, Tinggi, Sedang, Rendah, Sangat rendah), di desktop dan mobile | Board [Main-Filter](https://claude.ai/artifact/AxCr55XPx96uGm3mLYpuwy#artboard-Main-Filter), [M1](https://claude.ai/artifact/AxCr55XPx96uGm3mLYpuwy#artboard-M1-Daftar): tidak ada opsi "Sangat tinggi" | Wajib |

### 4.10 Skenario Utama

**SK-160 — Pencurian kabel, operasi berhenti (FR-INS-200, 207, 212)**

> Given Pelapor mengisi kerugian Rp18,5 jt, korban tidak ada, operasi berhenti\
When Pelapor sampai di bagian Keparahan dan Keadaan\
Then saran keparahan Sangat rendah dengan alasan "kerugian ± USD 1.156", saran keadaan Mendesak "karena operasi terganggu", tanpa banner SKK

**SK-161 — Darurat disetujui (FR-INS-218, 227, 260)**

> Given laporan dengan evakuasi sebagian (saran Darurat) diajukan pukul 09:00\
When Pejabat Berwenang menyetujui pukul 10:00\
Then insiden tampil di dashboard SKK dan EI.2 terkirim ke SKK ≤ 10:01; sebelum disetujui SKK tidak melihat insiden ini

**SK-162 — Pelapor menurunkan saran (FR-INS-208, 225)**

> Given saran Mendesak\
When Pelapor memilih tanpa keadaan dengan alasan "perawatan pompa terjadwal"\
Then Pejabat melihat tanda "Beda dari saran" + alasan di panel review

**SK-163 — Keadaan naik saat penanganan (FR-INS-246, 261)**

> Given insiden Mendesak dalam penanganan\
When PIC Perbarui dampak: korban dirawat di RS, lalu memilih "Pakai Darurat"\
Then keadaan menjadi Darurat, EI.21 terkirim ke SKK, keparahan disarankan naik ke Rendah, laporan tidak bertanda Terlambat

**SK-164 — Pengingat update (FR-INS-244, 262)**

> Given insiden Darurat, update terakhir 08:00\
When pukul 20:00 belum ada update\
Then PIC menerima notifikasi + EI.22

**SK-165 — Penutupan dengan keadaan aktif (FR-INS-250)**

> Given insiden Mendesak masih aktif\
When PIC mengisi "Keadaan berakhir pada" 29 Okt 16:10 + keterangan lalu Ajukan penutupan\
Then keadaan berakhir 16:10, pengingat berhenti, Pejabat melihat baris Keadaan di Perubahan dari laporan

**SK-166 — Asisten membaca surat Polsek (FR-INS-230, 233, 237)**

> Given Pelapor mengunggah laporan-polsek.pdf (2 halaman, memuat NIK pelapor) di Asisten\
When pembacaan selesai\
Then muncul saran Judul, Waktu, Patokan lokasi dengan sumber "dari dokumen · hal. N"; payload ke AI tidak memuat NIK; PDF ada di Lampiran

**SK-167 — Dokumen beda dengan cerita (FR-INS-235)**

> Given cerita menyebut 01:00 dan dokumen menyebut 02:00\
When saran waktu tampil\
Then kedua nilai tampil dengan tombol "Pakai 01:00" / "Pakai 02:00"; isian tidak berubah sebelum dipilih

## 5. Non-Functional Requirements

| ID | Kebutuhan | Ukuran |
| --- | --- | --- |
| NFR-INS-35 | Saran keparahan dan keadaan dihitung di perangkat/server tanpa AI | Tampil ≤ 300 ms setelah isian berubah |
| NFR-INS-36 | Notifikasi + email D/K ke SKK setelah disetujui | ≤ 60 detik setelah aksi Setujui |
| NFR-INS-37 | Pengingat update keadaan | Terkirim ≤ 5 menit setelah jatuh tempo |
| NFR-INS-38 | Pembacaan dokumen oleh Asisten | Dokumen teks ≤ 10 halaman selesai ≤ 30 detik; progres diperbarui per halaman; dokumen panjang tidak memblokir form \[ASUMSI angka, disepakati Tech Lead\] |
| NFR-INS-39 | Penyamaran sebelum ke AI | 0 NIK/telepon/email/rekening/pelat pada payload uji (20 dokumen contoh) |
| NFR-INS-40 | Jejak audit | Setiap perubahan keparahan, keadaan, dan koreksi data tercatat dengan nilai lama, nilai baru, alasan, nama, waktu |
| NFR-INS-41 | Kuota AI | Pembacaan dokumen tercatat per job (`ingestion_jobs`: engine, ocr\_used, mean\_confidence, duration\_ms); prompt tidak disimpan (hash) |

## 6. Out of Scope

- Deklarasi keadaan tertulis (surat resmi) tetap di luar PERISAI (K-6).
- Asisten membaca dokumen pada draf dari WhatsApp (INS-05).
- Asisten membaca isi foto atau video (DL-247).
- Logika hitung Dashboard/Analitik berdasarkan keadaan dan sebaran data contoh (fase Analitik).
- Tenggat penanganan per keparahan Sangat rendah/Rendah (menunggu KIN-01 di Konfigurasi).
- Push notification untuk Mendesak (hanya dashboard, menunggu konfirmasi SKK).
- Kajian ulang PDF analitik (fase Analitik).

## 7. Technical Notes

**Keparahan dan keadaan**

- Saran keparahan dan keadaan dihitung dengan aturan (tanpa AI) dari isian form. Tabel F-1 dan R-1 disimpan sebagai konfigurasi berversi; insiden lama tidak dihitung ulang saat versi berubah (aturan CFG-MatriksKeparahan 18 Nov).
- Kurs JISDOR BI tanggal kejadian disimpan bersama insiden; tampil Rp + USD.
- Field yang perlu ada di model data insiden: `keadaan` (enum + kosong), `keadaan_saran`, `keadaan_alasan`, `keadaan_mulai`, `keadaan_berakhir`, `keadaan_keterangan_akhir`, `update_berikutnya`, `evakuasi`, `tumpahan`, `perhatian_media`. Nama kolom final mengikuti Arsitektur Skema Data.
- Kolom `fast_track_notified_at` di Arsitektur Skema Data Bab 8 tidak dipakai lagi (jalur cepat dihapus); perlu diganti pencatatan notifikasi berbasis keadaan.

**Asisten membaca dokumen (M-17)**

1. Kenali jenis file per halaman.
2. DOCX dan PDF yang punya lapisan teks diekstrak dengan parser biasa, tanpa AI.
3. Halaman tanpa teks (scan, tulisan tangan, stempel) dibaca dengan OCR di server PERISAI. Gambar halaman tidak dikirim ke AI pihak ketiga.
4. Teks disamarkan dan ditokenisasi sesuai Tabel R-3 (mis. `[UANG_1]`, `[LOKASI_1]`, `[ORANG_1]`), lalu dikirim ke AI bersama daftar isian form.
5. AI mengembalikan nilai per isian dengan halaman, kutipan, dan confidence. PERISAI menukar token ke nilai asli, lalu menyimpan ke `extracted_fields` (provenance, confidence, source\_locator, original\_value).
6. Dokumen panjang: AI lebih dulu mencari bagian yang membahas kejadian, baru mengekstrak dari bagian itu.
7. Setiap pembacaan dicatat di `ingestion_jobs` (engine, ocr\_used, mean\_confidence, duration\_ms) untuk benchmark TR-AI-06 dan pemantauan kuota AI.

Mesin OCR dan cara tokenisasi diputuskan Tech Lead.

## 8. Design Reference

Artifact desain: [PERISAI · Security Incident Management · Desain v2](https://claude.ai/artifact/AxCr55XPx96uGm3mLYpuwy). DS v2 Lime masih usulan (K1–K6 belum di Decision Log). Status semua board: desain selesai, sudah direview Mino 8 Des, kecuali yang ditandai.

| Area | Board | FR |
| --- | --- | --- |
| Form langkah 2 | [I13](https://claude.ai/artifact/AxCr55XPx96uGm3mLYpuwy#artboard-I13-Kejadian), [I13all](https://claude.ai/artifact/AxCr55XPx96uGm3mLYpuwy#artboard-I13all-SemuaIsian), [I13ubah](https://claude.ai/artifact/AxCr55XPx96uGm3mLYpuwy#artboard-I13ubah-UbahSaran), [M2](https://claude.ai/artifact/AxCr55XPx96uGm3mLYpuwy#artboard-M2-Kejadian) | 200–219 |
| Ringkasan dan lokasi | [I14](https://claude.ai/artifact/AxCr55XPx96uGm3mLYpuwy#artboard-I14-Ringkasan), [I14m](https://claude.ai/artifact/AxCr55XPx96uGm3mLYpuwy#artboard-I14m-AjukanModal), [LP1](https://claude.ai/artifact/AxCr55XPx96uGm3mLYpuwy#artboard-LP1-PilihLokasiPeta), [LP1d](https://claude.ai/artifact/AxCr55XPx96uGm3mLYpuwy#artboard-LP1d-LokasiTanpaBatas), [LK2](https://claude.ai/artifact/AxCr55XPx96uGm3mLYpuwy#artboard-LK2-MinimapPerWK) | 220–223 |
| Review Pejabat | [V12](https://claude.ai/artifact/AxCr55XPx96uGm3mLYpuwy#artboard-V12-Review), [V12k](https://claude.ai/artifact/AxCr55XPx96uGm3mLYpuwy#artboard-V12k-ReviewKeadaanBeda) | 224–229 |
| Asisten membaca dokumen | [I12dr](https://claude.ai/artifact/AxCr55XPx96uGm3mLYpuwy#artboard-I12dr-AsistenMembacaDokumen), [I12d](https://claude.ai/artifact/AxCr55XPx96uGm3mLYpuwy#artboard-I12d-AsistenDokumen), [MA2dr](https://claude.ai/artifact/AxCr55XPx96uGm3mLYpuwy#artboard-MA2dr-AIMembacaDokumen), [MA2d](https://claude.ai/artifact/AxCr55XPx96uGm3mLYpuwy#artboard-MA2d-AIDokumen), [LC2d](https://claude.ai/artifact/AxCr55XPx96uGm3mLYpuwy#artboard-LC2d-CeritaDokumen), [S30](https://claude.ai/artifact/AxCr55XPx96uGm3mLYpuwy#artboard-S30-AsistenDokumenEdge) · belum direview | 230–240 |
| Penanganan | [P12](https://claude.ai/artifact/AxCr55XPx96uGm3mLYpuwy#artboard-P12-Penanganan), [P12k](https://claude.ai/artifact/AxCr55XPx96uGm3mLYpuwy#artboard-P12k-UbahKeadaan), [P12b](https://claude.ai/artifact/AxCr55XPx96uGm3mLYpuwy#artboard-P12b-KeadaanBerakhir), [MP2](https://claude.ai/artifact/AxCr55XPx96uGm3mLYpuwy#artboard-MP2-Penanganan), [PD1](https://claude.ai/artifact/AxCr55XPx96uGm3mLYpuwy#artboard-PD1-PerbaruiDampak), [PD1m](https://claude.ai/artifact/AxCr55XPx96uGm3mLYpuwy#artboard-PD1m-PerbaruiDampak), [PD2](https://claude.ai/artifact/AxCr55XPx96uGm3mLYpuwy#artboard-PD2-KonfirmasiLevel), [I15all](https://claude.ai/artifact/AxCr55XPx96uGm3mLYpuwy#artboard-I15all-DetailSemuaIsian) | 241–249 |
| Penutupan | [P16](https://claude.ai/artifact/AxCr55XPx96uGm3mLYpuwy#artboard-P16-DataPenutupan), [P16d](https://claude.ai/artifact/AxCr55XPx96uGm3mLYpuwy#artboard-P16d-DampakAkhirUbah), [P16k](https://claude.ai/artifact/AxCr55XPx96uGm3mLYpuwy#artboard-P16k-KeadaanBelumBerakhir), [MP3](https://claude.ai/artifact/AxCr55XPx96uGm3mLYpuwy#artboard-MP3-DataPenutupan), [MP3d](https://claude.ai/artifact/AxCr55XPx96uGm3mLYpuwy#artboard-MP3d-DampakAkhirUbah), [P22](https://claude.ai/artifact/AxCr55XPx96uGm3mLYpuwy#artboard-P22-ReviewTutup), [P23](https://claude.ai/artifact/AxCr55XPx96uGm3mLYpuwy#artboard-P23-Tutup), [P24](https://claude.ai/artifact/AxCr55XPx96uGm3mLYpuwy#artboard-P24-Ditutup), [P35](https://claude.ai/artifact/AxCr55XPx96uGm3mLYpuwy#artboard-P35-DitutupSKK), [P36](https://claude.ai/artifact/AxCr55XPx96uGm3mLYpuwy#artboard-P36-ReviewTutupSKK), [MP7](https://claude.ai/artifact/AxCr55XPx96uGm3mLYpuwy#artboard-MP7-SetujuiTutup), [MP8](https://claude.ai/artifact/AxCr55XPx96uGm3mLYpuwy#artboard-MP8-Ditutup), [PD3](https://claude.ai/artifact/AxCr55XPx96uGm3mLYpuwy#artboard-PD3-KoreksiData) | 250–259 |
| Email | [EI2](https://claude.ai/artifact/AxCr55XPx96uGm3mLYpuwy#artboard-EI2-JalurCepat), [EI21](https://claude.ai/artifact/AxCr55XPx96uGm3mLYpuwy#artboard-EI21-KeadaanNaik), [EI22](https://claude.ai/artifact/AxCr55XPx96uGm3mLYpuwy#artboard-EI22-PengingatKeadaan), [EI23](https://claude.ai/artifact/AxCr55XPx96uGm3mLYpuwy#artboard-EI23-KeadaanBerakhir), [Katalog](https://claude.ai/artifact/AxCr55XPx96uGm3mLYpuwy#artboard-EmailKatalog) | 260–265 |
| Daftar, filter, SKK | [Main](https://claude.ai/artifact/AxCr55XPx96uGm3mLYpuwy#artboard-Main), [Main-Filter](https://claude.ai/artifact/AxCr55XPx96uGm3mLYpuwy#artboard-Main-Filter), [M1](https://claude.ai/artifact/AxCr55XPx96uGm3mLYpuwy#artboard-M1-Daftar), [MP1](https://claude.ai/artifact/AxCr55XPx96uGm3mLYpuwy#artboard-MP1-DaftarPIC), [I31](https://claude.ai/artifact/AxCr55XPx96uGm3mLYpuwy#artboard-I31-DaftarSKK), [Dashboard](https://claude.ai/artifact/AxCr55XPx96uGm3mLYpuwy#artboard-Dashboard) | 266–274 |

Rujukan aturan PTK: kanvas [Data Insiden KKKS: Cara Baca & Pemetaan ke PERISAI](https://claude.ai/artifact/XB3fMj2eeDBwfYEbwnmAC8), board 13 (PTK 005), 14 (ringkasan 1 halaman), 15 (aturan saran keadaan).

## Catatan review (belum diterapkan)

| # | Bagian | Temuan | Dampak | Usulan |
| --- | --- | --- | --- | --- |
| PR-01 | 4.1, form [I13](https://claude.ai/artifact/AxCr55XPx96uGm3mLYpuwy#artboard-I13-Kejadian) | Form masih menghitung isian "Data dan informasi" sebagai sumbu keparahan sendiri (sisa matriks TKO 18 Nov); tidak ada di Tabel 3.1 PTK. Isian tetap dipertahankan sesuai permintaan meeting offline. | Saran keparahan bisa naik dari aspek yang tidak diatur PTK | Disetujui Mino 8 Des: isian tetap ada, levelnya tidak ikut hitungan keparahan; dampak masuk lewat Kerugian aset dan Reputasi (4.1), dan jadi pemicu Keadaan (R-1). Sisa: sesuaikan board [I13](https://claude.ai/artifact/AxCr55XPx96uGm3mLYpuwy#artboard-I13-Kejadian)/[I13all](https://claude.ai/artifact/AxCr55XPx96uGm3mLYpuwy#artboard-I13all-SemuaIsian)/[M2](https://claude.ai/artifact/AxCr55XPx96uGm3mLYpuwy#artboard-M2-Kejadian) dan konfirmasi SKK |
| PR-02 | 4.2 | Notifikasi D/K baru keluar setelah Pejabat menyetujui; bisa melewati batas 6 jam PTK bila pemeriksaan lambat | Risiko ketidakpatuhan PTK Lamp VI Tabel 6.1 | Pengaman: batas periksa ketat atau pengingat ke Pejabat untuk D/K; konfirmasi SKK |
| PR-03 | 4.9 | Dashboard/Analitik baru ganti label; logika hitung dan sebaran data contoh masih berbasis keparahan | Angka KPI "Darurat & Krisis" di desain tidak cocok aturannya | Kerjakan di fase Analitik, bersama kajian ulang PDF analitik |
| PR-04 | 4.5 | Batas jumlah dokumen per laporan belum diputuskan | Kuota AI dan ukuran lampiran | Diputuskan Mino 8 Des: 3 dokumen. Sudah diterapkan di 4.5 |
| PR-05 | 4.3 | Variasi placeholder "Penanganan awal" per kategori/keadaan belum diputuskan | Konsistensi copy | Diputuskan Mino 8 Des: tetap 2 varian mengikuti "Sudah ada yang menangani?" (FR-INS-219) |
| PR-06 | INS-05 | Pagar keparahan di Tautkan kemungkinan ganda (ADJ2-08, DL-273) hampir tidak pernah aktif karena hampir semua insiden Sangat rendah | Fitur tidak berguna | Diputuskan Mino 8 Des: ganti ke keadaan; pagar aktif bila salah satu insiden berkeadaan Darurat atau Krisis. Perlu revisi PRD INS-05 dan DL-273 |
| PR-07 | 4.6 | Tenggat penanganan untuk Sangat rendah/Rendah belum ada (KIN-01); board masih 2 Nov (3 hari kerja) | Tanggal contoh salah bila nilai 14 hari kerja | Dipindah ke PRD Konfigurasi modul (arahan Mino 8 Des). Di luar cakupan INS-09; tanggal contoh di board disapu setelah KIN-01 diputuskan di sana |

**Konfirmasi ke SKK Migas / KKKS**

- Tabel F-1 dan R-1 (ringkasan 1 halaman, board 14).
- Mendesak cukup tampil di dashboard tanpa push notification.
- Penerima notifikasi per keadaan: Fungsi Teknis vs IOC.
- Tabel penyamaran R-3 (Q-301) dan aturan gambar scan tidak dikirim ke AI pihak ketiga.
- Sumber kurs JISDOR BI.

**Perlu dicatat di Decision Log**: K-1 s.d. K-8; penutupan dengan keadaan berakhir; Asisten membaca dokumen + perubahan aturan unggah DOCX (sumber permintaan stakeholder); rentang ID FR-INS-200 s.d. 286.

## Changelog

| Tanggal | Versi | Bagian | Perubahan | Sumber / alasan |
| --- | --- | --- | --- | --- |
| 8 Des 2026 | v0.1 | Semua | Draf pertama INS-09; struktur mengikuti PRD master; FR-INS-200 s.d. 274, SK-160 s.d. 167, NFR-INS-35 s.d. 41 | Keputusan Mino 8 Des, review desain 8 Des, permintaan stakeholder (Asisten membaca dokumen) |
| 8 Des 2026 | v0.1 | 4.1 | Level 5 = Kritis; kurs JISDOR tanggal kejadian; Tabel F-1 mengikuti board PTK 13–15 | Komentar Mino di dokumen |
| 8 Des 2026 | v0.2 | 4.1, 4.2, PR-01 | Data dan informasi tetap ada tapi tidak dihitung keparahan (masuk lewat Kerugian aset/Reputasi); isian baru Jaringan atau sistem terganggu sebagai pemicu keadaan; aturan tampil; Tabel R-1 ditulis ulang per isian + cara menghitung + contoh; korban di luar kemampuan KKKS → Krisis, luka berat → Darurat | Keputusan Mino 8 Des (meeting offline SKK/KKKS: data tetap diminta); board 15 kanvas Data Insiden KKKS |
| 8 Des 2026 | v0.3 | 1, 4.1, 4.2, 4.3, 4.5, Catatan review | Tumpahan memakai Tier 1/2/3 PTK (keadaan: Tier 1 → Darurat, Tier 2/3 → Krisis; keparahan Lingkungan: batas bawah 1/3/5); batas 3 dokumen per laporan (PR-04); placeholder Penanganan awal tetap 2 varian (PR-05); pagar Tautkan kemungkinan ganda pindah ke keadaan (PR-06); Problem Statement 1 dan 4 dirapikan | Keputusan Mino 8 Des; PTK 005 Bab III 10.2, Bab VI Tabel 6.1 butir 3, Lamp III 7.2.3 |
| 8 Des 2026 | v0.4 · v0.5 | 4.3, 4.6, 4.7, 4.9, semua | FR-INS-275 s.d. 285 ditambahkan untuk penyesuaian UI hari ini yang belum tercatat (isian data dan sistem, korban Krisis, label Perhatian media, Data penutupan bertahap, bukti, proses hukum, Rapikan dengan AI, Butuh persetujuan mobile, filter Kritis); semua rujukan board jadi link ke artboard; PR-07 dipindah ke PRD Konfigurasi modul; FR-INS-286; bagian "PRD lama yang digantikan" + kode SOW/QTN di Sumber; disinkron ke ClickUp z8pmx9rck7. **v0.5 (8 Des malam):** aspek Kesehatan digabung ke Keselamatan & kesehatan lewat Kondisi korban (pilihan "Luka ringan atau gejala ringan (P3K)" + teks bantuan "Termasuk sakit atau keracunan akibat kejadian."), perlu konfirmasi SKK; nilai matriks dan pemicu kini bisa diubah Admin SKK di PRD KIN-02; FR-INS-287 baris TL tertaut ke Detail TL + jenis di kartu TL PIC | Permintaan Mino 8 Des; review desain 8 Des (catatan-prd-review-8des) |
