import type { ReactNode } from 'react';
import { CalendarDays, Clock, Info, Tag, User } from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import Badge from '../common/Badge';
import { formatDateHeure } from '../../utils/date';
import { resolutionEstimee } from '../../utils/demandeur';
import type { Ticket } from '../../types/ticket';

interface InfosDemandeurProps {
  ticket: Ticket;
}

interface Ligne {
  label: string;
  icone: LucideIcon;
  valeur: ReactNode;
}

export default function InfosDemandeur({ ticket }: InfosDemandeurProps) {
  const lignes: Ligne[] = [
    {
      label: 'Technicien',
      icone: User,
      valeur: ticket.technicien_nom ?? "En attente d'attribution",
    },
    { label: 'Créé le', icone: CalendarDays, valeur: formatDateHeure(ticket.date_creation) },
    {
      label: ticket.est_final ? 'Résolu le' : 'Résolution estimée',
      icone: Clock,
      valeur: resolutionEstimee(ticket),
    },
    {
      label: 'Catégorie',
      icone: Tag,
      valeur: ticket.categorie_nom ? <Badge couleur="bleu">{ticket.categorie_nom}</Badge> : '—',
    },
  ];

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