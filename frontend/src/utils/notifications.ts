export type TypeToast = 'succes' | 'echec';

export interface Toast {
  id: number;
  type: TypeToast;
  texte: string;
}

type Ecouteur = (toast: Toast) => void;

const ecouteurs = new Set<Ecouteur>();
let dernierId = 0;

export const notifier = (type: TypeToast, texte: string): void => {
  dernierId += 1;
  const toast: Toast = { id: dernierId, type, texte };
  ecouteurs.forEach((ecouteur) => ecouteur(toast));
};

export const ecouterNotifications = (ecouteur: Ecouteur): (() => void) => {
  ecouteurs.add(ecouteur);
  return () => {
    ecouteurs.delete(ecouteur);
  };
};