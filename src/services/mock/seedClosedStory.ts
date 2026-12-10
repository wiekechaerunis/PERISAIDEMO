// Seed insiden Ditutup yang konsisten (lanjutan 3 Des 2026 §3: T3, T4, T6, T7, T8). Dipasang di seedContoh setelah withDemoDetail.
// - Riwayat lengkap: Draf dibuat → Diajukan → Disetujui (Pejabat; keparahan; tenggat) → PIC ditunjuk → catatan penanganan →
//   Penutupan diajukan (PIC) → Ditutup (Pejabat), waktu urut dan sama dengan "Ditutup oleh … {waktu}" dan "Dinilai saat diajukan …".
// - Waktu diajukan ≥ waktu kejadian; Diperiksa = Pejabat yang menyetujui; Lama penanganan = registrasi → ditutup.
// - Isi laporan awal berupa kalimat (bukan salinan judul); Sudah menangani + Tindakan awal; Yang terdampak sesuai sumbu;
//   perkiraan kerugian terisi bila kerugian akhir > 0.
// - Kategori ADJ2-01/ADJ2-05: 0001 → Trespassing · Onshore; 2025-0098 → Lainnya · Memotret area sumur (ASSUMPTIONS A136).
import type { Closure, Incident, TimMember } from '../types';
import { SEV_LABEL } from '@/lib/severity';
import { formatWibFull } from '@/lib/format';

const PEJABAT = 'Sari Wulandari';
const PIC = 'Andi Pratama';

interface Story {
  category?: string;
  jenis?: string;
  securityImpact: string;
  story: string;
  handledBy: ('bujp' | 'int' | 'polri')[];
  initialAction: string;
  axes: ('prop' | 'man' | 'ling' | 'data')[];
  /** perkiraan pelapor (Rp); null bila tidak ada kerugian */
  lossIdr: number | null;
  lossFinalIdr: number;
  result: Closure['result'];
  legal: Closure['legal'];
  note: string;
  closeNote: string;
  /** Tim terlibat (A-9): satu sumber untuk Detail dan Dashboard (jalur demo 11 Des D0-3) */
  tim?: TimMember[];
  /** keadaan dan waktu berakhirnya (INS-09 R-1) */
  keadaan?: { level: 'mendesak' | 'darurat' | 'krisis'; berakhir: string; ket: string };
}

const STORIES: Record<string, Story> = {
  'INS-SEN-2026-0004': {
    securityImpact: 'Sekitar 600 liter solar hilang dari tangki T-02 setelah katup pembuangan dibuka paksa.',
    story: 'Pukul 03.30 patroli BUJP menemukan katup pembuangan tangki T-02 terbuka dan jeriken tertinggal di sisi pagar. Dua pelaku diamankan di jalan kebun.',
    handledBy: ['bujp', 'polri'], initialAction: 'Katup ditutup, area dipasangi garis pembatas, dua pelaku diserahkan ke Polsek.', axes: ['prop'],
    lossIdr: 7_500_000, lossFinalIdr: 6_800_000, result: 'tertangkap', legal: { status: 'dilaporkan', lpNo: 'LP/B/388/X/2026' },
    tim: [
      { nama: 'PT Garda Nusantara Sejahtera', jenis: 'BUJP', personel: 4, ref: 'KTR-2026-0014' },
      { nama: 'Polsek Musi Banyuasin', jenis: 'Polri', personel: 6, ref: 'PKS-2025-0031', bantuan: { suratAt: '2026-10-19T04:10:00', status: 'disetujui', disetujuiAt: '2026-10-19T09:00:00' } },
    ],
    keadaan: { level: 'mendesak', berakhir: '2026-10-19T11:30:00', ket: 'Pelaku diserahkan ke Polsek, katup disegel ulang, area tangki kembali normal.' },
    note: 'Katup tangki disegel ulang dan dipasang gembok tambahan. Patroli malam area tangki ditambah menjadi tiap 2 jam.',
    closeNote: 'Data penutupan lengkap; proses hukum dipantau dari Detail.',
  },
  'INS-SEN-2026-0003': {
    securityImpact: 'Kamera CCTV gerbang 2 rusak dan tidak merekam, sehingga gerbang tanpa pantauan kamera.',
    story: 'Pukul 20.20 petugas pos melihat layar CCTV gerbang 2 mati. Saat dicek, rumah kamera pecah dan kabel data putus.',
    handledBy: ['int'], initialAction: 'Patroli gerbang 2 ditambah tiap jam sampai kamera diganti.', axes: ['prop'],
    lossIdr: 4_000_000, lossFinalIdr: 4_600_000, result: 'tidak-ada', legal: { status: 'tidak-diproses' },
    note: 'Kamera pengganti dipasang dan rekaman 24 jam diperiksa. Rumah kamera diganti tipe antivandal.',
    closeNote: '',
  },
  'INS-SEN-2026-0001': {
    category: 'Trespassing', jenis: 'Onshore',
    securityImpact: 'Dua orang masuk area sumur ADR-02 tanpa izin; tidak ada kerusakan atau barang hilang.',
    story: 'Pukul 21.15 patroli BUJP mendapati dua orang di dalam area sumur ADR-02. Keduanya mengaku mencari jalan pintas ke kebun.',
    handledBy: ['bujp'], initialAction: 'Kedua orang didata dan diminta keluar area; pagar yang terbuka ditutup sementara.', axes: ['ling'],
    lossIdr: null, lossFinalIdr: 0, result: 'digagalkan', legal: { status: 'tidak-diproses' },
    note: 'Celah pagar sisi kebun ditutup permanen dan papan larangan masuk dipasang.',
    closeNote: '',
  },
  'INS-SEN-2025-0098': {
    category: 'Lainnya', jenis: 'Memotret area sumur',
    securityImpact: 'Orang tak dikenal memotret fasilitas sumur ADR-05 dari luar pagar; tidak ada kerusakan.',
    story: 'Pukul 16.40 petugas jaga melihat seseorang memotret sumur ADR-05 dari jalan desa, lalu pergi dengan sepeda motor.',
    handledBy: [], initialAction: 'Ciri orang dan kendaraan dicatat, lalu diteruskan ke Bhabinkamtibmas desa.', axes: ['ling'],
    lossIdr: null, lossFinalIdr: 0, result: 'tidak-ada', legal: { status: 'tidak-diproses' },
    note: 'Bhabinkamtibmas memastikan orang tersebut warga pendatang yang membuat konten media sosial; tidak ditemukan niat jahat.',
    closeNote: '',
  },
};

const p2 = (n: number) => String(n).padStart(2, '0');
const iso = (d: Date) => `${d.getUTCFullYear()}-${p2(d.getUTCMonth() + 1)}-${p2(d.getUTCDate())}T${p2(d.getUTCHours())}:${p2(d.getUTCMinutes())}:00`;
const at = (s: string) => new Date(s.slice(0, 19) + 'Z');
const plusMin = (s: string, m: number) => iso(new Date(at(s).getTime() + m * 60_000));
/** waktu kerja berikutnya: di jam 07–17 tetap, selain itu pukul 08.30 hari kerja berikutnya */
const workTime = (s: string) => {
  const d = at(s);
  const h = d.getUTCHours();
  if (h >= 7 && h < 17) return s;
  if (h >= 17) d.setUTCDate(d.getUTCDate() + 1);
  d.setUTCHours(8, 30, 0, 0);
  return iso(d);
};

/** Riwayat, isi laporan awal, dan data penutupan yang konsisten untuk insiden Ditutup seed. */
export function withClosedStory(i: Incident): Incident {
  const st = STORIES[i.no];
  if (!st || i.status !== 'ditutup' || !i.handling?.closure || !i.detail) return i;
  const c = i.handling.closure;
  const reporter = i.reporter;
  const draftAt = plusMin(i.occurredAt, 30);
  const submitAt = plusMin(i.occurredAt, 50);
  const approvedAt = workTime(plusMin(submitAt, 60));
  const dueAt = i.handleDueAt && i.handleDueAt > approvedAt ? i.handleDueAt : plusMin(approvedAt, 7 * 24 * 60);
  const noteAt = plusMin(approvedAt, 180);
  const closedAt = c.closedAt && c.closedAt > noteAt ? c.closedAt : plusMin(noteAt, 2 * 24 * 60);
  const requestedAt = c.requestedAt && c.requestedAt > noteAt && c.requestedAt < closedAt ? c.requestedAt : plusMin(closedAt, -60 * 20);
  const sev = i.severity ? SEV_LABEL[i.severity] : 'Sedang';
  const timeline = [
    { at: draftAt, by: reporter, text: 'Draf dibuat' },
    { at: submitAt, by: reporter, text: 'Mengajukan laporan.' },
    { at: approvedAt, by: PEJABAT, text: `Menyetujui insiden. Keparahan resmi ${sev}. Tenggat ${formatWibFull(dueAt)}. PIC penanganan: ${PIC}.` },
    { at: plusMin(approvedAt, 1), by: 'Sistem', text: `PIC ditunjuk: ${PIC}. Notifikasi dikirim.` },
    { at: requestedAt, by: PIC, text: 'Penutupan diajukan ke Pejabat Berwenang.' },
    { at: closedAt, by: PEJABAT, text: st.closeNote ? `Ditutup. ${st.closeNote}` : 'Ditutup.' },
  ];
  const tim = st.tim;
  const closure: Closure = {
    ...c, result: st.result, legal: st.legal, lossFinalIdr: st.lossFinalIdr, requestedAt, requestedBy: PIC, closedAt, closedBy: PEJABAT,
    ...(tim ? {
      partnerNames: tim.map((m) => `${m.nama} (${m.jenis})`),
      contracts: tim.filter((m) => m.ref).map((m) => ({ partner: m.nama, ref: m.ref! })),
    } : {}),
    ...(st.lossFinalIdr === 0 ? { cause: 'Akses tanpa izin', causeDetail: 'Area sumur tanpa pagar penuh; pelintas masuk dari jalan kebun.' } : {}),
  };
  return {
    ...i,
    ...(st.category ? { category: st.category } : {}),
    pic: PIC, verifiedBy: PEJABAT, verifiedAt: approvedAt, handleDueAt: dueAt,
    ...(st.keadaan ? { keadaan: st.keadaan.level, keadaanSaran: st.keadaan.level, keadaanMulai: i.occurredAt, keadaanBerakhir: st.keadaan.berakhir, keadaanKeteranganAkhir: st.keadaan.ket } : {}),
    detail: {
      ...i.detail, securityImpact: st.securityImpact, story: st.story, handledBy: st.handledBy, initialAction: st.initialAction, axes: st.axes,
      lossIdr: st.lossIdr, jenis: st.jenis ?? i.detail.jenis, ops: st.axes.includes('prop') ? (i.detail.ops ?? 'tidak') : null,
      ...(tim ? { tim } : {}),
    },
    handling: {
      ...i.handling,
      closure,
      notes: [...(i.handling.notes ?? []).filter((n) => n.at > approvedAt && n.at < requestedAt), { at: noteAt, by: PIC, text: st.note }],
    },
    timeline,
  };
}

/** T4: tindak lanjut seed tidak boleh bertanggal sebelum insiden disetujui; tanggalnya digeser bersama (urutan tetap). */
export function alignFollowUpDates<T extends { incidentNo: string }>(fus: T[], incidents: Incident[]): T[] {
  const KEYS = ['createdAt', 'dueAt', 'submittedAt', 'finishedAt', 'verifiedAt', 'returnedAt', 'cancelledAt'];
  return fus.map((f) => {
    const inc = incidents.find((x) => x.no === f.incidentNo);
    if (!inc) return f;
    const floor = inc.verifiedAt ?? inc.timeline?.find((t) => t.text.startsWith('Menyetujui insiden'))?.at ?? plusMin(inc.occurredAt, 120);
    const rec = f as unknown as Record<string, unknown>;
    const dates: string[] = [];
    KEYS.forEach((k) => { if (typeof rec[k] === 'string') dates.push(rec[k] as string); });
    (rec.notes as { at: string }[] | undefined)?.forEach((n) => dates.push(n.at));
    (rec.history as { at: string }[] | undefined)?.forEach((n) => dates.push(n.at));
    (rec.evidence as { at?: string }[] | undefined)?.forEach((n) => { if (n.at) dates.push(n.at); });
    if (!dates.length) return f;
    const first = dates.sort()[0];
    if (first >= floor) return f;
    // geser ke hari setelah persetujuan, pukul tetap
    const shiftMin = Math.ceil((at(floor).getTime() - at(first).getTime()) / 86_400_000) * 24 * 60 + 24 * 60;
    const mv = (s: string) => plusMin(s, shiftMin);
    const out: Record<string, unknown> = { ...rec };
    KEYS.forEach((k) => { if (typeof rec[k] === 'string') out[k] = mv(rec[k] as string); });
    if (rec.notes) out.notes = (rec.notes as { at: string }[]).map((n) => ({ ...n, at: mv(n.at) }));
    if (rec.history) out.history = (rec.history as { at: string }[]).map((n) => ({ ...n, at: mv(n.at) }));
    if (rec.evidence) out.evidence = (rec.evidence as { at?: string }[]).map((n) => (n.at ? { ...n, at: mv(n.at) } : n));
    return out as unknown as T;
  });
}
