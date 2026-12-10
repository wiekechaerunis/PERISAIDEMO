# CHANGELOG · Paritas 1:1 perisaidemo dengan desain (UI audit 10 Des 2026)

Branch `demo-e2e-4des`, belum di-push dan belum di-deploy. Lebar uji 1366 × 900. Selisih awal per butir: `GAP-PARITAS-10DES.md`. Asumsi: `ASSUMPTIONS.md` A232–A296.

Pengerjaan: X oleh sesi utama. A (Analitik), B (Konfigurasi), C (Tindak lanjut), dan D + E (Insiden, Tugas saya) dikerjakan paralel di worktree `par-a`..`par-d`, lalu digabung. Catatan per bagian ada di `docs/paritas/GAP-*.md` dan `notes-*.md`.

## 1. Status per butir

### X · Lintas modul

| Butir | Status | Catatan |
|---|---|---|
| X-1 Label peran di kartu profil | Selesai | Andi, Rudi, dan Budi tampil "Pelapor KKKS"; menu ganti peran tetap jabatan (A233) |
| X-2 Tanpa scroll horizontal | Selesai | Semua rute uji `scrollWidth = 1366` (lihat bagian 4) |
| X-3 Bar tombol form menempel | Selesai | `rf-sticky` di bawah viewport (A235) |
| X-4 Panah kembali form | Sudah sesuai | Tidak diubah (A234) |
| X-5 Nilai kosong | Selesai | Koordinat kosong disembunyikan; "—" untuk nilai kosong |
| X-6 Istilah verifikasi/revisi | Selesai | Teks UI "diperiksa", "Minta perbaikan", "Catatan untuk pelapor". Kunci internal juga diganti (`menunggu-pemeriksaan`, `tl-periksa`, layout `pemeriksaan`), store v11 (A296) |

### A · Analitik

| Butir | Status | Catatan |
|---|---|---|
| A-1 Bar filter 3 kontrol | Selesai | Jenis, Lokasi/Wilayah kerja, popover Filter dengan jumlah. Belum ada tingkat KKKS di Lokasi |
| A-2 Bar atas | Selesai | "Data per {tanggal} · hanya insiden terverifikasi", "Tahun berjalan · 2026" |
| A-3 KPI | Selesai | Semua kartu "Periode sama 2025: …"; kartu ke-5 "KKKS melapor ({bulan data})" |
| A-4 Peta nasional | Selesai | 6 wilayah berwarna, Pamalu diarsir, garis batas, kartu satu baris tidak bertumpuk, kontrol −/rumah/lapisan |
| A-5 Zoom WK | Selesai | Bidang WK berwarna, lingkaran angka 32 px bercincin dan bercahaya, label WK + status |
| A-6 Legenda | Selesai | |
| A-7 Panel Ringkasan | Selesai | Tanpa baris "n WK" dan "sejak". Peta tetap menyempit saat panel dibuka (perilaku yang disetujui 25 Nov) |
| A-8 US$ | Sebagian | Halaman, Tabel insiden, dan CSV dalam US$. PDF dan Excel masih Rupiah (menunggu PM) |
| A-9 Status penanganan | Selesai | Kolom Darurat & Krisis dihapus (tetap ada di Perlu perhatian dan Tabel insiden) |
| A-10 Teks | Selesai | Kalimat penanda tren dihitung dari data, jadi bunyinya beda dengan contoh board |
| A-11 Data = board | Tidak dipakai | Atas keputusan pengguna, "hari ini" tetap jam demo 28 Okt (A294); data dasar 93 insiden / US$86 rb per 9 Des tidak dipasang |

### B · Konfigurasi Modul

| Butir | Status | Catatan |
|---|---|---|
| B-1..B-6 | Selesai | Pola bar lengket + "1 perubahan belum disimpan", sorot "sebelumnya", dialog dengan akibat, tab tanpa angka, Riwayat perubahan. Daftar kategori/penyebab/faktor (`config.daftar`) bisa tambah, ganti nama, nonaktif, hapus, urutan; ikut ke filter Daftar insiden dan form lapor langkah 2. Rina mengubah, Dewi hanya lihat di 6 halaman |

Celah yang tersisa: kategori baru masih dihitung sebagai "Lainnya" di Analitik. Di mobile, nama kategori yang diganti di daftar Pelapor baru muncul setelah halaman dimuat ulang. Isi daftar penyebab/faktor memakai contoh dari board.

### C · Tindak lanjut

| Butir | Status | Catatan |
|---|---|---|
| C-1..C-12 + X-2 | Selesai | Tanpa Tanya AI, bukti MP4 bisa diunggah, tanpa input tanggal bawaan (DateField), dialog perpanjangan, kartu Periksa hasil, "Tambah tindak lanjut" + "Simpan tindak lanjut" (P3). Kartu Sumber dan tombol Tarik di header tetap (PRD di atas board) |

### D · Insiden dan E · Tugas saya

| Butir | Status | Catatan |
|---|---|---|
| D-1 Menunggu pemeriksaan (pelapor) | Selesai | Kartu Batas, Diperiksa oleh, PIC, catatan kunci. Peta Lokasi menggambar batas WK |
| D-2 Penanganan di langkah 2 | Selesai | Evakuasi dan "Penanganan awal *" (wajib) di kartu Penanganan; Keadaan saat ini kartu sendiri setelahnya (board I13). Status saat melapor tetap (P4) |
| D-3 | Selesai | |
| D-4 Langkah 4 | Sebagian | Teks dan modal Ajukan selesai; "Yang terjadi saat Anda menekan Ajukan" dan "Diperiksa oleh" ada di modal (board I14m) |
| D-5 Pejabat | Sebagian | Subjudul selesai; tombol "Buat laporan" untuk Sari tidak ditambah karena hak akses Pejabat tidak membuat laporan |
| D-6 | Selesai | |
| D-7 Detail | Sebagian | Riwayat di tab Detail, Tim terlibat di Ringkasan. Kartu gabungan "Butuh penanganan" tetap (menunggu PM). Tombol kartu TL "Tambah tindak lanjut" |
| D-8 Tangani insiden | Selesai | 3 bagian bernomor; tahap proses hukum; Tim terlibat dengan mitra berkontrak, dialog "Minta bantuan aparat" dan "Catat balasan"; Data penutupan ringkas; panel kanan Dampak + Keadaan dan Saran |
| D-9 SKK dieskalasi | Selesai | Tag Dieskalasi, kartu "Diminta arahan dari Anda" (otomatis: alasan eskalasi), Tim terlibat, Info laporan |
| D-10 | Selesai | |
| E Tugas saya | Selesai | Subjudul per peran, kolom Menunggu (hari kerja), tanpa luap di 1366 |
| P5 Batas pemeriksaan | Label saja | "Lewat {n} hari kerja"; logika tidak diubah |
| P8 Mic di Asisten | Selesai | Disembunyikan di desktop dan mobile; asisten WhatsApp tidak termasuk |

## 2. ASSUMPTIONS.md baru

- **A232–A235:** sumber audit, X-1, X-4, X-3.
- **A236–A293:** asumsi bagian A, B, C, D (dipindah dari `docs/paritas/notes-*.md`).
- **A294:** "hari ini" Analitik = jam demo 28 Okt (keputusan pengguna saat penggabungan), bukan "Data per 9 Des" board.
- **A295:** Tim terlibat satu sumber (`timOf`), membaca isian Tangani insiden bagian 2 lebih dulu.
- **A296:** kunci internal tanpa "verifikasi", store v11.
- **Menunggu PM:**
  - tanggal data Analitik (A294);
  - P5 batas pemeriksaan;
  - P7 menu Konfigurasi untuk Admin KKKS;
  - P3 nama dialog TL;
  - kartu gabungan D-7;
  - board yang perlu diperbarui desainer (CFG-Tenggat Waspada, TLF1 Minggu/Bulan);
  - P4 Status saat melapor;
  - PDF/Excel dalam US$;
  - nama kartu ke-5 KPI;
  - tombol Buat laporan untuk Pejabat;
  - kartu D-4 yang disembunyikan board.

  Rincian per bagian ada di `ASSUMPTIONS.md`.

## 3. Board vs PRD

**A**
- Label KPI "Kerugian" dan "KKKS melapor (bulan)" (board) dipakai, bukan "Kerugian (USD)" dan "KKKS mengirim laporan" (FR-ANI-50).
- Darurat & Krisis dihapus dari Status penanganan (board) dan tetap ada di Perlu perhatian dan Tabel insiden.
- Arsir dipakai untuk wilayah tanpa laporan (board), bukan abu-abu (FR-ANI-24).

**B**
- Tab Riwayat tanpa angka (prompt), padahal board dan FR-KIN-22 memakai angka.
- Galat nama lintas daftar memakai teks PRD V-1.
- Teks dialog draf dan kalimat kurs memakai teks board (prompt B-3).
- Jendela Waspada tidak ada di board (P6).

**C**
- Kartu Sumber tetap ditampilkan untuk PIC (PRD D-01).
- Tarik pengajuan tetap ada di header (PRD D-09).
- Baris meta PIC mengikuti prompt C-7.

**D**
- Status saat melapor dipertahankan (FR-INS-286, P4).
- "Hasil tindakan sebelumnya" dihapus (tidak ada di board, tidak punya FR).
- Kartu Lokasi tetap di Detail SKK.
- Perkiraan kerugian form tetap dalam Rp.

**Penggabungan**
- Tanggal data Analitik mengikuti jalur demo, bukan board (A294).

## 4. Hasil cek

Semua dijalankan di HEAD (checkout bersih, Vite port 5191). Checkout utama sedang dipakai sesi lain yang punya perubahan belum di-commit.

| Cek | Hasil |
|---|---|
| `npx tsc -b --noEmit` | Bersih |
| `npx eslint src` | Bersih |
| `npx vitest run` | 79 berkas, 701 tes lulus |
| `npx vite build` | Berhasil (hanya peringatan ukuran chunk) |
| `e2e/paritas-scroll.e2e.mjs` | Lulus: semua rute dan persona `scrollWidth 1366 / 1366` (analitik, konfigurasi + 5 halaman detail, tindak lanjut + 3 detail, insiden, form langkah 1–4, tangani-0002, tugas) |
| `e2e/paritas-analitik.e2e.mjs` | Lulus. Cek: 6 wilayah berwarna, Pamalu diarsir, garis batas, tanpa "Rp", kartu tidak bertumpuk, console bersih. Ekspektasi angka disesuaikan ke data 28 Okt (A294) |
| `e2e/paritas-insiden.e2e.mjs` | Lulus (14/14 board dirender) |
| `e2e/paritas-tl.e2e.mjs` | Lulus, console bersih |
| `e2e/paritas-konfigurasi.e2e.mjs` | Lulus. Cek: Rina mengubah; Dewi hanya lihat di 6 halaman; Sedang 7→5 tersorot + "1 perubahan belum disimpan"; console bersih |
| `e2e/keadaan-p0.e2e.mjs` | Lulus |
| `e2e/tlj01.e2e.mjs` | Lulus, console bersih |
| `e2e/dashboard-ins10.e2e.mjs` | Lulus setelah ekspektasi disesuaikan: label KPI board, tanpa kolom Darurat & Krisis (A-9), tanpa baris "sejak" (A-7), dialog Tambah tindak lanjut di atas Dashboard (jalur demo 9f6a18d), label "Jendela status Waspada", jendela 7 hari karena jam 28 Okt |
| `e2e/dashboard-3des.e2e.mjs` | Gagal, sudah usang sejak P2 INS-10 (16e945a): blok "Prestasi pengamanan" sudah menjadi "Upaya dan mitigasi"; digantikan `dashboard-ins10` |
| `grep -ri "verifikasi\|Minta revisi\|Alasan revisi"` di `src/features/insiden` dan `src/features/tindak-lanjut` | Kosong |

## 5. Pasangan screenshot (`e2e/out/paritas/`)

Board di kiri, aplikasi di kanan. Semua 1366 × 900.

| Board | Aplikasi |
|---|---|
| analitik-hendra-board.png | analitik-hendra.png |
| analitik-hendra-terbuka-board.png | analitik-hendra-terbuka.png |
| analitik-hendra-zoom-board.png | analitik-hendra-zoom.png |
| analitik-budi-board.png | analitik-budi.png |
| konfigurasi-daftar-board.png | konfigurasi-daftar-rina.png, konfigurasi-daftar-dewi.png |
| konfigurasi-kategori-board.png | konfigurasi-kategori-dewi.png, -ganti-nama-rina, -nonaktif-rina |
| konfigurasi-kategori-tambah-board.png | konfigurasi-kategori-tambah-jenis-rina.png, -tambah-galat-rina |
| konfigurasi-kategori-riwayat-board.png | konfigurasi-kategori-riwayat-rina.png |
| konfigurasi-matriks-board.png | konfigurasi-matriks-rina.png, konfigurasi-matriks-dewi.png |
| konfigurasi-pemeriksaan-board.png | konfigurasi-pemeriksaan-rina.png, konfigurasi-pemeriksaan-dewi.png |
| konfigurasi-penyebab-board.png | konfigurasi-penyebab-rina.png, -dewi, -setelah-rina |
| konfigurasi-penyebab-tambah-board.png | konfigurasi-penyebab-tambah-galat-rina.png |
| konfigurasi-tenggat-board.png | konfigurasi-tenggat-dewi.png, -dialog-rina, -diubah-rina |
| konfigurasi-kategori-hanyalihat-board.png | konfigurasi-kategori-dewi.png |
| tl-list-{andi,rudi,sari,hendra}-board.png | tl-list-{andi,rudi,sari,hendra}.png |
| tl-detail-{andi,rudi,hendra}-board.png | tl-detail-{andi,rudi,hendra}.png |
| tl-dialog-perpanjangan-rudi-board.png | tl-dialog-perpanjangan-rudi.png |
| insiden-{budi,sari,hendra}-board.png | insiden-{budi,sari,hendra}.png |
| detail-diajukan-board.png | detail-diajukan-budi.png |
| lapor-2-kejadian-board.png | lapor-2-kejadian-budi.png |
| lapor-3-lampiran-board.png | lapor-3-lampiran-budi.png |
| lapor-4-ringkasan-board.png | lapor-4-ringkasan-budi.png |
| lapor-4-ajukan-board.png | lapor-4-ajukan-budi.png |
| tangani-0002-board.png | tangani-0002-budi.png |
| tangani-minta-bantuan-board.png | tangani-minta-bantuan-budi.png |
| tangani-catat-balasan-board.png | tangani-catat-balasan-budi.png |
| skk-0005-hendra-board.png | skk-0005-hendra.png |
| tugas-{andi,sari}-board.png | tugas-{andi,sari}.png |

Screenshot cek scroll tanpa pasangan board (`{rute}-{persona}.png`) juga ada di folder yang sama, mis. `form-1-budi.png`, `tugas-rudi.png`, `tl-0043-andi.png`.
