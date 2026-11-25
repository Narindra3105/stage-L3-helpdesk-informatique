import { ChevronLeft, ChevronRight } from 'lucide-react';

interface PaginationListeProps {
  page: number;
  nbPages: number;
  onChange: (page: number) => void;
}

type ElementPagination = number | 'ellipse';

const pagesAffichees = (page: number, total: number): ElementPagination[] => {
  if (total <= 5) {
    return Array.from({ length: total }, (_, index) => index + 1);
  }

  const numeros = [1, total, page - 1, page, page + 1]
    .filter((numero) => numero >= 1 && numero <= total)
    .filter((numero, index, liste) => liste.indexOf(numero) === index)
    .sort((a, b) => a - b);

  const resultat: ElementPagination[] = [];
  numeros.forEach((numero, index) => {
    if (index > 0 && numero - numeros[index - 1] > 1) {
      resultat.push('ellipse');
    }
    resultat.push(numero);
  });
  return resultat;
};

const classeFleche =
  'flex h-9 w-9 items-center justify-center rounded-full bg-slate-100 text-slate-500 transition-colors hover:bg-slate-200 disabled:cursor-not-allowed disabled:opacity-40';

export default function PaginationListe({ page, nbPages, onChange }: PaginationListeProps) {
  return (
    <nav aria-label="Pagination" className="flex items-center gap-1.5">
      <button
        type="button"
        onClick={() => onChange(page - 1)}
        disabled={page <= 1}
        aria-label="Page précédente"
        className={classeFleche}
      >
        <ChevronLeft size={18} />
      </button>

      {pagesAffichees(page, nbPages).map((element, index) =>
        element === 'ellipse' ? (
          <span key={`ellipse-${index}`} className="px-1 text-slate-400">
            …
          </span>
        ) : (
          <button
            key={element}
            type="button"
            onClick={() => onChange(element)}
            aria-label={`Page ${element}`}
            aria-current={element === page ? 'page' : undefined}
            className={`flex h-9 w-9 items-center justify-center rounded-full text-sm font-semibold transition-colors ${
              element === page
                ? 'bg-blue-800/90 text-white'
                : 'text-slate-600 hover:bg-slate-100'
            }`}
          >
            {element}
          </button>
        )
      )}

      <button
        type="button"
        onClick={() => onChange(page + 1)}
        disabled={page >= nbPages}
        aria-label="Page suivante"
        className={classeFleche}
      >
        <ChevronRight size={18} />
      </button>
    </nav>
  );
}