// @ts-nocheck
// DIHASILKAN oleh scripts/dc-to-tsx.mjs dari design/*.dc.html. Jangan diedit tangan; ubah skrip atau sumbernya.
/* eslint-disable */
import { DCLogic } from '@/dc/runtime';
import { SEN, LV, W, A0, DTT, CAT, MO, INC } from '@/data/dashboard';
import { EXTRA_SITES, DTT_MONTH } from '@/data/dashboardExtra';
import { DASH_LIVE, durDays } from '@/data/dashboardLive';
import { aggInc } from '@/analytics/incAgg';
import { ins10Vals } from '@/features/analitik/logic/ins10View';
import { usdJt } from '@/features/analitik/logic/usd';

export class DashboardLogic extends DCLogic {
  constructor(p) {
    super(p); p = p || {};
    const kk = p.peran === 'kkks';
    let z = p.zoom || 'nat', loc = null;
    if (z === 'loc') { loc = p.loc || 'mub'; z = kk ? 'own' : (p.locW || 'sbs'); }
    else if (kk) z = 'own';
    if (p.statusTerbuka === '' ) p.statusTerbuka = null;
    this.state = { z, loc, lv: [1, 1, 1, 1, 1], dtt: !!p.dtt, kat: null, m: 'n', lvOpen: false, layOpen: false, lay: { wk: true, fas: true, adm: true }, dl: !!p.menuUnduh, stOpen: p.statusTerbuka == null ? null : Number(p.statusTerbuka), ask: p.tanya === true ? 'kkks' : (p.tanya || null), askAll: false };
  }
  renderVals() {
    const skk = (this.props.peran ?? 'skk') !== 'kkks';
    const s = this.state;
    const rp = (jt) => usdJt(jt);
    const sum = (a) => a.reduce((x, y) => x + y, 0);
    const pc = (v) => (v / 10).toFixed(2) + '%';
    const pcy = (v) => (v / 4).toFixed(2) + '%';
    // Wilayah SKK: kotak zoom di koordinat peta 1000x400 (angka demo, pola rekap SKK Jan–Jun 2026)
    const WO = ['pst', 'sbu', 'sbs', 'kls', 'jbn', 'pml'];
    // Area insiden: [id, wilayah, nama, x, y, level SR..K, kerugian jt, KKKS, WK]
    // Lokasi area buatan sendiri per WK (koordinat peta). PRODUKSI: dari modul Wilayah kerja > Buat area sendiri.
    const SITES = { ...EXTRA_SITES, "ace": [[65.78, 43.31, "fas"], [65.64, 34.08, "sta"], [65.71, 38.7, "pipa"]], "lgk": [[79.8, 55.54, "fas"], [73.17, 57.87, "sta"], [76.49, 56.71, "pipa"]], "bkl": [[140.34, 107.49, "fas"], [148.02, 111.49, "sta"], [144.18, 109.49, "pipa"]], "sik": [[152.56, 114.56, "fas"], [153.36, 124.16, "sta"], [152.96, 119.36, "pipa"]], "mub": [[202.28, 190.45, "fas"], [188.64, 194.6, "sta"], [195.46, 192.53, "pipa"]], "bny": [[222.07, 188.94, "fas"], [217.44, 197.6, "sta"], [219.76, 193.27, "pipa"]], "mre": [[204.14, 213.91, "fas"], [197.37, 217.23, "sta"], [200.76, 215.57, "pipa"]], "tjb": [[202.98, 163.51, "fas"], [196.82, 162.7, "sta"], [199.9, 163.1, "pipa"]], "idm": [[292.67, 275.85, "fas"], [289.95, 273.19, "sta"], [291.31, 274.52, "pipa"]], "krw": [[272.19, 270.86, "fas"], [274.88, 272.35, "sta"], [273.53, 271.6, "pipa"]], "bjn": [[365.54, 290.04, "fas"], [368.18, 293.15, "sta"], [366.86, 291.59, "pipa"]], "grs": [[385.74, 289.68, "fas"], [383.17, 289.34, "sta"], [384.5, 281.0, "off"]]};
    // WK lain tanpa insiden pada periode ini (konteks di zoom wilayah, SKK saja). Cakupan = kecamatan terpilih (contoh).
    const WKX = [['x-oki', 'sbs', 'WK Komering Rawa'], ['x-mjb', 'sbs', 'WK Batang Hilir'], ['x-sbd', 'sbu', 'WK Bedagai Pesisir'], ['x-mer', 'sbu', 'WK Meranti Selat'], ['x-sbg', 'pst', 'WK Pantura Tengah'], ['x-tbn', 'jbn', 'WK Bengawan Utara']];
    // Kategori × wilayah (pola sheet WILAYAH rekap SKK, angka demo)
    const catIdx = s.kat == null ? -1 : s.kat;
    const dttOn = false; // 3 Des: sakelar DTT dihapus; DTT = jenis Offshore (DTT) di kategori Trespassing (ADJ2-01, DL-267)
    // Periode (tombol Periode): jumlah insiden tepat dari tanggal lapor INC; kerugian, jenis, kerawanan, DTT diskalakan (perkiraan)
    const PD = this.props.periode || null; const pFull = !PD || PD.full;
    const MOI = { Jan: 1, Feb: 2, Mar: 3, Apr: 4, Mei: 5, Jun: 6, Jul: 7, Agu: 8, Sep: 9, Okt: 10, Nov: 11, Des: 12 };
    const sorot = this.props.sorot || null;
    const pad2 = (n) => String(n).padStart(2, '0');
    const dOf = (t) => { const p = String(t).trim().split(' '); return '2026-' + pad2(MOI[p[1]] || 0) + '-' + pad2(Number(p[0])); };
    const inPd = (t) => pFull || (dOf(t) >= PD.from && dOf(t) <= PD.to);
    const INCP = INC.filter((r) => inPd(r[6]));
    const fracOf = (f) => { const all = INC.filter(f).length; return all ? INCP.filter(f).length / all : 0; };
    const aF = {}; A0.forEach((a) => { aF[a[0]] = pFull ? 1 : fracOf((r) => r[1] === a[0]); });
    const wF = {}; WO.forEach((w) => { const ids = A0.filter((a) => a[1] === w).map((a) => a[0]); wF[w] = pFull ? 1 : fracOf((r) => ids.includes(r[1])); });
    const cFrom = PD ? PD.from : '2026-01-01', cTo = PD ? PD.to : '2026-10-28';
    const moCov = [31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31].map((dn, i) => { let c = 0; for (let d = 1; d <= dn; d++) { const t = '2026-' + pad2(i + 1) + '-' + pad2(d); if (t >= cFrom && t <= cTo) c++; } return c / dn; });
    const DTT_TOT = sum(DTT_MONTH); const dttF = pFull ? 1 : sum(DTT_MONTH.map((v, i) => v * moCov[i])) / DTT_TOT;
    const PL = PD ? PD.text : 'Semua waktu (1 Jan – 28 Okt 2026)';
    // Pembanding = periode yang sama tahun lalu, ikut pilihan periode (masukan PM 26 Nov)
    const PCMP = 'vs ' + (PD ? PD.prev : '1 Jan–28 Okt 2025'), PRVL = PD ? PD.prevLong : '1 Jan – 28 Okt 2025';
    const wTot0 = {}; WO.forEach((w) => { wTot0[w] = sum(A0.filter((a) => a[1] === w).map((a) => sum(a[5]))); });
    // area setelah filter level, kategori, DTT
    // bagi bilangan bulat secara proporsional (largest remainder) supaya total tetap cocok
    const alloc = (tot, ws) => { const t = sum(ws); if (!t || !tot) return ws.map(() => 0); const raw = ws.map((w) => w * tot / t); const out = raw.map(Math.floor); let rest = tot - sum(out); raw.map((r, i) => [r - Math.floor(r), i]).sort((a, b) => b[0] - a[0]).forEach(([, i]) => { if (rest > 0 && ws[i] > 0) { out[i]++; rest--; } }); return out; };
    const catN = {};
    if (catIdx >= 0 && catIdx < CAT.length) {
      const c = CAT[catIdx];
      if (skk) WO.forEach((w) => { const bl = A0.filter((a) => a[1] === w); const al = alloc(c[1][w] || 0, bl.map((a) => sum(a[5]))); bl.forEach((a, i) => { catN[a[0]] = al[i]; }); });
      else A0.forEach((a) => { catN[a[0]] = c[2][a[0]] || 0; });
    }
    const A = A0.filter((a) => (skk || a[7] === SEN) && (!s.kk || a[7] === s.kk) && (!s.stF || (((this.props.x10 && this.props.x10.st) || {})[a[0]] || { k: 'a' }).k === s.stF)).map((a) => {
      let lv = aggInc(INCP.filter((r) => r[1] === a[0] && (catIdx < 0 || catIdx >= CAT.length || r[2] === catIdx)), undefined, CAT.length).byLv;
      if (catIdx === CAT.length) lv = [0, 0, 0, 0, 0];
      if (dttOn && DTT[a[0]] && (catIdx < 0 || catIdx === CAT.length)) lv[0] += Math.round(DTT[a[0]] * dttF);
      lv = lv.map((v, i) => (s.lv[i] ? v : 0));
      const n = sum(lv); let mx = -1; lv.forEach((v, i) => { if (v > 0) mx = i; });
      const rpv = catIdx === CAT.length ? 0 : Math.round(a[6] * (sum(a[5]) ? Math.min(1, n / sum(a[5])) : 0) * 10) / 10;
      return { id: a[0], w: a[1], name: a[2], x: a[3], y: a[4], lv, n, mx, rp: rpv, kk: a[7], wk: a[8] };
    });
    const maxN = Math.max(1, ...A.map((a) => a.n));
    const lvMax = (lv) => { let m = -1; lv.forEach((v, i) => { if (v > 0) m = i; }); return m; };
    const sevOf = (m) => m < 0 ? { sn: 'Tidak ada', sc: 'var(--border-control)', sbg: 'var(--surface-subtle)', sink: 'var(--ink-muted)' } : { sn: LV[m][0], sc: LV[m][1], sbg: LV[m][2], sink: LV[m][3] };
    const addLv = (list) => [0, 1, 2, 3, 4].map((i) => sum(list.map((a) => a.lv[i])));

    const lvAllCnt = [0, 1, 2, 3, 4].map((i) => sum(A0.filter((a) => skk || a[7] === SEN).map((a) => pFull ? a[5][i] : INCP.filter((r) => r[1] === a[0] && r[3] === i).length)) + (i === 0 && dttOn ? Math.round(DTT_TOT * dttF) : 0));
    // ===== zoom =====
    const z = s.z; const loc = s.loc ? A.find((a) => a.id === s.loc) : null;
    const own = A; // KKKS: hanya area milik sendiri
    let bb, lvl;
    if (loc) { bb = [loc.x - 16, loc.y - 9, loc.x + 16, loc.y + 9]; lvl = 'loc'; }
    else if (z === 'own') { bb = [172, 172, 242, 214]; lvl = 'area'; }
    else if (z !== 'nat') { bb = W[z].bb; lvl = 'area'; }
    else { bb = [0, 0, 1000, 400]; lvl = 'nat'; }
    const bw = bb[2] - bb[0], bh = bb[3] - bb[1];
    const mw = this.props.mapW || 1078; const fa = this.props.panelOpen === false ? 1 : Math.max(0.35, (mw - 376) / mw);
    const k = Math.min(1000 * fa / bw, 400 / bh);
    const cx = (bb[0] + bb[2]) / 2, cy = (bb[1] + bb[3]) / 2;
    const tx = 500 * fa / k - cx, ty = 200 / k - cy;
    const mapT = 'scale(' + k.toFixed(3) + ') translate(' + (tx / 10).toFixed(3) + '%, ' + (ty / 4).toFixed(3) + '%)';
    const detSrc = loc ? '/peta/l-' + loc.id + '.svg' : (lvl === 'area' && ['sbu', 'sbs', 'pst', 'jbn', 'own'].includes(z) ? '/peta/z-' + z + '.svg' : '');
    const det = { l: ((cx - 500 * fa / k) / 10).toFixed(3) + '%', t: ((cy - 200 / k) / 4).toFixed(3) + '%', w: (100 / k).toFixed(3) + '%', h: (100 / k).toFixed(3) + '%' };
    const go = (zz, ll) => () => this.setState({ z: zz, loc: ll || null });

    const inArea = (a) => lvl === 'nat' ? true : (z === 'own' ? true : a.w === z);
    const vis = A.filter((a) => a.n > 0 && (lvl === 'nat' || inArea(a)));
    const heat = lvl === 'loc' ? [] : vis.map((a) => {
      const r = Math.sqrt(a.n / maxN);
      const alpha = Math.round(30 + 60 * r);
      const C = LV[a.mx][1];
      const base = lvl === 'nat' ? 39 : 70 / k;
      const sz = base * (0.85 + 0.6 * r);
      return {
        hid: lvl === 'nat' ? a.w : a.id, area: a, mxL: LV[a.mx][0], rpS: rp(a.rp), x: pc(a.x), y: pcy(a.y), s: (sz / 10).toFixed(2) + '%', c: C,
        bg: 'radial-gradient(circle closest-side, color-mix(in srgb, ' + C + ' ' + alpha + '%, transparent) 0%, color-mix(in srgb, ' + C + ' ' + Math.round(alpha * 0.55) + '%, transparent) 55%, transparent 100%)',
        tip: a.name + ': ' + a.n + ' insiden, level tertinggi ' + LV[a.mx][0] + ', kerugian ' + rp(a.rp),
        go: lvl === 'nat' ? go(a.w) : go(z, a.id)
      };
    });
    const wks = []; const _wk = lvl === 'nat' ? [] : A.filter((a) => inArea(a) && (!loc || a.id === loc.id)).map((a) => ({ x: pc(a.x), y: pcy(a.y), w: (15 / k).toFixed(3) + '%', h: (27 / k).toFixed(3) + '%', bw: (1.5 / k).toFixed(3) + 'px' }));
    const lblAll = lvl !== 'area' ? [] : A.filter((a) => inArea(a) && (!loc || a.id === loc.id)).sort((p, q) => q.n - p.n);
    const lbls = []; const taken = [];
    lblAll.forEach((a) => { const t = (skk ? a.name + ' · ' : '') + a.wk; const w = t.length * 6.6; const px = ((a.x - cx) * k + 500 * fa) * mw / 1000, py = ((a.y + 40 / k - cy) * k + 200) * mw / 1000; const r = [px - w / 2 - 4, py, px + w / 2 + 4, py + 16]; if (taken.some((o) => r[0] < o[2] && r[2] > o[0] && r[1] < o[3] && r[3] > o[1])) return; taken.push(r); lbls.push({ x: pc(a.x), y: pcy(a.y + 40 / k), fs: (12 / k).toFixed(3) + 'px', t, id: a.id }); });
    // Titik insiden (zoom titik): dikelompokkan di 3 lokasi aset demo, digambar di ruang layar (tidak ikut di-scale)
    // PRODUKSI: posisi titik = koordinat yang diisi pelapor; nama aset dari master lokasi KKKS.
    let pts = [], sites = [];
    if (loc) {
      const x0 = cx - 500 * fa / k, y0 = cy - 200 / k;
      const sx = (x) => ((x - x0) * k / 10).toFixed(2) + '%', sy = (y) => ((y - y0) * k / 4).toFixed(2) + '%';
      const code = loc.id === 'mub' ? 'ADR' : loc.wk.replace('WK ', '').split(' ').map((w) => w[0]).join('').toUpperCase();
      const NM = { fas: 'Sumur ' + code + '-07', sta: 'Stasiun pengumpul ' + code, pipa: 'Jalur pipa ' + code + ' km 12', off: 'Anjungan lepas pantai ' + code };
      const SITE = SITES[loc.id].map((t) => [t[0] - loc.x, t[1] - loc.y, NM[t[2]], t[2]]);
      const order = []; loc.lv.forEach((v, i) => { for (let j = 0; j < v; j++) order.push(i); });
      const pool = INCP.filter((r) => r[1] === loc.id).sort((a, b) => (b[0] === sorot) - (a[0] === sorot) || (b[11] || 0) - (a[11] || 0)); const used = new Set(); const pickInc = (li) => { const qi = pool.findIndex((q, i) => q[3] === li && !used.has(i)); if (qi < 0) return null; used.add(qi); const r = pool[qi]; return { id: r[0], t: r[7], st: ['Dalam penanganan', 'Menunggu penutupan', 'Ditutup'][r[4]], cat: CAT[r[2]] ? CAT[r[2]][0] : '', tgl: r[6], late: !!r[5], hari: r[8], area: loc.name, wk: loc.wk, kk: loc.kk, baru: !!r[11], hl: r[0] === sorot }; };
      const shown = order.slice(-60).reverse();
      pts = shown.map((li, i) => { const si = i % 5 < 2 ? 0 : (i % 5 < 4 ? 1 : 2); const st = SITE[si]; const ang = i * 2.39996, rr = 0.18 + 0.32 * ((i * 7) % 5) / 5; return { x: sx(loc.x + st[0] + Math.cos(ang) * rr), y: sy(loc.y + st[1] + Math.sin(ang) * rr * 0.8), c: LV[li][1], tip: LV[li][0] + ' · ' + st[2], lvN: LV[li][0], site: st[2], inc: pickInc(li) }; });
      const ICS = { fas: 'M12 2v20M8 6h8M7 22h10M9 10h6', sta: 'M3 21V9l9-6 9 6v12H3zM9 21v-6h6v6', pipa: 'M3 12h18M7 8v8M17 8v8', off: 'M4 20h16M6 20l2-8h8l2 8M12 12V4M9 7h6' };
      sites = s.lay.fas ? SITE.map((t) => ({ x: sx(loc.x + t[0]), y: ((loc.y + t[1] - y0 + 0.8) * k / 4).toFixed(2) + '%', n: t[2], ic: ICS[t[3]] })) : [];
    }
    // Bidang wilayah SKK (nasional) dan cakupan WK (zoom)
    const tint = (c, a) => 'color-mix(in srgb, ' + c + ' ' + a + '%, transparent)';
    const HATCH = 'repeating-linear-gradient(135deg, rgba(142,146,157,.24) 0 3px, transparent 3px 7px)';
    const regs = lvl === 'nat' ? WO.map((w) => {
      const m = lvMax(addLv(A.filter((a) => a.w === w)));
      return { mask: 'url(/peta/reg-' + w + '.svg)', bg: W[w].nr ? HATCH : (m < 0 ? 'rgba(142,146,157,.10)' : tint(LV[m][1], 16)) };
    }) : [];
    const wkm = (lvl === 'nat' || !s.lay.wk) ? [] : A.filter((a) => (z === 'own' || a.w === z)).map((a) => {
      const sel = loc && a.id === loc.id;
      const bg = a.n > 0 ? tint(LV[a.mx][1], loc ? (sel ? 12 : 5) : 18) : 'rgba(142,146,157,.10)';
      return { id: a.id, mask: 'url(/peta/wk-' + a.id + '.svg)', bg, hov: a.n > 0 ? tint(LV[a.mx][1], 30) : 'rgba(142,146,157,.22)' };
    }).concat(skk && !loc ? WKX.filter((x) => x[1] === z).map((x) => ({ mask: 'url(/peta/wk-' + x[0] + '.svg)', bg: 'rgba(142,146,157,.12)' })) : []);
    // pill wilayah (hanya tingkat nasional, SKK)
    const PILL3 = { pst: [268, 302], sbu: [150, 62], sbs: [150, 200], kls: [470, 130], jbn: [430, 302] };
    const pills = (skk && lvl === 'nat') ? WO.map((w) => {
      const list = A.filter((a) => a.w === w); const n = sum(list.map((a) => a.n)); const m = lvMax(addLv(list));
      const nr = !!W[w].nr, none = !nr && n === 0; const lvw = addLv(list); const tl = sum(lvw) || 1; const pp = PILL3[w] || W[w].pill;
      return { num: nr ? '–' : String(n), stk: lvw.map((v, i) => ({ w: (v * 100 / tl) + '%', c: LV[i][1] })).reverse(), kb: !nr && lvw[4] > 0, kbT: lvw[4] + ' Kritis', wm: nr ? 'belum ada laporan' : (n ? 'insiden · ' + rp(sum(list.map((a) => a.rp))) : 'tidak ada insiden'), px: pc(pp[0]), py: pcy(pp[1]), hid: w, cnt: n, mxL: m < 0 ? 'Tidak ada' : LV[m][0], x: pc(W[w].pill[0]), y: pcy(W[w].pill[1]), n: W[w].n, m: nr ? 'belum ada laporan' : (n ? n + ' insiden' : '0 insiden'), c: m < 0 ? 'var(--border-control)' : LV[m][1], cls: nr ? 'nr' : (none ? 'none' : ''), aria: W[w].n + ': ' + (nr ? 'belum ada laporan' : n + ' insiden'), go: (nr || none) ? () => {} : go(w) };
    }) : [];

    // ===== crumb =====
    const crumb = [];
    if (skk) crumb.push({ t: 'Indonesia', go: go('nat'), link: lvl !== 'nat', cur: lvl === 'nat' });
    if (!skk) crumb.push({ t: 'Wilayah kerja ' + SEN, go: go('own'), link: lvl === 'loc', cur: lvl !== 'loc' });
    if (skk && lvl !== 'nat') crumb.push({ t: W[z].n, go: go(z), link: lvl === 'loc', cur: lvl === 'area' });
    if (loc) crumb.push({ t: loc.wk + (skk ? ' · ' + loc.name : ''), go: () => {}, link: false, cur: true });
    const zoomOut = () => { if (loc) this.setState({ loc: null }); else if (skk && z !== 'nat') this.setState({ z: 'nat' }); };
    const outDis = (!loc && (!skk || z === 'nat')) ? 'true' : null;
    const hint = lvl === 'nat' ? 'Klik wilayah untuk melihat status tiap WK di dalamnya' : (lvl === 'area' ? 'Klik WK untuk melihat titik insiden' : 'Titik = satu insiden, warna = level');

    // ===== strip =====
    const tot = (list) => ({ n: sum(list.map((a) => a.n)), r: sum(list.map((a) => a.rp)), lv: addLv(list) });
    const NAT = tot(A);
    const SC = loc ? [loc] : (lvl === 'nat' ? A : A.filter(inArea));
    const ALL = tot(SC);
    const scIds = SC.map((a) => a.id);
    const incS = INCP.filter((r) => scIds.includes(r[1]) && s.lv[r[3]] && (catIdx < 0 || catIdx === r[2]));
    // Kerugian per insiden: data demo belum punya kerugian per insiden, jadi kerugian area setelah filter (angka yang sama
    // dengan KPI Kerugian) dibagi rata ke insiden area itu. Disimpan per baris, bukan per nomor. PRODUKSI: dari data layer.
    const tdRp = new Map();
    { const cnt = {}; incS.forEach((r) => { cnt[r[1]] = (cnt[r[1]] || 0) + 1; }); const aRp = {}; SC.forEach((a) => { aRp[a.id] = a.rp; }); incS.forEach((r) => { tdRp.set(r, (aRp[r[1]] || 0) / cnt[r[1]]); }); }
    // Satu sumber (src/analytics/incAgg.ts): Tren per bulan, Insiden dan kerawanan, Status penanganan, Tabel insiden = incS.
    // Jenis terbanyak memakai cakupan yang sama tanpa filter Kategori (supaya jenis lain tetap terlihat).
    const AG = aggInc(incS, (r) => tdRp.get(r) || 0, CAT.length);
    const AGc = aggInc(INCP.filter((r) => scIds.includes(r[1]) && s.lv[r[3]]), undefined, CAT.length);
    const scAll = INC.filter((r) => scIds.includes(r[1])).length; const pShare = pFull ? 1 : (scAll ? INCP.filter((r) => scIds.includes(r[1])).length / scAll : 0);
    const stA = AG.byStatus;
    const incN = incS.length;
    const AREA = {}; A0.forEach((a) => { AREA[a[0]] = a; });
    const incRow = (r) => ({ id: r[0], t: r[7], d: AREA[r[1]][7].replace('PT ', '') + ' · ' + AREA[r[1]][8] + ' · lapor ' + r[6], ...sevOf(r[3]), x: r[5] ? 'Lewat tenggat' : (r[4] === 2 ? r[8] + ' hari' : 'Sesuai tenggat'), xc: r[5] ? 'late' : '', href: skk ? 'P31-DetailSKK.dc.html' : 'I15-Detail.dc.html', baru: !!r[11], hl: r[0] === sorot });
    const byPrio = (a, b) => (b[11] || 0) - (a[11] || 0) || b[5] - a[5] || b[3] - a[3];
    const lateList = incS.filter((r) => r[5]).sort(byPrio);
    const closed = incS.filter((r) => r[4] === 2).map((r) => r[8]).sort((a, b) => a - b);
    const med = closed.length ? (closed.length % 2 ? closed[(closed.length - 1) / 2] : (closed[closed.length / 2 - 1] + closed[closed.length / 2]) / 2) : 0;
    const lvStack = (lv) => { const t = sum(lv) || 1; return lv.map((v, i) => ({ w: (v / t * 100).toFixed(1) + '%', c: LV[i][1] })); };
    const lvAria = (lv) => lv.map((v, i) => v ? LV[i][0] + ' ' + v : '').filter(Boolean).join(' · ') || 'Tidak ada insiden';
    const wRowsRaw = WO.map((w) => { const list = A.filter((a) => a.w === w); return { w, ...tot(list) }; });
    const nMax = Math.max(1, ...wRowsRaw.map((r) => r.n)), rMax = Math.max(1, ...wRowsRaw.map((r) => r.r));
    const wRows = wRowsRaw.slice().sort((a, b) => b.n - a.n).map((r) => {
      const nr = !!W[r.w].nr; const sv = sevOf(lvMax(r.lv));
      const pN = NAT.n ? Math.round(r.n / NAT.n * 100) : 0, pR = NAT.r ? Math.round(r.r / NAT.r * 100) : 0;
      return { hid: r.w, n: W[r.w].n, go: (nr || !r.n) ? () => {} : go(r.w), cls: (nr || !r.n) ? 'mute' : '', note: nr ? 'Tidak ada laporan insiden maupun nihil' : (r.n ? '' : 'KKKS yang melapor menyatakan nihil'), nw: (r.n / nMax * 100).toFixed(1) + '%', nL: nr ? '–' : String(r.n), nP: nr ? '' : pN + '%', rw: (r.r / rMax * 100).toFixed(1) + '%', rL: nr ? '–' : rp(r.r), rP: nr ? '' : pR + '%', ...(nr ? { sn: 'Belum ada laporan', sc: 'var(--border-control)', sbg: 'var(--surface-subtle)', sink: 'var(--ink-muted)' } : sv), rep: W[r.w].rep + ' / ' + W[r.w].kk, repP: Math.round(W[r.w].rep / W[r.w].kk * 100) + '%', repW: (W[r.w].rep / W[r.w].kk * 100).toFixed(1) + '%' };
    });
    let aTitle = '', aN = '', aNs = '', aR = '', aRs = '', aLv = [], aLvAriaS = '', aCat = '', aCatS = '', subRows = [], subHead = '', aKkks = '', aWk = '', incs = [], incFoot = '', listHref = skk ? 'I31-DaftarSKK.dc.html' : 'Main.dc.html';
    if (lvl === 'area') {
      const list = A.filter(inArea); const T = tot(list);
      aTitle = skk ? 'Wilayah ' + W[z].n : 'Wilayah kerja Anda';
      aN = String(T.n); aNs = skk ? (NAT.n ? Math.round(T.n / NAT.n * 100) : 0) + '% dari nasional' : 'insiden terverifikasi';
      aR = rp(T.r); aRs = skk ? (NAT.r ? Math.round(T.r / NAT.r * 100) : 0) + '% dari kerugian nasional' : 'perkiraan + final';
      aLv = lvStack(T.lv); aLvAriaS = lvAria(T.lv);
      const cc = CAT.map((c, i) => [c[0], skk ? (c[1][z] || 0) : sum(Object.values(c[2]))]).sort((a, b) => b[1] - a[1])[0];
      aCat = cc[0]; aCatS = Math.round(cc[1] * pShare) + ' insiden pada periode ini' + (pFull ? '' : ' (perkiraan)');
      subHead = skk ? 'Lokasi · KKKS' : 'Wilayah kerja';
      const sm = Math.max(1, ...list.map((a) => a.n)), sr = Math.max(1, ...list.map((a) => a.rp));
      subRows = list.slice().sort((a, b) => b.n - a.n).map((a) => ({ hid: a.id, n: skk ? a.name : a.wk, sub: skk ? a.kk + ' · ' + a.wk : a.name, nw: (a.n / sm * 100).toFixed(1) + '%', nL: String(a.n), rw: (a.rp / sr * 100).toFixed(1) + '%', rL: rp(a.rp), ...sevOf(a.mx), go: go(z, a.id) }));
    }
    if (loc) {
      aTitle = loc.wk + ' · ' + loc.name; aN = String(loc.n); aNs = 'titik di peta = 1 insiden'; aR = rp(loc.rp); aRs = 'termasuk kerugian akhir saat ditutup';
      aLv = lvStack(loc.lv); aLvAriaS = lvAria(loc.lv); aKkks = loc.kk; aWk = loc.wk;
      const code = loc.kk === SEN ? 'SEN' : loc.kk.split(' ').slice(1).map((w) => w[0]).join('').slice(0, 3).toUpperCase();
      incs = INCP.filter((r) => r[1] === loc.id && s.lv[r[3]] && (catIdx < 0 || r[2] === catIdx)).sort((a, b) => (b[0] === sorot) - (a[0] === sorot) || (b[11] || 0) - (a[11] || 0) || b[3] - a[3] || b[9] - a[9]).slice(0, 5).map((r) => ({ id: r[0], t: r[7], d: CAT[r[2]][0] + (r[10] ? ' · ' + r[10] : '') + ' · ' + r[6] + ' 2026', ...sevOf(r[3]), st: ['Dalam penanganan', 'Menunggu penutupan', 'Ditutup'][r[4]] + (r[5] ? ' · lewat tenggat' : ''), baru: !!r[11], hl: r[0] === sorot, href: skk ? 'P31-DetailSKK.dc.html' : 'I15-Detail.dc.html' }));
      incFoot = 'Menampilkan ' + incs.length + ' dari ' + loc.n + ' insiden, diurutkan dari level tertinggi. Titik dengan lokasi rahasia tidak digambar, tetap dihitung.';
    }

    // ===== KPI =====
    const isNat = skk && lvl === 'nat', isOwn = !skk && !loc;
    const prevN0 = isNat ? (dttOn ? DASH_LIVE.prev.nat + Math.round(DTT_TOT * 0.9) : DASH_LIVE.prev.nat) : (isOwn ? DASH_LIVE.prev.own : Math.max(1, Math.round(ALL.n * 0.86))), prevR0 = isNat ? DASH_LIVE.prev.rNat : (isOwn ? DASH_LIVE.prev.rOwn : Math.max(1, Math.round(ALL.r * 0.78)));
    const prevN = (pFull || !(isNat || isOwn)) ? prevN0 : Math.max(1, Math.round(prevN0 * pShare)), prevR = (pFull || !(isNat || isOwn)) ? prevR0 : Math.max(1, Math.round(prevR0 * pShare));
    const tk = ALL.lv[3] + ALL.lv[4];
    const up = (a, b) => (a === 0 && b <= 1) ? 'tetap' : (a >= b ? '▲ ' : '▼ ') + Math.abs(Math.round((a - b) / b * 100)) + '%';
    const kpis = [
      { label: 'Insiden terverifikasi', val: String(ALL.n), unit: 'insiden', tr: up(ALL.n, prevN), trCls: ALL.n > prevN ? 'tr-bad' : 'tr-good', cmp: PCMP + ' (' + prevN + ')', link: 'Lihat daftar', href: listHref },
      { label: 'Kerugian', val: rp(ALL.r), unit: '', tr: up(ALL.r, prevR), trCls: ALL.r > prevR ? 'tr-bad' : 'tr-good', cmp: PCMP + ' (' + rp(prevR) + ')', link: 'Rincian per wilayah', href: '#' },
      { label: 'Darurat & Krisis', val: String(incS.filter((r) => r[4] < 2 && (r[13] === 'darurat' || r[13] === 'krisis')).length), unit: 'insiden', tr: 'keadaan masih aktif', trCls: 'tr-bad', cmp: 'Darurat atau Krisis yang belum berakhir', link: 'Lihat yang terbuka', href: listHref },
      skk ? { label: 'KKKS melapor (Okt 2026)', val: String(lvl === 'nat' ? WO.reduce((x, w) => x + W[w].rep, 0) : W[z].rep), unit: 'dari ' + (lvl === 'nat' ? WO.reduce((x, w) => x + W[w].kk, 0) : W[z].kk) + ' KKKS', tr: '7–14 per bulan', trCls: 'tr-flat', cmp: 'mengirim laporan insiden atau kerawanan', link: 'Lihat per KKKS', href: '#' }
          : { label: 'Median lama penanganan', val: DASH_LIVE.empty ? (closed.length ? durDays(med) : '—') : String(med).replace('.', ','), unit: DASH_LIVE.empty ? '' : 'hari', tr: '▼ 1 hari', trCls: 'tr-good', cmp: PCMP + ' (' + String(med + 1).replace('.', ',') + ' hari)', link: 'Lihat yang lewat tenggat', href: listHref }
    ];

    if (DASH_LIVE.empty) [0, 1, 3].forEach((i) => { kpis[i].tr = ''; kpis[i].trCls = 'tr-flat'; kpis[i].cmp = 'Belum ada pembanding'; });
    { const wq = skk && lvl !== 'nat' ? '&wilayah=' + z : ''; const TO = ['/insiden?status=terverifikasi' + wq, '/insiden?urut=kerugian' + wq, '/insiden?keadaan=darurat,krisis&status=dalam-penanganan,minta-ditutup', skk ? '/insiden?kkks=belum-melapor' + wq : '/insiden?status=lewat-tenggat']; kpis.forEach((kp, i) => { kp.to = TO[i]; }); }
    // ===== AI ringkasan =====
    const chgTo = (a, b) => a === b ? 'sama dengan' : (a > b ? 'naik ' : 'turun ') + Math.abs(Math.round((a - b) / Math.max(1, b) * 100)) + '% dari';
    const seg = (t, g) => ({ t, plain: !g, act: !!g, go: g || (() => {}) });
    const topLoc = SC.slice().sort((a, b) => b.mx - a.mx || b.n - a.n)[0];
    const catScope = (c) => skk ? (loc ? null : (lvl === 'nat' ? sum(Object.values(c[1])) : (c[1][z] || 0))) : (loc ? (c[2][loc.id] || 0) : sum(Object.values(c[2])));
    const aiZoom = (skk && lvl !== 'nat') ? [
      seg('Di ' + (loc ? loc.name + ' (' + loc.wk + ')' : 'wilayah ' + W[z].n) + ' tercatat ' + ALL.n + ' insiden dengan kerugian ' + rp(ALL.r) + ', atau ' + (NAT.n ? Math.round(ALL.n / NAT.n * 100) : 0) + '% insiden dan ' + (NAT.r ? Math.round(ALL.r / NAT.r * 100) : 0) + '% kerugian nasional. '),
      seg(topLoc && topLoc.mx >= 0 ? 'Level tertinggi ' + LV[topLoc.mx][0] + ' ada di ' : ''), seg(topLoc && topLoc.mx >= 0 ? topLoc.name : '', topLoc && !loc ? go(z, topLoc.id) : null), seg('. '),
      seg(loc ? 'Lokasi ini berada di wilayah kerja ' + loc.kk + '.' : 'Kategori terbanyak: ' + CAT.map((c) => [c[0], c[1][z] || 0]).sort((a, b) => b[1] - a[1])[0][0] + '.')
    ] : null;
    const aiSeg = aiZoom ? aiZoom : !pFull ? [
      seg(PD.text + ' mencatat ' + ALL.n + ' insiden terverifikasi, ' + chgTo(ALL.n, prevN) + ' ' + PRVL + ' (' + prevN + '), dengan kerugian ' + rp(ALL.r) + ' (perkiraan). '),
      seg(topLoc && topLoc.mx >= 0 && topLoc.n ? 'Level tertinggi ' + LV[topLoc.mx][0] + ' ada di ' : (ALL.n ? '' : 'Tidak ada insiden terverifikasi pada periode ini.')), seg(topLoc && topLoc.mx >= 0 && topLoc.n ? topLoc.name : '', topLoc && topLoc.mx >= 0 && topLoc.n ? go(skk ? topLoc.w : 'own', topLoc.id) : null), seg(topLoc && topLoc.mx >= 0 && topLoc.n ? '.' : '')
    ] : skk ? (() => {
      const wr = wRowsRaw.filter((r) => r.n > 0).sort((a, b) => b.r - a.r)[0];
      const kA = A.filter((a) => a.lv[4] > 0).sort((a, b) => b.lv[4] - a.lv[4]); const kN = sum(A.map((a) => a.lv[4]));
      const ci = AGc.byCat.indexOf(Math.max(...AGc.byCat)); const cw = Object.entries(CAT[ci][1]).sort((a, b) => b[1] - a[1])[0];
      return [
        seg(PL + ' mencatat ' + ALL.n + ' insiden terverifikasi dengan kerugian ' + rp(ALL.r) + (dttOn ? ', termasuk ' + Math.round(DTT_TOT * dttF) + ' kasus Trespassing · Offshore (DTT) di Jabanusa. ' : ', ' + chgTo(ALL.n, prevN) + ' ' + PRVL + ' (' + prevN + '). ')),
        seg(wr ? W[wr.w].n : '', wr ? go(wr.w) : null), seg(wr ? ' menyumbang ' + (NAT.r ? Math.round(wr.r / NAT.r * 100) : 0) + '% kerugian dari ' + (NAT.n ? Math.round(wr.n / NAT.n * 100) : 0) + '% insiden' + (kN ? '; ' + kN + ' insiden Kritis, terbanyak di ' : '. ') : ''), seg(wr && kN ? kA[0].name : '', wr && kN ? go(kA[0].w, kA[0].id) : null), seg(wr && kN ? '. ' : ''),
        seg(AGc.byCat[ci] ? CAT[ci][0] + ' kategori terbanyak (' + AGc.byCat[ci] + ')' + (cw ? ', terutama di ' : '. ') : ''), seg(AGc.byCat[ci] && cw ? W[cw[0]].n : '', AGc.byCat[ci] && cw ? go(cw[0]) : null), seg(AGc.byCat[ci] && cw ? '. ' : ''),
        seg('Pamalu belum mengirim laporan apa pun, jadi angka 0 di wilayah itu belum bisa dibaca sebagai aman.')
      ];
    })() : (() => {
      const ta = A.slice().sort((a, b) => b.n - a.n)[0];
      const ci = AGc.byCat.indexOf(Math.max(...AGc.byCat));
      const lk = incS.filter((r) => r[3] === 4 && r[5] && r[4] < 2).length;
      return [
        seg(PL + ' organisasi Anda mencatat ' + NAT.n + ' insiden dengan kerugian ' + rp(NAT.r) + ', ' + chgTo(NAT.n, prevN) + ' ' + PRVL + ' (' + prevN + '). '),
        seg(ta && ta.n ? ta.wk : '', ta && ta.n ? go('own', ta.id) : null), seg(ta && ta.n ? ' menyumbang ' + ta.n + ' dari ' + NAT.n + ' insiden' + (ta.lv[4] ? ', termasuk ' + ta.lv[4] + ' insiden Kritis. ' : '. ') : ''),
        seg((AGc.byCat[ci] ? CAT[ci][0] + ' masih terbanyak (' + AGc.byCat[ci] + '). ' : '') + (lk ? lk + ' insiden Kritis sudah lewat tenggat penanganan.' : 'Tidak ada insiden Kritis yang lewat tenggat.'))
      ];
    })();

    // ===== perlu perhatian =====
    const IC = { c: 'M10.3 3.9 1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0zM12 9v4M12 17h.01', w: 'M12 8v4l3 2M12 22a10 10 0 1 1 0-20 10 10 0 0 1 0 20z', a: 'M12 3l1.8 4.7L18.5 9.5l-4.7 1.8L12 16l-1.8-4.7L5.5 9.5l4.7-1.8z' };
    const nav = (to) => () => { if (this.props.nav) this.props.nav(to); };
    const rec90 = (f) => { const by = {}; INC.filter((r) => r[9] >= 8 && f(r)).forEach((r) => { by[r[1]] = (by[r[1]] || 0) + 1; }); const top = Object.entries(by).sort((a, b) => b[1] - a[1])[0]; return top && top[1] >= 2 ? { a: AREA[top[0]], n: top[1] } : null; };
    const attn = (skk ? [
      (() => { const kr = INC.filter((r) => r[3] === 4 && r[4] < 2); if (!kr.length) return null; const by = {}; kr.forEach((r) => { by[r[1]] = (by[r[1]] || 0) + 1; }); const top = Object.entries(by).sort((a, b) => b[1] - a[1])[0]; const lt = kr.filter((r) => r[5]).length; return { k: 'c', t: kr.length + ' insiden Kritis belum selesai', d: AREA[top[0]][2] + (lt ? ' · ' + lt + ' lewat tenggat' : ''), go: go(AREA[top[0]][1], top[0]) }; })(),
      (() => { const hl = INC.filter((r) => r[3] === 3 && r[5] && r[4] < 2); if (!hl.length) return null; const by = {}; hl.forEach((r) => { const w = W[AREA[r[1]][1]].n; by[w] = (by[w] || 0) + 1; }); return { k: 'w', t: hl.length + ' insiden Tinggi lewat tenggat', d: Object.entries(by).map(([w, n]) => w + ' ' + n).join(' · '), go: () => this.setState({ stOpen: 3 }) }; })(),
      DASH_LIVE.empty ? null : { k: 'w', t: 'Pamalu belum melapor', d: '0 dari 12 KKKS sejak Jan 2026', go: () => {} },
      (() => { const r = rec90(() => true); return r ? { k: 'a', t: 'Lokasi berulang di ' + r.a[2], d: r.n + ' insiden dalam 90 hari', go: go(r.a[1], r.a[0]) } : null; })()
    ] : [
      (() => { const own = INC.filter((r) => AREA[r[1]][7] === SEN && r[4] < 2 && r[5]); const k = own.filter((r) => r[3] === 4); const l = k.length ? k : own.filter((r) => r[3] === 3); if (!l.length) return null; return { k: 'c', t: l.length + ' insiden ' + (k.length ? 'Kritis' : 'Tinggi') + ' lewat tenggat', d: l[0][0] + ' · ' + AREA[l[0][1]][8], go: go('own', l[0][1]) }; })(),
      DASH_LIVE.pending.own ? { k: 'w', t: DASH_LIVE.pending.own + ' laporan belum diperiksa', d: 'belum masuk angka', go: nav('/insiden?tab=tugas') } : null,
      (() => { const r = rec90((x) => AREA[x[1]][7] === SEN); return r ? { k: 'a', t: 'Lokasi berulang: ' + r.a[8], d: r.n + ' insiden dalam 90 hari', go: go('own', r.a[0]) } : null; })()
    ]).filter(Boolean).map((a) => ({ ...a, ic: IC[a.k] }));

    // ===== tren =====
    const baseN = skk ? [22, 14, 15, 17, 21, 17] : [3, 4, 3, 5, 5, 4];
    const dN = DTT_MONTH;
    const baseR = skk ? [180, 95, 310, 240, 402, 185] : [60, 45, 160, 110, 240, 115];
    const N = s.m === 'n';
    const dttCnt = (dttOn && s.lv[0] && (catIdx < 0 || catIdx === CAT.length)) ? sum(SC.map((a) => Math.round((DTT[a.id] || 0) * dttF))) : 0;
    const vN = AG.byMonth.slice();
    const rMo = AG.byMonthRp.map((x) => Math.round(x));
    const vals = N ? vN : rMo;
    const dv = (N && dttCnt) ? dN.map((v, i) => Math.round(v * moCov[i] * dttCnt / Math.max(1, sum(dN.map((x, j) => x * moCov[j]))))) : vals.map(() => 0);
    const mx = Math.max(1, ...vals.map((v, i) => v + dv[i]));
    const curated = false;
    let gI = 1, gD = -1e9; for (let i = 1; i < vals.length; i++) { if (!(moCov[i] >= 0.5 && moCov[i - 1] >= 0.5)) continue; const d = vals[i] - vals[i - 1]; if (d > gD) { gD = d; gI = i; } }
    const mkI = curated ? ((!skk && N) ? 3 : 4) : (gD > 0 ? gI : -1);
    const NOTE = !curated ? (gD > 0 ? [MO[gI] + ': ' + (N ? 'insiden' : 'kerugian') + ' naik dari ' + (N ? vals[gI - 1] : rp(vals[gI - 1])) + ' jadi ' + (N ? vals[gI] : rp(vals[gI])) + '.', 'Kenaikan terbesar dalam periode ini untuk area yang sedang dilihat.'] : ['Tidak ada kenaikan berarti.', 'Angka stabil atau turun sepanjang periode.']) : skk ? (N ? ['Mei: insiden naik 24% dari April (17 → 21).', 'Kenaikan terbesar di Sumbagsel (+3), kebanyakan Pencurian/Perampokan.'] : ['Mei: kerugian naik 1,7× dari April (Rp240 jt → Rp402 jt).', 'Penyumbang terbesar Illegal tapping di Sumbagsel.'])
      : (N ? ['April: insiden naik dari 3 jadi 5.', 'Dua di antaranya di Sumur ADR-07, WK Andalas Darat.'] : ['Mei: kerugian naik 2,2× dari April (Rp110 jt → Rp240 jt).', 'Hampir semuanya dari satu insiden Kritis di WK Andalas Darat.']);
    const tRp = rMo;
    const trend = vals.map((v, i) => ({ bulan: i + 1, tip: MO[i] + ' 2026\nJumlah: ' + (vN[i] + dv[i]) + ' insiden\nKerugian: ' + rp(tRp[i]) + (i ? '\nDari ' + MO[i - 1] + ': ' + (N ? ((vN[i] - vN[i - 1] >= 0 ? '+' : '') + (vN[i] - vN[i - 1]) + ' insiden') : ((tRp[i] - tRp[i - 1] >= 0 ? '+' : '−') + rp(Math.abs(tRp[i] - tRp[i - 1])))) : ''), m: MO[i], lbl: N ? String(v + dv[i]) : rp(v), h: (v / mx * 150).toFixed(1) + 'px', hd: (dv[i] / mx * 150).toFixed(1) + 'px', hasD: dv[i] > 0, c: N ? 'var(--chart-series-1)' : 'var(--action-line)', hasMk: i === mkI, ring: (s.hi || []).includes(i) || i === mkI ? '0 0 0 2px var(--surface), 0 0 0 4px var(--ink)' : 'none' })).filter((b) => moCov[b.bulan - 1] > 0);

    // ===== jenis terbanyak =====
    const PREVF = [0.9, 1.2, 0.82, 0.75, 1, 1.1, 0.95, 1, 0.85, 1.15, 1];
    let cats = CAT.map((c, i) => {
      const v = AGc.byCat[i];
      return { i, n: c[0], v, prev: Math.round(v * PREVF[i]) };
    });
    const dttScope = (dttOn && s.lv[0]) ? sum(SC.map((a) => Math.round((DTT[a.id] || 0) * dttF))) : 0;
    if (dttScope) cats.push({ i: CAT.length, n: 'Trespassing · Offshore (DTT)', v: dttScope, prev: Math.round(dttScope * 0.9), dtt: true });
    cats = cats.filter((c) => c.v > 0).sort((a, b) => b.v - a.v).slice(0, 6);
    const ctot = sum(cats.map((c) => c.v)) || 1, cmax = Math.max(1, ...cats.map((c) => c.v));
    const topCat = cats.map((c) => { const d = c.v - c.prev; return { tip: c.n + '\n' + c.v + ' insiden · ' + Math.round(c.v / ctot * 100) + '% dari kategori teratas\nKerugian (perkiraan): ' + rp(ALL.r * c.v / ctot) + '\n' + PRVL + (pFull ? '' : ' (perkiraan)') + ': ' + c.prev + ' insiden', n: c.n, v: String(c.v), w: (c.v / cmax * 100).toFixed(1) + '%', p: Math.round(c.v / ctot * 100) + '%', d: d > 0 ? '▲ ' + d : (d < 0 ? '▼ ' + (-d) : 'tetap'), dc: d > 0 ? 'up' : (d < 0 ? 'dn' : 'eq'), cls: (c.dtt ? 'dtt ' : '') + (s.kat === c.i ? 'sel' : ''), aria: c.n + ': ' + c.v + ' insiden', go: () => this.setState({ kat: s.kat === c.i ? null : c.i }) }; });
    const catCap = (loc ? loc.name : (skk ? (lvl === 'nat' ? 'Semua wilayah' : 'Wilayah ' + W[z].n) : 'Wilayah kerja Anda')) + ' · ' + (cats.length ? cats.length + ' kategori teratas' : 'tidak ada insiden');
    // ===== insiden vs kerawanan =====
    const IN0 = skk ? [22, 14, 15, 17, 21, 17] : [3, 4, 3, 5, 5, 4];
    const KRF = (skk ? [31, 28, 35, 40, 38, 44] : [4, 5, 6, 5, 7, 6]).map((v, i) => v / IN0[i]); const KR = DASH_LIVE.empty ? (skk ? DASH_LIVE.krw.all : DASH_LIVE.krw.own).slice() : vN.map((v, i) => Math.round(v * KRF[i % 6]));
    const IN = vN.slice();
    const ikMax = Math.max(1, ...KR, ...IN);
    const ikBars = MO.map((m, i) => ({ tip: m + ' 2026\nInsiden: ' + IN[i] + '\nKerawanan: ' + KR[i] + '\nNaik jadi insiden: ' + (DASH_LIVE.empty ? '—' : Math.round(KR[i] * (skk ? 0.083 : 0.09))), m, hn: (IN[i] / ikMax * 130).toFixed(1) + 'px', hk: (KR[i] / ikMax * 130).toFixed(1) + 'px' })).filter((b, i) => moCov[i] > 0);
    const krT = sum(KR), inT = sum(IN), upN = DASH_LIVE.empty ? (skk ? DASH_LIVE.krw.upAll : DASH_LIVE.krw.upOwn) : Math.round(krT * (skk ? 0.083 : 0.09));
    // ===== status penanganan =====
    const stDef = [['Dalam penanganan', 'var(--chart-series-1)'], ['Menunggu penutupan', 'var(--sev-medium-dot)'], ['Ditutup', 'var(--status-success-ink)']];
    const st = stDef.map((d, i) => { const op = s.stOpen === i; const list = incS.filter((r) => r[4] === i).sort(byPrio); return { n: d[0], c: d[1], v: String(stA[i]), w: (incN ? stA[i] / incN * 100 : 0).toFixed(1) + '%', p: (incN ? Math.round(stA[i] / incN * 100) : 0) + '%', open: op, openStr: op ? 'true' : 'false', rot: op ? 'rotate(90deg)' : 'none', go: () => this.setState({ stOpen: op ? null : i }), items: list.slice(0, 5).map(incRow), more: list.length > 5 ? 'Lihat semua ' + list.length + ' di Daftar insiden →' : 'Buka di Daftar insiden →' }; });
    if (s.stOpen === 3) { st.push({ n: 'Lewat tenggat', c: 'var(--sev-critical-dot)', v: String(lateList.length), w: '0%', p: '', open: true, openStr: 'true', rot: 'rotate(90deg)', go: () => this.setState({ stOpen: null }), items: lateList.slice(0, 5).map(incRow), more: 'Buka di Daftar insiden →' }); }
    const stBar = st.slice(0, 3);
    // ===== temuan AI (pola, bukan tindakan) =====
    const nop = () => {};
    // ===== Tanya data: jawaban menggantikan isi kartu Temuan AI (4 pertanyaan demo) =====
    const ak = s.ask || '';
    const askOn = !!ak;
    const QS = [['kritis', skk ? 'insiden Kritis di Sumbagsel bulan Juni' : 'insiden Kritis bulan Juni', 'daftar'], ['kkks', skk ? 'KKKS dengan kerugian terbesar' : 'WK dengan kerugian terbesar', 'peringkat'], ['banding', 'pencurian Maret vs Juni', 'perbandingan'], ['telat', 'insiden lewat tenggat', 'daftar']];
    const qOf = (k) => (QS.find((q) => q[0] === k) || [k, 'kebakaran kilang bulan depan'])[1];
    const pick = (k) => () => this.setState({ ask: k, askAll: false });
    const sugs = QS.map(([k, l, kind]) => ({ l, k: kind, go: pick(k) }));
    const res = ['kkks', 'kritis', 'banding', 'telat'].includes(ak);
    const askScopeL = loc ? loc.name : (skk ? (lvl === 'nat' ? 'Seluruh wilayah' : W[z].n) : 'Wilayah kerja Anda');
    const mine = (r) => skk || AREA[r[1]][7] === SEN;
    // peringkat KKKS/WK
    const askBase = loc ? A.filter((a) => a.id === loc.id) : (skk && lvl !== 'nat' ? A.filter((a) => a.w === z) : A);
    const agg = {}, top = {};
    askBase.forEach((a) => { const k = skk ? a.kk : a.wk; agg[k] = (agg[k] || 0) + a.rp; if (!top[k] || a.rp > top[k].rp) top[k] = a; });
    const aRows = Object.entries(agg).filter((r) => r[1] > 0).sort((a, b) => b[1] - a[1]);
    const aTot = sum(aRows.map((r) => r[1])) || 1, aMax = aRows.length ? aRows[0][1] : 1;
    const ansRows = aRows.slice(0, s.askAll ? 99 : 4).map(([k, v], i) => ({ no: String(i + 1), name: k.replace(/^PT /, ''), v: rp(v), p: Math.round(v / aTot * 100) + '% dari total', w: (v / aMax * 100).toFixed(1) + '%', go: skk ? go(top[k].w, top[k].id) : go(z, top[k].id) }));
    // daftar insiden
    const stName = (r) => r[5] ? 'Lewat tenggat' : stDef[r[4]][0];
    const kritL = INC.filter((r) => mine(r) && r[3] === 4 && r[9] === 5 && (!skk || AREA[r[1]][1] === 'sbs'));
    const kritMei = INC.filter((r) => mine(r) && r[3] === 4 && r[9] === 4 && (!skk || AREA[r[1]][1] === 'sbs')).length;
    const lateA = lateList;
    const lSrc = ak === 'kritis' ? kritL : lateA;
    const lRows = lSrc.slice(0, s.askAll ? 99 : 4).map((r) => ({ ...incRow(r), x: stName(r), xc: r[5] ? 'late' : '' }));
    const lateBy = {}; lateA.forEach((r) => { const w = skk ? W[AREA[r[1]][1]].n : AREA[r[1]][8]; lateBy[w] = (lateBy[w] || 0) + 1; });
    // perbandingan pencurian per bulan
    const pcI = INC.filter((r) => mine(r) && r[2] === CAT.findIndex((c) => c[0] === 'Pencurian'));
    const perM = MO.map((_, m) => m).map((m) => pcI.filter((r) => r[9] === m).length);
    const cMax = Math.max(1, ...perM);
    const dlt = (a, b) => b === a ? { t: 'tetap', cls: 'eq' } : { t: (b > a ? '▲ ' : '▼ ') + Math.abs(Math.round((b - a) / (a || 1) * 100)) + '%', cls: b > a ? 'up' : 'dn' };
    const cRows = (skk ? WO.map((w) => [W[w].n, (r) => AREA[r[1]][1] === w]) : A0.filter((a) => a[7] === SEN).map((a) => [a[8], (r) => r[1] === a[0]])).map(([n, f]) => { const x = pcI.filter((r) => r[9] === 2 && f(r)).length, y = pcI.filter((r) => r[9] === 5 && f(r)).length; return { n, a: String(x), b: String(y), ...(() => { const d = y - x; return { d: d === 0 ? '0' : (d > 0 ? '+' : '−') + Math.abs(d), cls: d > 0 ? 'up' : (d < 0 ? 'dn' : 'eq') }; })(), s: Math.abs(y - x) }; }).filter((r) => r.a !== '0' || r.b !== '0').sort((p, q) => q.s - p.s).slice(0, 3);
    const CHIPS = { kkks: [skk ? 'Per KKKS' : 'Per WK', 'Kerugian terbesar', askScopeL, pFull ? PL : PD.label], kritis: ['Level Kritis', skk ? 'Wilayah Sumbagsel' : 'Wilayah kerja Anda', 'Juni 2026'], banding: ['Pencurian', 'Maret vs Juni 2026', skk ? 'Seluruh wilayah' : 'Wilayah kerja Anda'], telat: ['Lewat tenggat', 'Belum ditutup', askScopeL] };
    const nAll = ak === 'kkks' ? aRows.length : (ak === 'kritis' || ak === 'telat' ? lSrc.length : 0);
    const c0 = cats[0];
    const pctN = NAT.n ? Math.round(ALL.n / NAT.n * 100) : 0, pctR = NAT.r ? Math.round(ALL.r / NAT.r * 100) : 0;
    const mI = MO.map((_, i) => i).filter((i) => moCov[i] >= 0.5); const MOL = ['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember']; const k0 = KR[mI[0]] || 0, k1 = KR[mI[mI.length - 1]] || 0;
    const krUp = k0 ? Math.round((k1 - k0) / k0 * 100) : 0;
    const topA = SC.slice().sort((x, y) => y.n - x.n)[0];
    const ins = [
      (!pFull && (lvl === 'nat' || !skk)) ? { m: String(ALL.n), tone: 'neu', t: 'Insiden pada periode ini', d: 'Kerugian ' + rp(ALL.r) + ' (perkiraan) · ' + PD.cap, go: nop }
        : (skk && lvl === 'nat') ? (() => { const wr = wRowsRaw.filter((r) => r.n > 0).sort((a, b) => b.r - a.r)[0]; if (!wr) return null; const pR = NAT.r ? Math.round(wr.r / NAT.r * 100) : 0, pN = NAT.n ? Math.round(wr.n / NAT.n * 100) : 0; return { m: pR + '%', tone: pR > pN * 1.5 ? 'bad' : 'warn', t: 'Kerugian terbesar di ' + W[wr.w].n, d: rp(wr.r) + ' · ' + pR + '% kerugian nasional dari ' + pN + '% insiden', go: go(wr.w) }; })()
        : (skk ? { m: pctR + '%', tone: 'warn', t: 'Porsi dari kerugian nasional', d: 'Dari ' + pctN + '% jumlah insiden nasional', go: nop }
        : (() => { const ta = A.slice().sort((a, b) => b.n - a.n)[0]; const p = NAT.n ? Math.round(ta.n / NAT.n * 100) : 0; return { m: p + '%', tone: p >= 50 ? 'warn' : 'neu', t: 'Insiden terpusat di ' + ta.wk, d: ta.n + ' dari ' + NAT.n + ' insiden' + (ta.lv[4] ? ', termasuk ' + ta.lv[4] + ' Kritis' : ''), go: go('own', ta.id) }; })()),
      (skk && lvl === 'nat' && pFull) ? (() => { const wn = wRowsRaw.slice().sort((a, b) => b.n - a.n)[0]; const ids = A.filter((a) => a.w === wn.w).map((a) => a.id); const bc = {}; incS.filter((r) => ids.includes(r[1])).forEach((r) => { bc[r[2]] = (bc[r[2]] || 0) + 1; }); const tc = Object.entries(bc).sort((a, b) => b[1] - a[1])[0]; return { m: (NAT.n ? Math.round(wn.n / NAT.n * 100) : 0) + '%', tone: 'warn', t: W[wn.w].n + ' paling sering terjadi insiden', d: wn.n + ' insiden' + (tc ? ', terbanyak ' + CAT[tc[0]][0] : ''), go: go(wn.w) }; })()
        : ((skk && !loc && topA) ? { m: String(topA.n), tone: topA.mx >= 4 ? 'bad' : 'warn', t: topA.name + ' paling banyak insiden', d: 'Level tertinggi ' + (topA.mx >= 0 ? LV[topA.mx][0] : '-') + ' · ' + topA.wk, go: go(z, topA.id) } : null),
      c0 ? { m: String(c0.v), tone: 'neu', t: c0.n + ' kategori terbanyak', d: Math.round(c0.v / Math.max(1, ALL.n) * 100) + '% dari insiden pada periode ini', go: () => this.setState({ kat: c0.i }) } : null,
      (mI.length < 2 ? { m: String(krT), tone: 'info', t: 'Kerawanan pada periode ini', d: 'Perkiraan dari pola bulanan · ' + (PD ? PD.cap : ''), go: nop } : { m: (krUp >= 0 ? '▲ ' : '▼ ') + Math.abs(krUp) + '%', tone: krUp > 20 ? 'warn' : 'info', t: 'Kerawanan ' + (krUp >= 0 ? 'naik' : 'turun') + ' sejak ' + MOL[mI[0]], d: 'Tanda awal: ' + k0 + ' → ' + k1 + ' per bulan', go: nop })
    ].filter(Boolean);
    const aiCap = PL + ' · ' + (loc ? loc.name : (skk ? (lvl === 'nat' ? 'seluruh wilayah' : W[z].n) : 'wilayah kerja Anda')) + ' · data per 9 Des 2026';
    // ===== Tabel insiden (TabelDrill): insiden dalam cakupan filter halaman, untuk src/analytics/tabelDrill.ts =====
    const tdInc = incS.map((r) => { const a = AREA[r[1]]; return { id: r[0], t: r[7], katI: r[2], kat: CAT[r[2]][0], jenis: r[10] || null, baru: !!r[11], wilKey: a[1], wil: W[a[1]].n, kk: a[7], wk: a[8], areaId: a[0], area: a[2], lv: r[3], st: r[4], tgl: r[6], m: r[9], rp: tdRp.get(r) || 0, kd: r[13] || null }; });

    // ===== prestasi pengamanan (usulan 3 Des): [upaya digagalkan, pelaku tertangkap, masuk proses hukum] =====
    // Angka board = data dasar; ditambah selisih store demo terhadap seed (kerawanan Upaya digagalkan, Hasil pengamanan dan
    // Proses hukum insiden ditutup), lihat syncPrestasi di src/data/dashboardLive.ts. Tidak ikut periode/filter (sama dengan board).
    const PRW0 = DASH_LIVE.empty ? { sbu: [0, 0, 0], sbs: [0, 0, 0], pst: [0, 0, 0], jbn: [0, 0, 0], kls: [0, 0, 0], pml: [0, 0, 0] } : { sbu: [31, 12, 28], sbs: [27, 9, 24], pst: [4, 2, 4], jbn: [10, 4, 13], kls: [6, 2, 0], pml: [0, 0, 0] };
    const prD = DASH_LIVE.pres || { w: {}, own: [0, 0, 0] };
    const PRW = {}; WO.forEach((w) => { const d = prD.w[w] || [0, 0, 0]; PRW[w] = PRW0[w].map((v, i) => v + d[i]); });
    const prT = !skk ? (DASH_LIVE.empty ? [0, 0, 0] : [15, 6, 18]).map((v, i) => v + prD.own[i]) : (lvl === 'nat' ? [0, 1, 2].map((i) => sum(WO.map((w) => PRW[w][i]))) : PRW[z]);
    const prMax = Math.max(...WO.map((w) => PRW[w][0])) || 1;
    const view = s.view || this.props.tampilan || 'peta';
    const gSrc = (skk && lvl === 'nat') ? WO.filter((w) => !W[w].nr).map((w) => { const list = A.filter((a) => a.w === w); return { n: W[w].n, sub: W[w].rep + ' dari ' + W[w].kk + ' KKKS melapor (Nov)', lv: addLv(list), r: sum(list.map((a) => a.rp)), go: () => this.setState({ z: w, loc: null, view: 'peta' }) }; })
      : A.filter((a) => inArea(a)).map((a) => ({ n: (skk ? a.name + ' · ' : '') + a.wk, sub: skk ? (a.kk || '') : a.name, lv: addLv([a]), r: a.rp, go: () => this.setState({ z: skk ? a.w : 'own', loc: a.id, view: 'peta' }) }));
    gSrc.forEach((g) => { g.c = sum(g.lv); });
    gSrc.sort((a, b) => b.c - a.c);
    const gMax = Math.max(1, ...gSrc.map((g) => g.c));
    const prOpen = s.prOpen == null ? null : s.prOpen;
    // Contoh rincian (board): jenis K = kerawanan, I = insiden; h = hasil pengamanan; hk = proses hukum. Mode kosong: tanpa contoh.
    // Laporan store yang dibuat/diubah saat demo (DASH_LIVE.presItems) tampil paling atas bila memenuhi filter.
    const PRL0 = DASH_LIVE.empty ? [] : [
      { no: 'KRW-SEN-2026-0031', jenis: 'K', t: 'Upaya pencurian kabel digagalkan patroli BUJP', d: 'Sumur ADR-11 · WK Andalas Darat · 1 Des', w: 'sbs', kk: SEN, h: 'Keduanya' },
      { no: 'KRW-LAP-2026-0044', jenis: 'K', t: 'Percobaan tapping pipa dihentikan', d: 'Jalur pipa RMB km 4 · WK Rimau · 28 Nov', w: 'sbs', kk: 'x', h: 'Aksi digagalkan' },
      { no: 'INS-SEN-2026-0039', jenis: 'I', t: 'Pencurian solar di tangki T-02', d: 'Tangki T-02 · WK Batu Ampar · 26 Nov', w: 'sbs', kk: SEN, h: 'Pelaku tertangkap', hk: 'Penyidikan', lp: 'LP/B/388/XI/2026' },
      { no: 'KRW-DRH-2026-0057', jenis: 'K', t: 'Penyusup di area sumur diamankan satpam', d: 'Sumur LGK-03 · WK Deli Hilir · 24 Nov', w: 'sbu', kk: 'x', h: 'Keduanya' },
      { no: 'INS-LAP-2026-0031', jenis: 'I', t: 'Perampokan peralatan kerja kontraktor', d: 'Jalan akses · WK Lintas Selatan · 20 Nov', w: 'sbu', kk: 'x', h: 'Pelaku tertangkap', hk: 'Penuntutan atau sidang', lp: 'LP/B/301/X/2026' },
      { no: 'INS-SEN-2026-0035', jenis: 'I', t: 'Pencurian kabel instrumen, sebagian digagalkan', d: 'Sumur ADR-07 · WK Andalas Darat · 18 Nov', w: 'sbs', kk: SEN, h: 'Keduanya', hk: 'Dilaporkan ke polisi', lp: 'LP/B/412/X/2026' },
      { no: 'KRW-CTE-2026-0019', jenis: 'K', t: 'Pencurian besi grating digagalkan', d: 'Jalur pipa · WK Pantura Tengah · 15 Nov', w: 'pst', kk: 'x', h: 'Aksi digagalkan' },
      { no: 'INS-TMH-2026-0004', jenis: 'I', t: 'Perusakan pagar area sumur', d: 'WK Bengawan Utara · 12 Nov', w: 'jbn', kk: 'x', h: 'Pelaku tertangkap', hk: 'Putusan', lp: 'LP/B/250/IX/2026' },
      { no: 'KRW-MDE-2026-0008', jenis: 'K', t: 'Penyusup di anjungan lepas pantai diusir', d: 'Anjungan MDE-2 · WK Mahakam Delta · 10 Nov', w: 'kls', kk: 'x', h: 'Aksi digagalkan' },
      { no: 'KRW-SEN-2026-0026', jenis: 'K', t: 'Pencurian baterai di stasiun pengumpul digagalkan', d: 'Stasiun pengumpul ADR · WK Andalas Darat · 7 Nov', w: 'sbs', kk: SEN, h: 'Keduanya' },
      { no: 'INS-LAP-2026-0030', jenis: 'I', t: 'Pencurian pipa bekas di laydown area', d: 'Laydown area · WK Lintas Utara · 3 Nov', w: 'sbu', kk: 'x', h: 'Tidak ada', hk: 'Dilaporkan ke polisi', lp: 'LP/B/297/XI/2026' }
    ];
    const PRL = [...(DASH_LIVE.presItems || []), ...PRL0];
    const prIn = (r) => !skk ? r.kk === SEN : (lvl === 'nat' ? true : r.w === z);
    const prOk = [(r) => r.h === 'Aksi digagalkan' || r.h === 'Keduanya', (r) => r.h === 'Pelaku tertangkap' || r.h === 'Keduanya', (r) => !!r.hk];
    const prSel = prOpen == null ? [] : PRL.filter((r) => prIn(r) && (prOk[prOpen] || (() => false))(r)).map((r) => ({ no: r.no, t: r.t, d: r.d, jenis: r.jenis === 'K' ? 'Kerawanan' : 'Insiden', tc: r.jenis === 'K' ? 'k' : 'i', st: prOpen === 2 ? r.hk + ' · ' + r.lp : (r.h === 'Keduanya' ? 'Digagalkan · pelaku tertangkap' : r.h), href: r.jenis === 'K' ? '/kerawanan/' + r.no : '/insiden/' + r.no, raw: r }));
    const PRK = {
      prOpenAny: prOpen != null,
      prClose: () => this.setState({ prOpen: null }),
      prDHd: prOpen == null ? '' : ['Upaya digagalkan', 'Pelaku tertangkap', 'Masuk proses hukum'][prOpen] + ' · ' + prT[prOpen] + (prOpen === 2 ? ' insiden' : ' laporan'),
      prHasHk: prOpen === 2 && skk && lvl === 'nat',
      prHk: [['Dilaporkan ke polisi', 36], ['Penyidikan', 17], ['Penuntutan atau sidang', 7], ['Putusan', 6], ['Dihentikan', 3]].map(([n, v]) => ({ n, v: String(DASH_LIVE.empty ? 0 : v) })),
      prItems: prSel.slice(0, 5),
      prDEmpty: prOpen != null && prSel.length === 0,
      prDFoot: prOpen == null ? '' : 'Menampilkan ' + Math.min(5, prSel.length) + ' terbaru dari ' + prT[prOpen] + '. Insiden bertanda terbatas ikut dihitung, tidak ditampilkan di daftar [usulan].',
      prDMore: prOpen === 2 ? 'Lihat semua di Daftar insiden' : 'Lihat semua di Daftar insiden & kerawanan',
      prRowsEmpty: skk && lvl === 'nat' && !WO.some((w) => PRW[w][0] > 0 || PRW[w][1] > 0)
    };
    const DES3 = {
      isGrafik: view === 'grafik', isPetaStr: String(view !== 'grafik'), isGrafikStr: String(view === 'grafik'),
      toPeta: () => this.setState({ view: 'peta' }), toGrafik: () => this.setState({ view: 'grafik' }),
      grHd: 'Insiden terbanyak · per ' + ((skk && lvl === 'nat') ? 'wilayah SKK' : 'wilayah kerja'),
      grLeg: LV.map((l) => ({ n: l[0], c: l[1] })),
      grRows: gSrc.filter((g) => g.c > 0).map((g, i) => { const t = g.c || 1; return { i: i + 1, n: g.n, sub: g.sub, c: g.c, rp: rp(g.r), w: (g.c * 100 / gMax) + '%', stk: g.lv.map((v, j) => ({ w: (v * 100 / t) + '%', c: LV[j][1] })).reverse(), go: g.go }; }),
      prCap: 'Dari Hasil pengamanan di kerawanan (Upaya digagalkan) dan data penutupan insiden · ' + (!skk ? 'wilayah kerja Anda' : (lvl === 'nat' ? 'seluruh Indonesia' : W[z].n)),
      prK: [
        { v: String(prT[0]), l: 'Upaya digagalkan', s: 'aksi dihentikan petugas', ic: 'M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10zM9 12l2 2 4-4' },
        { v: String(prT[1]), l: 'Pelaku tertangkap', s: 'diamankan petugas atau aparat', ic: 'M20 21a8 8 0 0 0-16 0M12 13a5 5 0 1 0 0-10 5 5 0 0 0 0 10' },
        { v: String(prT[2]), l: 'Masuk proses hukum', s: 'dilaporkan ke polisi sampai putusan', ic: 'M12 3v18M5 7h14M5 7l-3 6h6zM19 7l-3 6h6zM8 21h8' }
      ].map((x, i) => Object.assign(x, { openStr: String(prOpen === i), rot: prOpen === i ? 'rotate(180deg)' : 'none', go: () => this.setState({ prOpen: prOpen === i ? null : i }) })),
      prHasRows: skk && lvl === 'nat',
      prRows: WO.filter((w) => PRW[w][0] > 0).sort((a, b) => PRW[b][0] - PRW[a][0]).map((w) => ({ n: W[w].n, w: Math.round(PRW[w][0] * 100 / prMax) + '%', t: PRW[w][0] + ' digagalkan · ' + PRW[w][1] + ' tertangkap', go: go(w) })),
      jenisOpts: [['semua', 'Insiden & kerawanan'], ['insiden', 'Insiden'], ['kerawanan', 'Kerawanan']].map(([v, t]) => ({ t, on: String((s.jenis || 'semua') === v), pick: () => this.setState({ jenis: v }) })),
      kpi5: (s.jenis === 'kerawanan') ? [
        { l: 'Kerawanan', v: String(krT), tr: '', tc: '', s: 'indikator awal, tanpa kerugian', sc: '' },
        { l: 'Upaya digagalkan', v: String(prT[0]), tr: '', tc: '', s: 'aksi dihentikan petugas', sc: '' },
        { l: 'Naik jadi insiden', v: String(upN), tr: '', tc: '', s: (krT ? Math.round(upN / krT * 100) : 0) + '% dari kerawanan', sc: '' },
        { l: 'Pelaku tertangkap', v: String(prT[1]), tr: '', tc: '', s: 'kerawanan + insiden ditutup', sc: '' },
        { l: kpis[3].label, v: kpis[3].val, tr: '', tc: '', s: kpis[3].unit, sc: '' }
      ] : [
        { l: 'Insiden', v: kpis[0].val, tr: kpis[0].tr, tc: kpis[0].trCls, s: kpis[0].cmp, sc: '' },
        { l: 'Kerawanan', v: s.jenis === 'insiden' ? '–' : String(krT), tr: '', tc: '', s: s.jenis === 'insiden' ? 'disembunyikan oleh filter' : 'indikator awal, tanpa kerugian', sc: '' },
        { l: 'Darurat & Krisis', v: kpis[2].val, tr: '', tc: '', s: kpis[2].tr, sc: 'bad' },
        { l: 'Kerugian', v: kpis[1].val, tr: kpis[1].tr, tc: kpis[1].trCls, s: 'perkiraan + final', sc: '' },
        { l: 'Upaya digagalkan', v: String(prT[0]), tr: '', tc: '', s: 'kerawanan + insiden', sc: '' }
      ]
    };

    // ===== filter aktif =====
    const af = [];
    if (s.kat != null) af.push({ l: 'Kategori: ' + (s.kat === CAT.length ? 'DTT' : CAT[s.kat][0]), clear: () => this.setState({ kat: null }) });
    if (s.lv.some((v) => !v)) af.push({ l: 'Level: ' + LV.filter((l, i) => s.lv[i]).map((l) => l[0]).join(', '), clear: () => this.setState({ lv: [1, 1, 1, 1, 1] }) });
    if (s.kk) af.push({ l: 'KKKS: ' + s.kk, clear: () => this.setState({ kk: null }) });
    if (skk && lvl !== 'nat') af.push({ l: 'Wilayah: ' + W[z].n + (loc ? ' · ' + loc.name : ''), clear: () => this.setState({ z: 'nat', loc: null }) });

    const X10 = ins10Vals({ skk, s, set: (p) => this.setState(p), props: this.props, lvl, z, loc, A, SC, incS, INC, AREA, W, WO, WKX, CAT, LV, prT, PRW, krT, upN, kpis, ALL, NAT, prevN, prevR, PL, rp, go, catIdx, st, stA, lateList, af, pills, heat, wkm, wRows, subRows, PRK, vN, KR, moCov, MO, DASH_LIVE, mkI, PD, lbls, pts, incs, INCP, sorot,
      stMed: DASH_LIVE.empty ? (closed.length ? durDays(med) : '—') : String(med).replace('.', ',') + ' hari' });
    return {
      ...DES3, ...PRK, isSkk: skk, isKkks: !skk,
      user: skk ? 'Hendra Wijaya' : 'Sari Wulandari', role: skk ? 'Pengawas SKK' : 'Pejabat Berwenang KKKS', tasks: skk ? '2' : '4',
      subtitle: PL + ' · data per 9 Des 2026, 08.00 WIB · hanya insiden terverifikasi',
      filters: X10.withF(skk ? [{ k: 'Wilayah', v: lvl === 'nat' ? 'Semua' : W[z].n }, { k: 'KKKS', v: s.kk ? s.kk.replace('PT ', '') : 'Semua' }, { k: 'Kategori', v: s.kat == null ? 'Semua' : (s.kat === CAT.length ? 'DTT' : CAT[s.kat][0]) }] : [{ k: 'Wilayah kerja', v: loc ? loc.wk : 'Semua' }, { k: 'Kategori', v: s.kat == null ? 'Semua' : CAT[s.kat][0] }]),
      lvOpen: s.lvOpen, lvOpenStr: s.lvOpen ? 'true' : 'false', toggleLv: () => this.setState({ lvOpen: !s.lvOpen }), lvAll: () => this.setState({ lv: [1, 1, 1, 1, 1] }),
      lvSum: s.lv.every(Boolean) ? 'Semua' : (s.lv.filter(Boolean).length + ' dari 5'), lvDots: LV.filter((l, i) => s.lv[i]).map((l) => ({ c: l[1] })),
      clearAll: () => this.setState({ kk: null, kat: null, lv: [1, 1, 1, 1, 1], z: skk ? 'nat' : 'own', loc: null }),
      lvChips: LV.map((l, i) => ({ n: l[0], c: l[1], cnt: String(lvAllCnt[i]), on: s.lv[i] ? 'true' : 'false', pick: () => { const nl = s.lv.slice(); nl[i] = nl[i] ? 0 : 1; if (nl.some(Boolean)) this.setState({ lv: nl }); } })),
      dtt: dttOn, dttStr: dttOn ? 'true' : 'false', dttCls: dttOn ? 'on' : '', toggleDtt: () => this.setState({ dtt: !s.dtt, kat: null }),
      hasAf: af.length > 0, af,
      dlOpen: s.dl, dlStr: s.dl ? 'true' : 'false', toggleDl: () => this.setState({ dl: !s.dl }), dlScope: (loc ? loc.name : (skk ? (lvl === 'nat' ? 'seluruh wilayah' : W[z].n) : 'wilayah kerja Anda')) + (s.kat != null ? ' · ' + (s.kat === CAT.length ? 'DTT' : CAT[s.kat][0]) : '') + (s.lv.every(Boolean) ? '' : ' · level terpilih') + ' · ' + PL,
      ins, tcCmp: PRVL + (pFull ? '' : ' (perkiraan)'), aiCap, aiSeg, aiHd: !askOn ? 'Temuan AI' : (res ? 'Jawaban AI' : 'Tanya data'), askOn, askOff: !askOn, askCls: askOn ? 'on' : '', askTxt: (askOn && ak !== 'saran') ? qOf(ak) : (skk ? 'Tanya data, mis. "insiden Kritis di Sumbagsel bulan Juni"' : 'Tanya data, mis. "insiden yang lewat tenggat di WK Andalas Darat"'), askGo: () => this.setState({ ask: ak && ak !== 'saran' ? ak : 'saran', askAll: false }), askClr: () => this.setState({ ask: null, askAll: false }),
      askK: ak, aSaran: ak === 'saran', aBlank: ak === 'tidakpaham', aRes: res, aRank: ak === 'kkks', aList: ak === 'kritis' || ak === 'telat', aCmp: ak === 'banding', sugs,
      askChips: (CHIPS[ak] || []).map((l) => ({ l })), ansRows, lRows,
      lN: lSrc.length + ' insiden', lS: ak === 'kritis' ? (lSrc.length ? (kritMei ? kritMei + ' insiden Kritis lain pada Mei' : 'tidak ada insiden Kritis lain pada Mei') : 'tidak ada insiden Kritis pada Juni') : Object.entries(lateBy).map(([w, n]) => w + ' ' + n).join(' · '),
      cA: { l: 'Maret', v: String(perM[2]) }, cB: { l: 'Juni', v: String(perM[5]) }, cD: dlt(perM[2], perM[5]), cMon: MO.map((l, i) => ({ l, v: String(perM[i]), h: Math.max(4, perM[i] / cMax * 40) + 'px', cls: i === 2 || i === 5 ? 'on' : '' })), cAria: 'Pencurian per bulan: ' + MO.map((l, i) => l + ' ' + perM[i]).join(', '), cRows,
      ansMore: (ak === 'kkks' || ak === 'kritis' || ak === 'telat') && nAll > 4 && !s.askAll, ansMoreL: 'Lihat semua (' + nAll + ')', ansAll: () => this.setState({ askAll: true }),
      ansFoot: ak === 'kkks' ? (aRows.length ? 'Dibuat AI dari data pada filter ini · klik baris untuk lihat di peta' : 'Tidak ada kerugian tercatat pada filter ini.') : ak === 'banding' ? 'Dibuat AI dari data insiden terverifikasi · per tanggal kejadian' : (lSrc.length ? 'Dibuat AI dari data pada filter ini · klik baris untuk buka insiden' : 'Tidak ada insiden yang cocok.'),
      actOn: ak === 'kritis' || ak === 'telat' || ak === 'banding', actL: ak === 'kritis' ? 'Terapkan sebagai filter' : ak === 'telat' ? 'Lihat di Status penanganan' : 'Lihat tren', actGo: ak === 'kritis' ? () => this.setState({ ask: null, z: skk ? 'sbs' : z, loc: null, lv: [0, 0, 0, 0, 1] }) : ak === 'telat' ? () => this.setState({ ask: null, stOpen: 3 }) : () => this.setState({ ask: null, kat: CAT.findIndex((c) => c[0] === 'Pencurian'), m: 'n' }), askPh: skk ? 'Tanya data, mis. "insiden Kritis di Sumbagsel bulan Juni"' : 'Tanya data, mis. "insiden yang lewat tenggat di WK Andalas Darat"',
      kpis,
      crumb, mapT, sites, lvl, locId: loc ? loc.id : null, zKey: lvl + '|' + z + '|' + (loc ? loc.id : ''), goTo: (zz, ll) => this.setState({ z: zz, loc: ll || null }), goUp: zoomOut, askCtx: { skk, z: s.z, loc: s.loc, kat: s.kat, lv: s.lv, kk: s.kk || null, catN: CAT.length, per: pFull ? null : { from: PD.from, to: PD.to, label: PD.label } }, askApply: (patch) => this.setState(patch), areaN: Object.fromEntries(A.map((a) => [a.id, a.n])), fOpts: X10.withSt((() => {
      const allA = A0.filter((a) => skk || a[7] === SEN);
      const cnt = (f) => sum(A.filter(f).map((a) => a.n));
      const katO = [{ n: 'Semua kategori', on: s.kat == null, go: () => this.setState({ kat: null }) }, ...CAT.map((c, i) => ({ n: c[0], on: s.kat === i, go: () => this.setState({ kat: i }) }))];
      if (skk) {
        const wO = [{ n: 'Semua wilayah', on: lvl === 'nat', go: () => this.setState({ z: 'nat', loc: null }) }, ...WO.map((w) => ({ n: W[w].n, sub: W[w].nr ? 'belum ada laporan' : cnt((a) => a.w === w) + ' insiden', on: lvl !== 'nat' && z === w, go: () => this.setState({ z: w, loc: null }) }))];
        const kks = [...new Set(allA.map((a) => a[7]))].sort();
        const kO = [{ n: 'Semua KKKS', on: !s.kk, go: () => this.setState({ kk: null }) }, ...kks.map((kn) => ({ n: kn, sub: allA.filter((a) => a[7] === kn).map((a) => a[8]).join(', '), on: s.kk === kn, go: () => this.setState({ kk: kn }) }))];
        return [wO, kO, katO];
      }
      const wkO = [{ n: 'Semua wilayah kerja', on: !loc, go: () => this.setState({ z: 'own', loc: null }) }, ...A.map((a) => ({ n: a.wk, sub: a.name + ' · ' + a.n + ' insiden', on: !!loc && loc.id === a.id, go: () => this.setState({ z: 'own', loc: a.id }) }))];
      return [wkO, katO];
    })()), fk: [s.z, s.loc, s.kat, s.lv.join(''), s.dtt, s.m, pFull ? '' : PD.from + PD.to].join('|'), mapK: k, mapFa: fa, mapMw: mw, regs, wkm, showRegLines: lvl === 'nat', admOp: s.lay.adm ? '1' : '0', showWkLine: !!loc && s.lay.wk, wkLineSrc: loc ? '/peta/wkl-' + loc.id + '.svg' : '', showAreas: !!loc && s.lay.fas, areasSrc: loc ? '/peta/wka-' + loc.id + '.svg' : '',
      layOpen: s.layOpen, layOpenStr: s.layOpen ? 'true' : 'false', toggleLay: () => this.setState({ layOpen: !s.layOpen }),
      layers: [['wk', 'Wilayah kerja', 'Cakupan WK dari modul Wilayah kerja'], ['fas', 'Fasilitas & jalur pipa', 'Area buatan sendiri di dalam WK'], ['adm', 'Batas administrasi', 'Kabupaten/kota dan kecamatan']].map(([kk, n, d]) => ({ n, d, on: s.lay[kk] ? 'true' : 'false', pick: () => this.setState({ lay: { ...s.lay, [kk]: !s.lay[kk] } }) })), baseOp: (lvl === 'nat' || !detSrc) ? '1' : '0', hasDet: !!detSrc, detSrc, det, heat, wks, lbls, pts, pills, zoomOut, outDis, zoomHome: go('nat'),
      showHint: true, hint,
      mapCap: lvl === 'nat' ? 'Kartu = wilayah SKK: jumlah insiden, sebaran level, dan kerugian. Klik kartu untuk melihat area insidennya.' : (lvl === 'area' ? 'Bidang berwarna = cakupan WK (dari modul Wilayah kerja, contoh). Abu-abu = WK tanpa insiden.' : 'Garis putus-putus = batas WK. Kotak biru = fasilitas, garis hijau = jalur pipa. Satu titik satu insiden.'),
      mapAria: 'Peta insiden ' + (lvl === 'nat' ? 'Indonesia' : aTitle) + ': ' + vis.length + ' area dengan insiden',
      legLv: LV.map((l) => ({ n: l[0], c: l[1] })),
      zNat: lvl === 'nat', zArea: lvl === 'area', zLoc: lvl === 'loc',
      wRows, aTitle, aN, aNs, aR, aRs, aLv, aLvAria: aLvAriaS, aCat, aCatS, subHead, subRows, aKkks, aWk, incs, incFoot, listHref,
      attn, attnCount: String(attn.length),
      trCap: (N ? 'Jumlah insiden' : 'Kerugian (USD)') + ' · ' + PL + (N && dttOn ? ' · abu-abu = DTT' : ''),
      measures: [['n', 'Jumlah'], ['rp', 'Kerugian']].map(([kk, l]) => ({ label: l, on: s.m === kk ? 'true' : 'false', pick: () => this.setState({ m: kk }) })),
      trNoteT: NOTE[0], trNoteD: NOTE[1],
      topCat, catCap,
      ikN: String(inT), ikK: String(krT), ikUp: upN + ' (' + (krT ? Math.round(upN / krT * 100) : 0) + '%)', ikBars, ikAria: 'Insiden dan kerawanan per bulan: ' + MO.map((m, i) => m + ' ' + IN[i] + ' insiden, ' + KR[i] + ' kerawanan').filter((x, i) => moCov[i] > 0).join('; '),
      ikNote: 'Kerawanan yang dinaikkan jadi insiden pindah ke hitungan insiden.' + (dttOn ? ' DTT dihitung sebagai insiden.' : ''),
      stCap: 'Klik status untuk melihat insidennya' + (dttOn ? ' · DTT tidak termasuk' : ''), st, stBar, stAria: 'Status penanganan: ' + stBar.map((v) => v.n + ' ' + v.v).join(', '), stLate: String(lateList.length), stMed: DASH_LIVE.empty ? (closed.length ? durDays(med) : '—') : String(med).replace('.', ',') + ' hari', stClosed: String(closed.length), lateGo: () => this.setState({ stOpen: s.stOpen === 3 ? null : 3 }), lateOpenStr: s.stOpen === 3 ? 'true' : 'false',

      trend, trAria: 'Tren per bulan: ' + trend.map((b) => b.m + ' ' + b.lbl).join(', '),
      tdInc, tdSkk: skk, tdApply: (patch) => this.setState(patch),
      foot: 'Hanya insiden terverifikasi · ' + (skk ? 'DTT dicatat sebagai kategori Trespassing · jenis Offshore (DTT) (ADJ2-01) · Arsir = belum ada laporan · ' : '') + (pFull ? '' : 'Angka selain jumlah insiden = perkiraan · ') + 'Data demo · Batas wilayah Kemendagri 2025', ...X10.vals
    };
  }
}

