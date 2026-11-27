import {
  CalendarDays,
  CircleCheck,
  Clock,
  Info,
  RotateCcw,
  Tag,
  User,
  UserCog,
  Users,
} from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import { formatDateHeure } from '../../utils/date';
import { nomComplet } from '../../utils/format';
import type { Ticket } from '../../types/ticket';

interface TicketInfoProps {
  ticket: Ticket;
}

interface Ligne {
  label: string;
  icone: LucideIcon;
  valeur: string;
}

export default function TicketInfo({ ticket }: TicketInfoProps) {
  const lignes: Ligne[] = [
    {
      label: 'Demandeur',
      icone: User,
      valeur: nomComplet(ticket.demandeur_prenom, ticket.demandeur_nom),
    },
    { label: 'Technicien', icone: UserCog, valeur: ticket.technicien_nom ?? 'Non assigné' },
    { label: 'Équipe', icone: Users, valeur: ticket.equipe_nom },
    { label: 'Catégorie', icone: Tag, valeur: ticket.categorie_nom ?? '—' },
    { label: 'Créé le', icone: CalendarDays, valeur: formatDateHeure(ticket.date_creation) },
    {
      label: 'Première réponse',
      icone: Clock,
      valeur: formatDateHeure(ticket.date_premiere_reponse),
    },
    { label: 'Résolu le', icone: CircleCheck, valeur: formatDateHeure(ticket.date_resolution) },
  ];

  if (ticket.nb_reouvertures > 0) {
    lignes.push({
      label: 'Réouvertures',
      icone: RotateCcw,
      valeur: String(ticket.nb_reouvertures),
    });
  }

  return (
    <div className="rounded-2xl bg-white p-6 shadow-md shadow-blue-900/5 ring-1 ring-slate-100">
      <h2 className="flex items-center gap-3 text-lg font-bold text-slate-900">
        <Info size={22} className="text-blue-700" />
        Informations
      </h2>
      <dl className="mt-3 divide-y divide-slate-100">
        {lignes.map((ligne) => {
          const Icone = ligne.icone;
          return (
            <div key={ligne.label} className="flex items-center gap-3 py-3 text-sm">
              <Icone size={18} className="shrink-0 text-slate-500" />
              <dt className="flex-1 text-slate-500">{ligne.label}</dt>
              <dd className="text-right font-medium text-slate-900">{ligne.valeur}</dd>
            </div>
          );
        })}
      </dl>
    </div>
  );
}