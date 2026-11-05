import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { getTicket } from '../api/ticketService';
import Badge from '../components/common/Badge';
import ConversationDemandeur from '../components/tickets/ConversationDemandeur';
import FriseTicket from '../components/tickets/FriseTicket';
import InfosDemandeur from '../components/tickets/InfosDemandeur';
import PiecesJointesTicket from '../components/tickets/PiecesJointesTicket';
import PriorityBadge from '../components/tickets/PriorityBadge';
import {
  couleurStatutDemandeur,
  estEnAttenteDeReponse,
  libelleStatutDemandeur,
} from '../utils/demandeur';
import { messageErreur } from '../utils/erreurs';
import type { Ticket } from '../types/ticket';

export default function TicketSuiviDemandeurPage() {
  const { id } = useParams<{ id: string }>();
  const ticketId = Number(id);
  const idValide = Number.isInteger(ticketId) && ticketId >= 1;

  const [ticket, setTicket] = useState<Ticket | null>(null);
  const [loading, setLoading] = useState<boolean>(idValide);
  const [erreur, setErreur] = useState<string | null>(null);

  useEffect(() => {
    if (!idValide) {
      return;
    }

    const charger = async () => {
      try {
        setTicket(await getTicket(ticketId));
      } catch (e) {
        setErreur(messageErreur(e, 'Impossible de charger le ticket.'));
      } finally {
        setLoading(false);
      }
    };

    charger();
  }, [ticketId, idValide]);

  const lienRetour = (
    <Link to="/tickets" className="text-sm font-medium text-blue-700 hover:underline">
      ← Retour à mes tickets
    </Link>
  );

  if (!idValide) {
    return (
      <div>
        {lienRetour}
        <p className="mt-6 rounded-lg bg-red-50 px-4 py-3 text-sm text-red-700">Ticket invalide.</p>
      </div>
    );
  }

  if (loading) {
    return <p className="text-slate-500">Chargement...</p>;
  }

  if (erreur || !ticket) {
    return (
      <div>
        {lienRetour}
        <p className="mt-6 rounded-lg bg-red-50 px-4 py-3 text-sm text-red-700">
          {erreur ?? 'Ticket introuvable.'}
        </p>
      </div>
    );
  }

  return (
    <div>
      {lienRetour}

      <p className="mt-4 text-xs font-semibold uppercase tracking-wide text-slate-400">
        Suivi du ticket
      </p>
      <h1 className="mt-1 text-2xl font-bold text-slate-900">
        {ticket.numero} · {ticket.sujet}
      </h1>

      <div className="mt-3 flex flex-wrap items-center gap-2">
        <PriorityBadge nom={ticket.priorite_nom} couleur={ticket.priorite_couleur} />
        <Badge couleur={couleurStatutDemandeur(ticket)}>{libelleStatutDemandeur(ticket)}</Badge>
        {ticket.categorie_nom && <Badge couleur="gris">{ticket.categorie_nom}</Badge>}
      </div>

      {estEnAttenteDeReponse(ticket) && !ticket.est_final && (
        <p className="mt-4 rounded-lg bg-orange-50 px-4 py-3 text-sm text-orange-700">
          Le technicien attend votre réponse pour continuer le traitement.
        </p>
      )}

      <div className="mt-6 grid gap-6 lg:grid-cols-3">
        <div className="space-y-6 lg:col-span-2">
          <ConversationDemandeur ticket={ticket} />
          <PiecesJointesTicket ticket={ticket} />
        </div>

        <div className="space-y-6">
          <InfosDemandeur ticket={ticket} />
          <FriseTicket ticket={ticket} />
        </div>
      </div>
    </div>
  );
}