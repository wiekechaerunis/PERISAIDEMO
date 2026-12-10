// Board: I13b (Form laporan · Lampiran), versi INS-08 LC8 (I13b varian ins08): video diterima, foto/video dikompres dan diunggah
// dengan status, peringatan waktu/lokasi foto dari metadata (FR-INS-164, 170, 174, 175). Panel AI = Asisten PERISAI yang tidak
// membaca isi gambar (FR-INS-196): hanya memeriksa file (siap, ditolak, ditandai cek metadata) dan menanyakan keterangan kosong.
import { demoNow } from '@/services/mock/clock';
import { useDraftStore } from '../logic/draft';
import { useMemo, useRef, useState } from 'react';
import { Icon } from '@/components/ui/Icon';

import { ReportFormShell } from '../components/ReportFormShell';
import { AiMsg, CopilotFrame, MeMsg, QuickReplies } from '../copilot/parts';
import { extLabel } from '../logic/attachments';
import { stepsOf, STEP_ROUTES } from '../logic/steps';
import { saveDraftNow } from '../logic/draftSave';
import { LcFileRow, useLcAttachments } from '../lapor-cepat/attachments';
import { MediaViewer } from '../lapor-cepat/components';
import { useLcStore } from '../lapor-cepat/lcStore';

const hhmm = () => demoNow().slice(11, 16);
const BTN_ICO = { width: 36, height: 36 } as const;
/** Chip "Ini foto apa?" (FR-INS-196 butir 3). */
const CAP_CHIPS = ['Kondisi setelah kejadian', 'Barang bukti', 'Lokasi sekitar', 'Lainnya'];

/** Saran foto Asisten di langkah Lampiran (mock deterministik per kategori/dampak). */
function photoHint(d: { category: string | null; securityImpact: string; story: string; title: string }): string | null {
  const t = [d.category, d.securityImpact, d.story, d.title].join(' ').toLowerCase();
  if (/kabel|panel|pompa/.test(t) && /curi|potong|hilang/.test(t)) return 'Belum ada foto titik kabel terpotong atau panel. Bila ada, tambahkan supaya pemeriksa bisa melihat kerusakannya.';
  if (/pencurian|curi|hilang/.test(t)) return 'Belum ada foto lokasi aset yang hilang. Bila ada, tambahkan supaya pemeriksa bisa melihat kondisinya.';
  if (/trespass|penyusup|masuk tanpa izin|pagar|akses/.test(t)) return 'Belum ada foto akses masuk atau pagar. Bila ada, tambahkan supaya pemeriksa bisa melihat titik masuk.';
  return null;
}

export function ReportStep3Page() {
  const { media, cek, rejected, addFiles, removeRejected, warned } = useLcAttachments();
  const remove = useLcStore((s) => s.remove);
  const setCaption = useLcStore((s) => s.setCaption);
  const inputRef = useRef<HTMLInputElement>(null);
  const [over, setOver] = useState(false);
  const [saved, setSaved] = useState(false);
  const [viewer, setViewer] = useState<number | null>(null);
  const [capAns, setCapAns] = useState<string | null>(null);
  const time = useMemo(hhmm, []);
  const draft = useDraftStore((s) => s.draft);

  const pick = () => inputRef.current?.click();
  const ready = media.filter((m) => m.up.status === 'selesai');
  const tooBig = media.filter((m) => m.up.status === 'terlalu-besar');
  const noCaption = media.filter((m) => !m.caption && m.up.status !== 'terlalu-besar');
  const total = media.length + rejected.length;

  const main = (
    <section className="p-card in-sec">
      <h2 className="in-h">
        Lampiran <span style={{ fontWeight: 500, fontSize: 13, color: 'var(--ink-muted)' }}>· opsional</span>
      </h2>
      <p className="in-sub">Foto, video, atau dokumen dari lokasi membantu Pejabat Berwenang memeriksa lebih cepat.</p>
      <input
        ref={inputRef} type="file" multiple accept="image/*,video/*,application/pdf" className="rb-hide" aria-label="Pilih file lampiran" data-testid="file-input"
        onChange={(e) => {
          void addFiles(e.target.files);
          e.target.value = '';
        }}
      />
      <div
        className={'p-drop' + (over ? ' over' : '')}
        onDragOver={(e) => { e.preventDefault(); setOver(true); }}
        onDragLeave={() => setOver(false)}
        onDrop={(e) => { e.preventDefault(); setOver(false); void addFiles(e.dataTransfer.files); }}
      >
        <span className="di"><Icon name="upload" size={22} /></span>
        <b>Seret file ke sini atau pilih file</b>
        <span className="p-cap"><b>Foto &amp; dokumen</b> · maks. 10 MB per file, foto dikompres otomatis · JPG, PNG, HEIC, PDF</span>
        <span className="p-cap"><b>Video</b> · maks. 3 video, 10 MB setelah dikompres · dikompres otomatis ke MP4</span>
        <span style={{ display: 'flex', gap: 8, marginTop: 6 }}>
          <button type="button" className="p-btn p-btn-secondary p-btn-sm" onClick={pick}>Pilih file</button>
        </span>
      </div>
      {total > 0 && (
        <span className="p-lbl" style={{ marginTop: 4 }}>
          {media.length} dari 10 file{rejected.length > 0 ? ` · ${rejected.length} perlu diganti` : ''}
        </span>
      )}
      {total > 0 && (
        <div className="p-files">
          {media.map((m, i) => (
            <div key={m.id} style={{ display: 'flex', alignItems: 'flex-start', gap: 4 }}>
              <div style={{ flex: 1, minWidth: 0 }}><LcFileRow m={m} r={cek.get(m.id)!} /></div>
              {m.up.status === 'selesai' && (
                <>
                  <button type="button" className="p-ibtn ghost" style={BTN_ICO} aria-label={m.kind === 'video' ? 'Putar video' : 'Pratinjau'} onClick={() => setViewer(i)}>
                    <Icon name="eye" size={16} />
                  </button>
                  <button type="button" className="p-ibtn ghost" style={BTN_ICO} aria-label="Hapus file" onClick={() => remove(m.id)}>
                    <Icon name="trash" size={16} />
                  </button>
                </>
              )}
            </div>
          ))}
          {rejected.map((r) => (
            <div className="p-file" style={{ alignItems: 'flex-start', boxShadow: 'inset 3px 0 0 var(--error-ink)' }} key={r.id}>
              <span className="fi">{extLabel(r.name)}</span>
              <div className="grow" style={{ gap: 4 }}>
                <b>{r.name}</b>
                <span className="p-help err" style={{ color: 'var(--error-ink)', fontSize: 12 }} role="alert">
                  <Icon name="warn" size={14} />
                  {r.reason}
                </span>
              </div>
              <button type="button" className="p-ibtn ghost" style={BTN_ICO} aria-label="Hapus file" onClick={() => removeRejected(r.id)}>
                <Icon name="trash" size={16} />
              </button>
            </div>
          ))}
        </div>
      )}
      {total === 0 && <span className="p-cap">Belum ada lampiran. Lampiran tidak wajib; Anda tetap bisa lanjut ke Ringkasan.</span>}
    </section>
  );

  const aside = (
    <>
      <CopilotFrame name="Asisten PERISAI" status="Memeriksa lampiran" note="Membaca teks dan data foto, bukan isi gambar">
        <div className="cp-th" role="log" aria-live="polite">
          <AiMsg time={time}>
            Lanjut ke <b>Lampiran</b>. Saya periksa file Anda:
            <ul className="cp-chk">
              {ready.length > 0 && (
                <li><span className="ok"><Icon name="check" size={13} /></span>{ready.length} file siap dipakai</li>
              )}
              {media.length === 0 && rejected.length === 0 && (
                <li><span className="ok"><Icon name="check" size={13} /></span>Belum ada file. Lampiran boleh dikosongkan.</li>
              )}
              {tooBig.map((m) => (
                <li className="w" key={m.id}>
                  <span className="wr"><Icon name="warn" size={12} /></span>
                  <span><b>{m.name}</b> lebih dari 10 MB setelah dikompres, jadi tidak diunggah. Pendekkan atau rekam ulang.</span>
                </li>
              ))}
              {rejected.map((r) => (
                <li className="w" key={r.id}>
                  <span className="wr"><Icon name="warn" size={12} /></span>
                  <span><b>{r.name}</b>: {r.reason}</span>
                </li>
              ))}
              {warned > 0 && (
                <li className="w">
                  <span className="wr"><Icon name="warn" size={12} /></span>
                  <span>{warned} foto akan ditandai untuk pemeriksa karena waktu atau lokasinya berbeda dari laporan. Boleh dibiarkan, diganti, atau dijelaskan di keterangan.</span>
                </li>
              )}
            </ul>
          </AiMsg>
          {noCaption.length > 0 && (
            <AiMsg>
              Keterangan foto belum diisi untuk {noCaption.length} file. Boleh dilewati. Bila ada, tulis singkat foto atau video itu tentang apa supaya pemeriksa lebih mudah memahami. Ini foto apa?
              {!capAns && (
                <QuickReplies
                  items={CAP_CHIPS.map((c) => ({
                    label: c,
                    onClick: () => {
                      setCapAns(c);
                      // pemicunya keterangan kosong, bukan penilaian isi gambar; isi bisa diubah di kartu file
                      if (c !== 'Lainnya') noCaption.forEach((m) => setCaption(m.id, c));
                    },
                  }))}
                />
              )}
            </AiMsg>
          )}
          {capAns && <MeMsg>{capAns}</MeMsg>}
          {/* gladi 3 Des C3: saran foto mengikuti kategori dan dampak; tanpa aturan yang cocok tidak ditampilkan */}
          {photoHint(draft) && <AiMsg>{photoHint(draft)}</AiMsg>}
        </div>
        <div className="cp-cm">
          <div className="in">Ketik ceritamu di sini…</div>
          <button type="button" className="ib" aria-label="Lampirkan foto atau video" onClick={pick}><Icon name="attach" size={16} /></button>
          <button type="button" className="ib send" aria-label="Kirim"><Icon name="send" size={16} /></button>
        </div>
      </CopilotFrame>
      {saved && (
        <div className="in-toastpos rb-toast">
          <div className="p-toast" role="status">
            <span className="ti"><Icon name="check" size={12} /></span>
            <span className="msg">Draf disimpan.</span>
            <button type="button" className="p-ibtn ghost" style={{ width: 28, height: 28 }} aria-label="Tutup notifikasi" onClick={() => setSaved(false)}>
              <Icon name="close" size={15} />
            </button>
          </div>
        </div>
      )}
      {viewer !== null && (
        <div className="lc" style={{ minHeight: 0 }}>
          <MediaViewer media={media} start={viewer} onClose={() => setViewer(null)} onDelete={remove} />
        </div>
      )}
    </>
  );

  return (
    <ReportFormShell
      step={3}
      steps={stepsOf('insiden')}
      main={main}
      aside={aside}
      back={{ label: 'Sebelumnya', to: STEP_ROUTES.kejadian }}
      actions={[
        { label: 'Simpan draf', onClick: () => { saveDraftNow(); setSaved(true); } },
        { label: 'Berikutnya', to: STEP_ROUTES.ringkasan, variant: 'primary' },
      ]}
    />
  );
}
