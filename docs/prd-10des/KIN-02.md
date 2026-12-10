# KIN-02 · Konfigurasi Insiden: 5 Halaman + Matriks PTK (ringkasan kerja)

Master: https://claude.ai/artifact/PM473Tr425ax4HzxPW7smc (Draf v0.1, 8 Des 2026). File ini ringkasan butir yang dipakai prototype; teks utuh ada di master.

## 4.0 Daftar halaman dan aturan bersama

| Halaman | Isi |
|---|---|
| Matriks keparahan | Ambang 5 aspek PTK, pemicu keadaan, konversi kurs |
| Pemeriksaan laporan masuk | Batas lapor, pengingat mendekati batas, deteksi ganda, cek waktu dan lokasi foto |
| Waktu penanganan | Tenggat, update keadaan, pengingat PIC, pengingat PIC grup, buka kembali, Arahan SKK, jendela status Waspada |
| Kategori & jenis insiden | Daftar kategori dan jenis |
| Penyebab & faktor pendukung | Daftar penyebab dan faktor |

- FR-KIN-20: daftar 5 baris, satu nilai pendek per baris (mis. "Versi 2", "3 pemeriksaan", "Tenggat 1–14 hari kerja").
- FR-KIN-21: satu tombol Simpan; dialog konfirmasi menyebut bagian yang berubah + aturan berlaku.
- FR-KIN-22: tab Pengaturan | Riwayat (jumlah entri); riwayat "Tenggat Sedang 7 → 5 hari kerja"; tanpa kode internal/rujukan PTK.
- FR-KIN-23: urutan level Sangat rendah → Kritis di semua halaman.
- FR-KIN-24: Admin KKKS hanya baca, tanpa tombol ubah.

## 4.1 Matriks keparahan

- FR-KIN-25: tabel level × aspek. Kerugian aset USD (batas bawah level 2–5, operator ≥/>) bisa diubah; Keselamatan & kesehatan, Reputasi, Lingkungan tampil sebagai pemetaan pilihan form → level, bisa diubah inline per level (satu jawaban di satu level). Lingkungan level 2 dan 4 tanpa jawaban form.
- FR-KIN-26: Pemicu keadaan: satu baris per jawaban form yang memicu, dikelompokkan per isian (INS-09 R-1), dropdown inline (Tidak memicu/Mendesak/Darurat/Krisis). Jawaban yang tidak memicu (Tidak ada, Tidak terganggu, Belum diketahui) tidak dicantumkan. Ringkasan di atas tabel "Krisis: 7 jawaban · Darurat: 8 · Mendesak: 3". Ubah "Berpotensi diliput" ke tidak memicu → saran keadaan laporan berikutnya ikut berubah.
- FR-KIN-27: teks "Kerugian dalam Rupiah dikonversi ke USD dengan kurs JISDOR Bank Indonesia tanggal kejadian; kurs disimpan bersama insiden." Tidak bisa diubah.
- FR-KIN-28: simpan wajib dasar perubahan (min. 10 karakter) → versi baru berlaku saat disimpan.
- FR-KIN-29: insiden yang sudah diajukan tetap memakai versinya; draf terbuka dihitung ulang. Dialog: "{n} draf terbuka akan dihitung ulang".
- FR-KIN-30: nomor versi aktif, tanggal simpan, dasar perubahan; versi lama bisa dibuka hanya baca.

## 4.2 Pemeriksaan laporan masuk

- FR-KIN-31: batas lapor 6 jam (ada keadaan) / 24 jam (tanpa keadaan); tanda "Dilaporkan > {n} jam".
- FR-KIN-32: pengingat mendekati batas ke pelapor dengan draf, {n} jam sebelum batas; awal 1 jam.
- FR-KIN-33: deteksi ganda: radius 1.000 m, ±6 jam.
- FR-KIN-34: cek foto: selisih waktu 6 jam (peringatan) / 72 jam (ditolak), selisih lokasi 5 km.

## 4.3 Waktu penanganan

- FR-KIN-40: tenggat per keparahan (hari kerja): Kritis 1, Tinggi 3, Sedang 7, Rendah 14, Sangat rendah 14; berlaku untuk insiden yang disetujui setelah disimpan.
- FR-KIN-41: update keadaan 12 jam (Mendesak, Darurat), 6 jam (Krisis); berlaku mulai pengecekan berikutnya.
- FR-KIN-42: pengingat PIC tanpa catatan baru tiap 3 hari kerja.
- FR-KIN-43: pengingat PIC grup belum diambil: Darurat/Krisis 4 jam, Mendesak/tanpa keadaan 24 jam.
- FR-KIN-44: buka kembali 30 hari kalender sejak Ditutup; berlaku langsung termasuk insiden yang sudah ditutup. Dialog "{n} insiden Ditutup berubah status bisa dibuka kembali".
- FR-KIN-45: sakelar Arahan SKK (awal menyala); berlaku langsung.
- FR-KIN-46: teks "Pejabat Berwenang bisa mengubah tenggat saat menyetujui" hanya bila dialog Setujui punya isian tenggat.
- FR-KIN-47: jendela status Waspada di Analitik, awal 30 hari kalender (1–365); berlaku langsung.

## 4.4–4.5 Kategori, penyebab

- FR-KIN-50/51: kategori MoM SKK 2 Des (10 + Lainnya); tambah, ubah nama, nonaktifkan; kategori nonaktif tetap di insiden lama.
- FR-KIN-55/56: daftar penyebab utama dan faktor pendukung; nama sama tidak boleh di kedua daftar.

## Tabel V-1 · Validasi

| Field | Kondisi | Pesan |
|---|---|---|
| Batas bawah Kerugian level 2–5 (USD) | kosong/0/bukan bulat; tidak lebih besar dari level di bawahnya | "Isi angka lebih dari 0." · "Harus lebih besar dari batas level {n} (US$ {nilai})." Bar bawah: "{jumlah} isian perlu diperbaiki sebelum disimpan" |
| Dasar perubahan matriks | < 10 karakter | "Tulis dasar perubahan (min. 10 karakter)." |
| Tenggat | 0, bukan angka, level lebih tinggi bertenggat lebih lama | "Tenggat {level} tidak boleh lebih lama dari {level di bawahnya}." |
| Batas lapor, jadwal update, pengingat (jam) | < 1 atau > 168 | "Isi 1–168 jam." |
| Buka kembali, jendela Waspada | < 1 atau > 365 | "Isi 1–365 hari." |
| Nama penyebab/faktor | sudah ada di daftar lain | "{nama} sudah ada di daftar {daftar}." |

## Tabel U-1 · Umpan balik

- Tidak ada perubahan → Simpan nonaktif.
- Simpan berhasil → toast "Perubahan disimpan. {aturan berlaku}."
- Angka diketik → format ribuan langsung ("10.000").
- Admin KKKS → banner "Hanya Admin SKK yang bisa mengubah nilai ini."

## Skenario

- SK-20: matriks v1 aktif, 3 draf terbuka; ubah batas Kerugian level 2 100K → 150K dengan dasar "Revisi PTK 005 Rev 03" → versi 2 aktif; dialog menyebut 3 draf dihitung ulang; insiden yang sudah diajukan tetap versi 1.
- SK-21: insiden A disetujui kemarin dengan tenggat Rendah 14 hari kerja; ubah Rendah → 10 → tenggat A tetap; yang disetujui sesudahnya 10 hari kerja.
- SK-22: insiden B ditutup 20 hari lalu; buka kembali 30 → 14 → dialog menyebut B tidak bisa dibuka kembali; setelah simpan tombol Buka kembali hilang di B.
- SK-23: Admin KKKS membuka Waktu penanganan → hanya baca dengan banner, tanpa Simpan.
