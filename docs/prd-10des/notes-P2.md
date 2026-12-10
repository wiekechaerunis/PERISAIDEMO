# Catatan P2 · Dashboard insiden (INS-10 v1.2)

Branch `p2-ins10`. Bahan untuk digabung agen utama ke ASSUMPTIONS.md, CHANGELOG.md, dan TRACEABILITY.md (file itu sengaja tidak disentuh di branch ini).

## (a) Baris asumsi (ganti `P2-An` dengan nomor berikutnya di ASSUMPTIONS.md)

| ID | Topik | Keputusan |
|---|---|---|
| P2-A1 | "Hari ini" dashboard | Status WK, jendela Waspada, ▲▼ 30 hari, dan "Data per" memakai 3 Des 2026 08.00 WIB (akhir data dasar), atau jam demo bila sudah lewat. Jam demo data contoh (28 Okt) lebih awal dari data dasar Jan–Nov, jadi tidak dipakai langsung. |
| P2-A2 | Satu WK = satu baris area dashboard (A0) | Tiap area dashboard punya satu WK; 6 WK tanpa laporan (WKX) dihitung "Belum ada data" untuk SKK. Pamalu tidak punya WK di data contoh → wilayah abu-abu. |
| P2-A3 | Warna status tidak ikut filter periode/kategori/level | Warna adalah keadaan saat ini (W-1); hanya filter Status WK, KKKS, dan zoom yang membatasi WK yang tampil. Angka lain ikut semua filter. |
| P2-A4 | Riwayat warna (FR-ANI-27) | Tanpa snapshot harian: "{warna} sejak" dihitung dari data (mulai keadaan, tenggat terlewat, kejadian pertama dalam jendela, atau hari ke-N+1 setelah kejadian terakhir untuk Hijau). Strip 30 hari belum dibuat. |
| P2-A5 | TL Pencegahan "berjalan atau selesai" | Semua status kecuali Dibatalkan dihitung ada, supaya banner hilang setelah TL dibuat dari tombol "Buat tindak lanjut pencegahan" (TL baru berstatus Belum dimulai). |
| P2-A6 | Personel TNI/Polri dan surat bantuan | Isian jumlah personel dan status surat belum ada di laporan; dipakai contoh deterministik per nomor insiden dari isian Ditangani oleh (TNI/Polri). |
| P2-A7 | Aset tertaut untuk insiden berulang | Lapisan aset (PRF-02) dilewati. Baris data dasar diberi aset contoh (Jalur pipa DH km 12 · WK Deli Hilir, Sumur ADR-07 · WK Andalas Darat, `ASET_CONTOH`); insiden store tanpa aset memakai titik ≤ 500 m. Radius 500 m dan jendela 90 hari masih konstanta (belum ada isian di Konfigurasi). |
| P2-A8 | "Tidak diperbarui" | Hanya insiden store (data dasar tidak punya waktu update): batas = interval update keadaan di Konfigurasi (Mendesak/Darurat 12 jam, Krisis 6 jam) atau pengingat PIC (3 hari) bila tanpa keadaan. |
| P2-A9 | Ringkasan hal. 1 PDF | Versi otomatis berbasis aturan FR-ANI-75 (tanpa AI), berlabel "Ringkasan otomatis dari angka di laporan ini". Ambang (10/15/40/50 poin) masih konstanta. |
| P2-A10 | KPI vs K7 | Baris KPI mengikuti FR-ANI-50 (SKK 5, KKKS 4). "Darurat & Krisis" (pengganti "Tinggi & Kritis") tampil sebagai angka yang bisa diklik di kartu Status penanganan, kolom Tabel insiden, dan PDF; kliknya membuka Daftar `keadaan=darurat,krisis&status=dalam-penanganan,minta-ditutup` + filter dashboard. |
| P2-A11 | Kerugian (USD) | Hanya KPI yang dikonversi (kurs Konfigurasi). Panel, Tabel insiden, PDF tabel wilayah tetap Rupiah juta. |
| P2-A12 | PDF mengikuti filter | Unduh PDF menyimpan snapshot tampilan ke localStorage lalu membuka `/laporan?cakupan=1` (5 halaman sederhana dari snapshot). `/laporan` tanpa parameter tetap menampilkan contoh board (teks "Diunduh oleh" dibuang, K7). Jejak Audit unduhan tidak dicatat (tanpa backend). |
| P2-A13 | Daftar insiden ≠ angka dashboard | Data dasar dashboard (±240 insiden) tidak ada di store Daftar insiden, jadi jumlah baris Daftar hanya sama untuk insiden store (mis. Darurat & Krisis). |
| P2-A14 | Periode | Bawaan Tahun berjalan (tanpa parameter URL); Semua waktu disimpan sebagai `?periode=semua`. Pilihan periode belum diganti ke 7 opsi PRD (Semester berjalan, 12 bulan terakhir, Tahun lalu belum ada); "Belum ada pembanding" hanya di mode kosong. |

## (b) Changelog

- Warna status WK dari Keadaan (Tabel W-1): Merah Krisis/Darurat, Kuning Waspada (Mendesak aktif, lewat tenggat, kejadian/kerawanan baru dalam N hari dari Konfigurasi "Jendela status Waspada"), Hijau Normal, Abu-abu Belum ada data; selalu berlabel; kartu wilayah = status terburuk + "n WK: …" + ▲▼ 30 hari; lingkaran angka per WK di zoom wilayah berwarna status; panel Ringkasan menulis "{warna} sejak {tgl} · n hari".
- Kepala peta "Status WK: n Krisis/Darurat · n Waspada · n Normal · n Belum ada data" untuk cakupan yang dilihat; filter Status WK (dropdown + chip).
- 6 wilayah Tabel P-1, "Pusat" → "Kantor Pusat"; `?zoom=` menerima kls dan pml.
- KPI SKK 5 (Insiden, Kerawanan, Kerugian (USD), Upaya digagalkan, KKKS mengirim laporan), KKKS 4; angka bisa diklik ke Daftar.
- K7: "Tinggi & Kritis" → "Darurat & Krisis" (keadaan aktif) di logika dashboard, Tabel insiden (kolom, popover, CSV), PDF statis, analitik lama.
- Perlu perhatian: 4 jenis berurutan, maks. 5 per jenis + "dan n lainnya", kartu digulir; klik insiden → Detail, "lainnya" → Daftar tersaring, berulang → Upaya & mitigasi.
- Upaya & mitigasi (pengganti Prestasi pengamanan): TL Pencegahan (isian Tujuan P1), Personel TNI/Polri, Upaya digagalkan; rincian maks. 5; per wilayah; banner insiden berulang tanpa pencegahan dengan "Lihat insidennya" dan (KKKS) "Buat tindak lanjut pencegahan" → `/tindak-lanjut/baru?insiden=…&tujuan=pencegahan`.
- Semua tautan ke Daftar insiden membawa periode, WK sesuai zoom/KKKS/Status WK, kategori, level + hal yang diklik (FR-ANI-99); tautan Tabel insiden memakai parameter Daftar yang baru.
- Unduh: Excel 9 sheet (SKK) / 7 sheet (KKKS) dari data terfilter dan zoom; PDF 5 halaman dari snapshot yang sama; tanpa nama pengunduh; menu menulis "Mengikuti filter aktif: …".
- "Data per {tanggal jam} WIB" di subjudul; periode bawaan Tahun berjalan; catatan kaki tanpa kata "demo"; label "Dibuat AI" dihapus dari penanda tren.
- Generator: `scripts/dashboard-ins10.mjs` (patch logika, impor, komponen tulisan tangan ActionList/Prestasi/KpiRow/HandlingStatus, patch PDF), didaftarkan di `scripts/dc-to-tsx.mjs`.

## (c) Selisih PRD vs board

- Board Dashboard `kpi5` tidak memuat "Darurat & Krisis", sedangkan prompt K7 meminta penggantian "di mana pun" (lihat P2-A10).
- Board Dashboard: lingkaran angka per lokasi berwarna status, tetapi titik insiden di zoom WK tetap warna level (FR-ANI-90); legenda FR-ANI-93 menyebut merah–kuning–hijau hanya untuk status WK. Prototype mengikuti FR-ANI-90.
- FR-ANI-96 tombol SKK "Buka insiden terbaru" vs prompt P2 "Buat tindak lanjut pencegahan": prototype memakai FR (SKK hanya membuka, KKKS membuat).
- Board `STW` dan contoh "sejak" adalah angka tetap; prototype menghitungnya dari data (P2-A4).
- FR-ANI-44: radius/jendela "diatur di Konfigurasi", tetapi KIN-02 belum punya isiannya.

## (d) Selesai / sebagian / dilewati

| Butir | Status | Catatan |
|---|---|---|
| Warna status WK W-1, wilayah terburuk, jumlah per status, sejak, ▲▼ | Selesai | strip 30 hari belum |
| 0013 Merah + teratas di Perlu perhatian; akhiri keadaan → turun tanpa reload | Selesai | e2e |
| Jendela Waspada dari Konfigurasi (30 → 14) | Selesai | e2e (WK Sengkang) |
| K7 Darurat & Krisis + klik ke Daftar | Selesai | |
| 6 wilayah, Kantor Pusat, zoom 6 kunci | Selesai | |
| Perlu perhatian 4 jenis, maks. 5 + gulir | Selesai | |
| Upaya & mitigasi 3 kartu + banner + Buat TL pencegahan | Selesai | personel/surat contoh (P2-A6) |
| Mode kosong tanpa NaN/Infinity/–%, WK abu-abu | Selesai | |
| Isolasi KKKS (halaman, Excel, PDF) | Selesai | |
| Unduh Excel 9/7 sheet, PDF 5 hal. ikut filter/zoom | Selesai | PDF sederhana, chart Excel (FR-ANI-81) belum |
| Bar filter 3 kontrol (Jenis · Lokasi bertingkat · panel Filter) | Sebagian | dropdown lama + Status WK; Lokasi bertingkat dan panel belum |
| Periode 7 opsi PRD, Belum ada pembanding < 80% | Sebagian | bawaan Tahun berjalan saja (P2-A14) |
| Kategori 10 + Lainnya | Sebagian | di PDF/Excel; kartu dashboard tetap 6 teratas |
| Tren penanda ① tanpa AI | Sebagian | label AI dihapus; aturan ≥ 3 dan ≥ 25% belum |
| Lapisan aset FR-ANI-60/61 | Dilewati | bergantung PRF-02 |
| Temuan AI | Tetap tersembunyi | `SHOW_AI_FINDINGS=false` |

## (e) Catatan teknis

- Worktree ini ter-checkout dengan CRLF (`core.autocrlf=true`); generator `scripts/dc-to-tsx.mjs` hanya cocok dengan LF (regex `\n`). Sebelum menjalankan generator, ubah `design/dashboard/*.dc.html` dan `scripts/*` ke LF (isi Git tidak berubah).
- 3 uji unit gagal sejak sebelum P2 (bukan bagian dashboard): `kerawanan.test.tsx` KD3, `mobile/lists/lists.test.tsx` SKK tanpa FAB, `workflow.kerawanan.test.ts` Naikkan Tinggi. Tidak diubah di branch ini.
