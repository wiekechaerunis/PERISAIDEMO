import { describe, expect, it } from 'vitest';
import { INC } from './dashboard';

describe('data demo Dashboard', () => {
  it('nomor insiden unik; jumlah per area sama dengan board', () => {
    const ids = (INC as unknown[][]).map((r) => String(r[0]));
    expect(ids.filter((id, i) => ids.indexOf(id) !== i)).toEqual([]);
    // paritas board 10 Des (A-11): data dasar = board (86 insiden + 7 seed Daftar = 93), tanpa Aceh dan Kalsul
    const per: Record<string, number> = {};
    (INC as unknown[][]).forEach((r) => { per[String(r[1])] = (per[String(r[1])] || 0) + 1; });
    expect(INC.length).toBe(86);
    expect(per).toEqual({ lgk: 17, bkl: 6, sik: 15, mub: 10, bny: 7, mre: 8, tjb: 6, idm: 7, krw: 7, bjn: 2, grs: 1 });
  });
});
