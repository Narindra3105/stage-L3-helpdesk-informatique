import type { CouleurBadge } from '../components/common/Badge';
import type { CodeStatut } from '../types/referentiel';

export const couleurPriorite = (nom: string): CouleurBadge => {
  switch (nom.toLowerCase()) {
    case 'urgente':
    case 'critique':
      return 'rouge';
    case 'haute':
      return 'orange';
    case 'moyenne':
      return 'bleu';
    case 'basse':
      return 'vert';
    default:
      return 'gris';
  }
};

export const couleurStatut = (code: CodeStatut | null): CouleurBadge => {
  switch (code) {
    case 'ouvert':
      return 'bleu';
    case 'en_cours':
      return 'orange';
    case 'resolu':
      return 'vert';
    case 'en_attente':
    case 'clos':
      return 'gris';
    default:
      return 'gris';
  }
};