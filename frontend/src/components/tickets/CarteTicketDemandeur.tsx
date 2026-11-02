import { Link } from 'react-router-dom';
import { format } from 'date-fns';
import PriorityBadge from './PriorityBadge';
import { dateEnvoi, estEnAttenteDeReponse, groupeTicket } from '../../utils/demandeur';
import type { Ticket } from '../../types/ticket';

const infoSecondaire = (ticket: Ticket): string => {
  switch (groupeTicket(ticket)) {
    case 'envoyes':
      return `Envoyé ${dateEnvoi(ticket.date_creation)}`;
    case 'resolus':
      return ticket.date_resolution
        ? `Résolu le ${format(new Date(ticket.date_resolution), 'dd/MM')}`
        : ticket.statut_nom;
    default:
      if (estEnAttenteDeReponse(ticket)) {
        return 'Votre réponse est attendue';
      }
      return ticket.technicien_nom
        ? `${ticket.technicien_nom} · ${ticket.statut_nom}`
        : ticket.statut_nom;
  }
};

interface CarteTicketDemandeurProps {
  ticket: Ticket;
}

export default function CarteTicketDemandeur({ ticket }: CarteTicketDemandeurProps) {
  const attente = estEnAttenteDeReponse(ticket);

  return (
    <Link
      to={`/tickets/${ticket.id}`}
      className="block rounded-xl border border-slate-200 bg-white p-4 hover:border-blue-300 hover:shadow-sm"
    >
      <p className="text-sm font-semibold text-slate-900">{ticket.sujet}</p>
      <div className="mt-2 flex items-center gap-2">
        <PriorityBadge nom={ticket.priorite_nom} couleur={ticket.priorite_couleur} />
        <span className="text-xs text-slate-400">{ticket.numero}</span>
      </div>
      <p className={`mt-2 text-xs ${attente ? 'font-medium text-orange-600' : 'text-slate-500'}`}>
        {infoSecondaire(ticket)}
      </p>
    </Link>
  );
}