import { User } from 'lucide-react';
import Avatar from '../common/Avatar';
import Badge from '../common/Badge';
import PriorityBadge from './PriorityBadge';
import { nomComplet } from '../../utils/format';
import { estEnRetard, texteSlaCourt } from '../../utils/sla';
import type { Ticket } from '../../types/ticket';

export type VarianteCarte = 'admin' | 'technicien';

interface TicketCardProps {
  ticket: Ticket;
  variante?: VarianteCarte;
}

export default function TicketCard({ ticket, variante = 'admin' }: TicketCardProps) {
  const enRetard = estEnRetard(ticket);

  return (
    <div className="rounded-xl border border-l-4 border-slate-100 border-l-blue-600 bg-white p-4 shadow-md shadow-blue-900/5">
      <p className="text-base font-bold text-slate-900">{ticket.sujet}</p>

      <div className="mt-2.5 flex items-center gap-3">
        <PriorityBadge nom={ticket.priorite_nom} couleur={ticket.priorite_couleur} />
        <span className="h-4 w-px bg-slate-200" />
        <span className="text-xs text-slate-500">{ticket.numero}</span>
      </div>

      {variante === 'technicien' ? (
        <p
          className={`mt-3 flex items-center gap-2 text-xs ${
            enRetard ? 'font-medium text-red-600' : 'text-slate-500'
          }`}
        >
          <User size={16} className="shrink-0" />
          <span className="min-w-0">
            {nomComplet(ticket.demandeur_prenom, ticket.demandeur_nom)} · {texteSlaCourt(ticket)}
          </span>
        </p>
      ) : (
        <>
          {enRetard && (
            <div className="mt-2.5">
              <Badge couleur="rouge">SLA dépassé</Badge>
            </div>
          )}

          <div className="mt-3 flex items-center justify-between gap-3">
            <span className="flex min-w-0 items-center gap-2 text-sm text-slate-500">
              <User size={16} className="shrink-0" />
              <span className="truncate">{ticket.technicien_nom ?? 'Non assigné'}</span>
            </span>
            <Avatar
              texte={ticket.technicien_nom ? ticket.technicien_nom.charAt(0) : '?'}
              taille="md"
            />
          </div>
        </>
      )}
    </div>
  );
}