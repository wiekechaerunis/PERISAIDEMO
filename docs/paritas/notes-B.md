# Catatan paritas B · Konfigurasi Modul

## (a) Asumsi

| PB-n | topik | keputusan |
|---|---|---|
| PB-1 | Bar bawah selalu tampil | Board menampilkan bar `lk-ffoot` juga saat bersih ("Terakhir diubah {nama} · {waktu}", Simpan nonaktif). Diikuti; Admin KKKS tanpa bar. |
| PB-2 | Kartu Riwayat perubahan | Prompt B-1 minta kartu di bawah kartu terakhir tab Pengaturan (Pemeriksaan laporan, Waktu penanganan); board hanya di tab Riwayat. Keduanya dipasang. Matriks: riwayat versi hanya di tab Riwayat. |
| PB-3 | Teks riwayat | Satu entri per simpan, perubahan digabung " · " (board CFG-Tenggat). Matriks: "{dasar}: {perubahan; …}" karena kalimat ringkas board ("ambang Rendah naik ke …") tidak bisa diturunkan otomatis. Label versi: terbaru "· aktif", versi 1 "· arsip". |
| PB-4 | Matriks: model sel | Satu jawaban di satu sel. Memilih jawaban di sel lain memindahkannya; jawaban yang kehilangan sel = galat "{Aspek}: "{jawaban}" belum punya level." dan dihitung di bar bawah. Urutan terbalik (mis. Media nasional di level lebih tinggi dari Media internasional) tidak diblok karena tidak ada di Tabel V-1; dicatat sebagai kombinasi yang belum divalidasi. |
| PB-5 | Matriks: operator | Kotak "≥" di level 2–5 tampil seperti board, tidak bisa diubah (FR-KIN-25 menyebut ≥/>, board hanya ≥). |
| PB-6 | Contoh tenggat | Dihitung dari Rabu 18 Nov 2026 + n hari kerja Senin–Jumat, cocok dengan semua contoh board. |
| PB-7 | Akibat di dialog | Tenggat: jumlah insiden keparahan itu berstatus Dalam penanganan/Menunggu penutupan. Buka kembali: jumlah insiden Ditutup yang status bisa-dibuka-kembalinya berubah. Nilai lain: kalimat "Berlaku …" kartunya. Toast Waktu penanganan dirangkai per jenis perubahan. |
| PB-8 | Jendela status Waspada (P6) | Baris "Jendela status Waspada · Hari kalender untuk status Waspada di Analitik" paling bawah kartu Setelah ditutup; catatan kaki kartu tetap teks board. |
| PB-9 | Riwayat Kategori/Penyebab awal | Board memuat entri bertanggal 12 dan 20 Jan 2027 (sesudah jam demo). Prototype hanya memuat entri "Isi awal" 3 Des 2026; entri lain muncul dari aksi nyata. |
| PB-10 | Jumlah jenis isi awal | Teks board "11 kategori dan 6 jenis" tidak cocok dengan data `KAT` board (7 jenis). Dipakai "7 jenis". |
| PB-11 | Kode di layar | Kode internal dihapus dari teks: "(INS-ADJ2 ADJ2-01)" dan "menunggu K-05" di riwayat; tag "ISI DAFTAR = CONTOH, MENUNGGU K-05" tampil sebagai Tag DS "Isi daftar = contoh, menunggu keputusan". Kode data (KI01, PN01, FP01) tetap tampil karena kolom board. Penanda "USULAN"/"USULAN COPY" board tidak ditampilkan (anotasi desain). |
| PB-12 | Urutan | Urutan awal kategori = abjad, Lainnya terakhir (sama dengan tabel board dan ADJ2-03). Tabel Daftar menampilkan urutan tersimpan. Jenis tetap abjad di dalam kategori (board menampilkan urutan kode). Penyebab/faktor ditampilkan abjad, Lainnya terakhir (board `sortL`). |
| PB-13 | Tombol Atur urutan | Board punya mode urutan tetapi tidak punya tombolnya; ditambah tombol sekunder "Atur urutan" di sebelah "Tambah kategori". Setelah Simpan urutan tercatat di riwayat "Urutan diubah ({n} kategori berpindah)". |
| PB-14 | Dipakai di | Isi awal memakai angka board (`KAT`, `PN`, `FP`); butir baru dihitung dari insiden di store. Hapus hanya bila 0 (kategori: termasuk semua jenisnya). |
| PB-15 | Dialog Nonaktifkan | Kategori, penyebab, faktor: selalu lewat dialog. Jenis: langsung (board). Draf = insiden berstatus Draf (kategori) atau Dalam penanganan (penyebab/faktor, penutupan belum diajukan). Aktifkan kembali langsung. |
| PB-16 | Ganti nama | Nama di data insiden (kategori, jenis, penyebab, faktor) dan kerawanan ikut diganti; kode tetap di daftar. Analitik: nama di larik `CAT` diganti di tempat menurut kode. |
| PB-17 | Daftar hidup | Store menyimpan `config.daftar` (opsional, bawaan = isi board; tanpa naik versi persist). `daftarSync.ts` mengisi ulang larik `KATEGORI`/`KAT` (aktif, berurutan), `KATEGORI_NAMES`/`KATEGORI_OPTIONS` (termasuk nonaktif, untuk filter dan insiden lama), `CAUSE_OPTS`/`FACTOR_OPTS` (aktif). Pemakai lama tidak diubah impornya. |
| PB-18 | Isi Penyebab/Faktor | Diganti data contoh board. Insiden seed yang sudah ditutup dengan penyebab lama tetap menampilkan nama lamanya. |
| PB-19 | Dialog subjudul | Modal bersama hanya punya judul; subjudul board (kode · nama, "Berlaku untuk semua KKKS · kode … dibuat otomatis") tampil sebagai baris pertama isi dialog. |
| PB-20 | Galat ganti nama | Selain galat saat simpan, galat duplikat langsung muncul saat mengetik di dialog Ganti nama. |

## (b) Menunggu PM

- Kategori baru belum masuk Analitik sebagai baris sendiri (larik data dasar memakai indeks tetap; insiden dengan kategori baru dihitung "Lainnya"). Kategori yang dihapus tetap ada di larik Analitik dengan 0 insiden.
- Kategori kosong (CFG-KategoriJenis-Kosong): tampilan keadaan kosong ada, tetapi tidak bisa dicapai lewat UI karena Lainnya tidak bisa dihapus; form lapor belum menampilkan "Kategori insiden belum disiapkan Admin SKK" (berkas form milik agen lain).
- Ganti nama "Pencurian Minyak", "Sabotase", "Perusakan Material" memutus pertanyaan Tumpahan (`TUMPAHAN_KATEGORI` memakai nama).
- Daftar kategori mobile Pelapor (`PelaporList`) menyalin opsi saat modul dimuat; ganti nama baru tampil setelah muat ulang.
- Isi daftar Penyebab/Faktor masih contoh (menunggu keputusan daftar resmi).
- Hak Admin KKKS melihat menu Konfigurasi di sidebar (P7) tidak diubah.

## (c) Board vs PRD

- Tab "Riwayat {n}" dengan angka (board, FR-KIN-22) vs prompt B-1 "tanpa angka": prompt dipakai.
- Galat nama lintas daftar: board "Nama ini sudah dipakai di daftar Faktor pendukung." (USULAN COPY) vs KIN-02 V-1 "{nama} sudah ada di daftar {daftar}.": PRD dipakai.
- FR-KIN-29 dialog "{n} draf terbuka akan dihitung ulang" vs board "{n} draf yang belum diajukan dihitung ulang dengan versi 3. Insiden yang sudah diajukan tetap memakai versi 2.": board dipakai (prompt B-3 menyalin board).
- FR-KIN-27 kalimat kurs ("…; kurs disimpan bersama insiden.") vs board ("… Kurs disimpan bersama insiden dan tidak dihitung ulang."): board dipakai (prompt B-3).
- FR-KIN-20 contoh nilai "3 pemeriksaan" sama dengan board; nilai Kategori board "11 kategori" (bukan "10 kategori + Lainnya").
- FR-KIN-47 Jendela status Waspada tidak ada di board (P6).
- Banner hanya baca halaman detail: "Hanya Admin SKK yang bisa mengubah nilai ini." (U-1 + board); halaman daftar: "Anda hanya bisa melihat daftar ini. Perubahan dilakukan Admin SKK." (board -HanyaLihat).

## (d) Status

| Butir | Status | Catatan |
|---|---|---|
| B-1 | selesai | Bar bawah, sorotan, sebelumnya, tab, dialog, toast, kartu Riwayat. |
| B-2 | selesai | Nilai mengikuti konfigurasi tersimpan. |
| B-3 | selesai | Sel dropdown → AspekMap/`saranKeparahan`; validasi PB-4; draf dihitung ulang. |
| B-4 | selesai | |
| B-5 | selesai | P6 di kartu Setelah ditutup. |
| B-6 kategori | sebagian | Semua aksi jalan dan dibaca form/filter/Analitik; kategori baru di Analitik dan keadaan kosong lihat (b). |
| B-6 penyebab | selesai | Isi masih contoh. |
| X-2 | selesai | 6 halaman tanpa scroll horizontal di 1366 px (e2e). |
| Screenshot board | selesai | `e2e/paritas-konfigurasi-board.e2e.mjs` merender board lokal dengan runtime `support.js`. |
