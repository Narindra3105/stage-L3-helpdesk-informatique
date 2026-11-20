import { useRef, useState } from 'react';
import type { Dispatch, SetStateAction } from 'react';
import { changerStatut } from '../api/ticketService';
import { messageErreur } from '../utils/erreurs';
import type { Statut } from '../types/referentiel';
import type { Ticket } from '../types/ticket';

interface OptionsDeplacement {
  tickets: Ticket[];
  statuts: Statut[];
  setTickets: Dispatch<SetStateAction<Ticket[]>>;
  peutDeplacer: (ticket: Ticket) => boolean;
}

export const useDeplacementTickets = ({
  tickets,
  statuts,
  setTickets,
  peutDeplacer,
}: OptionsDeplacement) => {
  const [erreurDeplacement, setErreurDeplacement] = useState<string | null>(null);
  const generationRef = useRef<number>(0);

  const deplacer = async (ticketId: number, statutId: number) => {
    const ticket = tickets.find((t) => t.id === ticketId);
    const statut = statuts.find((s) => s.id === statutId);

    if (!ticket || !statut || ticket.statut_id === statutId || !peutDeplacer(ticket)) {
      return;
    }

    generationRef.current += 1;
    setErreurDeplacement(null);
    setTickets((prev) =>
      prev.map((t) =>
        t.id === ticketId
          ? {
              ...t,
              statut_id: statut.id,
              statut_nom: statut.nom,
              statut_code: statut.code,
              est_final: statut.est_final,
            }
          : t
      )
    );

    try {
      const misAJour = await changerStatut(ticketId, statutId);
      setTickets((prev) => prev.map((t) => (t.id === misAJour.id ? misAJour : t)));
    } catch (e) {
      setTickets((prev) => prev.map((t) => (t.id === ticketId ? ticket : t)));
      setErreurDeplacement(messageErreur(e, 'Impossible de modifier le statut du ticket.'));
    } finally {
      generationRef.current += 1;
    }
  };

  return { deplacer, erreurDeplacement, generationRef };
};