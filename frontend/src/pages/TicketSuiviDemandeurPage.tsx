import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, Ban, Ticket as IconeTicket } from 'lucide-react';
import { getTicket, supprimerTicket } from '../api/ticketService';
import Badge from '../components/common/Badge';
import ModalConfirmation from '../components/common/ModalConfirmation';
import ConversationDemandeur from '../components/tickets/ConversationDemandeur';
import FriseTicket from '../components/tickets/FriseTicket';
import InfosDemandeur from '../components/tickets/InfosDemandeur';
import PiecesJointesTicket from '../components/tickets/PiecesJointesTicket';
import PriorityBadge from '../components/tickets/PriorityBadge';
import {
  couleurStatutDemandeur,
  estEnAttenteDeReponse,
  groupeTicket,
  libelleStatutDemandeur,
} from '../utils/demandeur';
import { messageErreur } from '../utils/erreurs';
import type { Ticket } from '../types/ticket';

export default function TicketSuiviDemandeurPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const ticketId = Number(id);
  const idValide = Number.isInteger(ticketId) && ticketId >= 1;

  const [ticket, setTicket] = useState<Ticket | null>(null);
  const [loading, setLoading] = useState<boolean>(idValide);
  const [erreur, setErreur] = useState<string | null>(null);
  const [annulationOuverte, setAnnulationOuverte] = useState<boolean>(false);
  const [annulationEnCours, setAnnulationEnCours] = useState<boolean>(false);
  const [erreurAnnulation, setErreurAnnulation] = useState<string | null>(null);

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

  const fermerAnnulation = () => {
    setAnnulationOuverte(false);
    setErreurAnnulation(null);
  };

  const confirmerAnnulation = async () => {
    if (!ticket) {
      return;
    }
    setErreurAnnulation(null);
    setAnnulationEnCours(true);
    try {
      await supprimerTicket(ticket.id);
      navigate('/tickets');
    } catch (e) {
      setErreurAnnulation(messageErreur(e, "Impossible d'annuler la demande."));
      setAnnulationEnCours(false);
    }
  };

  const lienRetour = (
    <Link
      to="/tickets"
      className="inline-flex items-center gap-2 rounded-xl bg-white px-4 py-2 text-sm font-semibold text-blue-700 shadow-sm shadow-blue-900/5 ring-1 ring-slate-100 hover:bg-slate-50"
    >
      <ArrowLeft size={16} />
      Retour à mes tickets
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

  const peutAnnuler = ticket.technicien_id === null && groupeTicket(ticket) === 'envoyes';

  return (
    <div>
      {lienRetour}

      <div className="mt-6 flex flex-wrap items-start justify-between gap-4">
        <div className="flex items-start gap-5">
          <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl bg-blue-700 text-white shadow-md shadow-blue-700/25">
            <IconeTicket size={32} />
          </div>
          <div className="min-w-0">
            <p className="text-sm font-semibold uppercase tracking-wide text-blue-700">
              Suivi du ticket
            </p>
            <h1 className="mt-1 text-3xl font-bold text-blue-950">
              {ticket.numero} · {ticket.sujet}
            </h1>
            <div className="mt-3 flex flex-wrap items-center gap-2">
              <PriorityBadge nom={ticket.priorite_nom} couleur={ticket.priorite_couleur} />
              <Badge couleur={couleurStatutDemandeur(ticket)}>
                {libelleStatutDemandeur(ticket)}
              </Badge>
              {ticket.categorie_nom && <Badge couleur="gris">{ticket.categorie_nom}</Badge>}
            </div>
          </div>
        </div>

        {peutAnnuler && (
          <button
            onClick={() => setAnnulationOuverte(true)}
            className="flex shrink-0 items-center gap-2 rounded-xl border border-red-300 bg-red-50 px-4 py-2.5 text-sm font-semibold text-red-700 hover:bg-red-100"
          >
            <Ban size={16} />
            Annuler ma demande
          </button>
        )}
      </div>

      {estEnAttenteDeReponse(ticket) && !ticket.est_final && (
        <p className="mt-4 rounded-lg bg-orange-50 px-4 py-3 text-sm text-orange-700">
          Le technicien attend votre réponse pour continuer le traitement.
        </p>
      )}

      <div className="mt-6 grid items-start gap-6 lg:grid-cols-3">
        <div className="space-y-6 lg:col-span-2">
          <ConversationDemandeur ticket={ticket} />
          <PiecesJointesTicket ticket={ticket} />
        </div>

        <div className="space-y-6">
          <InfosDemandeur ticket={ticket} />
          <FriseTicket ticket={ticket} />
        </div>
      </div>

      {annulationOuverte && (
        <ModalConfirmation
          titre="Annuler ma demande"
          message={`Votre ticket ${ticket.numero} sera supprimé définitivement, avec ses messages et ses fichiers joints. Cette action est irréversible.`}
          libelleConfirmer="Oui, annuler ma demande"
          libelleAnnuler="Garder mon ticket"
          enCours={annulationEnCours}
          erreur={erreurAnnulation}
          onConfirmer={confirmerAnnulation}
          onAnnuler={fermerAnnulation}
        />
      )}
    </div>
  );
}