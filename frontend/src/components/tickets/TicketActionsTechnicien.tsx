import { useState } from 'react';
import {
  ArrowRightLeft,
  CircleCheck,
  Pause,
  Play,
  SlidersHorizontal,
  UserCheck,
} from 'lucide-react';
import { useAuth } from '../../hooks/useAuth';
import Modal from '../common/Modal';
import TransfertForm from './TransfertForm';
import { trouverStatutParCode } from '../../utils/statuts';
import type { Statut } from '../../types/referentiel';
import type { Ticket } from '../../types/ticket';

const classePrimaire =
  'flex w-full items-center justify-center gap-2 rounded-xl border border-blue-600 bg-blue-600/5 px-4 py-2.5 text-sm font-semibold text-blue-700 hover:bg-blue-600/10 disabled:opacity-60';

const classeSecondaire =
  'flex w-full items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-60';

interface TicketActionsTechnicienProps {
  ticket: Ticket;
  statuts: Statut[];
  enCours: boolean;
  onStatut: (statutId: number) => void;
  onPrendre: () => void;
  onTransfert: () => void;
}

export default function TicketActionsTechnicien({
  ticket,
  statuts,
  enCours,
  onStatut,
  onPrendre,
  onTransfert,
}: TicketActionsTechnicienProps) {
  const { user } = useAuth();
  const [transfertOuvert, setTransfertOuvert] = useState<boolean>(false);

  if (user === null) {
    return null;
  }

  const statutEnCours = trouverStatutParCode(statuts, 'en_cours');
  const statutAttente = trouverStatutParCode(statuts, 'en_attente');
  const statutResolu = trouverStatutParCode(statuts, 'resolu');
  const estMoi = ticket.technicien_id === user.id;

  const renduActions = () => {
    if (ticket.est_final) {
      return <p className="text-sm text-slate-500">Ce ticket est terminé.</p>;
    }

    if (ticket.technicien_id === null) {
      return (
        <button onClick={onPrendre} disabled={enCours} className={classePrimaire}>
          <UserCheck size={18} />
          Prendre ce ticket
        </button>
      );
    }

    if (!estMoi) {
      return (
        <p className="text-sm text-slate-500">Ce ticket est assigné à {ticket.technicien_nom}.</p>
      );
    }

    return (
      <>
        {statutResolu && (
          <button
            onClick={() => onStatut(statutResolu.id)}
            disabled={enCours}
            className={classePrimaire}
          >
            <CircleCheck size={18} />
            Marquer comme résolu
          </button>
        )}

        {statutEnCours && ticket.statut_id !== statutEnCours.id && (
          <button
            onClick={() => onStatut(statutEnCours.id)}
            disabled={enCours}
            className={classeSecondaire}
          >
            <Play size={16} />
            {statutAttente && ticket.statut_id === statutAttente.id
              ? 'Reprendre le traitement'
              : 'Démarrer le traitement'}
          </button>
        )}

        {statutAttente && ticket.statut_id !== statutAttente.id && (
          <button
            onClick={() => onStatut(statutAttente.id)}
            disabled={enCours}
            className={classeSecondaire}
          >
            <Pause size={16} />
            Mettre en attente
          </button>
        )}

        <button
          onClick={() => setTransfertOuvert(true)}
          disabled={enCours}
          className={classeSecondaire}
        >
          <ArrowRightLeft size={16} />
          Transférer à un collègue
        </button>
      </>
    );
  };

  return (
    <div className="space-y-3 rounded-2xl bg-white p-6 shadow-md shadow-blue-900/5 ring-1 ring-slate-100">
      <h2 className="flex items-center gap-3 text-lg font-bold text-slate-900">
        <SlidersHorizontal size={22} className="text-blue-700" />
        Actions
      </h2>

      <div className="space-y-3 pt-1">{renduActions()}</div>

      {transfertOuvert && (
        <Modal titre="Transférer à un collègue" onFermer={() => setTransfertOuvert(false)}>
          <TransfertForm
            ticket={ticket}
            monId={user.id}
            onSucces={() => {
              setTransfertOuvert(false);
              onTransfert();
            }}
            onAnnuler={() => setTransfertOuvert(false)}
          />
        </Modal>
      )}
    </div>
  );
}