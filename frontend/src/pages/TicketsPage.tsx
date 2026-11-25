import { useEffect, useMemo, useState } from 'react';
import { Plus, Ticket as IconeTicket } from 'lucide-react';
import { getTickets } from '../api/ticketService';
import { getPriorites, getStatuts } from '../api/referentielService';
import EnTetePage from '../components/common/EnTetePage';
import Modal from '../components/common/Modal';
import NouveauTicketForm from '../components/tickets/NouveauTicketForm';
import TicketBoard from '../components/tickets/TicketBoard';
import TicketFilters from '../components/tickets/TicketFilters';
import { useAuth } from '../hooks/useAuth';
import { useDeplacementTickets } from '../hooks/useDeplacementTickets';
import { peutChangerStatut } from '../utils/permissions';
import type { Priorite, Statut } from '../types/referentiel';
import type { Ticket } from '../types/ticket';

export default function TicketsPage() {
  const { user } = useAuth();

  const [tickets, setTickets] = useState<Ticket[]>([]);
  const [statuts, setStatuts] = useState<Statut[]>([]);
  const [priorites, setPriorites] = useState<Priorite[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [erreur, setErreur] = useState<string | null>(null);
  const [modalOuvert, setModalOuvert] = useState<boolean>(false);

  const [recherche, setRecherche] = useState<string>('');
  const [prioriteFiltre, setPrioriteFiltre] = useState<string>('');
  const [technicienFiltre, setTechnicienFiltre] = useState<string>('');

  useEffect(() => {
    const charger = async () => {
      try {
        const [listeTickets, listeStatuts, listePriorites] = await Promise.all([
          getTickets(),
          getStatuts(),
          getPriorites(),
        ]);
        setTickets(listeTickets);
        setStatuts(listeStatuts);
        setPriorites(listePriorites);
      } catch {
        setErreur('Impossible de charger les tickets.');
      } finally {
        setLoading(false);
      }
    };

    charger();
  }, []);

  const techniciens = useMemo(() => {
    const parId = new Map<number, string>();
    tickets.forEach((t) => {
      if (t.technicien_id !== null && t.technicien_nom) {
        parId.set(t.technicien_id, t.technicien_nom);
      }
    });
    return Array.from(parId, ([id, nom]) => ({ id, nom }));
  }, [tickets]);

  const ticketsFiltres = useMemo(() => {
    const terme = recherche.trim().toLowerCase();
    return tickets.filter((t) => {
      if (
        terme &&
        !t.sujet.toLowerCase().includes(terme) &&
        !t.numero.toLowerCase().includes(terme)
      ) {
        return false;
      }
      if (prioriteFiltre && t.priorite_id !== Number(prioriteFiltre)) {
        return false;
      }
      if (technicienFiltre === 'aucun' && t.technicien_id !== null) {
        return false;
      }
      if (
        technicienFiltre &&
        technicienFiltre !== 'aucun' &&
        t.technicien_id !== Number(technicienFiltre)
      ) {
        return false;
      }
      return true;
    });
  }, [tickets, recherche, prioriteFiltre, technicienFiltre]);

  const peutDeplacer = (ticket: Ticket): boolean => peutChangerStatut(user, ticket);

  const { deplacer, erreurDeplacement } = useDeplacementTickets({
    tickets,
    statuts,
    setTickets,
    peutDeplacer,
  });

  const apresCreation = (ticket: Ticket) => {
    setModalOuvert(false);
    setTickets((prev) => [ticket, ...prev]);
  };

  return (
    <div>
      <EnTetePage
        icone={IconeTicket}
        tuile
        titre="Tickets"
        sousTitre="Glissez les cartes d'une colonne à l'autre pour changer le statut"
        action={
          <button
            onClick={() => setModalOuvert(true)}
            className="flex items-center gap-2 rounded-2xl bg-blue-700 px-5 py-3 text-sm font-semibold text-white shadow-lg shadow-blue-700/30 hover:bg-blue-800"
          >
            <Plus size={18} />
            Nouveau ticket
          </button>
        }
      />

      {loading && <p className="mt-8 text-slate-500">Chargement...</p>}

      {erreur && (
        <p className="mt-8 rounded-lg bg-red-50 px-4 py-3 text-sm text-red-700">{erreur}</p>
      )}

      {!loading && !erreur && (
        <>
          <div className="mt-6">
            <TicketFilters
              recherche={recherche}
              onRecherche={setRecherche}
              priorite={prioriteFiltre}
              onPriorite={setPrioriteFiltre}
              technicien={technicienFiltre}
              onTechnicien={setTechnicienFiltre}
              priorites={priorites}
              techniciens={techniciens}
            />
          </div>

          {erreurDeplacement && (
            <p className="mt-4 rounded-lg bg-red-50 px-4 py-3 text-sm text-red-700">
              {erreurDeplacement}
            </p>
          )}

          <div className="mt-6">
            <TicketBoard
              statuts={statuts}
              tickets={ticketsFiltres}
              peutDeplacer={peutDeplacer}
              onDeplacer={deplacer}
            />
          </div>
        </>
      )}

      {modalOuvert && (
        <Modal titre="Nouveau ticket" largeur="lg" onFermer={() => setModalOuvert(false)}>
          <NouveauTicketForm onSucces={apresCreation} onAnnuler={() => setModalOuvert(false)} />
        </Modal>
      )}
    </div>
  );
}