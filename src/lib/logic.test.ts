import { describe, expect, it } from 'vitest';
import { lossSeverity, type LossThresholds } from './severity';
import { handlingDeadline } from './deadline';
import { typeGuard, storyWarning } from './reportType';
import { formatRupiah, formatWibFull } from './format';

const T: LossThresholds = { rendah: 1_000, sedang: 10_000, tinggi: 100_000, kritis: 1_000_000 };

// Aturan PTK keparahan dan keadaan: lihat severity.test.ts (prompt 10 Des P0-1).
describe('lossSeverity', () => {
  it('kerugian dikonversi kurs dan memakai ambang dari konfigurasi', () => {
    expect(lossSeverity(16_000_000 * 20, 16_000, T)).toBe('sedang');
    expect(lossSeverity(16_000_000 * 20, 16_000, { ...T, sedang: 50_000 })).toBe('rendah');
  });
});

describe('handlingDeadline', () => {
  const cfg = { kritis: 1, tinggi: 3, sedang: 7, rendah: 14, 'sangat-rendah': 14 };
  it('menambah hari sejak registrasi sesuai konfigurasi', () => {
    expect(handlingDeadline('2026-11-18T10:42:00', 'tinggi', cfg)).toBe('2026-11-23T10:42:00');
    expect(handlingDeadline('2026-11-18T10:42:00', 'kritis', { ...cfg, kritis: 2 })).toBe('2026-11-20T10:42:00');
  });
});

describe('pengaman jenis laporan', () => {
  it('Ya → insiden, kerawanan terkunci', () => {
    expect(typeGuard('ya')).toEqual({ kind: 'insiden', lockKerawanan: true, suggestKerawanan: false });
  });
  it('Tidak → kerawanan bertanda Saran', () => {
    expect(typeGuard('tidak').suggestKerawanan).toBe(true);
  });
  it('Belum tahu → insiden tanpa kunci', () => {
    expect(typeGuard('belum')).toEqual({ kind: 'insiden', lockKerawanan: false, suggestKerawanan: false });
  });
  it('peringatan cerita', () => {
    expect(storyWarning('Kabel panel dicuri semalam')).toBe('dicuri');
    expect(storyWarning('Pagar tampak miring')).toBeNull();
  });
});

describe('format id-ID', () => {
  it('Rupiah dan waktu WIB', () => {
    expect(formatRupiah(18_500_000)).toBe('Rp18.500.000');
    expect(formatWibFull('2026-10-28T07:00:00')).toBe('28 Okt 2026, 07:00 WIB');
  });
});
