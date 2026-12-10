// Detail tindak lanjut tampilan 11 Des (board TLS2-DetailSKKBerjalan, TLS1-DetailSKK, T14N-PengerjaanSatuKartu): bagian bersama
// untuk semua peran. Kartu atas (penanda + Alur tindak lanjut), banner tenggat SKK, kartu Pengerjaan SKK, Riwayat terakhir,
// kartu Sumber insiden, dan "Tindak lanjut insiden ini". Teks usulan desain 11 Des dicatat di ASSUMPTIONS.md [USULAN 11 Des].
import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { FileRows } from '@/components/ui/FileViewer';
import { formatDate, formatWibFull } from '@/lib/format';
import { KEADAAN_LABEL, KEADAAN_TAG_CLS } from '@/lib/severity';
import { STATUS_LABEL, type FollowUp, type Incident, type TimelineEntry } from '@/services/types';
import { closedAtOf } from '@/services/mock/workflow.closure';
import { isOnTime, lateAtFinish } from '@/services/mock/workflow.followup';
import { SevTag } from '@/features/insiden/components/detail/SummaryAside';
import { kategoriLabel } from '@/features/insiden/logic/kategori';
import { MOD_LABEL, MOD_TAG, asalOf, deadlineOf, isFinal } from '../logic/followups';
import { riwayatOf } from '../logic/riwayat';

const IC = {
  org: 'M3 21h18M5 21V7l7-4 7 4v14M9 21v-6h6v6M9 10h.01M15 10h.01',
  inc: 'M10.3 3.9 1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0zM12 9v4M12 17h.01',
  clock: 'M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20zM12 6v6l4 2',
  check: 'M20 6 9 17l-5-5',
  lines: 'M4 6h16M4 12h16M4 18h10',
  img: 'M4 5h16v14H4zM4 15l4-4 4 4 3-3 5 5',
  ok: 'M9 12l2 2 4-4M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20z',
  x: 'M18 6 6 18M6 6l12 12',
};
const Svg = ({ d, size = 14, sw }: { d: string; size?: number; sw?: number }) => (
  <svg className="p-ic" viewBox="0 0 24 24" aria-hidden="true" style={{ width: size, height: size, ...(sw ? { strokeWidth: sw } : {}) }}><path d={d} /></svg>
);

/** Waktu "Mulai dikerjakan" terakhir dari Riwayat (FollowUp tidak menyimpan waktu mulai tersendiri). */
export const startedAtOf = (f: FollowUp): string | undefined => [...f.history].reverse().find((h) => h.text.startsWith('Mulai dikerjakan'))?.at;

/* ---------------- 1. Kartu atas: penanda + Alur tindak lanjut ---------------- */

/** TLJ-01 v1.6 FR-TL-18: empat langkah = Tabel S-1. "Menunggu pemeriksaan" lebih lebar (flex 1.5, board TLS1/TLS2/T14N). */
const LANGKAH = ['Belum dimulai', 'Dikerjakan', 'Menunggu pemeriksaan', 'Selesai'];
/** Tabel §1: indeks langkah terakhir yang selesai (-1 = belum ada) dan langkah sekarang (-1 = tidak ada).
 *  Dikembalikan = Dikerjakan dengan langkah sekarang bertanda err (usulan, ASSUMPTIONS). */
function langkahOf(f: FollowUp): { done: number; on: number; err: boolean } {
  switch (f.status) {
    case 'belum-dimulai': return { done: -1, on: 0, err: false };
    case 'menunggu-pemeriksaan': return { done: 1, on: 2, err: false };
    case 'selesai': return { done: 3, on: -1, err: false };
    case 'dikembalikan': return { done: 0, on: 1, err: true };
    default: return { done: 0, on: 1, err: false };
  }
}

/** Satu baris keterangan di bawah stepper: tanggal langkah yang sudah lewat, lalu "Berikutnya: {siapa} {melakukan apa}".
 *  PIC membaca kalimat untuk dirinya (board T14N); peran lain menyebut nama PIC (board TLS1/TLS2). */
export function alurCaption(f: FollowUp, giver: string, pic = false): ReactNode[] {
  const start = startedAtOf(f);
  const sub = f.submittedAt;
  const B = (t: string, rest: string) => <><b style={{ color: 'var(--ink)', fontWeight: 600 }}>{t}</b> {rest}</>;
  switch (f.status) {
    case 'belum-dimulai':
      return [B('Dibuat', formatDate(f.createdAt)), pic ? 'Berikutnya: mulai kerjakan, lalu ajukan selesai dengan bukti' : `Berikutnya: ${f.pic} mulai mengerjakan, lalu mengajukan selesai`];
    case 'berjalan':
    case 'dikembalikan':
      return [
        B('Dibuat', formatDate(f.createdAt)),
        ...(start ? [B('Dikerjakan', `sejak ${formatDate(start)}`)] : []),
        ...(f.status === 'dikembalikan' && f.returnedAt ? [B('Dikembalikan', formatDate(f.returnedAt))] : []),
        pic ? `Berikutnya: ajukan selesai dengan bukti, lalu ${giver} memeriksa` : `Berikutnya: ${f.pic} mengajukan selesai, lalu ${giver} memeriksa`,
      ];
    case 'menunggu-pemeriksaan':
      return [...(sub ? [B('Diajukan', formatDate(sub))] : []), pic ? `Berikutnya: ${giver} memeriksa bukti` : `Berikutnya: ${giver} memeriksa bukti, lalu tindak lanjut selesai`];
    case 'selesai':
      return [
        ...(sub ? [B('Diajukan', formatDate(sub))] : []),
        ...(f.verifiedAt ? [B('Diperiksa', formatDate(f.verifiedAt))] : []),
        isOnTime(f) ? `Selesai sebelum tenggat ${formatDate(f.dueAt)}` : `Selesai terlambat ${lateAtFinish(f)} hari kerja dari tenggat ${formatDate(f.dueAt)}`,
      ];
    default:
      return [];
  }
}

/** Stepper DS empat langkah (p-stepper/p-step). Dibatalkan: stepper diganti banner alasan pembatalan (FR-TL-18). */
export function TlAlur({ f, giver, pic = false }: { f: FollowUp; giver: string; pic?: boolean }) {
  if (f.status === 'dibatalkan') {
    return (
      <div className="tl-alur">
        <div className="in-bn err tl-batal" role="note" aria-label="Alasan pembatalan">
          <Svg d={IC.x} size={18} />
          <div className="body"><b>Dibatalkan oleh {f.cancelledBy === 'Sistem' ? 'sistem' : f.cancelledBy}{f.cancelledAt ? ` · ${formatWibFull(f.cancelledAt)}` : ''}</b><br />{f.cancelReason}<br /><span className="p-cap">Tidak dihitung terlambat.</span></div>
        </div>
      </div>
    );
  }
  const s = langkahOf(f);
  const cap = alurCaption(f, giver, pic);
  return (
    <div className="tl-alur">
      <span className="p-lbl">Alur tindak lanjut</span>
      <ol className="p-stepper tl-stepper" aria-label="Alur tindak lanjut">
        {LANGKAH.map((l, i) => {
          const done = i <= s.done;
          const on = i === s.on;
          return (
            <li key={l} className={'p-step' + (done ? ' done' : '') + (on ? ' on' : '') + (on && s.err ? ' err' : '') + (l.length > 12 ? ' wide' : '')} aria-current={on ? 'step' : undefined}>
              <span className="n" aria-hidden={done || undefined}>{done ? <Svg d={IC.check} size={12} sw={3} /> : i + 1}</span>{l}
            </li>
          );
        })}
      </ol>
      <div className="tl-alur-cap">
        {cap.map((c, i) => (
          <span key={i} style={{ display: 'contents' }}>
            {i > 0 && <span className="p-cap" aria-hidden="true">·</span>}
            <span className="p-cap">{c}</span>
          </span>
        ))}
      </div>
    </div>
  );
}

/** Penanda di bawah judul: KKKS (SKK), Insiden {nomor} (atau sumber lain), Tenggat {tanggal} · {sisa}; `urg` bila ≤ 2 hari kerja/terlambat. */
export function TlPenanda({ f, org, src }: { f: FollowUp; org?: string; src: ReactNode }) {
  const dl = deadlineOf(f);
  const working = dl && !dl.frozen;
  const urg = !!working && (dl!.late || dl!.n <= 2);
  const due = !working ? `Tenggat ${formatDate(f.dueAt)}`
    : dl!.late ? `Terlambat ${-dl!.n} hari`
    : `Tenggat ${formatDate(f.dueAt)} · ${dl!.n === 0 ? 'hari ini' : `${dl!.n} hari lagi`}`;
  return (
    <div className="tl-chips">
      {org && <span className="lk-meta"><Svg d={IC.org} />{org}</span>}
      <span className="lk-meta">{src}</span>
      {f.status !== 'dibatalkan' && <span className={'lk-meta' + (urg ? ' urg' : '')}><Svg d={IC.clock} />{due}</span>}
    </div>
  );
}

/* ---------------- 2. Banner tenggat (SKK, Dikerjakan) ---------------- */

/** TLS2 `kondisi`: dekat (≤ 2 hari kerja) kuning, terlambat merah (+ permintaan perpanjangan yang belum diputus), normal tanpa banner. */
export function TlBannerTenggat({ f, giver }: { f: FollowUp; giver: string }) {
  if (f.status !== 'berjalan' && f.status !== 'belum-dimulai' && f.status !== 'dikembalikan') return null;
  const dl = deadlineOf(f);
  if (!dl || (!dl.late && dl.n > 2)) return null;
  const late = dl.late;
  const text = late
    ? `Terlambat ${-dl.n} hari dan belum diajukan selesai.${f.ext?.status === 'menunggu' ? ` ${f.ext.by} meminta perpanjangan ke ${formatDate(f.ext.date)}; menunggu persetujuan ${giver}.` : ''}`
    : `Tenggat ${dl.n === 0 ? 'hari ini' : `${dl.n} hari lagi`} dan tindak lanjut ini belum diajukan selesai.`;
  return (
    <div className="p-banner tl-dlbanner" role="status" data-kondisi={late ? 'terlambat' : 'dekat'}
      style={{ background: late ? 'var(--error-bg)' : 'var(--caution-bg)', color: late ? 'var(--error-ink)' : 'var(--caution-ink)' }}>
      <Svg d={IC.clock} size={18} /><span>{text}</span>
    </div>
  );
}

/* ---------------- 3. Kartu Pengerjaan SKK ---------------- */

/** Daftar bukti (TLS1): jenis file, nama, "{ukuran} · {pengunggah} · {waktu}", tag status, pratinjau panel samping, unduh. */
export function TlBuktiList({ f, tag }: { f: FollowUp; tag: { text: string; cls: string } }) {
  return (
    <div className="tl-bukti">
      <div className="p-row" style={{ justifyContent: 'space-between' }}>
        <span className="p-lbl">Bukti · {f.evidence.length}</span>
        <button type="button" className="lk-alink tl-btnlink">Unduh semua</button>
      </div>
      <FileRows
        files={f.evidence.map((e) => ({ ...e, at: e.at ?? f.submittedAt ?? f.createdAt, by: f.pic }))} label="Bukti" download
        extra={() => <span className={`p-tag ${tag.cls}`} style={{ fontSize: 11 }}>{tag.text}</span>}
      />
      <span className="p-cap">Klik nama file atau ikon mata untuk pratinjau di panel samping. Unduh semua tersedia di pratinjau.</span>
    </div>
  );
}

/** Ilustrasi berkas yang sedang disiapkan (SVG garis board TLS2, warna token). */
const IlustrasiBukti = () => (
  <svg width="132" height="108" viewBox="0 0 132 108" role="img" aria-label="Ilustrasi berkas yang sedang disiapkan" style={{ flex: 'none' }}>
    <rect x="16" y="14" width="70" height="86" rx="10" fill="var(--surface)" stroke="var(--border-control)" strokeWidth="2" />
    <rect x="36" y="8" width="30" height="14" rx="5" fill="var(--surface-sunken)" stroke="var(--border-control)" strokeWidth="2" />
    <rect x="28" y="36" width="10" height="10" rx="3" fill="var(--action)" />
    <path d="M30.5 41l2 2 3.5-4" stroke="var(--on-action)" strokeWidth="1.8" fill="none" strokeLinecap="round" strokeLinejoin="round" />
    <rect x="44" y="38" width="30" height="6" rx="3" fill="var(--border)" />
    <rect x="28" y="56" width="10" height="10" rx="3" fill="var(--surface)" stroke="var(--border-control)" strokeWidth="1.8" />
    <rect x="44" y="58" width="24" height="6" rx="3" fill="var(--border)" />
    <rect x="28" y="76" width="10" height="10" rx="3" fill="var(--surface)" stroke="var(--border-control)" strokeWidth="1.8" />
    <rect x="44" y="78" width="28" height="6" rx="3" fill="var(--border)" />
    <circle cx="98" cy="70" r="22" fill="var(--surface)" stroke="var(--chart-series-1)" strokeWidth="2.5" />
    <path d="M98 58v12l8 5" stroke="var(--chart-series-1)" strokeWidth="2.5" fill="none" strokeLinecap="round" strokeLinejoin="round" />
    <circle cx="114" cy="24" r="3" fill="var(--action)" />
    <circle cx="8" cy="64" r="2.5" fill="var(--border-control)" />
    <circle cx="122" cy="98" r="2" fill="var(--border-control)" />
  </svg>
);

/** TLS2 (belum diajukan) / TLS1 (Menunggu pemeriksaan, Selesai). Draf bukti dan catatan progres tidak dirender untuk SKK (A-6). */
export function TlPengerjaanSkk({ f, giver }: { f: FollowUp; giver: string }) {
  const diajukan = f.status === 'menunggu-pemeriksaan' || f.status === 'selesai';
  const selesai = f.status === 'selesai';
  const tepat = selesai ? (isOnTime(f) ? 'tepat waktu' : `terlambat ${lateAtFinish(f)} hari kerja`) : '';
  return (
    <section className="p-card in-sec" aria-label="Pengerjaan">
      <h2 className="in-h">Pengerjaan</h2>
      {selesai && (
        <div className="lk-hasil tl-hasilbox" role="group" aria-label="Hasil pemeriksaan">
          <div className="p-row" style={{ justifyContent: 'space-between', gap: 12 }}><b style={{ fontSize: 15 }}>Hasil pemeriksaan</b><span className="p-tag t-ok">Selesai · {tepat}</span></div>
          <span className="p-cap">Diperiksa oleh {f.verifiedBy}{f.verifiedAt ? ` · ${formatWibFull(f.verifiedAt)}` : ''}</span>
          {f.verifyNote && <span style={{ lineHeight: '20px' }}>“{f.verifyNote.replace(/[“”]/g, '')}”</span>}
        </div>
      )}
      <dl className="lk-kv1">
        <dt>Bukti yang diminta</dt><dd>{f.expectedEvidence || '—'}</dd>
        {diajukan && (
          <>
            <dt>Catatan penyelesaian</dt><dd>{f.completionNote || '—'}</dd>
            <dt>Diajukan</dt><dd>{f.pic}{f.submittedAt ? ` · ${formatWibFull(f.submittedAt)}` : ''}</dd>
          </>
        )}
      </dl>
      {diajukan && f.evidence.length > 0 ? (
        <TlBuktiList f={f} tag={selesai ? { text: 'Resmi', cls: 't-ok' } : { text: 'Belum diperiksa', cls: 't-caution' }} />
      ) : !diajukan ? (
        <>
          <div className="tl-belum">
            <IlustrasiBukti />
            <div style={{ display: 'flex', flexDirection: 'column', gap: 6, minWidth: 0 }}>
              <b style={{ fontSize: 15, lineHeight: '22px' }}>Bukti belum diajukan</b>
              <span style={{ color: 'var(--ink-subtle)', lineHeight: '20px' }}>Bukti tampil di sini setelah {f.pic} mengajukan selesai. Sampai saat itu catatan progres dan draf bukti hanya terlihat oleh KKKS.</span>
            </div>
          </div>
          <div className="tl-nanti">
            <span className="p-lbl">Yang tampil untuk SKK setelah diajukan</span>
            <div className="tl-nanti-grid">
              {([[IC.lines, 'Catatan penyelesaian', 'Ringkasan dari PIC'], [IC.img, 'Bukti', 'Foto, video, PDF untuk dipratinjau'], [IC.ok, 'Hasil pemeriksaan', `Oleh ${giver}`]] as const).map(([d, t, s]) => (
                <div key={t} className="tl-nanti-it">
                  <span className="src-ic" aria-hidden="true"><Svg d={d} /></span>
                  <span style={{ display: 'flex', flexDirection: 'column', gap: 2 }}><b style={{ fontSize: 13, fontWeight: 600 }}>{t}</b><span className="p-cap">{s}</span></span>
                </div>
              ))}
            </div>
          </div>
        </>
      ) : null}
      <p className="p-cap" style={{ margin: 0 }}>Catatan progres dan draf bukti tidak ditampilkan untuk SKK.</p>
    </section>
  );
}

/* ---------------- 4. Riwayat terakhir ---------------- */

/** Entri Riwayat yang boleh dilihat peran: SKK tidak melihat catatan progres dan unggah draf bukti (A-6). */
export const riwayatVisible = (h: TimelineEntry[], skk: boolean) =>
  skk ? h.filter((e) => !/^(Menambah(kan)? catatan|Catatan progres|Mengunggah|Menambah(kan)? bukti|Menghapus bukti)/i.test(e.text)) : h;

export function TlRiwayatTerakhir({ entries }: { entries: TimelineEntry[] }) {
  const last = [...entries].reverse().slice(0, 3);
  return (
    <section className="p-card in-sec" aria-label="Riwayat terakhir">
      <div className="lk-card-head" style={{ marginBottom: 0 }}><h2 className="in-h">Riwayat terakhir</h2><Link to="?tab=riwayat" replace className="lk-alink">Lihat semua riwayat</Link></div>
      <ol className="lk-tl">
        {last.map((h, i) => {
          const r = riwayatOf(h.text, h.by);
          return (
            <li key={h.at + i}>
              <b>{r.full ?? `${r.label} oleh ${h.by}`}</b><br />
              {formatWibFull(h.at)}{r.detail ? ` · ${r.detail}` : ''}{r.late ? ` · terlambat ${r.late} hari kerja` : ''}
            </li>
          );
        })}
      </ol>
    </section>
  );
}

/* ---------------- 5. Kolom kanan: Sumber insiden + Tindak lanjut insiden ini ---------------- */

/** "sejak {tanggal}" status insiden: tanggal ditutup, atau entri jejak yang membawa insiden ke status sekarang. */
export function incidentSince(inc: Incident): string | null {
  if (inc.status === 'ditutup') return closedAtOf(inc);
  const tl = inc.timeline ?? [];
  const pick = (re: RegExp) => [...tl].reverse().find((e) => re.test(e.text))?.at;
  const at = inc.status === 'minta-ditutup' ? pick(/penutupan|ditutup/i)
    : inc.status === 'dalam-penanganan' ? pick(/^Menyetujui insiden|^Disetujui/)
    : tl[tl.length - 1]?.at;
  return at ?? null;
}

export function TlSumberInsiden({ inc, no, note, skk }: { inc?: Incident; no: string; note?: string; skk: boolean }) {
  const since = inc && incidentSince(inc);
  const open = inc && inc.status !== 'ditutup';
  return (
    <section className="p-card in-sec tl-src-card" aria-label="Sumber">
      <div className="lk-card-head" style={{ marginBottom: 0 }}><h2 className="in-h">Sumber</h2><Link to={`/insiden/${no}`} className="lk-alink">Buka insiden</Link></div>
      <div className="tl-srchd">
        <span className="src-ic" aria-hidden="true"><Svg d={IC.inc} size={16} /></span>
        <div>
          <span className="p-cap">Insiden · <span className="p-mono">{no}</span></span>
          {inc && <b>{inc.title}</b>}
          {note && <span className="p-cap">{note}</span>}
          {inc && (
            <div className="tl-srctags">
              {inc.severity && <SevTag sev={inc.severity} />}
              {inc.keadaan
                ? <span className={'p-tag ' + (inc.keadaanBerakhir ? 't-muted' : KEADAAN_TAG_CLS[inc.keadaan])}>{!inc.keadaanBerakhir && <span className="dot"></span>}{KEADAAN_LABEL[inc.keadaan]}{inc.keadaanBerakhir ? ' · berakhir' : ''}</span>
                : <span className="p-tag t-muted">Tanpa keadaan</span>}
            </div>
          )}
        </div>
      </div>
      {inc && (
        <dl className="lk-kv1">
          <dt>Kategori</dt><dd>{kategoriLabel(inc.category, inc.detail?.jenis)}</dd>
          <dt>Status insiden</dt><dd>{inc.status === 'ditutup' ? 'Ditutup' : STATUS_LABEL[inc.status]}{since && <div className="sub">{inc.status === 'ditutup' ? formatDate(since) : `sejak ${formatDate(since)}`}</div>}</dd>
          <dt>PIC insiden</dt><dd>{inc.pic ?? '—'}</dd>
        </dl>
      )}
      {skk && open && (
        <div className="tl-arahan-cta">
          <Link to={`/insiden/${no}`} className="p-btn p-btn-secondary" style={{ justifyContent: 'center' }}>Beri arahan di insiden</Link>
          <span className="p-cap">Arahan SKK disampaikan lewat Detail insiden dan bisa dijadikan tindak lanjut oleh PIC insiden.</span>
        </div>
      )}
    </section>
  );
}

/** "Tindak lanjut insiden ini · {n}": progres, ringkasan, daftar; baris yang dibuka disorot. `list` sudah tersaring visibilitas peran. */
export function TlInsidenIni({ f, list, me, skk }: { f: FollowUp; list: FollowUp[]; me: string; skk: boolean }) {
  const rows = list.filter((x) => x.incidentNo === f.incidentNo).sort((a, b) => a.no.localeCompare(b.no));
  if (!rows.length) return null;
  const n = rows.length;
  const done = rows.filter((x) => x.status === 'selesai').length;
  const wait = rows.filter((x) => x.status === 'menunggu-pemeriksaan').length;
  const run = rows.filter((x) => !isFinal(x) && x.status !== 'menunggu-pemeriksaan').length;
  const batal = rows.filter((x) => x.status === 'dibatalkan').length;
  const cap = done === n ? `Semua ${n} tindak lanjut selesai`
    : [`${done} dari ${n} selesai`, wait && `${wait} menunggu pemeriksaan`, run && `${run} berjalan`, batal && `${batal} dibatalkan`].filter(Boolean).join(' · ');
  return (
    <section className="p-card in-sec" aria-label="Tindak lanjut insiden ini">
      <div className="lk-card-head" style={{ marginBottom: 0 }}><h2 className="in-h">Tindak lanjut insiden ini</h2><span className="p-cap">{n}</span></div>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
        <div className="p-prog" role="progressbar" aria-label="Tindak lanjut selesai" aria-valuenow={done} aria-valuemin={0} aria-valuemax={n}><span style={{ width: `${Math.round((done / n) * 100)}%` }}></span></div>
        <span className="p-cap">{cap}</span>
      </div>
      <div className="tl-ini">
        {rows.map((x) => {
          const cur = x.no === f.no;
          const body = (
            <>
              <span className="tl-ini-hd"><span className="p-mono">{x.no}{cur ? ' · dibuka' : ''}</span><span className={`p-tag ${MOD_TAG[x.status]}`}>{MOD_LABEL[x.status]}</span></span>
              <span className="tl-ini-t">{x.action}</span>
              {(asalOf(x) === 'arahan' || (!skk && x.pic === me)) && (
                <span className="p-cap">{[asalOf(x) === 'arahan' && 'Dari arahan SKK', !skk && x.pic === me && 'PIC Anda'].filter(Boolean).join(' · ')}</span>
              )}
            </>
          );
          return cur
            ? <div key={x.no} className="tl-ini-row on" aria-current="page">{body}</div>
            : <Link key={x.no} to={`/tindak-lanjut/${x.no}`} className="tl-ini-row">{body}</Link>;
        })}
      </div>
    </section>
  );
}
