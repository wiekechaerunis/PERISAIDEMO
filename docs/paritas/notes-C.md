# Catatan paritas C · Tindak lanjut

Branch `par-c`. Bahan untuk digabung agen utama ke ASSUMPTIONS.md / CHANGELOG (file itu tidak disentuh di branch ini).

## (a) Baris asumsi

| ID | Topik | Keputusan |
|---|---|---|
| PC-1 | Tombol "Tambah dari arahan SKK" | Tampil di bar atas hanya di pintasan Semua bagi pemegang izin (Pejabat, PIC insiden, Admin KKKS). Dasar: TLD3 (Sari, Semua) menampilkannya, TLD2 (Andi, Saya tugaskan) tidak. Tautan `?tambah=arahan` tetap membuka dialog dari pintasan mana pun. |
| PC-2 | Sel strip disorot (`.on`) | Disorot bila filter sel itu sedang aktif, dan sel Menunggu pemeriksaan di Saya tugaskan (board TLD2 menyorotnya tanpa filter). |
| PC-3 | Paginasi | "Tampilkan [25]" berupa select 25/50/100 (`?per=`). Board tidak menyebut pilihan lain. |
| PC-4 | Label "Perpanjangan diminta" | Menggantikan "Perlu Anda periksa" untuk pemberi tugas bila ada permintaan perpanjangan menunggu (TLD2). Tugas saya tidak berubah. |
| PC-5 | Baris meta Detail | PIC dan peran KKKS lain: "Tenggat … · {n} hari lagi/Terlambat {n} hari · dari {Sumber} {nomor}"; Selesai/Dibatalkan: "Selesai {tgl} · dari …". Pemeriksa (T17) dan SKK (TLS1) memakai meta + chip seperti board. SKK saat Menunggu pemeriksaan: "menunggu pemeriksaan PIC insiden" bila pemberi tugas = PIC insiden, selain itu nama pemberi tugas. |
| PC-6 | Peran pemberi tugas di Rincian | "PIC insiden" bila pemberi tugas = PIC insiden sumber, "Pejabat Berwenang" untuk Sari, selain itu jabatan dari daftar pengguna. "· juga pemeriksa" tampil bagi selain pemberi tugas; SKK hanya nama. |
| PC-7 | Unggah bukti | Input file sungguhan (`accept` foto, MP4/MOV/WEBM, PDF, DOCX, XLSX) + tarik-lepas. Ditolak dengan toast: format lain, > 10 MB, nama file yang sudah ada. File disimpan sebagai object URL (pratinjau di tab yang sama). |
| PC-8 | Galat di dialog | Gagal simpan saat dialog terbuka tampil sebagai banner di dalam dialog: Minta perpanjangan "Permintaan belum terkirim. Coba lagi beberapa saat lagi." (TLP1); dialog keputusan lain "Keputusan gagal disimpan." + alasan dari workflow (board memakai "Periksa koneksi lalu coba lagi."; demo tanpa jaringan sehingga alasan sebenarnya lebih berguna). |
| PC-9 | Kalender di dialog | DateField di dialog TL tampil menyatu (tidak melayang) agar tidak terpotong isi dialog yang bisa digulir. Kalender dibuka di bulan jam demo TL. |
| PC-10 | Tanggal di dialog Ubah tenggat / Setujui perpanjangan / Tambah tindak lanjut | Ikut memakai DateField dengan format "Jumat, 6 Nov 2026" (board T25 menulis "11 Nov 2026" tanpa hari untuk Ubah tenggat; diseragamkan). |
| PC-11 | Foto progres | Baris ringkas "JPG nama 1,4 MB [mata]" (board T14N) menggantikan FileRows bergambar kecil; caption "{n} foto progres" dihapus. |
| PC-12 | Tautan Buka insiden untuk SKK | Mengikuti TLS1 (tautan tampil). Tautan sumber di kolom tabel SKK tetap tanpa tautan (perilaku lama). |
| PC-13 | Banner sumber ditutup | Tetap memakai banner info (biru) yang sudah ada; board TLS1 memakai `p-banner` netral-kuning. |
| PC-14 | Nomor TL di kriteria | TL-SEN-2026-0030, -0043, -0038 ada di seed; isi seed berbeda dari board (mis. TL-0030 di seed asal Ditugaskan langsung, PIC Rudi; board PIC Dedi asal Arahan SKK). Data seed tidak diubah. |

## (b) Menunggu PM

- Board TLS1 berisi kalimat ganda "Klik foto atau video untuk melihat ukuran penuh. Unduh semua tersedia di pratinjau." di luar kartu (tampak sisa); tidak dipasang, hanya dua kalimat yang disebut prompt.
- Board T17 tidak punya tombol Ubah tenggat/Ganti PIC/Batalkan di header saat pemeriksaan; prototype tetap menampilkannya (hak akses tidak diubah).
- Tombol "Buat tindak lanjut" di kartu Tindak lanjut Detail insiden (TlCard) belum diganti "Tambah tindak lanjut" (TLF1 langkah 1): kartu itu bagian D-7 agen Insiden.
- TLD1–TLD3 menulis label sumber "Rencana mitigasi" dengan ikon perisai, sama dengan prototype; ikon Arahan SKK board = panah kirim, prototype = dokumen (tidak diubah).

## (c) Board vs PRD

- T14N menghapus kartu Sumber untuk PIC dan memindahkan sumber ke Rincian; PRD TLJ-01 D-01 menaruh Sumber di kolom kanan untuk semua → PRD dipakai, kartu Sumber tetap.
- T14N tidak menampilkan Tarik pengajuan di header; PRD D-09 meminta di header dan kaki kartu → PRD dipakai (keduanya membuka dialog "Tarik pengajuan?").
- D-01 menyebut chip sumber/PIC/tenggat di kartu judul; prompt C-7 meminta baris meta → prompt dipakai untuk tampilan PIC; pemeriksa dan SKK tetap memakai chip seperti board T17/TLS1.
- P1, P2, P3 diikuti: penanda tenggat tabel A-8 tetap, satuan Hari kerja/Minggu/Bulan tetap, judul "Tambah tindak lanjut" + "Simpan tindak lanjut".
- Board TLS1 sendiri melebar keluar 1366 px (kolom Rincian dan Arahan SKK terjepit); prototype membungkus di kolom nilai (X-2).

## (d) Selesai / sebagian / dilewati

| Butir | Status | Catatan |
|---|---|---|
| C-1 | Selesai | Tanya AI hanya dihapus di modul TL (AppShell `ai={false}`; TlShell memang tanpa Tanya AI). |
| C-2 | Selesai | |
| C-3 | Selesai | |
| C-4 | Selesai | PC-1. |
| C-5 | Selesai | |
| C-6 | Selesai | PC-3. |
| C-7 | Selesai | PC-5, PC-6, PC-7; Sumber card dipertahankan (c). |
| C-8 | Selesai | |
| C-9 | Selesai | |
| C-10 | Selesai | PC-12, PC-13. |
| C-11 | Selesai | PC-8. |
| C-12 | Selesai | Dokumen arahan tetap mock (P1-A8). |
| X-2 (TL) | Selesai | e2e memeriksa `scrollWidth ≤ clientWidth` dan isi kartu tidak keluar kartu. |
| Screenshot board | Selesai | `node e2e/paritas-tl-board.mjs` (support.js + ds disalin ke `design-ref/tl/project`). |
