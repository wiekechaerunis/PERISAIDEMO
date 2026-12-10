import { beforeEach, describe, expect, it } from 'vitest';
import { fireEvent, render, screen, within } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { useDemoStore } from '@/services/mock/store';
import type { FollowUp } from '@/services/types';
import type { Role } from '@/lib/rbac';
import { taskCount } from '@/features/insiden/logic/list';
import { TasksPage } from '@/features/insiden/pages/TasksPage';
import { IncidentReviewPage } from '@/features/insiden/pages/IncidentReviewPage';
import { PicHandlingPage } from '@/features/insiden/pages/PicHandlingPage';
import { TindakLanjutDetailPage } from './TindakLanjutDetailPage';
import { TindakLanjutBaruPage } from './TindakLanjutBaruPage';
import { TindakLanjutListPage } from './TindakLanjutListPage';
import { setDemoNow } from '@/services/mock/clock';
import { TL_NOW } from '@/services/mock/workflow.followup';

const INS = 'INS-SEN-2026-0007';
/** TL Rudi (PIC) dengan pemberi tugas Andi, sumber INS-0010 Dalam penanganan. TL-0041 kini Diperiksa sendiri oleh Andi (K6). */
const TL = 'TL-SEN-2026-0035';
const store = () => useDemoStore.getState();
const fu = (no: string) => store().followUps.find((f) => f.no === no)!;
const asRole = (r: Role) => store().setRole(r);
const patchFu = (no: string, p: Partial<FollowUp>) =>
  useDemoStore.setState({ followUps: store().followUps.map((f) => (f.no === no ? { ...f, ...p } : f)) });
const submitted = (no: string) =>
  patchFu(no, { status: 'menunggu-verifikasi', submittedAt: '2026-11-05T09:12:00', evidence: [{ name: 'a.jpg', sizeKb: 1 }, { name: 'b.jpg', sizeKb: 1 }] });

/** Insiden sumber dijalankan (seed 0007 masih Menunggu pemeriksaan): Dalam penanganan, PIC Andi Pratama. */
const runIncident = (no = INS) =>
  useDemoStore.setState({
    incidents: store().incidents.map((i) =>
      i.no === no ? { ...i, status: 'dalam-penanganan' as const, pic: 'Andi Pratama', handleDueAt: '2026-11-02T10:00:00' } : i,
    ),
  });

const renderDetail = (no: string, role?: Role, entry = `/tindak-lanjut/${no}`) => {
  if (role) asRole(role);
  return render(
    <MemoryRouter initialEntries={[entry]}>
      <Routes><Route path="/tindak-lanjut/:no" element={<TindakLanjutDetailPage />} /></Routes>
    </MemoryRouter>,
  );
};
const renderList = (role: Role, entry = '/tindak-lanjut') => {
  asRole(role);
  return render(<MemoryRouter initialEntries={[entry]}><TindakLanjutListPage /></MemoryRouter>);
};
const tableRows = () => within(screen.getByRole('table', { name: 'Tabel tindak lanjut' })).getAllByRole('row').slice(1);
const stripValue = (key: string) => document.querySelector(`[data-strip="${key}"] .v`)!.textContent;

beforeEach(() => {
  localStorage.clear();
  store().resetDemo();
  // data contoh TL disusun untuk 5 Nov 2026 (TL_NOW); jalur demo memakai satu jam demo, jadi jam diset eksplisit di uji ini
  setDemoNow(TL_NOW);
  runIncident();
});

describe('Modul Tindak lanjut · detail dan alur status (TLJ-01)', () => {
  it('(T14N) satu kartu Pengerjaan: unggah bukti tidak mengubah status, catatan pertama mulai Dikerjakan, Ajukan nonaktif tanpa bukti', () => {
    renderDetail(TL, 'pic-tl');
    const card = screen.getByRole('region', { name: 'Pengerjaan' });
    expect(within(card).getByLabelText('Status tindak lanjut')).toBeInTheDocument();
    expect(within(card).getByText('1 · Catatan progres')).toBeInTheDocument();
    expect(within(card).getByText('2 · Selesaikan')).toBeInTheDocument();
    expect(within(card).getByRole('button', { name: 'Ajukan selesai' })).toHaveAttribute('aria-disabled', 'true');
    expect(within(card).getByText('Lampirkan minimal satu bukti untuk mengajukan selesai.')).toBeInTheDocument();
    fireEvent.click(within(card).getByRole('button', { name: 'Pilih file' }));
    expect(fu(TL)).toMatchObject({ status: 'belum-dimulai' });
    expect(fu(TL).evidence).toHaveLength(1);
    expect(within(card).getByText('Andi Pratama memeriksa. Bukti terkunci setelah diajukan.')).toBeInTheDocument();
    fireEvent.change(within(card).getByLabelText('Catatan progres'), { target: { value: 'Material pagar sudah tiba.' } });
    fireEvent.click(within(card).getByRole('button', { name: 'Lampirkan foto' }));
    fireEvent.click(within(card).getByRole('button', { name: 'Tambah catatan' }));
    expect(fu(TL).status).toBe('berjalan');
    expect(fu(TL).history.at(-1)).toMatchObject({ by: 'Rudi Hartono', text: 'Mulai dikerjakan.' });
    expect(within(screen.getByRole('region', { name: 'Pengerjaan' })).getByText(/1 foto progres/)).toBeInTheDocument();
  });

  it('(a) PIC memulai tanpa toast, melampirkan bukti, mengajukan selesai, lalu menarik pengajuan dari header', () => {
    renderDetail(TL, 'pic-tl');
    fireEvent.click(screen.getByRole('button', { name: 'Mulai kerjakan' }));
    expect(fu(TL).status).toBe('berjalan');
    expect(screen.queryByRole('status')).toBeNull(); // U-1 #6
    fireEvent.click(screen.getByRole('button', { name: 'Pilih file' }));
    fireEvent.change(screen.getByLabelText('Catatan penyelesaian'), { target: { value: 'Lampu terpasang dan menyala.' } });
    fireEvent.click(screen.getByRole('button', { name: 'Ajukan selesai' }));
    const dlg = screen.getByRole('dialog', { name: 'Ajukan selesai?' });
    expect(within(dlg).getByText('Bukti dikunci dan Andi Pratama akan memeriksa.')).toBeInTheDocument();
    expect(within(dlg).getByText('Lampu terpasang dan menyala.')).toBeInTheDocument();
    fireEvent.click(within(dlg).getByRole('button', { name: 'Ajukan selesai' }));
    expect(fu(TL).status).toBe('menunggu-verifikasi');
    expect(screen.getByText('Tindak lanjut diajukan untuk diperiksa.')).toBeInTheDocument();
    expect(screen.getByText('2 · Pengajuan selesai')).toBeInTheDocument();
    expect(screen.getAllByRole('button', { name: 'Tarik pengajuan' }).length).toBe(2); // header + kaki kartu (D-09)
    fireEvent.click(screen.getAllByRole('button', { name: 'Tarik pengajuan' })[0]);
    expect(fu(TL).status).toBe('berjalan');
    expect(fu(TL).history.at(-1)?.text).toBe('Menarik pengajuan.');
  });

  it('(b) pemberi tugas memeriksa di satu halaman lalu menyetujui', () => {
    submitted('TL-SEN-2026-0039');
    renderDetail('TL-SEN-2026-0039', 'pic');
    expect(screen.getByRole('heading', { name: 'Periksa hasil tindak lanjut' })).toBeInTheDocument();
    expect(screen.getByRole('group', { name: 'Keputusan pemeriksaan' })).toBeInTheDocument();
    expect(within(screen.getByRole('region', { name: 'Rincian' })).getByText('Pencegahan')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: /Setujui selesai/ }));
    const dlg = screen.getByRole('dialog', { name: 'Setujui penyelesaian?' });
    expect(within(dlg).getByText('Tindak lanjut menjadi Selesai dan bukti menjadi resmi. Status ini tidak bisa dibuka kembali.')).toBeInTheDocument();
    fireEvent.click(within(dlg).getByRole('button', { name: 'Setujui' }));
    expect(fu('TL-SEN-2026-0039').status).toBe('selesai');
    expect(screen.getByText('Tindak lanjut TL-SEN-2026-0039 selesai.')).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Hasil' })).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /Setujui selesai|Kembalikan|Ajukan selesai|Batalkan|Ubah tenggat/ })).toBeNull();
  });

  it('(c) Kembalikan tanpa alasan ditolak; dengan alasan PIC melihat banner; pengajuan ulang menampilkan Dikembalikan sebelumnya + Baru', () => {
    submitted(TL);
    const { unmount } = renderDetail(TL, 'pic');
    fireEvent.click(screen.getByRole('button', { name: /Kembalikan/ }));
    const dlg = screen.getByRole('dialog', { name: 'Kembalikan ke PIC' });
    fireEvent.click(within(dlg).getByRole('button', { name: 'Kembalikan' }));
    expect(fu(TL).status).toBe('menunggu-verifikasi');
    expect(within(dlg).getByText('Tulis alasan minimal 10 karakter.')).toBeInTheDocument();
    fireEvent.change(within(dlg).getByLabelText('Alasan'), { target: { value: 'Foto belum menunjukkan sisi luar pagar.' } });
    fireEvent.click(within(dlg).getByRole('button', { name: 'Kembalikan' }));
    expect(fu(TL)).toMatchObject({ status: 'dikembalikan', returnReason: 'Foto belum menunjukkan sisi luar pagar.', returnedBy: 'Andi Pratama' });
    expect(screen.getByText('Tindak lanjut dikembalikan ke Rudi Hartono.')).toBeInTheDocument();
    unmount();

    const r2 = renderDetail(TL, 'pic-tl');
    expect(screen.getByText(/Dikembalikan oleh Andi Pratama/)).toBeInTheDocument();
    expect(screen.getByText('Keterlambatan dihitung lagi sejak dikembalikan.')).toBeInTheDocument();
    expect(screen.getAllByText('Dikembalikan', { selector: '.p-tag' }).length).toBeGreaterThan(0);
    patchFu(TL, { evidence: [...fu(TL).evidence, { name: 'baru.jpg', sizeKb: 5, at: '2026-11-20T09:00:00' }] });
    submitted(TL);
    patchFu(TL, { evidence: [{ name: 'a.jpg', sizeKb: 1, at: '2026-11-01T09:00:00' }, { name: 'baru.jpg', sizeKb: 5, at: '2026-11-20T09:00:00' }] });
    r2.unmount();
    renderDetail(TL, 'pic');
    expect(screen.getByRole('note', { name: 'Dikembalikan sebelumnya' })).toHaveTextContent('Foto belum menunjukkan sisi luar pagar.');
    expect(screen.getAllByText('Baru')).toHaveLength(1);
  });

  it('(d) Gabung insiden membatalkan tindak lanjut anak', () => {
    const child: FollowUp = { ...fu('TL-SEN-2026-0034'), no: 'TL-SEN-2026-0090', incidentNo: 'INS-SEN-2026-0009', status: 'berjalan', returnReason: undefined };
    useDemoStore.setState({ followUps: [child, ...store().followUps] });
    asRole('pejabat');
    const { unmount } = render(
      <MemoryRouter initialEntries={['/insiden/INS-SEN-2026-0009/review']}>
        <Routes>
          <Route path="/insiden/:no/review" element={<IncidentReviewPage />} />
          <Route path="/insiden" element={<div>daftar</div>} />
        </Routes>
      </MemoryRouter>,
    );
    fireEvent.click(screen.getByRole('radio', { name: /Pencurian kabel listrik sumur ADR-07/ }));
    fireEvent.click(screen.getByRole('button', { name: 'Gabung ke INS-SEN-2026-0007' }));
    fireEvent.click(within(screen.getByRole('dialog', { name: 'Gabung laporan ini?' })).getByRole('button', { name: 'Gabung' }));
    expect(fu('TL-SEN-2026-0090')).toMatchObject({ status: 'dibatalkan', cancelledBy: 'Sistem' });
    expect(fu('TL-SEN-2026-0041').status).toBe('belum-dimulai');
    unmount();

    renderDetail('TL-SEN-2026-0090', 'pic-tl');
    expect(screen.getAllByText(/Insiden sumber INS-SEN-2026-0009 digabung ke INS-SEN-2026-0007/).length).toBeGreaterThan(0);
    expect(screen.getAllByText('Dibatalkan', { selector: '.p-tag' }).length).toBeGreaterThan(0);
    expect(screen.queryByRole('button', { name: /Ajukan selesai/ })).toBeNull();
  });

  it('(e) pemberi tugas mengubah tenggat, mengganti PIC, dan membatalkan; alasan wajib 10 karakter', () => {
    renderDetail(TL, 'pic');
    fireEvent.click(screen.getByRole('button', { name: 'Ubah tenggat' }));
    let dlg = screen.getByRole('dialog', { name: 'Ubah tenggat' });
    expect(within(dlg).getByText(/Tenggat awal 6 Nov 2026 tetap tercatat/)).toBeInTheDocument();
    fireEvent.change(within(dlg).getByLabelText('Tenggat baru'), { target: { value: '2026-11-11' } });
    fireEvent.click(within(dlg).getByRole('button', { name: 'Ubah tenggat' }));
    expect(fu(TL).dueAt).toBe('2026-11-06T17:00:00');
    expect(within(dlg).getByText('Tulis alasan minimal 10 karakter.')).toBeInTheDocument();
    fireEvent.change(within(dlg).getByLabelText('Alasan'), { target: { value: 'Vendor panel beton mundur jadwal.' } });
    fireEvent.click(within(dlg).getByRole('button', { name: 'Ubah tenggat' }));
    expect(fu(TL)).toMatchObject({ dueAt: '2026-11-11T17:00:00', dueAtOriginal: '2026-11-06T17:00:00' });
    expect(screen.getByText('Tenggat diubah menjadi 11 Nov 2026.')).toBeInTheDocument();
    expect(within(screen.getByRole('region', { name: 'Rincian' })).getByText('Tenggat awal')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'Ganti PIC' }));
    dlg = screen.getByRole('dialog', { name: 'Ganti PIC' });
    fireEvent.change(within(dlg).getByLabelText('PIC baru'), { target: { value: 'Joko Susilo' } });
    fireEvent.change(within(dlg).getByLabelText('Alasan'), { target: { value: 'Rudi sedang cuti dua minggu.' } });
    fireEvent.click(within(dlg).getByRole('button', { name: 'Ganti PIC' }));
    expect(fu(TL).pic).toBe('Joko Susilo');

    fireEvent.click(screen.getByRole('button', { name: 'Batalkan' }));
    dlg = screen.getByRole('dialog', { name: 'Batalkan tindak lanjut?' });
    expect(within(dlg).getByText(/Data tidak dihapus/)).toBeInTheDocument();
    fireEvent.change(within(dlg).getByLabelText('Alasan'), { target: { value: 'Pekerjaan sudah dikerjakan pihak lain.' } });
    fireEvent.click(within(dlg).getByRole('button', { name: 'Batalkan tindak lanjut' }));
    expect(fu(TL).status).toBe('dibatalkan');
  });

  it('(f) perpanjangan: PIC meminta, pemberi tugas melihat banner lalu menyetujui; tenggat awal tetap tampil', () => {
    const { unmount } = renderDetail(TL, 'pic-tl');
    fireEvent.click(screen.getByRole('button', { name: 'Minta perpanjangan' }));
    const dlg = screen.getByRole('dialog', { name: 'Minta perpanjangan' });
    fireEvent.change(within(dlg).getByLabelText('Tenggat baru'), { target: { value: '2026-11-13' } });
    fireEvent.change(within(dlg).getByLabelText('Alasan'), { target: { value: 'Material dari vendor terlambat' } });
    fireEvent.click(within(dlg).getByRole('button', { name: 'Kirim permintaan' }));
    expect(fu(TL).ext).toMatchObject({ status: 'menunggu', date: '2026-11-13' });
    expect(screen.getByText('Permintaan perpanjangan dikirim ke Andi Pratama.')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Batalkan permintaan' })).toBeInTheDocument();
    unmount();

    renderDetail(TL, 'pic');
    const bn = screen.getByRole('region', { name: 'Permintaan perpanjangan' });
    expect(bn).toHaveTextContent('Rudi Hartono meminta tenggat diundur ke 13 Nov 2026: Material dari vendor terlambat');
    fireEvent.click(within(bn).getByRole('button', { name: 'Setujui' }));
    fireEvent.click(within(screen.getByRole('dialog', { name: 'Setujui perpanjangan?' })).getByRole('button', { name: 'Setujui' }));
    expect(fu(TL)).toMatchObject({ dueAt: '2026-11-13T17:00:00', dueAtOriginal: '2026-11-06T17:00:00', ext: { status: 'disetujui' } });
    const rincian = screen.getByRole('region', { name: 'Rincian' });
    expect(within(rincian).getByText('6 Nov 2026')).toBeInTheDocument();
  });

  it('(g) Diperiksa sendiri: dialog berjudul "Periksa pekerjaan Anda sendiri?"', () => {
    submitted('TL-SEN-2026-0041');
    renderDetail('TL-SEN-2026-0041', 'pic');
    expect(screen.getAllByText('Diperiksa sendiri').length).toBeGreaterThan(0);
    expect(screen.queryByRole('button', { name: 'Minta perpanjangan' })).toBeNull();
    fireEvent.click(screen.getByRole('button', { name: /Setujui selesai/ }));
    fireEvent.click(within(screen.getByRole('dialog', { name: 'Periksa pekerjaan Anda sendiri?' })).getByRole('button', { name: 'Setujui' }));
    expect(fu('TL-SEN-2026-0041').history.at(-1)?.text).toContain('Dikerjakan dan diperiksa sendiri');
  });

  it('(h) Rencana mitigasi tanpa Batalkan; tab Riwayat di header', () => {
    renderDetail('TL-SEN-2026-0032', 'pejabat');
    expect(screen.queryByRole('button', { name: 'Batalkan' })).toBeNull();
    expect(screen.getByText(/lakukan penilaian ulang risiko/)).toBeInTheDocument();
    expect(screen.getByRole('tab', { name: /Riwayat 2/ })).toBeInTheDocument();
  });

  it('SKK membuka TL insiden yang belum final: hanya baca, tanpa catatan progres; bukti bertag Belum diperiksa', () => {
    submitted('TL-SEN-2026-0039');
    renderDetail('TL-SEN-2026-0039', 'pengawas');
    expect(screen.queryByText('Tindak lanjut ini belum tersedia')).toBeNull();
    expect(screen.getAllByText('Belum diperiksa').length).toBeGreaterThan(0);
    expect(screen.queryByText('Catatan progres')).toBeNull();
    expect(screen.queryByRole('button', { name: /Setujui selesai|Kembalikan|Ajukan selesai|Mulai kerjakan|Ubah tenggat/ })).toBeNull();
  });
  it('SKK: draf bukti dan catatan progres tidak tampil', () => {
    renderDetail('TL-SEN-2026-0030', 'pengawas');
    expect(screen.getByText('Belum ada bukti yang diajukan.')).toBeInTheDocument();
    expect(screen.queryByText('jadwal-patroli-baru.pdf')).toBeNull();
    expect(screen.queryByText(/Pelatihan sesi pertama/)).toBeNull();
  });
  it('SKK: TL non-insiden yang belum final → "Tindak lanjut ini belum tersedia"', () => {
    renderDetail('TL-SEN-2026-0032', 'pengawas');
    expect(screen.getByText('Tindak lanjut ini belum tersedia')).toBeInTheDocument();
  });
});

describe('Modul Tindak lanjut · daftar (TL-D1..D5)', () => {
  it('pintasan Ditugaskan ke saya (bawaan), Saya tugaskan, Semua; diingat; kolom FR-TL-14; tanpa Papan', () => {
    const { unmount } = renderList('pic-tl');
    expect(screen.getByRole('radio', { name: 'Ditugaskan ke saya' })).toHaveAttribute('aria-checked', 'true');
    ['Nomor', 'Tindakan', 'Sumber', 'PIC', 'Pemberi tugas', 'Tenggat', 'Status'].forEach((h) => expect(screen.getByRole('columnheader', { name: new RegExp(h) })).toBeInTheDocument());
    expect(tableRows().every((r) => r.textContent!.includes('Rudi Hartono'))).toBe(true);
    expect(screen.queryByRole('button', { name: 'Papan' })).toBeNull();
    expect(screen.getAllByText('Perlu Anda kerjakan').length).toBeGreaterThan(0);
    fireEvent.click(screen.getByRole('radio', { name: 'Semua' }));
    unmount();
    renderList('pic-tl');
    expect(screen.getByRole('radio', { name: 'Semua' })).toHaveAttribute('aria-checked', 'true');
  });

  it('strip ringkasan sama dengan baris tabel dan klik angka menerapkan filter', () => {
    renderList('pejabat', '/tindak-lanjut?cakupan=all');
    const total = tableRows().length;
    const sum = ['belum', 'kerja', 'periksa', 'selesai'].reduce((n, k) => n + Number(stripValue(k)), 0);
    expect(sum).toBe(total);
    fireEvent.click(screen.getByRole('button', { name: /^Terlambat: \d+/ }));
    expect(tableRows().length).toBe(Number(stripValue('late')));
    expect(screen.getByRole('group', { name: 'Filter aktif' })).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: /^Dikerjakan: \d+/ }));
    expect(tableRows().length).toBe(Number(stripValue('kerja')));
  });

  it('filter Asal Arahan SKK dari URL; filter kosong menampilkan Hapus filter', () => {
    renderList('pejabat', '/tindak-lanjut?cakupan=all&asal=arahan');
    const nos = tableRows().map((r) => r.getAttribute('data-no'));
    expect(nos).toEqual(expect.arrayContaining(['TL-SEN-2026-0042', 'TL-SEN-2026-0028']));
    fireEvent.change(screen.getByLabelText('Cari nomor atau tindakan'), { target: { value: 'zzz' } });
    expect(screen.getByText('Tidak ada tindak lanjut yang cocok.')).toBeInTheDocument();
    fireEvent.click(screen.getAllByRole('button', { name: 'Hapus filter' })[0]);
    expect(tableRows().length).toBeGreaterThan(2);
  });

  it('tampilan SKK: tanpa pintasan, kolom KKKS, TL insiden berjalan tampil, non-insiden belum final tidak; strip hanya final', () => {
    renderList('pengawas');
    expect(screen.getByRole('columnheader', { name: 'KKKS' })).toBeInTheDocument();
    expect(screen.queryByRole('radio', { name: 'Ditugaskan ke saya' })).toBeNull();
    expect(screen.getByText('Perbaiki pagar sisi panel ADR-07 dengan panel beton')).toBeInTheDocument();
    expect(screen.queryByText('Pasang sensor getar pada kotak panel cluster ADR')).toBeNull();
    expect(screen.getByText('Pasang CCTV di jalur truk logistik')).toBeInTheDocument();
    const fin = tableRows().filter((r) => /Selesai|Dibatalkan/.test(r.textContent!)).length;
    expect(Number(stripValue('selesai')) + Number(stripValue('batal'))).toBeLessThanOrEqual(fin);
  });

  it('keadaan memuat, gagal muat, dan kosong Ditugaskan ke saya', () => {
    const { unmount } = renderList('pic', '/tindak-lanjut?state=memuat');
    expect(screen.getByLabelText('Memuat daftar')).toBeInTheDocument();
    unmount();
    const r2 = renderList('pic', '/tindak-lanjut?state=gagal');
    expect(screen.getByRole('link', { name: 'Muat ulang' })).toBeInTheDocument();
    r2.unmount();
    renderList('pelapor');
    expect(screen.getByText('Tidak ada tugas untuk Anda.')).toBeInTheDocument();
    expect(screen.getByText('Tindak lanjut dibuat dari halaman insiden, kerawanan, atau observasi.')).toBeInTheDocument();
  });

  it('Tambah tindak lanjut Arahan SKK lewat dialog yang sama (F-2)', () => {
    renderList('pejabat', '/tindak-lanjut?tambah=arahan');
    const dlg = screen.getByRole('dialog', { name: 'Buat tindak lanjut' });
    expect(within(dlg).queryByRole('radiogroup', { name: 'Tujuan' })).toBeNull();
    fireEvent.click(within(dlg).getByRole('button', { name: 'Tugaskan' }));
    expect(within(dlg).getByText('Pilih tanggal arahan.')).toBeInTheDocument();
    fireEvent.change(within(dlg).getByLabelText('Tanggal arahan'), { target: { value: '2026-10-27' } });
    fireEvent.change(within(dlg).getByLabelText('Cara penyampaian'), { target: { value: 'Rapat' } });
    fireEvent.change(within(dlg).getByLabelText('Pemberi arahan'), { target: { value: 'Bambang Sutrisno, SKK Migas' } });
    fireEvent.change(within(dlg).getByLabelText('Tindakan'), { target: { value: 'Perketat patroli malam di KM 20' } });
    fireEvent.change(within(dlg).getByLabelText('Jenis tindakan'), { target: { value: 'Patroli' } });
    fireEvent.focus(within(dlg).getByRole('combobox', { name: 'PIC' }));
    fireEvent.click(within(dlg).getByRole('option', { name: /Joko Susilo/ }));
    fireEvent.click(within(dlg).getByRole('button', { name: 'Tugaskan' }));
    expect(store().followUps[0]).toMatchObject({ no: 'TL-SEN-2026-0046', sourceKind: 'arahan', pic: 'Joko Susilo', jenis: 'Patroli', createdBy: 'Sari Wulandari' });
  });
});

describe('Modul Tindak lanjut · Tugas saya dan pembuatan', () => {
  it('Tugas saya: Rudi mengerjakan; Andi memeriksa dan memutus perpanjangan', () => {
    asRole('pic-tl');
    const { unmount } = render(<MemoryRouter><TasksPage /></MemoryRouter>);
    expect(screen.getAllByText('Dikembalikan').length).toBe(1);
    const n = screen.getAllByRole('link', { name: 'Kerjakan' }).length;
    expect(n).toBeGreaterThanOrEqual(2);
    expect(taskCount(store().incidents, 'pic-tl', store().followUps)).toBe(n);
    unmount();

    submitted('TL-SEN-2026-0039');
    asRole('pic');
    render(<MemoryRouter><TasksPage /></MemoryRouter>);
    expect(screen.getAllByRole('link', { name: 'Periksa' }).some((a) => a.getAttribute('href') === '/tindak-lanjut/TL-SEN-2026-0039')).toBe(true);
    expect(screen.getAllByText('Periksa tindak lanjut').length).toBeGreaterThan(0);
    expect(screen.getAllByRole('link', { name: 'Putuskan' }).some((a) => a.getAttribute('href') === '/tindak-lanjut/TL-SEN-2026-0028')).toBe(true);
    expect(screen.getByText('Perpanjangan tenggat')).toBeInTheDocument();
  });

  it('Buat tindak lanjut dari halaman Tangani: Tujuan wajib, PIC combobox, 5 hari kerja = 6 Nov, toast U-1 #5', () => {
    setDemoNow('2026-10-30T16:05:00'); // TL_CREATE_NOW: 5 hari kerja = 6 Nov
    asRole('pic');
    render(
      <MemoryRouter initialEntries={[`/tindak-lanjut/baru?insiden=${INS}&dari=pic`]}>
        <Routes>
          <Route path="/tindak-lanjut/baru" element={<TindakLanjutBaruPage />} />
          <Route path="/insiden/:no" element={<PicHandlingPage />} />
          <Route path="/insiden/:no/tangani" element={<PicHandlingPage mode="tangani" />} />
        </Routes>
      </MemoryRouter>,
    );
    const dlg = screen.getByRole('dialog', { name: 'Buat tindak lanjut' });
    expect(within(dlg).getByText('Perkiraan 6 Nov 2026.')).toBeInTheDocument();
    fireEvent.click(within(dlg).getByRole('button', { name: 'Tugaskan' }));
    expect(within(dlg).getByText('Pilih tujuan tindak lanjut.')).toBeInTheDocument();
    expect(within(dlg).getByText('Pilih siapa yang mengerjakan.')).toBeInTheDocument();
    fireEvent.change(within(dlg).getByLabelText('Tindakan'), { target: { value: 'Tambah CCTV di sisi panel' } });
    fireEvent.change(within(dlg).getByLabelText('Jenis tindakan'), { target: { value: 'Teknologi/CCTV' } });
    fireEvent.click(within(dlg).getByRole('radio', { name: 'Pencegahan' }));
    fireEvent.focus(within(dlg).getByRole('combobox', { name: 'PIC' }));
    expect(within(dlg).getByRole('option', { name: /Rudi Hartono.*tindak lanjut aktif/ })).toBeInTheDocument();
    fireEvent.click(within(dlg).getByRole('option', { name: /Rudi Hartono/ }));
    fireEvent.click(within(dlg).getByRole('button', { name: 'Tugaskan' }));
    expect(store().followUps[0]).toMatchObject({ no: 'TL-SEN-2026-0046', pic: 'Rudi Hartono', dueAt: '2026-11-06T17:00:00', status: 'belum-dimulai', tujuan: 'pencegahan', jenis: 'Teknologi/CCTV' });
    expect(screen.getByText('Tindak lanjut TL-SEN-2026-0046 ditugaskan ke Rudi Hartono.')).toBeInTheDocument();
  });

  it('tujuan=pencegahan di URL mengisi Tujuan Pencegahan (pintu masuk Dashboard); memilih diri sendiri → Diperiksa sendiri', () => {
    asRole('pic');
    render(
      <MemoryRouter initialEntries={[`/tindak-lanjut/baru?insiden=${INS}&tujuan=pencegahan`]}>
        <Routes><Route path="/tindak-lanjut/baru" element={<TindakLanjutBaruPage />} /></Routes>
      </MemoryRouter>,
    );
    const dlg = screen.getByRole('dialog', { name: 'Buat tindak lanjut' });
    expect(within(dlg).getByRole('radio', { name: 'Pencegahan' })).toHaveAttribute('aria-checked', 'true');
    fireEvent.focus(within(dlg).getByRole('combobox', { name: 'PIC' }));
    fireEvent.click(within(dlg).getByRole('option', { name: /Andi Pratama/ }));
    expect(within(dlg).getByText('Diperiksa sendiri')).toBeInTheDocument();
  });

  it('Jadikan tindak lanjut dari saran pemeriksa mengisi Tindakan dan menandai langkah', () => {
    useDemoStore.setState({
      incidents: store().incidents.map((i) => (i.no === INS ? { ...i, forwardedSteps: ['Ganti kabel dan pastikan pengamanan panel.'] } : i)),
    });
    asRole('pic');
    render(
      <MemoryRouter initialEntries={[`/insiden/${INS}`]}>
        <Routes><Route path="/insiden/:no" element={<PicHandlingPage />} /></Routes>
      </MemoryRouter>,
    );
    fireEvent.click(screen.getByRole('button', { name: /Jadikan tindak lanjut/ }));
    const dlg = screen.getByRole('dialog', { name: 'Jadikan tindak lanjut' });
    expect(within(dlg).getByText(/Dari saran pemeriksa · Sari Wulandari/)).toBeInTheDocument();
    expect(within(dlg).getByLabelText('Tindakan')).toHaveValue('Ganti kabel dan pastikan pengamanan panel.');
    fireEvent.change(within(dlg).getByLabelText('Jenis tindakan'), { target: { value: 'Perbaikan aset' } });
    fireEvent.click(within(dlg).getByRole('radio', { name: 'Pemulihan' }));
    fireEvent.focus(within(dlg).getByRole('combobox', { name: 'PIC' }));
    fireEvent.click(within(dlg).getByRole('option', { name: /Dedi Kurniawan/ }));
    fireEvent.click(within(dlg).getByRole('button', { name: 'Tugaskan' }));
    expect(store().followUps[0]).toMatchObject({ source: 'saran-verifikator', sourceLabel: 'Sari Wulandari', pic: 'Dedi Kurniawan', tujuan: 'pemulihan' });
    expect(store().incidents.find((i) => i.no === INS)?.handling?.stepsDone).toContain('Ganti kabel dan pastikan pengamanan panel.');
  });
});
