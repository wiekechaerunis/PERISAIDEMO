// Bagian 2 "Tim terlibat" di Tangani insiden (paritas D-8, board P14) + dialog Minta bantuan aparat (P14v2b) dan Catat balasan (P14v2c).
import { useRef, useState, type ReactNode } from 'react';
import { Icon } from '@/components/ui/Icon';
import { DateField } from '@/components/ui/DateField';
import { useDismiss } from '@/components/ui/useDismiss';
import { demoNow } from '@/services/mock/clock';
import { formatDate } from '@/lib/format';
import { SEV_LABEL, SEV_TAG_CLS } from '@/lib/severity';
import type { Incident, TeamMember } from '@/services/types';
import { APARAT_JENIS, BALASAN, MITRA, SATUAN_SARAN, teamOf } from '../../logic/team';

interface Props {
  i: Incident;
  team: TeamMember[];
  onChange: (team: TeamMember[]) => void;
  /** dipanggil setelah permintaan bantuan / balasan disimpan (catatan Riwayat + toast) */
  onLog: (text: string, toast: string) => void;
}

export function TeamSection({ i, team, onChange, onLog }: Props) {
  const [menu, setMenu] = useState<null | 'root' | 'mitra'>(null);
  const [ask, setAsk] = useState(false);
  const [reply, setReply] = useState<TeamMember | null>(null);
  const wrap = useRef<HTMLDivElement>(null);
  useDismiss(menu !== null, wrap, () => setMenu(null));
  const free = MITRA.filter((m) => !team.some((t) => t.key === m.key));
  const set = (k: string, p: Partial<TeamMember>) => onChange(team.map((t) => (t.key === k ? { ...t, ...p } : t)));

  return (
    <section className="p-card in-sec" aria-labelledby="tm-h">
      <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 12 }}>
        <div className="in-wh"><span className="no">2</span><div><h2 className="in-h" id="tm-h">Tim terlibat</h2><span className="p-cap">Siapa yang turun ke lapangan. Perbarui kapan saja.</span></div></div>
        <div className="in-menuwrap" ref={wrap}>
          <button type="button" className="p-btn p-btn-ghost p-btn-sm" aria-haspopup="menu" aria-expanded={menu !== null} onClick={() => setMenu(menu ? null : 'root')}>
            <Icon name="plus" size={15} />Tambah
          </button>
          {menu === 'root' && (
            <div className="in-menu tm-menu" role="menu" aria-label="Tambah ke Tim terlibat">
              <button type="button" role="menuitem" disabled={free.length === 0} onClick={() => setMenu('mitra')}>
                <span><b>Mitra berkontrak atau PKS</b><span className="d">BUJP, Polri, atau TNI yang sudah punya kontrak/PKS.</span></span>
              </button>
              <button type="button" role="menuitem" onClick={() => { setMenu(null); setAsk(true); }}>
                <span><b>Minta bantuan aparat</b><span className="d">Di luar PKS. Pejabat dan SKK Migas diberi tahu.</span></span>
              </button>
            </div>
          )}
          {menu === 'mitra' && (
            <div className="in-menu tm-menu" role="menu" aria-label="Pilih mitra berkontrak atau PKS">
              {free.map((m) => (
                <button key={m.key} type="button" role="menuitem" onClick={() => { onChange([...team, m]); setMenu(null); }}>
                  <span><b>{m.name} <span className="tm-j">· {m.jenis}</span></b><span className="d">{m.ref}</span></span>
                </button>
              ))}
            </div>
          )}
        </div>
      </div>
      {team.length === 0 ? (
        <span className="p-cap">Belum ada mitra. Pilih Tambah untuk mencatat mitra berkontrak/PKS atau meminta bantuan aparat.</span>
      ) : (
        <ul className="tm-l" aria-label="Tim terlibat">
          {team.map((m) => {
            const lbl = m.aid ? BALASAN.find((b) => b[0] === m.aid!.reply)![1] : '';
            return (
              <li key={m.key} className="tm-r">
                <div className="tm-n">
                  <b>{m.name} {m.jenis && <span className="tm-j">· {m.jenis}</span>}</b>
                  <span className="tm-s">{m.aid ? `Bantuan mendadak · surat ${formatDate(m.aid.sentAt).split(' ').slice(0, 2).join(' ')}` : m.ref}</span>
                </div>
                <span className="tm-p">
                  {m.aid && m.aid.reply !== 'disetujui' ? (
                    <span className={'p-tag ' + (m.aid.reply === 'menunggu' ? 't-caution' : 't-muted')}>{lbl}</span>
                  ) : (
                    <label style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                      <input
                        className="p-input" type="number" min={0} aria-label={`Jumlah personel ${m.name}`} style={{ width: 64, height: 32 }}
                        value={m.personnel ?? ''} onChange={(e) => set(m.key, { personnel: e.target.value === '' ? null : Math.max(0, parseInt(e.target.value, 10) || 0) })}
                      />
                      personel
                    </label>
                  )}
                </span>
                {m.aid ? <button type="button" className="tm-act" style={{ border: 0, background: 'none', cursor: 'pointer', padding: 0 }} onClick={() => setReply(m)}>Catat balasan</button> : <span></span>}
                <button type="button" className="p-ibtn ghost" style={{ width: 32, height: 32 }} aria-label={`Hapus ${m.name} dari tim`} onClick={() => onChange(team.filter((t) => t.key !== m.key))}>
                  <Icon name="trash" size={15} />
                </button>
              </li>
            );
          })}
        </ul>
      )}
      {ask && (
        <MintaBantuanDialog
          i={i} onClose={() => setAsk(false)}
          onSave={(m) => {
            onChange([...team.filter((t) => t.key !== m.key), m]);
            setAsk(false);
            onLog(
              `Meminta bantuan ${m.name} (${m.jenis}), surat dikirim ${formatDate(m.aid!.sentAt)}. Pejabat Berwenang dan SKK Migas diberi tahu.`,
              `Permintaan bantuan ke ${m.name} dicatat. Pejabat Berwenang dan SKK Migas diberi tahu.`,
            );
          }}
        />
      )}
      {reply && (
        <CatatBalasanDialog
          i={i} m={reply} onClose={() => setReply(null)}
          onSave={(p) => {
            set(reply.key, p);
            setReply(null);
            const l = BALASAN.find((b) => b[0] === p.aid!.reply)![1];
            onLog(`Balasan ${reply.name}: ${l}${p.personnel ? `, ${p.personnel} personel datang` : ''}.`, `Balasan ${reply.name} dicatat.`);
          }}
        />
      )}
    </section>
  );
}

function Dlg({ title, children, onClose, onSave, ok }: { title: string; children: ReactNode; onClose: () => void; onSave: () => void; ok: boolean }) {
  return (
    <>
      <div className="in-scrim" onClick={onClose}></div>
      <div className="in-dlg" role="dialog" aria-modal="true" aria-label={title}>
        <div className="p-dialog" style={{ width: 520 }}>
          <div className="dh">
            <h3>{title}</h3>
            <button type="button" className="p-ibtn ghost" style={{ width: 28, height: 28 }} aria-label="Tutup" onClick={onClose}><Icon name="close" size={15} /></button>
          </div>
          <div className="db" style={{ gap: 16 }}>{children}</div>
          <div className="df">
            <button type="button" className="p-btn p-btn-secondary" onClick={onClose}>Batal</button>
            <button type="button" className="p-btn p-btn-primary" aria-disabled={!ok} onClick={onSave}>Simpan</button>
          </div>
        </div>
      </div>
    </>
  );
}

const Src = ({ i }: { i: Incident }) => (
  <div className="p-field" style={{ gap: 2, padding: '10px 12px', borderRadius: 'var(--radius-md)', background: 'var(--surface-subtle)' }}>
    <span className="p-cap">Insiden</span>
    <span style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
      <span className="p-mono" style={{ fontSize: 12 }}>{i.no}</span>
      {i.severity && <span className={'p-tag ' + SEV_TAG_CLS[i.severity]}><span className="dot"></span>{SEV_LABEL[i.severity]}</span>}
    </span>
    <b>{i.title}</b>
  </div>
);

function MintaBantuanDialog({ i, onClose, onSave }: { i: Incident; onClose: () => void; onSave: (m: TeamMember) => void }) {
  const [satuan, setSatuan] = useState('');
  const [jenis, setJenis] = useState<string | null>(null);
  const [date, setDate] = useState(demoNow().slice(0, 10));
  const [letter, setLetter] = useState<string | null>(null);
  const [tried, setTried] = useState(false);
  const file = useRef<HTMLInputElement>(null);
  const ok = !!satuan.trim() && !!jenis && !!date;
  const save = () => {
    setTried(true);
    if (!ok) return;
    const type = APARAT_JENIS.find((x) => x[0] === jenis)![1];
    onSave({ key: `${satuan.trim()} · ${jenis}`, name: satuan.trim(), jenis: jenis!, type, personnel: null, aid: { sentAt: date, letter: letter ?? undefined, reply: 'menunggu' } });
  };
  return (
    <Dlg title="Minta bantuan aparat" onClose={onClose} onSave={save} ok={ok}>
      <Src i={i} />
      <div className="p-field">
        <span className="p-lbl" style={{ color: 'var(--ink)' }}>Satuan<span className="p-req">*</span></span>
        <label className={'p-input' + (tried && !satuan.trim() ? ' err' : '')}>
          <input list="tm-satuan" aria-label="Satuan" value={satuan} onChange={(e) => setSatuan(e.target.value)} maxLength={80}
            style={{ flex: 1, border: 0, outline: 0, background: 'none', font: 'inherit', color: 'inherit', minWidth: 0 }} />
        </label>
        <datalist id="tm-satuan">{SATUAN_SARAN.map((s) => <option key={s} value={s} />)}</datalist>
        <span className="p-help">Tidak ada di daftar? Ketik namanya.</span>
      </div>
      <div className="p-field">
        <span className="p-lbl" style={{ color: 'var(--ink)' }}>Jenis<span className="p-req">*</span></span>
        <div className="in-chips" role="radiogroup" aria-label="Jenis aparat">
          {APARAT_JENIS.map(([l]) => (
            <button key={l} type="button" role="radio" className="p-chip" aria-pressed={jenis === l} aria-checked={jenis === l} onClick={() => setJenis(l)}>{l}</button>
          ))}
        </div>
        {tried && !jenis && <span className="p-help err" role="alert">Pilih jenis aparat.</span>}
      </div>
      <div className="p-field">
        <span className="p-lbl" style={{ color: 'var(--ink)' }}>Tanggal surat dikirim<span className="p-req">*</span></span>
        <DateField label="Tanggal surat dikirim" value={date} onChange={setDate} max={demoNow().slice(0, 10)} invalid={tried && !date} style={{ width: 200 }} />
      </div>
      <div className="p-field">
        <span className="p-lbl" style={{ color: 'var(--ink)' }}>Surat permintaan <span style={{ fontWeight: 500, color: 'var(--ink-muted)' }}>· opsional</span></span>
        <input ref={file} type="file" hidden accept=".pdf,image/*" aria-label="Pilih surat permintaan" onChange={(e) => { setLetter(e.target.files?.[0]?.name ?? null); e.target.value = ''; }} />
        {letter ? (
          <div className="p-files"><div className="p-file"><span className="fi">PDF</span><div className="grow"><b>{letter}</b></div>
            <button type="button" className="p-ibtn ghost" aria-label={`Hapus ${letter}`} onClick={() => setLetter(null)}><Icon name="close" size={15} /></button></div></div>
        ) : (
          <button type="button" className="p-btn p-btn-secondary p-btn-sm" style={{ alignSelf: 'flex-start' }} onClick={() => file.current?.click()}><Icon name="attach" size={15} />Lampirkan</button>
        )}
      </div>
      <div className="in-bn info sm" role="status"><Icon name="info" size={16} /><div className="body">Pejabat Berwenang dan SKK Migas diberi tahu.</div></div>
    </Dlg>
  );
}

function CatatBalasanDialog({ i, m, onClose, onSave }: { i: Incident; m: TeamMember; onClose: () => void; onSave: (p: Partial<TeamMember>) => void }) {
  const aid = m.aid!;
  const [r, setR] = useState(aid.reply);
  const [n, setN] = useState<number | null>(m.personnel ?? null);
  const [spd, setSpd] = useState<string | null>(aid.spd ?? null);
  const file = useRef<HTMLInputElement>(null);
  return (
    <Dlg title={`Catat balasan ${m.name}`} onClose={onClose} ok onSave={() => onSave({ personnel: r === 'disetujui' ? n : null, aid: { ...aid, reply: r, spd: spd ?? undefined } })}>
      <Src i={i} />
      <div className="p-field" style={{ gap: 2, padding: '10px 12px', borderRadius: 'var(--radius-md)', background: 'var(--surface-subtle)' }}>
        <b>{m.name} <span className="tm-j">· {m.jenis}</span></b>
        <span className="p-cap">Surat dikirim {formatDate(aid.sentAt)}{aid.letter ? ` · ${aid.letter}` : ''}</span>
      </div>
      <div className="p-field">
        <span className="p-lbl" style={{ color: 'var(--ink)' }}>Balasan<span className="p-req">*</span></span>
        <div className="in-chips" role="radiogroup" aria-label="Balasan" style={{ flexWrap: 'wrap' }}>
          {BALASAN.map(([k, l]) => (
            <button key={k} type="button" role="radio" className="p-chip" aria-pressed={r === k} aria-checked={r === k} onClick={() => setR(k)}>{l}</button>
          ))}
        </div>
      </div>
      <div className="p-field">
        <span className="p-lbl" style={{ color: 'var(--ink)' }}>Personel yang datang <span style={{ fontWeight: 500, color: 'var(--ink-muted)' }}>· opsional</span></span>
        <label className="p-input" style={{ width: 160 }}>
          <input type="number" min={0} aria-label="Personel yang datang" disabled={r !== 'disetujui'} value={n ?? ''} onChange={(e) => setN(e.target.value === '' ? null : Math.max(0, parseInt(e.target.value, 10) || 0))}
            style={{ flex: 1, border: 0, outline: 0, background: 'none', font: 'inherit', color: 'inherit', minWidth: 0 }} />
          <span className="p-cap">personel</span>
        </label>
      </div>
      <div className="p-field">
        <span className="p-lbl" style={{ color: 'var(--ink)' }}>Surat Perintah Dinas <span style={{ fontWeight: 500, color: 'var(--ink-muted)' }}>· opsional</span></span>
        <input ref={file} type="file" hidden accept=".pdf,image/*" aria-label="Pilih Surat Perintah Dinas" onChange={(e) => { setSpd(e.target.files?.[0]?.name ?? null); e.target.value = ''; }} />
        {spd ? <span className="p-cap">{spd}</span> : <button type="button" className="p-btn p-btn-secondary p-btn-sm" style={{ alignSelf: 'flex-start' }} onClick={() => file.current?.click()}><Icon name="attach" size={15} />Lampirkan</button>}
        <span className="p-help">Dibutuhkan saat pembayaran.</span>
      </div>
    </Dlg>
  );
}

/** Kartu Tim terlibat hanya baca (paritas D-9, board P31): dari bagian 2 Tangani insiden. */
export function TeamReadCard({ i }: { i: Incident }) {
  const team = teamOf(i.handling?.closure);
  return (
    <section className="p-card in-sec" aria-labelledby="tmr-h">
      <h2 className="in-h" id="tmr-h">Tim terlibat</h2>
      {team.length === 0 ? (
        <span className="p-cap">Belum dicatat PIC.</span>
      ) : (
        <ul className="tm-l" aria-label="Tim terlibat">
          {team.map((m) => (
            <li key={m.key} className="tm-r" style={{ gridTemplateColumns: 'minmax(0,1fr) auto' }}>
              <div className="tm-n">
                <b>{m.name} {m.jenis && <span className="tm-j">· {m.jenis}</span>}</b>
                {m.aid && <span className="tm-s">Bantuan mendadak · surat {formatDate(m.aid.sentAt).split(' ').slice(0, 2).join(' ')}</span>}
              </div>
              <span className="tm-p">
                {m.aid && m.aid.reply !== 'disetujui'
                  ? <span className={'p-tag ' + (m.aid.reply === 'menunggu' ? 't-caution' : 't-muted')}>{BALASAN.find((b) => b[0] === m.aid!.reply)![1]}</span>
                  : m.personnel ? `${m.personnel} personel` : ''}
              </span>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
