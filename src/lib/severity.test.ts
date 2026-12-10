// Keparahan PTK + Keadaan (prompt 10 Des P0-1): contoh INS-09 SK-160..163, contoh Tabel R-1, dan kasus batas.
import { describe, expect, it } from 'vitest';
import { KURS_CONTOH, saranKeadaan, saranKeparahan, teksSaranKeadaan, keadaanButuhAlasan } from './severity';

const K = KURS_CONTOH;

describe('saranKeparahan (Tabel F-1)', () => {
  it('SK-160: Rp18,5 jt, tanpa korban, operasi berhenti → Sangat rendah, alasan menyebut USD 1.156', () => {
    const s = saranKeparahan({ ops: 'berhenti', lossIdr: 18_500_000, kursIdrPerUsd: K, casualties: {} });
    expect(s.level).toBe('sangat-rendah');
    expect(s.alasan).toBe('Sangat rendah karena kerugian ± USD 1.156 (di bawah USD 100 ribu) dan tanpa korban.');
  });
  it('Rp21,4 jt = Sangat rendah', () => {
    expect(saranKeparahan({ lossIdr: 21_400_000, kursIdrPerUsd: K }).level).toBe('sangat-rendah');
  });
  it('operasi berhenti 39 jam tanpa aspek lain = Sangat rendah', () => {
    expect(saranKeparahan({ ops: 'berhenti' }).level).toBe('sangat-rendah');
  });
  it('korban dibawa ke RS = Rendah', () => {
    expect(saranKeparahan({ casualties: { klinik: 1 } }).level).toBe('rendah');
  });
  it('luka berat = Sedang, 1 meninggal = Tinggi, > 1 meninggal = Kritis; ambil yang terberat', () => {
    expect(saranKeparahan({ casualties: { berat: 1 } }).level).toBe('sedang');
    expect(saranKeparahan({ casualties: { meninggal: 1, p3k: 3 } }).level).toBe('tinggi');
    expect(saranKeparahan({ casualties: { meninggal: 2 } }).level).toBe('kritis');
  });
  it('ambang kerugian USD 100 rb / 1 jt / 10 jt / 100 jt', () => {
    expect(saranKeparahan({ lossIdr: 100_000 * K, kursIdrPerUsd: K }).level).toBe('rendah');
    expect(saranKeparahan({ lossIdr: 1_000_000 * K, kursIdrPerUsd: K }).level).toBe('sedang');
    expect(saranKeparahan({ lossIdr: 10_000_000 * K, kursIdrPerUsd: K }).level).toBe('tinggi');
    expect(saranKeparahan({ lossIdr: 100_000_000 * K, kursIdrPerUsd: K }).level).toBe('kritis');
  });
  it('media dan tumpahan memakai pemetaan F-1', () => {
    expect(saranKeparahan({ media: 'nasional' }).level).toBe('tinggi');
    expect(saranKeparahan({ tumpahan: 'tier2' }).level).toBe('sedang');
    expect(saranKeparahan({ tumpahan: 'tier3' }).level).toBe('kritis');
  });
  it('Belum diketahui tidak menyumbang; semua belum diketahui → belum bisa disarankan', () => {
    expect(saranKeparahan({ casualties: { belum: 0 }, media: 'belum' }).level).toBeNull();
    expect(saranKeparahan({ casualties: { belum: 0 }, lossIdr: 18_500_000, kursIdrPerUsd: K }).level).toBe('sangat-rendah');
  });
});

describe('saranKeadaan (Tabel R-1) dan teks U-1', () => {
  it('SK-160: operasi berhenti, media belum diketahui → Mendesak + kalimat bisa naik', () => {
    const s = saranKeadaan({ ops: 'berhenti', casualties: {}, media: 'belum', evakuasi: 'tidak' });
    expect(s.keadaan).toBe('mendesak');
    expect(teksSaranKeadaan(s)).toBe('Disarankan Mendesak karena operasi terganggu. Bisa naik bila isian "Belum diketahui" dilengkapi.');
  });
  it('perusakan pipa, tumpahan Tier 1, evakuasi sebagian → Darurat (dua pemicu)', () => {
    const s = saranKeadaan({ tumpahan: 'tier1', evakuasi: 'sebagian' });
    expect(s.keadaan).toBe('darurat');
    expect(teksSaranKeadaan(s)).toBe('Disarankan Darurat karena evakuasi sebagian personel dan tumpahan Tier 1.');
  });
  it('demo, media nasional, operasi terganggu → Krisis; pemicu lain ikut disebut', () => {
    const s = saranKeadaan({ media: 'nasional', ops: 'sebagian' });
    expect(s.keadaan).toBe('krisis');
    expect(teksSaranKeadaan(s)).toBe('Disarankan Krisis karena diliput media nasional. Pemicu lain: operasi terganggu (Mendesak).');
  });
  it('SK-161: evakuasi sebagian → Darurat', () => {
    expect(saranKeadaan({ evakuasi: 'sebagian' }).keadaan).toBe('darurat');
  });
  it('SK-163: korban dirawat di RS → Darurat; di luar kemampuan KKKS → Krisis', () => {
    expect(saranKeadaan({ casualties: { klinik: 1 } }).keadaan).toBe('darurat');
    expect(saranKeadaan({ casualties: { klinik: 1 }, korbanLuar: true }).keadaan).toBe('krisis');
    expect(saranKeadaan({ casualties: { p3k: 1 }, korbanLuar: true }).keadaan).toBeNull();
  });
  it('gangguan sistem: Sebagian → Darurat, Seluruh → Krisis', () => {
    expect(saranKeadaan({ sistem: 'sebagian' }).keadaan).toBe('darurat');
    expect(saranKeadaan({ sistem: 'seluruh' }).keadaan).toBe('krisis');
  });
  it('semua dijawab tanpa pemicu → Kosong; ada Belum diketahui → Belum bisa disarankan', () => {
    const k = saranKeadaan({ ops: 'tidak', casualties: { p3k: 1 }, evakuasi: 'tidak' });
    expect(k.status).toBe('kosong');
    expect(teksSaranKeadaan(k)).toBe('Tidak ada isian yang memicu Mendesak, Darurat, atau Krisis.');
    const b = saranKeadaan({ ops: 'tidak', evakuasi: 'belum' });
    expect(b.status).toBe('belum');
    expect(teksSaranKeadaan(b)).toBe('Sistem belum bisa menyarankan karena sebagian isian belum diketahui. Pilih sendiri bila perlu.');
  });
  it('konfigurasi pemicu dipakai: Berpotensi diliput tidak memicu', () => {
    expect(saranKeadaan({ media: 'berpotensi' }).keadaan).toBe('mendesak');
    const map = { ...saranKeadaanMap(), 'media.berpotensi': null };
    expect(saranKeadaan({ media: 'berpotensi' }, map).status).toBe('kosong');
  });
  it('SK-162: menurunkan atau mengosongkan saran wajib alasan; lebih ketat tidak', () => {
    expect(keadaanButuhAlasan(null, 'mendesak')).toBe(true);
    expect(keadaanButuhAlasan('mendesak', 'darurat')).toBe(true);
    expect(keadaanButuhAlasan('krisis', 'darurat')).toBe(false);
  });
});

import { PEMICU_PTK } from './severity';
function saranKeadaanMap() { return { ...PEMICU_PTK }; }
