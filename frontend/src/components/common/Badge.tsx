import type { ReactNode } from 'react';

export type CouleurBadge = 'rouge' | 'orange' | 'vert' | 'bleu' | 'gris';

const styles: Record<CouleurBadge, string> = {
  rouge: 'bg-red-50 text-red-700',
  orange: 'bg-amber-50 text-amber-700',
  vert: 'bg-green-50 text-green-700',
  bleu: 'bg-blue-50 text-blue-700',
  gris: 'bg-slate-100 text-slate-600',
};

interface BadgeProps {
  couleur: CouleurBadge;
  point?: boolean;
  children: ReactNode;
}

export default function Badge({ couleur, point = false, children }: BadgeProps) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-full px-3 py-1 text-xs font-semibold ${styles[couleur]}`}
    >
      {point && <span className="h-2 w-2 shrink-0 rounded-full bg-current" aria-hidden="true" />}
      {children}
    </span>
  );
}