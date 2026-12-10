// Kartu Keadaan di Detail PIC (INS-09 FR-INS-241..244, board P12, P12k, P12b, MP2): level, pemicu singkat, jadwal update,
// status SKK, Ubah keadaan (pilihan berdeskripsi, "· saat ini", alasan wajib) dan Akhiri keadaan ("Keadaan sudah terkendali?").
import { useState } from 'react';
import { Icon } from '@/components/ui/Icon';
import { DateField } from '@/components/ui/DateField';
import { TimeField } from '@/components/ui/TimeField';
import { formatWibFull } from '@/lib/format';
import {
  KEADAAN, KEADAAN_DESC, KEADAAN_LABEL, KEADAAN_TAG_CLS, notifiesSkkKeadaan, pemicuSingkat, updateJam, type Keadaan,
} from '@/lib/severity';
import { demoNow } from '@/services/mock/clock';
import { useDemoStore } from '@/services/mock/store';
import { akhiriKeadaan, berakhirError, ubahKeadaan, MIN_ALASAN_KEADAAN } from '@/services/mock/workflow.keadaan';
import type { Incident } from '@/services/types';
import { isianOfIncident, keadaanAktif, saranKeadaanOf, waktuOf } from '../../logic/keadaan';
import { Modal } from '../review/ReviewDialogs';

interface Props {
  i: Incident;
  me: string;
  /** PIC yang menangani (tombol aktif); peran lain hanya melihat */
  canEdit: boolean;
  onToast?: (text: string, err?: boolean) => void;
}

export function keadaanSkkText(i: Incident) {
  const kd = keadaanAktif(i) ?? i.keadaan ?? null;
  if (!kd) return '';
  return notifiesSkkKeadaan(kd) || i.skkKeadaanNotifiedAt ? 'SKK Migas sudah diberi tahu' : 'Di dashboard SKK Migas, tanpa notifikasi';
}

export function KeadaanPicCard({ i, me, canEdit, onToast }: Props) {
  const cfg = useDemoStore((s) => s.config);
  const [dlg, setDlg] = useState<null | 'ubah' | 'akhiri'>(null);
  const aktif = keadaanAktif(i);
  const isian = isianOfIncident(i);
  const saran = isian ? saranKeadaanOf(isian, cfg) : null;
  const pemicu = saran ? pemicuSingkat(saran) : '';
  const ended = !aktif && i.keadaan && i.keadaanBerakhir;
  return (
    <section className="p-card in-sec" aria-label="Keadaan">
      <div className="lk-card-head" style={{ marginBottom: 8 }}>
        <h2 className="in-h" style={{ margin: 0 }}>Keadaan</h2>
        {aktif ? (
          <span className={'p-tag ' + KEADAAN_TAG_CLS[aktif]}><span className="dot"></span>{KEADAAN_LABEL[aktif]}</span>
        ) : ended ? (
          <span className="p-tag t-muted">Berakhir</span>
        ) : (
          <span className="p-tag t-muted">Tanpa keadaan</span>
        )}
      </div>
      {aktif ? (
        <dl className="lk-kv1">
          <dt>Pemicu</dt><dd>{pemicu || 'Dinyatakan KKKS'}</dd>
          <dt>Jadwal update</dt><dd>Tiap {updateJam(aktif, waktuOf(cfg))} jam</dd>
          {i.updateBerikutnya && (<><dt>Update berikutnya</dt><dd>{formatWibFull(i.updateBerikutnya)}{i.updateBerikutnya <= demoNow() && <span className="p-tag t-caution" style={{ height: 20, marginLeft: 6 }}>Lewat jadwal</span>}</dd></>)}
          <dt>SKK Migas</dt><dd>{keadaanSkkText(i)}</dd>
        </dl>
      ) : ended ? (
        <span className="p-cap">Keadaan {KEADAAN_LABEL[i.keadaan!]} berakhir {formatWibFull(i.keadaanBerakhir!)} · {i.keadaanBerakhirOleh}{i.keadaanKeteranganAkhir ? `. ${i.keadaanKeteranganAkhir}` : ''}</span>
      ) : (
        <span className="p-cap">Insiden ini tidak berkeadaan Mendesak, Darurat, atau Krisis.</span>
      )}
      {canEdit && (
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginTop: 12 }}>
          <button type="button" className="p-btn p-btn-secondary p-btn-sm" onClick={() => setDlg('ubah')}>{aktif ? 'Ubah keadaan' : 'Nyatakan keadaan'}</button>
          {aktif && <button type="button" className="p-btn p-btn-secondary p-btn-sm" onClick={() => setDlg('akhiri')}>Akhiri keadaan</button>}
        </div>
      )}
      {dlg === 'ubah' && (
        <UbahKeadaanDialog
          i={i} current={aktif} onClose={() => setDlg(null)}
          onSave={(to, reason) => {
            const r = useDemoStore.getState().decide((s) => ubahKeadaan(s, i.no, me, to, reason));
            if (!r.ok) return r.reason;
            setDlg(null);
            onToast?.(`Keadaan menjadi ${KEADAAN_LABEL[to]}.${notifiesSkkKeadaan(to) && !notifiesSkkKeadaan(aktif) ? ' SKK Migas diberi tahu.' : ''}`);
            return null;
          }}
        />
      )}
      {dlg === 'akhiri' && aktif && (
        <AkhiriKeadaanDialog
          i={i} onClose={() => setDlg(null)}
          onSave={(at, ket) => {
            const r = useDemoStore.getState().decide((s) => akhiriKeadaan(s, i.no, me, at, ket));
            if (!r.ok) return r.reason;
            setDlg(null);
            onToast?.(`Keadaan ${KEADAAN_LABEL[aktif]} diakhiri. Pengingat update berhenti.`);
            return null;
          }}
        />
      )}
    </section>
  );
}

function UbahKeadaanDialog({ i, current, onClose, onSave }: { i: Incident; current: Keadaan | null; onClose: () => void; onSave: (to: Keadaan, reason: string) => string | null }) {
  const [to, setTo] = useState<Keadaan | null>(null);
  const [reason, setReason] = useState('');
  const [err, setErr] = useState<string | null>(null);
  const [tried, setTried] = useState(false);
  const short = reason.trim().length < MIN_ALASAN_KEADAAN;
  const submit = () => {
    setTried(true);
    if (!to || short) return;
    setErr(onSave(to, reason));
  };
  return (
    <Modal
      title={current ? 'Ubah keadaan' : 'Nyatakan keadaan'} width={520} onClose={onClose}
      footer={<><button type="button" className="p-btn p-btn-secondary" onClick={onClose}>Batal</button><button type="button" className="p-btn p-btn-primary" onClick={submit}>Simpan</button></>}
    >
      <span>{i.no} · {i.title}</span>
      <div role="radiogroup" aria-label="Keadaan baru" style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
        {KEADAAN.map((k) => {
          const on = to === k;
          const now = current === k;
          return (
            <button
              key={k} type="button" role="radio" aria-checked={on} disabled={now} className="in-sevauto"
              onClick={() => setTo(k)}
              style={{ textAlign: 'left', cursor: now ? 'default' : 'pointer', font: 'inherit', color: 'inherit', border: 0, width: '100%', opacity: now ? 0.7 : 1, boxShadow: on ? 'inset 0 0 0 2px var(--action)' : undefined }}
            >
              <span className="r1">
                <span className={'p-tag ' + KEADAAN_TAG_CLS[k]}><span className="dot"></span>{KEADAAN_LABEL[k]}</span>
                {now && <span className="p-cap">· saat ini</span>}
              </span>
              <span className="p-cap">{KEADAAN_DESC[k]}</span>
            </button>
          );
        })}
      </div>
      {tried && !to && <span className="p-help err" role="alert"><Icon name="warn" size={14} />Pilih keadaan baru.</span>}
      <div className="p-field">
        <span className="p-lbl" style={{ color: 'var(--ink)' }}>Alasan<span className="p-req">*</span></span>
        <textarea
          className={'p-input p-area' + (tried && short ? ' err' : '')} aria-label="Alasan perubahan keadaan" maxLength={300} value={reason}
          onChange={(e) => setReason(e.target.value)} placeholder="mis. Korban kedua dirujuk ke RS, evakuasi sebagian personel." style={{ minHeight: 72 }}
        />
        {tried && short && <span className="p-help err" role="alert"><Icon name="warn" size={14} />Tulis alasan memilih keadaan ini (min. 10 karakter).</span>}
        <span className="p-help">Tercatat di Riwayat dan terlihat oleh SKK Migas.</span>
      </div>
      {err && <span className="p-help err" role="alert"><Icon name="warn" size={14} />{err}</span>}
    </Modal>
  );
}

function AkhiriKeadaanDialog({ i, onClose, onSave }: { i: Incident; onClose: () => void; onSave: (at: string, ket: string) => string | null }) {
  const now = demoNow();
  const [d, setD] = useState(now.slice(0, 10));
  const [t, setT] = useState(now.slice(11, 16));
  const [ket, setKet] = useState('');
  const [tried, setTried] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  const at = d && t ? `${d}T${t}` : '';
  const timeErr = berakhirError(i, at, now);
  const submit = () => {
    setTried(true);
    if (timeErr || !ket.trim()) return;
    setErr(onSave(at, ket));
  };
  const kd = keadaanAktif(i)!;
  return (
    <Modal
      title="Keadaan sudah terkendali?" width={480} onClose={onClose}
      footer={<><button type="button" className="p-btn p-btn-secondary" onClick={onClose}>Batal</button><button type="button" className="p-btn p-btn-primary" onClick={submit}>Akhiri keadaan</button></>}
    >
      <span>Keadaan {KEADAAN_LABEL[kd]} berakhir dan pengingat update berhenti. Insiden tetap dalam penanganan.{notifiesSkkKeadaan(kd) ? ' SKK Migas diberi tahu.' : ''}</span>
      <div className="p-field">
        <span className="p-lbl" style={{ color: 'var(--ink)' }}>Berakhir pada<span className="p-req">*</span></span>
        <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
          <DateField label="Tanggal keadaan berakhir" value={d} onChange={setD} min={(i.keadaanMulai ?? i.occurredAt).slice(0, 10)} max={now.slice(0, 10)} invalid={tried && !!timeErr} style={{ flex: 1 }} />
          <TimeField label="Jam keadaan berakhir" value={t} onChange={setT} invalid={tried && !!timeErr} style={{ width: 96 }} />
          <span className="p-cap">WIB</span>
        </div>
        {tried && timeErr && <span className="p-help err" role="alert"><Icon name="warn" size={14} />{timeErr}</span>}
      </div>
      <div className="p-field">
        <span className="p-lbl" style={{ color: 'var(--ink)' }}>Keterangan<span className="p-req">*</span></span>
        <textarea
          className={'p-input p-area' + (tried && !ket.trim() ? ' err' : '')} aria-label="Keterangan keadaan berakhir" maxLength={300} value={ket}
          onChange={(e) => setKet(e.target.value)} placeholder="mis. Operasi pulih, area aman, personel kembali bekerja." style={{ minHeight: 72 }}
        />
        {tried && !ket.trim() && <span className="p-help err" role="alert"><Icon name="warn" size={14} />Isi keterangan.</span>}
      </div>
      {err && <span className="p-help err" role="alert"><Icon name="warn" size={14} />{err}</span>}
    </Modal>
  );
}
