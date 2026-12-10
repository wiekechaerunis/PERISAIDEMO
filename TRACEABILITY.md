# Traceability (rute → board)

Daftar lengkap seluruh board ada di `/dev/boards` (dibaca dari `src/dev/canvas.json`; peta rute di `src/dev/routes.ts`).

| Rute | Board | FR | Status |
|---|---|---|---|
| `/insiden` | Main, Main-Filter | FR-INS-14, 15 | Fase 1: Pelapor mendekati 1:1 (pintasan, filter, chip, tabel) |
| `/insiden` (Pejabat/PIC/SKK) | V11, P11, P21, I31 | FR-INS-15, 53 | Parsial: kolom dan pintasan masih generik |
| `/insiden?tab=kerawanan` | Kerawanan | K-1 | Parsial: tabel sementara |
| Shell | Sidebar | | Sidebar, AppBar, tab; mobile belum |
| `/insiden/baru/temuan` | I12, S16, Copilot I12e/o/p/r | FR-LK-25, FR-INS-01, 60–65 | Fase 2: 1:1 struktur; pemilih lokasi kini peta. Wawancara Copilot: A56-A61 |
| `/insiden/baru/kejadian` | I13, I13r | FR-INS-01–06 | Fase 2: belum dicek visual terhadap board; selisih S01 (stepper `warn`) |
| `/insiden/baru/lampiran` | I13b | INS-01 | Fase 2: tanpa upload sungguhan |
| `/insiden/baru/ringkasan` | I14, I14s, S01, S05, S06 | FR-INS-09 | Fase 2: Ajukan membuat insiden di store |
| `/insiden/baru/detail` | S16b | usulan K-1 | Fase 2: kerawanan langsung tercatat |
| `/insiden/:no` | I15, I23, I32, V14, S12, S07 | FR-INS-16, 17, 10 | Fase 3: detail dari store; belum dicek visual |
| `/insiden/:no/review` | V12 + varian, V13/V13g, V21/V22, V31–V34, VS1–VS5 | FR-INS-21–28 | Fase 3: Setujui/Revisi/Batalkan/Gabung/Jadikan kerawanan/Terbatas jalan; V12b tanpa rute sendiri |
| `/tugas` | V10, P10, P20, T4, T4b | FR-INS-20, 44, 54 | Fase 3: tindak lanjut sudah ada (fase 6) |
| `/insiden/:no` (PIC), `/insiden/:no/tangani` | P12, P12g/h, P14, P15, P16, P17, PS1–PS6, PS9, PS11 | FR-INS-43–46, 53 | Fase 4: catatan, eskalasi, data penutupan, Ajukan penutupan jalan; belum dicek visual |
| `/insiden/:no` (Pejabat, status berjalan) | P22/c/g/k, P23–P29, P33, P34, PS5, PS7, PS8, PS10 | FR-INS-51, 55–57, 59 | Fase 4: Tutup, Kembalikan, Ganti PIC, Ubah tenggat, Buka kembali jalan |
| `/insiden/:no` (SKK, status berjalan) | P31, P32, P35, P36 | FR-INS-59 | Fase 4: Beri arahan jalan; P36 lewat `?persetujuan=skk` |
| `/kerawanan/:no` | KD1–KD6, S16b | usulan K-1, K-2 | Fase 5: Naikkan (berdampak), Ajukan jadi insiden, Tambah perkembangan jalan; belum dicek visual |
| `/kerawanan/ringkasan` | EK1 | usulan 18 Nov | Fase 5: ringkasan harian (data board) |
| `/tindak-lanjut`, `/tindak-lanjut/:no`, `/tindak-lanjut/baru` | T1, T1b, T3, T3b, T4, T4b, T5–T9 | FR-INS-120..123 | Fase 6: tambah, ajukan selesai, verifikasi, kembalikan, batal karena gabung jalan; daftar tanpa board (tabel minimal) |
| `/konfigurasi`, `/konfigurasi/matriks-keparahan`, `/konfigurasi/tenggat` | CFG-Daftar, CFG-MatriksKeparahan, CFG-Tenggat | FR-CFG-08 | Fase 8: simpan nyata, riwayat, memengaruhi tenggat dan saran keparahan; belum dicek visual |
| Mobile `/insiden` | M1, M12, MP1, MV1, MK1, MS08–MS12 | FR-INS-14, 15, RS-1 | Mobile: `src/mobile/lists` |
| Mobile `/insiden/baru/*` | M2a, M2, M3, M4, M7, M7s, MA1–MA7, MS01–MS07, MS13–MS17 | FR-INS-60–65, 85, 86 | Mobile: `src/mobile/formA`, `formB`; M5 ganda hanya `?state=ganda` |
| Mobile `/insiden/:no` | M6, M8, M11, MS12, MP2–MP6 | FR-INS-16, 43–46, 51, 55 | Mobile: pengarah `src/mobile/registry/incident.tsx` → `formB/MobileIncidentDetail` atau `handling/MobileHandlingDetail` |
| Mobile `/insiden/:no/review` | MV2, MV2m, MV3–MV6 | FR-INS-21–26 | Mobile: `src/mobile/review` |
| `/dev/email`, `/dev/email/:id` | EmailKatalog, Email, EI1–EI18 (tanpa EI9), EK1 | INS-03 Tabel N-1 | Pratinjau saja, tidak dikirim; data contoh board |
| `/insiden/wa`, `/insiden/wa/{temuan,kejadian,lampiran,ringkasan}`, `/insiden/wa/pesan/:id`, `/insiden/wa/tautan/:no`, `/insiden/wa/:no` | I20, I21, I21b, I22, I22b, I23, I24, I25, IF2 | FR-INS-11, 12, 13, W-2 | Alur WA jalan: draf dari pesan, ganda, tautkan/lepas; kotak masuk `/insiden/wa` tanpa board |
| Mobile WA | M9, M10, M11, MS04 | FR-INS-12 | `src/mobile/whatsapp` (langkah 3–4 memakai desktop) |
- 2026-11-19: istilah Pemeriksaan/Disetujui, tenggat hari kerja (workdays.ts), persona Koordinator Security, Diperiksa sendiri (lihat ASSUMPTIONS A69–A73).


## INS-08 Lapor cepat (1 Des 2026)

Cara memunculkan state: panel **Demo** (tombol kiri bawah di layar Lapor cepat dan Ringkasan draf Lapor cepat) berisi toggle Offline, AI tidak tersedia, Ajukan gagal, Simpan draf gagal, Unggahan gagal, Reset panduan, Isi media contoh. Screenshot di `screenshots/lapor-cepat/` (`node e2e/lapor-cepat.e2e.mjs`).

| Board | Rute | Cara memunculkan state | FR |
|---|---|---|---|
| LC0 | `/insiden` (mobile) | FAB Buat laporan → sheet; Lapor cepat terpilih bawaan | FR-INS-180 |
| LC0a, LC0b, LC0c | `/insiden/lapor-cepat/panduan/1..3` | Lanjut di sheet saat panduan belum dilihat akun ini (Reset panduan di Demo) atau "?" di kamera | FR-INS-193 |
| LC1 | `/insiden/lapor-cepat/kamera` | Kamera sungguhan (izinkan kamera); ketuk = foto, tahan ≥ 0,5 dtk = video. Demo › Kamera contoh untuk media contoh bermetadata | FR-INS-180, 181, 183 |
| LC1b | `/insiden/lapor-cepat/kamera?izin=ditolak` | Query | FR-INS-181 |
| LC1c | kamera | Rekam atau pilih video dari Galeri: pil "Video dikompres sebelum diunggah · n%" | FR-INS-170 |
| LC1g | kamera | Demo › Unggahan gagal, lalu potret; ketuk thumbnail = Coba lagi | FR-INS-183 |
| LC1k | kamera | Tutup (×) saat ada media atau cerita | FR-INS-191 |
| LC1m | kamera | 10 file (Demo › Isi media contoh + potret) | FR-INS-181 |
| LC1p | kamera | Ketuk thumbnail foto; geser atau ketuk thumbnail bawah | FR-INS-181 |
| LC1q | kamera | Galeri memilih lebih dari sisa kuota | FR-INS-181 |
| LC1r | kamera | Tahan tombol potret (penghitung durasi) | FR-INS-171 |
| LC1u | kamera | Ketuk thumbnail video contoh | FR-INS-172 |
| LC1v | kamera | 3 video, lalu tahan lagi | FR-INS-170, 181 |
| LC1w | kamera | Demo › Offline, lalu potret; matikan Offline = diulang otomatis | FR-INS-183 |
| LC1x | kamera | Demo › Isi media contoh (VID_2047.mp4 12,4 MB setelah kompres) | FR-INS-170 |
| LC2 | `/insiden/lapor-cepat/cerita` | Kirim cerita; waktu/lokasi dari foto bertanda "dari foto"; pertanyaan dengan chip | FR-INS-184, 185, 186 |
| LC2b | cerita | Demo › AI tidak tersedia, lalu kirim cerita | FR-INS-192 |
| LC2c | cerita | Setelah isian wajib terjawab, bila ada media tanpa keterangan | FR-INS-195 |
| LC2m | cerita | Tombol ⋯ | FR-INS-188, 190, 193 |
| LC3, LC3b | `/insiden/baru/ringkasan` | Ke ringkasan dari Cerita (draf Lapor cepat); LC3b = semua unggahan selesai | FR-INS-164, 187 |
| LC3g | ringkasan | Lampiran gagal (Demo › Unggahan gagal) | FR-INS-183 |
| LC4 | ringkasan | Demo › Ajukan gagal, lalu Ajukan | FR-INS-189 |
| LC4b | ringkasan | Demo › Ajukan gagal + Simpan draf gagal | FR-INS-189 |
| LC5 | `/insiden/baru/lampiran` (mobile) | Lampiran berisi media contoh | FR-INS-161..164, 170, 175 |
| LC6 | `/insiden/:no/review` (Pejabat Berwenang) | Insiden dari Lapor cepat dengan foto berperingatan | FR-INS-165, 166 |
| LC7 | `/insiden/lapor-cepat/*` di ≥ 768 px | Dialihkan ke `/insiden/baru/temuan?asal=lapor-cepat`; banner bisa ditutup (sesi) | FR-INS-194 |
| LC8 | `/insiden/baru/lampiran` (desktop) | Pilih file video/foto/PDF; panel Asisten PERISAI | FR-INS-164, 170, 174, 175, 196 |

Skenario SK-150..158 diperagakan di `e2e/lapor-cepat.e2e.mjs` (SK-155 dengan rekaman pendek; video 2 menit ≈ 9,6 MB tetap ≤ 10 MB, lihat A99).

## Demo end-to-end Insiden · INS-ADJ2 (4 Des 2026)

| Butir | Rute / berkas | ADJ2 / DL | Bukti |
|---|---|---|---|
| P0-1 Satu sumber data | `/analitik` · `src/data/dashboardLive.ts`, `scripts/dashboard-adj2.mjs` | PRD Dashboard (hanya terverifikasi) | e2e langkah 3–8; `dashPeriod.test.ts`, `tabelDrill.test.ts` |
| P0-2 Periode 1 Jan – 3 Des 2026, Jan–Des | `src/features/dashboard/dashPeriod.ts`, `src/data/dashboardExtra.ts` | – | `dashPeriod.test.ts` |
| P0-3 Jejak insiden demo, badge Baru, Lihat di dashboard | Dashboard (Status penanganan, titik, Insiden di lokasi ini), Detail insiden | [USULAN demo] | e2e langkah 4, 8 |
| P0-4 Notifikasi SKK Tinggi/Kritis | Lonceng (`src/components/layout/NotifBell.tsx`) | DL-261 | e2e langkah 5 |
| P0-5 Kategori dan jenis | `src/features/insiden/logic/kategori.ts` (form web/mobile, LC, WA, Review, filter, konfigurasi, dashboard, seed, mock AI) | ADJ2-01, ADJ2-03 · DL-267 | e2e langkah 10; `lists.test.tsx`, `logic.test.ts` |
| P0-6 Asisten PERISAI | semua teks tampil | DL-245 | e2e: tidak ada "Copilot" |
| P1-1 Dilaporkan oleh | `/insiden/baru/temuan`, Ringkasan, Review, Detail | ADJ2-02 · DL-268 | e2e langkah 2, 4 |
| P1-2 Deskripsi Kerawanan | form web, mobile, WA langkah 1 | ADJ2-05 · DL-271 | – |
| P1-3 Saran satu per satu | panel Asisten web, sheet AI mobile | ADJ2-06 · DL-272 | e2e langkah 2; `copilotChat.test.tsx` |
| P1-4 Laporan awal 1×24 jam, Status saat melapor, Hasil tindakan sebelumnya, EI19 | langkah 1–2, Ringkasan, Detail (tag + kartu), Daftar, Review, Tangani, `/dev/email/ei19p`, lonceng PIC | ADJ2-07 (usulan) | e2e langkah 2, 6, 9a |
| P1-5 Banner kemungkinan ganda | `/insiden/:no/review` (web dan mobile), Detail tujuan dan sumber | ADJ2-09 · DL-274 | e2e langkah 4, 9b; `review.test.tsx` |
| P1-6 Kronologi AI draf WhatsApp | `/insiden/wa/temuan` | ADJ2-10 · DL-275 | e2e langkah 9c; `whatsapp.test.tsx` |

E2E: `node e2e/demo-e2e.spec.mjs` (dev server di port 5173), screenshot di `e2e/out/`.

## Lanjutan 3 Des 2026 · Prestasi, Data demo, Detail Ditutup

| Butir | Rute / berkas | Board / FR | Bukti |
|---|---|---|---|
| §1 Rincian Prestasi pengamanan | `/analitik` · `scripts/dashboard-des3.html` (PRES), `scripts/dashboard-prestasi-kosong.mjs`, `src/data/dashboardLive.ts` (presItems) | Dashboard 3 Des sore (prOpen, PRL, prSel, .db-prd) | `e2e/prestasi-kosong.e2e.mjs`, screenshot `e2e/out/dashboard-prestasi-*.png` |
| §2 Data demo Data contoh / Mulai kosong | menu peran (Sidebar), `src/services/mock/demoMode.ts`, seed, dashboard | – [USULAN] | `e2e/prestasi-kosong.e2e.mjs`, `e2e/out/demo-kosong-*.png` |
| §3 Detail Ditutup semua peran | `/insiden/:no` (Ditutup) · `src/features/insiden/pages/ClosedIncidentPage.tsx` | P24, P35 · FR-INS-57a · ADJ-19 · B-22/B-23 | `e2e/ditutup-semua-peran.spec.ts`, `e2e/out/ditutup-*.png` |
| §3 Seed Ditutup konsisten | `src/services/mock/seedClosedStory.ts` | T3–T8 | `e2e/ditutup-semua-peran.spec.ts` |
| Revisi D16 Insiden: SKK lihat TL belum final | `/tindak-lanjut/:no` (SKK), `/insiden/:no` Ditutup (SKK) | Keputusan PM 3 Des · TLJ-01, INS-03 | `followup.test.tsx`, `e2e/ditutup-semua-peran.spec.ts` (ditutup-hendra-tl-belum-final.png) |
| Keparahan dipilih pelapor (kartu, alasan, banner SKK) | `/insiden/baru/kejadian` · `SeverityAuto.tsx`, `useSeverityChoice.ts`, `step2Data.ts`, `ins.css` | Keputusan 18 Nov B · ADJ-07 · I13/M2 | `severityChoice.test.ts`, `step2.test.tsx`, `e2e/keparahan-pelapor.spec.ts` |
| Keparahan pelapor di layar lain | Ringkasan, `AjukanModal`, `IncidentSummaryCard` (ReporterSeverityNote), `SummaryAside`, review `parts.tsx`, `ApproveDialog`/`ApproveSheet`, `submit.ts` (Riwayat) | ADJ-19 | `e2e/keparahan-pelapor.spec.ts` (keparahan-ringkasan/-modal-ajukan/-detail/-periksa-pejabat/-setujui-pejabat.png) |
| Asisten menjawab pertanyaan | `copilot/assistantHelp.ts`, `CopilotPanel.tsx`, `useMobileCopilot.ts` | Keputusan 18 Nov B (AI tidak memilih keparahan) | `severityChoice.test.ts`, `e2e/keparahan-pelapor.spec.ts` (keparahan-asisten-pertanyaan.png) |
| Menu peran berkelompok + badge tugas + "Berikutnya" (alat demo) | `Sidebar.tsx` (ProfileMenu), `logic/turn.ts`, `logic/turnFocus.ts`, `ins.css` (.rm-*) | Prompt 3 Des · Tugas saya (V10) | `turn.test.ts`, `e2e/menu-peran.spec.ts` (menu-peran-*.png) |
| Fokus ke judul + tooltip focus-visible | `lib/routeFocus.ts`, `App.tsx`, `InfoTip.tsx`, `TipLayer.tsx`, `ins.css` | – | `e2e/menu-peran.spec.ts` (tooltip-fokus.png) |
| Peta kecil di Ringkasan [USULAN] | `ReportStep4Page.tsx`, `LocationCard.tsx` (MiniMap) | I14 Ringkasan | `e2e/menu-peran.spec.ts` (ringkasan-peta.png) |
| Gladi E1–E5 Tangani dan penutupan | `PicHandlingPage.tsx`, `ClosureSubmitModal.tsx`, `DampakAkhir.tsx`, `ClosureForm.tsx`, `workflow.handling.ts`, `workflow.impact.ts`, `AddTlHost.tsx`, `rapikan.ts` | P16, P16m, MP3m · 19 Nov F-2 · Mino 3 Des · 23 Nov | `pic.test.tsx`, `closureSync.test.ts`, `rapikan.test.ts`, `e2e/gladi-weekly.spec.ts` |
| Gladi F Detail Menunggu penutupan/Ditutup | `P22Parts.tsx` (HandlingResultCard), `IncidentDetailPage.tsx`, `SkkIncidentPage.tsx`, `ClosedIncidentPage.tsx`, `detailLogic.ts` (areaLine) | P17, P22, P24, P35 · FR-INS-57a | `e2e/gladi-weekly.spec.ts`, `e2e/ditutup-semua-peran.spec.ts` |
| Gladi G notifikasi, Tugas saya, label kerugian | `NotifBell.tsx`, `logic/list.ts`, review/mobile parts | DL-261 | `e2e/gladi-weekly.spec.ts` |
| Gladi H dashboard kosong + jam demo | `scripts/dashboard-gladi.mjs`, `dashboardLive.ts`, `clock.ts`, `store.ts`, `workflow.followup.ts`, `SimilarPanel.tsx`, `PejabatHandlingPage.tsx` | Dashboard 3 Des · DL-104/107 | `e2e/gladi-weekly.spec.ts` (gladi-*-dashboard-skk-*.png) |
| Gladi C Asisten, D pratinjau berkas | `interview.ts`, `ReportStep3/4Page.tsx`, `lapor-cepat/media.ts`, `FileViewer.tsx`, `fileUrls.ts` | I12–I14 · D12 | `interview.test.ts`, `copilotChat.test.tsx`, `e2e/gladi-weekly.spec.ts` |
| Asisten Lapor cepat: pengurai bersama, waktu dari cerita, pertanyaan hanya isian kosong, ringkasan isian | `services/mock/ceritaParser.ts`, `lapor-cepat/logic/assistant.ts`, `LcStoryPage.tsx`, `MobileReportStep4Page.tsx`, `RoleSwitcher.tsx` | INS-08 FR-INS-184..186 · LC2 · P0-5 · P1-3 | `ceritaParser.test.ts`, `logic.test.ts`, `e2e/lapor-cepat-asisten.e2e.mjs`, `e2e/lapor-cepat.e2e.mjs` |
