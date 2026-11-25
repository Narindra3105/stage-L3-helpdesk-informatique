import { Link } from 'react-router-dom';
import { ArrowRight, FileText } from 'lucide-react';
import Badge from '../common/Badge';
import ListeStylee from '../common/ListeStylee';
import type { ColonneListe } from '../common/ListeStylee';
import { couleurPriorite, couleurStatut } from '../../utils/badges';
import { nomComplet } from '../../utils/format';
import type { DernierTicket } from '../../types/stats';

const colonnes: ColonneListe<DernierTicket>[] = [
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
    rendu: (t) => <span className="block truncate font-medium text-slate-900">{t.sujet}</span>,
  },
  {
    cle: 'priorite',
    titre: 'Priorité',
    rendu: (t) => <Badge couleur={couleurPriorite(t.priorite_nom)}>{t.priorite_nom}</Badge>,
  },
  {
    cle: 'technicien',
    titre: 'Technicien',
    secondaire: true,
    rendu: (t) => (
      <span className="block truncate text-slate-600">
        {t.technicien_nom ? nomComplet(t.technicien_prenom, t.technicien_nom) : 'Non assigné'}
      </span>
    ),
  },
  {
    cle: 'statut',
    titre: 'Statut',
    rendu: (t) => <Badge couleur={couleurStatut(t.statut_code)}>{t.statut_nom}</Badge>,
  },
];

interface LatestTicketsTableProps {
  tickets: DernierTicket[];
  lienVoirTous?: string;
}

export default function LatestTicketsTable({ tickets, lienVoirTous }: LatestTicketsTableProps) {
  return (
    <div className="h-full rounded-2xl bg-white p-6 shadow-md shadow-blue-900/5 ring-1 ring-slate-100">
      <div className="flex items-center justify-between gap-4">
        <h2 className="flex items-center gap-3 text-lg font-bold text-slate-900">
          <FileText size={22} className="text-blue-700" />
          Derniers tickets
        </h2>
        {lienVoirTous && (
          <Link
            to={lienVoirTous}
            className="flex shrink-0 items-center gap-1 text-sm font-semibold text-blue-700 hover:underline"
          >
            Voir tous
            <ArrowRight size={16} />
          </Link>
        )}
      </div>

      {tickets.length === 0 ? (
        <p className="mt-6 text-sm text-slate-500">Aucun ticket pour le moment.</p>
      ) : (
        <div className="mt-5">
          <ListeStylee integree colonnes={colonnes} lignes={tickets} cleLigne={(t) => t.id} />
        </div>
      )}
    </div>
  );
}