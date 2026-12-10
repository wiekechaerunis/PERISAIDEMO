// Menghubungkan dialog Buat tindak lanjut (TL-F1) ke store untuk sumber Insiden: dibuka dari halaman insiden (`?tl=baru|saran`)
// atau rute /tindak-lanjut/baru?insiden=…  Parameter `tujuan=pencegahan` mengisi Tujuan Pencegahan (tombol "Buat tindak lanjut
// pencegahan" di Dashboard insiden, INS-10 FR-ANI-44); tetap bisa diubah.
import { useNavigate, useSearchParams } from 'react-router-dom';
import type { Incident } from '@/services/types';
import { useDemoStore } from '@/services/mock/store';
import { DEMO_USERS } from '@/lib/rbac';
import { addFollowUp } from '@/services/mock/workflow.followup';
import { respondStep } from '@/services/mock/workflow.handling';
import { PEJABAT_NAME } from '@/features/insiden/logic/handling';
import { AddFollowUpDialog, type AddValues } from './AddFollowUpDialog';
import { markTlBaru } from '../logic/tlBaru';

interface Props {
  incident: Incident;
  /** 'saran' = Jadikan tindak lanjut dari saran pemeriksa (T1b); selain itu Buat (T1) */
  dari: string | null;
  langkah: string | null;
  /** dibuka dari rute /tindak-lanjut/baru (menutup = kembali ke Tangani) */
  fromRoute?: boolean;
}

export function AddTlHost({ incident: i, dari, langkah, fromRoute }: Props) {
  const navigate = useNavigate();
  const [params, setParams] = useSearchParams();
  const role = useDemoStore((s) => s.role);
  const decide = useDemoStore((s) => s.decide);
  const me = DEMO_USERS[role].name;
  const saran = dari === 'saran' ? { text: langkah ?? '', by: PEJABAT_NAME } : undefined;
  const tujuan = params.get('tujuan') === 'pencegahan' ? 'pencegahan' : params.get('tujuan') === 'pemulihan' ? 'pemulihan' : undefined;

  const close = () => {
    if (fromRoute) return navigate(`/insiden/${i.no}/tangani`);
    setParams((p) => {
      const n = new URLSearchParams(p);
      n.delete('tl');
      n.delete('langkah');
      n.delete('tujuan');
      return n;
    }, { replace: true });
  };
  const save = (v: AddValues): string | null => {
    const r = decide((s) => addFollowUp(s, {
      incidentNo: i.no, action: v.action, pic: v.pic, dueDate: v.dueDate, expectedEvidence: v.expectedEvidence, source: v.source, sourceLabel: v.sourceLabel,
      tujuan: v.tujuan, jenis: v.jenis, by: me,
    }));
    if (!r.ok) return r.reason;
    const no = useDemoStore.getState().followUps[0]?.no ?? '';
    markTlBaru(no);
    if (saran && langkah) decide((s) => respondStep(s, i.no, langkah, 'done', no));
    navigate(`/insiden/${i.no}`, { replace: true, state: { toast: `Tindak lanjut ${no} ditugaskan ke ${v.pic}.` } });
    return null;
  };
  return <AddFollowUpDialog source={{ kind: 'insiden', incident: i, saran }} me={me} initialTujuan={tujuan} onClose={close} onSave={save} />;
}
