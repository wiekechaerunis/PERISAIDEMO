import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { setDemoNow, resetDemoClock } from './clock';
import { seedState } from './seed';
import { withTl0035Belum } from './testTl0035';
import type { DecisionResult } from './workflow';
import {
  addArahanFollowUp, addEvidence, addFollowUp, addWorkingDays, cancelFollowUp, changeFollowUpDue, reassignFollowUp, startFollowUp, approveDone, cancelForMerge, isOnTime, returnFollowUp, submitDone, verifierOf, withdrawSubmission, workingDaysBetween,
  decideExtension, requestExtension, withdrawExtension, lateAtFinish,
} from './workflow.followup';
import { followUpDirective } from './workflow.closure';
import { closureDemoIncident, CLOSURE_DEMO_NO } from './seedClosure';

const base = () => {
  const s = withTl0035Belum(seedState());
  return { ...s, incidents: s.incidents.map((i) => (i.no === 'INS-SEN-2026-0007' ? { ...i, status: 'dalam-penanganan' as const, pic: 'Andi Pratama' } : i)) };
};
// data contoh TL disusun untuk 5 Nov 2026 (TL_NOW); jalur demo memakai satu jam demo (28 Okt), jadi jam diset eksplisit di uji ini
beforeEach(() => setDemoNow('2026-11-05T09:12:00'));
afterEach(() => resetDemoClock());
const st = (r: DecisionResult) => {
  if (!r.ok) throw new Error(r.reason);
  return r.state;
};
const fu = (r: DecisionResult, no: string) => st(r).followUps!.find((f) => f.no === no)!;
const NO = 'TL-SEN-2026-0035'; // INS-0010, PIC Rudi, pemberi tugas Andi (TL-0041 kini Diperiksa sendiri, K6)
/** TL dengan satu bukti draf (Ajukan selesai butuh minimal satu bukti). */
const withEv = (s: Parameters<typeof addEvidence>[0] = base(), no = NO, by = 'Rudi Hartono') => st(addEvidence(s, no, by, { name: 'bukti.jpg', sizeKb: 800 }));
const add = { incidentNo: 'INS-SEN-2026-0007', action: 'Tambah CCTV', pic: 'Rudi Hartono', dueDate: '2026-11-06', tujuan: 'pencegahan' as const, by: 'Andi Pratama' };

describe('workflow tindak lanjut', () => {
  it('addFollowUp: nomor berikutnya, status Belum dimulai, riwayat insiden; validasi wajib', () => {
    const r = addFollowUp(base(), add);
    const n = fu(r, 'TL-SEN-2026-0046');
    expect(n).toMatchObject({ status: 'belum-dimulai', pic: 'Rudi Hartono', dueAt: '2026-11-06T17:00:00', source: 'manual', createdBy: 'Andi Pratama' });
    expect(st(r).incidents.find((i) => i.no === add.incidentNo)?.timeline?.at(-1)?.text).toContain('TL-SEN-2026-0046');
    expect(addFollowUp(base(), { ...add, action: '  ' }).ok).toBe(false);
    expect(addFollowUp(base(), { ...add, pic: '' }).ok).toBe(false);
    expect(addFollowUp(base(), { ...add, dueDate: '' }).ok).toBe(false);
    expect(addFollowUp(base(), { ...add, dueDate: '2026-10-01' }).ok).toBe(false);
    expect(addFollowUp(base(), { ...add, action: 'x'.repeat(301) }).ok).toBe(false);
    expect(addFollowUp(withTl0035Belum(seedState()), add).ok).toBe(false); // 0007 masih Menunggu pemeriksaan
  });

  it('submitDone hanya oleh PIC TL; withdrawSubmission mengembalikan ke berjalan', () => {
    expect(submitDone(base(), NO, 'Andi Pratama').ok).toBe(false);
    const r = submitDone(withEv(), NO, 'Rudi Hartono', 'Selesai.');
    expect(fu(r, NO)).toMatchObject({ status: 'menunggu-pemeriksaan', completionNote: 'Selesai.', submittedAt: '2026-11-05T09:12:00' });
    expect(submitDone(st(r), NO, 'Rudi Hartono').ok).toBe(false);
    expect(withdrawSubmission(base(), NO, 'Rudi Hartono').ok).toBe(false);
    expect(fu(withdrawSubmission(st(r), NO, 'Rudi Hartono'), NO)).toMatchObject({ status: 'berjalan', submittedAt: undefined });
  });

  it('approveDone: hanya PIC insiden, final tanpa buka kembali, tanggal selesai = tanggal pengajuan', () => {
    const s = st(submitDone(withEv(), NO, 'Rudi Hartono'));
    expect(approveDone(s, NO, 'Rudi Hartono').ok).toBe(false);
    const r = approveDone(s, NO, 'Andi Pratama');
    expect(fu(r, NO)).toMatchObject({ status: 'selesai', verifiedBy: 'Andi Pratama', finishedAt: '2026-11-05T09:12:00' });
    expect(submitDone(st(r), NO, 'Rudi Hartono').ok).toBe(false);
    expect(returnFollowUp(st(r), NO, 'Andi Pratama', 'Alasan yang cukup panjang').ok).toBe(false);
  });

  it('returnFollowUp: alasan minimal 10 karakter; PIC bisa mengajukan lagi', () => {
    const s = st(submitDone(withEv(), NO, 'Rudi Hartono'));
    expect(returnFollowUp(s, NO, 'Andi Pratama', 'pendek').ok).toBe(false);
    const r = returnFollowUp(s, NO, 'Andi Pratama', 'Foto belum jelas dari jalan akses');
    expect(fu(r, NO)).toMatchObject({ status: 'dikembalikan', returnReason: 'Foto belum jelas dari jalan akses', returnedBy: 'Andi Pratama' });
    expect(fu(submitDone(st(r), NO, 'Rudi Hartono'), NO).status).toBe('menunggu-pemeriksaan');
  });

  it('cancelForMerge membatalkan hanya tindak lanjut berjalan milik insiden anak', () => {
    const s = base();
    const r = cancelForMerge(s, 'INS-SEN-2026-0007', 'INS-SEN-2026-0003');
    const all = st(r).followUps!;
    expect(all.filter((f) => f.incidentNo === 'INS-SEN-2026-0007' && f.status === 'dibatalkan').map((f) => f.no).sort()).toEqual(['TL-SEN-2026-0034', 'TL-SEN-2026-0039', 'TL-SEN-2026-0041']);
    expect(all.find((f) => f.no === 'TL-SEN-2026-0041')?.cancelledBy).toBe('Sistem');
    const done = st(approveDone(st(submitDone(withEv(s), NO, 'Rudi Hartono')), NO, 'Andi Pratama'));
    expect(st(cancelForMerge(done, 'INS-SEN-2026-0007', 'X')).followUps!.find((f) => f.no === NO)?.status).toBe('selesai');
  });

  it('verifier = pemberi tugas; hari kerja dan tepat waktu', () => {
    const s = base();
    expect(verifierOf(s.followUps![2], { ...s.incidents[0], pic: 'Sari Wulandari' })).toBe('Andi Pratama');
    expect(verifierOf(s.followUps![2], undefined)).toBe('Andi Pratama');
    expect(addWorkingDays('2026-10-30T16:05:00', 5)).toBe('2026-11-06');
    expect(workingDaysBetween('2026-11-05T09:12:00', '2026-11-06T17:00:00')).toBe(1);
    expect(workingDaysBetween('2026-11-05', '2026-11-04')).toBe(-1);
    expect(isOnTime({ ...s.followUps![2], submittedAt: '2026-11-05T09:12:00' })).toBe(true);
    expect(isOnTime({ ...s.followUps![2], submittedAt: '2026-11-07T09:12:00' })).toBe(false);
  });

  it('followUpDirective membuat TL nyata bersumber arahan SKK', () => {
    const i0 = closureDemoIncident({ status: 'dalam-penanganan' });
    i0.handling!.directives = [{ at: '2026-10-30T10:05:00', by: 'Hendra Wijaya', text: 'Koordinasikan patroli.' }];
    const r = followUpDirective({ ...withTl0035Belum(seedState()), incidents: [i0] }, CLOSURE_DEMO_NO, 'Sari Wulandari', 0);
    const n = st(r).followUps![0];
    expect(n).toMatchObject({ incidentNo: CLOSURE_DEMO_NO, action: 'Koordinasikan patroli.', source: 'arahan-skk', sourceLabel: 'Hendra Wijaya', status: 'belum-dimulai' });
    expect(n.no).toBe('TL-SEN-2026-0046');
  });

  it('Arahan SKK: sumber, pemberi tugas = pembuat, validasi tanggal dan wajib isi', () => {
    const a = { date: '2026-10-27', channel: 'Rapat', giver: 'Bambang Sutrisno · Kepala Divisi Pengamanan, SKK Migas', action: 'Perketat patroli', pic: 'Joko Susilo', dueDate: '2026-11-09', by: 'Sari Wulandari' };
    const r = addArahanFollowUp(base(), a);
    expect(st(r).followUps![0]).toMatchObject({ no: 'TL-SEN-2026-0046', sourceKind: 'arahan', source: 'arahan-skk', status: 'belum-dimulai', createdBy: 'Sari Wulandari', incidentNo: '' });
    expect(addArahanFollowUp(base(), { ...a, date: '2026-12-01' }).ok).toBe(false);
    expect(addArahanFollowUp(base(), { ...a, channel: 'Telepon' }).ok).toBe(false);
    expect(addArahanFollowUp(base(), { ...a, giver: 'x'.repeat(121) }).ok).toBe(false);
    expect(addArahanFollowUp(base(), { ...a, dueDate: '2026-11-01' }).ok).toBe(false);
  });

  it('Mulai kerjakan, catatan pertama memulai otomatis, ubah tenggat, ganti PIC, batalkan', () => {
    const s0 = base();
    expect(fu(startFollowUp(s0, NO, 'Rudi Hartono'), NO).status).toBe('berjalan');
    expect(startFollowUp(s0, NO, 'Orang Lain').ok).toBe(false);
    const d = changeFollowUpDue(s0, NO, 'Andi Pratama', '2026-11-12', 'Vendor mundur jadwal.');
    expect(fu(d, NO)).toMatchObject({ dueAt: '2026-11-12T17:00:00', dueAtOriginal: '2026-11-06T17:00:00' });
    expect(changeFollowUpDue(s0, NO, 'Andi Pratama', '2026-11-12', 'pendek').ok).toBe(false);
    expect(changeFollowUpDue(s0, NO, 'Rudi Hartono', '2026-11-12', 'Alasan cukup panjang').ok).toBe(false);
    expect(fu(reassignFollowUp(s0, NO, 'Andi Pratama', 'Joko Susilo', 'Rudi sedang cuti.'), NO).pic).toBe('Joko Susilo');
    const c = cancelFollowUp(s0, NO, 'Andi Pratama', 'Sudah dikerjakan pihak lain.');
    expect(fu(c, NO)).toMatchObject({ status: 'dibatalkan', cancelledBy: 'Andi Pratama' });
    expect(cancelFollowUp(st(c), NO, 'Andi Pratama', 'Sudah dikerjakan pihak lain.').ok).toBe(false);
  });
});

describe('Diperiksa sendiri (TLJ-01)', () => {
  it('SK-06: pembuat sekaligus PIC tetap lewat Menunggu pemeriksaan, lalu memeriksa sendiri', () => {
    const r1 = addFollowUp(base(), { ...add, action: 'Lapor ke Polsek', pic: 'Andi Pratama' });
    const no = 'TL-SEN-2026-0046';
    const r = submitDone(withEv(st(r1), no, 'Andi Pratama'), no, 'Andi Pratama');
    expect(fu(r, no).status).toBe('menunggu-pemeriksaan');
    const done = fu(approveDone(st(r), no, 'Andi Pratama'), no);
    expect(done).toMatchObject({ status: 'selesai', verifiedBy: 'Andi Pratama' });
    expect(done.history.at(-1)?.text).toContain('Dikerjakan dan diperiksa sendiri');
  });
});

describe('TLJ-01 v1.5: validasi, ketepatan, perpanjangan', () => {
  it('Tujuan wajib untuk sumber Insiden; tindakan minimal 10 karakter; tenggat hari kerja', () => {
    expect(addFollowUp(base(), { ...add, tujuan: undefined })).toEqual({ ok: false, reason: 'Pilih tujuan tindak lanjut.' });
    expect(addFollowUp(base(), { ...add, action: 'Pagar' })).toEqual({ ok: false, reason: 'Tulis tindakan minimal 10 karakter.' });
    expect(addFollowUp(base(), { ...add, dueDate: '2026-11-07' })).toEqual({ ok: false, reason: 'Bukan hari kerja.' });
    expect(fu(addFollowUp(base(), add), 'TL-SEN-2026-0046').tujuan).toBe('pencegahan');
  });

  it('SK-02: unggah bukti tidak mengubah status Belum dimulai', () => {
    expect(fu({ ok: true, state: withEv() }, NO).status).toBe('belum-dimulai');
  });

  it('SK-03: diajukan 5 Nov, tenggat 6 Nov, disetujui 10 Nov → selesai 5 Nov, tepat waktu', () => {
    const s = st(submitDone(withEv(), NO, 'Rudi Hartono', undefined, '2026-11-05T10:00:00'));
    const f = fu(approveDone(s, NO, 'Andi Pratama', '2026-11-10T09:00:00'), NO);
    expect(f.finishedAt?.slice(0, 10)).toBe('2026-11-05');
    expect(isOnTime(f)).toBe(true);
  });

  it('SK-04: dikembalikan 6 Nov, diajukan lagi 9 Nov → terlambat 1 hari kerja', () => {
    const s1 = st(submitDone(withEv(), NO, 'Rudi Hartono', undefined, '2026-11-05T10:00:00'));
    const s2 = st(returnFollowUp(s1, NO, 'Andi Pratama', 'Foto belum menunjukkan pagar sisi timur', '2026-11-06T10:00:00'));
    const s3 = st(submitDone(s2, NO, 'Rudi Hartono', undefined, '2026-11-09T10:00:00'));
    const f = fu(approveDone(s3, NO, 'Andi Pratama', '2026-11-09T15:00:00'), NO);
    expect(isOnTime(f)).toBe(false);
    expect(lateAtFinish(f)).toBe(1);
    expect(f.history.some((h) => h.text === 'Mengajukan selesai. Terlambat 1 hari kerja.')).toBe(true);
  });

  it('SK-05: perpanjangan disetujui; tenggat awal tetap dan dipakai untuk ketepatan', () => {
    const at = '2026-11-05T09:12:00';
    expect(requestExtension(base(), NO, 'Rudi Hartono', '2026-11-06', 'Material dari vendor terlambat', at).ok).toBe(false); // tidak setelah tenggat
    expect(requestExtension(base(), NO, 'Rudi Hartono', '2026-11-13', 'pendek', at).ok).toBe(false);
    const s1 = st(requestExtension(base(), NO, 'Rudi Hartono', '2026-11-13', 'Material dari vendor terlambat', at));
    expect(requestExtension(s1, NO, 'Rudi Hartono', '2026-11-16', 'Material dari vendor terlambat', at).ok).toBe(false); // satu yang menunggu
    expect(decideExtension(s1, NO, 'Rudi Hartono', { approve: true }, at).ok).toBe(false);
    const s2 = st(decideExtension(s1, NO, 'Andi Pratama', { approve: true }, at));
    expect(fu({ ok: true, state: s2 }, NO)).toMatchObject({ dueAt: '2026-11-13T17:00:00', dueAtOriginal: '2026-11-06T17:00:00' });
    const s3 = st(submitDone(withEv(s2), NO, 'Rudi Hartono', undefined, '2026-11-12T10:00:00'));
    expect(isOnTime(fu(approveDone(s3, NO, 'Andi Pratama', '2026-11-12T15:00:00'), NO))).toBe(false);
  });

  it('perpanjangan: ditolak dengan alasan, dibatalkan PIC, gugur saat ajukan / ganti PIC / ubah tenggat; tidak untuk Diperiksa sendiri', () => {
    const at = '2026-11-05T09:12:00';
    const s1 = st(requestExtension(base(), NO, 'Rudi Hartono', '2026-11-13', 'Material dari vendor terlambat', at));
    expect(decideExtension(s1, NO, 'Andi Pratama', { approve: false, reason: 'x' }, at).ok).toBe(false);
    expect(fu(decideExtension(s1, NO, 'Andi Pratama', { approve: false, reason: 'Masih bisa dipercepat minggu ini.' }, at), NO)).toMatchObject({ dueAt: '2026-11-06T17:00:00', ext: { status: 'ditolak' } });
    expect(fu(withdrawExtension(s1, NO, 'Rudi Hartono', at), NO).ext?.status).toBe('ditarik');
    expect(fu(submitDone(withEv(s1), NO, 'Rudi Hartono', undefined, at), NO).ext?.status).toBe('gugur');
    const re = fu(reassignFollowUp(s1, NO, 'Andi Pratama', 'Joko Susilo', 'Rudi sedang cuti dua minggu.', at), NO);
    expect(re.ext).toMatchObject({ status: 'gugur', note: 'PIC diganti' });
    expect(re.history.some((h) => h.text === 'Permintaan perpanjangan gugur karena PIC diganti.')).toBe(true);
    expect(fu(changeFollowUpDue(s1, NO, 'Andi Pratama', '2026-11-10', 'Disesuaikan jadwal vendor.', at), NO).ext?.status).toBe('gugur');
    expect(requestExtension(base(), 'TL-SEN-2026-0041', 'Andi Pratama', '2026-11-13', 'Material dari vendor terlambat', at).ok).toBe(false);
  });

  it('E-06 tenggat baru sebelum hari ini ditolak; Rencana mitigasi tidak bisa dibatalkan (FR-TL-37)', () => {
    expect(changeFollowUpDue(base(), NO, 'Andi Pratama', '2026-11-02', 'Alasan cukup panjang', '2026-11-05T09:00:00')).toEqual({ ok: false, reason: 'Tenggat baru tidak boleh sebelum hari ini.' });
    expect(cancelFollowUp(base(), 'TL-SEN-2026-0032', 'Sari Wulandari', 'Sudah tidak diperlukan lagi.').ok).toBe(false);
  });
});
