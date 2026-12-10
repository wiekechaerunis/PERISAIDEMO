// Pengguna KKKS aktif organisasi demo yang bisa menjadi PIC tindak lanjut (FR-TL-06): nama, jabatan, cakupan WK.
// Mitra (BUJP, TNI/Polri) tidak ada di daftar. Cakupan kosong = semua WK organisasi.
import type { FollowUp } from '@/services/types';
import { isOpenFollowUp } from '@/services/mock/workflow.followup';

export interface TlUser { name: string; title: string; scope?: string[] }
export const TL_USERS: TlUser[] = [
  { name: 'Rudi Hartono', title: 'Teknisi pengamanan', scope: ['WK Andalas Darat'] },
  { name: 'Dedi Kurniawan', title: 'Staf Security' },
  { name: 'Joko Susilo', title: 'Petugas patroli', scope: ['WK Andalas Darat'] },
  { name: 'Andi Pratama', title: 'Koordinator Security' },
  { name: 'Sari Wulandari', title: 'Manager HSSE' },
];
/** Pilihan PIC untuk sumber di WK tertentu (kosong = semua). */
export const picOptions = (wk?: string) => TL_USERS.filter((u) => !wk || !u.scope || u.scope.includes(wk));
export const activeCount = (fus: FollowUp[], name: string) => fus.filter((f) => f.pic === name && isOpenFollowUp(f)).length;
export const userTitle = (name: string) => TL_USERS.find((u) => u.name === name)?.title ?? '';
