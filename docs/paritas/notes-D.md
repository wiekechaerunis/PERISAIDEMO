# Catatan paritas D (Insiden) dan E (Tugas saya) · 10 Des 2026

## (a) Asumsi

| PD-n | topik | keputusan |
|---|---|---|
| PD-1 | Letak Keadaan di langkah 2 | Board I13 menaruh "Keadaan saat ini" sebagai kartu sendiri tepat setelah kartu Penanganan. Diikuti board; Evakuasi dan Penanganan awal ada di dalam kartu Penanganan. |
| PD-2 | Label chip evakuasi | Chip form memakai label board ("Sebagian personel", "Seluruh personel"); label ringkas `EVAKUASI_LABEL` tetap dipakai di Ringkasan, Detail, dan data penutupan. |
| PD-3 | Data mitra Tim terlibat | Nomor kontrak/PKS BUJP dan Polres dari board P14; Kodim 0402 (PKS 2025-0047) dan Security internal (Tim sendiri) adalah contoh. Personel bawaan 4/2/2/2. |
| PD-4 | Penyimpanan Tim terlibat | Disimpan di `Closure.team` (tipe baru `TeamMember` di `services/types.ts`). `partnerNames`/`partners` diturunkan dari tim supaya layar Pejabat/SKK dan validasi isian wajib tetap sama. Bantuan yang Ditolak/Tidak ada balasan tidak dihitung sebagai mitra. |
| PD-5 | Notifikasi Minta bantuan aparat | Prototype tanpa backend: tercatat sebagai catatan penanganan di Riwayat ("… Pejabat Berwenang dan SKK Migas diberi tahu.") + toast. Tidak ada notifikasi lonceng. |
| PD-6 | Proses hukum di Catatan | Tahap (8 pilihan board) disimpan di teks catatan sebagai baris "Proses hukum: {tahap}"; "Saat ini" = tahap terakhir dari catatan. Tidak dipetakan ke `closure.legal` (taksonomi berbeda, FR-INS-281). |
| PD-7 | Aksi baris Tim terlibat | Board memakai tombol ⋯; prototype memakai tombol hapus langsung dan isian jumlah personel di baris (paling sederhana). |
| PD-8 | Bagian 3 Data penutupan | Board P14 menutup bagian 3 di awal ("Sudah selesai ditangani?"); prototype tetap terbuka sejak awal (keputusan P16 sebelumnya, tes lama). Subjudul diganti teks board. |
| PD-9 | Tombol Dampak di panel kanan | Board: "Perbarui dampak" di kartu Dampak. Di prototype tombol itu membuka Dampak akhir (bagian 3) dalam mode ubah, bukan dialog terpisah, agar dampak diperbarui di satu tempat (A155). |
| PD-10 | Eskalasi otomatis di Detail SKK | Kartu "Diminta arahan dari Anda" juga dipakai untuk eskalasi otomatis; kutipan = alasan eskalasi otomatis, sumber "Sistem (eskalasi otomatis)". Kartu Ringkasan SKK dan Eskalasi digantikan kartu ini + Info laporan. |
| PD-11 | Subjudul Tugas saya | Mengikuti prompt per peran: hanya Pejabat Berwenang memakai teks K11; PIC insiden (Andi) dan PIC TL (Rudi) memakai teks K12. Board K11 sebenarnya memakai persona Andi. |
| PD-12 | Kolom Menunggu | Hari kerja sejak `at` tugas (masuk); 0 → "Hari ini". Kolom Masuk tetap. |
| PD-13 | Mikrofon (P8) | Tombol Rekam suara dihapus dari kotak Asisten desktop, AI sheet mobile, dan kartu Asisten langkah 1 mobile; kalimat "Ketik atau rekam suara" diganti "Ketik ceritamu.". Logika rekam tetap ada tetapi tidak bisa dipicu. Kotak Asisten WhatsApp (`features/whatsapp`) di luar cakupan, belum diubah. |
| PD-14 | Penanganan awal di draf lama | Validasi memakai `initialAction ?? ''` supaya draf tersimpan tanpa isian ini tidak error. |

## (b) Menunggu PM

1. **D-7 kartu gabungan.** Prompt meminta kartu "Tenggat penanganan" dan "Saran dari pemeriksa" terpisah, tetapi board P12 (ditarik ulang 10 Des) masih kartu gabungan "Butuh penanganan dari Anda" berisi Tenggat, Sebelum ajukan penutupan, dan Saran. FR-INS-272 hanya mengatur mobile. Detail PIC dibiarkan gabungan (= board); di Tangani insiden Saran sudah kartu sendiri (= board P14). Perlu keputusan mana yang berlaku untuk Detail desktop.
2. **P5 batas pemeriksaan** 1 jam (prototype) vs sehari (board). Logika tidak diubah; hanya format label "Lewat {n} hari kerja".
3. **D-5 "Buat laporan" untuk penyetuju.** Board V11 menampilkan tombol untuk Sari, tetapi hak akses prototype (`canCreateReport` = pelapor dan PIC) melarang Pejabat membuat laporan. Aturan "hak akses tidak diubah" menang; tombol tidak ditambahkan.
4. **D-4 kartu "Yang terjadi saat Anda menekan Ajukan" dan "Diperiksa oleh *" di Ringkasan.** Prompt menyebut keduanya di halaman, tetapi board I14 menyembunyikannya (`hidden`, "Dipindah ke modal Ajukan (I14m)"). Diikuti board: isinya ada di modal Ajukan.
5. **D-1 atribusi peta.** Board InsLokasi masih menulis "© OpenStreetMap contributors" di minimap skematik; dibiarkan seperti board.
6. **D-7 teks kartu Tindak lanjut** ("Tindak lanjut · {n} · opsional · Tambah" + kalimat) ada di `features/tindak-lanjut/components/TlCard.tsx`, di luar cakupan agen ini. Di layar Tangani insiden saat ini judulnya "Tindak lanjut" + "Buat tindak lanjut".
7. **D-6 tag "Lewat batas" di header Review.** Board V12 tidak punya tag ini; varian VS5 punya. Dibiarkan (muncul hanya saat lewat batas).

## (c) Board vs PRD

- P4: "Status saat melapor" tidak ada di board I13/I14 tetapi diwajibkan FR-INS-286 → dipertahankan di kartu Penanganan dan Ringkasan.
- "Hasil tindakan sebelumnya" (ADJ2-07, usulan) tidak ada di board P14 terbaru dan tidak punya FR di INS-09 → dihapus.
- FR-INS-281 (Proses hukum = Status + Nomor LP di Data penutupan) tetap; tahap proses hukum di Catatan (board P14) adalah isian terpisah, lihat PD-6.
- Board I13 memakai "Perkiraan kerugian" dalam Rp; prototype tetap (tidak disentuh).
- Board P31 tidak menampilkan kartu Lokasi; prototype tetap menampilkannya di bawah Info laporan (S-35).

## (d) Status

| Butir | Status | Catatan |
|---|---|---|
| D-1 | selesai | kartu Menunggu pemeriksaan, batas WK di minimap |
| D-2 | selesai | desktop + mobile, Ringkasan, validasi |
| D-3 | selesai | |
| D-4 | sebagian | teks Ringkasan + modal; kartu "Yang terjadi…" tetap di modal (board), minimap aside I14 tidak dipindah |
| D-5 | sebagian | subjudul; tombol Buat laporan Pejabat tidak (hak akses) |
| D-6 | selesai | teks dialog; tag Lewat batas dibiarkan |
| D-7 | sebagian | Riwayat sebaris, Tim terlibat di Ringkasan; kartu gabungan tetap (board), teks kartu TL di modul TL |
| D-8 | selesai | tiga bagian, dialog P14v2b/P14v2c, Dampak akhir ringkas, panel kanan |
| D-9 | selesai | |
| D-10 | selesai | |
| P5 | selesai (format label) | logika menunggu PM |
| P8 | selesai | kecuali Asisten WhatsApp (di luar cakupan) |
| E (lebar, subjudul, Menunggu) | selesai | |
