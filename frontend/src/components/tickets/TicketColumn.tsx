import type { ReactNode } from 'react';
import { useDroppable } from '@dnd-kit/core';
import { CircleCheck, Clock, Flag, Inbox } from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import type { CouleurBadge } from '../common/Badge';
import { couleurStatut } from '../../utils/badges';
import type { CodeStatut, Statut } from '../../types/referentiel';

interface StyleColonne {
  entete: string;
  fond: string;
  point: string;
  titre: string;
  pastille: string;
  vide: string;
}

const styles: Record<CouleurBadge, StyleColonne> = {
  bleu: {
    entete: 'bg-blue-100/80',
    fond: 'bg-blue-50/70',
    point: 'bg-blue-600',
    titre: 'text-blue-700',
    pastille: 'bg-blue-200/70 text-blue-700',
    vide: 'text-blue-300',
  },
  orange: {
    entete: 'bg-orange-100/80',
    fond: 'bg-orange-50/70',
    point: 'bg-orange-500',
    titre: 'text-orange-600',
    pastille: 'bg-orange-200/70 text-orange-700',
    vide: 'text-orange-300',
  },
  vert: {
    entete: 'bg-green-100/80',
    fond: 'bg-green-50/70',
    point: 'bg-green-600',
    titre: 'text-green-700',
    pastille: 'bg-green-200/70 text-green-700',
    vide: 'text-green-400',
  },
  rouge: {
    entete: 'bg-red-100/80',
    fond: 'bg-red-50/70',
    point: 'bg-red-600',
    titre: 'text-red-700',
    pastille: 'bg-red-200/70 text-red-700',
    vide: 'text-red-300',
  },
  gris: {
    entete: 'bg-slate-100',
    fond: 'bg-slate-50/80',
    point: 'bg-slate-500',
    titre: 'text-slate-700',
    pastille: 'bg-slate-200 text-slate-700',
    vide: 'text-slate-400',
  },
};

const iconesVides: Partial<Record<CodeStatut, LucideIcon>> = {
  en_cours: Clock,
  resolu: CircleCheck,
  clos: Flag,
};

interface TicketColumnProps {
  statut: Statut;
  nombre: number;
  children: ReactNode;
}

export default function TicketColumn({ statut, nombre, children }: TicketColumnProps) {
  const { setNodeRef, isOver } = useDroppable({
    id: `statut-${statut.id}`,
    data: { statutId: statut.id },
  });
  const style = styles[couleurStatut(statut.code)];
  const IconeVide = (statut.code !== null && iconesVides[statut.code]) || Inbox;

  return (
    <div
      ref={setNodeRef}
      className={`w-72 shrink-0 overflow-hidden rounded-2xl shadow-sm ring-1 ring-slate-200/70 ${
        isOver ? 'ring-2 ring-blue-400' : ''
      }`}
    >
      <div className={`flex items-center justify-between px-4 py-4 ${style.entete}`}>
        <h2 className={`flex items-center gap-2.5 text-base font-bold ${style.titre}`}>
          <span className={`h-3 w-3 shrink-0 rounded-full ${style.point}`} />
          {statut.nom}
        </h2>
        <span
          className={`flex h-7 min-w-7 items-center justify-center rounded-full px-2 text-sm font-semibold ${style.pastille}`}
        >
          {nombre}
        </span>
      </div>

      <div className={`min-h-112 p-3 ${style.fond}`}>
        {nombre === 0 ? (
          <div className="flex min-h-96 flex-col items-center justify-center text-center">
            <IconeVide size={56} strokeWidth={1.4} className={style.vide} />
            <p className="mt-4 text-sm font-semibold text-slate-500">Aucun ticket</p>
            <p className="text-sm text-slate-500">dans cette colonne</p>
          </div>
        ) : (
          <div className="flex flex-col gap-3">{children}</div>
        )}
      </div>
    </div>
  );
}