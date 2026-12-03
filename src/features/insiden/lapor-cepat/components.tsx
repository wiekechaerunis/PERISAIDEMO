// Potongan bersama layar Lapor cepat: thumbnail media dengan status unggah, penampil media (LC1p/LC1u), sheet Tinggalkan (LC1k).
import { useRef, useState, type CSSProperties } from 'react';
import { demoPhoto } from '@/components/ui/FileViewer';
import { D, Pi } from '@/mobile/formB/parts';
import { formatWibFull } from '@/lib/format';
import { durText } from './logic/samples';
import type { LcMedia } from './lcStore';

export const LI = {
  wifiOff: 'M1 1l22 22M16.7 11.1A10.9 10.9 0 0 1 19 12.5M5 12.5a10.9 10.9 0 0 1 5.2-2.6M10.7 5.1A16 16 0 0 1 22.6 9M1.4 9a16 16 0 0 1 4.4-2.7M8.5 16.1a6 6 0 0 1 7 0M12 20h.01',
  play: 'M8 5v14l11-7z',
  flash: 'M13 2 3 14h9l-1 8 10-12h-9z',
  gallery: 'M4 4h16v16H4zM4 15l4-4 5 5M14 14l2-2 4 4M15 8.5a1.5 1.5 0 1 1 0 .01',
  flip: 'M3 12a9 9 0 0 1 15-6.7L21 8M21 3v5h-5M21 12a9 9 0 0 1-15 6.7L3 16M3 21v-5h5',
  download: 'M12 4v11M7 10l5 5 5-5M5 19h14',
  camOff: 'M1 1l22 22M21 21H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h3m3-3h6l2 3h4a2 2 0 0 1 2 2v9.3M15 13a3 3 0 1 1-4.2-4.2',
  edit: 'M12 20h9M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4z',
} as const;

const label = (m: LcMedia, idx: number) => (m.kind === 'video' ? (m.durationSec ? `Video ${durText(m.durationSec)}` : 'Video') : `Foto ${idx}`);

export function thumbAria(m: LcMedia, idx: number): string {
  const p = Math.round(m.up.progress);
  switch (m.up.status) {
    case 'mengompres': return `${label(m, idx)}, dikompres ${p}%`;
    case 'mengunggah': return `${label(m, idx)}, mengunggah ${p}%`;
    case 'menunggu-sinyal': return `${label(m, idx)}, menunggu sinyal`;
    case 'gagal': return `${label(m, idx)} gagal diunggah. Ketuk untuk coba lagi`;
    case 'terlalu-besar': return `${label(m, idx)} lebih dari 10 MB setelah dikompres, tidak diunggah`;
    case 'selesai': return `${label(m, idx)}, terunggah`;
  }
}

/** Thumbnail media (board LC1, LC1c, LC1g, LC1w, LC1x). */
export function Thumb({ m, idx, onTap, size, style, plain }: { m: LcMedia; idx: number; onTap?: () => void; size?: number; style?: CSSProperties; plain?: boolean }) {
  const st = m.up.status;
  const bad = st === 'gagal' || st === 'terlalu-besar';
  const busy = st === 'mengompres' || st === 'mengunggah';
  const s: CSSProperties = { ...(size ? { width: size, height: size } : {}), ...(bad && !plain ? { boxShadow: '0 0 0 2px var(--action-danger)' } : {}), ...style };
  return (
    <button type="button" className={`th ${m.tone}`} style={s} aria-label={thumbAria(m, idx)} onClick={onTap}>
      {m.kind === 'foto' && <img src={m.url ?? demoPhoto(m.name)} alt="" />}
      {!plain && busy && (
        <span className="rg">
          <i style={{ background: `conic-gradient(var(--action) 0 ${Math.round(m.up.progress)}%,rgba(255,255,255,.3) 0)` }}></i>
        </span>
      )}
      {!plain && st === 'menunggu-sinyal' && (
        <span style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'rgba(0,0,0,.45)' }}>
          <span style={{ width: 24, height: 24, borderRadius: 12, background: 'rgba(255,255,255,.9)', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', color: 'var(--ink)' }}>
            <Pi d={LI.wifiOff} size={14} />
          </span>
        </span>
      )}
      {!plain && st === 'gagal' && (
        <span style={{ position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 2, background: 'rgba(0,0,0,.55)', fontSize: 10, fontWeight: 700 }}>
          <span style={{ width: 24, height: 24, borderRadius: 12, background: 'var(--action-danger)', display: 'inline-flex', alignItems: 'center', justifyContent: 'center' }}>
            <Pi d={D.retry} size={13} />
          </span>
          Gagal
        </span>
      )}
      {!plain && st === 'terlalu-besar' && (
        <span style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'rgba(0,0,0,.55)' }}>
          <span style={{ width: 24, height: 24, borderRadius: 12, background: 'var(--action-danger)', display: 'inline-flex', alignItems: 'center', justifyContent: 'center' }}>
            <Pi d={D.warn} size={13} />
          </span>
        </span>
      )}
      {!plain && st === 'selesai' && (
        <span className="x" aria-hidden="true"><Pi d={D.close} size={10} /></span>
      )}
      {m.kind === 'video' && (
        <span className="du"><Pi d={LI.play} size={10} />{m.durationSec ? durText(m.durationSec) : null}</span>
      )}
    </button>
  );
}

const sizeText = (mb: number) => `${mb.toFixed(1).replace('.', ',')} MB`;

/** Penampil media (LC1p; video yang tidak bisa diputar = LC1u). Geser kiri/kanan atau ketuk thumbnail untuk berpindah. */
export function MediaViewer({ media, start, onClose, onDelete }: { media: LcMedia[]; start: number; onClose: () => void; onDelete: (id: string) => void }) {
  const [i, setI] = useState(Math.min(start, media.length - 1));
  // video yang gagal diputar browser ini (onError) → pesan LC1u
  const [bad, setBad] = useState<Record<string, boolean>>({});
  const x0 = useRef<number | null>(null);
  const m = media[i];
  if (!m) return null;
  // video contoh prototype tidak punya file; file sungguhan dicoba diputar dan baru dianggap gagal bila browser menolak
  const playable = m.kind === 'video' && !!m.url && !bad[m.id];
  const meta =
    m.kind === 'video'
      ? `${sizeText(m.sizeMb)}${m.durationSec ? ` · ${durText(m.durationSec)}` : ''}`
      : sizeText(m.sizeMb) + (m.takenAt ? ` · diambil ${formatWibFull(m.takenAt)}` : '');
  return (
    <div
      className="cam" role="dialog" aria-modal="true" aria-label={`Lihat ${m.kind === 'video' ? 'video' : 'foto'} ${m.name}`}
      style={{ background: '#000', position: 'fixed', inset: 0, zIndex: 60 }}
      onPointerDown={(e) => { x0.current = e.clientX; }}
      onPointerUp={(e) => {
        if (x0.current == null) return;
        const dx = e.clientX - x0.current;
        x0.current = null;
        if (dx < -50 && i < media.length - 1) setI(i + 1);
        if (dx > 50 && i > 0) setI(i - 1);
      }}
    >
      <div className="ctop" style={{ background: 'none' }}>
        <button type="button" className="cib" aria-label="Kembali ke kamera" onClick={onClose}><Pi d={D.back} size={20} /></button>
        <span className="sp" style={{ textAlign: 'center', fontWeight: 600, fontSize: 14 }}>{i + 1} dari {media.length}</span>
        <button
          type="button" className="cib" aria-label={`Hapus ${m.name}`}
          onClick={() => {
            onDelete(m.id);
            if (media.length <= 1) onClose();
            else setI(Math.max(0, i - (i === media.length - 1 ? 1 : 0)));
          }}
        >
          <Pi d={D.trash} size={20} />
        </button>
      </div>
      {m.kind === 'video' && !playable ? (
        <div className="viewer-img" role="status" style={{ flexDirection: 'column', gap: 10, textAlign: 'center', padding: '0 32px' }}>
          <span style={{ width: 64, height: 64, borderRadius: 32, background: 'rgba(255,255,255,.12)', display: 'inline-flex', alignItems: 'center', justifyContent: 'center' }}>
            <Pi d={LI.play} size={28} />
          </span>
          <b style={{ fontSize: 16, lineHeight: '22px' }}>Video tidak bisa diputar di browser ini.</b>
          <span style={{ fontSize: 13, lineHeight: '18px', color: 'rgba(255,255,255,.75)' }}>Unduh untuk memutar di aplikasi pemutar video.</span>
          {m.url ? (
            <a className="p-btn p-btn-primary" style={{ minHeight: 44, marginTop: 4 }} href={m.url} download={m.name}><Pi d={LI.download} />Unduh video</a>
          ) : (
            <button type="button" className="p-btn p-btn-primary" style={{ minHeight: 44, marginTop: 4 }} title="Video contoh prototype tidak punya file"><Pi d={LI.download} />Unduh video</button>
          )}
        </div>
      ) : (
        <div className="viewer-img" role="img" aria-label={`${m.kind === 'video' ? 'Video' : 'Foto'} ${m.name.replace(/\.\w+$/, '')}`}>
          {m.kind === 'video' ? <video key={m.id} src={m.url} controls playsInline onError={() => setBad((x) => ({ ...x, [m.id]: true }))} /> : m.url || m.kind === 'foto' ? <img src={m.url ?? demoPhoto(m.name)} alt="" /> : <span className={`th ${m.tone}`} style={{ width: '100%', height: '100%', borderRadius: 0, boxShadow: 'none' }}></span>}
        </div>
      )}
      <div className="cbot" style={{ gap: 12 }}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
          <b style={{ fontSize: 14 }}>{m.name}</b>
          <span style={{ fontSize: 12, color: 'rgba(255,255,255,.75)' }}>{meta}</span>
        </div>
        <div className="strip">
          {media.map((x, k) => (
            <Thumb key={x.id} m={x} idx={k + 1} plain size={48} style={{ boxShadow: k === i ? '0 0 0 2px var(--action)' : 'none', opacity: k === i ? 1 : 0.6 }} onTap={() => setI(k)} />
          ))}
        </div>
      </div>
    </div>
  );
}

/** LC1k · "Tinggalkan laporan ini?" (FR-INS-191). */
export function LeaveSheet({ nMedia, hasStory, onSave, onLeave, onStay }: { nMedia: number; hasStory: boolean; onSave: () => void; onLeave: () => void; onStay: () => void }) {
  const w = [nMedia > 0 ? `${nMedia} foto/video` : '', hasStory ? 'cerita' : ''].filter(Boolean).join(' dan ');
  const what = w.charAt(0).toUpperCase() + w.slice(1);
  return (
    <>
      <div className="scrim" onClick={onStay}></div>
      <div className="sheet" role="dialog" aria-modal="true" aria-labelledby="tl-t" style={{ color: 'var(--ink)' }}>
        <div className="grab" aria-hidden="true"></div>
        <div className="sb" style={{ gap: 6, fontSize: 14, lineHeight: '20px' }}>
          <b id="tl-t" style={{ fontSize: 17, lineHeight: '24px' }}>Tinggalkan laporan ini?</b>
          <span style={{ color: 'var(--ink-subtle)' }}>{what} yang belum disimpan akan dibuang. Simpan sebagai draf untuk dilanjutkan nanti.</span>
        </div>
        <div className="sf">
          <button type="button" className="p-btn p-btn-primary" style={{ minHeight: 48, justifyContent: 'center' }} onClick={onSave}>Simpan draf</button>
          <button type="button" className="p-btn p-btn-secondary" style={{ minHeight: 48, justifyContent: 'center', color: 'var(--error-ink)' }} onClick={onLeave}>Keluar tanpa menyimpan</button>
          <button type="button" className="p-btn p-btn-secondary" style={{ minHeight: 48, justifyContent: 'center' }} onClick={onStay}>Tetap di sini</button>
        </div>
      </div>
    </>
  );
}
