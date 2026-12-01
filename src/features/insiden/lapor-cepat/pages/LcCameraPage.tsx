// LC1 · Kamera Lapor cepat (FR-INS-181..183) dan state-nya: LC1b izin ditolak (?izin=ditolak), LC1c kompres, LC1g gagal,
// LC1k tinggalkan, LC1m batas 10 file, LC1p/LC1u penampil, LC1q galeri melebihi kuota, LC1r merekam, LC1v batas 3 video,
// LC1w menunggu sinyal, LC1x video > 10 MB. Kamera sungguhan (getUserMedia): ketuk = potret, tahan ≥ 0,5 dtk = rekam video.
// Tanpa kamera / browser tidak mendukung: viewfinder statis board dan foto contoh (prototype).
import { useEffect, useRef, useState, type ChangeEvent } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { demoNow } from '@/services/mock/clock';
import { useDraftStore } from '@/features/insiden/logic/draft';
import { saveDraftNow } from '@/features/insiden/logic/draftSave';
import { STEP_ROUTES } from '@/features/insiden/logic/steps';
import { D, Pi } from '@/mobile/formB/parts';
import { LC_CONFIG } from '../logic/config';
import { acceptFromGallery, cameraHint, canRecord, canShoot, counterText, MSG_MAKS_VIDEO } from '../logic/limits';
import { SHOT_ORDER, durText, sampleSet } from '../logic/samples';
import { useLcStore } from '../lcStore';
import { itemFromCapture, itemFromLiveVideo, itemFromRecording, itemFromSample, itemsFromFiles, nextImgName } from '../media';
import { useLiveCamera } from '../liveCamera';
import { LI, LeaveSheet, MediaViewer, Thumb } from '../components';
import { LC, LcGuard } from './LcGate';

let shotSeq = 0;

/** Sheet "Tinggalkan laporan ini?" bersama Kamera dan Cerita. */
export function useLeave() {
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);
  const n = useLcStore((s) => s.media.length);
  const story = useDraftStore((s) => s.draft.story);
  const request = () => (n > 0 || story.trim() ? setOpen(true) : navigate('/insiden'));
  const sheet = open && (
    <LeaveSheet
      nMedia={n} hasStory={!!story.trim()}
      onStay={() => setOpen(false)}
      onSave={() => {
        const no = saveDraftNow();
        useLcStore.getState().reset();
        navigate('/insiden', { state: { toast: no ? `Draf ${no} disimpan.` : 'Draf disimpan.' } });
      }}
      onLeave={() => {
        useLcStore.getState().reset();
        useDraftStore.getState().resetDraft();
        navigate('/insiden');
      }}
    />
  );
  return { request, sheet };
}

/** Pil status di atas viewfinder: merekam, kompres video, atau toast terakhir (hilang sendiri). */
export function useToastPill(): { text: string; tone?: 'ok' | 'err' } | null {
  const toast = useLcStore((s) => s.toast);
  const clear = useLcStore((s) => s.clearToast);
  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(clear, 3200);
    return () => clearTimeout(t);
  }, [toast, clear]);
  return toast;
}

export function LcCameraPage() {
  const [params] = useSearchParams();
  const media = useLcStore((s) => s.media);
  const add = useLcStore((s) => s.add);
  const remove = useLcStore((s) => s.remove);
  const retry = useLcStore((s) => s.retry);
  const showToast = useLcStore((s) => s.showToast);
  const toast = useToastPill();
  const { request, sheet } = useLeave();
  const [viewer, setViewer] = useState<number | null>(null);
  const [flash, setFlash] = useState<'otomatis' | 'nyala' | 'mati'>('otomatis');
  const [front, setFront] = useState(false);
  const [recSec, setRecSec] = useState<number | null>(null);
  const [denied, setDenied] = useState(params.get('izin') === 'ditolak');
  const pickRef = useRef<HTMLInputElement>(null);
  const press = useRef<{ t: ReturnType<typeof setTimeout> | null; recording: boolean; blocked: boolean; start: number }>({ t: null, recording: false, blocked: false, start: 0 });
  const tick = useRef<ReturnType<typeof setInterval> | null>(null);
  // Demo › Kamera contoh atau ?kamera=contoh: foto/video contoh bermetadata (tanpa kamera sungguhan)
  const sampleCam = useLcStore((s) => s.flags.sampleCam) || params.get('kamera') === 'contoh';
  const cam = useLiveCamera(front, !denied && !sampleCam);
  const live = !sampleCam && cam.state === 'live';
  useEffect(() => {
    if (cam.state === 'denied') setDenied(true);
  }, [cam.state]);
  const { setTorch } = cam;
  useEffect(() => {
    setTorch(flash === 'nyala');
  }, [flash, setTorch]);

  useEffect(() => {
    useLcStore.getState().hydrateFromDraft();
  }, []);
  useEffect(() => () => {
    if (tick.current) clearInterval(tick.current);
  }, []);

  const full = !canShoot(media);
  const counter = counterText(media);
  const compressing = media.find((m) => m.up.status === 'mengompres');

  const shoot = async () => {
    if (!canShoot(useLcStore.getState().media)) return;
    if (live) {
      const blob = await cam.capture();
      if (blob) add([itemFromCapture(blob)]);
      return;
    }
    const set = sampleSet(demoNow());
    const k = SHOT_ORDER[shotSeq % SHOT_ORDER.length];
    const s = set[k];
    const item = itemFromSample(s);
    add([shotSeq >= SHOT_ORDER.length || media.some((m) => m.name === s.name) ? { ...item, name: nextImgName() } : item]);
    shotSeq += 1;
  };
  const startRec = () => {
    press.current.recording = true;
    press.current.start = Date.now();
    setRecSec(0);
    if (live) cam.startRecording();
    tick.current = setInterval(() => setRecSec(Math.floor((Date.now() - press.current.start) / 1000)), 250);
  };
  const stopRec = () => {
    if (tick.current) clearInterval(tick.current);
    tick.current = null;
    const sec = Math.max(1, Math.round((Date.now() - press.current.start) / 1000));
    press.current.recording = false;
    setRecSec(null);
    if (!live) return add([itemFromRecording(sec)]);
    void cam.stopRecording().then((r) => (r ? add([itemFromLiveVideo(r.blob, r.mime, sec)]) : add([itemFromRecording(sec)])));
  };
  const onDown = () => {
    if (full) return;
    press.current.blocked = false;
    press.current.t = setTimeout(() => {
      press.current.t = null;
      if (!canRecord(useLcStore.getState().media)) {
        press.current.blocked = true;
        showToast(MSG_MAKS_VIDEO);
        return;
      }
      startRec();
    }, LC_CONFIG.holdMs);
  };
  const onUp = () => {
    if (press.current.recording) return stopRec();
    if (press.current.t) {
      clearTimeout(press.current.t);
      press.current.t = null;
      void shoot();
    }
  };
  const onCancel = () => {
    if (press.current.t) clearTimeout(press.current.t);
    press.current.t = null;
    if (press.current.recording) stopRec();
  };

  const onGallery = async (e: ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files ?? []);
    e.target.value = '';
    if (!files.length) return;
    const { items, rejected } = await itemsFromFiles(files);
    const cur = useLcStore.getState().media;
    const { accepted, toast: t } = acceptFromGallery(cur, items);
    add(accepted.map((i) => items[i]));
    if (t) showToast(t);
    else if (rejected.length) showToast(`${rejected[0].name}: ${rejected[0].reason}`, 'err');
  };

  const onThumb = (i: number) => {
    const m = media[i];
    if (m.up.status === 'gagal') return retry(m.id);
    setViewer(i);
  };

  // pil di atas: merekam > kompres > toast
  let pill: { text: string; alert?: boolean } | null = null;
  if (compressing) pill = { text: `Video dikompres sebelum diunggah · ${Math.round(compressing.up.progress)}%` };
  if (toast) pill = { text: toast.text, alert: toast.tone === 'err' };

  if (denied) {
    return (
      <LcGuard>
        <div className="lc">
          <div className="in-m app">
            <div className="top">
              <button type="button" className="ib44" aria-label="Tutup" onClick={request}><Pi d={D.close} size={20} /></button>
              <span className="ttl">Lapor cepat</span>
            </div>
            <div className="body">
              <div className="perm">
                <span className="ill"><Pi d={LI.camOff} size={40} /></span>
                <h2>Kamera belum diizinkan</h2>
                <p>Kamera belum diizinkan. Izinkan di pengaturan browser, atau pilih dari galeri.</p>
              </div>
            </div>
            <div className="foot" style={{ flexDirection: 'column', gap: 8 }}>
              <button type="button" className="p-btn p-btn-primary" style={{ width: '100%', justifyContent: 'center' }} onClick={() => { setDenied(false); pickRef.current?.click(); }}>
                <Pi d={LI.gallery} />Pilih dari galeri
              </button>
              <Link to={STEP_ROUTES.temuan} className="p-btn p-btn-secondary" style={{ width: '100%', justifyContent: 'center' }}>Isi form</Link>
            </div>
          </div>
          <input ref={pickRef} type="file" multiple accept="image/*,video/*" hidden aria-label="Pilih dari galeri" onChange={onGallery} />
          {sheet}
        </div>
      </LcGuard>
    );
  }

  return (
    <LcGuard>
      <div className="lc">
        <div className="cam" role="main" aria-label="Kamera Lapor cepat">
          <div className="vf" aria-hidden="true" style={front && !live ? { transform: 'scaleX(-1)' } : undefined}>
            {!live && <><span className="pole"></span><span className="box"></span><span className="cable"></span><span className="cut"></span></>}
            <video
              ref={cam.videoRef} autoPlay playsInline muted
              style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover', display: live ? 'block' : 'none', transform: front ? 'scaleX(-1)' : undefined }}
            />
          </div>
          <div className="ctop">
            <button type="button" className="cib" aria-label="Tutup" onClick={request}><Pi d={D.close} size={20} /></button>
            <button type="button" className="cib" aria-label={`Flash ${flash}`} onClick={() => setFlash(flash === 'otomatis' ? 'nyala' : flash === 'nyala' ? 'mati' : 'otomatis')} style={flash === 'mati' ? { opacity: 0.55 } : undefined}>
              <Pi d={LI.flash} size={18} />
            </button>
            <span className="sp"></span>
            <Link to={LC.guide(1)} className="cib" aria-label="Cara pakai Lapor cepat" style={{ fontWeight: 700, fontSize: 16, color: '#fff', textDecoration: 'none' }}>?</Link>
            <Link to={STEP_ROUTES.temuan} className="man">Isi form</Link>
          </div>

          {recSec !== null && (
            <div className="recb" role="status" aria-live="polite"><span className="dot"></span>{durText(recSec)}</div>
          )}
          {recSec === null && pill && (
            <div className="recb" role={pill.alert ? 'alert' : 'status'} aria-live="polite" style={{ top: 72, background: 'var(--surface)', color: 'var(--ink)', fontWeight: 600, fontSize: 13, maxWidth: 'calc(100% - 32px)', whiteSpace: 'normal', textAlign: 'center' }}>
              {pill.alert && <span style={{ display: 'inline-flex', color: 'var(--error-ink)' }}><Pi d={D.warn} size={15} /></span>}
              {pill.text}
            </div>
          )}

          <div className="cbot">
            {media.length > 0 && (full || counter.caution) ? (
              <>
                <div className="strip" aria-label="Media laporan">
                  {media.map((m, i) => <Thumb key={m.id} m={m} idx={i + 1} onTap={() => onThumb(i)} />)}
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
                  <span className="hint" style={{ textAlign: 'left' }}>{cameraHint(media, recSec !== null)}</span>
                  <span className="cnt" style={{ background: 'var(--caution-bg)', color: 'var(--caution-ink)', marginLeft: 0, flex: 'none' }}>{counter.text}</span>
                </div>
              </>
            ) : (
              <>
                {media.length > 0 && (
                  <div className="strip" aria-label="Media laporan">
                    {media.map((m, i) => <Thumb key={m.id} m={m} idx={i + 1} onTap={() => onThumb(i)} />)}
                    <span className="cnt">{counter.text}</span>
                  </div>
                )}
                <div className="hint">{cameraHint(media, recSec !== null)}</div>
              </>
            )}
            <div className="ctl">
              <button type="button" className="cib" aria-label="Pilih dari galeri" disabled={full} style={{ width: 52, height: 52, borderRadius: 12 }} onClick={() => pickRef.current?.click()}>
                <Pi d={LI.gallery} size={22} />
              </button>
              <button
                type="button"
                className={recSec !== null ? 'shut rec' : 'shut'}
                aria-label={recSec !== null ? `Lepas untuk berhenti merekam, ${durText(recSec)}` : full ? 'Ketuk untuk memotret' : canRecord(media) ? 'Ketuk untuk foto, tahan untuk video' : 'Ketuk untuk memotret'}
                disabled={full}
                onPointerDown={onDown} onPointerUp={onUp} onPointerLeave={onCancel} onPointerCancel={onCancel}
                onContextMenu={(e) => e.preventDefault()}
                onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); void shoot(); } }}
              >
                {recSec !== null && <span className="ring" aria-hidden="true" style={{ background: '#E5534B' }}></span>}
                <i></i>
              </button>
              <button type="button" className="cib" aria-label="Ganti kamera" style={{ width: 52, height: 52 }} onClick={() => setFront(!front)}>
                <Pi d={LI.flip} size={22} />
              </button>
            </div>
            <div className="crow">
              <Link to={LC.story} className="p-btn p-btn-primary">Ceritakan kejadian</Link>
            </div>
            <Link to={LC.story} className="skip">Lapor tanpa foto</Link>
          </div>
        </div>
        <input ref={pickRef} type="file" multiple accept="image/*,video/*" hidden aria-label="Pilih dari galeri" data-testid="lc-gallery" onChange={onGallery} />
        {viewer !== null && <MediaViewer media={media} start={viewer} onClose={() => setViewer(null)} onDelete={remove} />}
        {sheet}
      </div>
    </LcGuard>
  );
}
