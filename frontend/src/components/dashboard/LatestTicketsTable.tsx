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
}

export default function LatestTicketsTable({ tickets }: LatestTicketsTableProps) {
  return (
    <div className="rounded-xl border border-slate-200 bg-white p-5">
      <h2 className="text-base font-semibold text-slate-900">Derniers tickets</h2>
      {tickets.length === 0 ? (
        <p className="mt-4 text-sm text-slate-500">Aucun ticket pour le moment.</p>
      ) : (
        <div className="mt-4">
          <ListeStylee integree colonnes={colonnes} lignes={tickets} cleLigne={(t) => t.id} />
        </div>
      )}
    </div>
  );
}