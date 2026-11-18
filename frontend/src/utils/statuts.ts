import type { CodeStatut, Statut } from '../types/referentiel';

export interface InfosCodeStatut {
  code: CodeStatut;
  libelle: string;
  final: boolean;
}

export const infosCodesStatut: InfosCodeStatut[] = [
  { code: 'ouvert', libelle: 'Ouvert', final: false },
  { code: 'en_cours', libelle: 'En cours', final: false },
  { code: 'en_attente', libelle: 'En attente', final: false },
  { code: 'resolu', libelle: 'Résolu', final: true },
  { code: 'clos', libelle: 'Clos', final: true },
];

export const trouverStatutParCode = (statuts: Statut[], code: CodeStatut): Statut | undefined => {
  return statuts.find((s) => s.code === code);
};