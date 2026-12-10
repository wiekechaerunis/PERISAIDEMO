// Penanda tenggat tindak lanjut (TLJ-01 FR-TL-15, A-8): satu komponen, dua kepadatan.
// - "table": tanggal lengkap + ikon (segitiga peringatan merah bila terlambat, jam kuning bila sisa ≤ 3 hari kerja); jumlah hari di tooltip
//   yang terbuka lewat hover dan fokus keyboard; pembaca layar membaca teks yang sama.
// - "text" (kartu, Detail, mobile): tanggal + teks singkat "Terlambat {n} hari" / "{n} hari lagi", tanpa tooltip.
// Menunggu pemeriksaan: hitungan berhenti di tanggal pengajuan. Final: tanggal saja. Tenggat insiden TIDAK memakai komponen ini (K5).
import { useId } from 'react';
import type { FollowUpStatus } from '@/services/types';
import { formatDate } from '@/lib/format';
import { deadlineLong, deadlineOf, deadlineShort } from '../logic/followups';

const ICON = {
  late: 'M10.3 3.9 1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0zM12 9v4M12 17h.01',
  soon: 'M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20zM12 6v6l4 2',
};

interface Props {
  f: { dueAt: string; status: FollowUpStatus; submittedAt?: string };
  density?: 'table' | 'text';
  /** sembunyikan tanggal (mis. bila tanggal sudah tampil di dekatnya) */
  noDate?: boolean;
}

export function DeadlineMarker({ f, density = 'text', noDate }: Props) {
  const id = useId();
  const d = deadlineOf(f);
  const tone = d?.late ? 'late' : d?.soon ? 'soon' : null;
  const date = formatDate(f.dueAt);
  const ic = tone && (
    <svg className="p-ic tl-dm-ic" viewBox="0 0 24 24" aria-hidden="true"><path d={ICON[tone]} /></svg>
  );
  if (density === 'table') {
    if (!tone) return <span className="tl-dm">{date}</span>;
    return (
      <span className={`tl-dm ${tone}`} tabIndex={0} aria-describedby={id}>
        {date}{ic}
        <span role="tooltip" id={id} className="tl-dm-tip">{deadlineLong(d)}</span>
      </span>
    );
  }
  const short = deadlineShort(d);
  return (
    <span className={'tl-dm' + (tone ? ` ${tone}` : '')}>
      {!noDate && date}
      {short && <>{ic}<span className="tl-dm-t">{!noDate && ' · '}{short}</span></>}
    </span>
  );
}
