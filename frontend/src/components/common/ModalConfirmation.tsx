import { TriangleAlert } from 'lucide-react';
import Modal from './Modal';

interface ModalConfirmationProps {
  titre: string;
  message: string;
  libelleConfirmer: string;
  libelleAnnuler?: string;
  enCours?: boolean;
  erreur?: string | null;
  onConfirmer: () => void;
  onAnnuler: () => void;
}

export default function ModalConfirmation({
  titre,
  message,
  libelleConfirmer,
  libelleAnnuler = 'Annuler',
  enCours = false,
  erreur = null,
  onConfirmer,
  onAnnuler,
}: ModalConfirmationProps) {
  return (
    <Modal titre={titre} onFermer={onAnnuler}>
      <div className="flex items-start gap-4">
        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-red-100 text-red-500">
          <TriangleAlert size={22} />
        </div>
        <p className="pt-1 text-sm text-slate-700">{message}</p>
      </div>

      {erreur && (
        <p className="mt-4 rounded-lg bg-red-50 px-4 py-3 text-sm text-red-700">{erreur}</p>
      )}

      <div className="mt-6 flex justify-end gap-3">
        <button
          type="button"
          onClick={onAnnuler}
          disabled={enCours}
          className="rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-60"
        >
          {libelleAnnuler}
        </button>
        <button
          type="button"
          onClick={onConfirmer}
          disabled={enCours}
          className="rounded-xl border border-red-300 bg-red-50 px-4 py-2 text-sm font-semibold text-red-700 hover:bg-red-100 disabled:opacity-60"
        >
          {enCours ? 'Suppression...' : libelleConfirmer}
        </button>
      </div>
    </Modal>
  );
}