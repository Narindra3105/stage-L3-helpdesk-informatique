import { useLayoutEffect, useRef, useState } from 'react';
import type { CSSProperties, ReactNode } from 'react';
import { List } from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import PaginationListe from './PaginationListe';

const HAUTEUR_LIGNE = 64;
const HAUTEUR_ENTETE = 50;
const HAUTEUR_PIED = 61;
const MARGE_BAS = 80;
const HAUTEUR_MAX_INTEGREE = 460;
const LIGNES_MIN = 3;
const LIGNES_INITIALES = 5;

export interface ColonneListe<T> {
  cle: string;
  titre: string;
  poids?: number;
  icone?: LucideIcon;
  secondaire?: boolean;
  rendu: (ligne: T) => ReactNode;
}

export interface UniteListe {
  singulier: string;
  pluriel: string;
  icone?: LucideIcon;
}

interface ListeStyleeProps<T> {
  colonnes: ColonneListe<T>[];
  lignes: T[];
  cleLigne: (ligne: T) => string | number;
  actions?: (ligne: T) => ReactNode;
  largeurActions?: string;
  iconeActions?: LucideIcon;
  unite?: UniteListe;
  signature?: string;
  integree?: boolean;
}

const classeGrille =
  'grid grid-cols-[var(--liste-compact)] items-center gap-4 px-5 md:grid-cols-[var(--liste-large)]';

const calculerLignesParPage = (racine: HTMLElement, integree: boolean): number => {
  const hauteurDisponible = integree
    ? HAUTEUR_MAX_INTEGREE
    : window.innerHeight - (racine.getBoundingClientRect().top + window.scrollY) - MARGE_BAS;
  const hauteurPourLignes = hauteurDisponible - HAUTEUR_ENTETE - HAUTEUR_PIED;
  return Math.max(LIGNES_MIN, Math.floor(hauteurPourLignes / HAUTEUR_LIGNE));
};

export default function ListeStylee<T>({
  colonnes,
  lignes,
  cleLigne,
  actions,
  largeurActions = '8rem',
  iconeActions: IconeActions,
  unite,
  signature = '',
  integree = false,
}: ListeStyleeProps<T>) {
  const racineRef = useRef<HTMLDivElement>(null);
  const [lignesParPage, setLignesParPage] = useState<number>(LIGNES_INITIALES);
  const [pageDemandee, setPageDemandee] = useState<number>(1);
  const [signaturePrecedente, setSignaturePrecedente] = useState<string>(signature);

  useLayoutEffect(() => {
    const mettreAJour = () => {
      if (racineRef.current !== null) {
        setLignesParPage(calculerLignesParPage(racineRef.current, integree));
      }
    };

    mettreAJour();
    window.addEventListener('resize', mettreAJour);
    return () => window.removeEventListener('resize', mettreAJour);
  }, [integree, lignes.length]);

  if (signaturePrecedente !== signature) {
    setSignaturePrecedente(signature);
    setPageDemandee(1);
  }

  const paginee = unite !== undefined;
  const nbPages = paginee ? Math.max(1, Math.ceil(lignes.length / lignesParPage)) : 1;
  const page = Math.min(pageDemandee, nbPages);
  const lignesVisibles = paginee
    ? lignes.slice((page - 1) * lignesParPage, page * lignesParPage)
    : lignes;

  const gabarit = (liste: ColonneListe<T>[]): string =>
    [
      ...liste.map((colonne) => `minmax(0, ${colonne.poids ?? 1}fr)`),
      ...(actions ? [largeurActions] : []),
    ].join(' ');

  const style = {
    '--liste-compact': gabarit(colonnes.filter((colonne) => !colonne.secondaire)),
    '--liste-large': gabarit(colonnes),
  } as CSSProperties;

  const IconePied = unite?.icone ?? List;

  return (
    <div
      ref={racineRef}
      style={style}
      className={
        integree
          ? 'overflow-hidden rounded-xl border border-slate-100'
          : 'overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm'
      }
    >
      <div className={`${classeGrille} bg-slate-50 py-3.5 text-sm font-semibold text-slate-600`}>
        {colonnes.map((colonne) => {
          const Icone = colonne.icone;
          return (
            <div
              key={colonne.cle}
              className={`min-w-0 items-center gap-2 ${colonne.secondaire ? 'hidden md:flex' : 'flex'}`}
            >
              {Icone && <Icone size={16} className="shrink-0 text-slate-500" />}
              <span className="truncate">{colonne.titre}</span>
            </div>
          );
        })}
        {actions && (
          <div className="flex items-center justify-end gap-2">
            {IconeActions && <IconeActions size={16} className="shrink-0 text-slate-500" />}
            Actions
          </div>
        )}
      </div>

      <ul>
        {lignesVisibles.map((ligne) => (
          <li
            key={cleLigne(ligne)}
            className={`${classeGrille} min-h-16 border-t border-slate-100 py-3 text-sm text-slate-700 transition-colors hover:bg-slate-50/70`}
          >
            {colonnes.map((colonne) => (
              <div
                key={colonne.cle}
                className={`min-w-0 ${colonne.secondaire ? 'hidden md:block' : ''}`}
              >
                {colonne.rendu(ligne)}
              </div>
            ))}
            {actions && <div className="flex items-center justify-end gap-2">{actions(ligne)}</div>}
          </li>
        ))}
      </ul>

      {unite && (
        <div className="flex items-center justify-between gap-4 border-t border-slate-100 px-5 py-3">
          <p className="flex items-center gap-2 text-sm text-slate-600">
            <IconePied size={18} className="shrink-0 text-slate-500" />
            {lignes.length} {lignes.length > 1 ? unite.pluriel : unite.singulier}
          </p>
          {nbPages > 1 && (
            <PaginationListe page={page} nbPages={nbPages} onChange={setPageDemandee} />
          )}
        </div>
      )}
    </div>
  );
}