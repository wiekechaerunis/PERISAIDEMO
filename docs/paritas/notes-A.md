# Catatan paritas A · Analitik (/analitik)

Branch `par-a`. Bahan untuk digabung agen utama ke ASSUMPTIONS.md / CHANGELOG (file itu sengaja tidak disentuh).

## (a) Baris asumsi (ganti `PA-n` dengan nomor berikutnya di ASSUMPTIONS.md)

| ID | Topik | Keputusan |
|---|---|---|
| PA-1 | "Hari ini" dashboard | Data per 9 Des 2026 08.00 WIB seperti board (sebelumnya 3 Des). Preset periode (7 hari, 30 hari, Bulan ini, 3 bulan) dihitung sampai 9 Des. |
| PA-2 | Data dasar = board | `src/data/dashboardBoard.ts` memangkas data dasar ke jumlah board per area (lgk 17, bkl 6, sik 15, mub 10, bny 7, mre 8, tjb 6, idm 7, krw 7, bjn 2, grs 1 = 86) + 7 insiden seed Daftar (Sumbagsel) = 93. Tanggal disebar Jan–9 Des mengikuti tren board (7, 5, 6, 7, 9, 7, 8, 10, 8, 7, 11, 8). Baris lewat tenggat dan aset insiden berulang dipertahankan. Nomor SEN ≤ 0014 tidak dipakai (dipakai seed Daftar). |
| PA-3 | Aceh, Kalsul, area tambahan | Aceh Timur (BPMA) dibuang dari data dashboard. Area tambahan Kalsul (5 WK) tetap ada tetapi tanpa insiden dan dianggap melapor nihil → Normal (input `nihil` di `wkStatuses`). Area tambahan lain (Batanghari, Lampung Timur, Sumenep, Sidoarjo) tanpa insiden → Belum ada data. |
| PA-4 | Kerugian | Total US$86 rb (1.372 jt pada kurs 16.000) dicapai dengan kerugian data dasar Sumbagut 199 jt dan Kantor Pusat 245 jt; kerugian Sumbagsel seluruhnya dari insiden seed (927,5 jt). Per wilayah: Sumbagsel US$58 rb (board 56), Kantor Pusat US$15 rb (board 18). Pembanding 2025: 92 insiden, 1.100 jt (US$69 rb) seperti board. |
| PA-5 | Status WK | Tetap dihitung dari data (P2-A4). Untuk mencocokkan `STW` board: satu insiden data dasar di WK Deli Hilir diberi keadaan Darurat sejak 5 Des (aktif), satu insiden Jabanusa dipindah ke 2 Des. ▲▼ 30 hari dan jumlah WK per status di kepala peta (2 · 6 · 8 · 10) mengikuti data, tidak sama dengan board (12%, 2 · 4 · 5 · 15). |
| PA-6 | KPI "KKKS melapor ({bulan} {tahun})" | Bulan = bulan data per (Des 2026). Board menulis "Jun 2026" (sisa data lama). |
| PA-7 | Panel Ringkasan dan ukuran peta | Peta tetap diperkecil saat panel terbuka (Iterasi 2, disetujui PM 25 Nov); kartu wilayah yang menimpa digeser ke bawah, bukan disembunyikan. |
| PA-8 | Lokasi bertingkat | Popover Lokasi: SKK = "Semua wilayah" + 5 wilayah (Pamalu tidak bisa dipilih karena belum ada laporan); WK muncul di bawah wilayah yang sedang dibuka. KKKS = "Semua wilayah kerja" + WK sendiri. Pilih KKKS sebagai tingkat tersendiri belum ada (board hanya menulis tooltip "lalu KKKS atau WK"). Filter KKKS lama (dropdown) dihapus. |
| PA-9 | Format US$ | Fungsi `rp()` board: "US$86 rb", "US$1,25 jt", "US$0"; nilai < US$500 tampil "US$0 rb" seperti board. Kurs dari Konfigurasi Modul. CSV Tabel insiden kolom "Kerugian (US$)". PDF/Excel unduhan belum diubah (tetap juta Rupiah di sheet/tabel PDF, di luar halaman). |
| PA-10 | Kalimat penanda tren | Dihitung dari data: bulan dengan kenaikan terbesar, lalu wilayah (SKK nasional) atau WK (zoom/KKKS) dengan kenaikan terbesar di bulan itu dan kategori terbanyaknya. Data contoh: "Nov: insiden naik dari 7 jadi 11. Kenaikan terbesar di Sumbagut, kebanyakan Pencurian." (board: Sumbagsel, Pencurian/Perampokan; kategori board gabungan, prototype memakai kategori ADJ2-01). |

## (b) Menunggu PM

- Kartu ke-5 KPI: bulan acuan "KKKS melapor" (bulan berjalan yang baru 9 hari, atau bulan penuh terakhir).
- Lokasi bertingkat: apakah tingkat KKKS (wilayah → KKKS → WK) perlu ada di popover, atau cukup wilayah → WK.
- Kalsul "Normal · Tidak ada insiden": aturan W-1 (FR-ANI-21) menulis Hijau = "WK punya laporan"; laporan nihil dianggap laporan (PA-3) perlu dikonfirmasi.
- PDF/Excel unduhan masih menulis kerugian dalam juta Rupiah; apakah ikut US$ (A-8 hanya menyebut halaman).

## (c) Board vs PRD

- Board Dashboard `kpi5` "Kerugian" US$ vs INS-10 FR-ANI-50 "Kerugian (USD)" (label): dipakai board ("Kerugian").
- Board Dashboard kartu ke-5 "KKKS melapor (Jun 2026)" vs FR-ANI-50 "KKKS mengirim laporan": dipakai board.
- Board Dashboard Status penanganan tanpa "Darurat & Krisis" vs P2-A10 (K7 di kartu Status penanganan): dipakai board (A-9); Darurat & Krisis tetap ada di Tabel insiden dan Perlu perhatian.
- Board Dashboard legenda tanpa keterangan titik insiden vs FR-ANI-90/93 (titik di zoom WK = warna level): legenda board dipakai; petunjuk peta tingkat WK tetap "Titik = satu insiden, warna = level".
- Board Dashboard bar filter 3 kontrol = FR-ANI-12 (selesai; P2 mencatatnya sebagian).
- Board Dashboard "Arsir = wilayah belum ada laporan" vs FR-ANI-24 (abu-abu): arsir board dipakai untuk wilayah tanpa laporan (Pamalu); WK tanpa laporan di zoom tetap abu-abu 12%.

## (d) Selesai / sebagian / dilewati

| Butir | Status | Catatan |
|---|---|---|
| A-1 | Selesai | FilterBar tulisan tangan; KKKS "Wilayah kerja"; PA-8 |
| A-2 | Selesai | |
| A-3 | Selesai | PA-6 |
| A-4 | Selesai | mask reg-* diganti versi board (reg-sbu tanpa Aceh); kartu dipisah otomatis |
| A-5 | Selesai | |
| A-6 | Selesai | |
| A-7 | Selesai | |
| A-8 | Selesai di halaman | PDF/Excel belum (PA-9) |
| A-9 | Selesai | |
| A-10 | Selesai | penanda data-driven (PA-10) |
| A-11 | Sebagian | total 93 / US$86 rb / status 6 wilayah sama; rincian per insiden, ▲▼, kepala peta beda (PA-2..PA-5) |
| X-2 Analitik | Selesai | e2e: scrollWidth ≤ clientWidth untuk Hendra dan Budi |
| Screenshot board | Selesai | board dirender lokal dari `design/dashboard-fresh` (dc-runtime + mask peta dipetakan dari `public/peta`), `e2e/out/paritas/analitik-*-board.png` |
| e2e lama `dashboard-ins10.e2e.mjs`, `dashboard-3des.e2e.mjs` | Tidak dijalankan | memeriksa teks lama (Kerugian (USD), KKKS mengirim laporan, data 3 Des); diganti `e2e/paritas-analitik.e2e.mjs` |

## (e) Catatan teknis

- Generator: patch baru di `scripts/dashboard-ins10.mjs` (rp → US$, tanggal 9 Des, label WK membawa id, Kategori, FilterBar masuk HAND). Jalankan `node scripts/dc-to-tsx.mjs` setelah `design/dashboard/*.dc.html` dan `scripts/*` diubah ke LF.
- Board lokal: sajikan `design/dashboard-fresh` secara statis dengan `project/support.js` yang memuat `../artifact-type/dc-runtime.js` dan rute `/_blob/<id>` ke `public/peta` (tidak di-commit; dc-runtime dan aset blob milik artifact). Lalu `BOARD_URL=http://localhost:5199 node e2e/paritas-analitik.e2e.mjs`.
