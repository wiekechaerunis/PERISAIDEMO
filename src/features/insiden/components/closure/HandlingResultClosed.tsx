// Kartu "Hasil penanganan" Detail insiden Ditutup, 3 lapis (board P24-Ditutup / P35-DitutupSKK / P22hb, jalur demo 11 Des D2):
// 1) kepala (PIC · disetujui Pejabat, catatan penutup, Koreksi data) + 4 angka; 2) Ringkasan penanganan dari PIC + Bukti yang bisa
// dipratinjau; 3) "Rincian" (dibuka-tutup): Catatan penanganan, Perubahan dari laporan (menggantikan baris "Dampak akhir"),
// Penyebab, Hasil & penanganan (Tim terlibat satu sumber dengan Dashboard), Operasi pulih.
import { Fragment, type ReactNode } from 'react';
import { Link } from 'react-router-dom';
import type { Incident } from '@/services/types';
import { LEGAL_STATUS_LABEL, SECURITY_OUTCOME_LABEL } from '@/services/types';
import { formatWib, formatDateShort } from '@/lib/format';
import { KEADAAN_LABEL, SEV_LABEL } from '@/lib/severity';
import { FileRows } from '@/components/ui/FileViewer';
import { closureSummary } from '@/services/mock/workflow.handling';
import { opsLine } from '@/services/mock/workflow.impact';
import { detailOf, registeredAt } from '../detail/detailLogic';
import { jt } from '../../logic/closure';
import { lpoCalc } from '../handling/LpoSection';
import { approvedAt } from './SyncParts';
import { durShort } from './P22Parts';
import { timOf, timRingkas } from '../../logic/tim';
import { Ic } from '../review/parts';

const rp = (n: number) => 'Rp' + n.toLocaleString('id-ID');
const tm = (iso: string) => `${formatDateShort(iso)}, ${iso.slice(11, 16)}`;
const RESULT_SUB: Record<string, string> = {
  digagalkan: 'Aksi digagalkan petugas, pelaku belum tertangkap',
  tertangkap: 'Pelaku tertangkap dan diserahkan ke aparat',
  keduanya: 'Aksi digagalkan dan pelaku tertangkap',
  'tidak-ada': 'Aksi tidak digagalkan, pelaku belum tertangkap',
};
const CHEV = 'm6 9 6 6 6-6';

function Acc({ title, sum, children }: { title: string; sum: string; children: ReactNode }) {
  return (
    <details className="hr-acc">
      <summary>
        <span className="hr-tx"><b>{title}</b><span className="hr-sum">{sum}</span></span>
        <span className="hr-chev" style={{ display: 'inline-flex' }}><Ic d={CHEV} size={16} /></span>
      </summary>
      <div className="hr-body">{children}</div>
    </details>
  );
}

export function HandlingResultClosed({ i, onCorrect, legalAction }: { i: Incident; onCorrect?: () => void; legalAction?: ReactNode }) {
  const c = i.handling?.closure;
  if (!c) return null;
  const d = detailOf(i);
  const est = d.lossIdr;
  const fin = c.lossFinalIdr;
  const pct = est && fin != null ? Math.round(((fin - est) / est) * 100) : null;
  const chip = pct ? <span className="hr-chip">{pct > 0 ? '↑' : '↓'}{Math.abs(pct)}%</span> : null;
  const lpo = c.lpo;
  const calc = lpo?.choice === 'ada' ? lpoCalc(lpo) : null;
  const asked = c.requestedAt ?? registeredAt(i);
  const end = c.closedAt ?? asked;
  const appr = approvedAt(i);
  const inTime = !i.handleDueAt || asked <= i.handleDueAt;
  const files = [...(c.evidence ?? []), ...(lpo?.files ?? []).map((f) => ({ ...f, caption: 'Dasar angka produksi hilang' }))];
  const notes = [...(i.handling?.notes ?? [])].sort((a, b) => a.at.localeCompare(b.at));
  const tim = timOf(i);
  const legal = c.legal && c.legal.status !== 'tidak-diproses' ? c.legal : null;
  const ops0 = d.ops ? opsLine(d) : 'Tidak terganggu';
  const restored = c.restoredAt ? (c.restoredAt.length === 16 ? c.restoredAt + ':00' : c.restoredAt) : null;
  const sevNow = i.severity ? SEV_LABEL[i.severity] : '—';
  const sev0 = d.reporterSeverity ? SEV_LABEL[d.reporterSeverity] : sevNow;
  const rows: { k: string; a: ReactNode; b: ReactNode; changed: boolean }[] = [
    { k: 'Kondisi operasi', a: ops0, b: restored ? <>Pulih {tm(restored)}</> : 'Tidak berubah', changed: !!restored },
    { k: 'Korban', a: Object.keys(d.casualties).length ? `${Object.values(d.casualties).reduce((x, y) => x + (y ?? 0), 0)} orang` : 'Tidak ada', b: 'Tidak berubah', changed: false },
    { k: 'Kerugian', a: est ? <>{rp(est)}<span className="s">Perkiraan pelapor</span></> : 'Belum diisi', b: fin != null && fin !== est ? <><b>{rp(fin)}</b> {chip}<span className="s">Dari data penutupan PIC</span></> : 'Tidak berubah', changed: fin != null && fin !== est },
    { k: 'Keparahan', a: sev0, b: sev0 !== sevNow ? sevNow : 'Tidak berubah', changed: sev0 !== sevNow },
    ...(i.keadaan ? [{ k: 'Keadaan', a: KEADAAN_LABEL[i.keadaan], b: i.keadaanBerakhir ? <>Berakhir {tm(i.keadaanBerakhir)}{i.keadaanKeteranganAkhir && <span className="s">{i.keadaanKeteranganAkhir}</span>}</> : 'Masih aktif', changed: !!i.keadaanBerakhir }] : []),
  ];
  const changed = rows.filter((r) => r.changed).length;
  return (
    <section className="p-card s2-card" id="data-penutupan" aria-labelledby="s2-hs">
      <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 12 }}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
          <h2 id="s2-hs">Hasil penanganan</h2>
          <span className="p-cap">{c.requestedBy ?? i.pic ?? 'PIC'} (PIC){c.closedBy ? ` · disetujui ${c.closedBy}${c.closedAt ? `, ${tm(c.closedAt)}` : ''}` : ''}</span>
          {c.closureNote && <span className="p-cap" style={{ color: 'var(--ink)', marginTop: 2 }}><b>Catatan penutup:</b> “{c.closureNote}”</span>}
        </div>
        {onCorrect && (
          <button type="button" className="p-btn p-btn-secondary" style={{ minHeight: 32, flex: 'none' }} onClick={onCorrect}><Ic d="M12 20h9M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4z" size={15} />Koreksi data</button>
        )}
      </div>
      <div className="s2-kpi">
        <div><span className="k">Kerugian akhir</span><b>{fin != null ? jt(fin) : '—'} {chip}</b><span className="c">{est ? `Perkiraan ${jt(est)}` : 'Perkiraan pelapor belum diisi'}</span></div>
        <div><span className="k">Produksi hilang (LPO)</span><b>{calc?.volume != null ? `${calc.volume} ${lpo?.kind === 'gas' ? 'MMSCF' : 'bbl'}` : lpo?.choice === 'belum' ? 'Belum dihitung' : 'Tidak ada'}</b><span className="c">{calc?.value != null ? `US$${calc.value.toLocaleString('id-ID')} · usulan` : 'opsional'}</span></div>
        <div><span className="k">Lama penanganan</span><b>{appr ? durShort(appr, end) : durShort(registeredAt(i), end)}</b><span className="c"><span className={inTime ? 'p-tag t-ok' : 'p-tag t-caution'} style={{ height: 20 }}>{inTime ? 'Dalam tenggat' : 'Lewat tenggat'}</span></span></div>
        <div><span className="k">Proses hukum</span><b>{legal ? LEGAL_STATUS_LABEL[legal.status] : 'Tidak diproses'}</b><span className="c">{legal?.updatedAt ? formatDateShort(legal.updatedAt) + ' · ' : ''}{c.result === 'tertangkap' || c.result === 'keduanya' ? 'pelaku tertangkap' : 'pelaku belum tertangkap'}</span></div>
      </div>
      <div className="hr-lv2">
        <div className="hr-rp">
          <p className="s2-p"><span className="s2-lbl" style={{ display: 'block', marginBottom: 2 }}>Ringkasan penanganan · dari PIC</span>{c.summary || closureSummary(c)}</p>
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
          <span className="s2-lbl">Bukti · {files.length}</span>
          <FileRows files={files.map((f) => ({ ...f, at: c.requestedAt, by: c.requestedBy ?? i.pic ?? undefined }))} label="Bukti penutupan" />
        </div>
      </div>
      <div className="hr-list">
        <span className="s2-lbl" style={{ marginBottom: 4 }}>Rincian</span>
        <Acc title={`Catatan penanganan · ${notes.length}`} sum={notes.length ? `Terakhir ${tm(notes[notes.length - 1].at)}` : 'Belum ada catatan'}>
          <ul style={{ listStyle: 'none', margin: 0, padding: 0, display: 'flex', flexDirection: 'column', gap: 10, fontSize: 13, lineHeight: '19px' }}>
            {notes.map((n, k) => (
              <li key={k} style={{ display: 'grid', gridTemplateColumns: '96px minmax(0, 1fr)', gap: 10 }}>
                <span style={{ color: 'var(--ink-muted)' }}>{tm(n.at)}</span>
                <div>{n.text}<div className="p-cap">{n.by === (i.pic ?? '') ? 'Catatan PIC' : n.by}</div></div>
              </li>
            ))}
          </ul>
          <Link to="?tab=riwayat" className="lk-alink" style={{ display: 'inline-block', marginTop: 8, fontSize: 13 }}>Semua di Riwayat</Link>
        </Acc>
        <Acc title="Perubahan dari laporan" sum={changed ? `${changed} nilai diubah` : 'Tidak ada nilai yang diubah'}>
          <table className="hr-tb">
            <thead><tr><th scope="col">Isian</th><th scope="col">Laporan awal</th><th scope="col">Saat penutupan</th></tr></thead>
            <tbody>
              {rows.map((r) => (
                <tr key={r.k}><th scope="row">{r.k}</th><td>{r.a}</td><td className={r.changed ? undefined : 'mu'}>{r.b}</td></tr>
              ))}
            </tbody>
          </table>
        </Acc>
        <Acc title="Penyebab" sum={c.cause || 'Belum diisi'}>
          <dl className="hr-kv2">
            <div><dt>Penyebab utama</dt><dd>{c.cause || '—'}</dd></div>
            <div><dt>Penjelasan penyebab</dt><dd>{c.causeDetail || '—'}</dd></div>
            <div><dt>Faktor pendukung</dt><dd>{c.factors?.length ? c.factors.map((f) => <span key={f} style={{ display: 'block' }}>{f}</span>) : '—'}</dd></div>
          </dl>
        </Acc>
        <Acc title="Hasil & penanganan" sum={timRingkas(i)}>
          <dl className="hr-kv2">
            <div><dt>Hasil pengamanan</dt><dd>{c.result ? SECURITY_OUTCOME_LABEL[c.result] : '—'}{c.result && <span className="s">{RESULT_SUB[c.result]}</span>}</dd></div>
            <div><dt>Proses hukum</dt><dd>{legal ? <>{LEGAL_STATUS_LABEL[legal.status]}{legal.lpNo && <> · <span className="p-mono">{legal.lpNo}</span></>}</> : 'Tidak diproses'}{legalAction && <span className="s">{legal?.updatedAt ? `Diperbarui ${tm(legal.updatedAt)}${legal.updatedBy ? ` oleh ${legal.updatedBy}` : ''} · ` : ''}{legalAction}</span>}</dd></div>
            <div><dt>Tim terlibat</dt><dd>{tim.length ? tim.map((m, k) => (
              <Fragment key={m.nama + k}>
                <span style={{ display: 'block', marginTop: k ? 4 : 0 }}>{m.nama}{m.jenis !== m.nama ? ` (${m.jenis})` : ''} · {m.personel} personel
                  {m.ref && <span className="s p-mono">{m.ref}</span>}
                  {m.bantuan && <span className="s">Bantuan mendadak · surat {formatDateShort(m.bantuan.suratAt)}{m.bantuan.status === 'disetujui' ? ` · disetujui ${formatDateShort(m.bantuan.disetujuiAt ?? m.bantuan.suratAt)}` : ' · menunggu balasan'}</span>}
                </span>
              </Fragment>
            )) : '—'}</dd></div>
            <div><dt>Operasi pulih</dt><dd>{restored ? `${formatWib(restored)} WIB` : d.ops ? '—' : 'Operasi tidak terganggu'}</dd></div>
          </dl>
        </Acc>
      </div>
    </section>
  );
}
