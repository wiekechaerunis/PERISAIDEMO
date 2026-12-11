// Detail tindak lanjut tampilan 11 Des (board TLS2/TLS1/T14N): Alur, banner tenggat SKK, Pengerjaan SKK per status,
// Riwayat terakhir, kartu Sumber + Beri arahan, Tindak lanjut insiden ini. Jam demo 28 Okt 2026 13.00 (DEMO_NOW jalur demo).
import { beforeEach, describe, expect, it } from 'vitest';
import { render, screen, within } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { useDemoStore } from '@/services/mock/store';
import type { FollowUp } from '@/services/types';
import type { Role } from '@/lib/rbac';
import { setDemoNow } from '@/services/mock/clock';
import { TindakLanjutDetailPage } from './TindakLanjutDetailPage';
import { riwayatVisible } from '../components/TlDetailParts';
import { tl0035Belum } from '@/services/mock/testTl0035';

const store = () => useDemoStore.getState();
const patchFu = (no: string, p: Partial<FollowUp>) =>
  useDemoStore.setState({ followUps: store().followUps.map((f) => (f.no === no ? { ...f, ...p } : f)) });
/** TL-0035 (seed Belum dimulai) dijadikan Dikerjakan: dibuat 22 Okt, mulai 23 Okt, tenggat 6 Nov (prompt 11 Des). */
const dikerjakan = (due = '2026-11-06T17:00:00') => {
  const f = store().followUps.find((x) => x.no === 'TL-SEN-2026-0035')!;
  patchFu('TL-SEN-2026-0035', {
    status: 'berjalan', createdAt: '2026-10-22T14:00:00', dueAt: due,
    history: [
      { at: '2026-10-22T14:00:00', by: 'Andi Pratama', text: 'Membuat tindak lanjut dan menugaskan ke Rudi Hartono.' },
      { at: '2026-10-23T08:15:00', by: 'Rudi Hartono', text: 'Mulai dikerjakan.' },
    ],
    notes: [{ at: '2026-10-24T09:00:00', by: 'Rudi Hartono', text: 'Tiang lampu sisi utara sudah berdiri.' }],
    evidence: [{ name: 'draf-tiang.jpg', sizeKb: 800, at: '2026-10-24T09:05:00' }],
    ext: f.ext,
  });
};
const renderDetail = (no: string, role: Role) => {
  store().setRole(role);
  return render(
    <MemoryRouter initialEntries={[`/tindak-lanjut/${no}`]}>
      <Routes><Route path="/tindak-lanjut/:no" element={<TindakLanjutDetailPage />} /></Routes>
    </MemoryRouter>,
  );
};
const steps = () => within(screen.getByRole('list', { name: 'Alur tindak lanjut' })).getAllByRole('listitem');
const current = () => steps().find((li) => li.getAttribute('aria-current') === 'step')?.textContent ?? null;
const doneCount = () => steps().filter((li) => li.classList.contains('done')).length;

beforeEach(() => {
  localStorage.clear();
  store().resetDemo();
  setDemoNow('2026-10-28T13:00:00');
});

describe('Detail tindak lanjut 11 Des · SKK (TLS2/TLS1)', () => {
  it('TLS2 normal: Hendra membuka TL-0035 Dikerjakan', () => {
    dikerjakan();
    renderDetail('TL-SEN-2026-0035', 'pengawas');
    expect(current()).toBe('2Dikerjakan');
    expect(doneCount()).toBe(1);
    expect(screen.getByText('Berikutnya: Rudi Hartono mengajukan selesai, lalu Andi Pratama memeriksa')).toBeInTheDocument();
    expect(screen.getByText('Bukti belum diajukan')).toBeInTheDocument();
    const nanti = screen.getByText('Yang tampil untuk SKK setelah diajukan').parentElement!;
    for (const t of ['Catatan penyelesaian', 'Bukti', 'Hasil pemeriksaan']) expect(within(nanti).getByText(t)).toBeInTheDocument();
    expect(within(nanti).getByText('Oleh Andi Pratama')).toBeInTheDocument();
    // tanpa banner tenggat (7 hari kerja lagi)
    expect(document.querySelector('.tl-dlbanner')).toBeNull();
    // Riwayat terakhir 2 entri; tab Riwayat = 2
    const rw = screen.getByRole('region', { name: 'Riwayat terakhir' });
    expect(within(rw).getAllByRole('listitem')).toHaveLength(2);
    expect(screen.getByRole('tab', { name: /Riwayat/ })).toHaveTextContent('2');
    // Sumber: tag keparahan + keadaan, Beri arahan
    const src = screen.getByRole('region', { name: 'Sumber' });
    expect(within(src).getByText('Tanpa keadaan')).toBeInTheDocument();
    expect(within(src).getByRole('link', { name: 'Beri arahan di insiden' })).toHaveAttribute('href', '/insiden/INS-SEN-2026-0010');
    expect(within(src).getByText(/sejak 16 Okt 2026/)).toBeInTheDocument();
    // Tindak lanjut insiden ini: 0035 disorot
    const ini = screen.getByRole('region', { name: 'Tindak lanjut insiden ini' });
    expect(within(ini).getByText('TL-SEN-2026-0035 · dibuka')).toBeInTheDocument();
    expect(within(ini).getByRole('link', { name: /TL-SEN-2026-0028/ })).toHaveAttribute('href', '/tindak-lanjut/TL-SEN-2026-0028');
    // A-6: catatan progres dan draf bukti tidak ada di DOM
    expect(document.body.textContent).not.toMatch(/Tiang lampu sisi utara|draf-tiang\.jpg/);
  });

  it('TLS2 dekat: tenggat ≤ 2 hari kerja → banner kuning dan penanda urg', () => {
    dikerjakan('2026-10-30T17:00:00');
    renderDetail('TL-SEN-2026-0035', 'pengawas');
    const b = document.querySelector('.tl-dlbanner')!;
    expect(b).toHaveTextContent('Tenggat 2 hari lagi dan tindak lanjut ini belum diajukan selesai.');
    expect(b.getAttribute('data-kondisi')).toBe('dekat');
    expect(document.querySelector('.lk-meta.urg')).toHaveTextContent('Tenggat 30 Okt 2026 · 2 hari lagi');
  });

  it('TLS2 terlambat + perpanjangan menunggu → banner merah dengan kalimat perpanjangan', () => {
    dikerjakan('2026-10-26T17:00:00');
    patchFu('TL-SEN-2026-0035', { ext: { at: '2026-10-27T10:00:00', by: 'Rudi Hartono', date: '2026-11-06', reason: 'Lampu dari vendor terlambat', status: 'menunggu' } });
    renderDetail('TL-SEN-2026-0035', 'pengawas');
    const b = document.querySelector('.tl-dlbanner')!;
    expect(b.getAttribute('data-kondisi')).toBe('terlambat');
    expect(b).toHaveTextContent('Terlambat 2 hari dan belum diajukan selesai. Rudi Hartono meminta perpanjangan ke 6 Nov 2026; menunggu persetujuan Andi Pratama.');
    expect(document.querySelector('.lk-meta.urg')).toHaveTextContent('Terlambat 2 hari');
  });

  it('TLS1 menunggu: TL-0028 stepper di Menunggu pemeriksaan, bukti "Belum diperiksa"', () => {
    renderDetail('TL-SEN-2026-0028', 'pengawas');
    expect(current()).toBe('3Menunggu pemeriksaan');
    expect(doneCount()).toBe(2);
    const kerja = screen.getByRole('region', { name: 'Pengerjaan' });
    expect(within(kerja).getAllByText('Belum diperiksa').length).toBeGreaterThan(0);
    expect(within(kerja).getAllByRole('button', { name: /^Pratinjau/ }).length).toBeGreaterThan(0);
    expect(within(kerja).getAllByRole('link', { name: /^Unduh / }).length).toBeGreaterThan(0);
  });

  it('TLS1 selesai: TL-0030 Hasil pemeriksaan, bukti Resmi, Tanggal selesai, 4 langkah tercentang', () => {
    renderDetail('TL-SEN-2026-0030', 'pengawas');
    expect(current()).toBeNull();
    expect(doneCount()).toBe(4);
    const hasil = screen.getByRole('group', { name: 'Hasil pemeriksaan' });
    expect(within(hasil).getByText(/^Selesai · /)).toBeInTheDocument();
    expect(within(hasil).getByText(/^Diperiksa oleh /)).toBeInTheDocument();
    expect(screen.getAllByText('Resmi').length).toBeGreaterThan(0);
    expect(screen.getByText('Tanggal selesai')).toBeInTheDocument();
  });
});

describe('Detail tindak lanjut 11 Des · PIC (T14N)', () => {
  it('Rudi: Belum dimulai → langkah sekarang Belum dimulai (Tabel S-1); kolom kanan tanpa Beri arahan; PIC Anda', () => {
    useDemoStore.setState({ followUps: tl0035Belum(store().followUps) });
    renderDetail('TL-SEN-2026-0035', 'pic-tl');
    expect(current()).toBe('1Belum dimulai');
    expect(doneCount()).toBe(0);
    expect(screen.queryByRole('link', { name: 'Beri arahan di insiden' })).toBeNull();
    const ini = screen.getByRole('region', { name: 'Tindak lanjut insiden ini' });
    expect(within(ini).getAllByText(/PIC Anda/).length).toBeGreaterThan(0);
    expect(screen.getByRole('button', { name: 'Mulai kerjakan' })).toBeInTheDocument();
  });
  it('Rudi: Dikerjakan → langkah Dikerjakan; Menunggu pemeriksaan → langkah Diperiksa', () => {
    dikerjakan();
    const { unmount } = renderDetail('TL-SEN-2026-0035', 'pic-tl');
    expect(current()).toBe('2Dikerjakan');
    unmount();
    renderDetail('TL-SEN-2026-0043', 'pic-tl');
    expect(current()).toBe('3Menunggu pemeriksaan');
  });
  it('Dikembalikan: langkah Dikerjakan bertanda err', () => {
    dikerjakan();
    patchFu('TL-SEN-2026-0035', { status: 'dikembalikan', returnedAt: '2026-10-27T10:00:00', returnedBy: 'Andi Pratama', returnReason: 'Foto belum menunjukkan lampu menyala.' });
    renderDetail('TL-SEN-2026-0035', 'pic-tl');
    const on = steps().find((li) => li.getAttribute('aria-current') === 'step')!;
    expect(on.className).toMatch(/\berr\b/);
  });
});

describe('riwayatVisible (A-6)', () => {
  it('SKK tidak melihat catatan progres dan unggah draf bukti', () => {
    const h = [
      { at: '1', by: 'A', text: 'Mulai dikerjakan.' },
      { at: '2', by: 'A', text: 'Menambahkan catatan progres.' },
      { at: '3', by: 'A', text: 'Mengunggah bukti draf.' },
    ];
    expect(riwayatVisible(h, true).map((e) => e.at)).toEqual(['1']);
    expect(riwayatVisible(h, false)).toHaveLength(3);
  });
});

describe('Alur 4 langkah (TLJ-01 v1.6 FR-TL-18, Tabel S-1)', () => {
  it('label langkah = Tabel S-1; "Menunggu pemeriksaan" lebar', () => {
    dikerjakan();
    renderDetail('TL-SEN-2026-0035', 'pengawas');
    expect(steps().map((li) => li.textContent!.replace(/^\d/, ''))).toEqual(['Belum dimulai', 'Dikerjakan', 'Menunggu pemeriksaan', 'Selesai']);
    expect(steps()[2].className).toMatch(/\bwide\b/);
  });
  it('PIC membaca keterangan untuk dirinya (board T14N)', () => {
    dikerjakan();
    renderDetail('TL-SEN-2026-0035', 'pic-tl');
    expect(screen.getByText('Berikutnya: ajukan selesai dengan bukti, lalu Andi Pratama memeriksa')).toBeInTheDocument();
  });
  it('Dibatalkan: stepper diganti banner alasan pembatalan', () => {
    patchFu('TL-SEN-2026-0035', { status: 'dibatalkan', cancelledBy: 'Andi Pratama', cancelledAt: '2026-10-27T10:00:00', cancelReason: 'Lampu sorot dipasang lewat kontrak vendor.' });
    renderDetail('TL-SEN-2026-0035', 'pengawas');
    expect(screen.queryByRole('list', { name: 'Alur tindak lanjut' })).toBeNull();
    const b = screen.getByRole('note', { name: 'Alasan pembatalan' });
    expect(b).toHaveTextContent('Dibatalkan oleh Andi Pratama');
    expect(b).toHaveTextContent('Lampu sorot dipasang lewat kontrak vendor.');
  });
});
