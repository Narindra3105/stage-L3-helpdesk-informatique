import type { ReactNode } from 'react';
import type { LucideIcon } from 'lucide-react';

interface EnTetePageProps {
  icone: LucideIcon;
  titre: string;
  sousTitre: string;
  tuile?: boolean;
  action?: ReactNode;
}

export default function EnTetePage({
  icone: Icone,
  titre,
  sousTitre,
  tuile = false,
  action,
}: EnTetePageProps) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-4">
      <div className="flex items-center gap-4">
        {tuile ? (
          <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-blue-700 text-white shadow-md shadow-blue-700/25">
            <Icone size={28} />
          </div>
        ) : (
          <Icone size={46} strokeWidth={1.8} className="shrink-0 text-blue-700" />
        )}
        <div>
          <h1 className="text-3xl font-bold text-blue-950">{titre}</h1>
          <p className="mt-0.5 text-slate-500">{sousTitre}</p>
        </div>
      </div>
      {action}
    </div>
  );
}