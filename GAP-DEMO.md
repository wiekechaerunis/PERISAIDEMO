# GAP jalur demo 11 Des (rekaman 10 Des, sebelum perubahan)

Rekaman di 1366 × 900: `e2e/out/demo/sebelum-*.png`. Status kolom "Perbaikan" diisi di CHANGELOG-DEMO.md.

| Langkah skrip | Yang rusak / beda | File |
|---|---|---|
| 1 Dashboard SKK | Peta nasional: provinsi putih, 6 wilayah **tidak diwarnai** status WK, tanpa arsir "Belum ada data", tanpa garis batas antarwilayah (mask `reg-*.svg` hanya dipakai untuk hover; `regs` dihitung dari level keparahan dan tidak digambar) | `components/MapStage.tsx` 252–275, `generated/DashboardLogic.ts` (regs) |
| 1 | Kartu wilayah Kantor Pusat dan Jabanusa **saling menimpa**; kartu memakai "insiden · Rp…" dan baris status panjang, bukan "{n} WK · kerugian US$…" | `MapStage.tsx` pills, `DashboardLogic` (pills `wm` pakai `rp()`) |
| 1 | Kontrol peta masih ada "+"; petunjuk "Klik wilayah untuk melihat area insiden di dalamnya" (board: "…status tiap WK di dalamnya") | `MapStage.tsx` 364–398, patch hint di `scripts/dashboard-des3.mjs` |
| 1 | Uang campur: KPI US$, kartu peta / panel Ringkasan / Tabel insiden / tooltip **Rp** | `DashboardLogic` (`rp`), `MapPanel.tsx`, `IncidentDrillTable` |
| 1 | KPI pembanding "vs 1 Jan–3 Des 2025 (203)" (board: "Periode sama 2025: {nilai}") | `ins10View.ts` |
| 1 | Bar filter 5 dropdown melebar sampai terpotong di kanan (board: 3 kontrol) | `FilterBar.tsx` |
| 2 Zoom Sumbagsel → WK → titik → 0013 | Bisa, tetapi titik insiden dibuat dari data dasar dengan isi meminjam insiden contoh lain (cerita, PIC, Tim terlibat tidak cocok dengan judul) | `openIncident.ts` `incidentFromDashboard` |
| 2 Detail 0013 | Keadaan Darurat ada; **Tim terlibat tidak ada** (Dashboard: "Polsek Banyuasin · 6 personel"); "Update berikutnya 28 Okt 20:00" di masa lalu terhadap Dashboard 3 Des | `seedKeadaan.ts`, `ins10.ts bantuanOf` (hash) |
| 3 Legenda / Ringkasan | Panel Ringkasan memuat baris "Kuning sejak …", kerugian Rp | `MapPanel.tsx` 58, 92, 124 |
| 4 Perlu perhatian | INS-DRH-2026-0015, INS-SEN-2026-0017, INS-SEN-2026-0021, INS-BJE-2026-0006 → **"Anda tidak punya akses ke insiden ini."** (baris data dasar; dibuat di store hanya bila diklik lewat `openInc`; URL langsung, reload, dan tautan biasa di Status penanganan/Temuan AI tidak) | `openIncident.ts`, `App.tsx IncidentRoute`, `detailLogic.ts accessOf`, `HandlingStatus.tsx`, `AiFindings.tsx` |
| 4 | "Darurat sejak 28 Okt · 36 hari · belum diperbarui 36 hari", "tidak diperbarui 37 hari" (jam Dashboard 3 Des, jam aplikasi 28 Okt) | `Dashboard.tsx DATA_ASOF`, `clock.ts DEMO_START`, `dashPeriod.ts DASH_NOW`, `workflow.followup.ts TL_NOW` |
| 5 Upaya & mitigasi | "Upaya digagalkan 78 · 29 · 69" dan per wilayah "Sumbagut 0 · 0 · 31" = **angka statis board** (`PRW0`) + selisih store; tidak ada daftar insiden sejumlah itu | `scripts/dashboard-des3.mjs` PRW0, `ins10View.ts` 122–175 |
| 5 | "Personel TNI/Polri 12 · membantu 2 insiden": personel & status surat dari **hash** (`bantuanOf`), bukan dari Tim terlibat insiden | `ins10.ts` 245 |
| 5 | "2 Tindak lanjut pencegahan · 1 berjalan · 1 selesai · 1 lewat tenggat" (lewat tenggat dihitung terpisah, jumlahnya tidak pas) | `ins10.ts tlPencegahan` |
| 5 Detail 0004 | Tim terlibat hanya "PT Garda Nusantara Sejahtera (BUJP)" (Dashboard: Polsek · 6 personel); kepala detail tanpa Keadaan; Kerugian akhir Rp6,8 jt tetapi "Dampak akhir … Kerugian Rp7.500.000"; nama bukti terpotong `kondisi-akhir-terminal-arunika-tangki-.jpg` | `seedDemoDetail.ts closureOf/slug`, `seedClosedStory.ts`, `P22Parts.tsx` 361–370 |
| 5 | Kartu "Hasil penanganan" versi lama (PENYEBAB / YANG MENANGANI / BUKTI huruf kapital), tanpa lapis "Rincian", tanpa tabel "Perubahan dari laporan" | `P22Parts.tsx HandlingResultCard` |
| 6 Andi (KKKS) → "Buat tindak lanjut pencegahan" | Membuka `/tindak-lanjut/baru?insiden=INS-SEN-2026-0035&tujuan=pencegahan` → **"Anda tidak punya akses"** (halaman Tangani menuntut PIC = pengguna; insiden hasil salinan ber-PIC lain) | `TindakLanjutBaruPage.tsx`, `PicHandlingPage.tsx` 75 |
| 6 | Dialog berjudul "Buat tindak lanjut", tombol "Tugaskan" (board TLF1: "Tambah tindak lanjut", "Simpan tindak lanjut") | `AddFollowUpDialog.tsx` 104, 108 |
| 7 | Setelah simpan: kembali ke Detail insiden, bukan tetap di halaman asal; Dashboard kartu TL & banner ikut store (sudah) | `AddTlHost.tsx` |
| 9 `?demo=kosong` | Tidak ada NaN / "–%" (lolos) | — |
| Umum | Tanpa scroll horizontal di Dashboard (lolos), tetapi bar filter terpotong | `FilterBar.tsx` |
