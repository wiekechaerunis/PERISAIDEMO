// Kartu isi insiden (board InsIsi.dc.html, lokasi="pisah"), dirender dari data store.
// B-20: Apa yang terjadi?, Yang terdampak, Tindakan awal; Lokasi di kartu terpisah (LocationCard). B-10: tanpa "setara".
// B-19: "Sudah menangani" dan "Pelapor" hanya di kartu ini, tidak di Ringkasan.
import type { Incident } from '@/services/types';
import { DATA_BOCOR_LABEL, EVAKUASI_LABEL, KEADAAN_LABEL, SEV_LABEL, SISTEM_LABEL, TUMPAHAN_LABEL, askTumpahan, pemicuSingkat, sevRank } from '@/lib/severity';
import { useDemoStore } from '@/services/mock/store';
import { dataBocorOfIsian, isianOfIncident, keadaanAktif, saranKeadaanOf } from '../../logic/keadaan';
import { STATUS_AWAL_LABEL, sourceText } from '../../logic/draft';
import { durText, hoursBetween, reportedLate, submittedAt } from '../../logic/late';
import { formatWibFull } from '@/lib/format';
import { Ic } from './Ic';
import { areaLine, casualtyText, detailOf, handledText, lossText, opsText, registeredAt, submittedEntry } from './detailLogic';
import { useWaSource } from '@/features/whatsapp/logic/source';

const box = { background: 'var(--surface-subtle)', borderRadius: 'var(--radius-lg)', padding: '14px 16px', display: 'flex', gap: 12 } as const;
const icn = { width: 18, height: 18, color: 'var(--ink-muted)', marginTop: 1 } as const;
const field = { display: 'flex', flexDirection: 'column', gap: 4, minWidth: 0 } as const;
const dd = { margin: 0, display: 'flex', flexDirection: 'column', gap: 2 } as const;

const AXIS_LABEL = { prop: 'Properti atau operasi', man: 'Manusia', ling: 'Perhatian media', data: 'Data dan informasi' } as const;
const AXIS_ORDER = ['prop', 'man', 'ling', 'data'] as const;

/** `onUpdateImpact`: tombol Perbarui dampak di kartu Dampak (ADJ-07; PIC dan Pejabat selama Dalam penanganan). */
export function IncidentSummaryCard({ incident: i, withLocation = false, onUpdateImpact }: { incident: Incident; withLocation?: boolean; onUpdateImpact?: () => void }) {
  const WA_SOURCE = useWaSource(i);
  const d = detailOf(i);
  const sev = i.severity;
  const sevCls = sev && sevRank(sev) >= 3 ? 'lk-meta urg' : 'lk-meta';
  const cfg = useDemoStore((s) => s.config);
  const isian = isianOfIncident(i);
  const saran = isian ? saranKeadaanOf(isian, cfg) : null;
  const kd = keadaanAktif(i);
  const bocor = isian ? dataBocorOfIsian(isian) : null;
  return (
    <article className="p-card" aria-labelledby="ins-judul" style={{ padding: 0, overflow: 'hidden', fontFamily: 'var(--font-sans)', fontSize: 13, lineHeight: '18px', color: 'var(--ink)', boxSizing: 'border-box' }}>
      <header style={{ padding: '24px 24px 20px 24px', display: 'flex', flexDirection: 'column', gap: 8, borderBottom: '1px solid var(--border-subtle)' }}>
        <span className="p-mono" style={{ fontSize: 12, lineHeight: '16px', color: 'var(--ink-muted)' }}>{i.no}</span>
        <h2 id="ins-judul" style={{ margin: 0, fontSize: 22, lineHeight: '30px', fontWeight: 700 }}>{i.title}</h2>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginTop: 6 }}>
          <span className="lk-meta"><Ic d="building" />Jenis: Insiden</span>
          <span className="lk-meta"><Ic d="tag" />{i.category}</span>
          <span className="lk-meta"><Ic d="calendar" />Kejadian {formatWibFull(i.occurredAt)}</span>
          <span className={sevCls}>
            <Ic d="warn" />
            {sev ? `Keparahan awal: ${SEV_LABEL[sev]}` : 'Keparahan awal: belum ditentukan'}
          </span>
          {i.keadaan && <span className={kd && kd !== 'mendesak' ? 'lk-meta urg' : 'lk-meta'}><Ic d="bell" />Keadaan: {KEADAAN_LABEL[i.keadaan]}{kd ? '' : ' · berakhir'}</span>}
        </div>
      </header>
      {d.story && (
        <div style={{ padding: '20px 24px 0 24px', display: 'flex', flexDirection: 'column', gap: 6 }}>
          <h3 className="p-lbl" style={{ margin: 0 }}>Apa yang terjadi?</h3>
          <p style={{ margin: 0, fontSize: 14, lineHeight: '22px' }}>{d.story}</p>
        </div>
      )}
      <div style={{ padding: '20px 24px 4px 24px', display: 'flex', flexDirection: 'column', gap: 6 }}>
        <h3 className="p-lbl" style={{ margin: 0 }}>Dampak keamanan</h3>
        <p style={{ margin: 0, fontSize: 14, lineHeight: '22px' }}>{d.securityImpact || i.title}</p>
      </div>
      <ReporterSeverityNote d={d} />
      <dl style={{ margin: '16px 24px 20px 24px', paddingTop: 16, borderTop: '1px solid var(--border-subtle)', display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0, 1fr))', gap: '16px 28px' }}>
        {withLocation && <div style={field}>
          <dt className="p-lbl">Lokasi</dt>
          <dd style={dd}>
            <span>{d.patokan || i.location}</span>
            <span className="p-cap" style={{ color: 'var(--ink-subtle)' }}>{areaLine(i)}</span>
            {d.lat !== null && d.lng !== null && (
              <a href="#peta" className="p-link" style={{ display: 'inline-flex', alignItems: 'center', gap: 4, fontSize: 12, alignSelf: 'flex-start' }} title={`${d.lat}, ${d.lng}`} onClick={(e) => e.preventDefault()}>
                <Ic d="map" size={14} />Lihat di peta
              </a>
            )}
          </dd>
        </div>}
        <div style={field}>
          <dt className="p-lbl">Sudah menangani (menurut pelapor)</dt>
          <dd style={dd}>
            <span>{handledText(d)}</span>
            {d.initialAction ? (
              <span className="p-cap" style={{ color: 'var(--ink-subtle)' }}>Tindakan awal: {d.initialAction}</span>
            ) : (
              <span className="p-cap" style={{ color: 'var(--ink-subtle)' }}>Mitra dan kontraknya dicatat PIC saat penanganan</span>
            )}
          </dd>
        </div>
        <div style={field}>
          <dt className="p-lbl">Yang terdampak</dt>
          <dd style={dd}>
            <span>{AXIS_ORDER.filter((a) => d.axes.includes(a)).map((a) => AXIS_LABEL[a]).join(', ') || '—'}</span>
            {d.axes.length > 0 && d.axes.length < 4 && <span className="p-cap" style={{ color: 'var(--ink-subtle)' }}>Sumbu lain: tidak terdampak</span>}
          </dd>
        </div>
        <div style={field}>
          <dt className="p-lbl">Pelapor</dt>
          <dd style={dd}>
            <span>{i.reporter}</span>
            <span className="p-cap" style={{ color: 'var(--ink-subtle)' }}>Diajukan {formatWibFull(submittedEntry(i)?.at ?? registeredAt(i))}</span>
          </dd>
        </div>
        <div style={field}>
          <dt className="p-lbl">Sumber informasi</dt>
          <dd style={dd}>
            <span>{i.source === 'wa' ? `WhatsApp · ${WA_SOURCE.group} · ${WA_SOURCE.sender}` : d.infoSource ? sourceText(d.infoSource, d.reportedBy) : 'Temuan langsung'}</span>
          </dd>
        </div>
        {d.statusAwal && (
          <div style={field}>
            <dt className="p-lbl">Status saat melapor</dt>
            <dd style={dd}><span>{STATUS_AWAL_LABEL[d.statusAwal]}</span></dd>
          </div>
        )}
        <div style={field}>
          <dt className="p-lbl">Pemicu keadaan</dt>
          <dd style={dd}>
            <span>{saran && saran.status === 'ada' ? saran.pemicu.map((p) => `${p.frasa} (${KEADAAN_LABEL[p.keadaan]})`).join(', ') : 'Tidak ada'}</span>
            {saran && saran.status === 'ada' && <span className="p-cap" style={{ color: 'var(--ink-subtle)' }}>Saran sistem: {pemicuSingkat(saran)}{i.keadaan && saran.keadaan !== i.keadaan ? ` · keadaan resmi ${KEADAAN_LABEL[i.keadaan]}` : ''}</span>}
          </dd>
        </div>
        {/* FR-INS-278: isian data hanya bila Data dan informasi terdampak */}
        {d.axes.includes('data') && (
          <div style={field}>
            <dt className="p-lbl">Data dan informasi</dt>
            <dd style={dd}>
              <span>Data dicuri atau bocor: {bocor ? DATA_BOCOR_LABEL[bocor] : '—'}</span>
              <span>Jaringan atau sistem terganggu: {d.sistem ? SISTEM_LABEL[d.sistem] : '—'}</span>
            </dd>
          </div>
        )}
      </dl>
      {reportedLate(i) && (
        <div style={{ padding: '0 24px 16px 24px' }}>
          <div className="in-bn caution" role="note" style={{ display: 'flex' }}>
            <div className="body">
              <b>Dilaporkan &gt; 24 jam</b>
              <span style={{ display: 'block' }}>Selisih: {durText(hoursBetween(i.occurredAt, submittedAt(i)!))} <span className="p-cap">(waktu registrasi dikurangi waktu kejadian)</span></span>
              {d.lateReason && <span style={{ display: 'block' }}>Alasan: {d.lateReason}</span>}
              {d.statusAwal && <span style={{ display: 'block' }}>Saat melapor: {STATUS_AWAL_LABEL[d.statusAwal]}</span>}
              <span className="p-cap" style={{ display: 'block' }}>Tanda ini tidak menghalangi pemeriksaan. Tercatat untuk analitik kepatuhan lapor 1×24 jam.</span>
            </div>
          </div>
        </div>
      )}
      {(onUpdateImpact || i.impactProvisional) && (
        <div style={{ padding: '0 24px 8px 24px', display: 'flex', alignItems: 'center', gap: 8 }}>
          <h3 className="p-lbl" style={{ margin: 0 }}>Dampak saat ini</h3>
          {i.status !== 'ditutup' && <span className="p-tag t-caution" style={{ height: 20, fontSize: 11 }}>Sementara</span>}
          <span className="p-cap">{i.status !== 'ditutup' ? 'angka awal pelapor · final saat ditutup' : 'final'}</span>
          <span style={{ flex: 1 }}></span>
          {onUpdateImpact && <button type="button" className="p-btn p-btn-secondary p-btn-sm" onClick={onUpdateImpact}>Perbarui dampak</button>}
        </div>
      )}
      <div style={{ padding: '0 24px 24px 24px', display: 'grid', gridTemplateColumns: 'repeat(3, minmax(0, 1fr))', gap: 12 }}>
        {/* FR-INS-249 (I15all): tile Evakuasi personel, Tumpahan, Perhatian media menyusul di bawah */}
        <div style={box}>
          <svg className="p-ic" viewBox="0 0 24 24" aria-hidden="true" style={icn}><path d="M12 2v4M12 18v4M4.9 4.9l2.8 2.8M16.3 16.3l2.8 2.8M2 12h4M18 12h4M4.9 19.1l2.8-2.8M16.3 7.7l2.8-2.8" /></svg>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}><h3 className="p-lbl" style={{ margin: 0 }}>Kondisi operasi</h3><p style={{ margin: 0, lineHeight: '20px', fontWeight: 600 }}>{opsText(d)}</p></div>
        </div>
        <div style={box}>
          <svg className="p-ic" viewBox="0 0 24 24" aria-hidden="true" style={icn}><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2M12 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8z" /></svg>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}><h3 className="p-lbl" style={{ margin: 0 }}>Korban</h3><p style={{ margin: 0, lineHeight: '20px', fontWeight: 600 }}>{casualtyText(d)}</p></div>
        </div>
        <div style={box}>
          <svg className="p-ic" viewBox="0 0 24 24" aria-hidden="true" style={icn}><path d="M2 7h20v12H2zM16 13h.01M2 11h20" /></svg>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}><h3 className="p-lbl" style={{ margin: 0 }}>Kerugian langsung (perkiraan)</h3><p style={{ margin: 0, lineHeight: '20px', fontWeight: 600 }}>{lossText(d)}</p></div>
        </div>
        <div style={box}>
          <svg className="p-ic" viewBox="0 0 24 24" aria-hidden="true" style={icn}><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4M16 17l5-5-5-5M21 12H9" /></svg>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}><h3 className="p-lbl" style={{ margin: 0 }}>Evakuasi personel</h3><p style={{ margin: 0, lineHeight: '20px', fontWeight: 600 }}>{d.evakuasi ? EVAKUASI_LABEL[d.evakuasi] : 'Tidak ada'}</p></div>
        </div>
        {askTumpahan(i.category) && (
          <div style={box}>
            <svg className="p-ic" viewBox="0 0 24 24" aria-hidden="true" style={icn}><path d="M12 2.7s6 6.6 6 11a6 6 0 0 1-12 0c0-4.4 6-11 6-11z" /></svg>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}><h3 className="p-lbl" style={{ margin: 0 }}>Tumpahan</h3><p style={{ margin: 0, lineHeight: '20px', fontWeight: 600 }}>{d.tumpahan ? TUMPAHAN_LABEL[d.tumpahan] : 'Tidak ada'}</p></div>
          </div>
        )}
        <div style={box}>
          <svg className="p-ic" viewBox="0 0 24 24" aria-hidden="true" style={icn}><path d="M4 22h16a2 2 0 0 0 2-2V4a2 2 0 0 0-2-2H8a2 2 0 0 0-2 2v16a2 2 0 0 1-2 2zm0 0a2 2 0 0 1-2-2v-9h4M18 14h-8M15 18h-5M10 6h8v4h-8z" /></svg>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}><h3 className="p-lbl" style={{ margin: 0 }}>Perhatian media</h3><p style={{ margin: 0, lineHeight: '20px', fontWeight: 600 }}>{d.axes.includes('ling') && d.envNote ? d.envNote : 'Tidak ada'}</p></div>
        </div>
      </div>
    </article>
  );
}

/** ADJ-19 + prompt 3 Des 2026: "Keparahan dipilih pelapor: Sedang · saran sistem Tinggi" + Alasan (Detail dan Periksa Pejabat). */
export function ReporterSeverityNote({ d }: { d?: Incident['detail'] }) {
  if (!d?.reporterSeverity || !d.suggestedSeverity || d.reporterSeverity === d.suggestedSeverity) return null;
  return (
    <div style={{ ...box, margin: '16px 24px 0 24px', flexDirection: 'column', gap: 4 }} role="note" aria-label="Keparahan dipilih pelapor">
      <span style={{ fontWeight: 600 }}>
        Keparahan dipilih pelapor: {SEV_LABEL[d.reporterSeverity]} · saran sistem {SEV_LABEL[d.suggestedSeverity]}
      </span>
      {d.severityReason && <span className="p-cap">Alasan: {d.severityReason}</span>}
    </div>
  );
}
