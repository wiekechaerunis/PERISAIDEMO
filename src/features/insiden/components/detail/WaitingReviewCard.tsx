// Kartu status "Menunggu pemeriksaan" untuk pelapor setelah mengajukan (paritas D-1, board I15).
// P5: logika batas pemeriksaan tidak diubah; bila lewat ≥ 1 hari kerja, label "Lewat {n} hari kerja".
import { formatWibFull } from '@/lib/format';
import { PEJABAT_NAMES } from '@/lib/rbac';
import { workingDaysBetween } from '@/lib/workdays';
import { demoNow } from '@/services/mock/clock';
import type { Incident } from '@/services/types';
import { Ic } from './Ic';

/** "Lewat {n} hari kerja" bila batas terlewat ≥ 1 hari kerja; selain itu null. */
export function lewatLabel(due: string | undefined, now: string = demoNow()): string | null {
  if (!due || new Date(due).getTime() >= new Date(now).getTime()) return null;
  const n = workingDaysBetween(due, now);
  return n >= 1 ? `Lewat ${n} hari kerja` : null;
}

export function WaitingReviewCard({ incident: i }: { incident: Incident }) {
  const lewat = lewatLabel(i.verifyDueAt);
  return (
    <section className="p-card in-sec" aria-labelledby="wr-h" style={{ background: 'color-mix(in srgb, var(--caution-bg) 45%, var(--surface))' }}>
      <h2 className="p-h2" id="wr-h" style={{ display: 'flex', alignItems: 'center', gap: 8 }}><Ic d="clock" size={18} />Menunggu pemeriksaan</h2>
      <dl className="lk-kv1" style={{ gridTemplateColumns: '110px minmax(0, 1fr)', margin: 0 }}>
        <dt>Batas</dt>
        <dd>
          <b>{i.verifyDueAt ? formatWibFull(i.verifyDueAt) : '—'}</b>
          <span className="p-cap" style={{ display: 'block', color: lewat ? 'var(--caution-ink)' : undefined }}>{lewat ?? 'Dihitung dari waktu registrasi'}</span>
        </dd>
        <dt>Diperiksa oleh</dt><dd>{(i.reviewers && i.reviewers.length ? i.reviewers : PEJABAT_NAMES).join(', ')}</dd>
        <dt>PIC</dt><dd>{i.pic ?? 'Ditunjuk saat pemeriksaan'}</dd>
      </dl>
      <span className="p-cap">Laporan terkunci sampai diperiksa. Selama belum diperiksa, Anda bisa membatalkan pengajuan.</span>
    </section>
  );
}
