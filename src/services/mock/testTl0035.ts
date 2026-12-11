// Khusus uji: TL-SEN-2026-0035 dalam keadaan Belum dimulai (seed sebelum Detail TL 11 Des).
// Seed demo kini Dikerjakan (dibuat 22 Okt, mulai 23 Okt); uji alur PIC dari awal (Mulai kerjakan, unggah bukti saat Belum dimulai,
// catatan pertama memulai) memakai keadaan lama ini lewat helper di bawah.
import type { FollowUp } from '../types';

export const TL_0035 = 'TL-SEN-2026-0035';

/** Daftar TL dengan TL-0035 dikembalikan ke Belum dimulai (dibuat 26 Okt 09.40, tanpa catatan, bukti, atau riwayat mulai). */
export const tl0035Belum = (list: FollowUp[]): FollowUp[] =>
  list.map((f) => (f.no !== TL_0035 ? f : {
    ...f,
    status: 'belum-dimulai',
    createdAt: '2026-10-26T09:40:00',
    tujuan: 'pemulihan',
    expectedEvidence: 'Foto lampu terpasang dan menyala malam hari',
    notes: [],
    evidence: [],
    history: [{ at: '2026-10-26T09:40:00', by: f.createdBy, text: `Membuat tindak lanjut dan menugaskan ke ${f.pic}.` }],
  }));

/** State seed dengan TL-0035 Belum dimulai. */
export const withTl0035Belum = <S extends { followUps?: FollowUp[] }>(s: S): S => ({ ...s, followUps: tl0035Belum(s.followUps ?? []) });
