// Tim terlibat (paritas D-8): ringkasan, isian wajib partners, tahap proses hukum dari catatan.
import { describe, expect, it } from 'vitest';
import { MITRA, lastTahap, teamOf, teamPatch, teamSummary } from './team';
import type { TeamMember } from '@/services/types';

const aid = (reply: NonNullable<TeamMember['aid']>['reply']): TeamMember => ({
  key: 'Kodim 0401/Muba · TNI AD', name: 'Kodim 0401/Muba', jenis: 'TNI AD', type: 'tni', personnel: null, aid: { sentAt: '2026-10-29', reply },
});

describe('Tim terlibat', () => {
  it('ringkasan board P16 dan patch partners', () => {
    const team = [MITRA[0], MITRA[1], aid('menunggu')];
    expect(teamSummary(team)).toBe('3 mitra · 6 personel · 1 menunggu balasan');
    const p = teamPatch(team);
    expect(p.partnerNames).toHaveLength(3);
    expect(p.partners).toEqual(['bujp', 'polri', 'tni']);
  });
  it('bantuan ditolak tidak dihitung; draf lama dibentuk dari partnerNames', () => {
    expect(teamPatch([aid('ditolak')]).partners).toEqual([]);
    expect(teamSummary([])).toBe('Belum ada');
    expect(teamOf({ partnerNames: [MITRA[0].key] } as never)[0].ref).toBe('Kontrak KTR-2026-0014');
  });
  it('tahap proses hukum terakhir dari catatan', () => {
    expect(lastTahap([{ at: '2026-10-29T09:15', text: 'Lapor ke Polsek.\nProses hukum: Dilaporkan ke polisi' }, { at: '2026-10-30T09:00', text: 'Patroli.' }]))
      .toEqual({ tahap: 'Dilaporkan ke polisi', at: '2026-10-29T09:15' });
  });
});
