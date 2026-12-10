// Catatan progres sebagai timeline (TLJ-01 D-07): nama, waktu, isi, lalu foto progres sebagai tautan file. Terbaru di atas.
// Pola sama di PIC, pemeriksa, Detail Selesai/Dibatalkan, desktop dan mobile. Tidak tampil untuk SKK (FR-TL-16).
import type { TimelineEntry } from '@/services/types';
import { formatWibFull } from '@/lib/format';
import { FileRows } from '@/components/ui/FileViewer';

export function ProgressNotes({ notes, label = 'Catatan progres' }: { notes: TimelineEntry[]; label?: string }) {
  if (notes.length === 0) return <p className="p-cap" style={{ margin: 0 }}>Belum ada catatan progres.</p>;
  return (
    <ol className="p-tl in-kr" aria-label={label}>
      {notes.map((n, k) => (
        <li key={n.at + n.text + k}>
          <span className="nd" aria-hidden="true"></span>
          <div style={{ minWidth: 0, flex: 1 }}>
            <div className="hd"><b>{n.by}</b> <span className="tm">· {formatWibFull(n.at)}</span></div>
            <div className="body">{n.text}</div>
            {n.photos ? (
              <>
                <span className="p-cap">{n.photos} foto progres</span>
                <FileRows files={Array.from({ length: n.photos }, (_, i) => ({ name: `foto-progres-${n.at.slice(5, 10)}-${i + 1}.jpg`, sizeKb: 1400, at: n.at, by: n.by }))} label="Foto progres" />
              </>
            ) : null}
          </div>
        </li>
      ))}
    </ol>
  );
}
