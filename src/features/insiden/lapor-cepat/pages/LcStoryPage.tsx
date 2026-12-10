// LC2 · Cerita bersama Asisten PERISAI (FR-INS-184..186, 188, 190, 192, 195). State: LC2b AI tidak tersedia, LC2c keterangan
// media, LC2m menu ⋯. Mock deterministik (logic/assistant.ts): membaca teks saja, tidak membaca isi foto/video; tanpa input suara.
import { useEffect, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { demoNow } from '@/services/mock/clock';
import { formatWibFull } from '@/lib/format';
import { useDraftStore } from '@/features/insiden/logic/draft';
import { saveDraftNow } from '@/features/insiden/logic/draftSave';
import { STEP_ROUTES } from '@/features/insiden/logic/steps';
import { AiMsg, CopilotFace, MeMsg, QuickReplies } from '@/features/insiden/copilot/parts';
import { Icon } from '@/components/ui/Icon';
import { D, MenuRow, Pi, Sheet } from '@/mobile/formB/parts';
import { LC_CONFIG } from '../logic/config';
import { saranDariFoto } from '../logic/cekFoto';
import { applyAnswer, fillFromStory, nextQuestion, objekOperasi, parseStory, questionOf, type Question } from '../logic/assistant';
import { durText } from '../logic/samples';
import { useLcStore } from '../lcStore';
import { Thumb } from '../components';
import { useToastPill } from './LcCameraPage';
import { useChat } from '../chatStore';
import { LC, LcGuard } from './LcGate';

const delay = () => 600 + Math.round(Math.random() * 300);

export function LcStoryPage() {
  const navigate = useNavigate();
  const chat = useChat();
  const draft = useDraftStore((s) => s.draft);
  const patch = useDraftStore((s) => s.patch);
  const markAi = useDraftStore((s) => s.markAi);
  const media = useLcStore((s) => s.media);
  const flags = useLcStore((s) => s.flags);
  const toast = useToastPill();
  const [text, setText] = useState('');
  const [typing, setTyping] = useState(false);
  const [multi, setMulti] = useState<string[]>([]);
  const [menu, setMenu] = useState(false);
  const [caps, setCaps] = useState<Record<string, string>>({});
  const threadRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    useLcStore.getState().hydrateFromDraft();
  }, []);
  useEffect(() => {
    threadRef.current?.scrollTo?.({ top: threadRef.current.scrollHeight });
  }, [chat.msgs.length, typing]);

  const down = chat.down || (flags.aiDown && !chat.started);
  const uploading = media.filter((m) => m.up.status !== 'selesai' && m.up.status !== 'terlalu-besar').length;
  const videosUp = media.filter((m) => m.kind === 'video' && m.up.status !== 'selesai' && m.up.status !== 'terlalu-besar').length;
  const stripLbl = uploading ? (videosUp === uploading ? `${uploading} video masih diunggah` : `${uploading} foto/video masih diunggah`) : `${media.length} foto/video terunggah`;
  const done = chat.started && !chat.pending && !typing;
  const toSummary = draft.kind === 'kerawanan' ? STEP_ROUTES.detailKerawanan : STEP_ROUTES.ringkasan;
  const ctx = () => ({ now: demoNow(), photoTime: saranDariFoto(useLcStore.getState().media, LC_CONFIG, demoNow()).takenAt, patokan: useDraftStore.getState().draft.patokan || undefined });

  /** Isian berikutnya (Tabel Q-1); bila habis, satu pesan keterangan untuk media tanpa keterangan (FR-INS-195). */
  const advance = () => {
    const st = useChat.getState();
    const d = useDraftStore.getState().draft;
    const q = nextQuestion(d, st.asked);
    if (q) {
      const qq = questionOf(q, { photoTime: ctx().photoTime, axes: d.axes, objek: objekOperasi(d.story), patokan: d.patokan || undefined });
      setMulti(qq.suggested ?? []);
      st.set({ pending: qq, asked: [...st.asked, q] });
      st.push({ from: 'ai', kind: 'q', q: qq });
      return;
    }
    st.set({ pending: null });
    const lc = useLcStore.getState();
    const ids = lc.media.filter((m) => m.up.status !== 'terlalu-besar' && !m.caption && !lc.captionAsked.includes(m.id)).map((m) => m.id);
    if (ids.length) {
      lc.markCaptionAsked(ids);
      st.push({ from: 'ai', kind: 'caption', ids });
    } else {
      st.push({ from: 'ai', kind: 'text', text: 'Terima kasih, isian utama sudah lengkap. Periksa di ringkasan, lalu ajukan.' });
    }
  };

  const reply = (fn: () => void) => {
    setTyping(true);
    setTimeout(() => {
      setTyping(false);
      fn();
    }, delay());
  };

  const firstStory = (story: string) => {
    if (flags.aiDown) {
      // FR-INS-192: cerita masuk ke isian "Apa yang terjadi?"
      patch({ story });
      chat.set({ down: true, started: true });
      return;
    }
    chat.set({ started: true });
    reply(() => {
      // pengurai bersama form web (prompt 3 Des R1); waktu dari cerita bertanda "Dari cerita · Perlu dicek"
      const p = parseStory(story, demoNow());
      const photo = saranDariFoto(useLcStore.getState().media, LC_CONFIG, demoNow());
      const f = fillFromStory(story, p, photo, demoNow());
      patch({ ...f.patch, fromPhoto: f.fromPhoto, fromStory: f.fromStory, axes: p.kind === 'insiden' ? (f.patch.axes ?? p.axes) : [] });
      f.ai.forEach((k) => markAi(k, true));
      const d = useDraftStore.getState().draft;
      const items = f.fromPhoto.map((k) =>
        k === 'time'
          ? { k: 'WAKTU KEJADIAN', field: k, v: formatWibFull(`${d.date}T${d.time}:00`), src: `dari foto: diambil ${formatWibFull(photo.takenAt!)}` }
          : { k: 'LOKASI', field: k, v: [d.locationName, d.wk].filter(Boolean).join(' · '), src: `dari foto: koordinat ${photo.nTitik} foto` },
      );
      useChat.getState().push({ from: 'ai', kind: 'summary', title: p.title, jenis: p.kind, kat: p.category, lines: f.lines, photo: items });
      advance();
    });
  };

  const answer = (q: Question, a: string | string[]) => {
    chat.set({ pending: null });
    chat.push({ from: 'me', text: Array.isArray(a) ? a.join(', ') || 'Tidak ada' : a });
    reply(() => {
      const r = applyAnswer(q.key, a, ctx());
      if (r.ask) {
        // "Pilih tanggal & jam" atau jawaban yang belum terbaca: tanya ulang, jawaban diketik
        useChat.getState().push({ from: 'ai', kind: 'text', text: r.ask });
        useChat.getState().set({ pending: { ...q, chips: [] } });
        return;
      }
      patch(r.patch);
      r.ai.forEach((k) => markAi(k, true));
      advance();
    });
  };

  const send = () => {
    const t = text.trim();
    if (!t || chat.down) return;
    setText('');
    const q = useChat.getState().pending;
    if (!chat.started) {
      chat.push({ from: 'me', text: t });
      firstStory(t);
      return;
    }
    if (q) {
      if (q.multi) answer(q, q.chips.filter((c) => t.toLowerCase().includes(c.toLowerCase().split(' ')[0])));
      else answer(q, q.chips.find((c) => c.toLowerCase() === t.toLowerCase()) ?? t);
      return;
    }
    // tambahan cerita setelah isian lengkap: masuk ke "Apa yang terjadi?"
    chat.push({ from: 'me', text: t });
    patch({ story: `${useDraftStore.getState().draft.story}\n${t}`.trim() });
    reply(() => useChat.getState().push({ from: 'ai', kind: 'text', text: 'Sudah saya tambahkan ke isian "Apa yang terjadi?".' }));
  };

  const undoPhoto = (field: 'time' | 'loc') => {
    const d = useDraftStore.getState().draft;
    patch(field === 'time' ? { date: '', time: '', fromPhoto: (d.fromPhoto ?? []).filter((x) => x !== 'time') } : { locationName: '', lat: null, lng: null, wk: '', patokan: '', fromPhoto: (d.fromPhoto ?? []).filter((x) => x !== 'loc') });
    markAi(field === 'time' ? 'time' : 'patokan', false);
  };

  const saveCaptions = (ids: string[], skip: boolean) => {
    const lc = useLcStore.getState();
    if (!skip) ids.forEach((id) => caps[id] && lc.setCaption(id, caps[id]));
    chat.push({ from: 'me', text: skip ? 'Lewati' : 'Simpan keterangan' });
    reply(() => useChat.getState().push({ from: 'ai', kind: 'text', text: skip ? 'Baik, keterangan dilewati. Periksa di ringkasan, lalu ajukan.' : 'Keterangan disimpan ke lampiran. Periksa di ringkasan, lalu ajukan.' }));
  };

  const filled = [draft.kind, draft.date && draft.time, draft.locationName, draft.axes.length, draft.ops].filter(Boolean).length;
  const sub = down ? 'Tidak tersedia' : done && chat.started ? 'Lapor cepat · isian utama lengkap' : `Lapor cepat · mengisi ${LC_CONFIG.maxQuestions} isian`;
  const byId = (id: string) => media.find((m) => m.id === id);

  return (
    <LcGuard>
      <div className="lc">
        <div className="in-m app" style={{ position: 'relative', height: '100dvh' }}>
          <div className="sheet ma-sheet cp" role="main" aria-label="Asisten PERISAI" style={{ position: 'absolute', inset: 0, height: 'auto', maxHeight: 'none', borderRadius: 0 }}>
            <div className="cp-hd ma-hd">
              <Link to={LC.camera} className="ib44" aria-label="Kembali ke kamera"><Pi d={D.back} size={20} /></Link>
              <span className="av"><CopilotFace size={24} /></span>
              <div className="t"><b>Asisten PERISAI</b><span>{sub}</span></div>
              <button type="button" className="ib44" aria-label="Aksi lain" aria-haspopup="menu" onClick={() => setMenu(true)}><Pi d={D.more} size={20} /></button>
            </div>

            <div className="cp-th ma-th" role="log" aria-live="polite" ref={threadRef}>
              {media.length > 0 && (
                <div className="mstrip" aria-label="Media laporan" style={{ padding: '0 0 4px' }}>
                  {media.map((m, i) => <Thumb key={m.id} m={m} idx={i + 1} size={44} style={{ boxShadow: 'none' }} onTap={() => navigate(LC.camera)} />)}
                  <span className="lbl">{stripLbl}</span>
                </div>
              )}
              {chat.msgs.map((m, i) => {
                if (m.from === 'me') return <MeMsg key={i}>{m.text}</MeMsg>;
                if (m.kind === 'text') return <AiMsg key={i}>{m.text}</AiMsg>;
                if (m.kind === 'down') return null;
                if (m.kind === 'summary') {
                  return (
                    <AiMsg key={i}>
                      {m.jenis ? <>Ini <b>{m.jenis}</b></> : <>Saya baca cerita Anda</>}
                      {m.kat && m.title.startsWith(m.kat.split(' ')[0]) ? <> · <b>{m.title.split(' ')[0]}</b>{m.title.slice(m.title.split(' ')[0].length)}</> : <>: <i>{m.title}</i></>}.
                      {m.lines && m.lines.length > 0 ? (
                        <>
                          {' '}Saya isi:
                          <ul className="lc-fill" aria-label="Isian dari cerita">
                            {m.lines.map((l) => <li key={l}>{l}</li>)}
                          </ul>
                          {m.photo.length ? `${m.photo.length === 1 ? 'Isian ini' : 'Dua isian ini'} dari foto, perlu Anda periksa:` : 'Semua bisa diubah di Ringkasan.'}
                        </>
                      ) : (
                        <>{m.photo.length ? ` Sudah saya isi ke form, ${m.photo.length === 1 ? 'isian ini' : 'dua isian ini'} perlu Anda periksa:` : ' Semua bisa diubah di Ringkasan.'}</>
                      )}
                      {m.photo.length > 0 && (
                        <div className="cp-sum">
                          <div className="h"><span>{filled} dari 5 isian sudah terisi</span><span>{filled * 20}%</span></div>
                          <div className="cp-prog"><i style={{ width: `${filled * 20}%` }}></i></div>
                          <div className="cp-sg">
                            {m.photo.map((p) => {
                              const on = (draft.fromPhoto ?? []).includes(p.field);
                              return (
                                <div key={p.k} className={'cp-s' + (on ? ' on' : ' off')}>
                                  <div className="hd"><span className="k">{p.k}</span><span className="cp-cf md">PERLU DICEK</span></div>
                                  <span className="v"><span className="vl">{on ? 'Terisi di form' : 'Tidak dipakai'}</span>{p.v}</span>
                                  <span className="cp-src">{p.src}</span>
                                  <span className="row" style={{ display: 'flex' }}>
                                    <span className="st">{on ? '✓ Sudah masuk ke form' : '✕ Isian dibiarkan kosong'}</span>
                                    {on && <button type="button" className="undo" onClick={() => undoPhoto(p.field)}>Batalkan</button>}
                                  </span>
                                </div>
                              );
                            })}
                          </div>
                        </div>
                      )}
                    </AiMsg>
                  );
                }
                if (m.kind === 'q') {
                  const live = chat.pending?.key === m.q.key && i === chat.msgs.length - 1;
                  return (
                    <div key={i}>
                      <AiMsg>{m.q.text}</AiMsg>
                      {live && !m.q.multi && (
                        <div style={{ paddingLeft: 28 }}><QuickReplies items={m.q.chips.map((c) => ({ label: c, onClick: () => answer(m.q, c) }))} /></div>
                      )}
                      {live && m.q.multi && (
                        <div style={{ paddingLeft: 28, display: 'flex', flexDirection: 'column', gap: 8 }}>
                          <QuickReplies items={m.q.chips.map((c) => ({ label: c, pressed: multi.includes(c), onClick: () => setMulti(multi.includes(c) ? multi.filter((x) => x !== c) : [...multi, c]) }))} />
                          {m.q.suggested && m.q.suggested.length > 0 && <span className="p-cap">Disarankan Asisten dari cerita Anda · bisa diubah</span>}
                          <button type="button" className="p-btn p-btn-primary p-btn-sm" style={{ alignSelf: 'flex-start', minHeight: 40 }} disabled={multi.length === 0} onClick={() => answer(m.q, multi)}>Lanjut</button>
                        </div>
                      )}
                    </div>
                  );
                }
                // keterangan media (LC2c)
                const live = i === chat.msgs.length - 1;
                return (
                  <AiMsg key={i}>
                    Terima kasih, isian utama sudah lengkap. Satu lagi, <b>boleh dilewati</b>: foto dan video ini tentang apa? Keterangan membantu Pejabat Berwenang memahami lampiran.
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 10, marginTop: 10 }}>
                      {m.ids.map((id, k) => {
                        const x = byId(id);
                        if (!x) return null;
                        const n = media.filter((y, j) => y.kind === x.kind && j <= media.indexOf(x)).length;
                        return (
                          <div key={id} style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
                            <Thumb m={x} idx={k + 1} plain size={48} style={{ boxShadow: 'none', flex: 'none' }} />
                            <label style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 4, minWidth: 0 }}>
                              <span className="p-cap" style={{ color: 'var(--ink-muted)' }}>{x.kind === 'video' ? `Video · ${durText(x.durationSec ?? 0)}` : `Foto ${n}`}</span>
                              <span className="p-input" style={{ height: 36, minHeight: 36 }}>
                                <input
                                  className="rb-in" style={{ flex: 1 }} maxLength={200} disabled={!live}
                                  aria-label={`Keterangan ${x.name}`} placeholder="Tulis keterangan · opsional"
                                  value={caps[id] ?? x.caption} onChange={(e) => setCaps({ ...caps, [id]: e.target.value })}
                                />
                              </span>
                            </label>
                          </div>
                        );
                      })}
                    </div>
                    {live && (
                      <div style={{ display: 'flex', gap: 8, marginTop: 12 }}>
                        <button type="button" className="p-btn p-btn-secondary" style={{ flex: 1, justifyContent: 'center' }} onClick={() => saveCaptions(m.ids, true)}>Lewati</button>
                        <button type="button" className="p-btn p-btn-primary" style={{ flex: 1, justifyContent: 'center' }} onClick={() => saveCaptions(m.ids, false)}>Simpan keterangan</button>
                      </div>
                    )}
                  </AiMsg>
                );
              })}
              {typing && (
                <AiMsg><span className="cp-ty" aria-label="Asisten PERISAI sedang mengetik"><i></i><i></i><i></i></span></AiMsg>
              )}
              {down && chat.started && (
                <div className="bn cau" role="alert">
                  <Pi d={D.warn} />
                  <span>
                    Asisten sedang tidak tersedia. Lanjutkan di form manual.<br />
                    <span style={{ fontSize: 12 }}>Cerita Anda sudah masuk ke isian "Apa yang terjadi?".</span>
                  </span>
                </div>
              )}
            </div>

            <div className="ma-sf">
              <div className="cp-cm" style={down && chat.started ? { opacity: 0.5 } : undefined} aria-disabled={down && chat.started ? true : undefined}>
                <textarea
                  className={'in' + (text ? ' on' : '')} rows={2} aria-label={chat.started ? 'Ketik jawaban' : 'Ceritakan kejadian'}
                  placeholder={down && chat.started ? 'Asisten tidak tersedia' : chat.started ? 'Ketik jawaban…' : 'Ketik ceritamu di sini…'}
                  value={text} disabled={(down && chat.started) || typing} onChange={(e) => setText(e.target.value)}
                  onKeyDown={(e) => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); send(); } }}
                  style={{ resize: 'none', width: '100%', font: 'inherit', outline: 0 }}
                />
                <Link to={LC.camera} className="ib" aria-label="Tambah foto atau video"><Icon name="attach" size={18} /></Link>
                <button type="button" className="ib send" aria-label="Kirim" disabled={(down && chat.started) || typing || !text.trim()} onClick={send}><Icon name="send" size={18} /></button>
              </div>
              <div className="ma-act">
                {down && chat.started ? (
                  <Link to={STEP_ROUTES.temuan} className="p-btn p-btn-primary" style={{ flex: 1, justifyContent: 'center' }}>Lanjut di form</Link>
                ) : (
                  <Link to={toSummary} className="p-btn p-btn-primary" style={{ flex: 1, justifyContent: 'center' }}>Ke ringkasan</Link>
                )}
              </div>
            </div>
          </div>

          {toast && (
            <div className="toastm" style={{ bottom: 140 }}>
              <div className={toast.tone === 'err' ? 'p-toast err' : 'p-toast'} role="status"><span className="msg">{toast.text}</span></div>
            </div>
          )}
          {menu && (
            <Sheet role="menu" label="Aksi lain" onClose={() => setMenu(false)}>
              <MenuRow icon={D.save} title="Simpan draf" sub="Lanjutkan nanti dari daftar Insiden" onClick={() => {
                setMenu(false);
                const no = saveDraftNow();
                useLcStore.getState().showToast(no ? `Draf ${no} disimpan.` : 'Draf disimpan.');
              }} />
              <MenuRow icon={D.open} title="Lanjut di form manual" sub="Isian dan foto/video yang sudah ada ikut terbawa" onClick={() => navigate(STEP_ROUTES.temuan)} />
              <MenuRow icon={D.info} title="Cara pakai Lapor cepat" onClick={() => navigate(LC.guide(1))} />
              <div className="sf"><button type="button" className="p-btn p-btn-secondary" onClick={() => setMenu(false)}>Batal</button></div>
            </Sheet>
          )}
        </div>
      </div>
    </LcGuard>
  );
}
