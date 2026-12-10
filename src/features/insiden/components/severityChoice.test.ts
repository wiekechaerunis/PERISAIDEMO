// Keparahan bisa diubah pelapor (prompt 3 Des 2026): validasi alasan, banner SKK, Riwayat saat Ajukan, Asisten menjawab pertanyaan.
import { describe, expect, it } from 'vitest';
import { seedState } from '@/services/mock/seed';
import { emptyDraft, type ReportDraft } from '../logic/draft';
import { buildIncident } from '../logic/submit';
import { severityChoiceOf, severityLine } from './useSeverityChoice';
import { validateStep2 } from './step2Data';
import { helpAnswer, isQuestion } from '../copilot/assistantHelp';

const cfg = seedState().config;
// 1 meninggal → saran Tinggi (PTK); keadaan Darurat
const tinggi = (p: Partial<ReportDraft> = {}): ReportDraft => ({ ...emptyDraft(), axes: ['man'], casualties: { meninggal: 1 }, evakuasi: 'tidak', ...p });

describe('Penanganan awal wajib (paritas D-2, board I13)', () => {
  it('insiden tanpa penanganan awal: galat; terisi: lolos', () => {
    const d = tinggi({ kind: 'insiden' });
    expect(validateStep2(d, false).initialAction).toBe('Isi penanganan awal.');
    expect(validateStep2({ ...d, initialAction: 'Area diamankan.' }, false).initialAction).toBeUndefined();
  });
});

describe('pilihan keparahan pelapor', () => {
  it('saran Tinggi, pilih Sedang: berbeda dari saran, alasan wajib ≥ 10 karakter', () => {
    const d = tinggi({ severity: 'sedang', severityManual: true, severityReason: 'pendek' });
    const c = severityChoiceOf(d, cfg);
    expect(c).toMatchObject({ suggested: 'tinggi', level: 'sedang', differs: true });
    expect(validateStep2(d, c.differs).severityReason).toBe('Tulis alasan memilih level ini (min. 10 karakter).');
    expect(validateStep2({ ...d, severityReason: 'Pelaku sudah ditangkap di lokasi.' }, true).severityReason).toBeUndefined();
  });

  it('ringkasan menampilkan pilihan pelapor dan saran sistem', () => {
    expect(severityLine('tinggi', 'sedang', true)).toBe('Tinggi · dipilih pelapor (saran sistem Sedang)');
    expect(severityLine('sedang', 'sedang', false)).toBe('Sedang · sesuai saran sistem');
  });

  it('Ajukan: Riwayat mencatat pilihan pelapor, alasan tersimpan; keadaan dari saran, tanpa jalur cepat', () => {
    const d = tinggi({ title: 'Uji', severity: 'sedang', severityManual: true, severityReason: 'Korban ternyata hanya luka ringan.' });
    const i = buildIncident(d, 'INS-SEN-2026-9999', 'Budi Santoso', 'PT Contoh', cfg);
    expect(i.severity).toBe('sedang');
    expect(i.detail).toMatchObject({ reporterSeverity: 'sedang', suggestedSeverity: 'tinggi', severityReason: 'Korban ternyata hanya luka ringan.' });
    expect(i.skkNotified).toBeUndefined();
    expect(i.keadaan).toBe('darurat');
    expect(i.timeline![1].text).toMatch(/^Keparahan dipilih pelapor: Sedang \(saran sistem Tinggi\)\./);
  });

  it('sesuai saran: tanpa entri pilihan pelapor', () => {
    const i = buildIncident(tinggi({ title: 'Uji' }), 'INS-SEN-2026-9998', 'Budi Santoso', 'PT Contoh', cfg);
    expect(i.timeline).toHaveLength(1);
    expect(i.detail?.severityReason).toBe('');
  });
});

describe('Asisten: pertanyaan bukan isian', () => {
  it('mengenali pertanyaan', () => {
    expect(isQuestion('apa dampak keamanannya kira-kira?')).toBe(true);
    expect(isQuestion('Gimana cara isi lokasinya')).toBe(true);
    expect(isQuestion('Kabel pompa dipotong orang')).toBe(false);
  });

  it('dampak: penjelasan + saran isian dari cerita', () => {
    const ex = { securityImpact: null } as never;
    const h = helpAnswer('apa dampak keamanannya kira-kira?', 'Kabel pompa ADR-07 dipotong, operasi berhenti 5 jam.', ex);
    expect(h.text).toMatch(/^Dampak keamanan adalah akibat kejadian ini/);
    expect(h.text).toContain("Mau saya isikan 'Kabel pompa dipotong sehingga operasi sumur berhenti'?");
    expect(h.card?.s.key).toBe('dmp');
  });

  it('keparahan: Asisten tidak memilih level', () => {
    const h = helpAnswer('levelnya apa ya?', '', null);
    expect(h.text).toBe("Level disarankan sistem dari dampak yang Anda isi. Anda bisa memilih level lain lewat 'Pilih level lain' dengan alasan.");
    expect(h.card).toBeUndefined();
  });
});
