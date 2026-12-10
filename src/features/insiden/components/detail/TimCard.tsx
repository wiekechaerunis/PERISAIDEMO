// Kartu "Tim terlibat" (board P31-DetailSKK / P12): mitra · jenis, personel, bantuan mendadak dan status suratnya.
// Satu sumber dengan Dashboard · Upaya & mitigasi (timOf, jalur demo 11 Des D0-3).
import { Fragment } from 'react';
import type { Incident } from '@/services/types';
import { formatDateShort } from '@/lib/format';
import { timOf } from '../../logic/tim';

export function TimCard({ i }: { i: Incident }) {
  const tim = timOf(i);
  if (!tim.length) return null;
  return (
    <section className="p-card in-sec" style={{ gap: 10, padding: 20 }} aria-label="Tim terlibat">
      <h2 className="in-h" style={{ margin: 0 }}>Tim terlibat</h2>
      <dl className="lk-kv1" style={{ gridTemplateColumns: 'minmax(0, 1fr) auto', margin: 0, fontSize: 13 }}>
        {tim.map((m) => (
          <Fragment key={m.nama + m.jenis}>
            <dt style={{ color: 'var(--ink)' }}>
              {m.nama}{m.jenis !== m.nama ? ` · ${m.jenis}` : ''}
              {(m.ref || m.bantuan) && (
                <span style={{ display: 'block', fontWeight: 400, fontSize: 12, color: 'var(--ink-muted)' }}>
                  {[m.ref, m.bantuan ? `Bantuan mendadak · surat ${formatDateShort(m.bantuan.suratAt)}${m.bantuan.status === 'disetujui' && m.bantuan.disetujuiAt ? ` · disetujui ${formatDateShort(m.bantuan.disetujuiAt)}` : ''}` : ''].filter(Boolean).join(' · ')}
                </span>
              )}
            </dt>
            <dd>{m.bantuan && m.bantuan.status !== 'disetujui' ? <span className="p-tag t-caution">{m.bantuan.status === 'ditolak' ? 'Ditolak' : 'Menunggu balasan'}</span> : `${m.personel} personel`}</dd>
          </Fragment>
        ))}
      </dl>
    </section>
  );
}
