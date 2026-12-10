// Data contoh Keparahan PTK + Keadaan (prompt 10 Des P0-11, data kanonik desain InsIsi). Dipasang setelah seed lain.
// 0007/0009 Sangat rendah · Mendesak; 0005 Rendah (dipilih pelapor, saran Sangat rendah) · Mendesak; 0006/0003/0010/0004/0012
// Sangat rendah tanpa keadaan; 0013 Blokade SP-3 Darurat (contoh EI.2, sudah disetujui); 0014 semua isian terisi, Darurat.
import type { Incident, IncidentDetail } from '../types';

const SR = 'sangat-rendah' as const;

type Patch = Omit<Partial<Incident>, 'detail'> & { detail?: Partial<IncidentDetail> };
const PATCH: Record<string, Patch> = {
  'INS-SEN-2026-0007': {
    severity: SR, keadaan: 'mendesak', keadaanSaran: 'mendesak', keadaanMulai: '2026-10-28T01:00:00', kursUsd: 16_000,
    detail: { reporterSeverity: SR, suggestedSeverity: SR, evakuasi: 'tidak' },
  },
  'INS-SEN-2026-0009': {
    severity: SR, keadaan: 'mendesak', keadaanSaran: 'mendesak', keadaanMulai: '2026-10-28T02:10:00', kursUsd: 16_000,
    detail: { reporterSeverity: SR, suggestedSeverity: SR, evakuasi: 'tidak' },
  },
  'INS-SEN-2026-0005': {
    severity: 'rendah', keadaan: 'mendesak', keadaanSaran: 'mendesak', keadaanMulai: '2026-10-09T07:40:00', kursUsd: 16_000,
    keadaanUpdateTerakhir: '2026-10-28T08:00:00', updateBerikutnya: '2026-10-28T20:00:00',
    detail: {
      lossIdr: 820_000_000, reporterSeverity: 'rendah', suggestedSeverity: SR, evakuasi: 'tidak',
      severityReason: 'Jalur logistik ke dua stasiun pengumpul ikut tertutup, dampaknya lebih luas dari angka kerugian.',
    },
  },
  'INS-SEN-2026-0006': { severity: SR, detail: { reporterSeverity: SR, suggestedSeverity: SR, evakuasi: 'tidak' } },
  'INS-SEN-2026-0003': { severity: SR, detail: { reporterSeverity: SR, suggestedSeverity: SR, evakuasi: 'tidak' } },
  'INS-SEN-2026-0010': { severity: SR, detail: { reporterSeverity: SR, suggestedSeverity: SR, evakuasi: 'tidak', jenis: 'Onshore' } },
  'INS-SEN-2026-0004': { severity: SR, detail: { reporterSeverity: SR, suggestedSeverity: SR, evakuasi: 'tidak', tumpahan: 'tidak' } },
  'INS-SEN-2026-0012': { severity: SR, detail: { reporterSeverity: SR, suggestedSeverity: SR, evakuasi: 'tidak' } },
  // ASSUMPTION (ASSUMPTIONS A180): tidak ada di tabel P0-11; dihitung ulang dengan PTK (tanpa aspek terisi = Sangat rendah)
  'INS-SEN-2026-0002': { severity: SR, detail: { reporterSeverity: SR, suggestedSeverity: SR, evakuasi: 'tidak' } },
  'INS-SEN-2026-0001': { severity: SR, detail: { reporterSeverity: SR, suggestedSeverity: SR } },
  'INS-SEN-2025-0098': { severity: SR, detail: { reporterSeverity: SR, suggestedSeverity: SR } },
};

export function withKeadaanSeed(i: Incident): Incident {
  const p = PATCH[i.no];
  if (!p) return i;
  const { detail, ...rest } = p;
  return { ...i, ...rest, detail: i.detail ? { ...i.detail, ...detail } : i.detail };
}

const WK = 'WK Andalas Darat';
const ORG = 'PT Samudra Energi Nusantara';
const D = (p: Partial<IncidentDetail>): IncidentDetail => ({
  story: '', securityImpact: '', axes: [], ops: null, opsHours: null, ongoing: false, lossIdr: null, casualties: {},
  handledBy: [], patokan: '', lat: null, lng: null, attachments: [], reporterSeverity: null, severityReason: '',
  suggestedSeverity: null, jenis: null, ...p,
});

/** Insiden contoh berkeadaan Darurat. Nomor 0013/0014 menggantikan baris dasar dashboard yang bernomor sama. */
export function keadaanSeedIncidents(): Incident[] {
  return [
    {
      no: 'INS-SEN-2026-0013', title: 'Blokade akses SP-3 oleh massa', category: 'Blokade',
      location: 'Jalan akses SP-3 Batu Ampar', area: 'Banyuasin · WK Batu Ampar', wk: 'WK Batu Ampar', org: ORG,
      severity: 'rendah', occurredAt: '2026-10-28T05:20:00', status: 'dalam-penanganan', pic: 'Andi Pratama', picKind: 'perorangan',
      reporter: 'Budi Santoso', priority: 'tinggi', handleDueAt: '2026-11-02T07:00:00', handleDays: 3, kursUsd: 16_000,
      keadaan: 'darurat', keadaanSaran: 'darurat', keadaanMulai: '2026-10-28T05:20:00',
      keadaanUpdateTerakhir: '2026-10-28T08:00:00', updateBerikutnya: '2026-10-28T20:00:00', skkKeadaanNotifiedAt: '2026-10-28T07:40:00',
      verifiedBy: 'Sari Wulandari', verifiedAt: '2026-10-28T07:40:00',
      detail: D({
        story: 'Sekitar 80 warga menutup jalan akses SP-3 sejak subuh menuntut kompensasi lahan. Truk minyak tertahan, wartawan media lokal meliput di lokasi.',
        securityImpact: 'Akses ke SP-3 tertutup, pengiriman minyak tertahan.', axes: ['prop', 'ling'], ops: 'berhenti', opsHours: 4, ongoing: true,
        lossIdr: 96_000_000, handledBy: ['bujp', 'polri'], patokan: 'Jalan akses SP-3', lat: -2.62, lng: 104.62, envNote: 'Sedikit diliput media setempat',
        // Tim terlibat (A-9): sama dengan Dashboard · Bantuan TNI/Polri (jalur demo 11 Des D0-3)
        tim: [
          { nama: 'PT Garda Nusantara Sejahtera', jenis: 'BUJP', personel: 8, ref: 'KTR-2026-0014' },
          { nama: 'Polsek Banyuasin', jenis: 'Polri', personel: 6, ref: 'PKS-2025-0031', bantuan: { suratAt: '2026-10-28T06:30:00', status: 'disetujui', disetujuiAt: '2026-10-28T07:30:00' } },
        ],
        evakuasi: 'tidak', reporterSeverity: 'rendah', suggestedSeverity: 'rendah', infoSource: 'langsung', statusAwal: 'belum',
        initialAction: 'Negosiasi awal dengan koordinator massa, Polsek dihubungi.', locationName: 'Jalan akses SP-3 Batu Ampar',
      }),
      timeline: [
        { at: '2026-10-28T06:05:00', by: 'Budi Santoso', text: 'Mengajukan laporan.' },
        { at: '2026-10-28T07:40:00', by: 'Sari Wulandari', text: 'Menyetujui insiden. PIC penanganan: Andi Pratama.' },
        { at: '2026-10-28T07:40:00', by: 'Sistem', text: 'SKK Migas diberi tahu: keadaan Darurat.' },
      ],
    },
    {
      no: 'INS-SEN-2026-0014', title: 'Sabotase flowline ADR-03, tumpahan dan korban', category: 'Sabotase',
      location: 'Flowline ADR-03 · KM 4', area: 'Musi Banyuasin · WK Andalas Darat', wk: WK, org: ORG,
      severity: 'rendah', occurredAt: '2026-10-28T03:15:00', status: 'review-internal', pic: null, reporter: 'Budi Santoso',
      verifyDueAt: '2026-10-29T08:10:00', kursUsd: 16_000, keadaan: 'darurat', keadaanSaran: 'darurat', keadaanMulai: '2026-10-28T03:15:00',
      detail: D({
        story: 'Katup flowline ADR-03 KM 4 dibuka paksa dan pipa dilubangi. Minyak merembes ke parit. Dua petugas terkena uap, satu dibawa ke klinik. Sebagian personel dievakuasi; jaringan radio pos terganggu sebentar.',
        securityImpact: 'Flowline bocor, aliran ke SP dihentikan.', axes: ['prop', 'man', 'ling', 'data'], ops: 'berhenti', opsHours: 12, ongoing: false,
        lossIdr: 245_000_000, casualties: { p3k: 1, klinik: 1 }, handledBy: ['bujp', 'tni'], patokan: 'Flowline ADR-03 KM 4', lat: -2.97, lng: 104.05,
        envNote: 'Berpotensi diliput', dataNote: 'Data terbatas', sistem: 'tidak', evakuasi: 'sebagian', tumpahan: 'tier1',
        reporterSeverity: 'rendah', suggestedSeverity: 'rendah', infoSource: 'langsung', statusAwal: 'belum',
        initialAction: 'Katup ditutup, area dipagari, tim darurat setempat memasang oil boom.', locationName: 'Flowline ADR-03',
      }),
      timeline: [
        { at: '2026-10-28T07:50:00', by: 'Budi Santoso', text: 'Draf dibuat' },
        { at: '2026-10-28T08:10:00', by: 'Budi Santoso', text: 'Mengajukan laporan.' },
      ],
    },
  ];
}
