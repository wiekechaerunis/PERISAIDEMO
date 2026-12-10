import { beforeEach, describe, expect, it } from 'vitest';
import { fireEvent, render, screen, within } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { useDemoStore } from '@/services/mock/store';
import { useDraftStore } from '../logic/draft';
import { nextNumber } from '../logic/submit';
import { ReportStep4Page } from './ReportStep4Page';
import { ReportKerawananDetailPage } from './ReportKerawananDetailPage';

const base = {
  title: 'Pencurian kabel listrik sumur ADR-07', date: '2026-10-28', time: '01:00', locationName: 'Sumur ADR-07',
  patokan: 'Sumur ADR-07, sisi panel listrik', wk: 'WK Andalas Darat', category: 'Pencurian',
  securityImpact: 'Sekitar 40 m kabel hilang.', axes: ['prop' as const], handledBy: ['bujp' as const],
  // B-3: Apa yang terjadi? dan Sumber informasi kini wajib di langkah 1
  story: 'Kabel listrik pompa sumur ADR-07 dipotong orang tak dikenal.', infoSource: 'pihak-lain' as const, statusAwal: 'belum' as const,
  // INS-09: Evakuasi personel wajib untuk insiden
  evakuasi: 'tidak' as const,
  initialAction: 'Area diamankan, Polsek dihubungi.',
};

function renderStep4() {
  return render(
    <MemoryRouter initialEntries={['/insiden/baru/ringkasan']}>
      <Routes>
        <Route path="/insiden/baru/ringkasan" element={<ReportStep4Page />} />
        <Route path="/insiden/:no" element={<div>detail</div>} />
      </Routes>
    </MemoryRouter>,
  );
}

beforeEach(() => {
  localStorage.clear();
  useDraftStore.getState().resetDraft();
  useDemoStore.getState().resetDemo();
});

describe('Langkah 4 · Ringkasan & Ajukan', () => {
  it('keparahan Tinggi + keadaan Darurat: Ajukan membuka modal (B-14), SKK baru diberi tahu setelah disetujui, Ajukan laporan menambah insiden review-internal tanpa memberi tahu SKK', () => {
    // kerugian Rp200 miliar = USD 12,5 juta → Tinggi; evakuasi sebagian → Darurat
    useDraftStore.getState().patch({ ...base, ops: 'berhenti', opsHours: 6, lossIdr: 200_000_000_000, evakuasi: 'sebagian' });
    const expected = nextNumber('INS-SEN', useDemoStore.getState().incidents.map((i) => i.no));
    const before = useDemoStore.getState().incidents.length;
    renderStep4();
    fireEvent.click(screen.getByRole('button', { name: 'Ajukan' }));
    const dlg = screen.getByRole('dialog', { name: 'Ajukan laporan?' });
    expect(within(dlg).getByText('Darurat: SKK Migas diberi tahu setelah disetujui.')).toBeInTheDocument();
    expect(within(dlg).getByText('Laporan terkunci sampai diperiksa. Bisa dibatalkan selama belum diperiksa.')).toBeInTheDocument();
    expect(useDemoStore.getState().incidents).toHaveLength(before);
    fireEvent.click(within(dlg).getByRole('button', { name: 'Ajukan laporan' }));
    const { incidents } = useDemoStore.getState();
    expect(incidents).toHaveLength(before + 1);
    expect(incidents[0].no).toBe(expected);
    expect(incidents[0].status).toBe('review-internal');
    expect(incidents[0].severity).toBe('tinggi');
    expect(incidents[0].keadaan).toBe('darurat');
    // jalur cepat dihapus: tidak ada pemberitahuan SKK saat diajukan
    expect(incidents[0].skkNotified).toBeFalsy();
    expect(incidents[0].skkKeadaanNotifiedAt).toBeUndefined();
    expect(screen.getByText('detail')).toBeInTheDocument();
    expect(useDraftStore.getState().draft.title).toBe('');
  });

  it('B-13: Ringkasan tanpa "Yang terjadi saat Anda menekan Ajukan" dan tanpa Diperiksa oleh; Sumber informasi dan Penanganan awal tampil', () => {
    useDraftStore.getState().patch({ ...base, ops: 'sebagian', opsHours: 2, initialAction: 'Area diamankan.' });
    renderStep4();
    expect(screen.queryByText('Yang terjadi saat Anda menekan Ajukan')).not.toBeInTheDocument();
    expect(screen.queryByText(/Diperiksa oleh/)).not.toBeInTheDocument();
    expect(screen.getByText('Laporan pihak lain')).toBeInTheDocument();
    expect(screen.getByText('Penanganan awal: Area diamankan.')).toBeInTheDocument();
  });

  it('B-11: dampak belum diketahui ditulis "Belum diketahui" di Ringkasan', () => {
    useDraftStore.getState().patch({ ...base, opsUnknown: true, lossUnknown: true });
    renderStep4();
    expect(screen.getAllByText('Belum diketahui').length).toBeGreaterThanOrEqual(2);
  });

  it('data wajib belum lengkap: tampil galat dan tidak mengajukan', () => {
    useDraftStore.getState().patch({ ...base, ops: 'berhenti', opsHours: null });
    const before = useDemoStore.getState().incidents.length;
    renderStep4();
    fireEvent.click(screen.getByRole('button', { name: 'Ajukan' }));
    expect(screen.getByText('1 isian belum lengkap.')).toBeInTheDocument();
    expect(useDemoStore.getState().incidents).toHaveLength(before);
  });
});

describe('Modal Ajukan (B-14, ADJ-01)', () => {
  it('Diperiksa oleh kosong: galat dan Ajukan laporan nonaktif', () => {
    useDraftStore.getState().patch({ ...base, ops: 'sebagian', opsHours: 2 });
    renderStep4();
    fireEvent.click(screen.getByRole('button', { name: 'Ajukan' }));
    const dlg = screen.getByRole('dialog', { name: 'Ajukan laporan?' });
    fireEvent.click(within(dlg).getByRole('combobox', { name: /Diperiksa oleh/ }));
    fireEvent.click(within(dlg).getByRole('button', { name: /Pilih semua/ }));
    expect(within(dlg).getByText('Pilih minimal satu pemeriksa.')).toBeInTheDocument();
    expect(within(dlg).getByRole('button', { name: 'Ajukan laporan' })).toBeDisabled();
  });

  it('pelapor juga pemeriksa: (Anda) + peringatan, tidak diblokir', () => {
    useDraftStore.getState().patch({ ...base, ops: 'sebagian', opsHours: 2 });
    render(
      <MemoryRouter initialEntries={['/insiden/baru/ringkasan?pemeriksa=sendiri']}>
        <Routes><Route path="/insiden/baru/ringkasan" element={<ReportStep4Page />} /></Routes>
      </MemoryRouter>,
    );
    fireEvent.click(screen.getByRole('button', { name: 'Ajukan' }));
    const dlg = screen.getByRole('dialog', { name: 'Ajukan laporan?' });
    expect(within(dlg).getByText('Budi Santoso (Anda)')).toBeInTheDocument();
    expect(within(dlg).getByText('Anda juga termasuk pemeriksa.')).toBeInTheDocument();
    expect(within(dlg).getByRole('button', { name: 'Ajukan laporan' })).toBeEnabled();
  });
});

describe('Kerawanan · Detail & lampiran', () => {
  it('Catat kerawanan menambah entri kerawanan tanpa status review', () => {
    useDraftStore.getState().patch({ ...base, kind: 'kerawanan', securityImpact: 'Pagar sisi barat roboh.' });
    const before = useDemoStore.getState().kerawanan.length;
    const expected = nextNumber('KRW-SEN', useDemoStore.getState().kerawanan.map((k) => k.no));
    render(
      <MemoryRouter initialEntries={['/insiden/baru/detail']}>
        <Routes>
          <Route path="/insiden/baru/detail" element={<ReportKerawananDetailPage />} />
          <Route path="/insiden" element={<div>daftar</div>} />
        </Routes>
      </MemoryRouter>,
    );
    fireEvent.click(screen.getByRole('button', { name: 'Catat kerawanan' }));
    const { kerawanan } = useDemoStore.getState();
    expect(kerawanan).toHaveLength(before + 1);
    expect(kerawanan[0].no).toBe(expected);
    expect(kerawanan[0]).not.toHaveProperty('status');
    expect(screen.getByText('daftar')).toBeInTheDocument();
  });
});
