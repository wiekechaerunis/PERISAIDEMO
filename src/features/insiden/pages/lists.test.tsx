import { beforeEach, describe, expect, it } from 'vitest';
import { render, screen, fireEvent, within } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { IncidentListPage } from './IncidentListPage';
import { TasksPage, menungguText } from './TasksPage';
import { useDemoStore } from '@/services/mock/store';
import { taskCount } from '../logic/list';
import type { Role } from '@/lib/rbac';

const renderList = (url = '/insiden') =>
  render(
    <MemoryRouter initialEntries={[url]}>
      <IncidentListPage />
    </MemoryRouter>,
  );

const asRole = (r: Role) => useDemoStore.getState().setRole(r);
const quick = (name: RegExp) => screen.getByRole('radio', { name });
const bodyRows = () => within(screen.getAllByRole('table')[0]).getAllByRole('row').slice(1);

describe('Tugas saya · kolom Menunggu', () => {
  it('hari kerja sejak masuk; akhir pekan tidak dihitung', () => {
    expect(menungguText('2026-11-04T08:00:00+07:00', '2026-11-04T15:00:00+07:00')).toBe('Hari ini');
    expect(menungguText('2026-10-30T08:00:00+07:00', '2026-11-03T08:00:00+07:00')).toBe('2 hari kerja');
  });
});

describe('daftar insiden dan Tugas saya per peran', () => {
  beforeEach(() => {
    localStorage.clear();
    useDemoStore.getState().resetDemo();
  });

  it('Pejabat: pintasan menunggu pemeriksaan punya hitungan benar dan kolom Batas pemeriksaan', () => {
    asRole('pejabat');
    renderList();
    // V11: pintasan tindakan Pejabat = insiden Menunggu pemeriksaan (0007, 0009, 0014) + eskalasi (0005)
    expect(quick(/Perlu tindakan saya/)).toHaveTextContent('4');
    expect(quick(/Perlu tindakan saya/)).toHaveAttribute('aria-checked', 'true');
    // board V11 (canvas 24 Nov): label pintasan "Terlambat" dan "Dieskalasi ke saya"
    expect(quick(/Terlambat/)).toHaveTextContent('2');
    expect(quick(/Dieskalasi ke saya/)).toHaveTextContent('1');
    expect(screen.getByText('Batas pemeriksaan')).toBeInTheDocument();
    expect(screen.getByText('Lewat 5 jam')).toBeInTheDocument();
    expect(screen.getByText('sisa 20 jam')).toBeInTheDocument();
    expect(screen.getByText('4 insiden')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Pencurian kabel listrik sumur ADR-07' })).toHaveAttribute(
      'href',
      '/insiden/INS-SEN-2026-0007',
    );
  });

  it('SKK: pintasan Darurat & Krisis menyaring keadaan aktif (K7; tanpa insiden Menunggu pemeriksaan)', () => {
    asRole('pengawas');
    renderList();
    expect(screen.getByRole('link', { name: 'Penembakan pos jaga oleh OTK' })).toBeInTheDocument();
    // INS-09 FR-INS-213: SKK tidak melihat insiden Menunggu pemeriksaan (jalur cepat dihapus)
    expect(within(screen.getAllByRole('table')[0]).queryByText('Belum diperiksa')).toBeNull();
    expect(screen.queryByRole('link', { name: 'Pencurian kabel listrik sumur ADR-07' })).toBeNull();
    fireEvent.click(quick(/Darurat & Krisis/));
    const titles = bodyRows().map((r) => within(r).getAllByRole('link')[0].textContent);
    // K7: keadaan Darurat/Krisis yang masih aktif (0013 Darurat, disetujui); 0014 Menunggu pemeriksaan tidak terlihat SKK
    expect(titles).toContain('Blokade akses SP-3 oleh massa');
    expect(screen.queryByText('Pencurian solar di tangki T-02')).not.toBeInTheDocument();
  });

  it('SKK: filter terbuka memuat 11 kategori ADJ2-01 di dropdown Kategori (Main-Filter, B-16)', () => {
    asRole('pengawas');
    renderList();
    fireEvent.click(screen.getByRole('button', { name: /Filter/ }));
    const dlg = screen.getByRole('dialog', { name: 'Filter insiden' });
    expect(within(dlg).getByText('Kategori')).toBeInTheDocument();
    // B-16: Kategori kini dropdown pilih-banyak, bukan 19 chip
    fireEvent.click(within(dlg).getByRole('button', { name: 'Kategori: Semua kategori' }));
    expect(within(dlg).getAllByRole('checkbox').filter((c) => /Trespassing/.test(c.textContent ?? ''))).toHaveLength(1);
    expect(within(dlg).getByText('Periode kejadian')).toBeInTheDocument();
    fireEvent.click(within(dlg).getByRole('checkbox', { name: 'Blokade' }));
    expect(screen.getByText('Kategori: Blokade')).toBeInTheDocument();
    expect(within(dlg).getByRole('button', { name: /Tampilkan 2 insiden/ })).toBeInTheDocument();
  });

  it('?state=kosong menampilkan empty state', () => {
    renderList('/insiden?state=kosong');
    expect(screen.getByText('Belum ada laporan insiden.')).toBeInTheDocument();
    // S09/B-17: tombol di header (primer) dan di isi kosong (sekunder)
    expect(screen.getAllByRole('link', { name: /Buat laporan/ })).toHaveLength(2);
  });

  it('state daftar lain: memuat, filter-kosong, gagal, terbatas', () => {
    const { unmount } = renderList('/insiden?state=memuat');
    expect(screen.getByLabelText('Memuat daftar insiden')).toHaveAttribute('aria-busy', 'true');
    unmount();
    const b = renderList('/insiden?state=filter-kosong');
    expect(screen.getByText('Tidak ada insiden yang cocok dengan filter.')).toBeInTheDocument();
    expect(screen.getByText('Keparahan: Kritis')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Hapus filter' }));
    expect(screen.queryByText('Tidak ada insiden yang cocok dengan filter.')).not.toBeInTheDocument();
    b.unmount();
    const c = renderList('/insiden?state=gagal');
    expect(screen.getByRole('alert')).toHaveTextContent('Daftar insiden tidak dapat dimuat.');
    fireEvent.click(screen.getByRole('button', { name: /Muat ulang/ }));
    expect(screen.queryByText('Daftar insiden tidak dapat dimuat.')).not.toBeInTheDocument();
    c.unmount();
    renderList('/insiden?state=terbatas');
    expect(screen.getByText('Anda tidak punya akses ke insiden ini.')).toBeInTheDocument();
  });

  it('PIC: kolom Tenggat dengan indikator lewat/sisa', () => {
    asRole('pic');
    renderList();
    expect(screen.getByText('Tenggat')).toBeInTheDocument();
    expect(screen.getByText('lewat 2 hari')).toBeInTheDocument();
  });

  it('Kerawanan: kolom, pintasan, dan tag Makin rawan sesuai K.1', () => {
    asRole('pejabat');
    renderList('/insiden?tab=kerawanan');
    expect(screen.getByText('Jenis · lokasi')).toBeInTheDocument();
    expect(screen.getByText('Dilaporkan oleh')).toBeInTheDocument();
    expect(quick(/Makin rawan/)).toHaveTextContent('1');
    expect(screen.getAllByText('Makin rawan').length).toBeGreaterThan(1);
    fireEvent.click(quick(/Makin rawan/));
    expect(screen.getByText('Pagar sisi barat sumur ADR-07 roboh')).toBeInTheDocument();
    expect(screen.getByText('1 dari 8 kerawanan')).toBeInTheDocument();
  });

  it('Tugas saya Pejabat memuat insiden review-internal dan konsisten dengan hitungan sidebar', () => {
    asRole('pejabat');
    render(
      <MemoryRouter initialEntries={['/tugas']}>
        <TasksPage />
      </MemoryRouter>,
    );
    expect(screen.getByRole('heading', { name: 'Tugas saya' })).toBeInTheDocument();
    // paritas E: subjudul Pejabat (K11) dan kolom Menunggu (TLK5)
    expect(screen.getByText('Pengajuan dan tugas dari semua modul yang menunggu Anda.')).toBeInTheDocument();
    expect(screen.getByRole('columnheader', { name: 'Menunggu' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Pencurian kabel listrik sumur ADR-07' })).toHaveAttribute(
      'href',
      '/insiden/INS-SEN-2026-0007',
    );
    expect(screen.getByRole('link', { name: 'Kabel pompa ADR-07 dipotong' })).toBeInTheDocument();
    expect(screen.getByText('Kemungkinan ganda')).toBeInTheDocument();
    expect(screen.getByText('Lewat batas')).toBeInTheDocument();
    const { incidents, role } = useDemoStore.getState();
    const n = taskCount(incidents, role);
    expect(n).toBe(4); // 0007, 0009, 0014 Menunggu pemeriksaan + 0005 eskalasi
    expect(screen.getByText(`${n} tugas · urut dari yang paling lama menunggu`)).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /Tugas saya/ })).toHaveTextContent(String(n));
  });

  it('Tugas saya: PIC melihat tugas tangani, PIC tindak lanjut melihat tugas tindak lanjut', () => {
    asRole('pic');
    const { unmount } = render(
      <MemoryRouter>
        <TasksPage />
      </MemoryRouter>,
    );
    expect(screen.getByText('Lewat tenggat')).toBeInTheDocument();
    expect(screen.getAllByRole('link', { name: 'Tangani' }).length).toBeGreaterThan(0);
    unmount();
    // TL sebuah insiden baru ada setelah insiden disetujui (B11)
    useDemoStore.setState({ incidents: useDemoStore.getState().incidents.map((i) => (i.no === 'INS-SEN-2026-0007' ? { ...i, status: 'dalam-penanganan' as const, pic: 'Andi Pratama' } : i)) });
    asRole('pic-tl');
    render(
      <MemoryRouter>
        <TasksPage />
      </MemoryRouter>,
    );
    // fase 6: PIC tindak lanjut (Rudi Hartono) kini punya tugas TL (T4b), bukan empty state
    expect(screen.getByText('Dikembalikan')).toBeInTheDocument();
    expect(screen.getAllByText('Perlu dikerjakan').length).toBeGreaterThan(0);
  });
});
