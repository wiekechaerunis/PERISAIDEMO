// P5: format label batas pemeriksaan "Lewat {n} hari kerja" (logika batas tidak diubah).
import { describe, expect, it } from 'vitest';
import { lewatLabel } from './WaitingReviewCard';

describe('lewatLabel', () => {
  it('belum lewat atau lewat kurang dari 1 hari kerja: null', () => {
    expect(lewatLabel('2026-11-04T10:00:00+07:00', '2026-11-04T09:00:00+07:00')).toBeNull();
    expect(lewatLabel('2026-11-04T08:00:00+07:00', '2026-11-04T15:00:00+07:00')).toBeNull();
  });
  it('lewat 2 hari kerja (akhir pekan tidak dihitung)', () => {
    expect(lewatLabel('2026-10-30T08:00:00+07:00', '2026-11-03T08:00:00+07:00')).toBe('Lewat 2 hari kerja');
  });
});
