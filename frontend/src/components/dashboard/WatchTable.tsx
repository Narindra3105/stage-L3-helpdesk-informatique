import { Link } from 'react-router-dom';
import Badge from '../common/Badge';
import ListeStylee from '../common/ListeStylee';
import type { ColonneListe } from '../common/ListeStylee';
import PriorityBadge from '../tickets/PriorityBadge';
import { couleurStatut } from '../../utils/badges';
import { estEnRetard, texteSlaCourt } from '../../utils/sla';
import type { Ticket } from '../../types/ticket';

const colonnes: ColonneListe<Ticket>[] = [
  {
    cle: 'numero',
    titre: 'N°',
    poids: 1.1,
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
    rendu: (t) => <PriorityBadge nom={t.priorite_nom} couleur={t.priorite_couleur} />,
  },
  {
    cle: 'statut',
    titre: 'Statut',
    secondaire: true,
    rendu: (t) => <Badge couleur={couleurStatut(t.statut_code)}>{t.statut_nom}</Badge>,
  },
  {
    cle: 'sla',
    titre: 'Délai SLA',
    rendu: (t) => (
      <span className={estEnRetard(t) ? 'font-medium text-red-600' : 'text-slate-600'}>
        {t.date_limite_resolution ? texteSlaCourt(t) : '—'}
      </span>
    ),
  },
];

interface WatchTableProps {
  tickets: Ticket[];
}

export default function WatchTable({ tickets }: WatchTableProps) {
  return <ListeStylee integree colonnes={colonnes} lignes={tickets} cleLigne={(t) => t.id} />;
}