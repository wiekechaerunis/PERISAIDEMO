// Tambah tindak lanjut (board TLF1; TLJ-01 TL-F1, TLM4; FR-TL-04 s.d. 10, Tabel F-1, F-2, V-1): SATU dialog untuk semua sumber manual.
// Judul "Tambah tindak lanjut", tombol "Simpan tindak lanjut" (P3). Kartu sumber berganti menurut jenis (Insiden, Arahan SKK); isian sama.
// Tenggat: durasi Hari kerja/Minggu/Bulan (P2, FR-TL-08) + "Pilih tanggal" (komponen tanggal DS). Layar penuh di < 768 px.
// Tujuan (Pemulihan/Pencegahan) wajib untuk sumber Insiden; `initialTujuan` mengisi Pencegahan bila dibuka dari Dashboard (INS-10 FR-ANI-44).
import { useMemo, useState } from 'react';
import type { FollowUpSource, FollowUpTujuan, Incident } from '@/services/types';
import { JENIS_TINDAKAN, STATUS_LABEL, TUJUAN_LABEL } from '@/services/types';
import { SEV_LABEL } from '@/lib/severity';
import { DateField } from '@/components/ui/DateField';
import { initialsOf } from '@/features/insiden/logic/handling';
import { useDemoStore } from '@/services/mock/store';
import {
  ARAHAN_CHANNELS, MAX_ACTION, MAX_EVIDENCE_HINT, MIN_ACTION, dueFromDuration, durationError, isWorkday, tlCreateNow, type DurUnit,
} from '@/services/mock/workflow.followup';
import { EMPTY_FU, formatDay } from '../logic/followups';
import { activeCount, picOptions } from '../logic/users';
import { useTlMobile } from '../logic/useTlMobile';
import { TlDialog } from './TlDialog';
import { SrcIc } from './SrcIc';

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

const PIC_NOTE = 'Hanya pengguna KKKS aktif yang cakupannya meliputi WK insiden. Jumlah tindak lanjut aktif membantu membagi beban. Mitra tidak muncul.';
const INFO = 'M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20zM12 16v-4M12 8h.01';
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
  const lbl = (t: string, req = true) => <span className="p-lbl" style={{ color: 'var(--ink)' }}>{t}{req && <span className="p-req">*</span>}</span>;

  return (
    <TlDialog
      title={source.kind === 'arahan' ? 'Tambah tindak lanjut · Arahan SKK' : 'Tambah tindak lanjut'} width={600} full onClose={onClose}
      footer={
        <>
          <button type="button" className="p-btn p-btn-secondary" onClick={onClose}>Batal</button>
          <button type="button" className="p-btn p-btn-primary" onClick={save}>Simpan tindak lanjut</button>
        </>
      }
    >
      {err && <div className="in-bn err" role="alert"><div className="body"><b>Tindak lanjut gagal disimpan.</b> {err}</div></div>}
      {ins ? (
        <div className="tl-insmini tl-srcmini" aria-label="Sumber">
          <SrcIc k="insiden" size={20} />
          <div>
            <span className="p-mono" style={{ fontSize: 12, color: 'var(--ink-muted)' }}>{ins.no}</span>
            <b style={{ fontWeight: 600 }}>{ins.title}</b>
            <span className="p-cap">{[ins.severity ? SEV_LABEL[ins.severity] : null, STATUS_LABEL[ins.status], ins.pic ? `PIC ${ins.pic}` : null].filter(Boolean).join(' · ')}</span>
          </div>
        </div>
      ) : (
        <div className="tl-insmini tl-srcmini" aria-label="Sumber">
          <SrcIc k="arahan" size={20} />
          <div>
            <span className="p-mono" style={{ fontSize: 12, color: 'var(--ink-muted)' }}>Arahan SKK</span>
            <b style={{ fontWeight: 600 }}>Sumber terisi otomatis dan tidak bisa diubah</b>
            <span className="p-cap">Tindak lanjut dibuat dari menu Tindak lanjut</span>
          </div>
        </div>
      )}
      {saran && <span className="tl-asal">Dari saran pemeriksa · {saran.by}</span>}

      {source.kind === 'arahan' && (
        <>
          <div className="tl-2col tl-datef">
            <div className="p-field">
              {lbl('Tanggal arahan')}
              <DateField label="Tanggal arahan" value={ar.date} onChange={(v) => setAr({ ...ar, date: v })} max={today} today={today} invalid={tried && !!errs.arDate} format={formatDay} />
              <Err show={tried} text={errs.arDate} />
            </div>
            <div className="p-field">
              {lbl('Cara penyampaian')}
              <select className={'p-input' + (tried && errs.arChannel ? ' err' : '')} aria-label="Cara penyampaian" value={ar.channel} onChange={(e) => setAr({ ...ar, channel: e.target.value })}>
                <option value="">Pilih cara penyampaian</option>
                {ARAHAN_CHANNELS.map((c) => <option key={c} value={c}>{c}</option>)}
              </select>
              <Err show={tried} text={errs.arChannel} />
            </div>
          </div>
          <div className="p-field">
            {lbl('Pemberi arahan')}
            <span className={'p-input' + (tried && errs.arGiver ? ' err' : '')}><input className="tl-field" aria-label="Pemberi arahan" maxLength={120} placeholder="Mis. Bambang S., Kadiv Pengamanan SKK Migas" value={ar.giver} onChange={(e) => setAr({ ...ar, giver: e.target.value })} /></span>
            <Err show={tried} text={errs.arGiver} />
            <span className="p-help row"><span>Nama dan jabatan</span><span>{ar.giver.length}/120</span></span>
          </div>
          <div className="p-field">
            {lbl('Dokumen arahan', false)}
            {ar.doc ? (
              <span className="p-row" style={{ gap: 8 }}><span>{ar.doc}</span><button type="button" className="p-link" onClick={() => setAr({ ...ar, doc: '' })}>Hapus</button></span>
            ) : (
              <button type="button" className="pg-drop tl-drop" onClick={() => setAr({ ...ar, doc: 'Notulen arahan SKK.pdf' })}>
                <svg className="p-ic" viewBox="0 0 24 24" aria-hidden="true" style={{ width: 18, height: 18 }}><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4M17 8l-5-5-5 5M12 3v12" /></svg>
                <span>Tarik file atau <b>pilih</b> · PDF, DOCX, XLSX, JPG, PNG · maks. 10 MB per file</span>
              </button>
            )}
          </div>
          <hr className="tl-hr" />
        </>
      )}

      <div className="p-field">
        {lbl('Tindakan')}
        <textarea
          className={'p-input p-area tl-field tl-area' + (tried && errs.action ? ' err' : '')} aria-label="Tindakan" maxLength={MAX_ACTION} placeholder="Apa yang harus dikerjakan"
          value={action} onChange={(e) => setAction(e.target.value)} style={{ minHeight: 72, alignItems: 'flex-start' }}
        />
        <Err show={tried} text={errs.action} />
        <span className="p-help row"><span>{saran ? 'Terisi dari saran. Boleh diubah sebelum disimpan.' : '10–300 karakter'}</span><span>{action.length}/{MAX_ACTION}</span></span>
      </div>

      <div className="p-field">
        {lbl('Jenis tindakan')}
        {mobile ? (
          <div className="tl-chips" role="radiogroup" aria-label="Jenis tindakan">
            {JENIS_TINDAKAN.map((j) => <button key={j} type="button" role="radio" aria-checked={jenis === j} className="p-chip" aria-pressed={jenis === j} onClick={() => setJenis(j)}>{j}</button>)}
          </div>
        ) : (
          <select className={'p-input' + (tried && errs.jenis ? ' err' : '')} aria-label="Jenis tindakan" value={jenis} onChange={(e) => setJenis(e.target.value)}>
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
          {tried && errs.tujuan ? <Err show text={errs.tujuan} /> : <span className="p-help row"><span>Pemulihan: memulihkan kondisi akibat insiden. Pencegahan: agar tidak terulang.</span></span>}
        </div>
      )}

      <div className="p-field" style={{ position: 'relative' }}>
        {lbl('Dikerjakan oleh')}
        <span className={'p-input' + (tried && errs.pic ? ' err' : '')}>
          <input
            className="tl-field" role="combobox" aria-label="PIC" aria-expanded={open} aria-controls="tl-pic-list" aria-autocomplete="list"
            placeholder={open ? 'Cari nama' : 'Pilih siapa yang mengerjakan'} value={open ? q : pic ? `${pic}${pic === me ? ' (Anda)' : ''}` : ''}
            onFocus={() => { setOpen(true); setQ(''); }} onClick={() => setOpen(true)}
            onChange={(e) => { setQ(e.target.value); setOpen(true); }}
          />
          <svg className="p-ic" viewBox="0 0 24 24" aria-hidden="true" style={{ width: 16, height: 16 }}><path d="m6 9 6 6 6-6" /></svg>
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
        <Err show={tried} text={errs.pic} />
        <span className="p-help">{PIC_NOTE}</span>
      </div>
      {self && (
        <div className="in-bn info" role="note">
          <svg className="p-ic" viewBox="0 0 24 24" aria-hidden="true" style={{ width: 18, height: 18 }}><path d={INFO} /></svg>
          <div className="body"><b>Diperiksa sendiri</b><br />Anda yang mengerjakan dan memeriksa hasilnya. Tindak lanjut ini ditandai "Diperiksa sendiri", juga di tampilan SKK.</div>
        </div>
      )}

      <div className="p-field">
        {lbl('Tenggat')}
        {mode === 'durasi' ? (
          <div className="tl-dur">
            <span className={'p-input' + (durErr ? ' err' : '')} style={{ width: 88 }}>
              <input className="tl-field" aria-label="Durasi" inputMode="numeric" value={dur} onChange={(e) => setDur(e.target.value.replace(/\D/g, '').slice(0, 3))} />
            </span>
            <span className="p-input" style={{ width: 160 }}>
              <select className="tl-field" aria-label="Satuan durasi" value={unit} onChange={(e) => setUnit(e.target.value as DurUnit)}>
                <option value="hari">Hari kerja</option>
                <option value="minggu">Minggu</option>
                <option value="bulan">Bulan</option>
              </select>
            </span>
          </div>
        ) : (
          <div className="tl-datef"><DateField label="Tanggal tenggat" value={date} onChange={setDate} min={today} today={today} invalid={tried && !!dateErr} format={formatDay} style={{ maxWidth: 260 }} /></div>
        )}
        <Err show={tried || mode === 'durasi'} text={errs.due} />
        <span className="p-help row">
          <span>{dueDate && !dateErr ? <>Perkiraan tenggat <b>{formatDay(dueDate)}</b></> : mode === 'tanggal' ? 'Sabtu, Minggu, dan hari libur bukan hari kerja.' : ''}</span>
          <button type="button" className="p-link" onClick={() => setMode(mode === 'durasi' ? 'tanggal' : 'durasi')}>{mode === 'durasi' ? 'Pilih tanggal' : 'Pakai durasi'}</button>
        </span>
        {afterIncidentDue && !dateErr && (
          <div className="in-bn info sm">
            <svg className="p-ic" viewBox="0 0 24 24" aria-hidden="true" style={{ width: 16, height: 16 }}><path d={INFO} /></svg>
            <div className="body">Tenggat ini setelah tenggat penanganan insiden ({formatDay(ins!.handleDueAt!)}). Insiden tetap bisa ditutup sebelum tindak lanjut selesai.</div>
          </div>
        )}
      </div>

      <div className="p-field">
        {lbl('Bukti yang diminta', false)}
        <textarea
          className="p-input p-area tl-field tl-area" aria-label="Bukti yang diminta" maxLength={MAX_EVIDENCE_HINT} placeholder="Mis. foto pagar setelah diperbaiki"
          value={evidence} onChange={(e) => setEvidence(e.target.value)} style={{ minHeight: 56 }}
        />
        <span className="p-help row"><span>Opsional</span><span>{evidence.length}/{MAX_EVIDENCE_HINT}</span></span>
      </div>
    </TlDialog>
  );
}
