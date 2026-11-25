import { Link } from 'react-router-dom';
import { Clock, Flag, Hash, Settings, Tag, Ticket as IconeTicket, User } from 'lucide-react';
import ListeStylee from '../common/ListeStylee';
import type { ColonneListe } from '../common/ListeStylee';
import PriorityBadge from './PriorityBadge';
import { formatDepuis } from '../../utils/date';
import { nomComplet } from '../../utils/format';
import type { Ticket } from '../../types/ticket';

interface QueueTableProps {
  tickets: Ticket[];
  enCoursId: number | null;
  onPrendre: (ticket: Ticket) => void;
  signature?: string;
}

const colonnes: ColonneListe<Ticket>[] = [
  {
    cle: 'numero',
    titre: 'N°',
    poids: 1.1,
    icone: Hash,
    rendu: (t) => <span className="text-slate-500">{t.numero}</span>,
  },
  {
    cle: 'sujet',
    titre: 'Sujet',
    poids: 2.2,
    rendu: (t) => (
      <Link
        to={`/tickets/${t.id}`}
        className="block truncate font-medium text-slate-900 hover:text-blue-700 hover:underline"
      >
        {t.sujet}
      </Link>
    ),
  },
  {
    cle: 'priorite',
    titre: 'Priorité',
    icone: Flag,
    rendu: (t) => <PriorityBadge nom={t.priorite_nom} couleur={t.priorite_couleur} />,
  },
  {
    cle: 'categorie',
    titre: 'Catégorie',
    icone: Tag,
    secondaire: true,
    rendu: (t) => <span className="text-slate-600">{t.categorie_nom ?? '—'}</span>,
  },
  {
    cle: 'demandeur',
    titre: 'Demandeur',
    icone: User,
    secondaire: true,
    rendu: (t) => (
      <span className="block truncate text-slate-600">
        {nomComplet(t.demandeur_prenom, t.demandeur_nom)}
      </span>
    ),
  },
  {
    cle: 'recu',
    titre: 'Reçu',
    icone: Clock,
    secondaire: true,
    rendu: (t) => <span className="text-slate-500">{formatDepuis(t.date_creation)}</span>,
  },
];

export default function QueueTable({
  tickets,
  enCoursId,
  onPrendre,
  signature = '',
}: QueueTableProps) {
  return (
    <ListeStylee
      colonnes={colonnes}
      lignes={tickets}
      cleLigne={(t) => t.id}
      largeurActions="6rem"
      iconeActions={Settings}
      unite={{ singulier: 'ticket', pluriel: 'tickets', icone: IconeTicket }}
      signature={signature}
      actions={(t) => (
        <button
          onClick={() => onPrendre(t)}
          disabled={enCoursId !== null}
          className="rounded-xl bg-blue-800/90 px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-blue-800 disabled:opacity-60"
        >
          {enCoursId === t.id ? '...' : 'Prendre'}
        </button>
      )}
    />
  );
}