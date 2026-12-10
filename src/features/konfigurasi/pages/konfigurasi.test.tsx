// Konfigurasi Insiden KIN-02 (prompt 10 Des P3): 5 halaman, tab Pengaturan | Riwayat, dialog simpan, Admin KKKS hanya baca,
// SK-20 s.d. SK-23, dan nilai yang benar-benar dipakai fitur lain.
import { beforeEach, describe, expect, it } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { KonfigurasiDaftarPage } from './KonfigurasiDaftarPage';
import { MatriksKeparahanPage } from './MatriksKeparahanPage';
import { WaktuPenangananPage } from './WaktuPenangananPage';
import { PemeriksaanLaporanPage } from './PemeriksaanLaporanPage';
import { useDemoStore } from '@/services/mock/store';
import { emptyDraft } from '@/features/insiden/logic/draft';
import { suggestedKeadaanOf } from '@/features/insiden/logic/submit';
import type { Role } from '@/lib/rbac';

const renderAt = (el: React.ReactNode, url: string) => render(<MemoryRouter initialEntries={[url]}>{el}</MemoryRouter>);
const asRole = (r: Role) => useDemoStore.getState().setRole(r);
const type = (label: string, v: string) => fireEvent.change(screen.getByLabelText(label), { target: { value: v } });
const simpan = () => fireEvent.click(screen.getByRole('button', { name: 'Simpan' }));
const konfirmasi = () => fireEvent.click(screen.getAllByRole('button', { name: 'Simpan' }).at(-1)!);

describe('Konfigurasi Insiden (KIN-02)', () => {
  beforeEach(() => {
    localStorage.clear();
    useDemoStore.getState().resetDemo();
    asRole('admin');
  });

  it('Daftar › Insiden berisi 5 baris dengan satu nilai pendek', () => {
    renderAt(<KonfigurasiDaftarPage />, '/konfigurasi');
    for (const t of ['Matriks keparahan', 'Pemeriksaan laporan masuk', 'Waktu penanganan', 'Kategori & jenis insiden', 'Penyebab & faktor pendukung']) {
      expect(screen.getByText(t)).toBeInTheDocument();
    }
    expect(screen.getByText('Tenggat 1–14 hari kerja')).toBeInTheDocument();
    expect(screen.getByText('Batas lapor 6/24 jam')).toBeInTheDocument();
  });

  it('SK-20: ubah batas Kerugian level 2 → versi baru, dialog menyebut draf dihitung ulang, insiden yang sudah diajukan tetap', () => {
    const before = useDemoStore.getState().incidents.find((i) => i.no === 'INS-SEN-2026-0007')!.severity;
    renderAt(<MatriksKeparahanPage />, '/konfigurasi/matriks-keparahan');
    expect(screen.getByRole('button', { name: 'Simpan' })).toBeDisabled();
    type('Batas bawah kerugian level 2', '150000');
    expect((screen.getByLabelText('Batas bawah kerugian level 2') as HTMLInputElement).value).toBe('150.000');
    simpan();
    expect(screen.getByText(/draf terbuka akan dihitung ulang/)).toBeInTheDocument();
    konfirmasi();
    expect(screen.getByRole('alert')).toHaveTextContent('Tulis dasar perubahan (min. 10 karakter).');
    type('Dasar perubahan', 'Revisi PTK 005 Rev 03');
    konfirmasi();
    const c = useDemoStore.getState().config;
    expect(c.lossThresholdsUsd.rendah).toBe(150_000);
    expect(c.history![0]).toMatchObject({ key: 'matriks', basis: 'Revisi PTK 005 Rev 03' });
    expect(useDemoStore.getState().incidents.find((i) => i.no === 'INS-SEN-2026-0007')!.severity).toBe(before);
    expect(screen.getByRole('status')).toHaveTextContent(/^Perubahan disimpan\./);
  });

  it('V-1: batas level 3 tidak lebih besar dari level 2 → galat di isian, Simpan nonaktif', () => {
    renderAt(<MatriksKeparahanPage />, '/konfigurasi/matriks-keparahan');
    type('Batas bawah kerugian level 3', '90000');
    expect(screen.getAllByText('Harus lebih besar dari batas level 2 (US$ 100.000).').length).toBeGreaterThan(0);
    expect(screen.getByText('1 isian perlu diperbaiki sebelum disimpan')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Simpan' })).toBeDisabled();
  });

  it('Pemicu keadaan dipakai fungsi hitung: Berpotensi diliput → tidak memicu, saran laporan baru ikut berubah', () => {
    const d = { ...emptyDraft(), axes: ['ling' as const], envNote: 'Berpotensi diliput', evakuasi: 'tidak' as const };
    expect(suggestedKeadaanOf(d, useDemoStore.getState().config).keadaan).toBe('mendesak');
    renderAt(<MatriksKeparahanPage />, '/konfigurasi/matriks-keparahan');
    fireEvent.change(screen.getByLabelText('Keadaan untuk Berpotensi diliput'), { target: { value: '' } });
    simpan();
    type('Dasar perubahan', 'Keputusan rapat SKK 9 Des');
    konfirmasi();
    expect(suggestedKeadaanOf(d, useDemoStore.getState().config).status).toBe('kosong');
  });

  it('SK-21: ubah tenggat Rendah 14 → 10; riwayat menyebut perubahan, tenggat insiden lama tetap', () => {
    const due0002 = useDemoStore.getState().incidents.find((i) => i.no === 'INS-SEN-2026-0002')!.handleDueAt;
    renderAt(<WaktuPenangananPage />, '/konfigurasi/waktu-penanganan');
    type('Rendah', '10');
    simpan();
    expect(screen.getByText('Tenggat Rendah 14 → 10 hari kerja')).toBeInTheDocument();
    konfirmasi();
    expect(useDemoStore.getState().config.deadlines.rendah).toBe(10);
    expect(useDemoStore.getState().incidents.find((i) => i.no === 'INS-SEN-2026-0002')!.handleDueAt).toBe(due0002);
    fireEvent.click(screen.getByRole('tab', { name: /Riwayat/ }));
    expect(screen.getByText(/Tenggat Rendah 14 → 10 hari kerja/)).toBeInTheDocument();
  });

  it('V-1 tenggat: level lebih tinggi tidak boleh lebih lama', () => {
    renderAt(<WaktuPenangananPage />, '/konfigurasi/waktu-penanganan');
    type('Kritis', '5');
    expect(screen.getByText('Tenggat Kritis tidak boleh lebih lama dari Tinggi.')).toBeInTheDocument();
  });

  it('SK-22: buka kembali 30 → 1 hari tersimpan dan dipakai', () => {
    renderAt(<WaktuPenangananPage />, '/konfigurasi/waktu-penanganan');
    type('Batas buka kembali sejak ditutup', '1');
    simpan();
    konfirmasi();
    expect(useDemoStore.getState().config.penanganan?.bukaKembaliHari).toBe(1);
  });

  it('Pemeriksaan laporan masuk: isian di luar 1–168 jam ditolak', () => {
    renderAt(<PemeriksaanLaporanPage />, '/konfigurasi/pemeriksaan-laporan');
    type('Batas lapor tanpa keadaan', '200');
    expect(screen.getByText('Isi 1–168 jam.')).toBeInTheDocument();
    type('Batas lapor tanpa keadaan', '36');
    simpan();
    konfirmasi();
    expect(useDemoStore.getState().config.waktuKeadaan?.batasLaporTanpa).toBe(36);
  });

  it('SK-23: Admin KKKS melihat Waktu penanganan hanya baca dengan banner, tanpa Simpan', () => {
    asRole('admin-kkks');
    renderAt(<WaktuPenangananPage />, '/konfigurasi/waktu-penanganan');
    expect(screen.getByText('Hanya Admin SKK yang bisa mengubah nilai ini.')).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Simpan' })).not.toBeInTheDocument();
    expect(screen.getByLabelText('Kritis')).toBeDisabled();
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
