# Catatan P1 · Tindak lanjut (TLJ-01 v1.5)

Branch `p1-tlj01`. Bahan untuk digabung agen utama ke ASSUMPTIONS.md, CHANGELOG.md, dan TRACEABILITY.md (file itu sengaja tidak disentuh di branch ini).

## (a) Baris asumsi (ganti `P1-An` dengan nomor berikutnya di ASSUMPTIONS.md)

| ID | Topik | Keputusan |
|---|---|---|
| P1-A1 | Desain board TLJ-01 tidak terbaca | Artifact desain tidak bisa dibaca dari sesi ini. Layar mengikuti PRD (Tabel D-1..D-4, U-1, V-1, H-1) dan pola komponen yang sudah ada di repo. Board yang tidak terbaca: semua TL-D*, TL-F1, TL-P1/P2, TL-K*, TL-S1, T27*, TL-M*, TLM*. |
| P1-A2 | Izin "Buat tindak lanjut Arahan SKK" | Nilai bawaan R-04/R-05/R-06 dipetakan ke persona yang ada: Pejabat Berwenang (Sari), PIC insiden/Koordinator Security (Andi), Admin KKKS (Dewi). Tanpa UI izin. |
| P1-A3 | Pintasan diingat | Disimpan di localStorage per nama pengguna (`perisai-tl-pintasan/{nama}`); `?cakupan=` di URL menimpa sementara agar tautan bisa dibagikan. |
| P1-A4 | Teks Penanda tenggat sisa 0 hari | "Hari ini" (kartu) / "Jatuh tempo hari ini" (tooltip). PRD hanya memberi bentuk "Terlambat {n}" dan "{n} hari lagi". |
| P1-A5 | Penanda tenggat saat Menunggu pemeriksaan | Hitungan berhenti di tanggal pengajuan; bila diajukan tepat waktu tampil "Diajukan sebelum tenggat" tanpa ikon; bila terlambat tetap "Terlambat {n} hari" (dibekukan). Strip/filter Terlambat ikut menghitung yang terlambat saat diajukan. |
| P1-A6 | Jenis tindakan | Wajib di form (Tabel F-1), pesan galat "Pilih jenis tindakan." (tidak ada di V-1). Seed lama diisi "Pengamanan fisik"/sesuai isi; TL dari arahan di insiden (followUpDirective) tanpa Tujuan/Jenis → tampil "—"/"Lainnya". |
| P1-A7 | Tanggal pasti dan hari libur (E-04) | Memakai input tanggal bawaan browser; tanggal Sabtu/Minggu/libur tidak dinonaktifkan di picker tetapi ditolak dengan pesan "Bukan hari kerja." di bawah isian dan di workflow. |
| P1-A8 | Dokumen arahan (F-2) | Tombol "Lampirkan dokumen" mengisi nama file contoh (mock), tanpa unggah sungguhan. |
| P1-A9 | Pengguna untuk PIC | Daftar tetap 5 pengguna KKKS organisasi demo dengan jabatan dan cakupan WK (`logic/users.ts`); jumlah TL aktif dihitung dari store. E-01 (daftar kosong) punya teks, tetapi tidak terjadi dengan data demo. |
| P1-A10 | Ambil alih pemeriksaan, PIC/pemberi tugas nonaktif (FR-TL-03, E-03, TL-K3) | Tidak dikerjakan: persona demo tidak punya pengguna nonaktif. Item Tugas saya "PIC tindak lanjut nonaktif" juga belum tampil. |
| P1-A11 | Pemberi tugas berpindah (FR-TL-02, E-05) | Tetap memakai `createdBy` (perilaku lama); perpindahan otomatis saat PIC insiden berganti belum dibangun. |
| P1-A12 | Sumber dibatalkan / Rencana mitigasi | Modul risiko belum ada: TL mitigasi dan TL "Dibatalkan sistem: sumber KRW-… dibatalkan" hanya sebagai seed (TL-0032, TL-0026). Pembatalan otomatis dari kerawanan belum dipicu dari halaman kerawanan. |
| P1-A13 | KKKS kedua untuk SK-08 | Data demo hanya satu KKKS; filter KKKS (pilih banyak) tersedia tetapi perbandingan antar-KKKS tidak bisa didemokan. |
| P1-A14 | "Diubah oleh orang lain" (U-1 #16) dan gagal simpan server (U-1 #14) | #16 tidak relevan untuk demo satu pengguna. #14: galat dari workflow tampil sebagai banner di dalam dialog Buat tindak lanjut; dialog lain memakai toast galat seperti sebelumnya. |
| P1-A15 | Unduh semua / Unduh per file bukti | Tombol "Unduh semua" tampil, tanpa aksi (mock). Pratinjau memakai FileRows yang sudah ada (ada thumbnail kecil; D-06 meminta tanpa thumbnail besar). |
| P1-A16 | Catatan progres saat Menunggu pemeriksaan | Diizinkan (FR-TL-20); teks kartu berubah dari "hanya dibaca selama diperiksa" menjadi "boleh ditambah selama diperiksa". |
| P1-A17 | Notifikasi lonceng TL | Diturunkan dari data TL saat dibaca (tugas baru, dialihkan, pengingat ≤3 hari kerja, terlambat, eskalasi 3 hari kerja ke pemberi tugas, diajukan, pengingat pemeriksaan ≥3 hari kerja, hasil, perpanjangan). Tanpa email. E20 (risiko ditutup) tidak ada. |
| P1-A18 | Mobile | Batas < 768 px untuk modul TL (hook `useTlMobile`, terpisah dari `useIsMobile` ≤ 480 px yang dipakai halaman mobile insiden). Shell global tidak diubah. Toast diangkat di atas tombol kaki/bar keputusan. |
| P1-A19 | Store | Versi persist naik ke 10; slice `followUps` lama diganti seed baru (TL-0041 K6, Tujuan, perpanjangan). Bila P0 juga menaikkan versi, gabungkan kondisi migrasinya. |
| P1-A20 | Unduh > 10.000 baris | Pesan V-1 tersedia; tidak bisa dipicu dengan data demo. Jejak Audit unduhan tidak dicatat (tanpa backend). |

## (b) Changelog

- Daftar Tindak lanjut hanya tabel: toggle Tabel/Papan, `TlBoard`, `boardMoves`, dan key `perisai-tl-view` dihapus.
- Pintasan KKKS Ditugaskan ke saya (bawaan) · Saya tugaskan · Semua, diingat per pengguna; SKK tanpa pintasan.
- Strip ringkasan (KKKS 6 angka, SKK 4 angka hanya final) dari himpunan baris yang sama dengan tabel; klik angka menerapkan filter.
- Filter baru: jenis sumber (termasuk Rencana mitigasi), Asal (Arahan SKK menangkap dua jenis), Tujuan, wilayah kerja, PIC, pemberi tugas, Diperiksa sendiri, Tampilkan yang dibatalkan; SKK: KKKS, ketepatan, periode selesai. Filter, cari, urut, halaman tersimpan di URL.
- Kolom FR-TL-14, label "Perlu Anda kerjakan/periksa", urut kolom, 25 baris per halaman, Unduh Excel (.xlsx, kolom tambahan FR-TL-17).
- SKK melihat TL bersumber Insiden di semua status (hanya baca); sumber lain hanya final; TL non-insiden belum final → "Tindak lanjut ini belum tersedia" (K1).
- Komponen `DeadlineMarker` dua kepadatan (tabel: ikon + tooltip yang terbuka lewat fokus; kartu/Detail/mobile: "Terlambat {n} hari" / "{n} hari lagi"), dipakai di tabel, kartu mobile, Detail, Rincian, dan baris TL di kartu Tindak lanjut insiden (K5).
- Satu dialog Buat tindak lanjut untuk sumber Insiden (termasuk saran pemeriksa) dan Arahan SKK (isian F-2), layar penuh di mobile; Tujuan wajib untuk Insiden; `?tujuan=pencegahan` mengisi Pencegahan; PIC combobox dengan jabatan dan jumlah TL aktif; Diperiksa sendiri; tenggat Hari kerja/Minggu/Bulan atau tanggal pasti; toast "Tindak lanjut {nomor} ditugaskan ke {nama}." Halaman form Arahan SKK terpisah dihapus.
- Detail: tab Detail | Riwayat {n} di header; Rincian urutan D-03 (Jenis tindakan, Tujuan, Asal, PIC, Pemberi tugas, Tenggat, Tenggat awal, Tanggal selesai + ketepatan); kartu Arahan SKK untuk TL insiden dari arahan; Tarik pengajuan juga di header; catatan progres sebagai timeline dengan foto sebagai file.
- Pemeriksaan di satu halaman: Dikembalikan sebelumnya, Bukti yang diminta, catatan penyelesaian, daftar bukti (tag Baru), catatan progres, bar keputusan menempel; "Periksa pekerjaan Anda sendiri?" untuk Diperiksa sendiri.
- Diperiksa sendiri tidak lagi langsung Selesai: lewat Menunggu pemeriksaan; Riwayat "Dikerjakan dan diperiksa sendiri".
- Perpanjangan tenggat: Minta perpanjangan / Batalkan permintaan (PIC), Setujui (boleh ubah tanggal) / Tolak dengan alasan (pemberi tugas), gugur otomatis saat ajukan, ubah tenggat, ganti PIC, batal; banner hasil bagi PIC.
- Ketepatan dan % tepat waktu memakai tenggat awal; tanggal selesai = tanggal pengajuan.
- Mulai kerjakan tanpa toast (U-1 #6); toast lain sesuai U-1; banner Dikembalikan memuat "Keterlambatan dihitung lagi sejak dikembalikan."
- TL Rencana mitigasi tanpa Batalkan + teks "lakukan penilaian ulang risiko".
- Riwayat mengikuti H-1 (perpanjangan, gugur, Dibatalkan sistem, Tag Terlambat saat diajukan).
- Mobile < 768 px: daftar kartu dikelompokkan; Detail dengan kepala tahap "Tahap n dari 4" + tiga fakta berikon, satu tombol utama 48 px di kaki, menu Aksi lain (bottom sheet), dialog layar penuh, Riwayat sebagai baris navigasi.
- Tugas saya: "Periksa tindak lanjut" (lama menunggu), "Perpanjangan tenggat"; item PIC untuk semua persona KKKS (bukan hanya Rudi). Lonceng memuat notifikasi TL.
- Seed: TL-0041 = pagar beton, PIC Andi, Diperiksa sendiri (K6); TL-0028 (perpanjangan menunggu, asal Arahan SKK), TL-0024 (perpanjangan disetujui, selesai terlambat dari tenggat awal), TL-0032 (Rencana mitigasi), TL-0026 (dibatalkan sistem).

## (c) Selisih PRD vs board yang terlihat

- Board tidak bisa dibaca dari sesi ini (P1-A1), jadi selisih PRD vs board tidak bisa diperiksa langsung. Yang terlihat dari PRD sendiri:
- SK-07 menyebut wilayah kerja "Andalas Selatan"; data demo memakai "WK Andalas Darat" dan "WK Batu Ampar".
- SK-01 memakai TL-0041 untuk "Perbaiki pagar Pos 3" PIC Rudi, bertentangan dengan seed desain (K6); di prototipe SK-01 menghasilkan TL-0046.
- §1 "Untuk siapa" masih menulis SKK "hanya melihat tindak lanjut yang sudah final", bertentangan dengan A-6/FR-TL-16.
- D-06 meminta daftar file tanpa thumbnail, sementara komponen FileRows bersama menampilkan thumbnail kecil.

## (d) Selesai / sebagian / dilewati

| Butir | Status | Catatan |
|---|---|---|
| P1-1 Daftar | Selesai | Termasuk Excel, URL, state memuat/gagal/kosong (U-1 #1–4, PR-09 opsi A), mobile kartu. Sebagian: KKKS hanya satu (P1-A13). |
| P1-2 Penanda tenggat | Selesai | Dipakai juga di TlCard insiden. |
| P1-3 Buat tindak lanjut | Selesai | Pintu masuk Dashboard: `/tindak-lanjut/baru?insiden={no}&tujuan=pencegahan` (P2 perlu menautkan tombolnya). |
| P1-4 Detail, pengerjaan, pemeriksaan, perpanjangan | Sebagian | Dilewati: ambil alih/nonaktif (P1-A10), pemberi tugas berpindah (P1-A11), U-1 #16. |
| P1-5 SKK | Selesai | Tanpa tombol, tanpa catatan progres, bukti diajukan bertag "Belum diperiksa", StatusPage non-insiden. |
| P1-6 Mobile | Selesai untuk Detail/Pengerjaan/Pemeriksaan/Perpanjangan/daftar di 375 px | Catatan progres di mobile memakai isian di kartu, bukan sheet kamera (TL-M2). |
| P1-7 Tugas saya + lonceng | Sebagian | Tanpa item "PIC tindak lanjut nonaktif" (P1-A10). |
