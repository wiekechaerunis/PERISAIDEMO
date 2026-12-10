// Tim terlibat (paritas D-8, board P14 bagian 2, P14v2b Minta bantuan aparat, P14v2c Catat balasan).
// Mitra berkontrak/PKS memakai nama yang sama dengan PARTNER_OPTS supaya `partnerNames`/`partners` tetap terbaca layar lain.
import type { HandledBy } from '@/services/ai/types';
import type { Closure, TeamMember } from '@/services/types';
import { PARTNER_OPTS } from './handling';

/** Rincian kontrak/PKS mitra contoh (nomor dari board P14; Kodim dan Security internal: asumsi PD-3). */
const MITRA_REF: Record<string, { name: string; jenis: string; ref: string; personnel: number }> = {
  'PT Garda Nusantara Sejahtera · BUJP': { name: 'PT Garda Nusantara Sejahtera', jenis: 'BUJP', ref: 'Kontrak KTR-2026-0014', personnel: 4 },
  'Polres Musi Banyuasin · Polri': { name: 'Polres Musi Banyuasin', jenis: 'Polri', ref: 'PKS 2025-0031', personnel: 2 },
  'Kodim 0402 Musi Banyuasin · TNI': { name: 'Kodim 0402 Musi Banyuasin', jenis: 'TNI', ref: 'PKS 2025-0047', personnel: 2 },
  'Security internal': { name: 'Security internal', jenis: 'Internal', ref: 'Tim sendiri', personnel: 2 },
};

/** Mitra berkontrak/PKS yang bisa ditambahkan. */
export const MITRA: TeamMember[] = PARTNER_OPTS.map((p) => {
  const r = MITRA_REF[p.name];
  return { key: p.name, name: r?.name ?? p.name, jenis: r?.jenis ?? '', type: p.type, ref: r?.ref, personnel: r?.personnel ?? null };
});

export const APARAT_JENIS: [string, HandledBy][] = [['Polri', 'polri'], ['TNI AD', 'tni'], ['TNI AL', 'tni']];
/** Saran satuan di dialog Minta bantuan aparat; nama lain boleh diketik. */
export const SATUAN_SARAN = ['Kodim 0401/Muba', 'Polsek Sungai Lilin', 'Polres Musi Banyuasin', 'Lanal Palembang'];

export const BALASAN: [NonNullable<TeamMember['aid']>['reply'], string][] = [
  ['menunggu', 'Menunggu balasan'], ['disetujui', 'Disetujui'], ['ditolak', 'Ditolak'], ['tanpa', 'Tidak ada balasan'],
];

/** Tim dari draf penutupan; draf lama tanpa `team` dibentuk dari `partnerNames`. */
export function teamOf(c: Closure | undefined): TeamMember[] {
  if (c?.team) return c.team;
  return (c?.partnerNames ?? []).map((n) => MITRA.find((m) => m.key === n) ?? { key: n, name: n, jenis: '', type: 'int' as HandledBy, personnel: null });
}

/** Anggota yang dihitung sebagai mitra terlibat (bantuan yang ditolak/tidak dibalas tidak dihitung). */
const counted = (m: TeamMember) => !m.aid || m.aid.reply === 'menunggu' || m.aid.reply === 'disetujui';

/** Patch Closure dari daftar tim: `team` + `partnerNames` + `partners` (isian wajib Tim terlibat). */
export function teamPatch(team: TeamMember[]): Partial<Closure> {
  const on = team.filter(counted);
  return { team, partnerNames: on.map((m) => m.key), partners: [...new Set(on.map((m) => m.type))] };
}

/** "3 mitra · 6 personel · 1 menunggu balasan" (board P16). */
export function teamSummary(team: TeamMember[]): string {
  const on = team.filter(counted);
  if (on.length === 0) return 'Belum ada';
  const people = on.reduce((n, m) => n + (m.personnel ?? 0), 0);
  const wait = on.filter((m) => m.aid?.reply === 'menunggu').length;
  return [`${on.length} mitra`, people ? `${people} personel` : '', wait ? `${wait} menunggu balasan` : ''].filter(Boolean).join(' · ');
}

/** Tahap proses hukum di Catatan penanganan (board P14). Disimpan di teks catatan sebagai "Proses hukum: {tahap}". */
export const TAHAP_HUKUM = ['Tidak diproses hukum', 'Tertangkap tangan', 'Olah TKP', 'Dilaporkan ke polisi', 'BAP', 'Penyidikan', 'P21', 'Putusan'];
export const HUKUM_PREFIX = 'Proses hukum: ';

/** Tahap terakhir dari catatan penanganan. */
export function lastTahap(notes: { at: string; text: string }[]): { tahap: string; at: string } | null {
  for (let k = notes.length - 1; k >= 0; k--) {
    const line = notes[k].text.split('\n').find((l) => l.startsWith(HUKUM_PREFIX));
    if (line) return { tahap: line.slice(HUKUM_PREFIX.length).trim(), at: notes[k].at };
  }
  return null;
}
