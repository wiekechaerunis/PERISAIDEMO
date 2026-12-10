import { describe, expect, it } from 'vitest';
import type { FollowUp } from '@/services/types';
import {
  EMPTY_TL_FILTER, deadlineLong, deadlineOf, deadlineShort, filterFromParams, filterToParams, matchesTl, perluAnda, stripKkks, stripSkk, visibleFollowUps,
} from './followups';
import { dueFromDuration, isOnTime } from '@/services/mock/workflow.followup';

const fu = (p: Partial<FollowUp>): FollowUp => ({
  no: 'TL-SEN-2026-0001', incidentNo: 'INS-SEN-2026-0007', action: 'Tindakan', pic: 'Rudi Hartono', dueAt: '2026-11-09T17:00:00',
  status: 'belum-dimulai', createdBy: 'Andi Pratama', createdAt: '2026-11-01T09:00:00', source: 'manual', evidence: [], notes: [], history: [], ...p,
} as FollowUp);

describe('Penanda tenggat (FR-TL-15)', () => {
  it('sisa, mendekati, terlambat, berhenti saat diajukan', () => {
    expect(deadlineShort(deadlineOf(fu({ dueAt: '2026-11-20T17:00:00' }), '2026-11-05T09:00:00'))).toBe('11 hari lagi');
    const soon = deadlineOf(fu({}), '2026-11-05T09:00:00')!;
    expect(soon).toMatchObject({ soon: true, late: false });
    expect(deadlineLong(soon)).toBe('2 hari kerja lagi');
    expect(deadlineShort(deadlineOf(fu({ dueAt: '2026-11-03T17:00:00' }), '2026-11-05T09:00:00'))).toBe('Terlambat 2 hari');
    // Menunggu pemeriksaan: dihitung sampai tanggal pengajuan, bukan hari ini
    const frozen = deadlineOf(fu({ status: 'menunggu-pemeriksaan', dueAt: '2026-11-03T17:00:00', submittedAt: '2026-11-04T10:00:00' }), '2026-11-20T09:00:00')!;
    expect(frozen).toMatchObject({ n: -1, late: true, frozen: true });
    expect(deadlineOf(fu({ status: 'selesai' }))).toBeNull();
  });
});

describe('Durasi tenggat (FR-TL-08)', () => {
  it('1 minggu dari Senin 19 Okt = 26 Okt; 1 bulan dari 15 Okt = Senin 16 Nov', () => {
    expect(dueFromDuration('2026-10-19', 1, 'minggu')).toBe('2026-10-26');
    expect(dueFromDuration('2026-10-15', 1, 'bulan')).toBe('2026-11-16');
    expect(dueFromDuration('2026-10-30T16:05:00', 5, 'hari')).toBe('2026-11-06');
  });
});

describe('Ketepatan memakai tenggat awal (FR-TL-27, 33)', () => {
  it('SK-03 tepat waktu walau disetujui setelah tenggat; SK-05 dinilai dari tenggat awal', () => {
    expect(isOnTime(fu({ status: 'selesai', dueAt: '2026-11-06T17:00:00', submittedAt: '2026-11-05T10:00:00', finishedAt: '2026-11-05T10:00:00', verifiedAt: '2026-11-10T09:00:00' }))).toBe(true);
    expect(isOnTime(fu({ status: 'selesai', dueAt: '2026-11-13T17:00:00', dueAtOriginal: '2026-11-06T17:00:00', submittedAt: '2026-11-12T10:00:00' }))).toBe(false);
  });
});

describe('Filter, URL, strip', () => {
  it('filter bolak-balik lewat URL', () => {
    const x = { ...EMPTY_TL_FILTER, status: ['berjalan' as const], asal: ['arahan' as const], self: true, wk: 'WK Andalas Darat' };
    expect(filterFromParams(filterToParams(x, new URLSearchParams('q=pagar')))).toEqual(x);
  });
  it('Asal Arahan SKK menangkap sumber Arahan SKK dan TL insiden dari arahan (A-7)', () => {
    const x = { ...EMPTY_TL_FILTER, asal: ['arahan' as const] };
    expect(matchesTl(fu({ source: 'arahan-skk' }), x)).toBe(true);
    expect(matchesTl(fu({ source: 'arahan-skk', sourceKind: 'arahan', incidentNo: '' }), x)).toBe(true);
    expect(matchesTl(fu({}), x)).toBe(false);
  });
  it('strip KKKS dan SKK; SKK hanya menghitung final', () => {
    const rows = [fu({ dueAt: '2027-01-29T17:00:00' }), fu({ status: 'berjalan', dueAt: '2027-01-29T17:00:00' }), fu({ status: 'selesai', submittedAt: '2026-11-01T09:00:00' })];
    expect(stripKkks(rows).map((s) => s.value)).toEqual(['1', '1', '0', '1', '0', '100%']);
    expect(stripSkk(rows).map((s) => s.value)).toEqual(['1', '0', '0', '100%']);
  });
  it('SKK: TL insiden semua status; sumber lain hanya final (K1)', () => {
    const list = [fu({ no: 'a', status: 'berjalan' }), fu({ no: 'b', sourceKind: 'kerawanan', incidentNo: '', status: 'berjalan' }), fu({ no: 'c', sourceKind: 'kerawanan', incidentNo: '', status: 'selesai' })];
    expect(visibleFollowUps(list, [], 'pengawas').map((f) => f.no)).toEqual(['a', 'c']);
  });
  it('label Perlu Anda kerjakan / periksa', () => {
    expect(perluAnda(fu({}), 'Rudi Hartono')).toBe('Perlu Anda kerjakan');
    expect(perluAnda(fu({ status: 'menunggu-pemeriksaan' }), 'Andi Pratama')).toBe('Perlu Anda periksa');
    expect(perluAnda(fu({ status: 'berjalan', ext: { at: '', by: 'Rudi Hartono', date: '2026-11-13', reason: 'x', status: 'menunggu' } }), 'Andi Pratama')).toBe('Perpanjangan diminta');
  });
});
