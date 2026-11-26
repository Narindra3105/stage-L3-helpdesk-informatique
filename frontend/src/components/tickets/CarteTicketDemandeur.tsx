import { Link } from 'react-router-dom';
import { format } from 'date-fns';
import { CalendarDays, ChevronRight } from 'lucide-react';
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
      className="flex items-center gap-3 rounded-xl border border-l-4 border-slate-100 border-l-blue-600 bg-white p-4 shadow-sm shadow-blue-900/5 transition-shadow hover:shadow-md"
    >
      <div className="min-w-0 flex-1">
        <p className="text-base font-bold text-slate-900">{ticket.sujet}</p>
        <div className="mt-2 flex items-center gap-3">
          <PriorityBadge nom={ticket.priorite_nom} couleur={ticket.priorite_couleur} />
          <span className="h-4 w-px bg-slate-200" />
          <span className="text-xs text-slate-500">{ticket.numero}</span>
        </div>
        <p
          className={`mt-2.5 flex items-center gap-2 text-xs ${
            attente ? 'font-medium text-orange-600' : 'text-slate-500'
          }`}
        >
          <CalendarDays size={14} className="shrink-0" />
          {infoSecondaire(ticket)}
        </p>
      </div>
      <ChevronRight size={20} className="shrink-0 text-slate-400" />
    </Link>
  );
}