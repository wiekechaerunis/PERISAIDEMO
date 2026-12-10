// Buat tindak lanjut (TLJ-01 TL-F1, TLM4; FR-TL-04 s.d. 10, Tabel F-1, F-2, V-1): SATU dialog untuk semua sumber manual.
// Kartu sumber berganti menurut jenis (Insiden, Arahan SKK); isian sama. Layar penuh di < 768 px.
// Tujuan (Pemulihan/Pencegahan) wajib untuk sumber Insiden; `initialTujuan` mengisi Pencegahan bila dibuka dari Dashboard (INS-10 FR-ANI-44).
import { useMemo, useState } from 'react';
import type { FollowUpSource, FollowUpTujuan, Incident } from '@/services/types';
import { JENIS_TINDAKAN, STATUS_LABEL, STATUS_TAG, TUJUAN_LABEL } from '@/services/types';
import { formatDate } from '@/lib/format';
import { initialsOf } from '@/features/insiden/logic/handling';
import { useDemoStore } from '@/services/mock/store';
import {
  ARAHAN_CHANNELS, DUR_LABEL, MAX_ACTION, MAX_EVIDENCE_HINT, MIN_ACTION, dueFromDuration, durationError, isWorkday, tlCreateNow, type DurUnit,
} from '@/services/mock/workflow.followup';
import { EMPTY_FU } from '../logic/followups';
import { activeCount, picOptions } from '../logic/users';
import { useTlMobile } from '../logic/useTlMobile';
import { TlDialog } from './TlDialog';

export interface AddValues {
  action: string;
  pic: string;
  dueDate: string;
  expectedEvidence: string;
  jenis: string;
  tujuan?: FollowUpTujuan;
  source: FollowUpSource;
  sourceLabel?: string;
  arahan?: { date: string; channel: string; giver: string; doc?: string };
}

export type AddSource = { kind: 'insiden'; incident: Incident; saran?: { text: string; by: string } } | { kind: 'arahan' };

interface Props {
  source: AddSource;
  /** pengguna aktif = pemberi tugas */
  me: string;
  initialTujuan?: FollowUpTujuan;
  onClose: () => void;
  /** mengembalikan pesan galat bila gagal (U-1 #14: tampil di dalam dialog, isian tidak hilang) */
  onSave: (v: AddValues) => string | null;
}

const TUJUAN_HELP: Record<FollowUpTujuan, string> = {
  pemulihan: 'Memulihkan kondisi akibat insiden',
  pencegahan: 'Mencegah insiden serupa terulang',
};
const Err = ({ show, text }: { show: boolean; text: string | null }) => (show && text ? <span className="p-help err" role="alert">{text}</span> : null);

export function AddFollowUpDialog({ source, me, initialTujuan, onClose, onSave }: Props) {
  const mobile = useTlMobile();
  const fus = useDemoStore((s) => s.followUps ?? EMPTY_FU);
  const ins = source.kind === 'insiden' ? source.incident : null;
  const saran = source.kind === 'insiden' ? source.saran : undefined;
  const today = tlCreateNow().slice(0, 10);
  const [action, setAction] = useState(saran?.text ?? '');
  const [jenis, setJenis] = useState('');
  const [tujuan, setTujuan] = useState<FollowUpTujuan | undefined>(initialTujuan);
  const [evidence, setEvidence] = useState('');
  const [pic, setPic] = useState('');
  const [q, setQ] = useState('');
  const [open, setOpen] = useState(false);
  const [mode, setMode] = useState<'durasi' | 'tanggal'>('durasi');
  const [dur, setDur] = useState('5');
  const [unit, setUnit] = useState<DurUnit>('hari');
  const [date, setDate] = useState('');
  const [ar, setAr] = useState({ date: '', channel: '', giver: '', doc: '' });
  const [tried, setTried] = useState(false);
  const [err, setErr] = useState<string | null>(null);

  const options = useMemo(() => picOptions(ins?.wk), [ins?.wk]);
  const shown = options.filter((u) => !q.trim() || u.name.toLowerCase().includes(q.trim().toLowerCase()));
  const n = parseInt(dur, 10);
  const durErr = mode === 'durasi' ? durationError(n, unit) : null;
  const dueDate = mode === 'tanggal' ? date : durErr ? '' : dueFromDuration(tlCreateNow(), n, unit);
  const dateErr = mode === 'tanggal'
    ? (!date ? 'Pilih tanggal tenggat.' : date < today ? 'Tanggal tidak boleh sebelum hari ini.' : !isWorkday(date) ? 'Bukan hari kerja.' : null)
    : durErr;
  const errs = {
    action: action.trim().length < MIN_ACTION ? 'Tulis tindakan minimal 10 karakter.' : null,
    jenis: !jenis ? 'Pilih jenis tindakan.' : null,
    tujuan: ins && !tujuan ? 'Pilih tujuan tindak lanjut.' : null,
    pic: !pic ? 'Pilih siapa yang mengerjakan.' : null,
    due: dateErr,
    arDate: source.kind === 'arahan' ? (!ar.date ? 'Pilih tanggal arahan.' : ar.date > today ? 'Tanggal arahan tidak boleh setelah hari ini.' : null) : null,
    arChannel: source.kind === 'arahan' && !ar.channel ? 'Pilih cara penyampaian.' : null,
    arGiver: source.kind === 'arahan' && !ar.giver.trim() ? 'Tulis pemberi arahan.' : null,
  };
  const self = !!pic && pic === me;
  const afterIncidentDue = !!dueDate && !!ins?.handleDueAt && dueDate > ins.handleDueAt.slice(0, 10);

  const save = () => {
    setTried(true);
    if (Object.values(errs).some(Boolean)) return;
    const e = onSave({
      action, pic, dueDate, expectedEvidence: evidence, jenis, tujuan: ins ? tujuan : undefined,
      source: source.kind === 'arahan' ? 'arahan-skk' : saran ? 'saran-verifikator' : 'manual', sourceLabel: saran?.by,
      arahan: source.kind === 'arahan' ? { date: ar.date, channel: ar.channel, giver: ar.giver, doc: ar.doc || undefined } : undefined,
    });
    if (e) setErr(e);
  };
  const lbl = (t: string, req = true) => <span className="p-lbl" style={{ color: 'var(--ink)' }}>{t}{req ? <span className="p-req">*</span> : <span style={{ fontWeight: 500, color: 'var(--ink-muted)' }}> · opsional</span>}</span>;

  return (
    <TlDialog
      title={saran ? 'Jadikan tindak lanjut' : 'Buat tindak lanjut'} width={600} full onClose={onClose}
      footer={
        <>
          <button type="button" className="p-btn p-btn-secondary" onClick={onClose}>Batal</button>
          <button type="button" className="p-btn p-btn-primary" onClick={save}>Tugaskan</button>
        </>
      }
    >
      {err && <div className="in-bn err" role="alert"><div className="body"><b>Tindak lanjut gagal disimpan.</b> {err}</div></div>}
      {ins ? (
        <div className="tl-insmini" aria-label="Sumber">
          <span className="p-cap">Sumber · Insiden</span>
          <div className="r">
            <span className="p-mono" style={{ fontSize: 12, color: 'var(--ink-muted)' }}>{ins.no}</span>
            <span className={`p-tag ${STATUS_TAG[ins.status]}`} style={{ height: 20, fontSize: 11 }}>{STATUS_LABEL[ins.status]}</span>
          </div>
          <b style={{ fontWeight: 600 }}>{ins.title}</b>
        </div>
      ) : (
        <div className="tl-insmini" aria-label="Sumber">
          <span className="p-cap">Sumber · Arahan SKK</span>
          <b style={{ fontWeight: 600 }}>Arahan SKK Migas yang disampaikan di luar PERISAI</b>
          <span className="p-cap">Satu poin arahan = satu tindak lanjut.</span>
        </div>
      )}
      {saran && <span className="tl-asal">Dari saran pemeriksa · {saran.by}</span>}

      {source.kind === 'arahan' && (
        <>
          <div className="p-field">
            {lbl('Tanggal arahan')}
            <input type="date" className={'p-input' + (tried && errs.arDate ? ' err' : '')} aria-label="Tanggal arahan" max={today} value={ar.date} onChange={(e) => setAr({ ...ar, date: e.target.value })} />
            <Err show={tried} text={errs.arDate} />
          </div>
          <div className="p-field">
            {lbl('Cara penyampaian')}
            <select className="p-input" aria-label="Cara penyampaian" value={ar.channel} onChange={(e) => setAr({ ...ar, channel: e.target.value })}>
              <option value="">Pilih cara penyampaian</option>
              {ARAHAN_CHANNELS.map((c) => <option key={c} value={c}>{c}</option>)}
            </select>
            <Err show={tried} text={errs.arChannel} />
          </div>
          <div className="p-field">
            {lbl('Pemberi arahan')}
            <span className="p-input"><input className="tl-field" aria-label="Pemberi arahan" maxLength={120} placeholder="Nama dan jabatan di SKK Migas" value={ar.giver} onChange={(e) => setAr({ ...ar, giver: e.target.value })} /></span>
            <span className="p-help row"><span></span><span>{ar.giver.length}/120</span></span>
            <Err show={tried} text={errs.arGiver} />
          </div>
          <div className="p-field">
            {lbl('Dokumen arahan', false)}
            {ar.doc ? (
              <span className="p-row" style={{ gap: 8 }}><span>{ar.doc}</span><button type="button" className="p-link" onClick={() => setAr({ ...ar, doc: '' })}>Hapus</button></span>
            ) : (
              <button type="button" className="p-btn p-btn-secondary p-btn-sm" style={{ alignSelf: 'flex-start' }} onClick={() => setAr({ ...ar, doc: 'Notulen arahan SKK.pdf' })}>Lampirkan dokumen</button>
            )}
          </div>
        </>
      )}

      <div className="p-field">
        {lbl('Tindakan')}
        <textarea
          className={'p-input p-area tl-field tl-area' + (tried && errs.action ? ' err' : '')} aria-label="Tindakan" maxLength={MAX_ACTION} placeholder="Apa yang harus dikerjakan"
          value={action} onChange={(e) => setAction(e.target.value)} style={{ minHeight: 72, alignItems: 'flex-start' }}
        />
        <span className="p-help row"><span>{saran ? 'Terisi dari saran. Boleh diubah sebelum disimpan.' : ''}</span><span>{action.length}/{MAX_ACTION}</span></span>
        <Err show={tried} text={errs.action} />
      </div>

      <div className="p-field">
        {lbl('Jenis tindakan')}
        {mobile ? (
          <div className="tl-chips" role="radiogroup" aria-label="Jenis tindakan">
            {JENIS_TINDAKAN.map((j) => <button key={j} type="button" role="radio" aria-checked={jenis === j} className="p-chip" aria-pressed={jenis === j} onClick={() => setJenis(j)}>{j}</button>)}
          </div>
        ) : (
          <select className="p-input" aria-label="Jenis tindakan" value={jenis} onChange={(e) => setJenis(e.target.value)}>
            <option value="">Pilih jenis tindakan</option>
            {JENIS_TINDAKAN.map((j) => <option key={j} value={j}>{j}</option>)}
          </select>
        )}
        <Err show={tried} text={errs.jenis} />
      </div>

      {ins && (
        <div className="p-field">
          {lbl('Tujuan')}
          <div className="tl-chips" role="radiogroup" aria-label="Tujuan">
            {(['pemulihan', 'pencegahan'] as const).map((t) => (
              <button key={t} type="button" role="radio" aria-checked={tujuan === t} className="p-chip" aria-pressed={tujuan === t} onClick={() => setTujuan(t)}>{TUJUAN_LABEL[t]}</button>
            ))}
          </div>
          <span className="p-help">{tujuan ? TUJUAN_HELP[tujuan] + '.' : 'Pemulihan: memulihkan kondisi akibat insiden. Pencegahan: mencegah insiden serupa terulang.'}</span>
          <Err show={tried} text={errs.tujuan} />
        </div>
      )}

      <div className="p-field" style={{ position: 'relative' }}>
        {lbl('Dikerjakan oleh')}
        <span className={'p-input' + (tried && errs.pic ? ' err' : '')}>
          <input
            className="tl-field" role="combobox" aria-label="PIC" aria-expanded={open} aria-controls="tl-pic-list" aria-autocomplete="list"
            placeholder="Cari nama" value={open ? q : pic} onFocus={() => { setOpen(true); setQ(''); }} onClick={() => setOpen(true)}
            onChange={(e) => { setQ(e.target.value); setOpen(true); }}
          />
        </span>
        {open && (
          <div className="p-pop tl-combo" role="listbox" id="tl-pic-list" aria-label="Pilih PIC">
            {options.length === 0 && <span className="p-cap" style={{ padding: 8 }}>Belum ada pengguna aktif di wilayah kerja ini. Hubungi Admin KKKS.</span>}
            {options.length > 0 && shown.length === 0 && <span className="p-cap" style={{ padding: 8 }}>Tidak ada nama yang cocok.</span>}
            {shown.map((u) => (
              <button
                key={u.name} type="button" role="option" aria-selected={pic === u.name} className="p-opt"
                onMouseDown={(e) => e.preventDefault()} onClick={() => { setPic(u.name); setOpen(false); }}
                style={{ height: 'auto', padding: '8px 10px', width: '100%', border: 0, background: pic === u.name ? 'var(--action-subtle-bg)' : 'transparent', font: 'inherit', color: 'inherit', textAlign: 'left', cursor: 'pointer', display: 'flex', gap: 8, alignItems: 'center' }}
              >
                <span className="in-av">{initialsOf(u.name)}</span>
                <span style={{ display: 'flex', flexDirection: 'column', flex: 1, minWidth: 0 }}><b style={{ fontWeight: 600 }}>{u.name}{u.name === me ? ' (Anda)' : ''}</b><span className="p-cap">{u.title}</span></span>
                <span className="p-cap">{activeCount(fus, u.name)} tindak lanjut aktif</span>
              </button>
            ))}
          </div>
        )}
        {self && <span className="p-row" style={{ gap: 6 }}><span className="p-tag t-neutral">Diperiksa sendiri</span><span className="p-cap">Anda mengerjakan dan memeriksa hasilnya sendiri.</span></span>}
        <span className="p-help">Pengguna aktif organisasi ini{ins ? ` yang cakupannya meliputi ${ins.wk}` : ''}. Anda boleh memilih diri sendiri.</span>
        <Err show={tried} text={errs.pic} />
      </div>

      <div className="p-field">
        {lbl('Tenggat')}
        <div className="tl-dur">
          <div className="p-qf" role="radiogroup" aria-label="Cara isi tenggat">
            <button type="button" role="radio" aria-checked={mode === 'durasi'} onClick={() => setMode('durasi')}>Durasi</button>
            <button type="button" role="radio" aria-checked={mode === 'tanggal'} onClick={() => setMode('tanggal')}>Tanggal pasti</button>
          </div>
          {mode === 'durasi' ? (
            <>
              <span className="p-input" style={{ width: 72 }}>
                <input className="tl-field" aria-label="Durasi" inputMode="numeric" value={dur} onChange={(e) => setDur(e.target.value.replace(/\D/g, '').slice(0, 3))} />
              </span>
              <span className="p-input" style={{ width: 150 }}>
                <select className="tl-field" aria-label="Satuan durasi" value={unit} onChange={(e) => setUnit(e.target.value as DurUnit)}>
                  <option value="hari">Hari kerja</option>
                  <option value="minggu">Minggu</option>
                  <option value="bulan">Bulan</option>
                </select>
              </span>
            </>
          ) : (
            <input type="date" className="p-input" aria-label="Tanggal tenggat" min={today} value={date} onChange={(e) => setDate(e.target.value)} style={{ width: 190 }} />
          )}
        </div>
        <span className="p-help">{dueDate && !dateErr ? `Perkiraan ${formatDate(dueDate)}.` : mode === 'durasi' ? `Dihitung dalam ${DUR_LABEL[unit]} sejak hari ini.` : 'Sabtu, Minggu, dan hari libur bukan hari kerja.'}</span>
        <Err show={tried || mode === 'durasi'} text={errs.due} />
        {afterIncidentDue && !dateErr && (
          <div className="in-bn info sm">
            <svg className="p-ic" viewBox="0 0 24 24" aria-hidden="true" style={{ width: 16, height: 16 }}><path d="M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20zM12 16v-4M12 8h.01" /></svg>
            <div className="body">Tenggat ini setelah tenggat penanganan insiden ({formatDate(ins!.handleDueAt!)}). Insiden tetap bisa ditutup sebelum tindak lanjut selesai.</div>
          </div>
        )}
      </div>

      <div className="p-field">
        {lbl('Bukti yang diminta', false)}
        <span className="p-input">
          <input className="tl-field" aria-label="Bukti yang diminta" maxLength={MAX_EVIDENCE_HINT} placeholder="Mis. foto pagar setelah diperbaiki" value={evidence} onChange={(e) => setEvidence(e.target.value)} />
        </span>
        <span className="p-help row"><span>Tampil di atas area unggah bukti PIC.</span><span>{evidence.length}/{MAX_EVIDENCE_HINT}</span></span>
      </div>
      <span className="p-cap">Anda menjadi pemberi tugas dan pemeriksa.{ins ? ' Bila PIC insiden berganti, peran ini ikut pindah.' : ''}</span>
    </TlDialog>
  );
}
