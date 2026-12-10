// Konfigurasi Insiden KIN-02 + paritas B (10 Des): bar bawah "{n} perubahan belum disimpan", isian disorot + "sebelumnya …",
// dialog "Simpan {n} perubahan?" dengan akibat, versi matriks, Admin KKKS hanya baca, dan daftar Kategori/Penyebab yang dibaca fitur lain.
import { beforeEach, describe, expect, it } from 'vitest';
import { fireEvent, render, screen, within } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { KonfigurasiDaftarPage } from './KonfigurasiDaftarPage';
import { MatriksKeparahanPage } from './MatriksKeparahanPage';
import { WaktuPenangananPage, contohTenggat } from './WaktuPenangananPage';
import { PemeriksaanLaporanPage } from './PemeriksaanLaporanPage';
import { DaftarInsidenPage } from './DaftarInsidenPage';
import { useDemoStore } from '@/services/mock/store';
import { emptyDraft } from '@/features/insiden/logic/draft';
import { suggestedKeadaanOf } from '@/features/insiden/logic/submit';
import { KATEGORI, KATEGORI_NAMES } from '@/features/insiden/logic/kategori';
import { KAT } from '@/features/insiden/components/step2Data';
import { KATEGORI_OPTIONS } from '@/features/insiden/logic/list';
import { CAUSE_OPTS, FACTOR_OPTS } from '@/features/insiden/logic/handling';
import { CAT } from '@/data/dashboard';
import { daftarOf } from '../logic/daftar';
import type { Role } from '@/lib/rbac';

const renderAt = (el: React.ReactNode, url: string) => render(<MemoryRouter initialEntries={[url]}>{el}</MemoryRouter>);
const asRole = (r: Role) => useDemoStore.getState().setRole(r);
const type = (label: string, v: string) => fireEvent.change(screen.getByLabelText(label), { target: { value: v } });
const bar = () => screen.getByRole('region', { name: 'Aksi formulir' });
const simpan = () => fireEvent.click(within(bar()).getByRole('button', { name: 'Simpan' }));
const dialog = () => screen.getByRole('dialog');
const konfirmasi = (name: RegExp | string = /^Simpan/) => fireEvent.click(within(dialog()).getByRole('button', { name }));
const daftar = () => daftarOf(useDemoStore.getState().config);

describe('Konfigurasi Insiden (KIN-02, paritas B)', () => {
  beforeEach(() => {
    localStorage.clear();
    useDemoStore.getState().resetDemo();
    asRole('admin');
  });

  it('Daftar › Insiden: deskripsi dan nilai per baris dari board', () => {
    renderAt(<KonfigurasiDaftarPage />, '/konfigurasi');
    for (const t of ['Matriks keparahan', 'Pemeriksaan laporan masuk', 'Waktu penanganan', 'Kategori & jenis insiden', 'Penyebab & faktor pendukung']) {
      expect(screen.getByText(t)).toBeInTheDocument();
    }
    expect(screen.getByText('Versi 2')).toBeInTheDocument();
    expect(screen.getByText('3 pemeriksaan')).toBeInTheDocument();
    expect(screen.getByText('Tenggat 1–14 hari kerja')).toBeInTheDocument();
    expect(screen.getByText('11 kategori')).toBeInTheDocument();
    expect(screen.getByText('6 penyebab · 6 faktor')).toBeInTheDocument();
    expect(screen.getByText('Pilihan kategori dan jenis di form lapor insiden.')).toBeInTheDocument();
  });

  it('B-1/B-5: tenggat Sedang 7 → 5 disorot, "sebelumnya 7 hari kerja", bar "1 perubahan belum disimpan", dialog dengan akibat', () => {
    const due0002 = useDemoStore.getState().incidents.find((i) => i.no === 'INS-SEN-2026-0002')!.handleDueAt;
    renderAt(<WaktuPenangananPage />, '/konfigurasi/waktu-penanganan');
    expect(within(bar()).getByText('Terakhir diubah Sistem · 8 Des 2026, 09:00 WIB')).toBeInTheDocument();
    expect(within(bar()).getByRole('button', { name: 'Simpan' })).toBeDisabled();
    type('Sedang', '5');
    expect(screen.getByLabelText('Sedang').parentElement).toHaveClass('cf-chg');
    expect(screen.getByText('sebelumnya 7 hari kerja')).toBeInTheDocument();
    expect(screen.getByText('Disetujui 18 Nov → tenggat 25 Nov')).toBeInTheDocument();
    expect(within(bar()).getByText('1 perubahan belum disimpan')).toBeInTheDocument();
    simpan();
    expect(within(dialog()).getByText('Simpan 1 perubahan?')).toBeInTheDocument();
    expect(within(dialog()).getByText('Tenggat Sedang 7 → 5 hari kerja')).toBeInTheDocument();
    expect(within(dialog()).getByText(/^Berlaku untuk insiden yang disetujui setelah disimpan\. \d+ insiden Sedang yang sedang ditangani tetap 7 hari kerja\.$/)).toBeInTheDocument();
    expect(within(dialog()).getByRole('button', { name: 'Periksa lagi' })).toBeInTheDocument();
    konfirmasi();
    expect(useDemoStore.getState().config.deadlines.sedang).toBe(5);
    expect(useDemoStore.getState().incidents.find((i) => i.no === 'INS-SEN-2026-0002')!.handleDueAt).toBe(due0002);
    expect(screen.getByRole('status')).toHaveTextContent('Perubahan disimpan. Tenggat berlaku untuk insiden baru.');
    expect(screen.getAllByText(/Tenggat Sedang 7 → 5 hari kerja/).length).toBeGreaterThan(0);
  });

  it('contoh tenggat mengikuti hari kerja dari 18 Nov', () => {
    expect(contohTenggat(14)).toBe('Disetujui 18 Nov → tenggat 8 Des');
    expect(contohTenggat(7)).toBe('Disetujui 18 Nov → tenggat 27 Nov');
    expect(contohTenggat(1)).toBe('Disetujui 18 Nov → tenggat 19 Nov');
  });

  it('V-1 tenggat: level lebih tinggi tidak boleh lebih lama; bar menyebut jumlah galat', () => {
    renderAt(<WaktuPenangananPage />, '/konfigurasi/waktu-penanganan');
    type('Kritis', '5');
    expect(screen.getByText('Tenggat Kritis tidak boleh lebih lama dari Tinggi.')).toBeInTheDocument();
    expect(within(bar()).getByText('1 isian perlu diperbaiki sebelum disimpan')).toBeInTheDocument();
    expect(within(bar()).getByRole('button', { name: 'Simpan' })).toBeDisabled();
  });

  it('SK-22: buka kembali 30 → 14; dialog menyebut insiden yang tidak bisa dibuka kembali lagi; Jendela Waspada di kartu Setelah ditutup', () => {
    renderAt(<WaktuPenangananPage />, '/konfigurasi/waktu-penanganan');
    expect(screen.getByText('Jendela status Waspada')).toBeInTheDocument();
    type('Batas buka kembali', '14');
    simpan();
    expect(within(dialog()).getByText(/^Berlaku langsung\. \d+ insiden yang ditutup 15–30 hari lalu tidak bisa dibuka kembali lagi\.$/)).toBeInTheDocument();
    konfirmasi();
    expect(useDemoStore.getState().config.penanganan?.bukaKembaliHari).toBe(14);
  });

  it('Pemeriksaan laporan masuk: isian di luar 1–168 jam ditolak; Riwayat perubahan di bawah kartu terakhir', () => {
    renderAt(<PemeriksaanLaporanPage />, '/konfigurasi/pemeriksaan-laporan');
    expect(screen.getByText('Riwayat perubahan')).toBeInTheDocument();
    type('Tanpa keadaan', '200');
    expect(screen.getByText('Isi 1–168 jam.')).toBeInTheDocument();
    type('Tanpa keadaan', '36');
    expect(screen.getByText('sebelumnya 24 jam')).toBeInTheDocument();
    simpan();
    expect(within(dialog()).getByText('Batas lapor tanpa keadaan 24 → 36 jam')).toBeInTheDocument();
    expect(within(dialog()).getByText(/Tanda berubah menjadi "Dilaporkan > 36 jam"; laporan lama tidak diubah\./)).toBeInTheDocument();
    konfirmasi();
    expect(useDemoStore.getState().config.waktuKeadaan?.batasLaporTanpa).toBe(36);
    expect(screen.getByRole('status')).toHaveTextContent('Perubahan disimpan. Berlaku untuk laporan yang diajukan setelah ini.');
  });

  it('B-3: ubah batas Kerugian level 2 → dialog "Simpan sebagai versi 3?", dasar wajib, versi baru, insiden diajukan tetap', () => {
    const before = useDemoStore.getState().incidents.find((i) => i.no === 'INS-SEN-2026-0007')!.severity;
    renderAt(<MatriksKeparahanPage />, '/konfigurasi/matriks-keparahan');
    expect(screen.getByText('Ambang keparahan per aspek')).toBeInTheDocument();
    expect(screen.getByText('Krisis: 7 jawaban')).toBeInTheDocument();
    type('Batas bawah kerugian level 2', '150000');
    expect((screen.getByLabelText('Batas bawah kerugian level 2') as HTMLInputElement).value).toBe('150.000');
    expect(screen.getByText('sebelumnya ≥ US$ 100.000')).toBeInTheDocument();
    simpan();
    expect(within(dialog()).getByText('Simpan sebagai versi 3?')).toBeInTheDocument();
    expect(within(dialog()).getByText('Kerugian aset level 2 mulai US$100.000 → US$150.000')).toBeInTheDocument();
    expect(within(dialog()).getByText('Kerugian US$100.000–149.999 menjadi Sangat rendah.')).toBeInTheDocument();
    expect(within(dialog()).getByText(/draf yang belum diajukan dihitung ulang dengan versi 3\. Insiden yang sudah diajukan tetap memakai versi 2\./)).toBeInTheDocument();
    konfirmasi('Simpan versi 3');
    expect(within(dialog()).getByRole('alert')).toHaveTextContent('Tulis dasar perubahan (min. 10 karakter).');
    type('Dasar perubahan', 'Revisi pedoman pengamanan butir 4');
    konfirmasi('Simpan versi 3');
    const c = useDemoStore.getState().config;
    expect(c.lossThresholdsUsd.rendah).toBe(150_000);
    expect(c.history![0]).toMatchObject({ key: 'matriks', version: 3, basis: 'Revisi pedoman pengamanan butir 4' });
    expect(useDemoStore.getState().incidents.find((i) => i.no === 'INS-SEN-2026-0007')!.severity).toBe(before);
    expect(screen.getByRole('status')).toHaveTextContent(/^Versi 3 disimpan dan langsung berlaku\./);
    fireEvent.click(screen.getByRole('tab', { name: 'Riwayat' }));
    expect(screen.getByText('Versi 3 · aktif')).toBeInTheDocument();
  });

  it('B-3: sel dropdown per level memetakan jawaban ke level; jawaban tanpa level = galat', () => {
    renderAt(<MatriksKeparahanPage />, '/konfigurasi/matriks-keparahan');
    expect((screen.getByLabelText('Keselamatan & kesehatan level 4') as HTMLSelectElement).value).toBe('meninggal1');
    expect((screen.getByLabelText('Lingkungan level 2') as HTMLSelectElement).value).toBe('');
    // pindahkan "Media nasional" ke level 5: "Media internasional" kehilangan sel
    fireEvent.change(screen.getByLabelText('Reputasi level 5'), { target: { value: 'nasional' } });
    expect(screen.getByText('Reputasi: "Media internasional" belum punya level.')).toBeInTheDocument();
    expect(within(bar()).getByText('1 isian perlu diperbaiki sebelum disimpan')).toBeInTheDocument();
    // tukar: internasional ke level 4 → valid
    fireEvent.change(screen.getByLabelText('Reputasi level 4'), { target: { value: 'internasional' } });
    expect(within(bar()).getByText('2 perubahan belum disimpan')).toBeInTheDocument();
    simpan();
    type('Dasar perubahan', 'Rapat SKK 9 Des 2026');
    konfirmasi('Simpan versi 3');
    expect(useDemoStore.getState().config.aspek!.media.nasional).toBe('kritis');
    expect(useDemoStore.getState().config.aspek!.media.internasional).toBe('tinggi');
  });

  it('V-1: batas level 3 tidak lebih besar dari level 2 → galat di isian', () => {
    renderAt(<MatriksKeparahanPage />, '/konfigurasi/matriks-keparahan');
    type('Batas bawah kerugian level 3', '90.000');
    expect(screen.getByText('Harus lebih besar dari batas level 2 (US$ 100.000).')).toBeInTheDocument();
    expect(within(bar()).getByText('1 isian perlu diperbaiki sebelum disimpan')).toBeInTheDocument();
  });

  it('Pemicu keadaan dipakai fungsi hitung: Berpotensi diliput → tidak memicu', () => {
    const d = { ...emptyDraft(), axes: ['ling' as const], envNote: 'Berpotensi diliput', evakuasi: 'tidak' as const };
    expect(suggestedKeadaanOf(d, useDemoStore.getState().config).keadaan).toBe('mendesak');
    renderAt(<MatriksKeparahanPage />, '/konfigurasi/matriks-keparahan');
    fireEvent.change(screen.getByLabelText('Keadaan untuk Berpotensi diliput'), { target: { value: '' } });
    expect(screen.getByText('Mendesak: 2')).toBeInTheDocument();
    simpan();
    expect(within(dialog()).getByText('Perhatian media "Berpotensi diliput": Mendesak → Tidak memicu')).toBeInTheDocument();
    type('Dasar perubahan', 'Keputusan rapat SKK 9 Des');
    konfirmasi('Simpan versi 3');
    expect(suggestedKeadaanOf(d, useDemoStore.getState().config).status).toBe('kosong');
  });

  it('SK-23: Admin KKKS melihat semua halaman hanya baca dengan banner, tanpa bar Simpan', () => {
    asRole('admin-kkks');
    renderAt(<WaktuPenangananPage />, '/konfigurasi/waktu-penanganan');
    expect(screen.getByText('Hanya Admin SKK yang bisa mengubah nilai ini.')).toBeInTheDocument();
    expect(screen.queryByRole('region', { name: 'Aksi formulir' })).not.toBeInTheDocument();
    expect(screen.queryByLabelText('Kritis')).not.toBeInTheDocument();
    expect(screen.getAllByText('7 hari kerja').length).toBeGreaterThan(0);
  });

  it('peran lain tidak punya akses', () => {
    asRole('pelapor');
    renderAt(<MatriksKeparahanPage />, '/konfigurasi/matriks-keparahan');
    expect(screen.getByText('Anda tidak punya akses ke Konfigurasi Modul.')).toBeInTheDocument();
  });

  it('migrasi v10: konfigurasi lama diganti bawaan PTK', async () => {
    const mig = useDemoStore.persist.getOptions().migrate!;
    const old = { config: { deadlines: { kritis: 1, tinggi: 4, sedang: 7, rendah: 14, 'sangat-rendah': 14 }, lossThresholdsUsd: { rendah: 1, sedang: 2, tinggi: 3, kritis: 4 }, kursIdrPerUsd: 16500 } };
    const out = (await mig(old, 9)) as { config: { lossThresholdsUsd: { rendah: number }; kursIdrPerUsd: number } };
    expect(out.config.lossThresholdsUsd.rendah).toBe(100_000);
    expect(out.config.kursIdrPerUsd).toBe(16_000);
  });
});

describe('B-6 Kategori & jenis insiden', () => {
  beforeEach(() => {
    localStorage.clear();
    useDemoStore.getState().resetDemo();
    asRole('admin');
  });
  const page = () => renderAt(<DaftarInsidenPage kind="kategori" />, '/konfigurasi/kategori-insiden');
  const nameInput = () => within(dialog()).getByRole('textbox');

  it('isi awal board: kode, jumlah dipakai, jenis; form dan filter membaca daftar yang sama', () => {
    page();
    expect(screen.getByText('11 kategori')).toBeInTheDocument();
    expect(screen.getByText('KI03')).toBeInTheDocument();
    expect(screen.getByText('42 insiden')).toBeInTheDocument();
    expect(screen.getByText('Tapping')).toBeInTheDocument();
    expect(KAT).toBe(KATEGORI);
    expect(KATEGORI_OPTIONS).toBe(KATEGORI_NAMES);
    expect(KATEGORI.map((k) => k[1]).at(-1)).toBe('Lainnya');
  });

  it('tambah kategori: galat kosong dan duplikat, lalu tersimpan dengan kode baru dan tampil di form', () => {
    page();
    fireEvent.click(screen.getByRole('button', { name: 'Tambah kategori' }));
    expect(within(dialog()).getByText('KI12')).toBeInTheDocument();
    konfirmasi('Simpan');
    expect(within(dialog()).getByRole('alert')).toHaveTextContent('Nama wajib diisi.');
    fireEvent.change(nameInput(), { target: { value: 'blokade' } });
    konfirmasi('Simpan');
    expect(within(dialog()).getByRole('alert')).toHaveTextContent('Nama ini sudah dipakai di daftar kategori.');
    fireEvent.change(nameInput(), { target: { value: 'Penculikan' } });
    konfirmasi('Simpan');
    expect(daftar().kategori.find((k) => k.code === 'KI12')?.name).toBe('Penculikan');
    // Lainnya tetap terakhir
    expect(daftar().kategori.at(-1)!.name).toBe('Lainnya');
    expect(KATEGORI.map((k) => k[1])).toContain('Penculikan');
    expect(daftar().logKategori[0]).toMatchObject({ t: 'Ditambah', code: 'KI12', obj: 'Penculikan' });
  });

  it('ganti nama: dialog menyebut insiden dan kode; nama baru di form, filter, Analitik, dan data insiden', () => {
    const before = useDemoStore.getState().incidents.filter((i) => i.category === 'Blokade').length;
    page();
    fireEvent.click(screen.getByRole('button', { name: 'Ganti nama Blokade' }));
    expect(within(dialog()).getByText(/Kode KI06 tetap\./)).toBeInTheDocument();
    expect(within(dialog()).getByText('12 insiden')).toBeInTheDocument();
    fireEvent.change(nameInput(), { target: { value: 'Blokade akses' } });
    konfirmasi('Simpan nama');
    expect(daftar().kategori.find((k) => k.code === 'KI06')!.name).toBe('Blokade akses');
    expect(KATEGORI.map((k) => k[1])).toContain('Blokade akses');
    expect(KATEGORI_OPTIONS).toContain('Blokade akses');
    expect(KATEGORI_OPTIONS).not.toContain('Blokade');
    expect((CAT as unknown as [string][]).some((c) => c[0] === 'Blokade akses')).toBe(true);
    expect(useDemoStore.getState().incidents.filter((i) => i.category === 'Blokade akses').length).toBe(before);
    expect(daftar().logKategori[0].t).toBe('Ganti nama: "Blokade" menjadi "Blokade akses" (12 insiden ikut berubah)');
  });

  it('nonaktifkan lewat dialog: hilang dari form, tetap di filter; aktifkan kembali langsung', () => {
    page();
    fireEvent.click(screen.getByRole('switch', { name: 'Status Unjuk Rasa' }));
    expect(within(dialog()).getByText('Nonaktifkan Unjuk Rasa?')).toBeInTheDocument();
    expect(within(dialog()).getByText(/yang sudah diajukan tidak berubah\./)).toBeInTheDocument();
    konfirmasi('Nonaktifkan');
    expect(daftar().kategori.find((k) => k.code === 'KI09')!.active).toBe(false);
    expect(KATEGORI.map((k) => k[1])).not.toContain('Unjuk Rasa');
    expect(KATEGORI_NAMES).toContain('Unjuk Rasa');
    fireEvent.click(screen.getByRole('switch', { name: 'Status Unjuk Rasa' }));
    expect(daftar().kategori.find((k) => k.code === 'KI09')!.active).toBe(true);
  });

  it('hapus hanya untuk yang belum dipakai', () => {
    page();
    expect(screen.queryByRole('button', { name: 'Hapus Pencurian' })).not.toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Hapus Sabotase' }));
    expect(within(dialog()).getByText('Kategori ini belum pernah dipakai. Setelah dihapus, tidak tampil lagi di mana pun.')).toBeInTheDocument();
    konfirmasi('Hapus');
    expect(daftar().kategori.some((k) => k.name === 'Sabotase')).toBe(false);
    expect(KATEGORI_NAMES).not.toContain('Sabotase');
  });

  it('atur urutan: naik/turun, Lainnya selalu terakhir, Simpan urutan', () => {
    page();
    fireEvent.click(screen.getByRole('button', { name: 'Atur urutan' }));
    expect(screen.getByText('Belum ada perubahan urutan')).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Naikkan Lainnya' })).not.toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Naikkan Pencurian' }));
    expect(screen.getByText('dipindah dari urutan 3')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Turunkan Unjuk Rasa' }));
    expect(screen.getByText('1 kategori dipindah, belum disimpan')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Simpan urutan' }));
    const names = daftar().kategori.map((k) => k.name);
    expect(names.indexOf('Pencurian')).toBe(1);
    expect(names.at(-1)).toBe('Lainnya');
    expect(KATEGORI.map((k) => k[1]).indexOf('Pencurian')).toBe(1);
  });

  it('tambah jenis: unik di dalam kategori, tampil di form', () => {
    page();
    fireEvent.click(screen.getByRole('button', { name: 'Tambah jenis Pencurian Minyak' }));
    expect(within(dialog()).getByText('KI03-04')).toBeInTheDocument();
    fireEvent.change(nameInput(), { target: { value: 'tapping' } });
    konfirmasi('Simpan');
    expect(within(dialog()).getByRole('alert')).toHaveTextContent('Nama ini sudah dipakai di kategori ini.');
    fireEvent.change(nameInput(), { target: { value: 'Penggelapan BBM' } });
    konfirmasi('Simpan');
    expect(KATEGORI.find((k) => k[1] === 'Pencurian Minyak')![3]).toContain('Penggelapan BBM');
  });

  it('Admin KKKS: banner hanya lihat, tanpa tombol, sakelar nonaktif', () => {
    asRole('admin-kkks');
    page();
    expect(screen.getByText('Anda hanya bisa melihat daftar ini. Perubahan dilakukan Admin SKK.')).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Tambah kategori' })).not.toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /^Ganti nama/ })).not.toBeInTheDocument();
    expect(screen.getByRole('switch', { name: 'Status Blokade' })).toBeDisabled();
  });
});

describe('B-6 Penyebab & faktor pendukung', () => {
  beforeEach(() => {
    localStorage.clear();
    useDemoStore.getState().resetDemo();
    asRole('admin');
  });
  const page = () => renderAt(<DaftarInsidenPage kind="penyebab" />, '/konfigurasi/penyebab-insiden');

  it('dua tabel dari board; nama sama tidak boleh di kedua daftar; tambah tampil di form penutupan', () => {
    page();
    expect(screen.getByText('PIC memilih satu · 6 penyebab')).toBeInTheDocument();
    expect(screen.getByText('PIC boleh memilih lebih dari satu · 6 faktor')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Tambah penyebab' }));
    fireEvent.change(within(dialog()).getByRole('textbox'), { target: { value: 'Celah pagar' } });
    konfirmasi('Simpan');
    expect(within(dialog()).getByRole('alert')).toHaveTextContent('Celah pagar sudah ada di daftar Faktor pendukung.');
    fireEvent.change(within(dialog()).getByRole('textbox'), { target: { value: 'Provokasi pihak luar' } });
    konfirmasi('Simpan');
    expect(CAUSE_OPTS).toContain('Provokasi pihak luar');
    expect(CAUSE_OPTS.at(-1)).toBe('Lainnya');
    fireEvent.click(screen.getByRole('button', { name: 'Tambah faktor' }));
    fireEvent.change(within(dialog()).getByRole('textbox'), { target: { value: 'Patroli tidak rutin' } });
    konfirmasi('Simpan');
    expect(FACTOR_OPTS).toContain('Patroli tidak rutin');
    expect(daftar().faktor.find((f) => f.name === 'Patroli tidak rutin')!.code).toBe('FP07');
  });

  it('nonaktifkan, ganti nama, hapus faktor', () => {
    page();
    fireEvent.click(screen.getByRole('switch', { name: 'Status Konflik sosial' }));
    expect(within(dialog()).getByText(/Tidak tampil lagi di form penutupan\./)).toBeInTheDocument();
    konfirmasi('Nonaktifkan');
    expect(CAUSE_OPTS).not.toContain('Konflik sosial');
    fireEvent.click(screen.getByRole('button', { name: 'Ganti nama Celah pengamanan fisik' }));
    expect(within(dialog()).getByText(/Kode PN01 tetap\./)).toBeInTheDocument();
    fireEvent.change(within(dialog()).getByRole('textbox'), { target: { value: 'Celah pengamanan fisik di fasilitas' } });
    konfirmasi('Simpan nama');
    expect(CAUSE_OPTS).toContain('Celah pengamanan fisik di fasilitas');
    fireEvent.click(screen.getByRole('button', { name: 'Hapus Cuaca buruk' }));
    expect(within(dialog()).getByText('Faktor ini belum pernah dipakai. Setelah dihapus, tidak tampil lagi di mana pun.')).toBeInTheDocument();
    konfirmasi('Hapus');
    expect(FACTOR_OPTS).not.toContain('Cuaca buruk');
    fireEvent.click(screen.getByRole('tab', { name: 'Riwayat perubahan' }));
    expect(screen.getByText('Dihapus')).toBeInTheDocument();
  });
});
