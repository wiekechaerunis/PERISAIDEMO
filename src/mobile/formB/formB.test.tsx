import { beforeEach, describe, expect, it } from 'vitest';
import { fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { useLcStore } from '@/features/insiden/lapor-cepat/lcStore';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { useDemoStore } from '@/services/mock/store';
import { markRestricted } from '@/services/mock/workflow';
import { useDraftStore } from '@/features/insiden/logic/draft';
import { nextNumber } from '@/features/insiden/logic/submit';
import { MobileReportStep3Page } from './MobileReportStep3Page';
import { MobileReportStep4Page } from './MobileReportStep4Page';
import { MobileIncidentDetail } from './MobileIncidentDetail';

const base = {
  title: 'Pencurian kabel listrik sumur ADR-07', date: '2026-10-28', time: '01:00', locationName: 'Sumur ADR-07',
  patokan: 'Sumur ADR-07, sisi panel listrik', wk: 'WK Andalas Darat', category: 'Pencurian',
  securityImpact: 'Sekitar 40 m kabel hilang.', axes: ['prop' as const], handledBy: ['bujp' as const],
  // INS-09: Evakuasi personel wajib untuk insiden
  evakuasi: 'tidak' as const,
};

const renderAt = (path: string) =>
  render(
    <MemoryRouter initialEntries={[path]}>
      <Routes>
        <Route path="/insiden/baru/lampiran" element={<MobileReportStep3Page />} />
        <Route path="/insiden/baru/ringkasan" element={<MobileReportStep4Page />} />
        <Route path="/insiden/:no" element={<MobileIncidentDetail />} />
        <Route path="/insiden" element={<div>daftar</div>} />
      </Routes>
    </MemoryRouter>,
  );

beforeEach(() => {
  localStorage.clear();
  useLcStore.getState().reset();
  useDraftStore.getState().resetDraft();
  useDemoStore.getState().resetDemo();
});

describe('Mobile langkah 3 · Lampiran', () => {
  it('menambah foto dan video, mengunggah ke draf, menolak format tak didukung (INS-08 LC5)', async () => {
    renderAt('/insiden/baru/lampiran');
    expect(screen.getByRole('group', { name: 'Langkah 3 dari 4: Lampiran' })).toBeInTheDocument();
    expect(screen.getByText('Maks. 10 file, 10 MB per file setelah dikompres. Foto dikompres otomatis. Maks. 3 video.')).toBeInTheDocument();
    const input = screen.getByTestId('file-input');
    const ok = new File(['x'.repeat(2048)], 'panel.jpg', { type: 'image/jpeg' });
    const vid = new File(['x'.repeat(4096)], 'VID_0099.mp4', { type: 'video/mp4' });
    const bad = new File(['x'], 'catatan.docx', { type: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document' });
    fireEvent.change(input, { target: { files: [ok, vid, bad] } });
    expect(await screen.findByText('panel.jpg')).toBeInTheDocument();
    expect(screen.getByText('VID_0099.mp4')).toBeInTheDocument();
    expect(screen.getByText(/Format tidak didukung/)).toBeInTheDocument();
    await waitFor(() => expect(useDraftStore.getState().draft.attachments.map((a) => a.name).sort()).toEqual(['VID_0099.mp4', 'panel.jpg']), { timeout: 6000 });
    fireEvent.change(screen.getByLabelText('Keterangan panel.jpg'), { target: { value: 'Panel terbuka' } });
    expect(useDraftStore.getState().draft.attachments.find((a) => a.name === 'panel.jpg')!.caption).toBe('Panel terbuka');
  });
});

describe('Mobile langkah 4 · Ringkasan', () => {
  it('Tinggi + Darurat: banner "SKK Migas diberi tahu setelah disetujui" tampil dan Ajukan menambah insiden review-internal tanpa memberi tahu SKK', () => {
    // kerugian Rp200 miliar = USD 12,5 juta → Tinggi; evakuasi sebagian → Darurat
    useDraftStore.getState().patch({ ...base, ops: 'berhenti', opsHours: 6, lossIdr: 200_000_000_000, evakuasi: 'sebagian' });
    const expected = nextNumber('INS-SEN', useDemoStore.getState().incidents.map((i) => i.no));
    const before = useDemoStore.getState().incidents.length;
    renderAt('/insiden/baru/ringkasan');
    expect(screen.getByText('SKK Migas diberi tahu setelah disetujui')).toBeInTheDocument();
    expect(screen.queryByText('SKK Migas langsung diberi tahu')).toBeNull();
    fireEvent.click(screen.getByRole('button', { name: 'Ajukan' }));
    const { incidents } = useDemoStore.getState();
    expect(incidents).toHaveLength(before + 1);
    expect(incidents[0].no).toBe(expected);
    expect(incidents[0].status).toBe('review-internal');
    expect(incidents[0].severity).toBe('tinggi');
    expect(incidents[0].keadaan).toBe('darurat');
    expect(incidents[0].skkNotified).toBeFalsy();
    expect(useDraftStore.getState().draft.title).toBe('');
  });

  it('Sedang: tanpa banner jalur cepat', () => {
    useDraftStore.getState().patch({ ...base, ops: 'sebagian', opsHours: 2 });
    renderAt('/insiden/baru/ringkasan');
    expect(screen.queryByText('SKK Migas langsung diberi tahu')).toBeNull();
    expect(screen.getByText('Pejabat Berwenang diberi tahu')).toBeInTheDocument();
  });

  it('isian wajib kosong: Ajukan menampilkan banner validasi dan tidak menambah insiden', () => {
    const before = useDemoStore.getState().incidents.length;
    renderAt('/insiden/baru/ringkasan');
    fireEvent.click(screen.getByRole('button', { name: 'Ajukan' }));
    expect(screen.getByText(/isian belum lengkap\./)).toBeInTheDocument();
    expect(useDemoStore.getState().incidents).toHaveLength(before);
  });

  it('?state=bentrok menonaktifkan Ajukan; ?state=gagal-kirim menampilkan Ajukan lagi', () => {
    useDraftStore.getState().patch({ ...base, ops: 'berhenti', opsHours: 6 });
    const { unmount } = renderAt('/insiden/baru/ringkasan?state=bentrok');
    expect(screen.getByRole('button', { name: 'Ajukan' })).toBeDisabled();
    fireEvent.click(screen.getByRole('button', { name: 'Muat ulang' }));
    expect(screen.getByRole('button', { name: 'Ajukan' })).toBeEnabled();
    unmount();
    renderAt('/insiden/baru/ringkasan?state=gagal-kirim');
    expect(screen.getByRole('button', { name: 'Ajukan lagi' })).toBeInTheDocument();
    expect(screen.getByText('Laporan belum terkirim. Periksa koneksi lalu coba lagi.')).toBeInTheDocument();
  });
});

describe('Mobile detail insiden', () => {
  // ADJ-17: "Batalkan pengajuan" dengan alasan wajib
  it('Pelapor: Batalkan pengajuan mengubah status jadi Draf', () => {
    renderAt('/insiden/INS-SEN-2026-0007');
    expect(screen.getByRole('heading', { name: 'Pencurian kabel listrik sumur ADR-07' })).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Aksi lain: Batalkan pengajuan' }));
    const dlg = screen.getByRole('dialog');
    expect(within(dlg).getByText('Batalkan pengajuan?')).toBeInTheDocument();
    expect(within(dlg).getByRole('button', { name: 'Batalkan pengajuan' })).toBeDisabled();
    fireEvent.change(within(dlg).getByLabelText('Alasan membatalkan pengajuan'), { target: { value: 'Lokasi salah titik.' } });
    fireEvent.click(within(dlg).getByRole('button', { name: 'Batalkan pengajuan' }));
    expect(useDemoStore.getState().incidents.find((i) => i.no === 'INS-SEN-2026-0007')?.status).toBe('draf');
    expect(screen.queryByRole('dialog')).toBeNull();
    expect(screen.getByRole('button', { name: 'Lanjutkan draf' })).toBeInTheDocument();
  });

  // INS-09 FR-INS-270: SKK tidak melihat insiden yang belum disetujui, termasuk lewat tautan langsung
  it('SKK tidak bisa membuka insiden Menunggu pemeriksaan, tanpa Batalkan pengajuan', () => {
    useDemoStore.getState().setRole('pengawas');
    renderAt('/insiden/INS-SEN-2026-0007');
    expect(screen.getByText('Anda tidak punya akses ke insiden ini.')).toBeInTheDocument();
    expect(screen.queryByText('Belum diperiksa Pejabat Berwenang KKKS.')).toBeNull();
    expect(screen.queryByRole('button', { name: /Batalkan pengajuan/ })).toBeNull();
  });

  it('insiden restricted menampilkan Terbatas', () => {
    useDemoStore.getState().decide((s) => markRestricted(s, 'INS-SEN-2026-0007', 'Sari Wulandari'));
    renderAt('/insiden/INS-SEN-2026-0007');
    expect(screen.getByText('Anda tidak punya akses ke insiden ini.')).toBeInTheDocument();
    expect(screen.queryByText('Pencurian kabel listrik sumur ADR-07')).toBeNull();
  });
});
