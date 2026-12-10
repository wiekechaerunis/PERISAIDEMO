// Data penanganan contoh untuk halaman kerja PIC (PS1: INS-0005 lewat tenggat dengan catatan). Tidak masuk seed.ts;
// panggil `withHandlingSeed(incidents)` di seedState bila ingin data ini ada di store.
import type { Incident } from '../types';

const PATCH: Record<string, (i: Incident) => Incident> = {
  'INS-SEN-2026-0005': (i) => ({
    ...i,
    timeline: [
      { at: '2026-10-09T07:50:00', by: 'Andi Pratama', text: 'Mengajukan laporan.' },
      { at: '2026-10-09T09:00:00', by: 'Sari Wulandari', text: 'Menyetujui insiden. PIC penanganan: Andi Pratama.' },
    ],
    handling: {
      notes: [{ at: '2026-10-09T15:20:00', by: 'Andi Pratama', text: 'Mediasi dengan kepala desa dan Polsek. Dua truk sudah lewat, dua masih tertahan.' }],
      // tambahan demo 11 Des: arahan SKK sumber TL-SEN-2026-0030
      directives: [{ at: '2026-10-12T09:15:00', by: 'Hendra Wijaya', text: 'Latih ulang regu jaga malam tentang rute patroli baru', followUp: true }],
    },
  }),
  // tambahan demo 11 Des: arahan SKK di Detail insiden, sumber TL-SEN-2026-0028
  'INS-SEN-2026-0010': (i) => ({
    ...i,
    handling: {
      notes: [{ at: '2026-10-16T14:00:00', by: 'Andi Pratama', text: 'Koordinasi dengan Polsek Banyuasin; patroli darat sekitar ADR-07 ditambah pada malam hari.' }],
      directives: [{ at: '2026-10-19T10:00:00', by: 'Hendra Wijaya', text: 'Jadwalkan patroli drone balasan di sekitar sumur ADR-07 tiap malam', followUp: true }],
    },
  }),
};

export const withHandlingSeed = (list: Incident[]): Incident[] => list.map((i) => PATCH[i.no]?.(i) ?? i);
