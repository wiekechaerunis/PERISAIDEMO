# GAP-D · Insiden dan Tugas saya (paritas 10 Des 2026)

Kondisi sekarang = sebelum branch `par-d`. Board di `design-ref/project/` (Insiden) dan `design-ref/tl/project/` (Tugas saya).

## D · Insiden

| Butir | Board | Kondisi sekarang | Yang harus berubah | File |
|---|---|---|---|---|
| D-1 | I15, InsLokasi, LK2 | Batas pemeriksaan dan Diperiksa oleh berupa baris di kartu Ringkasan; peta Lokasi tanpa batas WK | Kartu "Menunggu pemeriksaan" (Batas + "Dihitung dari waktu registrasi", Diperiksa oleh, PIC, catatan terkunci); peta dengan batas WK | `pages/IncidentDetailPage.tsx`, `components/detail/WaitingReviewCard.tsx` (baru), `components/detail/SummaryAside.tsx`, `components/detail/LocationCard.tsx` |
| D-2 | I13 | Evakuasi di kartu Dampak; kartu "Keadaan" sebelum Penanganan; "Tindakan awal · opsional"; Tumpahan berlabel "Tumpahan minyak atau gas" | Evakuasi "Ada evakuasi personel?" di Penanganan; kartu "Keadaan saat ini" setelah Penanganan; "Penanganan awal *" wajib (validasi, Ringkasan, mobile); label dan bantuan Tumpahan dari board | `pages/ReportStep2Page.tsx`, `components/ImpactExtras.tsx`, `components/ImpactAxes.tsx`, `components/step2Data.ts`, `pages/ReportStep4Page.tsx`, `src/mobile/formA/MobileReportStep2Page.tsx` |
| D-3 | LC8 / I13b | Petunjuk satu baris "Maks. 10 file…"; tanpa teks keadaan kosong | Dua baris (Foto & dokumen, Video) dan "Belum ada lampiran. Lampiran tidak wajib; …" | `pages/ReportStep3Page.tsx` |
| D-4 | I14, I14m | Kerugian Belum diketahui tanpa keterangan; jenis "Jenis: …"; "Tindakan awal: …"; modal "Isi dan lampiran terkunci…" | "Masih dihitung · diperbarui selama penanganan"; jenis di baris Kategori; "Penanganan awal: …"; modal "Laporan terkunci sampai diperiksa. Bisa dibatalkan selama belum diperiksa." + kalimat SKK per keadaan | `pages/ReportStep4Page.tsx`, `components/AjukanModal.tsx` |
| D-5 | V11 | Subjudul sama untuk semua peran KKKS | Pejabat: "Laporan insiden organisasi Anda"; tombol Buat laporan untuk penyetuju (lihat notes-D, tidak dikerjakan) | `pages/IncidentListPage.tsx` |
| D-6 | V12, V31 | Dialog: "Waktu registrasi tidak berubah saat laporan diajukan ulang." | Kalimat board "Status menjadi Perlu perbaikan. …" | `components/review/ReviewDialogs.tsx` |
| D-7 | P12 | Riwayat hanya di tab Riwayat; Ringkasan PIC tanpa Tim terlibat | Riwayat sebaris di tab Detail; Tim terlibat di Ringkasan; kartu gabungan tetap (board P12 juga gabungan) | `pages/PicHandlingPage.tsx`, `components/handling/parts.tsx` |
| D-8 | P14, P14v2b, P14v2c, P16 | Dua bagian (Catatan, Data penutupan); "Hasil tindakan sebelumnya"; Tim terlibat berupa pilih-banyak di Data penutupan; Dampak akhir selalu terbuka | Tiga bagian ① Catatan (+ proses hukum) ② Tim terlibat (mitra, Minta bantuan aparat, Catat balasan) ③ Data penutupan (Tim terlibat ringkas, Dampak akhir ringkas + Ubah dampak); panel kanan Dampak + kotak keadaan + Saran dari pemeriksa | `pages/PicHandlingPage.tsx`, `components/handling/TeamSection.tsx` (baru), `logic/team.ts` (baru), `components/handling/ClosureForm.tsx`, `components/handling/DampakAkhir.tsx`, `components/handling/parts.tsx`, `src/services/types.ts`, `src/styles/features/closure.css` |
| D-9 | P31 | Tanpa tag Dieskalasi; eskalasi otomatis memakai "Langkah berikutnya"; tanpa kartu Tim terlibat | Tag Dieskalasi; kartu "Diminta arahan dari Anda" (otomatis: alasan eskalasi); Tim terlibat; Info laporan | `pages/SkkIncidentPage.tsx`, `components/handling/TeamSection.tsx` |
| D-10 | V13 | Klasifikasi tanpa baris jenis; "Saran sistem" di samping keparahan; bantuan "Bawaan X: n hari kerja (…)" | "Tidak ada jenis untuk kategori ini"; hapus "Saran sistem"; bantuan "Bawaan X dari konfigurasi (tgl)." | `components/review/ReviewDialogs.tsx` |
| P5 | V11, I15 | "Lewat 2 hari" (hari kalender) | "Lewat {n} hari kerja" bila ≥ 1 hari kerja, logika batas tetap | `logic/list.ts`, `components/detail/WaitingReviewCard.tsx` |
| P8 | I13 dll. | Tombol Rekam suara di Asisten desktop dan mobile | Disembunyikan | `copilot/CopilotPanel.tsx`, `src/mobile/formA/AiSheet.tsx`, `src/mobile/formA/MobileReportStep1Page.tsx` |

## E · Tugas saya

| Butir | Board | Kondisi sekarang | Yang harus berubah | File |
|---|---|---|---|---|
| E-1 lebar tabel (X-2) | K11, K12 | Kolom Tugas `nowrap`, tabel melebar 96 px, kolom Aksi terpotong | Kolom Tugas membungkus; tabel di dalam kartu | `pages/TasksPage.tsx` |
| E-2 subjudul | K11, K12 | Satu subjudul untuk semua peran | Pejabat: "Pengajuan dan tugas dari semua modul yang menunggu Anda."; peran lain: "Pengajuan dari semua modul yang menunggu keputusan, pemeriksaan, atau tinjauan Anda." | `pages/TasksPage.tsx` |
| E-3 kolom Menunggu | TLK5 | Tidak ada | Kolom "Menunggu" ({n} hari kerja, "Hari ini" bila 0; tebal kuning bila lama) | `pages/TasksPage.tsx` |
