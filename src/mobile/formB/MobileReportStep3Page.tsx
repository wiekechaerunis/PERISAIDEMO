// Board mobile: M4 (Lampiran), MA6 (bar AI), MS (gagal unggah: file ditolak), INS-08 LC5 (video, status unggah, peringatan
// waktu/lokasi foto). Lampiran memakai pipeline media Lapor cepat (lapor-cepat/attachments.tsx), sama dengan ReportStep3Page.
import { demoNow } from '@/services/mock/clock';
import { useRef, useState, type ChangeEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { formatWibFull } from '@/lib/format';

import { extLabel } from '@/features/insiden/logic/attachments';
import { LC_HELP, LcFileRow, useLcAttachments } from '@/features/insiden/lapor-cepat/attachments';
import { MediaViewer } from '@/features/insiden/lapor-cepat/components';
import { useLcStore } from '@/features/insiden/lapor-cepat/lcStore';
import { useDraftStore } from '@/features/insiden/logic/draft';
import { STEP_ROUTES } from '@/features/insiden/logic/steps';
import { MobileShell } from '../ui/MobileShell';
import { AiBar, D, MenuRow, Pi, Sheet, StepHead, useDraftMenu } from './parts';

export function MobileReportStep3Page() {
  const navigate = useNavigate();
  const resetDraft = useDraftStore((s) => s.resetDraft);
  const aiFilled = useDraftStore((s) => s.draft.aiFilled);
  const { media, cek, rejected, addFiles, removeRejected } = useLcAttachments();
  const remove = useLcStore((s) => s.remove);
  const [viewer, setViewer] = useState<number | null>(null);
  const camRef = useRef<HTMLInputElement>(null);
  const pickRef = useRef<HTMLInputElement>(null);
  const [fileMenu, setFileMenu] = useState<string | null>(null);

  const { actions, overlay } = useDraftMenu({
    savedAt: formatWibFull(demoNow()).slice(-9),
    onDelete: () => {
      resetDraft();
      navigate('/insiden');
    },
  });

  const onFiles = (e: ChangeEvent<HTMLInputElement>) => {
    void addFiles(e.target.files);
    e.target.value = '';
  };
  const captioned = media.filter((a) => aiFilled.includes('caption:' + a.id)).length;
  const target = media.find((a) => a.id === fileMenu);

  return (
    <MobileShell
      title="Laporan baru"
      backTo="/insiden"
      actions={actions}
      footer={
        <>
          <Link to={STEP_ROUTES.kejadian} className="p-btn p-btn-secondary" aria-label="Sebelumnya" style={{ width: 48, padding: 0, justifyContent: 'center' }}>
            <Pi d={D.prev} size={18} />
          </Link>
          <Link to={STEP_ROUTES.ringkasan} className="p-btn p-btn-primary" style={{ flex: 1, justifyContent: 'center' }}>Berikutnya</Link>
        </>
      }
      overlay={
        <>
          {overlay}
          {target && (
            <Sheet role="menu" label="Aksi lampiran" onClose={() => setFileMenu(null)}>
              <MenuRow icon={D.eye} title="Pratinjau" onClick={() => { setViewer(media.indexOf(target)); setFileMenu(null); }} />
              <MenuRow icon={D.trash} title="Hapus file" danger onClick={() => { remove(target.id); setFileMenu(null); }} />
              <div className="sf"><button type="button" className="p-btn p-btn-secondary" onClick={() => setFileMenu(null)}>Batal</button></div>
            </Sheet>
          )}
          {viewer !== null && (
            <div className="lc" style={{ minHeight: 0 }}>
              <MediaViewer media={media} start={viewer} onClose={() => setViewer(null)} onDelete={remove} />
            </div>
          )}
        </>
      }
    >
      <StepHead step={3} name="Lampiran" next="Berikutnya: Ringkasan" />
      {captioned > 0 && (
        <AiBar>
          <b>AI menyiapkan keterangan {captioned} foto</b>
          {rejected.length > 0 && ` · ${rejected.length} file perlu diganti`}
        </AiBar>
      )}
      <div className="sec">
        <div style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
          <h2>Lampiran <span style={{ fontWeight: 500, fontSize: 13, color: 'var(--ink-muted)' }}>· opsional</span></h2>
          <p className="p-cap" style={{ margin: 0, color: 'var(--ink-muted)' }}>Foto, video, atau dokumen dari lokasi membantu Pejabat Berwenang memverifikasi lebih cepat.</p>
        </div>
        <input ref={camRef} type="file" accept="image/*,video/*" capture="environment" hidden aria-label="Ambil foto atau video dengan kamera" data-testid="camera-input" onChange={onFiles} />
        <input ref={pickRef} type="file" multiple accept="image/*,video/*,application/pdf" hidden aria-label="Pilih file lampiran" data-testid="file-input" onChange={onFiles} />
        <div style={{ display: 'flex', gap: 8 }}>
          <button type="button" className="p-btn p-btn-secondary" style={{ flex: 1, minHeight: 44 }} onClick={() => camRef.current?.click()}>
            <Pi d={D.camera} />Ambil foto/video
          </button>
          <button type="button" className="p-btn p-btn-secondary" style={{ flex: 1, minHeight: 44 }} onClick={() => pickRef.current?.click()}>
            <Pi d={D.upload} />Pilih file
          </button>
        </div>
        <span className="p-help">{LC_HELP}</span>
        {media.length > 0 && <span className="p-lbl" style={{ marginTop: 4 }}>{media.length} dari 10 file</span>}
        {media.length + rejected.length > 0 && (
          <div className="p-files">
            {media.map((m) => (
              <LcFileRow key={m.id} m={m} r={cek.get(m.id)!} onMenu={() => setFileMenu(m.id)} />
            ))}
            {rejected.map((r) => (
              <div className="p-file err" key={r.id}>
                <span className="fi">{extLabel(r.name)}</span>
                <div className="grow">
                  <b>{r.name}</b>
                  <span className="p-cap" role="alert" style={{ color: 'var(--error-ink)' }}>{r.reason}</span>
                </div>
                <button type="button" className="p-ibtn ghost" style={{ width: 44, height: 44 }} aria-label="Hapus" onClick={() => removeRejected(r.id)}>
                  <Pi d={D.close} />
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </MobileShell>
  );
}
