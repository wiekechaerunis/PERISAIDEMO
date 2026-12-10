import { describe, expect, it } from 'vitest';
import { KNOWN_SITES } from '@/features/insiden/logic/geo';
import { LC_CONFIG } from './config';
import { cekFoto, haversineKm, kmText, pembanding, pesanPelapor, saranDariFoto, selisihText, tagOf } from './cekFoto';
import { blocksSubmit, startUpload, stepUpload, type UpState } from './upload';
import { acceptFromGallery, cameraHint, canRecord, canShoot, counterText, kindOf, pdfTooBig } from './limits';
import { applyAnswer, fillFromStory, nextQuestion, parseStory, questionOf } from './assistant';
import { sampleSet } from './samples';

const ADR = { lat: KNOWN_SITES[0].lat, lng: KNOWN_SITES[0].lng };
const T0 = '2026-10-28T12:00:00';

describe('haversine', () => {
  it('0 km untuk titik sama; ±111,2 km per derajat lintang; simetris', () => {
    expect(haversineKm(ADR, ADR)).toBe(0);
    expect(haversineKm({ lat: 0, lng: 0 }, { lat: 1, lng: 0 })).toBeCloseTo(111.19, 1);
    const b = { lat: ADR.lat + 0.0755, lng: ADR.lng };
    expect(haversineKm(ADR, b)).toBeCloseTo(8.4, 1);
    expect(haversineKm(b, ADR)).toBeCloseTo(haversineKm(ADR, b), 9);
  });
});

describe('cekFoto (FR-INS-160..166)', () => {
  const foto = (takenAt: string | null, lat: number | null = ADR.lat, lng: number | null = ADR.lng) => ({ kind: 'foto' as const, takenAt, lat, lng });

  it('lolos bila dalam ambang 6 jam sebelum / 72 jam sesudah dan ≤ 5 km', () => {
    expect(cekFoto(foto('2026-10-28T06:00:00'), T0, ADR).hasil).toBe('lolos'); // tepat 6 jam sebelum
    expect(cekFoto(foto('2026-10-31T12:00:00'), T0, ADR).hasil).toBe('lolos'); // tepat 72 jam sesudah
  });
  it('waktu: lebih dari 6 jam sebelum atau 72 jam sesudah', () => {
    const r = cekFoto(foto('2026-10-23T12:00:00'), T0, ADR);
    expect(r).toMatchObject({ hasil: 'waktu', waktu: { arah: 'sebelum' } });
    expect(pesanPelapor(r)).toEqual(['Waktu foto tidak sesuai: diambil 5 hari sebelum waktu kejadian.']);
    expect(tagOf(r)).toEqual(['Waktu foto tidak sesuai']);
    expect(cekFoto(foto('2026-10-28T05:59:00'), T0, ADR).hasil).toBe('waktu');
    const s = cekFoto(foto('2026-10-31T13:00:00'), T0, ADR);
    expect(s.waktu).toMatchObject({ arah: 'sesudah' });
    expect(pesanPelapor(s)[0]).toBe('Waktu foto tidak sesuai: diambil 3 hari sesudah waktu kejadian.');
  });
  it('lokasi: lebih dari 5 km, pesan dan pembanding tanpa koordinat mentah', () => {
    const r = cekFoto(foto('2026-10-28T12:10:00', ADR.lat + 0.0755, ADR.lng), T0, ADR);
    expect(r.hasil).toBe('lokasi');
    expect(pesanPelapor(r)).toEqual(['Lokasi foto ± 8,4 km dari titik kejadian.']);
    expect(pembanding(r, '28 Okt 2026, 12.10 WIB')).toEqual(['± 8,4 km dari titik kejadian']);
    expect(tagOf(r)).toEqual(['Lokasi foto jauh']);
  });
  it('keduanya melewati ambang: hasil waktu, dua peringatan', () => {
    const r = cekFoto(foto('2026-10-20T12:00:00', ADR.lat + 0.1, ADR.lng), T0, ADR);
    expect(r.hasil).toBe('waktu');
    expect(tagOf(r)).toEqual(['Waktu foto tidak sesuai', 'Lokasi foto jauh']);
    expect(pembanding(r, '20 Okt 2026, 12.00 WIB')[0]).toBe('Diambil 20 Okt 2026, 12.00 WIB · 8 hari sebelum waktu kejadian');
  });
  it('tanpa metadata, video, dan PDF dilewati; cek yang datanya kosong dilewati tanpa tanda', () => {
    expect(cekFoto(foto(null, null, null), T0, ADR).hasil).toBe('dilewati');
    expect(cekFoto({ kind: 'video', takenAt: '2020-01-01T00:00:00', lat: 0, lng: 0 }, T0, ADR).hasil).toBe('dilewati');
    expect(cekFoto({ kind: 'pdf' }, T0, ADR).hasil).toBe('dilewati');
    expect(cekFoto(foto('2026-10-28T12:00:00', null, null), T0, null).hasil).toBe('lolos');
    expect(cekFoto(foto(null), null, null).hasil).toBe('dilewati'); // laporan belum punya waktu/titik
  });
  it('ambang mengikuti konfigurasi; dihitung ulang saat Waktu kejadian berubah', () => {
    const f = foto('2026-10-23T12:00:00');
    expect(cekFoto(f, T0, ADR, { ...LC_CONFIG, beforeHours: 24 * 6 }).hasil).toBe('lolos');
    expect(cekFoto(f, '2026-10-23T13:00:00', ADR).hasil).toBe('lolos');
  });
  it('teks selisih dan jarak', () => {
    expect(selisihText(8.2)).toBe('8 jam');
    expect(selisihText(119)).toBe('5 hari');
    expect(kmText(8.44)).toBe('8,4');
  });
  it('saran dari foto: waktu paling awal; lokasi hanya bila semua titik dalam 1 km; foto galeri lama tidak dipakai', () => {
    const s = sampleSet('2026-10-28T13:00:00');
    const two = saranDariFoto([s[0], s[1]], LC_CONFIG, '2026-10-28T13:00:00');
    expect(two.takenAt).toBe(s[0].takenAt);
    expect(two.titik).toEqual({ lat: s[0].lat, lng: s[0].lng });
    expect(saranDariFoto([s[0], s[1], s[2]], LC_CONFIG, '2026-10-28T13:00:00').takenAt).toBe(s[0].takenAt);
    expect(saranDariFoto([s[0], s[3]], LC_CONFIG, '2026-10-28T13:00:00').titik).toBeNull();
    expect(saranDariFoto([s[4]], LC_CONFIG, '2026-10-28T13:00:00')).toEqual({ takenAt: null, titik: null, nTitik: 0 });
  });
});

describe('state machine unggah (FR-INS-170, 183)', () => {
  const tick = (s: UpState, online = true, step = 50, failNext = false) => stepUpload(s, { t: 'tick', step, online, failNext });

  it('foto: mengunggah → selesai', () => {
    let s = startUpload('foto', 3);
    expect(s.status).toBe('mengunggah');
    s = tick(tick(s));
    expect(s).toMatchObject({ status: 'selesai', progress: 100 });
  });
  it('video: mengompres dengan progres → mengunggah → selesai', () => {
    let s = startUpload('video', 6.2);
    expect(s.status).toBe('mengompres');
    s = tick(s);
    expect(s).toMatchObject({ status: 'mengompres', progress: 50 });
    s = tick(s);
    expect(s).toMatchObject({ status: 'mengunggah', progress: 0 });
    expect(tick(tick(s)).status).toBe('selesai');
  });
  it('video > 10 MB setelah kompres → terlalu-besar, tidak diunggah', () => {
    const s = tick(tick(startUpload('video', 12.4)));
    expect(s.status).toBe('terlalu-besar');
    expect(tick(s).status).toBe('terlalu-besar');
  });
  it('sinyal hilang: menunggu-sinyal; online lagi diulang dari awal', () => {
    let s = tick(startUpload('foto', 3), true, 60);
    expect(s.progress).toBe(60);
    s = stepUpload(s, { t: 'offline' });
    expect(s).toMatchObject({ status: 'menunggu-sinyal', progress: 0 });
    expect(tick(s, false).status).toBe('menunggu-sinyal');
    s = tick(s, true);
    expect(s).toMatchObject({ status: 'mengunggah', progress: 0 });
    expect(stepUpload({ status: 'menunggu-sinyal', progress: 0, finalMb: 1 }, { t: 'online' }).status).toBe('mengunggah');
    // tick saat offline juga memindahkan ke menunggu-sinyal
    expect(tick(startUpload('foto', 1), false).status).toBe('menunggu-sinyal');
    // kompres tetap jalan saat offline, lalu menunggu sinyal
    expect(tick(tick(startUpload('video', 2), false), false).status).toBe('menunggu-sinyal');
  });
  it('gagal → coba lagi → mengunggah dari awal', () => {
    let s = tick(startUpload('foto', 3), true, 50, true);
    expect(s.status).toBe('gagal');
    s = stepUpload(s, { t: 'retry' });
    expect(s).toMatchObject({ status: 'mengunggah', progress: 0 });
    expect(stepUpload(startUpload('foto', 1), { t: 'fail' }).status).toBe('gagal');
  });
  it('Ajukan tertahan selama mengompres, mengunggah, menunggu sinyal, atau gagal', () => {
    expect(['mengompres', 'mengunggah', 'menunggu-sinyal', 'gagal'].every((x) => blocksSubmit(x as never))).toBe(true);
    expect(blocksSubmit('selesai')).toBe(false);
    expect(blocksSubmit('terlalu-besar')).toBe(false);
  });
});

describe('batas file dan video (FR-INS-181)', () => {
  const f = (n: number, v = 0) => [...Array(n - v).fill({ kind: 'foto' }), ...Array(v).fill({ kind: 'video' })];
  it('10 file: potret dan rekam nonaktif, teks dan penghitung caution', () => {
    expect(canShoot(f(9))).toBe(true);
    expect(canShoot(f(10))).toBe(false);
    expect(canRecord(f(10))).toBe(false);
    expect(cameraHint(f(10), false)).toBe('Batas 10 file tercapai. Hapus salah satu untuk menambah.');
    expect(counterText(f(10))).toEqual({ text: '10 dari 10', caution: true });
    expect(counterText(f(3, 1))).toEqual({ text: '3 dari 10', caution: false });
  });
  it('3 video: ketuk tetap memotret, tahan tidak merekam', () => {
    expect(canShoot(f(6, 3))).toBe(true);
    expect(canRecord(f(6, 3))).toBe(false);
    expect(cameraHint(f(6, 3), false)).toBe('Batas 3 video tercapai. Ketuk untuk memotret.');
    expect(counterText(f(6, 3))).toEqual({ text: '6 dari 10 · 3 video', caution: true });
    expect(cameraHint([], true)).toBe('Lepas untuk berhenti · video dikompres otomatis sebelum diunggah');
  });
  it('galeri melebihi sisa kuota: hanya yang muat + toast', () => {
    const r = acceptFromGallery(f(6), Array(7).fill({ kind: 'foto' }));
    expect(r.accepted).toEqual([0, 1, 2, 3]);
    expect(r.toast).toBe('4 file ditambahkan. Batas 10 file per laporan.');
    const v = acceptFromGallery(f(4, 2), [{ kind: 'video' }, { kind: 'video' }, { kind: 'foto' }]);
    expect(v.accepted).toEqual([0, 2]);
    expect(v.toast).toBe('Maks. 3 video per laporan.');
    expect(acceptFromGallery(f(1), [{ kind: 'foto' }]).toast).toBeNull();
  });
  it('PDF > 10 MB ditolak; jenis dari nama/MIME', () => {
    expect(pdfTooBig(10)).toBe(false);
    expect(pdfTooBig(10.1)).toBe(true);
    expect(kindOf('VID.MOV')).toBe('video');
    expect(kindOf('a.heic')).toBe('foto');
    expect(kindOf('x', 'image/png')).toBe('foto');
    expect(kindOf('doc.pdf')).toBe('pdf');
    expect(kindOf('a.docx')).toBeNull();
  });
});

describe('Asisten PERISAI (mock)', () => {
  const story = 'Jam 1 malam tadi kabel listrik pompa sumur ADR-07 dipotong orang, pompa mati. Kabelnya hilang sekitar 15 meter.';
  it('urai cerita: kategori dari kata kunci, jenis Insiden bila ada kerugian/korban/operasi berhenti', () => {
    const p = parseStory(story);
    expect(p).toMatchObject({ category: 'Pencurian', kind: 'insiden', title: 'Pencurian kabel listrik sumur ADR-07', timeHint: '01:00' });
    expect(p.axes).toContain('prop');
    // ADJ2-01: Kebakaran dan Ancaman bukan kategori lagi
    expect(parseStory('Pagar sisi barat dirusak orang').category).toBe('Perusakan Material');
    expect(parseStory('Massa demo di gerbang 2').category).toBe('Unjuk Rasa');
    expect(parseStory('Pekerja kontraktor ditodong dan dirampok').category).toBe('Perampokan');
    expect(parseStory('Kabel listrik sumur dipotong dan dibawa kabur').category).toBe('Pencurian');
    // prompt 3 Des R2: tidak ada kata yang cocok → kategori kosong (ditanyakan)
    expect(parseStory('Orang tak dikenal mengancam satpam').category).toBeNull();
    // cerita samar: jenis laporan tidak ditebak, ditanyakan Asisten (R4)
    expect(parseStory('Orang asing mondar-mandir di dekat gerbang').kind).toBeNull();
  });
  it('waktu dari cerita (Dari cerita), lokasi dari foto (Dari foto); pertanyaan berikutnya hanya isian kosong, maks. 5', () => {
    const s = sampleSet('2026-10-28T13:00:00');
    const fill = fillFromStory(story, parseStory(story), saranDariFoto([s[0], s[1]]));
    expect(fill.fromPhoto).toEqual(['loc']);
    expect(fill.fromStory).toEqual(['time']);
    expect(fill.patch).toMatchObject({ locationName: 'Sumur ADR-07', wk: 'WK Andalas Darat', time: '01:00' });
    const d = { kind: 'insiden' as const, hasImpact: 'ya' as const, category: 'Pencurian', date: fill.patch.date!, time: fill.patch.time!, lat: -2.9, axes: [], ops: null, casualties: {} };
    expect(nextQuestion(d, [])).toBe('axes');
    expect(nextQuestion({ ...d, axes: ['prop'] }, ['axes'])).toBe('ops');
    expect(nextQuestion({ ...d, axes: ['prop'], ops: 'berhenti' }, ['axes', 'ops'])).toBeNull();
    expect(nextQuestion({ ...d, date: '', time: '', lat: null }, [])).toBe('time');
    expect(nextQuestion({ ...d, lat: null }, [])).toBe('loc');
    expect(nextQuestion({ ...d, category: null }, [])).toBe('category');
    expect(nextQuestion({ ...d, date: '' }, ['a', 'b', 'c', 'd', 'e'] as never)).toBeNull();
    expect(nextQuestion({ ...d, kind: 'kerawanan' }, [])).toBeNull();
  });
  it('chip jawaban: Sekitar waktu foto, Lokasi saya sekarang, dampak, operasi', () => {
    expect(questionOf('time', { photoTime: '2026-10-28T12:12:00', axes: [] }).chips[0]).toBe('Sekitar waktu foto');
    expect(questionOf('time', { photoTime: null, axes: [] }).chips).not.toContain('Sekitar waktu foto');
    expect(applyAnswer('time', 'Sekitar waktu foto', { now: '2026-10-28T13:00:00', photoTime: '2026-10-28T12:12:00' }).patch).toEqual({ date: '2026-10-28', time: '12:12' });
    expect(applyAnswer('loc', 'Lokasi saya sekarang', { now: '', photoTime: null }).patch).toMatchObject({ locationName: 'Sumur ADR-07', wk: 'WK Andalas Darat' });
    expect(applyAnswer('axes', ['Properti atau operasi', 'Manusia'], { now: '', photoTime: null }).patch).toEqual({ axes: ['prop', 'man'] });
    expect(applyAnswer('ops', 'Masih mati', { now: '', photoTime: null }).patch).toEqual({ ops: 'berhenti', opsHours: null, ongoing: true });
    expect(applyAnswer('ops', '1–6 jam', { now: '', photoTime: null }).patch).toMatchObject({ ops: 'berhenti', opsHours: 6 });
    expect(questionOf('ops', { photoTime: null, axes: [], objek: 'pompa' }).text).toBe('Pompa berhenti berapa lama, atau masih mati sekarang?');
  });
});
