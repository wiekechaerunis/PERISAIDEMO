// Lampiran berbasis media Lapor cepat untuk langkah 3 form (mobile LC5, desktop LC8) dan Ringkasan (LC3, LC3g):
// video diterima, foto/video dikompres dan diunggah dengan status, Tag caution hasil cek metadata (FR-INS-164, 170, 175).
import { useEffect, useState } from 'react';
import { extLabel } from '@/features/insiden/logic/attachments';
import { useDraftStore, type ReportDraft } from '@/features/insiden/logic/draft';
import { D, Pi } from '@/mobile/formB/parts';
import { LC_CONFIG } from './logic/config';
import { adaPeringatan, cekFoto, pesanPelapor, tagOf, type CekFotoResult } from './logic/cekFoto';
import { acceptFromGallery } from './logic/limits';
import { blocksSubmit, statusText } from './logic/upload';
import { durText } from './logic/samples';
import { useLcStore, type LcMedia } from './lcStore';
import { itemsFromFiles, type Rejected } from './media';

/** Waktu dan titik kejadian dari draf untuk cek metadata. */
export const kejadianOf = (d: Pick<ReportDraft, 'date' | 'time' | 'lat' | 'lng'>) => ({
  waktu: d.date && d.time ? `${d.date}T${d.time}:00` : null,
  titik: d.lat != null && d.lng != null ? { lat: d.lat, lng: d.lng } : null,
});

/** Hasil cek semua media; dihitung ulang setiap Waktu kejadian atau titik berubah (FR-INS-164). */
export function useCekMedia(): Map<string, CekFotoResult> {
  const media = useLcStore((s) => s.media);
  const { date, time, lat, lng } = useDraftStore((s) => s.draft);
  const k = kejadianOf({ date, time, lat, lng });
  return new Map(media.map((m) => [m.id, cekFoto(m, k.waktu, k.titik, LC_CONFIG)]));
}

export function useLcAttachments() {
  const media = useLcStore((s) => s.media);
  const add = useLcStore((s) => s.add);
  const [rejected, setRejected] = useState<(Rejected & { id: string })[]>([]);
  const cek = useCekMedia();
  useEffect(() => {
    useLcStore.getState().hydrateFromDraft();
  }, []);
  const addFiles = async (list: FileList | null) => {
    const files = Array.from(list ?? []);
    if (!files.length) return;
    const { items, rejected: bad } = await itemsFromFiles(files);
    const { accepted, toast } = acceptFromGallery(useLcStore.getState().media, items);
    add(accepted.map((i) => items[i]));
    const over = items.filter((_, i) => !accepted.includes(i)).map((x) => ({ name: x.name, reason: toast ?? `Maks. ${LC_CONFIG.maxFiles} file.` }));
    const all = [...bad, ...over].map((r, i) => ({ ...r, id: `${Date.now()}-${i}` }));
    if (all.length) setRejected((r) => [...r, ...all]);
  };
  const warned = media.filter((m) => adaPeringatan(cek.get(m.id)!)).length;
  const blocking = media.filter((m) => blocksSubmit(m.up.status));
  return { media, cek, rejected, addFiles, removeRejected: (id: string) => setRejected((r) => r.filter((x) => x.id !== id)), warned, blocking };
}

const mb = (x: number) => `${x.toFixed(1).replace('.', ',')} MB`;
const extOf = (m: LcMedia) => (m.kind === 'video' && m.up.status === 'selesai' && !/\.mp4$/i.test(m.name) ? 'MP4' : extLabel(m.name) || (m.kind === 'video' ? 'MP4' : 'JPG'));

/** Peringatan metadata di kartu lampiran (pelapor): Tag caution + kalimat V-1. */
export function CekTags({ r, short }: { r: CekFotoResult; short?: boolean }) {
  if (!adaPeringatan(r)) return null;
  const tags = tagOf(r);
  const msgs = pesanPelapor(r);
  return (
    <>
      {tags.map((t, i) => (
        <span key={t} style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
          <span className="p-tag t-caution" style={{ alignSelf: 'flex-start', height: 22, fontSize: 12, marginTop: 2 }}><Pi d={D.warn} size={12} />{t}</span>
          <span className="p-cap" style={{ color: 'var(--caution-ink)' }}>{short ? msgs[i].replace(/^Waktu foto tidak sesuai: d/, 'D').replace(/^Lokasi foto /, '') : msgs[i]}</span>
        </span>
      ))}
    </>
  );
}

/** Satu baris file (p-file) dengan status unggah, peringatan, keterangan, dan aksi. */
export function LcFileRow({ m, r, onMenu, caption = true }: { m: LcMedia; r: CekFotoResult; onMenu?: () => void; caption?: boolean }) {
  const setCaption = useLcStore((s) => s.setCaption);
  const remove = useLcStore((s) => s.remove);
  const retry = useLcStore((s) => s.retry);
  const st = m.up.status;
  const err = st === 'terlalu-besar' || st === 'gagal';
  const meta = st === 'selesai' ? `${mb(m.sizeMb)}${m.kind === 'video' && m.durationSec ? ` · ${durText(m.durationSec)}` : ''} · Terunggah` : st === 'terlalu-besar' ? '' : statusText(m.up);
  return (
    <div className={'p-file' + (err ? ' err' : '')}>
      <span className="fi">{extOf(m)}</span>
      <div className="grow">
        <b style={{ minWidth: 0, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{m.name}</b>
        {st === 'terlalu-besar' ? (
          <span className="p-cap" role="alert" style={{ color: 'var(--error-ink)' }}>Lebih dari 10 MB setelah dikompres. Pendekkan atau rekam ulang.</span>
        ) : st === 'gagal' ? (
          <>
            <span className="p-cap" style={{ color: 'var(--error-ink)' }}>Gagal diunggah</span>
            <span style={{ display: 'flex', gap: 8, marginTop: 2 }}>
              <button type="button" className="p-btn p-btn-secondary p-btn-sm" style={{ minHeight: 36 }} onClick={() => retry(m.id)}><Pi d={D.retry} size={14} />Coba lagi</button>
              <button type="button" className="p-btn p-btn-secondary p-btn-sm" style={{ minHeight: 36 }} onClick={() => remove(m.id)}><Pi d={D.trash} size={14} />Hapus</button>
            </span>
          </>
        ) : (
          <span className="p-cap">{meta}</span>
        )}
        {(st === 'mengompres' || st === 'mengunggah') && (
          <span role="progressbar" aria-valuenow={Math.round(m.up.progress)} aria-valuemin={0} aria-valuemax={100} aria-label={st === 'mengompres' ? 'Mengompres video' : 'Mengunggah'} style={{ display: 'block', height: 4, borderRadius: 2, background: 'var(--border-subtle)', overflow: 'hidden' }}>
            <i style={{ display: 'block', width: `${Math.round(m.up.progress)}%`, height: '100%', background: 'var(--action-line)' }}></i>
          </span>
        )}
        <CekTags r={r} short />
        {caption && !err && (
          <span className="p-input" style={{ height: 36, minHeight: 36 }}>
            <input className="rb-in" style={{ flex: 1 }} maxLength={200} aria-label={`Keterangan ${m.name}`} placeholder="Keterangan · opsional" value={m.caption} onChange={(e) => setCaption(m.id, e.target.value)} />
          </span>
        )}
      </div>
      {st === 'mengompres' ? (
        <button type="button" className="p-ibtn ghost" style={{ width: 44, height: 44 }} aria-label="Batalkan" onClick={() => remove(m.id)}><Pi d={D.close} /></button>
      ) : err ? (
        st === 'terlalu-besar' && <button type="button" className="p-ibtn ghost" style={{ width: 44, height: 44 }} aria-label="Hapus" onClick={() => remove(m.id)}><Pi d={D.close} /></button>
      ) : (
        onMenu && <button type="button" className="p-ibtn ghost" style={{ width: 44, height: 44 }} aria-label="Aksi lampiran" aria-haspopup="menu" onClick={onMenu}><Pi d={D.more} /></button>
      )}
    </div>
  );
}

/** Teks bantu batas lampiran (teks dari brief INS-08; board LC5/LC8 memecahnya jadi dua blok, lihat ASSUMPTIONS.md). */
export const LC_HELP = 'Maks. 10 file, 10 MB per file setelah dikompres. Foto dikompres otomatis. Maks. 3 video.';
