import type { Snapshot } from '@/features/analitik/logic/ins10Report';
import type { Cell } from '@/lib/xlsx';

// Laporan PDF 5 halaman dari snapshot dashboard (INS-10 FR-ANI-70..75): isi mengikuti filter dan zoom saat Unduh ditekan.
// Hal. 1 Ringkasan · 2 Perlu perhatian + status penanganan · 3 Upaya & mitigasi · 4 Tren & kategori · 5 Lampiran.
// Tanpa nama pengunduh (FR-ANI-74). Ringkasan otomatis berbasis aturan, bukan AI (asumsi P2-A9).

const NONE = 'Tidak ada data untuk filter ini.';

function Head({ s, page, title }: { s: Snapshot; page: number; title: string }) {
  return (
    <div className="top">
      <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
        <span style={{ fontSize: 11, fontWeight: 700, letterSpacing: '.06em', color: 'var(--ink-muted)' }}>PERISAI · {s.skk ? 'SKK MIGAS' : (s.org ?? 'KKKS').toUpperCase()}</span>
        <h1>{page === 1 ? 'Laporan Insiden Keamanan Hulu Migas' : title}</h1>
        <p style={{ color: 'var(--ink-subtle)' }}>{s.scope} · {s.periode}</p>
      </div>
      <div className="meta">{s.dataPer}<br />Filter: {s.filters}<br />Halaman {page} dari 5</div>
    </div>
  );
}

function Table({ head, rows, num = [] }: { head: string[]; rows: Cell[][]; num?: number[] }) {
  if (!rows.length) return <p>{NONE}</p>;
  return (
    <table>
      <thead><tr>{head.map((h, i) => <th key={i} className={num.includes(i) ? 'r' : undefined}>{h}</th>)}</tr></thead>
      <tbody>
        {rows.map((r, i) => (
          <tr key={i}>{r.map((c, j) => <td key={j} style={num.includes(j) ? { textAlign: 'right' } : undefined}>{c ?? ''}</td>)}</tr>
        ))}
      </tbody>
    </table>
  );
}

export function LaporanData({ s }: { s: Snapshot }) {
  const u = s.upaya;
  const mx = Math.max(1, ...s.months.map((m) => m.n));
  const pages = [
    <div className="pg" key={1} data-page="1">
      <Head s={s} page={1} title="Ringkasan" />
      <div className="ai">
        <span className="tg">Ringkasan otomatis dari angka di laporan ini</span>
        {s.summary.map((x, i) => <p key={i}>{x}</p>)}
      </div>
      <div className="kp" style={{ gridTemplateColumns: `repeat(${s.kpi.length}, 1fr)` }}>
        {s.kpi.map((k, i) => <div key={i}><span>{k[0]}</span><b>{k[1]}</b><i>{k[2]}</i></div>)}
      </div>
      <h2>Status WK · {s.stCounts.map((c) => `${c[1]} ${c[0]}`).join(' · ')}</h2>
      {s.skk && s.wil.length ? (
        <Table head={['Wilayah', 'Status', 'Status WK', '▲▼ 30 hari', 'Insiden', 'Kerugian (Rp jt)']} rows={s.wil.map((w) => [w.w, w.st, w.wk, w.tr, w.n, Math.round(w.r * 10) / 10])} num={[4, 5]} />
      ) : (
        <Table head={[...(s.skk ? ['KKKS'] : []), 'Wilayah kerja', 'Status', 'Sejak', '▲▼ 30 hari', 'Insiden']} rows={s.wk.slice(0, 18).map((w) => [...(s.skk ? [w.kk] : []), w.wk, w.st, w.sejak, w.tr, w.n])} num={[s.skk ? 5 : 4]} />
      )}
    </div>,
    <div className="pg" key={2} data-page="2">
      <Head s={s} page={2} title="Perlu perhatian" />
      {(['Krisis/Darurat aktif', 'Lewat tenggat', 'Tidak diperbarui', 'Berulang tanpa pencegahan'] as const).map((j) => {
        const rows = s.attn.filter((a) => a.jenis === j);
        return (
          <div key={j} style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
            <h2>{j}</h2>
            {rows.length ? <Table head={['Insiden atau lokasi', 'Keterangan']} rows={rows.slice(0, 15).map((a) => [a.t, a.d])} /> : <p>Tidak ada</p>}
          </div>
        );
      })}
      <h2>Status penanganan</h2>
      <Table head={['Dalam penanganan', 'Menunggu penutupan', 'Ditutup', 'Median lama', 'Lewat tenggat']} rows={[[s.handling.dalam, s.handling.tunggu, s.handling.tutup, s.handling.median, s.handling.late]]} />
    </div>,
    <div className="pg" key={3} data-page="3">
      <Head s={s} page={3} title="Upaya & mitigasi" />
      <div className="kp" style={{ gridTemplateColumns: 'repeat(3, 1fr)' }}>
        <div><span>Tindak lanjut pencegahan</span><b>{u.tl.total}</b><i>{u.tl.berjalan} berjalan · {u.tl.selesai} selesai · {u.tl.lewat} lewat tenggat</i></div>
        <div><span>Personel TNI/Polri</span><b>{u.ps.personel}</b><i>membantu {u.ps.insiden} insiden · {u.ps.belum} surat belum disetujui</i></div>
        <div><span>Upaya digagalkan</span><b>{u.dg.digagalkan}</b><i>{u.dg.tertangkap} pelaku tertangkap · {u.dg.hukum} proses hukum</i></div>
      </div>
      {s.skk && u.wil.length > 0 && (<><h2>Per wilayah</h2><Table head={['Wilayah', 'Pencegahan', 'Personel', 'Digagalkan']} rows={u.wil} num={[1, 2, 3]} /></>)}
      <h2>Tindak lanjut pencegahan</h2>
      <Table head={['Nomor', 'Tindakan', 'Wilayah kerja', 'Status']} rows={u.tl.rows.slice(0, 10)} />
      <h2>Bantuan TNI/Polri</h2>
      <Table head={['Insiden', 'Wilayah kerja', 'Instansi', 'Personel', 'Surat bantuan']} rows={u.ps.rows.slice(0, 8)} num={[3]} />
      <h2>Insiden berulang tanpa pencegahan</h2>
      <Table head={['Aset atau lokasi', 'Wilayah kerja', 'Insiden 90 hari', 'Nomor']} rows={u.rep} num={[2]} />
    </div>,
    <div className="pg" key={4} data-page="4">
      <Head s={s} page={4} title="Tren & kategori" />
      <h2>Insiden per bulan</h2>
      {s.months.length ? (
        <div style={{ display: 'grid', gridTemplateColumns: `repeat(${s.months.length}, 1fr)`, gap: 6, alignItems: 'end', height: 160 }}>
          {s.months.map((m) => (
            <div key={m.m} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 4, fontSize: 10 }}>
              <span>{m.n}</span>
              <span style={{ display: 'block', width: '70%', height: Math.round((m.n / mx) * 120), background: 'var(--chart-series-1)', borderRadius: 2 }} />
              <span style={{ color: 'var(--ink-muted)' }}>{m.m}</span>
            </div>
          ))}
        </div>
      ) : <p>{NONE}</p>}
      <h2>Kategori terbanyak (10 + Lainnya)</h2>
      <Table head={['Kategori', 'Insiden']} rows={s.cats} num={[1]} />
      <h2>Insiden dan kerawanan per bulan</h2>
      <Table head={['Bulan', 'Insiden', 'Kerawanan']} rows={s.months.map((m) => [m.m, m.n, m.k])} num={[1, 2]} />
    </div>,
    <div className="pg" key={5} data-page="5">
      <Head s={s} page={5} title="Lampiran" />
      <h2>Daftar insiden (maks. 25 baris)</h2>
      <Table head={['Nomor', 'Judul', 'Kategori', 'Wilayah kerja', 'Keadaan', 'Status']} rows={s.inc.slice(0, 25).map((r) => [r[0], r[1], r[2], r[4], r[7], r[8]])} />
      {s.inc.length > 25 && <p>dan {s.inc.length - 25} insiden lainnya (lihat Excel).</p>}
      <h2>Keterangan warna status WK</h2>
      <Table head={['Warna', 'Label', 'Aturan']} rows={s.rules} />
      <p>▲▼ = jumlah insiden 30 hari terakhir dibanding 30 hari sebelumnya. Hanya insiden yang sudah disetujui yang dihitung. Angka sama dengan dashboard dan Excel untuk filter yang sama.</p>
    </div>,
  ];
  return <>{pages.map((p, i) => <div className="laporan-page" key={i}>{p}</div>)}</>;
}
