import type { LucideIcon } from 'lucide-react';

export type CouleurStat = 'bleu' | 'rouge' | 'vert' | 'violet' | 'orange';

const styles: Record<CouleurStat, { pastille: string; barre: string }> = {
  bleu: { pastille: 'bg-blue-100 text-blue-600', barre: 'from-blue-500 via-blue-200' },
  rouge: { pastille: 'bg-red-100 text-red-500', barre: 'from-red-400 via-red-200' },
  vert: { pastille: 'bg-green-100 text-green-600', barre: 'from-green-500 via-green-200' },
  violet: { pastille: 'bg-violet-100 text-violet-600', barre: 'from-violet-500 via-violet-200' },
  orange: { pastille: 'bg-orange-100 text-orange-500', barre: 'from-orange-400 via-orange-200' },
};

interface StatCardProps {
  label: string;
  value: string | number;
  hint?: string;
  danger?: boolean;
  icone?: LucideIcon;
  couleur?: CouleurStat;
}

export default function StatCard({
  label,
  value,
  hint,
  danger = false,
  icone: Icone,
  couleur = 'bleu',
}: StatCardProps) {
  const style = styles[couleur];

  return (
    <div className="relative overflow-hidden rounded-2xl bg-white p-5 pb-6 shadow-md shadow-blue-900/5 ring-1 ring-slate-100">
      <div className="flex items-start gap-4">
        {Icone && (
          <div
            className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-full ${style.pastille}`}
          >
            <Icone size={24} />
          </div>
        )}
        <div className="min-w-0">
          <p className="text-sm text-slate-500">{label}</p>
          <p className={`mt-1 text-3xl font-bold ${danger ? 'text-red-600' : 'text-slate-900'}`}>
            {value}
          </p>
          {hint && <p className="mt-1 text-xs text-slate-500">{hint}</p>}
        </div>
      </div>
      <div
        className={`absolute inset-x-5 bottom-0 h-1 rounded-full bg-linear-to-r to-transparent ${style.barre}`}
      />
    </div>
  );
}