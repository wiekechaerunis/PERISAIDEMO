// Catatan progres sebagai timeline (TLJ-01 D-07; board T14N/PgKartu/T17): nama, waktu, isi, lalu tiap foto progres sebagai baris
// "JPG nama-file 1,4 MB [mata]" yang membuka pratinjau. Terbaru di atas.
// Pola sama di PIC, pemeriksa, Detail Selesai/Dibatalkan, desktop dan mobile. Tidak tampil untuk SKK (FR-TL-16).
import { useState } from 'react';
import type { TimelineEntry } from '@/services/types';
import { formatWibFull } from '@/lib/format';
import { FileViewer, type ViewFile } from '@/components/ui/FileViewer';

const EYE = 'M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12zM12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6z';
const size = (kb: number) => (kb >= 1024 ? `${(kb / 1024).toFixed(1).replace('.', ',')} MB` : `${kb} KB`);

export function ProgressNotes({ notes, label = 'Catatan progres' }: { notes: TimelineEntry[]; label?: string }) {
  const [view, setView] = useState<{ files: ViewFile[]; start: number } | null>(null);
  if (notes.length === 0) return <p className="p-cap" style={{ margin: 0 }}>Belum ada catatan progres.</p>;
  return (
    <>
      <ol className="p-tl in-kr" aria-label={label}>
        {notes.map((n, k) => {
          const files: ViewFile[] = Array.from({ length: n.photos ?? 0 }, (_, i) => ({ name: `foto-progres-${n.at.slice(5, 10)}-${i + 1}.jpg`, sizeKb: 1400, at: n.at, by: n.by }));
          return (
            <li key={n.at + n.text + k}>
              <span className={'nd' + (k === 0 ? ' now' : '')} aria-hidden="true"></span>
              <div style={{ minWidth: 0, flex: 1 }}>
                <div className="hd"><b>{n.by}</b></div>
                <div className="tm">{formatWibFull(n.at)}</div>
                <div className="body">{n.text}</div>
                {files.map((f, i) => (
                  <button key={f.name} type="button" className="tl-photo" aria-label={`Pratinjau ${f.name}`} onClick={() => setView({ files, start: i })}>
                    <span className="p-mono">JPG</span><span className="n">{f.name}</span><span className="p-cap">{size(f.sizeKb)}</span>
                    <svg className="p-ic" viewBox="0 0 24 24" aria-hidden="true" style={{ width: 15, height: 15 }}><path d={EYE} /></svg>
                  </button>
                ))}
              </div>
            </li>
          );
        })}
      </ol>
      {view && <FileViewer files={view.files} start={view.start} onClose={() => setView(null)} />}
    </>
  );
}
