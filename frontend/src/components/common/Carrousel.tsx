import { useCallback, useEffect, useRef, useState } from 'react';
import type { ReactNode } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';

const ESPACE = 16;
const LARGEUR_PAR_DEFAUT = 288;

interface CarrouselProps {
  children: ReactNode;
}

const classeFleche =
  'absolute top-1/2 z-10 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full bg-white text-slate-800 shadow-lg shadow-blue-900/15 ring-1 ring-slate-100 transition-colors hover:bg-slate-50 print:hidden';

export default function Carrousel({ children }: CarrouselProps) {
  const conteneurRef = useRef<HTMLDivElement>(null);
  const pisteRef = useRef<HTMLDivElement>(null);
  const [peutReculer, setPeutReculer] = useState<boolean>(false);
  const [peutAvancer, setPeutAvancer] = useState<boolean>(false);

  const mettreAJour = useCallback(() => {
    const conteneur = conteneurRef.current;
    if (!conteneur) {
      return;
    }
    setPeutReculer(conteneur.scrollLeft > 1);
    setPeutAvancer(conteneur.scrollLeft + conteneur.clientWidth < conteneur.scrollWidth - 1);
  }, []);

  useEffect(() => {
    const conteneur = conteneurRef.current;
    const piste = pisteRef.current;
    if (!conteneur || !piste) {
      return;
    }

    const observateur = new ResizeObserver(mettreAJour);
    observateur.observe(conteneur);
    observateur.observe(piste);

    return () => observateur.disconnect();
  }, [mettreAJour]);

  const defiler = (sens: 1 | -1) => {
    const conteneur = conteneurRef.current;
    if (!conteneur) {
      return;
    }

    const premier = pisteRef.current?.firstElementChild;
    const largeur = premier instanceof HTMLElement ? premier.offsetWidth : LARGEUR_PAR_DEFAUT;

    conteneur.scrollBy({ left: sens * (largeur + ESPACE), behavior: 'smooth' });
  };

  return (
    <div className="relative">
      {peutReculer && (
        <button
          type="button"
          onClick={() => defiler(-1)}
          aria-label="Colonnes précédentes"
          className={`${classeFleche} -left-4`}
        >
          <ChevronLeft size={22} strokeWidth={2} />
        </button>
      )}

      <div
        ref={conteneurRef}
        onScroll={mettreAJour}
        className="scroll-invisible overflow-x-auto pb-4 print:overflow-visible"
      >
        <div ref={pisteRef} className="flex w-max gap-4">
          {children}
        </div>
      </div>

      {peutAvancer && (
        <button
          type="button"
          onClick={() => defiler(1)}
          aria-label="Colonnes suivantes"
          className={`${classeFleche} -right-4`}
        >
          <ChevronRight size={22} strokeWidth={2} />
        </button>
      )}
    </div>
  );
}