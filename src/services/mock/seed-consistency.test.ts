// Jalur demo 11 Des D3: keparahan dan keadaan setiap insiden contoh harus sama dengan hasil hitung matriks
// (INS-09 Tabel F-1 + ambang KIN-02 versi aktif; Tabel R-1), kecuali ada pilihan pelapor/Pejabat dengan alasan yang tercatat.
// Juga: Tim terlibat, kerugian, proses hukum, dan bukti dibaca Dashboard dan Detail dari objek yang sama.
import { describe, expect, it } from 'vitest';
import { seedState } from './seed';
import { saranKeadaanOf, saranKeparahanOf, isianOfIncident } from '@/features/insiden/logic/keadaan';
import { timOf, personelAparat } from '@/features/insiden/logic/tim';
import { upayaOf } from '@/features/dashboard/Dashboard';
import type { FollowUp, Incident } from '@/services/types';
import { DEMO_START } from './clock';
import { isOnTime, lateAtFinish, originalDue } from './workflow.followup';
import { orgOf, stripSkk, visibleFollowUps } from '@/features/tindak-lanjut/logic/followups';
import { dashInfoOf } from '@/features/dashboard/openIncident';
import { syncDashboard } from '@/data/dashboardLive';
import { A0, INC } from '@/data/dashboard';
import { DASH_CASUALTIES } from '@/data/dashboardIncidentMeta';
import { kdActive, locIncOrder, membaik, ptKind, wkStatuses, type WkSt } from '@/features/analitik/logic/ins10';

const s = seedState();
const withReason = (i: Incident) => !!(i.detail?.severityReason?.trim() || i.officialSeverityReason?.trim());

/** selisih keparahan/keadaan terhadap saran sistem, tanpa alasan */
export function mismatches(list: Incident[] = s.incidents) {
  const out: string[] = [];
  for (const i of list) {
    const d = isianOfIncident(i);
    if (!d || i.status === 'draf') continue;
    const sk = saranKeparahanOf(d, s.config, i.kursUsd);
    if (sk.level && i.severity && sk.level !== i.severity && !withReason(i)) out.push(`${i.no} keparahan ${i.severity} ≠ saran ${sk.level}`);
    const kd = saranKeadaanOf(d, s.config);
    const want = kd.status === 'ada' ? kd.keadaan : null;
    if ((i.keadaan ?? null) !== want && !i.keadaanAlasan?.trim() && kd.status !== 'belum') out.push(`${i.no} keadaan ${i.keadaan ?? 'tanpa'} ≠ saran ${want ?? 'tanpa'}`);
  }
  return out;
}

describe('konsistensi data contoh (jalur demo 11 Des D3)', () => {
  it('keparahan dan keadaan setiap insiden contoh sama dengan matriks, atau beralasan', () => {
    expect(mismatches()).toEqual([]);
  });

  it('Tim terlibat, personel, proses hukum, dan kerugian satu sumber (Dashboard = Detail)', () => {
    const u = upayaOf(s.incidents, s.kerawanan);
    const i4 = s.incidents.find((x) => x.no === 'INS-SEN-2026-0004')!;
    const i13 = s.incidents.find((x) => x.no === 'INS-SEN-2026-0013')!;
    expect(timOf(i4).map((m) => m.nama)).toEqual(['PT Garda Nusantara Sejahtera', 'Polsek Musi Banyuasin']);
    expect(u.ps.find((p) => p.no === i4.no)).toMatchObject({ personel: personelAparat(i4), instansi: 'Polsek Musi Banyuasin', surat: 'Surat disetujui' });
    expect(u.ps.find((p) => p.no === i13.no)).toMatchObject({ personel: 6, instansi: 'Polsek Banyuasin' });
    // Data penutupan memuat mitra yang sama dengan Tim terlibat
    expect(i4.handling?.closure?.partnerNames).toEqual(['PT Garda Nusantara Sejahtera (BUJP)', 'Polsek Musi Banyuasin (Polri)']);
    expect(u.hukum).toContain(i4.no);
    expect(u.tangkap).toContain(i4.no);
    expect(i4.handling?.closure?.lossFinalIdr).toBe(6_800_000);
  });

  it('nama file bukti dan lampiran contoh tidak berakhir dengan tanda hubung menggantung', () => {
    const names = s.incidents.flatMap((i) => [...(i.detail?.attachments ?? []), ...(i.handling?.closure?.evidence ?? [])].map((f) => f.name));
    expect(names.filter((n) => /-\.[a-z0-9]+$/i.test(n))).toEqual([]);
  });

  it('insiden Darurat/Krisis aktif tidak terlambat diperbarui pada DEMO_NOW', () => {
    const late = s.incidents.filter((i) => (i.keadaan === 'darurat' || i.keadaan === 'krisis') && !i.keadaanBerakhir && i.status !== 'draf' && i.updateBerikutnya && i.updateBerikutnya < '2026-10-28T13:00:00');
    expect(late.map((i) => i.no)).toEqual([]);
  });
});

// Tambahan demo 11 Des: data contoh Tindak lanjut yang dilihat SKK
describe('konsistensi tindak lanjut contoh (tambahan demo 11 Des)', () => {
  const NOW = DEMO_START;
  // TL bersumber insiden yang masih Menunggu pemeriksaan belum tampil di mana pun (useFollowUps, B11)
  const pending = new Set(s.incidents.filter((i) => i.status === 'review-internal').map((i) => i.no));
  const tls = s.followUps.filter((f) => !pending.has(f.incidentNo));
  const startOf = (f: FollowUp) => f.history.find((h) => h.text.startsWith('Mulai dikerjakan'))?.at;
  const lateInHist = (f: FollowUp) => Number(f.history.map((h) => h.text.match(/^Mengajukan selesai\. Terlambat (\d+) hari kerja/)?.[1]).find(Boolean) ?? 0);

  it('urutan tanggal: dibuat ≤ mulai ≤ diajukan ≤ diperiksa ≤ DEMO_NOW; riwayat, catatan, bukti, arahan ≤ DEMO_NOW', () => {
    const bad: string[] = [];
    for (const f of tls) {
      const seq = [f.createdAt, startOf(f), f.submittedAt, f.verifiedAt].filter(Boolean) as string[];
      if (seq.some((d, k) => k && d < seq[k - 1])) bad.push(`${f.no} urutan ${seq.join(' → ')}`);
      const all = [...seq, ...f.history.map((h) => h.at), ...f.notes.map((n) => n.at), ...f.evidence.map((e) => e.at ?? ''), f.returnedAt ?? '', f.cancelledAt ?? '', f.ext?.at ?? '', f.ext?.decidedAt ?? '', f.arahan?.date ?? ''];
      const late = all.filter((d) => d && d > NOW);
      if (late.length) bad.push(`${f.no} sesudah DEMO_NOW: ${late.join(', ')}`);
      if (originalDue(f).slice(0, 10) < f.createdAt.slice(0, 10)) bad.push(`${f.no} tenggat awal ${originalDue(f)} < dibuat ${f.createdAt}`);
      if (f.status === 'selesai' && (!f.submittedAt || !f.verifiedAt)) bad.push(`${f.no} Selesai tanpa pengajuan/pemeriksaan`);
    }
    expect(bad).toEqual([]);
  });

  it('arahan SKK di Detail insiden disampaikan sebelum TL dibuat dan sesudah insiden disetujui', () => {
    for (const f of tls.filter((x) => x.source === 'arahan-skk' && x.incidentNo)) {
      const inc = s.incidents.find((i) => i.no === f.incidentNo)!;
      const d = inc.handling?.directives?.find((x) => x.by === f.sourceLabel);
      expect(d, f.no).toBeTruthy();
      expect(d!.at <= f.createdAt, f.no).toBe(true);
      expect(d!.at >= inc.occurredAt, f.no).toBe(true);
    }
  });

  it('ketepatan sesuai rumus (tenggat awal); hari terlambat di Riwayat = Rincian/tabel', () => {
    for (const f of tls.filter((x) => x.status === 'selesai')) {
      expect(lateInHist(f), f.no).toBe(lateAtFinish(f));
      expect(isOnTime(f), f.no).toBe(lateAtFinish(f) === 0);
    }
    const t24 = tls.find((f) => f.no === 'TL-SEN-2026-0024')!;
    expect([isOnTime(t24), lateAtFinish(t24)]).toEqual([false, 2]);
  });

  it('insiden sumber TL sudah punya PIC (Dalam penanganan, Menunggu penutupan, atau Ditutup)', () => {
    const ok = ['dalam-penanganan', 'minta-ditutup', 'ditutup'];
    const bad = tls.filter((f) => f.incidentNo).filter((f) => {
      const inc = s.incidents.find((i) => i.no === f.incidentNo);
      if (inc) return !inc.pic || !ok.includes(inc.status);
      const st = dashInfoOf(f.incidentNo)?.st ?? '';
      return !/^(Dalam penanganan|Menunggu penutupan|Ditutup)/.test(st);
    }).map((f) => f.no);
    expect(bad).toEqual([]);
  });

  it('Bukti yang diminta terisi untuk TL bersumber insiden', () => {
    expect(tls.filter((f) => f.incidentNo && !f.expectedEvidence?.trim()).map((f) => f.no)).toEqual([]);
  });

  it('TL utama demo SKK: TL-0028 menunggu pemeriksaan, 4 bukti, riwayat 3; TL-0030 Selesai tepat waktu', () => {
    const t = tls.find((f) => f.no === 'TL-SEN-2026-0028')!;
    expect([t.status, t.evidence.length, t.history.length, t.submittedAt]).toEqual(['menunggu-pemeriksaan', 4, 3, '2026-10-27T16:40:00']);
    const t30 = tls.find((f) => f.no === 'TL-SEN-2026-0030')!;
    expect([t30.status, isOnTime(t30), t30.verifiedBy]).toEqual(['selesai', true, 'Andi Pratama']);
  });

  it('daftar SKK memuat minimal 3 KKKS dan ringkasan berbeda per KKKS', () => {
    const vis = visibleFollowUps(tls, s.incidents, 'pengawas');
    const orgs = [...new Set(vis.map((f) => orgOf(f, s.incidents)))];
    expect(orgs.length).toBeGreaterThanOrEqual(3);
    const sig = orgs.map((o) => stripSkk(vis.filter((f) => orgOf(f, s.incidents) === o)).map((x) => x.value).join('/'));
    expect(new Set(sig).size).toBeGreaterThan(1);
  });
});

// Tambahan 11 Des: panel "Insiden di lokasi ini" dan titik peta mengikuti Keadaan (KD-ANI-06, INS-10 FR-ANI-28/29/90/91, Tabel W-1)
describe('Keadaan di panel titik dan warna titik (11 Des)', () => {
  syncDashboard(s.incidents, []);
  const rows = INC as unknown as unknown[][];
  const st = wkStatuses({ rows, areas: A0 as unknown as unknown[][], kerawanan: s.kerawanan.map((k) => ({ wk: k.wk, org: k.org, observedAt: k.observedAt })), ref: DEMO_START, waspadaHari: 30 });
  const byArea = (id: string) => rows.filter((r) => r[1] === id && String(r[14] ?? '') <= DEMO_START.slice(0, 10)).sort(locIncOrder);

  it('WK merah: baris teratas daftar dan minimal satu titik bertanda Darurat/Krisis', () => {
    const red = Object.entries(st).filter(([, v]) => v.k === 'm').map(([id]) => id);
    expect(red.length).toBeGreaterThan(0);
    for (const id of red) {
      const list = byArea(id);
      expect(['Darurat', 'Krisis'], id).toContain(kdActive(list[0]));
      expect(list.some((r) => ptKind(r) === 'm'), id).toBe(true);
    }
  });

  it('WK tanpa keadaan aktif: tidak ada tag keadaan dan tidak ada titik merah/kuning', () => {
    for (const [id] of Object.entries(st)) {
      const list = byArea(id);
      if (list.some((r) => kdActive(r))) continue;
      expect(list.filter((r) => ['m', 'k'].includes(ptKind(r))).map((r) => r[0]), id).toEqual([]);
    }
    // WK kuning: tag Mendesak, atau tanpa tag sama sekali bila kuningnya dari lewat tenggat / insiden baru
    for (const [id, v] of Object.entries(st)) if (v.k === 'k') expect(byArea(id).some((r) => ['Darurat', 'Krisis'].includes(kdActive(r))), id).toBe(false);
  });

  it('insiden Ditutup tidak pernah bertag keadaan dan titiknya hijau', () => {
    const closed = rows.filter((r) => r[4] === 2);
    expect(closed.filter((r) => kdActive(r)).map((r) => r[0])).toEqual([]);
    expect(closed.every((r) => ptKind(r) === 'c')).toBe(true);
  });

  it('data Dashboard: Kritis hanya untuk insiden dengan korban jiwa atau insiden store yang dihitung matriks', () => {
    const bad = rows.filter((r) => r[3] === 4 && !r[21] && !(DASH_CASUALTIES as Record<string, { pelapor?: { meninggal?: number } }>)[String(r[0])]?.pelapor?.meninggal);
    expect(bad.map((r) => `${r[0]} ${r[7]}`)).toEqual([]);
  });

  it('Membaik: keadaan berakhir / ditutup dalam 7 hari dan WK yang warnanya turun', () => {
    const mk = (k: WkSt['k']): WkSt => ({ k, since: '2026-10-25', days: 3, n30: 1, n30p: 0, last: '2026-10-20' });
    const rowsB = membaik({
      ref: DEMO_START,
      incs: [
        { no: 'INS-A', title: 'Blokade', cat: 'Blokade', wk: 'WK X', area: '', own: true, kd: 'darurat', kdEnd: '2026-10-27T10:00:00', active: true },
        { no: 'INS-B', title: 'Pencurian', cat: 'Pencurian', wk: 'WK X', area: '', own: false, closedAt: '2026-10-26T09:00:00', onTime: true, active: false },
        { no: 'INS-C', title: 'Lama', cat: 'Pencurian', wk: 'WK X', area: '', own: true, kd: 'mendesak', kdEnd: '2026-10-10T10:00:00', active: true },
      ],
      now: { a1: mk('h'), a2: mk('m') }, prev: { a1: mk('k'), a2: mk('m') },
      areaName: () => ({ wk: 'WK Bengawan Tengah', own: false }),
    });
    expect(rowsB.map((r) => r.t)).toEqual(['INS-A · Darurat berakhir', 'INS-B · Ditutup tepat waktu', 'WK Bengawan Tengah · Waspada → Normal']);
  });
});
