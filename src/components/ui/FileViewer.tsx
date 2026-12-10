// Pratinjau berkas (keputusan D12; gladi 3 Des D): lightbox satu komponen untuk lampiran insiden, bukti tindak lanjut, bukti penutupan.
// Gambar: zoom 100–400 % + Reset; PDF: tampil di bingkai; DOCX/XLSX: tanpa pratinjau, tombol Unduh.
// Prototype: berkas yang diunggah saat demo disimpan sebagai object URL (fileUrls); berkas contoh seed tampil sebagai gambar contoh.
// Setelah muat ulang object URL hilang → "Pratinjau tidak tersedia di prototype setelah halaman dimuat ulang" (ASSUMPTIONS A161).
import { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { Icon } from './Icon';
import { fileUrl, wasUploaded } from '@/services/mock/fileUrls';

export interface ViewFile {
  name: string;
  sizeKb: number;
  caption?: string;
  /** waktu unggah (ISO lokal) */
  at?: string;
  /** pengunggah */
  by?: string;
}

const ext = (n: string) => (n.split('.').pop() ?? '').toLowerCase();
export const isImage = (n: string) => ['jpg', 'jpeg', 'png', 'heic', 'webp', 'gif'].includes(ext(n));
const isPdf = (n: string) => ext(n) === 'pdf';
const isVideo = (n: string) => ['mp4', 'mov', 'webm'].includes(ext(n));
/** Tambahan demo 11 Des: berkas contoh sungguhan (PDF, video) untuk bukti TL contoh di public/contoh/tl, supaya bisa dipratinjau. */
const SAMPLE_DOCS = new Set(['jadwal-patroli-drone-adr07.pdf', 'log-patroli-drone-20-22okt.pdf', 'rekaman-drone-21okt.mp4', 'absensi-pelatihan.pdf']);
const sampleDoc = (n: string): string | undefined => (SAMPLE_DOCS.has(n) ? `/contoh/tl/${n}` : undefined);
const ZOOMS = [100, 150, 200, 300, 400];

/**
 * Foto contoh untuk berkas seed/simulasi (tanpa file asli), dipilih dari kata di nama berkas (public/dummy-foto, dibuat AI,
 * ASSUMPTIONS A166). Nama yang tidak cocok tema mana pun mendapat salah satu foto umum lokasi, tetap sama untuk nama yang sama.
 */
// tiap tema bergilir di antara foto yang berkaitan (foto pertama = tema utama), supaya lampiran satu insiden tidak kembar
const PHOTO_RULES: [RegExp, string[]][] = [
  [/gembok/, ['gembok', 'panel']], [/panel/, ['panel', 'gembok', 'kabel']], [/kabel/, ['kabel', 'panel', 'pompa']],
  [/pagar|tambal/, ['pagar', 'patroli', 'jalan']], [/lampu|sorot/, ['lampu', 'gerbang']], [/cctv|rekaman|kamera/, ['cctv', 'gerbang']],
  [/gerbang|papan|tamu|kontak|pos-jaga/, ['gerbang', 'cctv', 'lampu', 'patroli']], [/patroli/, ['patroli', 'jalan']], [/genset/, ['genset', 'panel']],
  [/jalan|marka|jalur|akses/, ['jalan', 'pompa']], [/pompa|sumur/, ['pompa', 'umum', 'genset']],
];
const PHOTO_ROTATE = ['umum', 'pompa', 'panel', 'kabel', 'jalan', 'gerbang'];
export function demoPhoto(name: string): string {
  const n = name.toLowerCase();
  const set = PHOTO_RULES.find(([re]) => re.test(n))?.[1] ?? PHOTO_ROTATE;
  const h = [...n].reduce((a, c) => (a * 31 + c.charCodeAt(0)) % 9973, 7);
  // nomor urut di nama ("-1", "-2", "_0412") menentukan giliran; tanpa nomor memakai hash nama
  const k = Number(n.match(/(\d+)\.[a-z0-9]+$/)?.[1] ?? NaN);
  const i = Number.isFinite(k) ? (k - 1 + set.length) % set.length : h % set.length;
  return `/dummy-foto/${set[i]}.webp`;
}

/** Gambar contoh untuk berkas seed (tanpa file asli): foto contoh lokasi migas. */
export const sampleImage = (name: string): string => demoPhoto(name);

/** Cadangan bila foto contoh gagal dimuat: bidang abu dengan nama berkas. */
export function placeholderImage(name: string): string {
  const h = [...name].reduce((a, c) => (a * 31 + c.charCodeAt(0)) % 360, 7);
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 420"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="hsl(${h},18%,78%)"/><stop offset="1" stop-color="hsl(${(h + 40) % 360},14%,58%)"/></linearGradient></defs><rect width="640" height="420" fill="url(#g)"/><path d="M0 330 L170 220 L290 300 L420 190 L640 330 L640 420 L0 420Z" fill="rgba(0,0,0,.18)"/><circle cx="500" cy="110" r="38" fill="rgba(255,255,255,.55)"/><text x="24" y="398" font-family="sans-serif" font-size="18" fill="#fff">${name.replace(/[<&>]/g, '')} · contoh berkas demo</text></svg>`;
  return 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
}

export function FileViewer({ files, start, onClose }: { files: ViewFile[]; start: number; onClose: () => void }) {
  const [i, setI] = useState(Math.min(start, files.length - 1));
  const [zoom, setZoom] = useState(100);
  const f = files[i];
  useEffect(() => {
    const key = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
      if (e.key === 'ArrowRight') { setI((x) => Math.min(files.length - 1, x + 1)); setZoom(100); }
      if (e.key === 'ArrowLeft') { setI((x) => Math.max(0, x - 1)); setZoom(100); }
    };
    document.addEventListener('keydown', key);
    return () => document.removeEventListener('keydown', key);
  }, [files.length, onClose]);
  if (!f) return null;
  const url = fileUrl(f) ?? sampleDoc(f.name);
  const lost = !url && wasUploaded(f);
  const src = url ?? (isImage(f.name) && !lost ? sampleImage(f.name) : null);
  const step = (d: number) => setZoom((z) => ZOOMS[Math.max(0, Math.min(ZOOMS.length - 1, ZOOMS.indexOf(z) + d))]);
  return createPortal(
    <div className="fv" role="dialog" aria-modal="true" aria-label={`Pratinjau ${f.name}`}>
      <div className="fv-top">
        <div className="fv-ttl">
          <b title={f.name}>{f.name}</b>
          <span>{files.length > 1 ? `${i + 1} dari ${files.length} · ` : ''}{metaLine(f)}</span>
        </div>
        {isImage(f.name) && src && (
          <div className="fv-zoom" role="group" aria-label="Perbesar">
            <button type="button" aria-label="Perkecil" onClick={() => step(-1)} disabled={zoom === 100}>−</button>
            <span aria-live="polite">{zoom}%</span>
            <button type="button" aria-label="Perbesar" onClick={() => step(1)} disabled={zoom === 400}>+</button>
            <button type="button" onClick={() => setZoom(100)} disabled={zoom === 100}>Reset</button>
          </div>
        )}
        {url && <a className="fv-btn" href={url} download={f.name}>Unduh</a>}
        <button type="button" className="fv-btn" aria-label="Tutup pratinjau" onClick={onClose}><Icon name="close" size={16} /></button>
      </div>
      <div className="fv-body">
        {lost ? (
          <p className="fv-msg">Pratinjau tidak tersedia di prototype setelah halaman dimuat ulang.</p>
        ) : isImage(f.name) && src ? (
          <div className="fv-scroll"><img src={src} alt={f.caption || f.name} style={{ width: `${zoom}%`, maxWidth: zoom === 100 ? '100%' : 'none' }} /></div>
        ) : isPdf(f.name) && url ? (
          <iframe title={f.name} src={url} className="fv-pdf" />
        ) : isVideo(f.name) && url ? (
          <video src={url} className="fv-pdf" controls aria-label={f.name} style={{ background: '#000' }} />
        ) : (
          <p className="fv-msg">Tidak ada pratinjau untuk berkas {ext(f.name).toUpperCase() || 'ini'}.{url ? ' Unduh untuk membukanya.' : ' Berkas contoh demo tidak punya isi.'}</p>
        )}
        {files.length > 1 && (
          <>
            <button type="button" className="fv-nav l" aria-label="Berkas sebelumnya" disabled={i === 0} onClick={() => { setI(i - 1); setZoom(100); }}>‹</button>
            <button type="button" className="fv-nav r" aria-label="Berkas berikutnya" disabled={i === files.length - 1} onClick={() => { setI(i + 1); setZoom(100); }}>›</button>
          </>
        )}
      </div>
      {f.caption && <div className="fv-cap">{f.caption}</div>}
    </div>,
    document.body,
  );
}

const sizeTxt = (kb: number) => (kb >= 1024 ? `${(kb / 1024).toFixed(1).replace('.', ',')} MB` : `${kb} KB`);
const MON = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];
const when = (iso: string) => `${Number(iso.slice(8, 10))} ${MON[Number(iso.slice(5, 7)) - 1]} ${iso.slice(11, 16)}`;
/** "2,0 MB · 5 Des 09:12 · Rudi Hartono" */
export const metaLine = (f: ViewFile) => [sizeTxt(f.sizeKb), f.at ? when(f.at) : null, f.by ?? null].filter(Boolean).join(' · ');

/** Daftar berkas: thumbnail 40 px (gambar) atau label format, nama, baris kedua ukuran · waktu unggah · pengunggah, tombol Pratinjau. */
/** `download` (opsional, Detail tindak lanjut 11 Des): tombol Unduh per baris di samping Pratinjau. */
export function FileRows({ files, label = 'Berkas', extra, download }: { files: ViewFile[]; label?: string; extra?: (f: ViewFile) => React.ReactNode; download?: boolean }) {
  const [open, setOpen] = useState<number | null>(null);
  if (!files.length) return null;
  return (
    <>
      <ul className="fv-rows" aria-label={label}>
        {files.map((f, n) => {
          const url = fileUrl(f);
          const thumb = isImage(f.name) ? url ?? (wasUploaded(f) ? null : sampleImage(f.name)) : null;
          return (
            <li key={f.name + n} className="fv-row">
              <button type="button" className="fv-th" aria-label={`Pratinjau ${f.name}`} onClick={() => setOpen(n)}>
                {thumb ? <img src={thumb} alt="" /> : <span>{ext(f.name).toUpperCase().slice(0, 4) || 'FILE'}</span>}
              </button>
              <div className="fv-tx">
                <b title={f.name}>{f.name}</b>
                <span className="p-cap">{metaLine(f)}</span>
                {f.caption && <span className="p-cap" style={{ color: 'var(--ink-subtle)' }}>{f.caption}</span>}
              </div>
              {extra?.(f)}
              <button type="button" className="p-ibtn ghost" style={{ width: 28, height: 28 }} aria-label="Pratinjau" title="Pratinjau" onClick={() => setOpen(n)}>
                <svg className="p-ic" viewBox="0 0 24 24" aria-hidden="true" style={{ width: 15, height: 15 }}><path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12zM12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6z" /></svg>
              </button>
              {download && (() => {
                const href = url ?? sampleDoc(f.name) ?? (thumb || undefined);
                return (
                  <a className="p-ibtn ghost" style={{ width: 28, height: 28 }} aria-label={`Unduh ${f.name}`} title="Unduh" href={href} download={f.name} aria-disabled={!href || undefined}>
                    <svg className="p-ic" viewBox="0 0 24 24" aria-hidden="true" style={{ width: 15, height: 15 }}><path d="M12 4v11m0 0 4-4m-4 4-4-4M5 20h14" /></svg>
                  </a>
                );
              })()}
            </li>
          );
        })}
      </ul>
      {open !== null && <FileViewer files={files} start={open} onClose={() => setOpen(null)} />}
    </>
  );
}
