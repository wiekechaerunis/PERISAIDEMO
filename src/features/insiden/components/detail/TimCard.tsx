// Kartu "Tim terlibat" (board P31-DetailSKK / P12): mitra · jenis, personel, bantuan mendadak dan status suratnya.
// Satu sumber dengan Dashboard · Upaya & mitigasi (timOf, jalur demo 11 Des D0-3).
import type { Incident } from '@/services/types';
import { timOf } from '../../logic/tim';
import { TimList } from './TimList';

export function TimCard({ i }: { i: Incident }) {
  const tim = timOf(i);
  if (!tim.length) return null;
  return (
    <section className="p-card in-sec" style={{ gap: 10, padding: 20 }} aria-label="Tim terlibat">
      <h2 className="in-h" style={{ margin: 0 }}>Tim terlibat</h2>
      <div style={{ fontSize: 13 }}>
        <TimList tim={tim} />
      </div>
    </section>
  );
}
