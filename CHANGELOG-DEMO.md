# CHANGELOG jalur demo 11 Des

Jalur: Dashboard → Upaya & mitigasi → Detail insiden → Tindak lanjut pencegahan, plus tambahan "data contoh Tindak lanjut yang dilihat SKK".
Branch `demo-e2e-4des`, belum di-push. Rekaman sebelum: `e2e/out/demo/sebelum-*.png`, daftar gap: `GAP-DEMO.md`.

## 1. GAP-DEMO dan perbaikannya

| Langkah | Gap (GAP-DEMO.md) | Perbaikan | Commit |
|---|---|---|---|
| 1 | Peta nasional tanpa warna status WK, tanpa arsir dan garis batas | 6 wilayah diwarnai status WK (mask `reg-*.svg`), arsir "Belum ada data", `reg-lines.svg`. Setelah merge par-a, tampilan board par-a dipakai (regsB, pillsB) | 5d7b62f, b74e3b3 |
| 1 | Kartu wilayah saling menimpa, teks "insiden · Rp…" | Posisi kartu board 9 Des, baris "{n} WK · kerugian US$…"; e2e memeriksa tidak ada kartu yang menimpa | 5d7b62f, b74e3b3 |
| 1 | Tombol "+", petunjuk lama | Tanpa "+"; "Klik wilayah untuk melihat status tiap WK di dalamnya" | 5d7b62f |
| 1 | Uang campur Rp/US$, KPI "vs 1 Jan–3 Des 2025" | Semua uang di Dashboard US$ (KPI ringkas "US$86 rb", kartu, panel Ringkasan, Tabel insiden); "Periode sama 2025: {nilai}" | 5d7b62f |
| 1 | Bar filter 5 dropdown terpotong | Bar filter 3 kontrol (dari merge par-a) | b74e3b3 |
| 2 | Titik insiden dari data dasar meminjam isi insiden lain | Insiden Dashboard dibuat dari barisnya sendiri (judul, kategori, tim BUJP saja, lampiran sendiri) | 194a0af |
| 2 | Detail 0013 tanpa Tim terlibat | Kartu Tim terlibat (Polsek Banyuasin 6 personel, Garda 8) satu sumber dengan Dashboard (`timOf`) | 194a0af |
| 3 | Panel Ringkasan memuat "… sejak", Rp | Baris "sejak" dihapus, US$ | 5d7b62f |
| 4 | Empat baris Perlu perhatian → "Anda tidak punya akses" | Resolver rute `useEnsureIncident`: nomor Dashboard dibuat di store sebelum Detail dirender; 7/7 baris terbuka (e2e langkah 4) | 194a0af |
| 4 | "36 hari belum diperbarui" (jam Dashboard ≠ jam aplikasi) | Satu DEMO_NOW untuk semua modul | 5ee96d8 |
| 5 | Upaya digagalkan 78 · 29 · 69 statis; personel dari hash | Semua dari store (`upayaOf`): angka kartu = jumlah baris; Personel dari Tim terlibat | 194a0af |
| 5 | "1 berjalan · 1 selesai · 1 lewat tenggat" tidak pas | Lewat tenggat termasuk berjalan; catatan kaki daftar | 194a0af |
| 5 | Detail 0004: Tim terlibat tanpa Polsek, tanpa Keadaan, kerugian beda | Tim Garda 4 + Polsek Musi Banyuasin 6 (bantuan disetujui), tag "Keadaan: Mendesak · berakhir 19 Okt, 11.30", kerugian akhir dari satu objek | 194a0af, 9f6a18d |
| 5 | Hasil penanganan versi lama | Kartu 3 lapis P24/P35: kepala + 4 tile, Ringkasan dari PIC, Bukti, Rincian (Catatan, Perubahan dari laporan, Penyebab, Hasil & penanganan); Koreksi data Pejabat | 9f6a18d |
| 6 | "Buat tindak lanjut pencegahan" → "Anda tidak punya akses" | Dialog "Tambah tindak lanjut" (Tujuan Pencegahan terisi) terbuka di atas Dashboard; juga dari kartu TL Detail ("Tambah tindak lanjut") dan "Jadikan tindak lanjut" | 9f6a18d |
| 7 | Setelah simpan kembali ke Detail insiden | Tetap di halaman asal; toast "Tindak lanjut {no} ditugaskan ke {PIC}."; kartu TL +1, banner lokasi itu hilang, baris "baru" di Detail, TL › Saya tugaskan | 9f6a18d |
| D3 | Keparahan/keadaan contoh vs matriks | `seed-consistency.test.ts`: tiap insiden contoh = saran matriks atau beralasan; Tim/kerugian/hukum/bukti satu sumber; nama berkas tanpa tanda hubung menggantung | commit ini |
| D5 | Scroll horizontal, tenggat TL keluar kartu, tabel Tugas saya melebar | Diperiksa di 1366 × 900 untuk Andi, Rudi, Hendra (Dashboard, Tugas saya, daftar dan Detail TL, Detail insiden): scrollWidth = clientWidth, tidak ada kartu atau tabel yang meluap | commit ini |

### Tambahan: data contoh Tindak lanjut yang dilihat SKK

- **TL-SEN-2026-0028** (TL utama demo) → Menunggu pemeriksaan. Arahan Hendra Sen 19 Okt 10.00 di Detail INS-SEN-2026-0010, dibuat 19 Okt 13.30, mulai 20 Okt 08.15, diajukan Rudi 27 Okt 16.40, tenggat 30 Okt, "Diajukan sebelum tenggat". Catatan penyelesaian sesuai prompt, Bukti · 4 "Belum diperiksa": dua PDF, satu foto, dan satu MP4 bisa dipratinjau dengan berkas contoh sungguhan (`public/contoh/tl`). Riwayat · 3 untuk SKK. Dua catatan progres hanya untuk Rudi/Andi.
- **TL-SEN-2026-0030** → Selesai: arahan Hendra 12 Okt 09.15, PIC Dedi, diajukan 22 Okt 15.20, diperiksa Andi 23 Okt 09.00 dengan catatan pemeriksa, Bukti · 2 Resmi, "22 Okt 2026 · Tepat waktu".
- **TL-SEN-2026-0040** → Dikerjakan, tenggat Sen 26 Okt: tabel tanggal + ikon, Detail "Terlambat 2 hari", Riwayat "Mulai dikerjakan" dan "Dedi Kurniawan meminta perpanjangan ke 30 Okt" (menunggu Andi).
- **TL-SEN-2026-0024**: dibuat 16 Okt, tenggat awal 23 Okt, perpanjangan disetujui ke 27 Okt, diajukan 27 Okt, diperiksa 28 Okt 09.00, "Terlambat 2 hari kerja" di tabel, Rincian, dan Riwayat.
- Semua TL yang tampil: tanggal ≤ DEMO_NOW, tenggat awal ≥ tanggal dibuat, Selesai punya pengajuan dan pemeriksaan, Bukti yang diminta terisi, insiden sumber punya PIC. TL-0038 dan TL-0027 dipindah dari INS-0006 (Perlu perbaikan). TL-0019/0036/0037/0025 diberi tanggal baru di Okt.
- **Dua KKKS lain**: PT Deli Raya Hulu (TL-DRH-2026-0011..0014) dan PT Bara Jambi Energi (TL-BJE-2026-0021..0024). Tiap KKKS punya 1 Selesai tepat waktu, 1 Selesai terlambat 2 hari kerja, 1 Dikerjakan, dan 1 Menunggu pemeriksaan. Daftar SKK berisi 3 KKKS. Ringkasan berubah per filter: semua 10 Selesai · 3 terlambat · 70%; PT Deli Raya Hulu 2 · 1 · 50%.
- **Detail TL SKK saat Dikerjakan**: "Bukti tampil di sini setelah {PIC} mengajukan selesai." (A303, usulan).
- **Tim terlibat** (permintaan pengguna): nama + tag jenis di kiri, jumlah personel besar di kanan, baris Total (`TimList`, A311).

## 2. DEMO_NOW dan data yang digeser/ditambah

- **DEMO_NOW = Rab 28 Okt 2026 13.00 WIB** (`clock.ts DEMO_START`) untuk Dashboard (`dashRef`, `dashPeriod`), periode, Tindak lanjut (`tlNow`, `tlCreateNow`), dan jam aplikasi. Mode Mulai kosong: 3 Des 07.00.
- Baris data dasar Dashboard bulan Nov diberi tanggal Okt. Label KKKS "KKKS melapor (Okt 2026)".
- **INS-SEN-2026-0010** dimundurkan ke Jum 16 Okt 05.30 (kategori Trespassing · Onshore, 14 hari kerja; tenggat penanganan 5 Nov tetap). **INS-SEN-2026-0005** dimundurkan ke Jum 9 Okt 07.40 (tenggat penanganan 26 Okt tetap). Keputusan pengguna 10 Des (A302).
- Arahan SKK ditambahkan: 0010 (19 Okt 10.00) dan 0005 (12 Okt 09.15). KRW-SEN-2026-0045 diamati 15 Okt.
- Tim terlibat: 0004 Garda 4 + Polsek Musi Banyuasin 6 (surat disetujui), keadaan mendesak berakhir 19 Okt 11.30; 0013 Garda 8 + Polsek Banyuasin 6.
- TL contoh: 0028, 0030, 0040, 0024 seperti di atas; delapan TL KKKS lain baru; tanggal TL lain dirapikan ke ≤ 28 Okt.

## 3. Entri ASSUMPTIONS baru

A297 (satu DEMO_NOW), A298 (Upaya dari store), A299 (resolver insiden Dashboard + PIC KKKS lain), A300 (tanpa "+"), A301 (tag "baru"), A302 (insiden 0005/0010 dimundurkan), A303 (teks bukti SKK, perlu PM), A304 (kepala "menunggu pemeriksaan {nama}"), A305 (catatan pemeriksa), A306 (halaman PDF/durasi video, berkas contoh), A307 (TL dari 0007 masih sesudah DEMO_NOW), A308 (sumber/pelaku TL dirapikan), A309 (TL dua KKKS lain), A310 (ringkasan SKK + TL dibatalkan tersembunyi), A311 (tata letak Tim terlibat).

## 4. Hasil uji

- `npx tsc -b --noEmit`: bersih.
- `npm run lint` (eslint src server api): bersih.
- `npx vitest run`: 79 berkas, 708 tes lulus. Termasuk `src/services/mock/seed-consistency.test.ts` (11 tes): matriks, satu sumber, nama berkas, Darurat tidak telat diperbarui, urutan tanggal TL, arahan sebelum TL, ketepatan = rumus, sumber ber-PIC, Bukti yang diminta, TL-0028/0030, dan 3 KKKS.
- `node e2e/demo.spec.ts` (E2E_URL=http://localhost:5211, 1366 × 900): langkah 1–10 lulus, console bersih.
- Screenshot `e2e/out/demo/`:
  - Langkah: `sesudah-1` … `sesudah-9`, `sesudah-2b-detail-0013`, `sesudah-5b-detail-0004`, `sesudah-7b-detail-sumber`, `sesudah-7c-detail-tl`.
  - Board: `sesudah-2-board` dan `sesudah-5-board`. Board Dashboard dan TLF1 tidak ada di `/__ref`, jadi tidak dirender.
  - TL SKK: `tl-skk-daftar`, `tl-skk-daftar-drh`, `tl-skk-0028-detail`, `tl-skk-0028-riwayat`, `tl-skk-0028-video`, `tl-skk-0030-detail`, `tl-skk-0040-detail`.

Uji yang disesuaikan karena data contoh berubah:
- `period.test.ts`: 7 hari 9→7 (Pejabat) dan 5→3 (SKK).
- `skk.test.tsx` dan `workflow.skk.test.ts`: 0005 sudah punya 1 arahan.
- `followup.test.tsx`: uji SKK Dikerjakan memakai TL-0040; "Putuskan" perpanjangan ke TL-0040.
- `regresi.test.ts`: tarik pengajuan memakai TL Dikerjakan berbukti mana pun.
- `demo.spec.ts` langkah 5 mengikuti tata letak Tim terlibat baru.

## 5. Layar berisiko saat demo

- **Detail INS-SEN-2026-0005 dan 0010**: tanggal kejadian kini 9 dan 16 Okt. Kronologi, "Darurat/Mendesak sejak", dan hitungan hari ikut berubah. 0005 Mendesak sejak 9 Okt (19 hari) dan tenggat penanganannya lewat 2 hari.
- **Insiden dari Dashboard (DRH/BJE)**: dibuat di store saat pertama dibuka. Sebelum itu, daftar TL membaca KKKS/WK dari baris Dashboard. Isi Detail-nya generik (cerita satu kalimat, tim BUJP).
- **Daftar TL SKK**: "Dibatalkan 0" karena TL dibatalkan tersembunyi bawaan (A310).
- **TL-0034/0039/0041**: tanggalnya sesudah 28 Okt dan baru tampil bila INS-0007 disetujui di demo (A307).
- **Klik Mulai kerjakan atau Ajukan selesai** memajukan jam demo 1 hari kerja. Penanda terlambat (TL-0040) dan Tenggat ikut bergeser.
- **Pratinjau video**: MP4 buatan Chrome (H.264). Browser tanpa dukungan H.264 menampilkan pemutar kosong.

## Perubahan terpaksa di luar jalur

- `src/components/ui/FileViewer.tsx`: pratinjau berkas contoh sungguhan (PDF, video) untuk nama bukti contoh tertentu.
- `src/features/tindak-lanjut/logic/followups.ts`: `orgOf`/`wkOf` membaca baris Dashboard untuk sumber yang belum di store.
- `src/services/types.ts`: field `verifyNote`.
- `src/services/mock/seed.ts`, `seedHandling.ts`, `seedKeadaan.ts`: insiden 0005/0010 dan arahannya.
- Uji lama yang memakai data contoh (daftar di bagian 4).
