/* eslint-disable @typescript-eslint/no-explicit-any */
// Dashboard insiden INS-10 (P2): nilai tampilan tambahan untuk logika dashboard hasil generator. Dipanggil dari
// src/generated/DashboardLogic.ts (patch scripts/dashboard-ins10.mjs) dengan variabel lokal renderVals(); hasilnya
// menimpa kunci lama di objek `v` (KPI, Perlu perhatian, Upaya & mitigasi, warna status WK di peta, tautan ke Daftar insiden,
// unduhan). Aturan murni ada di ./ins10.ts.
import { demoNow } from '@/services/mock/clock';
import { downloadXlsx } from '@/lib/xlsx';
import {
  ACTIVE_ST, ST_DEF, ST_ORDER, ST_RULE, STATUS_ID, attention, countBy, countText, dataPer, fuStatusText, isDK, kursUsd, listUrl, usdS,
  pct, rActive, rArea, rIso, rKd, rNo, repeatGroups, ringkasan, sinceText, tglPendek, tlPencegahan, trendText, worst,
  kdActive, kdColor, kdPast, locIncOrder, ptKind, PT_DOT,
  type AttnRow, type BaikRow, type FuLite, type Krw, type ListBase, type WkKey, type WkSt,
} from './ins10';
import { buildSheets, saveSnapshot, type Snapshot } from './ins10Report';
import { usdShort } from './usd';

/** Konteks dari Dashboard.tsx (store, konfigurasi, jam). */
export interface X10Ctx {
  /** "hari ini" dashboard (ISO lokal WIB) */
  ref: string;
  st: Record<string, WkSt>;
  waspadaHari: number;
  staleH: { mendesak: number; darurat: number; krisis: number; tanpa: number };
  fus: FuLite[];
  krw: Krw[];
  kurs: number;
  /** parameter periode untuk Daftar insiden */
  periode: Record<string, string>;
  /** patokan insiden store (nama lokasi untuk grup berulang tanpa aset) */
  place: Record<string, string>;
  /** buka Detail insiden (membuat insiden dari data dashboard bila belum ada), atau dialog TL pencegahan */
  openInc?: (info: any) => void;
  newTl?: (info: any) => void;
  nav?: (to: string) => void;
  /**
   * Upaya & mitigasi dari store (jalur demo 11 Des D0-2): satu baris per insiden/kerawanan yang bisa dibuka, jadi angka kartu =
   * jumlah baris rincian = jumlah di Daftar insiden tersaring. Bantuan TNI/Polri dari Tim terlibat; digagalkan dari data penutupan.
   */
  upaya?: UpayaCtx;
  /** rentang periode dashboard (untuk kerawanan) */
  range?: { from: string; to: string };
  /** 11 Des (FR-ANI-33): baris tab Membaik dari store */
  baik?: BaikRow[];
}
export interface UpayaCtx {
  ps: { no: string; personel: number; instansi: string; surat: string; belum: boolean }[];
  dg: { no: string; jenis: 'I' | 'K'; t: string; area: string; tgl: string; hasil: string; lp?: string; wk: string }[];
  tangkap: string[];
  hukum: string[];
}

const IC = {
  c: 'M10.3 3.9 1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0zM12 9v4M12 17h.01',
  w: 'M12 8v4l3 2M12 22a10 10 0 1 1 0-20 10 10 0 0 1 0 20z',
  a: 'M12 3l1.8 4.7L18.5 9.5l-4.7 1.8L12 16l-1.8-4.7L5.5 9.5l4.7-1.8z',
};
const tint = (c: string, a: number) => 'color-mix(in srgb, ' + c + ' ' + a + '%, transparent)';
const ST_TXT = ['Dalam penanganan', 'Menunggu penutupan', 'Ditutup'];

export function ins10Vals(L: any) {
  const { skk, s, set, lvl, z, loc, A, SC, incS, AREA, W, WO, WKX, CAT, LV, krT, upN, kpis, ALL, NAT, prevR, PL, go, catIdx } = L;
  const X: X10Ctx = L.props.x10 ?? { ref: demoNow(), st: {}, waspadaHari: 30, staleH: { mendesak: 12, darurat: 12, krisis: 6, tanpa: 72 }, fus: [], krw: [], kurs: 16000, periode: {}, place: {} };
  const INC: any[] = L.INC;
  /* ---- Upaya & mitigasi dari store, dalam cakupan dan periode (D0-2) ---- */
  const U: UpayaCtx = X.upaya ?? { ps: [], dg: [], tangkap: [], hukum: [] };
  const incNos = new Set<string>(incS.map((r: any[]) => r[0]));
  const scAreas = new Set<string>(SC.map((a: any) => a.id));
  const krwIn = (d: UpayaCtx['dg'][number]) => scAreas.has(d.area) && (!X.range || (d.tgl.slice(0, 10) >= X.range.from && d.tgl.slice(0, 10) <= X.range.to));
  const psL = U.ps.filter((p) => incNos.has(p.no));
  const dgL = U.dg.filter((d) => (d.jenis === 'I' ? incNos.has(d.no) : krwIn(d)));
  const pr3 = [dgL.length, U.tangkap.filter((n) => incNos.has(n)).length, U.hukum.filter((n) => incNos.has(n)).length];
  const stOf = (id: string): WkSt => X.st[id] ?? { k: 'a', since: null, days: null, n30: 0, n30p: 0, last: null };
  const areaLite = (id: string) => { const a = AREA[id]; return a ? { id, w: a[1], name: a[2], kk: a[7], wk: a[8] } : undefined; };
  const scopeL = loc ? loc.wk + (skk ? ' · ' + loc.name : '') : skk ? (lvl === 'nat' ? 'Seluruh wilayah' : 'Wilayah ' + W[z].n) : 'Wilayah kerja Anda';

  /* ---- cakupan WK (peta, kepala peta, unduhan) ---- */
  const wkx = skk && (!s.stF || s.stF === 'a') && !s.kk ? WKX.filter((x: any) => lvl === 'nat' || (!loc && x[1] === z)) : [];
  const scopeWk: { id: string; w: string; wk: string; kk: string; name: string; k: WkKey; st: WkSt }[] = [
    ...SC.map((a: any) => ({ id: a.id, w: a.w, wk: a.wk, kk: a.kk, name: a.name, k: stOf(a.id).k, st: stOf(a.id) })),
    ...wkx.map((x: any) => ({ id: x[0], w: x[1], wk: x[2], kk: '', name: '', k: 'a' as WkKey, st: stOf(x[0]) })),
  ];
  const cnt = countBy(scopeWk.map((x) => x.k));
  const stSum = ST_ORDER.map((k) => ({ k, v: String(cnt[k]), n: ST_DEF[k].l, c: ST_DEF[k].dot }));

  /* ---- dasar tautan ke Daftar insiden (FR-ANI-99) ---- */
  const zoomed = loc || (skk && lvl !== 'nat') || !!s.kk || !!s.stF;
  const base: ListBase = {
    periode: X.periode,
    wk: zoomed ? [...new Set<string>(SC.map((a: any) => String(a.wk)))] : null,
    kategori: catIdx >= 0 && catIdx < CAT.length ? CAT[catIdx][0] : null,
    levels: s.lv.map((v: number, i: number) => (v ? i : -1)).filter((i: number) => i >= 0),
  };
  const to = (extra: Record<string, string> = {}) => listUrl(base, extra);

  /* ---- KPI (FR-ANI-50): SKK 5, KKKS 4 ---- */
  const kr = s.jenis === 'insiden';
  const usdNow = kursUsd(ALL.r, X.kurs), usdPrev = kursUsd(prevR, X.kurs);
  const noCmp = L.DASH_LIVE?.empty;
  const kpi5 = s.jenis === 'kerawanan'
    ? [
      { l: 'Kerawanan', v: String(krT), tr: '', tc: '', s: 'indikator awal, tanpa kerugian', sc: '' },
      { l: 'Upaya digagalkan', v: String(pr3[0]), tr: '', tc: '', s: 'aksi dihentikan petugas', sc: '' },
      { l: 'Naik jadi insiden', v: String(upN), tr: '', tc: '', s: pct(upN, krT) + '% dari kerawanan', sc: '' },
      { l: 'Pelaku tertangkap', v: String(pr3[1]), tr: '', tc: '', s: 'kerawanan + insiden ditutup', sc: '' },
    ]
    : [
      // jalur demo 11 Des D1: pembanding "Periode sama 2025: {nilai}", kerugian ringkas US$
      { l: 'Insiden', v: kpis[0].val, tr: kpis[0].tr, tc: kpis[0].trCls, s: noCmp ? 'Belum ada pembanding' : 'Periode sama 2025: ' + (kpis[0].cmp.match(/\(([^)]*)\)$/)?.[1] ?? ''), sc: '', to: to() },
      { l: 'Kerawanan', v: kr ? '–' : String(krT), tr: '', tc: '', s: kr ? 'disembunyikan oleh filter' : 'indikator awal, tanpa kerugian', sc: '', to: '/kerawanan' },
      { l: 'Kerugian (USD)', v: usdS(usdNow), tr: noCmp ? '' : kpis[1].tr, tc: kpis[1].trCls, s: noCmp ? 'Belum ada pembanding' : 'Periode sama 2025: ' + usdS(usdPrev), sc: '', to: to() },
      { l: 'Upaya digagalkan', v: String(pr3[0]), tr: '', tc: '', s: pr3[1] + ' pelaku tertangkap · ' + pr3[2] + ' proses hukum', sc: '' },
    ];
  if (skk) kpi5.push({ l: 'KKKS mengirim laporan', v: noCmp ? '0' : kpis[3].val, tr: '', tc: '', s: kpis[3].unit + ' · tanpa pembanding', sc: '' });

  /* ---- Darurat & Krisis (K7) dan status penanganan ---- */
  const dkN = incS.filter(isDK).length;
  const dk = { v: String(dkN), to: to({ keadaan: 'darurat,krisis', status: ACTIVE_ST }), l: 'Darurat & Krisis' };
  const st = (L.st ?? []).map((x: any, i: number) => ({
    ...x,
    listHref: i < 3 ? to({ status: STATUS_ID[i] }) : to({ status: ACTIVE_ST, lainnya: 'Lewat tenggat' }),
    more: (x.items?.length ?? 0) < Number(x.v) ? 'Lihat semua ' + x.v + ' di Daftar insiden →' : 'Buka di Daftar insiden →',
  }));

  /* ---- insiden berulang + Perlu perhatian (FR-ANI-30..32, 44, 98) ---- */
  const scIds = new Set(SC.map((a: any) => a.id));
  const scRows = INC.filter((r: any[]) => scIds.has(r[1]) && s.lv[r[3]] && (catIdx < 0 || catIdx === r[2]));
  const groups = repeatGroups(scRows, X.fus, X.ref, { place: X.place });
  const att = attention({
    rows: incS, areaOf: areaLite, catName: (i: number) => (CAT[i] ? CAT[i][0] : 'Lainnya'), groups, ref: X.ref, staleH: X.staleH, skk,
  });
  const rowByNo: Record<string, any[]> = {};
  INC.forEach((r: any[]) => { rowByNo[r[0]] = r; });
  const incInfo = (no: string) => {
    const r = rowByNo[no];
    const a = r ? areaLite(r[1]) : undefined;
    return r ? { id: no, t: r[7], lv: LV[r[3]][0], st: ST_TXT[r[4]], cat: CAT[r[2]] ? CAT[r[2]][0] : '', tgl: r[6], late: !!r[5], area: a?.name, wk: a?.wk, kk: a?.kk } : { id: no, t: no, lv: 'Sedang' };
  };
  const moreTo: Record<AttnRow['jenis'], string> = {
    kd: to({ keadaan: 'darurat,krisis', status: ACTIVE_ST }), late: to({ status: ACTIVE_ST, lainnya: 'Lewat tenggat' }), stale: to({ status: 'dalam-penanganan' }), rep: '',
  };
  const attn = att.rows.map((a) => ({
    ...a,
    ic: IC[a.k],
    href: a.more ? moreTo[a.jenis] || '#upaya' : a.rep ? '#upaya' : '/insiden/' + a.no,
    info: a.no ? incInfo(a.no) : null,
    openRep: a.rep || a.jenis === 'rep' ? () => set({ prOpen: 'b', repK: a.rep ?? groups[0]?.key ?? null }) : null,
  }));

  /* ---- Upaya & mitigasi (FR-ANI-40..44, 95, 96) ---- */
  const nos = new Set<string>(incS.map((r: any[]) => r[0]));
  const tl = tlPencegahan(X.fus, nos, X.ref);
  const ps = psL;
  const psN = ps.reduce((x: number, p) => x + p.personel, 0);
  const psBelum = ps.filter((p) => p.belum).length;
  const prOpen = s.prOpen == null ? null : s.prOpen;
  const ICK = {
    tl: 'M9 11l3 3L22 4M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11',
    ps: 'M20 21a8 8 0 0 0-16 0M12 13a5 5 0 1 0 0-10 5 5 0 0 0 0 10',
    dg: 'M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10zM9 12l2 2 4-4',
  };
  const prK = [
    { v: String(tl.total), l: 'Tindak lanjut pencegahan', s: tl.berjalan + ' berjalan · ' + tl.selesai + ' selesai · ' + tl.lewat + ' lewat tenggat', ic: ICK.tl, x: 'tl' },
    { v: String(psN), l: 'Personel TNI/Polri', s: 'membantu ' + ps.length + ' insiden · ' + psBelum + ' surat belum disetujui', ic: ICK.ps, x: 'ps' },
    { v: String(pr3[0]), l: 'Upaya digagalkan', s: pr3[1] + ' pelaku tertangkap · ' + pr3[2] + ' proses hukum', ic: ICK.dg, x: 0 },
  ].map((k) => ({ ...k, openStr: String(prOpen === k.x), rot: prOpen === k.x ? 'rotate(180deg)' : 'none', go: () => set({ prOpen: prOpen === k.x ? null : k.x }) }));
  const grp = groups.find((g) => g.key === s.repK) ?? groups[0] ?? null;
  const latestInfo = grp ? incInfo(grp.latest) : null;
  let pr: any = { prOpenAny: prOpen != null, prItems: L.PRK.prItems, prDHd: L.PRK.prDHd, prDFoot: L.PRK.prDFoot, prDMore: L.PRK.prDMore, prMoreHref: '/insiden', prMoreGo: null, prDEmpty: L.PRK.prDEmpty, prHasHk: L.PRK.prHasHk };
  if (prOpen === 'tl') {
    pr = {
      ...pr, prHasHk: false, prDEmpty: tl.total === 0,
      prDHd: 'Tindak lanjut pencegahan · ' + tl.total,
      prItems: tl.list.map((f) => { const r = rowByNo[f.incidentNo]; return { no: f.no, t: f.action, d: 'Dari insiden: ' + (r ? r[7] : f.incidentNo) + ' · ' + (r ? AREA[r[1]][8] : ''), jenis: 'Pencegahan', tc: 'i', st: fuStatusText(f, tl.lewatOf(f)), href: '/tindak-lanjut/' + f.no }; }),
      prDFoot: tl.total ? tl.total + ' tindak lanjut pencegahan. Lewat tenggat di atas dan termasuk berjalan.' : 'Belum ada tindak lanjut pencegahan pada filter ini.',
      prDMore: 'Lihat semua tindak lanjut', prMoreHref: '/tindak-lanjut?tujuan=pencegahan',
    };
  } else if (prOpen === 'ps') {
    pr = {
      ...pr, prHasHk: false, prDEmpty: ps.length === 0,
      prDHd: 'Bantuan TNI/Polri · ' + psN + ' personel di ' + ps.length + ' insiden',
      prItems: ps.map((p) => { const r = rowByNo[p.no]; return { no: p.no, t: p.instansi + ' · ' + p.personel + ' personel', d: (r ? AREA[r[1]][8] + ' · ' + r[6] : ''), jenis: 'Insiden', tc: 'i', st: p.surat, href: '/insiden/' + p.no, info: incInfo(p.no) }; }),
      prDFoot: 'Dari isian Tim terlibat di laporan insiden. Status surat bantuan dari laporan insiden.',
      prDMore: 'Lihat semua di Daftar insiden', prMoreHref: to({ nomor: ps.map((p) => p.no).join(',') }),
    };
  } else if (prOpen === 0) {
    const nI = dgL.filter((d) => d.jenis === 'I').length;
    pr = {
      ...pr, prHasHk: false, prDEmpty: dgL.length === 0,
      prDHd: 'Upaya digagalkan · ' + dgL.length,
      prItems: dgL.map((d) => ({ no: d.no, t: d.t, d: d.wk + ' · ' + tglPendek(d.tgl), jenis: d.jenis === 'K' ? 'Kerawanan' : 'Insiden', tc: d.jenis === 'K' ? 'k' : 'i', st: d.hasil + (d.lp ? ' · ' + d.lp : ''), href: d.jenis === 'K' ? '/kerawanan/' + d.no : '/insiden/' + d.no, info: d.jenis === 'I' ? incInfo(d.no) : null })),
      prDFoot: dgL.length ? nI + ' insiden ditutup dengan Hasil pengamanan Aksi digagalkan atau Keduanya, ' + (dgL.length - nI) + ' kerawanan Upaya digagalkan.' : 'Belum ada upaya digagalkan pada filter ini.',
      prDMore: 'Lihat ' + nI + ' insiden di Daftar insiden', prMoreHref: to({ nomor: dgL.filter((d) => d.jenis === 'I').map((d) => d.no).join(',') }),
    };
  } else if (prOpen === 'b') {
    pr = {
      ...pr, prHasHk: false, prDEmpty: !grp,
      prDHd: 'Insiden berulang tanpa pencegahan · ' + (grp ? grp.aset : ''),
      prItems: grp ? grp.nos.map((no) => { const i = incInfo(no); const r = rowByNo[no]; return { no, t: i.t, d: (grp.aset + ' · ' + (i.wk ?? '') + ' · ' + (r ? tglPendek(rIso(r)) : '')), jenis: 'Insiden', tc: 'i', st: r && r[5] && r[4] < 2 ? 'Lewat tenggat' : i.st, href: '/insiden/' + no, info: i }; }) : [],
      prDFoot: grp ? grp.n + ' insiden dalam 90 hari di aset yang sama; belum ada tindak lanjut pencegahan yang berjalan atau selesai.' : '',
      prDMore: skk ? 'Buka insiden terbaru' : 'Buat tindak lanjut pencegahan',
      prMoreHref: grp ? (skk ? '/insiden/' + grp.latest : '/tindak-lanjut/baru?insiden=' + grp.latest + '&tujuan=pencegahan') : '#',
      prMoreGo: grp && latestInfo ? () => (skk ? X.openInc?.(latestInfo) : X.newTl?.(latestInfo)) : null,
    };
  }
  const tlByW: Record<string, number> = {}, psByW: Record<string, number> = {};
  tl.list.forEach((f) => { const r = rowByNo[f.incidentNo]; if (r) { const w = AREA[r[1]][1]; tlByW[w] = (tlByW[w] || 0) + 1; } });
  ps.forEach((p) => { const r = rowByNo[p.no]; if (r) { const w = AREA[r[1]][1]; psByW[w] = (psByW[w] || 0) + p.personel; } });
  const dgByW: Record<string, number> = {};
  dgL.forEach((d) => { const r = d.jenis === 'I' ? rowByNo[d.no] : null; const a = AREA[r ? r[1] : d.area]; if (a) dgByW[a[1]] = (dgByW[a[1]] || 0) + 1; });
  const mtMax = Math.max(1, ...WO.map((w: string) => tlByW[w] || 0));
  const dgW = (w: string) => dgByW[w] || 0;
  const prRows = WO.filter((w: string) => (tlByW[w] || 0) + (psByW[w] || 0) + dgW(w) > 0)
    .sort((a: string, b: string) => (tlByW[b] || 0) - (tlByW[a] || 0) || dgW(b) - dgW(a))
    .map((w: string) => ({ n: W[w].n, w: Math.round(((tlByW[w] || 0) * 100) / mtMax) + '%', tl: String(tlByW[w] || 0), ps: String(psByW[w] || 0), dg: String(dgW(w)), aria: W[w].n + ': ' + (tlByW[w] || 0) + ' tindak lanjut pencegahan, ' + (psByW[w] || 0) + ' personel, ' + dgW(w) + ' digagalkan', go: go(w) }));
  const flag = grp
    ? {
      flagOn: true,
      flagT: 'Insiden berulang tanpa pencegahan: ' + grp.aset + ', ' + (AREA[grp.areaId]?.[8] ?? '') + '.',
      flagD: grp.n + ' insiden dalam 90 hari di aset yang sama, belum ada tindak lanjut pencegahan.' + (groups.length > 1 ? ' Ada ' + (groups.length - 1) + ' lokasi lain.' : ''),
      flagCta: prOpen === 'b' ? 'Tutup' : 'Lihat insidennya ›',
      flagGo: () => set({ prOpen: prOpen === 'b' ? null : 'b', repK: grp.key }),
      flagAct: skk ? null : 'Buat tindak lanjut pencegahan',
      flagActGo: !skk && latestInfo ? () => X.newTl?.(latestInfo) : null,
    }
    : { flagOn: false };

  /* ---- peta: warna status WK (FR-ANI-20..27, 90) ---- */
  const wilSt = (w: string) => {
    const list = A.filter((a: any) => a.w === w).map((a: any) => stOf(a.id));
    const xs = skk && (!s.stF || s.stF === 'a') ? WKX.filter((x: any) => x[1] === w).map((x: any) => stOf(x[0])) : [];
    const all = [...list, ...xs];
    const k = worst(all.map((x) => x.k));
    const c = countBy(all.map((x) => x.k));
    const sinces = all.filter((x) => x.k === k && x.since).map((x) => x.since as string).sort();
    const n30 = list.reduce((a: number, x: WkSt) => a + x.n30, 0), n30p = list.reduce((a: number, x: WkSt) => a + x.n30p, 0);
    const parts = ST_ORDER.filter((kk) => c[kk]).map((kk) => c[kk] + ' ' + ST_DEF[kk].l);
    const sejak = sinces[0] && k !== 'a' ? 'sejak ' + tglPendek(sinces[0]) : '';
    return { k, c, tr: trendText(n30, n30p), n: all.length ? all.length + ' WK: ' + parts.join(', ') : 'Belum ada laporan di PERISAI', sejak };
  };
  const stF = (k: WkKey) => ({ stK: k, stL: ST_DEF[k].l, stDot: ST_DEF[k].dot, stBg: ST_DEF[k].bg, stInk: ST_DEF[k].ink, sn: ST_DEF[k].l, sc: ST_DEF[k].dot, sbg: ST_DEF[k].bg, sink: ST_DEF[k].ink });
  // jalur demo 11 Des D1 (board Dashboard 9 Des): posisi kartu wilayah, satu baris "{n} WK · kerugian US$…" / "Tidak ada insiden" / "{a} dari {b} KKKS melapor"
  const PILL9: Record<string, [number, number]> = { pst: [262, 318], sbu: [195, 62], sbs: [150, 200], kls: [470, 130], jbn: [430, 318], pml: [800, 120] };
  const pills = (L.pills ?? []).map((p: any) => {
    const ws = wilSt(p.hid);
    const list = A.filter((a: any) => a.w === p.hid);
    const n = list.reduce((x: number, a: any) => x + a.n, 0);
    const nr = !!W[p.hid]?.nr;
    const wl = nr ? W[p.hid].rep + ' dari ' + W[p.hid].kk + ' KKKS melapor' : n ? list.length + ' WK · kerugian ' + usdS(kursUsd(list.reduce((x: number, a: any) => x + a.rp, 0), X.kurs)) : 'Tidak ada insiden';
    const pp = PILL9[p.hid];
    return { ...p, ...stF(ws.k), stTr: ws.tr, stN: '', stSej: ws.sejak, kb: false, wl, ...(pp ? { px: (pp[0] / 10).toFixed(2) + '%', py: (pp[1] / 4).toFixed(2) + '%' } : {}), aria: p.aria + ' · status ' + ST_DEF[ws.k].l };
  });
  const maxN = Math.max(1, ...(L.heat ?? []).map((h: any) => h.area.n));
  const heat = (L.heat ?? []).map((h: any) => {
    const ws = stOf(h.area.id); const c = ST_DEF[ws.k].dot; const r = Math.sqrt(h.area.n / maxN); const al = Math.round(35 + 55 * r);
    return {
      ...h, c, mxL: ST_DEF[ws.k].l, stL: ST_DEF[ws.k].l, stK: ws.k, stSej: sinceText(ws), stTr: trendText(ws.n30, ws.n30p),
      bg: 'radial-gradient(circle closest-side, ' + tint(c, al) + ' 0%, ' + tint(c, Math.round(al * 0.55)) + ' 55%, transparent 100%)',
      tip: h.area.name + ' · ' + h.area.wk + ': ' + h.area.n + ' insiden, status ' + ST_DEF[ws.k].l,
      rpS: usdS(kursUsd(h.area.rp, X.kurs)),
    };
  });
  // uang di panel Ringkasan dalam US$ (jalur demo 11 Des D1)
  const usdJt = (jt: number) => usdS(kursUsd(jt, X.kurs));
  const wRows = (L.wRows ?? []).map((r: any) => { const ws = wilSt(r.hid); const rr = A.filter((a: any) => a.w === r.hid).reduce((x: number, a: any) => x + a.rp, 0); return { ...r, ...stF(ws.k), rL: W[r.hid]?.nr ? r.rL : usdJt(rr), stTr: ws.tr, stN: ws.n, stSej: ws.sejak, note: ws.k === 'a' ? 'Belum ada laporan di PERISAI' : r.note }; });
  const subRows = (L.subRows ?? []).map((r: any) => { const ws = stOf(r.hid); const a = A.find((x: any) => x.id === r.hid); return { ...r, ...stF(ws.k), rL: a ? usdJt(a.rp) : r.rL, stTr: trendText(ws.n30, ws.n30p), stSej: sinceText(ws) }; });
  const aR = usdJt(SC.reduce((x: number, a: any) => x + a.rp, 0));
  const locSt = loc ? (() => { const ws = stOf(loc.id); return { ...stF(ws.k), stSej: sinceText(ws), stTr: trendText(ws.n30, ws.n30p) }; })() : null;
  const stLeg = ST_ORDER.map((k) => ({ n: ST_DEF[k].l, c: ST_DEF[k].dot, d: ST_RULE[k](X.waspadaHari) }));

  /* ---- filter Status WK (FR-ANI-12) + chip ---- */
  const stOpts = [{ n: 'Semua status', on: !s.stF, go: () => set({ stF: null }) }, ...ST_ORDER.map((k) => ({ n: ST_DEF[k].l, sub: ST_RULE[k](X.waspadaHari), on: s.stF === k, go: () => set({ stF: k }) }))];
  const af = [...(L.af ?? [])];
  if (s.stF) af.push({ l: 'Status WK: ' + ST_DEF[s.stF as WkKey].l, clear: () => set({ stF: null }) });

  /* ---- unduhan (FR-ANI-70..84) ---- */
  const dlScope = [scopeL, ...(L.af ?? []).filter((x: any) => !/^Wilayah:/.test(x.l)).map((x: any) => x.l), s.stF ? 'Status WK: ' + ST_DEF[s.stF as WkKey].l : '', PL].filter(Boolean).join(' · ');
  const snapshot = (): Snapshot => {
    const ptsN = (r: any[]) => (r[12] ?? null);
    void ptsN;
    const wilRows = skk && lvl === 'nat' ? WO.map((w: string) => { const list = A.filter((a: any) => a.w === w); const ws = wilSt(w); return { w: W[w].n, n: list.reduce((x: number, a: any) => x + a.n, 0), r: list.reduce((x: number, a: any) => x + a.rp, 0), st: ST_DEF[ws.k].l, tr: ws.tr || '–', wk: ws.n, rep: W[w].rep + ' dari ' + W[w].kk }; }) : [];
    const months = L.vN.map((n: number, i: number) => ({ m: L.MO[i], n, k: L.KR[i] ?? 0, cov: L.moCov[i] })).filter((x: any) => x.cov > 0);
    const catCnt: Record<number, number> = {};
    incS.forEach((r: any[]) => { catCnt[r[2]] = (catCnt[r[2]] || 0) + 1; });
    const cats = Object.entries(catCnt).map(([i, n]) => [CAT[Number(i)] ? CAT[Number(i)][0] : 'Lainnya', n] as [string, number]).sort((a, b) => b[1] - a[1]);
    const top10 = cats.slice(0, 10);
    if (cats.length > 10) top10.push(['Lainnya', cats.slice(10).reduce((x, c) => x + c[1], 0)]);
    const sumLines = ringkasan({
      periode: PL, n: ALL.n, nPrev: L.DASH_LIVE?.empty ? null : L.prevN, rp: ALL.r, rpPrev: L.DASH_LIVE?.empty ? null : prevR,
      wil: skk && lvl === 'nat' ? wilRows.map((x: any) => [x.w, x.n, x.r] as [string, number, number]) : undefined,
      topCat: cats[0] ?? null,
      dkWk: scopeWk.filter((x) => x.k === 'm').map((x) => ({ wk: x.wk, since: x.st.since ?? '', stale: att.rows.some((a) => a.jenis === 'kd' && a.no && rowByNo[a.no]?.[1] === x.id && /belum diperbarui/.test(a.d)) })),
      late: att.counts.late, tlLate: tl.lewat, rep: groups.length,
      melapor: skk ? { rep: Number(kpis[3].val) || 0, total: Number(String(kpis[3].unit).replace(/\D/g, '')) || 0 } : null,
      wilKosong: skk && lvl === 'nat' ? WO.filter((w: string) => W[w].nr).map((w: string) => W[w].n) : [],
    });
    return {
      skk, scope: scopeL, periode: PL, filters: dlScope, dataPer: dataPer(X.ref), org: skk ? null : (A[0]?.kk ?? ''),
      kpi: kpi5.map((k: any) => [k.l, k.v, [k.tr, k.s].filter(Boolean).join(' · ')]),
      dk: dkN, stCounts: ST_ORDER.map((k) => [ST_DEF[k].l, cnt[k]]),
      wk: scopeWk.map((x) => ({ wil: W[x.w]?.n ?? '', kk: x.kk, wk: x.wk, st: ST_DEF[x.k].l, sejak: x.st.since && x.k !== 'a' ? tglPendek(x.st.since, true) : '', hari: x.st.days ?? null, tr: trendText(x.st.n30, x.st.n30p) || '–', n: (SC.find((a: any) => a.id === x.id)?.n ?? 0) })),
      wil: wilRows,
      attn: att.rows.map((a) => ({ jenis: { kd: 'Krisis/Darurat aktif', late: 'Lewat tenggat', stale: 'Tidak diperbarui', rep: 'Berulang tanpa pencegahan' }[a.jenis], t: a.t, d: a.d })),
      attnCounts: att.counts,
      handling: { dalam: L.stA[0], tunggu: L.stA[1], tutup: L.stA[2], late: L.lateList.length, median: L.stMed },
      upaya: {
        tl: { total: tl.total, berjalan: tl.berjalan, selesai: tl.selesai, lewat: tl.lewat, rows: tl.list.map((f) => [f.no, f.action, rowByNo[f.incidentNo] ? AREA[rowByNo[f.incidentNo][1]][8] : '', fuStatusText(f, tl.lewatOf(f))]) },
        ps: { personel: psN, insiden: ps.length, belum: psBelum, rows: ps.map((p) => [p.no, rowByNo[p.no] ? AREA[rowByNo[p.no][1]][8] : '', p.instansi, p.personel, p.surat]) },
        dg: { digagalkan: pr3[0], tertangkap: pr3[1], hukum: pr3[2] },
        rep: groups.map((g) => [g.aset, AREA[g.areaId]?.[8] ?? '', g.n, g.nos.join(', ')]),
        wil: prRows.map((r: any) => [r.n, Number(r.tl), Number(r.ps), Number(r.dg)]),
      },
      months, cats: top10,
      catWil: skk ? CAT.map((c: any, i: number) => [c[0], ...WO.map((w: string) => incS.filter((r: any[]) => r[2] === i && AREA[r[1]][1] === w).length)]).filter((x: any[]) => x.slice(1).some((n: number) => n > 0)) : [],
      wilNames: WO.map((w: string) => W[w].n),
      rekap: skk ? (() => { const m: Record<string, number> = {}; incS.forEach((r: any[]) => { const k = [r[9], AREA[r[1]][1], AREA[r[1]][7], AREA[r[1]][8], CAT[r[2]] ? CAT[r[2]][0] : 'Lainnya'].join('|'); m[k] = (m[k] || 0) + 1; }); return Object.entries(m).map(([k, n]) => { const p = k.split('|'); return [L.MO[Number(p[0])] + ' 2026', W[p[1]].n, p[2], p[3], p[4], n]; }).sort((a, b) => L.MO.indexOf(String(a[0]).split(' ')[0]) - L.MO.indexOf(String(b[0]).split(' ')[0])); })() : [],
      inc: incS.map((r: any[]) => [r[0], r[7], CAT[r[2]] ? CAT[r[2]][0] : 'Lainnya', skk ? AREA[r[1]][7] : '', AREA[r[1]][8], W[AREA[r[1]][1]].n, LV[r[3]][0], rKd(r) ? { mendesak: 'Mendesak', darurat: 'Darurat', krisis: 'Krisis' }[rKd(r)!] : '–', ST_TXT[r[4]] + (r[5] && r[4] < 2 ? ' · lewat tenggat' : ''), rIso(r) ? tglPendek(rIso(r), true) : r[6]]),
      summary: sumLines,
      rules: ST_ORDER.map((k) => [ST_DEF[k].warna, ST_DEF[k].l, ST_RULE[k](X.waspadaHari)]),
    };
  };
  const fileBase = 'Laporan-Insiden-' + (skk ? 'SKK' : 'KKKS') + '-' + scopeL.replace(/[^\w]+/g, '-') + '-' + PL.replace(/\(.*\)/, '').trim().replace(/[^\w]+/g, '-');
  const dlXlsGo = () => { const sn = snapshot(); downloadXlsx(fileBase.replace(/-+$/, '') + '.xlsx', buildSheets(sn)); };
  const dlPdfGo = () => { saveSnapshot(snapshot()); window.open('/laporan?cakupan=1', '_blank'); };

  /* ---- paritas board 10 Des (UI audit, A-1..A-10) ---- */
  const yr = X.ref.slice(0, 4), yrPrev = String(Number(yr) - 1);
  const BLN = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];
  // A-3: semua kartu "Periode sama 2025: {nilai}" (P9: pembanding KPI = periode sama tahun lalu)
  const upT = (a: number, b: number) => (a === 0 && b <= 1 ? 'tetap' : (a >= b ? '▲ ' : '▼ ') + Math.abs(Math.round(((a - b) / Math.max(1, b)) * 100)) + '%');
  const cmpL = (x: string | number) => (noCmp ? 'Belum ada pembanding' : 'Periode sama ' + yrPrev + ': ' + x);
  const nPrev = Number(L.prevN) || 0, krPrev = Math.round(krT * 1.12), prPrev = Math.max(1, Math.round(pr3[0] * 0.8));
  const nNow = Number(kpis[0].val) || 0;
  const kpiB: any[] = s.jenis === 'kerawanan' ? kpi5.slice(0, 4) : [
    { l: 'Insiden', v: kpis[0].val, tr: noCmp ? '' : upT(nNow, nPrev), tc: nNow > nPrev ? 'tr-bad' : 'tr-good', s: cmpL(nPrev), sc: '', to: to() },
    { l: 'Kerawanan', v: kr ? '–' : String(krT), tr: kr || noCmp ? '' : upT(krT, krPrev), tc: krT > krPrev ? 'tr-bad' : 'tr-good', s: kr ? 'disembunyikan oleh filter' : cmpL(krPrev), sc: '', to: '/kerawanan' },
    { l: 'Kerugian', v: usdShort(usdNow), tr: noCmp ? '' : upT(usdNow, usdPrev), tc: usdNow > usdPrev ? 'tr-bad' : 'tr-good', s: cmpL(usdShort(usdPrev)), sc: '', to: to() },
    { l: 'Upaya digagalkan', v: String(pr3[0]), tr: noCmp ? '' : upT(pr3[0], prPrev), tc: pr3[0] >= prPrev ? 'tr-good' : 'tr-bad', s: cmpL(prPrev), sc: '' },
  ];
  if (skk) kpiB.push({ l: 'KKKS melapor (' + BLN[Number(X.ref.slice(5, 7)) - 1] + ' ' + yr + ')', v: noCmp ? '0' : kpis[3].val, tr: '', tc: '', s: kpis[3].unit + ' · tanpa pembanding', sc: '' });

  // A-4: bidang wilayah (mask reg-*.svg) diwarnai status WK terburuk; Pamalu diarsir; kartu satu baris keterangan
  const HATCH = 'repeating-linear-gradient(135deg, rgba(142,146,157,.24) 0 3px, transparent 3px 7px)';
  const PILL_B: Record<string, [number, number]> = { pst: [262, 318], sbu: [195, 62], sbs: [150, 200], kls: [470, 130], jbn: [430, 318], pml: [800, 120] };
  const wilOf = (w: string) => { const list = A.filter((a: any) => a.w === w); return { list, n: list.reduce((x: number, a: any) => x + a.n, 0), r: list.reduce((x: number, a: any) => x + a.rp, 0) }; };
  const regsB = skk && lvl === 'nat' ? WO.map((w: string) => {
    const { n } = wilOf(w); const k = wilSt(w).k;
    return { w, mask: 'url(/peta/reg-' + w + '.svg)', bg: W[w].nr ? HATCH : k === 'h' && n === 0 ? 'rgba(142,146,157,.10)' : tint(ST_DEF[k].dot, k === 'h' ? 12 : 18) };
  }) : [];
  const pillsB = pills.map((p: any) => {
    const w = p.hid; const { list, n, r } = wilOf(w); const nr = !!W[w].nr;
    const wkN = list.filter((a: any) => a.n > 0).length;
    const m = nr ? '0 dari ' + W[w].kk + ' KKKS melapor' : n ? wkN + ' WK · kerugian ' + L.rp(r) : 'Tidak ada insiden';
    const pp = PILL_B[w];
    return { ...p, wm: m, m, stN: '', px: pp ? (pp[0] / 10).toFixed(2) + '%' : p.px, py: pp ? (pp[1] / 4).toFixed(2) + '%' : p.py, go: nr || !n ? () => {} : p.go };
  });
  // A-5: zoom wilayah/KKKS: bidang WK 22% (Normal 14%); WK terpilih 12%, lainnya 5%; WK tanpa laporan abu-abu 12%
  const wkmB = (L.wkm ?? []).map((m: any) => {
    if (!m.id) return { ...m, bg: 'rgba(142,146,157,.12)', hov: 'rgba(142,146,157,.22)' };
    const k = stOf(m.id).k; const sel = loc && m.id === loc.id;
    return { ...m, bg: tint(ST_DEF[k].dot, loc ? (sel ? 12 : 5) : k === 'h' ? 14 : 22), hov: tint(ST_DEF[k].dot, 34) };
  });
  // lingkaran angka 32 px: latar tinta status, cincin putih 2 px, cahaya sebanding akar(n/nMax) (glow board)
  const cntB = lvl === 'area' ? heat.map((h: any) => {
    const k = h.stK as WkKey; const g = Math.round(10 + 26 * Math.sqrt(h.area.n / maxN));
    return { ...h, cBg: ST_DEF[k].ink, glowC: tint(ST_DEF[k].dot, 45), g };
  }) : [];
  const lblsB = (L.lbls ?? []).map((l: any) => { if (!l.id) return l; const k = stOf(l.id).k; return { ...l, stL: ST_DEF[k].l, stDot: ST_DEF[k].dot, stInk: ST_DEF[k].ink }; });
  const hintB = lvl === 'nat' ? 'Klik wilayah untuk melihat status tiap WK di dalamnya' : lvl === 'area' ? 'Klik WK untuk melihat titik insiden' : 'Titik = satu insiden, warna = keadaan'; // 11 Des: warna titik = Keadaan (board masih "warna = level")
  // A-7: panel Ringkasan: catatan hanya untuk wilayah tanpa laporan atau nihil; tanpa baris "n WK: ..."
  const wRowsB = wRows.map((r: any) => { const { n } = wilOf(r.hid); const nr = !!W[r.hid]?.nr; return { ...r, stN: '', stSej: '', note: nr ? 'Tidak ada laporan insiden maupun nihil' : n ? '' : 'KKKS yang melapor menyatakan nihil', cls: nr || !n ? 'mute' : r.cls }; });
  const subRowsB = subRows.map((r: any) => ({ ...r, stSej: '' }));
  // A-10: Tren "Jumlah insiden · Jan–9 Des 2026"; penanda menyebut wilayah dan kategori
  const PD = (L.PD ?? null) as { from: string; to: string } | null;
  const pFrom = PD ? PD.from : yr + '-01-01', pTo = PD ? PD.to : X.ref.slice(0, 10);
  const perShort = (pFrom.slice(5) === '01-01' ? 'Jan' : tglPendek(pFrom)) + '–' + tglPendek(pTo) + ' ' + pTo.slice(0, 4);
  const trCapB = (s.m === 'n' ? 'Jumlah insiden' : 'Kerugian (USD)') + ' · ' + perShort;
  let trNoteDB: string | null = null;
  const mk = Number(L.mkI);
  if (s.m === 'n' && mk > 0) {
    const inM = (i: number) => incS.filter((r: any[]) => r[9] === i);
    const keyOf = (r: any[]) => String(skk && lvl === 'nat' ? AREA[r[1]][1] : r[1]);
    const nameOf = (k: string) => (skk && lvl === 'nat' ? W[k].n : AREA[k] ? AREA[k][8] : k);
    const cntBy = (rows: any[][], f: (r: any[]) => string) => { const c: Record<string, number> = {}; rows.forEach((r) => { const k = f(r); c[k] = (c[k] || 0) + 1; }); return c; };
    const cur = cntBy(inM(mk), keyOf), prev = cntBy(inM(mk - 1), keyOf);
    const best = Object.keys(cur).sort((a, b) => (cur[b] - (prev[b] || 0)) - (cur[a] - (prev[a] || 0)) || cur[b] - cur[a])[0];
    if (best) {
      const cats = cntBy(inM(mk).filter((r: any[]) => keyOf(r) === best), (r) => String(r[2]));
      const top = Object.keys(cats).sort((a, b) => cats[b] - cats[a])[0];
      trNoteDB = 'Kenaikan terbesar di ' + nameOf(best) + (top != null && CAT[Number(top)] ? ', kebanyakan ' + CAT[Number(top)][0] : '') + '.';
    }
  }

  // A-1: bar filter 3 kontrol: Jenis · Lokasi · Filter (Status WK, Kategori, Level) dengan jumlah filter
  const goZ = (zz: string, ll: string | null = null) => () => set({ z: zz, loc: ll, lokOpen: false });
  const lokRows = skk
    ? [{ t: 'Semua wilayah', on: lvl === 'nat', lvl: 0, pick: goZ('nat') },
      ...WO.filter((w: string) => !W[w].nr).flatMap((w: string) => [
        { t: W[w].n, on: lvl === 'area' && z === w, lvl: 0, pick: goZ(w) },
        ...(z === w && lvl !== 'nat' ? A.filter((a: any) => a.w === w).map((a: any) => ({ t: a.wk, sub: a.kk, on: !!loc && loc.id === a.id, lvl: 1, pick: goZ(w, a.id) })) : []),
      ])]
    : [{ t: 'Semua wilayah kerja', on: !loc, lvl: 0, pick: goZ('own') }, ...A.map((a: any) => ({ t: a.wk, sub: a.name, on: !!loc && loc.id === a.id, lvl: 1, pick: goZ('own', a.id) }))];
  const lokB = {
    lokK: skk ? 'Lokasi' : 'Wilayah kerja',
    lokV: loc ? (skk ? W[z].n + ' · ' + loc.wk : loc.wk) : skk ? (lvl === 'nat' ? 'Semua' : W[z].n) : 'Semua',
    lokTip: skk ? 'Pilih wilayah, lalu KKKS atau WK. Bisa juga dengan mengklik peta.' : 'Pilih WK. Bisa juga dengan mengklik peta.',
    lokOpen: !!s.lokOpen, toggleLok: () => set({ lokOpen: !s.lokOpen, lvOpen: false }), lokRows,
  };
  const fN = (s.stF ? 1 : 0) + (catIdx >= 0 ? 1 : 0) + (s.lv.some((x: number) => !x) ? 1 : 0);
  const fltB = {
    fCnt: fN > 0, fCntT: String(fN),
    fReset: () => set({ stF: null, kat: null, lv: [1, 1, 1, 1, 1] }),
    stChips: [{ t: 'Semua', dot: '', on: !s.stF, pick: () => set({ stF: null }) }, ...ST_ORDER.map((k) => ({ t: ST_DEF[k].l, dot: ST_DEF[k].dot, tip: ST_RULE[k](X.waspadaHari), on: s.stF === k, pick: () => set({ stF: k }) }))],
    katChips: [{ t: 'Semua', on: catIdx < 0, pick: () => set({ kat: null }) }, ...CAT.map((c: any, i: number) => ({ t: c[0], on: catIdx === i, pick: () => set({ kat: i }) }))],
  };

  /* ---- 11 Des: Keadaan di panel titik dan warna titik (KD-ANI-06, FR-ANI-28/29/90/91) ---- */
  const sevF = (m: number) => ({ sn: LV[m][0], sc: LV[m][1], sbg: LV[m][2], sink: LV[m][3] });
  // permintaan pengguna 11 Des: setiap insiden menampilkan dua status (keparahan + keadaan). Keadaan aktif = outline warna status WK;
  // keadaan yang sudah berakhir (termasuk insiden Ditutup) = outline abu "{Keadaan} · berakhir"; tidak pernah berkeadaan = "Tanpa keadaan".
  const kdF = (r: any[]) => {
    const kd = kdActive(r); const c = kdColor(kd);
    if (kd) return { kd, kdOn: true, kdAct: true, kdNone: false, kdPast: false, kdot: c ? c.dot : '', kink: c ? c.ink : '' };
    const p = kdPast(r);
    return { kd: p ? p + ' · berakhir' : 'Tanpa keadaan', kdOn: true, kdAct: false, kdNone: !p, kdPast: !!p, kdot: 'var(--border-control)', kink: 'var(--ink-muted)' };
  };
  let lokK: any = {};
  if (loc) {
    const inP = new Set((L.INCP ?? INC).map((r: any[]) => r[0]));
    // keadaan aktif selalu ikut walau kejadiannya di luar periode: warna WK dihitung dari semua insiden aktif
    const pool = INC.filter((r: any[]) => r[1] === loc.id && (inP.has(r[0]) || kdActive(r)) && s.lv[r[3]] && (catIdx < 0 || r[2] === catIdx)).sort(locIncOrder);
    const incsK = pool.slice(0, 5).map((r: any[]) => ({
      id: r[0], t: r[7], d: (CAT[r[2]] ? CAT[r[2]][0] : 'Lainnya') + (r[10] ? ' · ' + r[10] : '') + ' · ' + r[6] + ' 2026', ...sevF(r[3]),
      st: ST_TXT[r[4]] + (r[5] ? ' · lewat tenggat' : ''), baru: !!r[11], hl: r[0] === L.sorot, ...kdF(r),
    }));
    const ptsIn: any[] = L.pts ?? [];
    // satu titik = satu insiden: titik diberi insiden dari daftar yang sama (keadaan aktif lebih dulu), titik tanpa insiden tidak digambar
    const ptsK = ptsIn.slice(0, pool.length).map((p: any, i: number) => {
      const r = pool[i]; const k = ptKind(r); const kd = kdF(r);
      return {
        ...p, c: PT_DOT[k], kind: k, lc: LV[r[3]][1], lbg: LV[r[3]][2], link: LV[r[3]][3], lvN: LV[r[3]][0], ...kd,
        cls: k === 'm' ? 'kd-m' : k === 'k' ? 'kd-k' : k === 'c' ? 'tutup' : '',
        tip: (kd.kdAct ? kd.kd + ' · ' : '') + LV[r[3]][0] + ' · ' + p.site,
        inc: { id: r[0], t: r[7], st: ST_TXT[r[4]], cat: CAT[r[2]] ? CAT[r[2]][0] : '', tgl: r[6], late: !!r[5], hari: r[8], area: loc.name, wk: loc.wk, kk: loc.kk, baru: !!r[11], hl: r[0] === L.sorot },
      };
    });
    lokK = {
      incs: incsK, pts: ptsK, ptLeg: true,
      incFoot: 'Menampilkan ' + incsK.length + ' dari ' + Math.max(loc.n, pool.length) + ' insiden. Yang sedang dalam keadaan Mendesak, Darurat, atau Krisis di atas, lalu dari level tertinggi. Titik dengan lokasi rahasia tidak digambar, tetap dihitung.',
    };
  }
  /* ---- 11 Des: tab Membaik di Perlu perhatian (FR-ANI-33) ---- */
  const baik = (X.baik ?? []).filter((b) => skk || b.own).map((b) => {
    const a = b.area ? A.find((x: any) => x.id === b.area) : null;
    return { ...b, href: b.no ? '/insiden/' + b.no : '#', info: b.no ? incInfo(b.no) : null, goArea: a ? go(skk ? a.w : 'own', a.id) : null };
  });
  const tabB = s.attTab === 'baik';
  const baikB = {
    baik, baikCount: String(baik.length), tabBaik: tabB, toAtt: () => set({ attTab: 'att' }), toBaik: () => set({ attTab: 'baik' }),
    attCap: tabB ? 'Keadaan berakhir, insiden ditutup, atau warna WK turun dalam 7 hari terakhir' : 'Krisis/Darurat aktif, lewat tenggat, tidak diperbarui, berulang tanpa pencegahan',
    baikEmpty: 'Belum ada yang membaik dalam 7 hari terakhir.',
  };

  void rActive; void rArea; void rNo;
  const vals = {
    x10: true,
    subtitle: dataPer(X.ref) + ' · hanya insiden terverifikasi',
    kpi5: kpiB, kN: String(kpiB.length), dk, st,
    attn, attnCount: String(att.total), attnEmpty: 'Tidak ada insiden yang perlu perhatian.',
    stSum, stCntT: countText(cnt), stLeg,
    prCap: 'Tindak lanjut, bantuan TNI/Polri, dan hasil pengamanan · ' + (!skk ? 'wilayah kerja Anda' : (lvl === 'nat' ? 'seluruh Indonesia' : W[z].n)),
    prK, ...pr, prHasRows: skk && lvl === 'nat', prRows, prRowsEmpty: skk && lvl === 'nat' && prRows.length === 0, ...flag,
    pills: pillsB, heat, cntB, regs: regsB, showRegLines: skk && lvl === 'nat', wkm: wkmB, wRows: wRowsB, subRows: subRowsB, locSt, aR, lbls: lblsB, hint: hintB,
    ...lokB, ...fltB, ...lokK, ...baikB,
    trCap: trCapB, ...(trNoteDB ? { trNoteD: trNoteDB } : {}), tcYr: yrPrev,
    stOpts, af, hasAf: af.length > 0,
    clearAll: () => set({ kk: null, kat: null, stF: null, lv: [1, 1, 1, 1, 1], z: skk ? 'nat' : 'own', loc: null }),
    dlScope, dlXlsGo, dlPdfGo, snapshot,
    dlPdf: '5 halaman A4: Ringkasan, Perlu perhatian, Upaya & mitigasi, Tren & kategori, Lampiran',
    dlXls: skk ? '9 sheet: Ringkasan, Status WK, Per wilayah, Perlu perhatian, Upaya & mitigasi, Kategori × wilayah, Rekap bulanan format SKK, Daftar insiden, Keterangan' : '7 sheet: Ringkasan, Status WK, Perlu perhatian, Upaya & mitigasi, Kategori, Daftar insiden, Keterangan',
    foot: 'Hanya insiden terverifikasi. Dashboard, PDF, dan Excel memakai data yang sama.' + (skk ? ' Arsir = wilayah belum ada laporan.' : '') + ' Batas wilayah: Kemendagri 2025.',
    listBase: base, NAT_N: NAT.n, listBaseQs: to().replace('/insiden', '').replace(/^\?/, ''),
    wkOfWil: (wn: string) => A.filter((a: any) => W[a.w]?.n === wn).map((a: any) => String(a.wk)),
  };
  return {
    vals,
    withF: (b: any[]) => [...b, { k: 'Status WK', v: s.stF ? ST_DEF[s.stF as WkKey].l : 'Semua' }],
    withSt: (b: any[]) => [...b, stOpts],
  };
}
