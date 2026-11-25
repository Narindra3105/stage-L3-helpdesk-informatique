import ListeStylee from '../common/ListeStylee';
import type { ColonneListe } from '../common/ListeStylee';
import PriorityBadge from '../tickets/PriorityBadge';
import type { SlaPriorite } from '../../types/stats';

const COULEUR_PAR_DEFAUT = '#64748B';

const colonnes: ColonneListe<SlaPriorite>[] = [
  {
    cle: 'priorite',
    titre: 'Priorité',
    rendu: (p) => <PriorityBadge nom={p.nom} couleur={p.couleur ?? COULEUR_PAR_DEFAUT} />,
  },
  {
    cle: 'tickets',
    titre: 'Tickets',
    rendu: (p) => p.tickets,
  },
  {
    cle: 'respect',
    titre: 'Dans les délais',
    rendu: (p) => (
      <span className="font-medium text-slate-900">
        {p.respect_sla === null ? '—' : `${p.respect_sla} %`}
      </span>
    ),
  },
];

interface SlaPriorityTableProps {
  priorites: SlaPriorite[];
}

export default function SlaPriorityTable({ priorites }: SlaPriorityTableProps) {
  return (
    <div className="rounded-xl border border-slate-200 bg-white p-5">
      <h2 className="text-base font-semibold text-slate-900">Par priorité</h2>

      <div className="mt-4">
        <ListeStylee
          integree
          colonnes={colonnes}
          lignes={priorites}
          cleLigne={(p) => p.id}
          unite={{ singulier: 'priorité', pluriel: 'priorités' }}
        />
      </div>
    </div>
  );
}