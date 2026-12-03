import type { IncidentDetail } from '@/services/types';
import { FileRows } from '@/components/ui/FileViewer';
import { Ic } from './Ic';

/** Kartu Lampiran (I15, I32, V14). `locked` = teks "Terkunci sampai diverifikasi" (PA-13, B-20) (hanya Pelapor, sebelum pemeriksaan). */
export function AttachmentsCard({ files, locked }: { files: IncidentDetail['attachments']; locked?: boolean }) {
  return (
    <section className="p-card">
      <div className="lk-card-head" style={{ marginBottom: 12 }}>
        <h2 className="p-h2">Lampiran · {files.length} file</h2>
        {locked && (
          <span className="lk-lock" style={{ fontSize: 12 }}>
            <Ic d="lock" size={14} />
            Terkunci sampai diverifikasi
          </span>
        )}
      </div>
      {/* D12 (gladi 3 Des D): lampiran bisa dipratinjau lewat FileViewer */}
      <FileRows files={files} label="Lampiran" />
    </section>
  );
}
