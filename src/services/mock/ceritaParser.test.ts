// Pengurai cerita bersama (prompt 3 Des Lapor cepat R1–R5): satu parser untuk form web dan Lapor cepat.
import { describe, expect, it } from 'vitest';
import { extractStory, handledLine, parseLoss, parseOps, parseStoryTime } from './ceritaParser';
import { fillFromStory, parseStory } from '@/features/insiden/lapor-cepat/logic/assistant';

const NOW = '2026-12-03T09:00:00';
const CONTOH = 'Jam 1 malam tadi kabel pompa di sumur ADR-07 dipotong orang tak dikenal. Pompa mati sekitar 6 jam, perkiraan kerugian 18,5 juta. Petugas BUJP sudah mengamankan lokasi dan lapor ke Polsek.';
const v = (s: string) => {
  const e = extractStory(s, NOW);
  return {
    kind: e.kind?.value ?? null, title: e.title?.value ?? null, category: e.category?.value ?? null, time: e.time ? `${e.time.value.date} ${e.time.value.time}` : null,
    ops: e.ops?.value ?? null, loss: e.lossIdr?.value ?? null, handled: e.handledBy?.value ?? null, status: e.statusAwal?.value ?? null, patokan: e.patokan?.value ?? null,
  };
};

describe('ceritaParser · 6 cerita contoh', () => {
  it('1. cerita contoh: Pencurian kabel pompa, 01:00, berhenti 6 jam, Rp18.500.000, BUJP, belum selesai', () => {
    expect(v(CONTOH)).toEqual({
      kind: 'insiden', title: 'Pencurian kabel pompa sumur ADR-07', category: 'Pencurian', time: '2026-12-03 01:00',
      ops: { state: 'berhenti', hours: 6 }, loss: 18_500_000, handled: 'bujp', status: 'belum', patokan: 'Sumur ADR-07',
    });
    expect(handledLine(CONTOH)).toBe('BUJP · lapor ke Polsek');
  });
  it('2. pagar dijebol, tidak ada yang hilang → Perusakan Material, 07:00, Kerawanan', () => {
    const r = v('tadi pagi jam 7 pagar sisi barat sumur ADR-11 dijebol, tidak ada yang hilang');
    expect(r).toMatchObject({ category: 'Perusakan Material', time: '2026-12-03 07:00', kind: 'kerawanan', loss: null });
  });
  it('3. sadap pipa semalam → Pencurian Minyak, kemarin 22:00', () => {
    expect(v('semalam ada yang sadap pipa di km 4, minyak keluar')).toMatchObject({ category: 'Pencurian Minyak', time: '2026-12-02 22:00' });
  });
  it('4. palang jalan akses sejak jam 6 → Blokade, 06:00', () => {
    expect(v('warga palang jalan akses sejak jam 6, truk logistik tertahan')).toMatchObject({ category: 'Blokade', time: '2026-12-03 06:00' });
  });
  it('5. kapal nelayan masuk DTT barusan → Trespassing, sekarang', () => {
    expect(v('kapal nelayan masuk DTT anjungan MDE-2 barusan')).toMatchObject({ category: 'Trespassing', time: '2026-12-03 09:00' });
  });
  it('6. orang mencurigakan di gerbang → kategori dan waktu kosong', () => {
    expect(v('ada orang mencurigakan di gerbang')).toMatchObject({ category: null, time: null });
  });
});

describe('ceritaParser · waktu (R3)', () => {
  it('tidak pernah setelah jam demo', () => {
    // sekarang 00:30 → "jam 1 malam tadi" = kemarin 01:00
    expect(parseStoryTime('jam 1 malam tadi pompa mati', '2026-12-03T00:30:00')).toMatchObject({ date: '2026-12-02', time: '01:00' });
    for (const t of ['jam 1 malam tadi', 'tadi pagi jam 7', 'tadi malam jam 10', 'semalam pukul 22.00', 'kemarin sore', 'barusan', '2 jam lalu', 'sejam yang lalu', 'sejak jam 6']) {
      const r = parseStoryTime(t, NOW)!;
      expect(`${r.date}T${r.time}` <= NOW.slice(0, 16), t).toBe(true);
    }
  });
  it('ungkapan relatif dan tanggal eksplisit', () => {
    expect(parseStoryTime('tadi malam jam 10', NOW)).toMatchObject({ date: '2026-12-02', time: '22:00' });
    expect(parseStoryTime('kemarin sore', NOW)).toMatchObject({ date: '2026-12-02', time: '16:00' });
    expect(parseStoryTime('pagi ini 07.30', NOW)).toMatchObject({ date: '2026-12-03', time: '07:30' });
    expect(parseStoryTime('2 jam lalu', NOW)).toMatchObject({ date: '2026-12-03', time: '07:00' });
    expect(parseStoryTime('28 Okt jam 01.00', NOW)).toMatchObject({ date: '2026-10-28', time: '01:00' });
  });
});

describe('ceritaParser · kerugian dan durasi (R5)', () => {
  it('format kerugian', () => {
    for (const t of ['kerugian 18,5 juta', 'rugi 18.5 jt', 'kerugian Rp 18.500.000', 'kerugian delapan belas setengah juta']) expect(parseLoss(t)?.idr, t).toBe(18_500_000);
    expect(parseLoss('kerugian belum tahu')?.unknown).toBe(true);
    expect(parseLoss('sekitar 40 m kabel hilang')).toBeNull();
  });
  it('durasi operasi', () => {
    expect(parseOps('pompa mati 6 jam')).toMatchObject({ state: 'berhenti', hours: 6 });
    expect(parseOps('listrik padam setengah hari')).toMatchObject({ hours: 12 });
    expect(parseOps('pompa masih mati sampai sekarang')).toMatchObject({ ongoing: true });
  });
});

describe('Lapor cepat dan form web memakai parser yang sama (R1)', () => {
  it('cerita contoh → isian yang sama', () => {
    const web = extractStory(CONTOH, NOW);
    const p = parseStory(CONTOH, NOW);
    const f = fillFromStory(CONTOH, p, { takenAt: null, titik: null }, NOW);
    expect(f.patch).toMatchObject({
      kind: web.kind!.value, title: web.title!.value, category: web.category!.value, date: web.time!.value.date, time: web.time!.value.time,
      ops: 'berhenti', opsHours: 6, lossIdr: 18_500_000, handledBy: ['bujp'], statusAwal: 'belum', patokan: 'Sumur ADR-07',
    });
    expect(f.fromStory).toEqual(['time']);
  });
});
