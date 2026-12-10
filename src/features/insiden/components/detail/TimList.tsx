// Daftar Tim terlibat: nama mitra + jenis (tag) di kiri, jumlah personel menonjol di kanan, nomor kontrak/PKS dan
// bantuan mendadak sebagai baris kecil. Dipakai kartu Tim terlibat (P31/P12) dan Hasil penanganan › Rincian (P24/P35).
import type { TimMember } from '@/services/types';
import { formatDateShort } from '@/lib/format';

const bantuanText = (m: TimMember) =>
  m.bantuan
    ? `Bantuan mendadak · surat ${formatDateShort(m.bantuan.suratAt)}${m.bantuan.status === 'disetujui' ? ` · disetujui ${formatDateShort(m.bantuan.disetujuiAt ?? m.bantuan.suratAt)}` : ''}`
    : '';

export function TimList({ tim }: { tim: TimMember[] }) {
  if (!tim.length) return <>—</>;
  const total = tim.reduce((s, m) => s + m.personel, 0);
  return (
    <ul className="tim-list" aria-label="Tim terlibat">
      {tim.map((m, k) => {
        const pending = m.bantuan && m.bantuan.status !== 'disetujui';
        return (
          <li key={m.nama + k} className="tim-row">
            <div className="tim-who">
              <span className="tim-nm">
                <b>{m.nama}</b>
                {m.jenis !== m.nama && <span className="p-tag t-neutral">{m.jenis}</span>}
              </span>
              {(m.ref || m.bantuan) && (
                <span className="tim-sub">
                  {m.ref && <span className="p-mono">{m.ref}</span>}
                  {m.ref && m.bantuan && ' · '}
                  {bantuanText(m)}
                </span>
              )}
            </div>
            <div className="tim-n">
              <b>{m.personel}</b>
              <span>personel</span>
              {pending && <span className="p-tag t-caution">{m.bantuan!.status === 'ditolak' ? 'Ditolak' : 'Menunggu balasan'}</span>}
            </div>
          </li>
        );
      })}
      {tim.length > 1 && (
        <li className="tim-row tim-tot">
          <span>Total</span>
          <div className="tim-n">
            <b>{total}</b>
            <span>personel</span>
          </div>
        </li>
      )}
    </ul>
  );
}
