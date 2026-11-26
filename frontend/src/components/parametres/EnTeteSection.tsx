import type { ReactNode } from 'react';
import type { LucideIcon } from 'lucide-react';

interface EnTeteSectionProps {
  icone: LucideIcon;
  titre: string;
  description: string;
  action?: ReactNode;
}

export default function EnTeteSection({
  icone: Icone,
  titre,
  description,
  action,
}: EnTeteSectionProps) {
  return (
    <div className="flex items-start justify-between gap-4">
      <div className="flex min-w-0 items-start gap-4">
        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-blue-50 text-blue-700">
          <Icone size={22} />
        </div>
        <div className="min-w-0">
          <h2 className="text-lg font-bold text-slate-900">{titre}</h2>
          <p className="mt-0.5 text-sm text-slate-500">{description}</p>
        </div>
      </div>
      {action}
    </div>
  );
}