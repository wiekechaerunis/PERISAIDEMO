// Tim terlibat (A-9) satu sumber untuk Detail insiden (P12/P31/P24/P35) dan Dashboard (Upaya & mitigasi · Bantuan TNI/Polri).
// Laporan yang punya isian `detail.tim` memakainya apa adanya; laporan lama diturunkan dari `handledBy` dengan aturan tetap,
// jadi Dashboard dan Detail selalu menampilkan nama, personel, dan surat yang sama (jalur demo 11 Des, D0-3).
import type { Incident, TeamMember, TimMember } from '@/services/types';
import { formatDateShort } from '@/lib/format';

const kab = (i: Incident) => (i.area.split(' · ')[0] || '').replace(/^Kab\.\s*/, '').trim() || 'setempat';
const hash = (s: string) => { let h = 0; for (const ch of s) h = (h * 31 + ch.charCodeAt(0)) % 100_003; return h; };

/** Tim terlibat insiden: isian laporan, atau turunan tetap dari "Yang menangani" untuk laporan lama. */
const JENIS: Record<string, TimMember['jenis']> = { int: 'Security internal', bujp: 'BUJP', polri: 'Polri', tni: 'TNI AD' };
/** isian Tim terlibat dari Tangani insiden bagian 2 (paritas D-8) dalam bentuk TimMember */
const fromTeam = (t: TeamMember): TimMember => ({
  nama: t.name, jenis: JENIS[t.type] ?? 'Lainnya', personel: t.personnel ?? 0, ref: t.ref,
  bantuan: t.aid && t.aid.reply !== 'tanpa' ? { suratAt: t.aid.sentAt, status: t.aid.reply } : undefined,
});

export function timOf(i: Incident): TimMember[] {
  if (i.handling?.closure?.team?.length) return i.handling.closure.team.map(fromTeam);
  if (i.detail?.tim?.length) return i.detail.tim;
  const by = i.detail?.handledBy ?? [];
  const h = hash(i.no);
  const out: TimMember[] = [];
  if (by.includes('int')) out.push({ nama: 'Security internal', jenis: 'Security internal', personel: 3 + (h % 3) });
  if (by.includes('bujp')) out.push({ nama: 'PT Garda Nusantara Sejahtera', jenis: 'BUJP', personel: 4 + (h % 4), ref: 'KTR-2026-0014' });
  if (by.includes('polri')) out.push({ nama: 'Polsek ' + kab(i), jenis: 'Polri', personel: 2 + (h % 5), ref: 'PKS-2025-0031' });
  if (by.includes('tni')) out.push({ nama: 'Koramil ' + kab(i), jenis: 'TNI AD', personel: 3 + (h % 4), bantuan: { suratAt: i.occurredAt, status: h % 2 ? 'disetujui' : 'menunggu' } });
  return out;
}

export const isAparat = (m: TimMember) => m.jenis === 'Polri' || m.jenis === 'TNI AD';
/** anggota TNI/Polri */
export const aparatOf = (i: Incident) => timOf(i).filter(isAparat);
/** jumlah personel TNI/Polri */
export const personelAparat = (i: Incident) => aparatOf(i).reduce((s, m) => s + m.personel, 0);

/** "Polsek Musi Banyuasin (Polri) · 6 personel" */
export const timLabel = (m: TimMember) => `${m.nama}${m.jenis !== m.nama ? ` (${m.jenis})` : ''} · ${m.personel} personel`;
/** "Bantuan mendadak · surat 29 Okt · disetujui 30 Okt" / "Menunggu balasan" */
export function bantuanLabel(m: TimMember): string {
  if (!m.bantuan) return '';
  const b = m.bantuan;
  return `Bantuan mendadak · surat ${formatDateShort(b.suratAt)}${b.status === 'disetujui' ? ` · disetujui ${formatDateShort(b.disetujuiAt ?? b.suratAt)}` : b.status === 'ditolak' ? ' · ditolak' : ' · menunggu balasan'}`;
}
/** status surat untuk Dashboard: "Surat disetujui" / "Surat belum disetujui" / "Tanpa surat bantuan" */
export function suratStatus(i: Incident): { teks: string; belum: boolean } {
  const ap = aparatOf(i).filter((m) => m.bantuan);
  if (!ap.length) return { teks: 'Tanpa surat bantuan', belum: false };
  const belum = ap.some((m) => m.bantuan!.status !== 'disetujui');
  return { teks: belum ? 'Surat belum disetujui' : 'Surat disetujui', belum };
}
/** "BUJP + Polri · 10 personel" */
export function timRingkas(i: Incident): string {
  const t = timOf(i);
  if (!t.length) return 'Belum ada';
  return [...new Set(t.map((m) => m.jenis))].join(' + ') + ' · ' + t.reduce((s, m) => s + m.personel, 0) + ' personel';
}
/** nama mitra untuk Data penutupan (partnerNames), sama dengan Tim terlibat */
export const timPartnerNames = (t: TimMember[]) => t.map((m) => `${m.nama}${m.jenis !== m.nama ? ` (${m.jenis})` : ''}`);
