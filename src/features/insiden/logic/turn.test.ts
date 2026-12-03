// Penanda "Berikutnya" di menu peran (alat demo, 3 Des 2026).
import { describe, expect, it } from 'vitest';
import type { FollowUp, Incident } from '@/services/types';
import { turnMarks } from './turn';

const inc = (p: Partial<Incident>): Incident =>
  ({ no: 'INS-SEN-2026-0042', title: 'Uji', category: 'Pencurian', location: 'ADR-07', area: '', wk: 'WK Andalas Darat', org: 'PT', severity: 'sedang', occurredAt: '2026-10-28T01:00:00', status: 'draf', pic: null, reporter: 'Budi Santoso', ...p }) as Incident;
const fu = (p: Partial<FollowUp>): FollowUp => ({ no: 'TL-SEN-2026-0050', incidentNo: 'INS-SEN-2026-0042', pic: 'Rudi Hartono', status: 'berjalan', ...p }) as FollowUp;

describe('turnMarks', () => {
  it('Draf dan Perlu perbaikan: pelapor', () => {
    expect(turnMarks(inc({ status: 'draf' }), []).pelapor).toEqual({ kind: 'next', text: 'Lanjutkan draf INS-SEN-2026-0042' });
    expect(turnMarks(inc({ status: 'perlu-perbaikan' }), []).pelapor?.text).toBe('Perbaiki INS-SEN-2026-0042');
  });
  it('Menunggu pemeriksaan: Sari Berikutnya; Tinggi → Hendra Diberi tahu', () => {
    const m = turnMarks(inc({ status: 'review-internal', severity: 'tinggi' }), []);
    expect(m.pejabat).toEqual({ kind: 'next', text: 'Periksa INS-SEN-2026-0042' });
    expect(m.pengawas).toEqual({ kind: 'notified', text: 'Lihat INS-SEN-2026-0042 · belum diperiksa' });
    expect(turnMarks(inc({ status: 'review-internal' }), []).pengawas).toBeUndefined();
    expect(turnMarks(inc({ status: 'review-internal', reviewers: ['Dewi Anggraini'] }), []).pejabat).toBeUndefined();
  });
  it('Dalam penanganan → PIC; Menunggu penutupan → Pejabat', () => {
    expect(turnMarks(inc({ status: 'dalam-penanganan', pic: 'Andi Pratama' }), []).pic?.text).toBe('Tangani INS-SEN-2026-0042');
    expect(turnMarks(inc({ status: 'minta-ditutup', pic: 'Andi Pratama' }), []).pejabat?.text).toBe('Periksa penutupan INS-SEN-2026-0042');
  });
  it('Ditutup: TL berjalan → PIC TL; TL diajukan selesai → PIC insiden', () => {
    const i = inc({ status: 'ditutup', pic: 'Andi Pratama' });
    expect(turnMarks(i, [fu({})])['pic-tl']?.text).toBe('Kerjakan TL-SEN-2026-0050');
    expect(turnMarks(i, [fu({ status: 'menunggu-verifikasi' })]).pic?.text).toBe('Periksa TL TL-SEN-2026-0050');
    expect(turnMarks(i, [fu({ status: 'selesai' })])).toEqual({});
  });
});
