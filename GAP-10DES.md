# GAP-10DES · Inventaris prototype vs PRD 8–10 Des 2026

Langkah 0 prompt "Adjustment perisaidemo ke PRD baru 8–10 Des 2026". Sumber: `docs/prd-10des/` (INS-09, TLJ-01, INS-10, KIN-02 ringkasan). `WA-10des.md` tidak tersedia di artifact (lihat ASSUMPTIONS). Kondisi dicek di branch `demo-e2e-4des` @ 27c0474.

## P0 · Keparahan PTK dan Keadaan (INS-09)

| Butir | Kondisi di prototype sekarang | Yang harus berubah | File |
|---|---|---|---|
| P0-1 model | `Incident`/`IncidentDetail` tanpa keadaan, evakuasi, tumpahan, media, dataBocor, sistemTerganggu, korbanDiLuarKemampuan, kursUsd; ada `skkNotified` (jalur cepat) | Tambah field keadaan* + isian dampak baru; kurs disimpan di insiden | `services/types.ts`, `logic/draft.ts`, `logic/submit.ts` |
| P0-1 saranKeparahan | `suggestSeverity` 4 sumbu internal: operasi menaikkan level (berhenti = Tinggi), luka berat = Tinggi, meninggal = Kritis, Lingkungan pengamanan = Rendah, Data = Sedang; ambang USD dari konfigurasi lama | Tabel F-1 PTK: Keselamatan (1–5), Kerugian USD (<100K…>100M), Reputasi (media 1–5), Lingkungan (tier 1/3/5); operasi dan data tidak menyumbang; alasan "kerugian ± USD 1.156 (di bawah USD 100 ribu)…" | `lib/severity.ts`, `components/step2Data.ts` |
| P0-1 saranKeadaan + U-1 | Tidak ada | `saranKeadaan` (Tabel R-1, cara hitung 1–5), `teksSaranKeadaan` (Tabel U-1), batas lapor 6/24 jam, jadwal update | `lib/severity.ts` (baru: fungsi keadaan) |
| P0-1 tes | `severityChoice.test.ts` memakai aturan lama | `severity.test.ts` contoh INS-09 (SK-160..163, contoh R-1, Rp21,4 jt, operasi 39 jam, korban RS) | `lib/severity.test.ts` |
| P0-2 Yang terdampak | Chip "Lingkungan pengamanan" + Sebaran dampak (Setempat…Internasional) | Chip "Perhatian media" + 6 opsi; teks lama hilang di semua layar | `ImpactAxes.tsx`, `step2Data.ts`, mobile `MobileReportStep2Page.tsx`, detail/ringkasan |
| P0-2 Evakuasi, Tumpahan | Tidak ada | Isian Evakuasi personel; Tumpahan hanya kategori Pencurian minyak, Sabotase, Perusakan material | `ImpactAxes.tsx` + mobile |
| P0-2 Data dan informasi | Satu isian "Seberapa besar data…" (menaikkan level ke Sedang) | Dua isian: Data dicuri atau bocor (hanya dicatat) + Jaringan atau sistem terganggu (pemicu keadaan) | `ImpactAxes.tsx`, `step2Data.ts` |
| P0-2 Korban di luar kemampuan | Tidak ada | Checkbox untuk klinik/berat/meninggal → Krisis; luka berat → Darurat | `ImpactAxes.tsx` |
| P0-2 Keparahan | Kartu SeverityAuto: saran + Pilih level lain + alasan ≥10 (sudah ada) ; alasan "Dari dampak: …" | Alasan F-1; banner SKK berbasis level dihapus | `SeverityAuto.tsx`, `useSeverityChoice.ts` |
| P0-2 Keadaan | Tidak ada | Kartu Keadaan: saran + teks U-1, pilih lain, alasan wajib bila lebih rendah/kosong, jam wajib bila ada keadaan, banner D/K | baru `KeadaanCard.tsx`, step 2 desktop + mobile |
| P0-2 teks bantuan | Durasi dan kerugian sebagian sudah dinamis; status saat melapor, jenis, placeholder Penanganan awal belum | FR-INS-286 a–e, FR-INS-219 | `ReportStep2Page.tsx`, `CategoryFields.tsx`, mobile |
| P0-2 Lapor cepat | Memakai saran keparahan lama | Fungsi hitung yang sama | `lapor-cepat/logic/assistant.ts`, `MobileReportStep4Page.tsx` |
| P0-3 Ringkasan | Keparahan + banner "SKK diberi tahu" (jalur cepat); kartu Lokasi tanpa tag WK | Keparahan, Keadaan, kartu Lokasi + tag "Dalam WK …"/"Di luar cakupan WK"; tanpa teks SKK/jalur cepat | `ReportStep4Page.tsx`, `AjukanModal.tsx`, mobile step 4 |
| P0-3 Pilih lokasi | LocationPicker sudah ada (cek batas WK, tag) | Cek ulang: tanpa peta mini Indonesia & "geser pin"; WK tanpa poligon | `LocationPicker.tsx` |
| P0-4 jalur cepat | `skkNotified` saat Ajukan bila Tinggi/Kritis; SKK melihat insiden Menunggu pemeriksaan via jalur cepat; teks di detail, lonceng, email | Hapus; SKK hanya melihat insiden disetujui (daftar, detail, dashboard, lonceng, URL langsung) | `logic/list.ts`, `NotifBell.tsx`, `workflow.ts`, `detailLogic.ts`, `SkkIncidentPage.tsx`, `WithdrawDialog.tsx` |
| P0-4 notifikasi setujui | Notifikasi SKK berbasis level | Setujui: D/K → lonceng SKK + EI.2; Mendesak → hanya dashboard | `workflow.ts`, `NotifBell.tsx` |
| P0-5 Review | Keparahan resmi bisa diubah dengan alasan (sudah); teks "nilai contoh…" dan riwayat jalur cepat ada | Tambah field Keadaan (pelapor + saran, "Beda dari saran", ubah dengan alasan); hapus teks lama | `review/ReviewDialogs.tsx`, `IncidentReviewPage.tsx`, `mobile/review/*` |
| P0-6 Kartu Keadaan PIC | Tidak ada | Kartu Keadaan + Ubah keadaan (OptionCard) + Akhiri keadaan; Update berikutnya; urutan mobile MP2 | `PicHandlingPage.tsx`, baru `handling/KeadaanCard*.tsx`, `mobile/formB/MobileIncidentDetail.tsx`, `workflow.handling.ts` |
| P0-7 Perbarui dampak | ImpactFields bersama (chip) + alasan; level ikut aturan lama, notifikasi SKK bila naik ke Tinggi | Isian baru (evakuasi, tumpahan, media), tanda Berubah/Sebelumnya; saran keadaan naik → radio Pakai/Tetap; pemicu hilang → info | `handling/ImpactDialogs.tsx`, `workflow.impact.ts` |
| P0-8 Penutupan | Data penutupan 6 isian (sudah: bukti, proses hukum, hasil pengamanan chip, Rapikan); teks SKK berbasis level di Dampak akhir | Keadaan berakhir pada + keterangan (aktif) / baris berakhir; "Keadaan tidak ikut berubah"; baris Keadaan di Perubahan dari laporan dan dialog Tutup; koreksi 6 pilihan | `closure/*`, `ClosureSubmitModal.tsx`, `DampakAkhir.tsx`, `workflow.closure.ts` |
| P0-9 Daftar/filter | Tanpa kolom Keadaan; filter keparahan; URL hanya sebagian | Kolom/tag Keadaan sebelum Keparahan; filter Keadaan; URL `?keadaan=&wk=&periode=` | `IncidentListPage.tsx`, `logic/list.ts`, `components/list/*`, mobile list |
| P0-9 Detail | Tile Kondisi operasi, Korban, Kerugian, Sebaran, Data | Tile Evakuasi, Tumpahan, Perhatian media; Pemicu keadaan; data hanya bila terdampak | `detail/*`, mobile detail |
| P0-9 Baris TL | Baris TL di detail (cek P1) | Uraian, jenis, PIC, tenggat, bukti, status; klik → Detail TL | `detail/*` (lihat P1) |
| P0-10 Email | Katalog memuat EI.2 jalur cepat, EI.3/4/10 | EI.2 Darurat/Krisis; tambah EI.21–23; hapus EI.3/4/10 | `dev/email/data.ts`, `EmailPages.tsx` |
| P0-11 Seed | Keparahan seed memakai level lama (mis. 0005 Tinggi) | Tabel P0-11 (0007/0009 Mendesak, 0005 Rendah dipilih pelapor, 0013/0014 Darurat) | `services/mock/seed*` |

## P1 · Tindak lanjut (TLJ-01 v1.5)

| Butir | Kondisi di prototype sekarang | Yang harus berubah | File |
|---|---|---|---|
| P1-1a Papan | Toggle Tabel/Papan, `TlBoard` (seret kartu), key `perisai-tl-view`, `boardMoves` | Hapus toggle, TlBoard, boardMoves, key localStorage | `TindakLanjutListPage.tsx`, `TlBoard.tsx`, `logic/followups.ts` |
| P1-1b Pintasan | "Milik saya / Semua", tidak diingat | Ditugaskan ke saya (bawaan) · Saya tugaskan · Semua, diingat; SKK tanpa pintasan (sudah) | `TindakLanjutListPage.tsx` |
| P1-1c Strip ringkasan | Tidak ada | Strip KKKS 6 angka / SKK 4 angka (final saja), ikut filter, klik = filter | `TindakLanjutListPage.tsx` |
| P1-1d Filter + URL | Filter di state, tidak di URL; tanpa Asal/Tujuan/Diperiksa sendiri | Filter + cari di URL; Asal (Arahan SKK dua jenis), Tujuan, Diperiksa sendiri | `logic/followups.ts`, `TlFilterPanel.tsx` |
| P1-1e Kolom | Kolom gabung, tanpa label "Perlu Anda …"; 25/50/100 | Kolom FR-TL-14, label "Perlu Anda kerjakan/periksa", 25 baris | `TindakLanjutListPage.tsx` |
| P1-1f SKK daftar | SKK hanya melihat TL final | K1: TL insiden semua status (hanya baca), sumber lain final | `TindakLanjutListPage.tsx`, `visibleFollowUps` |
| P1-1g Excel | Tidak ada | Unduh .xlsx sesuai filter | baru |
| P1-1h Mobile daftar | Tidak ada layar mobile TL | Kartu dikelompokkan < 768 px | `App.tsx`, `src/mobile/` |
| P1-1i State | Teks kosong belum persis U-1 | Teks U-1 #1–4 + deskripsi PR-09 opsi A | `TindakLanjutListPage.tsx` |
| P1-2 DeadlineMarker | Tidak ada komponen; teks "H-n", "lewat n hari kerja" | Satu `DeadlineMarker` dua kepadatan; berhenti saat diajukan; dipakai di kartu TL insiden | `logic/followups.ts`, `TlCard.tsx` |
| P1-3a Dialog | Dialog hanya sumber Insiden; Arahan SKK halaman terpisah | Satu dialog semua sumber manual (layar penuh di mobile) | `AddFollowUpDialog.tsx`, `TlArahanFormPage.tsx` |
| P1-3b Tujuan | Tidak ada | Tujuan Pemulihan/Pencegahan wajib untuk sumber Insiden; prefill dari Dashboard | `types.ts`, `workflow.followup.ts`, dialog |
| P1-3c PIC | Popover statis / select | Combobox nama, jabatan, jumlah TL aktif; pilih diri sendiri → "Diperiksa sendiri" | `AddFollowUpDialog.tsx` |
| P1-3d Tenggat | Hari kerja / hari kalender | Hari kerja / Minggu / Bulan atau tanggal pasti, perkiraan tanggal | `AddFollowUpDialog.tsx` |
| P1-3f Nomor/toast | Nomor TL-SEN-2026-NNNN (sudah sesuai); toast beda | Toast U-1 #5 | `AddTlHost.tsx` |
| P1-4a Detail | Riwayat kartu di kanan | Tab "Detail · Riwayat {n}" di header; Rincian D-03 | `TindakLanjutDetailPage.tsx`, `TlShell.tsx` |
| P1-4c/d/e Pengerjaan | Stepper, Mulai, catatan, unggah bukti tidak mengubah status (sudah), Ajukan, Tarik | Sebagian sudah sesuai; toast U-1, Tarik di header | `FollowUpWorkCard.tsx` |
| P1-4f Diperiksa sendiri | Ajukan langsung Selesai | Tetap lewat Menunggu pemeriksaan (SK-06) | `workflow.followup.ts` |
| P1-4g Pemeriksaan | Kartu Periksa sederhana | Semua isian PIC, bar keputusan menempel, "Dikembalikan sebelumnya" + tag Baru | `TindakLanjutDetailPage.tsx` |
| P1-4i Perpanjangan | Tidak ada | Minta/setujui/tolak/ubah tanggal/gugur; tenggat awal untuk % tepat waktu | `workflow.followup.ts`, types, Detail |
| P1-4j Tepat waktu | `isOnTime` memakai tenggat berlaku | Pakai tenggat awal | `workflow.followup.ts` |
| P1-4k Ambil alih/nonaktif | Tidak ada persona | Catat di ASSUMPTIONS | — |
| P1-5 SKK | Hanya baca untuk TL insiden; non-insiden belum final teks biasa | Tag "Belum diperiksa", StatusPage, kartu Arahan SKK | `TindakLanjutDetailPage.tsx` |
| P1-6 Mobile | Tidak ada | Detail + Pengerjaan mobile wajib | `src/mobile/` |
| P1-7 Tugas/lonceng | `tl-kerjakan`, `tl-verifikasi`; lonceng tanpa TL | Item Perpanjangan tenggat; notifikasi TL | `logic/tasks.ts`, `NotifBell.tsx` |
| Istilah | Teks UI sudah "Menunggu pemeriksaan"/"Periksa"; id internal masih memakai kata lama | Teks UI sudah sesuai; id internal dibiarkan (tidak tampil) | — |

## P2 · Dashboard insiden (INS-10)

| Butir | Kondisi di prototype sekarang | Yang harus berubah | File |
|---|---|---|---|
| Hitung dari store | `syncDashboard` menggabungkan insiden store | sudah sesuai; baris perlu Keadaan | `data/dashboardLive.ts` |
| 6 wilayah | 6 entri, "Pusat" bukan "Kantor Pusat" | Ganti nama; bidang berwarna status terburuk | `data/dashboard.ts`, `DashboardLogic` (patch) |
| Warna status WK | Titik/bidang per level keparahan (ada oranye) | Merah/Kuning/Hijau/Abu dari Keadaan + label; jendela Waspada dari konfigurasi | `DashboardLogic`, `MapStage.tsx`, `MapPanel.tsx` |
| Kepala peta, ▲▼, "sejak" | Tidak ada | FR-ANI-25..27 | `MapPanel.tsx` |
| Bar filter | Jenis, Wilayah, KKKS, Kategori, Level | Jenis · Lokasi bertingkat · Filter (Status WK, Kategori, Level) + chip | `FilterBar.tsx` (generated) |
| Periode | 7 opsi, bawaan Semua waktu | Bawaan Tahun berjalan; "Belum ada pembanding" < 80% hari | `period.ts`, `dashPeriod.ts` |
| KPI | "Tinggi & Kritis" | "Darurat & Krisis" berbasis Keadaan; SKK 5 / KKKS 4 angka | `DashboardLogic` |
| Perlu perhatian | "Perlu tindakan" berbasis level | 4 jenis, maks. 5 baris digulir | `DashboardLogic`, `ActionList.tsx` |
| Upaya & mitigasi | "Prestasi pengamanan" 3 kartu | TL Pencegahan, Personel TNI/Polri, Upaya digagalkan + banner berulang + Buat TL pencegahan | `Prestasi.tsx`, `dashboardLive.ts` |
| Tabel pivot | Baris·Kolom·Nilai, rincikan, jejak, CSV, URL | Hampir sesuai | `IncidentDrillTable.tsx` |
| Klik ke Daftar | Hanya wilayah/level/status | Bawa semua filter + yang diklik | `DashboardLogic` |
| Unduh | PDF lama + Excel statis 6 sheet | PDF 5 hal. + Excel 9/7 sheet dari data terfilter | `AppBar.tsx`, `dc/download.ts`, `laporan/Pdf*.tsx` |
| AI findings | `SHOW_AI_FINDINGS=false` | sudah sesuai | `flags.ts` |

## P3 · Konfigurasi Insiden (KIN-02)

| Butir | Kondisi di prototype sekarang | Yang harus berubah | File |
|---|---|---|---|
| Daftar | 4 baris, deskripsi panjang | 5 baris, satu nilai pendek | `KonfigurasiDaftarPage.tsx` |
| Pemeriksaan laporan masuk | Tidak ada | Halaman baru (batas lapor, pengingat, ganda, foto) | `App.tsx`, pages baru |
| Waktu penanganan | Tenggat insiden hari kalender | Tenggat hari kerja, update keadaan, pengingat, buka kembali, Arahan SKK, Waspada | `TenggatPage.tsx`, `workflow.config.ts` |
| Matriks keparahan | Ambang kerugian USD + versi | Tabel level × aspek, pemicu keadaan inline + ringkasan, kurs teks, V-1 | `MatriksKeparahanPage.tsx` |
| Tab Riwayat | Riwayat di bawah form | Tab Pengaturan · Riwayat {n}, dialog konfirmasi | `ConfigShell.tsx` |
| Admin KKKS | Tidak melihat isi | Hanya baca + banner | `ConfigShell.tsx` |
| Nilai dipakai | Konstanta hardcode: LATE_HOURS, DUP_*, REOPEN_DAYS | Pakai nilai konfigurasi | `late.ts`, `duplicates.ts`, `workflow.closure.ts` |

## P4 · WhatsApp dan Asisten dokumen

| Butir | Kondisi di prototype sekarang | Yang harus berubah | File |
|---|---|---|---|
| K1 nomor organisasi | Ditolak ("Pesan dari nomor sendiri tidak ditangkap.") | Ditangkap, tetap kena Abaikan | `services/mock/waRules.ts` |
| K2 Abaikan | Sudah dicek | sudah sesuai | `waRules.ts` |
| K3 nama pengirim | Label nomor ("Posko") | Nama WhatsApp | `WaSimPanel.tsx` |
| K5 kabar lanjutan | Tidak ada; lampiran pesan tertaut disalin ke Lampiran insiden | Baris "+{n} kabar lanjutan…"; lampiran tidak disalin | `IncidentDetailPage.tsx`, `workflow.wa.ts` |
| K6 pratinjau | Sebagian tab baru | Panel samping | `WaStep3Page.tsx`, `WaDuplicateBanner.tsx` |
| Pagar ganda | Pagar status saja | Pagar Keadaan D/K | `whatsapp/logic/duplicates.ts` |
| Asisten dokumen | Tombol lampiran tanpa handler | PDF/DOCX ≤ 10 MB, maks 3, mock deterministik | `copilot/CopilotPanel.tsx`, `LcStoryPage.tsx` |
