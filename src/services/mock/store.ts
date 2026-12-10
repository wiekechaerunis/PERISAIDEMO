import { create } from 'zustand';
import { setActiveConfig } from './configRef';
import { syncDaftar } from '@/features/konfigurasi/logic/daftarSync';
import { daftarOf } from '@/features/konfigurasi/logic/daftar';
import { demoMode, setDemoMode, type DemoMode } from './demoMode';
import { resetDemoClock, tickAction } from './clock';
import { persist } from 'zustand/middleware';
import type { DemoState, Incident, Kerawanan, ModuleConfig, WaDraft } from '../types';
import type { ConfigResult } from './workflow.config';
import type { Role } from '@/lib/rbac';
import { PERIOD_ARCHIVE_NOS, seedState } from './seed';
import { withDemoDetail } from './seedDemoDetail';
import { seedFollowUps } from './seedFollowUps';
import { seedWaMessages } from './seedWa';
import { seedWaGroups, seedWaNumbers, seedWaRules } from './seedWaMon';
import type { DecisionResult } from './workflow';

/** Irisan state untuk `decide`: followUps selalu ada (transisi TL), slice WhatsApp tersedia untuk workflow.wa. */
type DecideSlice = Pick<DemoState, 'incidents' | 'kerawanan' | 'config' | 'followUps'> & Partial<Pick<DemoState, 'waMessages' | 'waDrafts'>>;

interface DemoStore extends DemoState {
  setRole: (r: Role) => void;
  addIncident: (i: Incident) => void;
  addKerawanan: (k: Kerawanan) => void;
  /** Jalankan transisi dari workflow*.ts; state hanya berubah bila hasilnya ok. */
  decide: (fn: (s: DecideSlice) => DecisionResult) => DecisionResult;
  /** Ubah satu draf WhatsApp (INS-05) tanpa transisi status; draf yang tidak ada diabaikan. */
  updateWaDraft: (id: string, fn: (d: WaDraft) => WaDraft) => void;
  /** Ubah slice Pemantauan WhatsApp v2 (pesan, nomor, grup, aturan, ketentuan) lewat fungsi murni. */
  updateWaMon: (fn: (s: Pick<DemoState, 'waMessages' | 'waNumbers' | 'waGroups' | 'waRules' | 'waTerms'>) => Partial<Pick<DemoState, 'waMessages' | 'waNumbers' | 'waGroups' | 'waRules' | 'waTerms'>>) => void;
  /** Terapkan perubahan Konfigurasi Modul (workflow.config.ts); state hanya berubah bila hasilnya ok. */
  applyConfig: (fn: (c: ModuleConfig) => ConfigResult) => ConfigResult;
  /** Kembalikan semua data demo ke seed awal. */
  resetDemo: () => void;
  markNotifRead: (id: string) => void;
  /** Ganti Data demo (Data contoh / Mulai kosong) lalu reset ke isi awal pilihan itu. */
  switchMode: (m: DemoMode) => void;
  /** pilihan Data demo yang aktif (cermin demoMode(), supaya tampilan ikut berubah) */
  mode: DemoMode;
}

// v3 (3 Des sore): seed Ditutup dirapikan, data demo kosong/contoh; state lama tidak dibawa. Demo 4 Des 2026: kunci baru (kategori ADJ2-01, dashboard membaca store ini); state lama tidak dibawa.
export const STORAGE_KEY = 'perisai-insiden-demo/insiden/v3';

const withBaru = (prev: string[] | undefined, nos: string[]) => [...new Set([...(prev ?? []), ...nos])];

export const useDemoStore = create<DemoStore>()(
  persist(
    (set, get) => ({
      ...seedState(),
      mode: demoMode(),
      setRole: (role) => set({ role }),
      // jalur demo 11 Des: insiden yang dibuat dari data dashboard (membuka detail) bukan aksi demo, jadi jam demo tidak maju
      addIncident: (i) => { if (!i.fromDash) tickAction(); set((s) => ({ incidents: [i, ...s.incidents.filter((x) => x.no !== i.no)], demoBaru: i.fromDash ? s.demoBaru : withBaru(s.demoBaru, [i.no]) })); },
      markNotifRead: (id) => set((s) => ({ notifRead: withBaru(s.notifRead, [id]) })),
      addKerawanan: (k) => set((s) => ({ kerawanan: [k, ...s.kerawanan] })),
      decide: (fn) => {
        const g = get();
        const r = fn({ incidents: g.incidents, kerawanan: g.kerawanan, config: g.config, followUps: g.followUps ?? [], waMessages: g.waMessages ?? [], waDrafts: g.waDrafts ?? [] });
        if (r.ok) {
          // gladi 3 Des H7: satu aksi demo = +2 jam (jam kerja 07:00–17:00)
          tickAction();
          const changed = r.state.incidents.filter((x) => !g.incidents.includes(x)).map((x) => x.no);
          set({
            incidents: r.state.incidents, kerawanan: r.state.kerawanan, demoBaru: withBaru(g.demoBaru, changed),
            ...(r.state.followUps ? { followUps: r.state.followUps } : {}),
            ...(r.state.waMessages ? { waMessages: r.state.waMessages } : {}),
            ...(r.state.waDrafts ? { waDrafts: r.state.waDrafts } : {}),
          });
        }
        return r;
      },
      updateWaDraft: (id, fn) => set((s) => ({ waDrafts: (s.waDrafts ?? []).map((d) => (d.id === id ? fn(d) : d)) })),
      updateWaMon: (fn) => set((st) => fn({ waMessages: st.waMessages ?? [], waNumbers: st.waNumbers ?? [], waGroups: st.waGroups ?? [], waRules: st.waRules ?? [], waTerms: st.waTerms ?? [] })),
      applyConfig: (fn) => {
        const r = fn(get().config);
        if (r.ok) set({ config: r.config });
        return r;
      },
      resetDemo: () => { resetDemoClock(); set({ ...seedState(), demoBaru: [], notifRead: [] }); },
      switchMode: (m) => { setDemoMode(m); resetDemoClock(); set({ ...seedState(), role: get().role, demoBaru: [], notifRead: [], mode: m }); },
    }),
    {
      name: STORAGE_KEY,
      // v2: slice `followUps` (fase 6). State lama tanpa slice itu diisi seed supaya aplikasi tidak rusak.
      // v3: `config.history` (fase 8, Konfigurasi Modul). Konfigurasi lama tanpa riwayat diisi riwayat seed.
      // v4: slice `waMessages` + `waDrafts` (INS-05, insiden dari WhatsApp). State lama diisi pesan seed dan tanpa draf.
      // v5: data tindak lanjut diperluas (artifact TLJ-01); state lama memakai seed baru.
      // v6: Pemantauan WhatsApp v2 (nomor, grup, aturan, ketentuan). State lama diisi seed baru; pesan lama dilengkapi id grup.
      // v8: insiden lama untuk filter Periode kejadian (PERIOD_ARCHIVE_NOS) ditambahkan bila belum ada; data lain tidak diubah.
      // v9: lampiran laporan awal dan data penutupan demo untuk insiden berjalan/ditutup yang belum punya (withDemoDetail).
      // v10 (10 Des, INS-09): keparahan PTK + Keadaan mengubah model insiden dan konfigurasi; insiden dan konfigurasi diganti seed baru.
      // v10 (TLJ-01 v1.5): seed tindak lanjut baru (Tujuan, perpanjangan, mitigasi, TL-0041 Diperiksa sendiri); TL lama diganti seed.
      // v11 (paritas 10 Des, X-6): kunci status TL 'menunggu-verifikasi' diganti 'menunggu-pemeriksaan'; TL tersimpan diubah, data lain tetap.
      version: 11,
      migrate: (persisted, from) => {
        const p = (persisted ?? {}) as Partial<DemoState>;
        const base = seedState().config;
        const config = from < 10 ? base : { ...base, ...(p.config ?? {}), history: p.config?.history ?? base.history ?? [] };
        const seedInc = seedState().incidents;
        const incidents = Array.isArray(p.incidents) && from < 8
          ? [...p.incidents, ...seedInc.filter((i) => PERIOD_ARCHIVE_NOS.includes(i.no) && !p.incidents!.some((x) => x.no === i.no))]
          : p.incidents;
        const incidents9 = from < 10 ? seedInc : Array.isArray(incidents) && from < 9 ? incidents.map(withDemoDetail) : incidents;
        return {
          ...p, config, incidents: incidents9,
          followUps: from >= 10 && Array.isArray(p.followUps)
            ? (from < 11 ? p.followUps.map((f) => ((f.status as string) === 'menunggu-verifikasi' ? { ...f, status: 'menunggu-pemeriksaan' as const } : f)) : p.followUps)
            : seedFollowUps(),
          waMessages: from >= 7 && Array.isArray(p.waMessages) ? p.waMessages : seedWaMessages(),
          waDrafts: Array.isArray(p.waDrafts) ? p.waDrafts : [],
          waNumbers: Array.isArray(p.waNumbers) ? p.waNumbers : seedWaNumbers(),
          waGroups: Array.isArray(p.waGroups) ? p.waGroups : seedWaGroups(),
          waRules: Array.isArray(p.waRules) ? p.waRules : seedWaRules(),
          waTerms: Array.isArray(p.waTerms) ? p.waTerms : [],
        } as DemoStore;
      },
    },
  ),
);

// KIN-02: logika murni (tanda lapor terlambat, deteksi ganda, buka kembali) membaca konfigurasi aktif
setActiveConfig(useDemoStore.getState().config);
// KIN-02 4.4–4.5: form lapor, filter Daftar insiden, Analitik, dan form penutupan membaca daftar Konfigurasi yang sama
syncDaftar(daftarOf(useDemoStore.getState().config));
useDemoStore.subscribe((s, p) => { if (s.config !== p.config) { setActiveConfig(s.config); syncDaftar(daftarOf(s.config)); } });
