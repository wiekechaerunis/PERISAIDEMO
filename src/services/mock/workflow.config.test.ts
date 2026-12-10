import { describe, expect, it } from 'vitest';
import { seedState } from './seed';
import { approve } from './workflow';
import { CFG_NOW, updateDeadlines, type ConfigActor, type DeadlineInput } from './workflow.config';

const ADMIN: ConfigActor = { name: 'Rina Hapsari', role: 'admin', roleLabel: 'Admin SKK' };
const PELAPOR: ConfigActor = { name: 'Budi Santoso', role: 'pelapor', roleLabel: 'Pelapor KKKS' };
const A = { by: 'Sari Wulandari', category: 'Pencurian', severity: 'tinggi' as const, priority: 'tinggi' as const, pic: 'Andi Pratama', picKind: 'perorangan' as const, steps: [] };

const dl = (over: Partial<DeadlineInput> = {}): DeadlineInput => ({ kritis: 1, tinggi: 3, sedang: 7, rendah: 14, 'sangat-rendah': 14, ...over });

describe('updateDeadlines', () => {
  it('Kritis 1 → 2 menyimpan nilai dan menulis riwayat', () => {
    const c = seedState().config;
    const r = updateDeadlines(c, dl({ kritis: 2 }), ADMIN);
    if (!r.ok) throw new Error(r.reason);
    expect(r.config.deadlines.kritis).toBe(2);
    expect(r.changed).toBe(1);
    expect(r.config.history![0]).toMatchObject({ key: 'tenggat', text: 'Kritis 1 → 2 hari kerja', by: 'Rina Hapsari', role: 'Admin SKK', at: CFG_NOW });
    expect(r.config.history!.length).toBe((c.history ?? []).length + 1);
  });
  it('banyak perubahan dirangkum dalam satu entri', () => {
    const r = updateDeadlines(seedState().config, dl({ kritis: 2, rendah: 10 }), ADMIN);
    if (!r.ok) throw new Error(r.reason);
    expect(r.config.history![0].text).toBe('Kritis 1 → 2, Rendah 14 → 10 hari kerja');
  });
  it('menolak nilai bukan bilangan bulat >= 1 dengan galat per kolom', () => {
    const c = seedState().config;
    for (const bad of [0, -3, 1.5, '', 'abc', '2,5']) {
      const r = updateDeadlines(c, dl({ tinggi: bad }), ADMIN);
      expect(r.ok).toBe(false);
      if (!r.ok) expect(r.errors.tinggi).toBe('Isi bilangan bulat, minimal 1 hari.');
    }
  });
  it('tanpa perubahan atau bukan Admin SKK: ditolak', () => {
    const c = seedState().config;
    expect(updateDeadlines(c, dl(), ADMIN).ok).toBe(false);
    const r = updateDeadlines(c, dl({ kritis: 2 }), PELAPOR);
    expect(r.ok).toBe(false);
    if (!r.ok) expect(r.reason).toMatch(/Admin SKK/);
  });
  it('mengubah Sangat rendah jadi 5 lalu approve memberi tenggat +5 hari kerja', () => {
    const s = seedState();
    // seed 0007 kini Sangat rendah (PTK); tenggat Sangat rendah diubah jadi 5
    const r = updateDeadlines(s.config, dl({ 'sangat-rendah': 5 }), ADMIN);
    if (!r.ok) throw new Error(r.reason);
    const a = approve({ ...s, config: r.config }, 'INS-SEN-2026-0007', { ...A, severity: 'sangat-rendah' });
    if (!a.ok) throw new Error(a.reason);
    expect(a.state.incidents.find((x) => x.no === 'INS-SEN-2026-0007')!.handleDueAt).toBe('2026-11-04T07:00:00');
  });
});

// updateLossThresholds (matriks 18 Nov) digantikan saveSection + halaman Matriks keparahan KIN-02; diuji di konfigurasi.test.tsx.
