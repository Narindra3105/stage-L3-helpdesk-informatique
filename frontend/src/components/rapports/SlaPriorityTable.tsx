import { Flag } from 'lucide-react';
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
    <div className="rounded-2xl bg-white p-6 shadow-md shadow-blue-900/5 ring-1 ring-slate-100">
      <div className="flex items-center gap-3">
        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-blue-50 text-blue-700">
          <Flag size={22} />
        </div>
        <div>
          <h2 className="text-lg font-bold text-blue-950">Par priorité</h2>
          <p className="text-sm text-slate-500">Respect du SLA selon le niveau de priorité</p>
        </div>
      </div>

      <div className="mt-5">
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