# CHANGELOG 10 Des 2026 · Adjustment perisaidemo ke PRD 8–10 Des

Sumber: INS-09 (v0.5), TLJ-01 (v1.5), INS-10 (v1.2), KIN-02 (v0.1), prompt "Adjustment perisaidemo ke PRD baru 8–10 Des 2026". Inventaris awal: `GAP-10DES.md`. PRD tersimpan di `docs/prd-10des/`. Asumsi: ASSUMPTIONS A173–A217. Belum di-push atau di-deploy.

## P0 · Keparahan PTK dan Keadaan (INS-09) — selesai, sebagian kecil dicatat

- `lib/severity.ts`: `saranKeparahan` (Tabel F-1: Keselamatan & kesehatan, Kerugian USD, Reputasi/Perhatian media, Lingkungan/Tumpahan; level tertinggi; operasi dan Data dan informasi tidak menyumbang; kurs contoh Rp16.000), `saranKeadaan` (Tabel R-1, satu pemicu cukup, Kosong / Belum bisa disarankan), `teksSaranKeadaan` (Tabel U-1 persis), batas lapor 6/24 jam, jadwal update 12/12/6 jam. 17 tes di `severity.test.ts`.
- Model: insiden punya `keadaan`, `keadaanSaran`, `keadaanAlasan`, `keadaanMulai`, `keadaanBerakhir`, `keadaanKeteranganAkhir`, `updateBerikutnya`, `kursUsd`, `batasLaporJam`, `matriksVersi`; detail punya `evakuasi`, `tumpahan`, `sistem`, `korbanLuar`; Perhatian media memakai sumbu lama "ling".
- Form langkah 2 (desktop + mobile): chip Perhatian media + 6 opsi, Evakuasi personel, Tumpahan (Pencurian Minyak/Sabotase/Perusakan Material), dua isian Data dan informasi, checkbox "Di luar kemampuan KKKS menanggulangi", kartu keparahan dengan alasan PTK, kartu Keadaan (saran + U-1, pilih lain, alasan wajib bila lebih rendah/kosong, jam wajib bila ada keadaan), banner hanya Darurat/Krisis, teks bantuan dinamis dan placeholder Penanganan awal dua varian. Lapor cepat memakai fungsi yang sama.
- Ringkasan (desktop + mobile) dan modal Ajukan: Keparahan, Keadaan, isian baru, tag "Dalam WK …"/"Di luar cakupan WK"; tanpa teks jalur cepat/"SKK sudah diberi tahu".
- Jalur cepat dihapus: SKK tidak melihat insiden Menunggu pemeriksaan di daftar, detail (tautan langsung), lonceng, pintasan. Setujui: Darurat/Krisis → lonceng SKK + Riwayat "SKK Migas diberi tahu: keadaan …"; Mendesak hanya dashboard.
- Review Pejabat: field Keadaan (pelapor + saran, "Beda dari saran" + alasan, ubah dengan alasan); teks keparahan memakai alasan PTK.
- Detail PIC (desktop + mobile, urutan MP2): kartu Keadaan (pemicu, Tiap 12/6 jam, Update berikutnya, status SKK), Ubah keadaan (pilihan berdeskripsi, "· saat ini", alasan; naik ke D/K → SKK diberi tahu), Akhiri keadaan ("Keadaan sudah terkendali?", waktu tidak sebelum dimulai/setelah sekarang, keterangan). Catatan penanganan = update keadaan. Lonceng PIC "Perbarui keadaan" bila jadwal lewat. Kartu Keadaan juga tampil (hanya baca) untuk Pejabat dan SKK.
- Perbarui dampak: isian baru 2 kolom, "Berubah"/"Sebelumnya: …" hanya pada isian berubah, saran keadaan naik → "Pakai {X} · SKK langsung diberi tahu" / "Tetap … · alasan wajib", pemicu hilang → info, "Keadaan tidak ikut berubah"; tanpa notifikasi SKK berbasis keparahan.
- Penutupan: keadaan aktif → isian wajib "Keadaan … berakhir pada" (bawaan waktu operasi pulih) + Keterangan, keadaan diakhiri saat penutupan diajukan; sudah berakhir → satu baris. Baris Keadaan di Hasil penanganan dan dialog Tutup.
- Daftar: kolom Keadaan sebelum Keparahan, filter Keadaan (desktop + mobile, di atas Keparahan), filter dari URL (`?keadaan=&keparahan=&status=&kategori=&wk=&q=`), tag Keadaan sebelum Keparahan di mobile; pintasan SKK Darurat & Krisis · Mendesak · Dieskalasi.
- Detail: tile Evakuasi, Tumpahan, Perhatian media; Pemicu keadaan; isian data hanya bila terdampak.
- Email (`/dev/email`): EI.2 "Insiden berkeadaan Darurat", EI.21/22/23 baru, EI.3/4/10 dihapus, tanpa "jalur cepat".
- Data contoh P0-11 (0007/0009 Mendesak, 0005 Rendah dipilih pelapor, 0013/0014 Darurat); store v10.
- Sebagian: tabel "Perubahan dari laporan" khusus (FR-INS-254) diwujudkan sebagai baris di kartu Hasil penanganan; Pilih lokasi tidak diubah (sudah punya tag WK); koreksi data setelah ditutup masih 1 isian (Kerugian final), belum dropdown 6 pilihan (FR-INS-258); FR-INS-283/284 tidak diubah.

## P1 · Tindak lanjut (TLJ-01 v1.5) — selesai, sebagian kecil dicatat

Dikerjakan di branch `p1-tlj01` lalu digabung. Lihat `docs/prd-10des/notes-P1.md` untuk rincian. Ringkas: Papan dihapus; pintasan diingat; strip ringkasan sama dengan baris tabel; filter + cari di URL; kolom FR-TL-14; Unduh Excel (.xlsx tanpa dependensi, `lib/xlsx.ts`); `DeadlineMarker` dua kepadatan ("Terlambat {n} hari", K5); satu dialog Buat tindak lanjut dengan Tujuan; Diperiksa sendiri lewat pemeriksaan; perpanjangan tenggat (tenggat awal dipakai % tepat waktu); detail dengan tab Riwayat; pemeriksaan satu halaman; SKK hanya baca di semua status TL insiden (K1); mobile Detail/Pengerjaan/Pemeriksaan/Perpanjangan; Tugas saya + lonceng TL. Dilewati: ambil alih/PIC nonaktif, pemberi tugas berpindah otomatis.

## P2 · Dashboard insiden (INS-10)

(lihat bagian akhir; dikerjakan di branch `p2-ins10`)

## P3 · Konfigurasi Insiden (KIN-02) — selesai, sebagian kecil dicatat

- Daftar › Insiden = 5 baris dengan satu nilai pendek; Admin KKKS melihat semuanya hanya baca dengan banner "Hanya Admin SKK yang bisa mengubah nilai ini."
- Setiap halaman: tab Pengaturan | Riwayat {n}, satu tombol Simpan (nonaktif bila tak berubah/galat), dialog yang menyebut bagian berubah dan kapan berlaku, toast "Perubahan disimpan. {aturan}.".
- Matriks keparahan: tabel level × aspek (Kerugian USD level 2–5 berformat ribuan, V-1 per isian + bar "n isian perlu diperbaiki"), pemetaan jawaban Keselamatan & kesehatan/Reputasi/Lingkungan bisa dipindah level inline, pemicu keadaan per jawaban dengan ringkasan per keadaan, teks kurs JISDOR, dasar perubahan ≥ 10 karakter, simpan = versi baru, draf terbuka dihitung ulang, insiden yang sudah diajukan tetap.
- Pemeriksaan laporan masuk (baru): batas lapor 6/24 jam, pengingat 1 jam, ganda 1.000 m ±6 jam, foto 6/72 jam/5 km.
- Waktu penanganan (menggantikan Tenggat): tenggat hari kerja Sangat rendah → Kritis (validasi urutan), update keadaan M/D/K, pengingat PIC, PIC grup, buka kembali (dialog menyebut insiden Ditutup yang berubah), sakelar Arahan SKK, jendela Waspada.
- Nilai dipakai: saran keparahan/keadaan, batas lapor ("Dilaporkan > n jam"), jadwal update, tenggat saat Setujui, deteksi ganda WhatsApp, buka kembali, tombol Beri arahan, jendela Waspada (Dashboard).
- Sebagian: Kategori & jenis serta Penyebab & faktor tetap daftar hanya baca.

## P4 · WhatsApp dan Asisten dokumen — P4-1 selesai, P4-2 sebagian (mock)

- K1–K3: pesan dari nomor organisasi ikut ditangkap (tetap kena Abaikan), nama pengirim = nama WhatsApp di simulasi.
- K5: baris "+{n} kabar lanjutan dari WhatsApp · terakhir {waktu}" di kartu Sumber WhatsApp; lampiran pesan tertaut tidak lagi masuk Lampiran insiden.
- K6: pratinjau lampiran di langkah 3 draf WhatsApp memakai panel pratinjau, bukan tab baru.
- Pagar Tautkan kemungkinan ganda: peringatan bila insiden terpilih berkeadaan Darurat/Krisis.
- P4-2 Asisten membaca dokumen (mock, desktop): PDF/DOCX ≤ 10 MB, maks. 3, jadi lampiran, progres baca, saran lewat kartu yang sama, kasus tepi dari nama file; contoh di public/contoh/. Belum: sumber per kartu, nilai berdampingan, Lapor cepat/mobile (A217). WA-10des.md tidak tersedia: hanya teks prompt.
