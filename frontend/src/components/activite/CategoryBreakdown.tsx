import { Tag } from 'lucide-react';
import { COULEUR_BARRE } from '../../utils/couleursGraphique';
import type { CategorieActivite } from '../../utils/activiteTechnicien';

interface CategoryBreakdownProps {
  categories: CategorieActivite[];
}

export default function CategoryBreakdown({ categories }: CategoryBreakdownProps) {
  const maximum = Math.max(1, ...categories.map((c) => c.nombre));

  return (
    <div className="rounded-2xl bg-white p-6 shadow-md shadow-blue-900/5 ring-1 ring-slate-100">
      <div className="flex items-center gap-3">
        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-blue-50 text-blue-700">
          <Tag size={22} />
        </div>
        <div>
          <h2 className="text-lg font-bold text-blue-950">Par catégorie</h2>
          <p className="text-sm text-slate-500">Répartition des tickets résolus</p>
        </div>
      </div>

      {categories.length === 0 ? (
        <div className="mt-6 flex flex-col items-center py-10 text-center">
          <div className="flex h-20 w-20 items-center justify-center rounded-full bg-blue-50 text-blue-300">
            <Tag size={40} strokeWidth={1.5} />
          </div>
          <p className="mt-4 text-sm font-semibold text-slate-500">
            Aucun ticket résolu cette semaine.
          </p>
        </div>
      ) : (
        <ul className="mt-6 space-y-5">
          {categories.map((categorie) => (
            <li key={categorie.nom}>
              <div className="flex items-center justify-between gap-3 text-sm">
                <span className="min-w-0 truncate text-slate-700">{categorie.nom}</span>
                <span className="rounded-full bg-blue-50 px-2.5 py-0.5 text-xs font-semibold text-blue-700">
                  {categorie.nombre}
                </span>
              </div>
              <div className="mt-2 h-2.5 rounded-full bg-slate-100">
                <div
                  className="h-2.5 rounded-full"
                  style={{
                    width: `${(categorie.nombre / maximum) * 100}%`,
                    backgroundColor: COULEUR_BARRE,
                  }}
                />
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}