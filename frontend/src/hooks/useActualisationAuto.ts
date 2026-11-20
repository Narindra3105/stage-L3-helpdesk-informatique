import { useEffect, useRef } from 'react';

export const INTERVALLE_PAR_DEFAUT_MS = 30000;

interface OptionsActualisation {
  intervalleMs?: number;
  actif?: boolean;
}

export const useActualisationAuto = (
  actualiser: () => unknown,
  { intervalleMs = INTERVALLE_PAR_DEFAUT_MS, actif = true }: OptionsActualisation = {}
): void => {
  const actualiserRef = useRef(actualiser);

  useEffect(() => {
    actualiserRef.current = actualiser;
  }, [actualiser]);

  useEffect(() => {
    if (!actif) {
      return;
    }

    const lancer = () => {
      if (document.visibilityState === 'visible') {
        void actualiserRef.current();
      }
    };

    const minuteur = window.setInterval(lancer, intervalleMs);
    document.addEventListener('visibilitychange', lancer);

    return () => {
      window.clearInterval(minuteur);
      document.removeEventListener('visibilitychange', lancer);
    };
  }, [actif, intervalleMs]);
};