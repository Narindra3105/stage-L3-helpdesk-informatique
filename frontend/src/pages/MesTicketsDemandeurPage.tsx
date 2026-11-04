import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { getTickets } from '../api/ticketService';
import { getPriorites, getStatuts } from '../api/referentielService';
import Modal from '../components/common/Modal';
import CarteTicketDemandeur from '../components/tickets/CarteTicketDemandeur';
import FiltresDemandeur from '../components/tickets/FiltresDemandeur';
import NouveauTicketDemandeurForm from '../components/tickets/NouveauTicketDemandeurForm';
import { groupeTicket, libelleNomStatut } from '../utils/demandeur';
import type { GroupeTicket } from '../utils/demandeur';
import { messageErreur } from '../utils/erreurs';
import type { Priorite, Statut } from '../types/referentiel';
import type { Ticket } from '../types/ticket';

const GROUPES: { cle: GroupeTicket; titre: string; vide: string }[] = [
  { cle: 'envoyes', titre: 'Envoyés', vide: 'Aucun ticket envoyé' },
  { cle: 'traitement', titre: 'En traitement', vide: 'Aucun ticket en traitement' },
  { cle: 'resolus', titre: 'Résolus', vide: 'Aucun ticket résolu' },
];

export default function MesTicketsDemandeurPage() {
  const navigate = useNavigate();

  const [tickets, setTickets] = useState<Ticket[]>([]);
  const [statuts, setStatuts] = useState<Statut[]>([]);
  const [priorites, setPriorites] = useState<Priorite[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [erreur, setErreur] = useState<string | null>(null);
  const [modalOuvert, setModalOuvert] = useState<boolean>(false);

  const [recherche, setRecherche] = useState<string>('');
  const [statutFiltre, setStatutFiltre] = useState<string>('');
  const [prioriteFiltre, setPrioriteFiltre] = useState<string>('');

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
      } catch (e) {
        setErreur(messageErreur(e, 'Impossible de charger vos tickets.'));
      } finally {
        setLoading(false);
      }
    };

    charger();
  }, []);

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
      if (statutFiltre && t.statut_id !== Number(statutFiltre)) {
        return false;
      }
      if (prioriteFiltre && t.priorite_id !== Number(prioriteFiltre)) {
        return false;
      }
      return true;
    });
  }, [tickets, recherche, statutFiltre, prioriteFiltre]);

  const optionsStatuts = statuts.map((s) => ({
    valeur: String(s.id),
    libelle: libelleNomStatut(s.nom),
  }));

  const optionsPriorites = priorites.map((p) => ({
    valeur: String(p.id),
    libelle: p.nom,
  }));

  const apresCreation = (ticket: Ticket) => {
    setModalOuvert(false);
    navigate(`/tickets/${ticket.id}`);
  };

  return (
    <div>
      <div className="flex items-start justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Mes tickets</h1>
          <p className="mt-1 text-sm text-slate-500">Suivez l'avancement de vos demandes</p>
        </div>
        <button
          onClick={() => setModalOuvert(true)}
          className="rounded-lg bg-blue-700 px-4 py-2.5 text-sm font-semibold text-white hover:bg-blue-800"
        >
          Nouveau ticket
        </button>
      </div>

      {loading && <p className="mt-8 text-slate-500">Chargement...</p>}

      {erreur && (
        <p className="mt-8 rounded-lg bg-red-50 px-4 py-3 text-sm text-red-700">{erreur}</p>
      )}

      {!loading && !erreur && (
        <>
          <div className="mt-6">
            <FiltresDemandeur
              recherche={recherche}
              onRecherche={setRecherche}
              statut={statutFiltre}
              onStatut={setStatutFiltre}
              statuts={optionsStatuts}
              priorite={prioriteFiltre}
              onPriorite={setPrioriteFiltre}
              priorites={optionsPriorites}
            />
          </div>

          <div className="mt-6 grid gap-6 lg:grid-cols-3">
            {GROUPES.map((groupe) => {
              const liste = ticketsFiltres.filter((t) => groupeTicket(t) === groupe.cle);
              return (
                <section key={groupe.cle}>
                  <div className="flex items-center gap-2">
                    <h2 className="text-base font-semibold text-slate-900">{groupe.titre}</h2>
                    <span className="rounded-full bg-slate-200 px-2 py-0.5 text-xs font-semibold text-slate-600">
                      {liste.length}
                    </span>
                  </div>

                  <div className="mt-3 space-y-3">
                    {liste.length === 0 ? (
                      <p className="rounded-xl border border-dashed border-slate-300 px-4 py-6 text-center text-sm text-slate-400">
                        {groupe.vide}
                      </p>
                    ) : (
                      liste.map((ticket) => (
                        <CarteTicketDemandeur key={ticket.id} ticket={ticket} />
                      ))
                    )}
                  </div>
                </section>
              );
            })}
          </div>
        </>
      )}

      {modalOuvert && (
        <Modal titre="Nouveau ticket" largeur="lg" onFermer={() => setModalOuvert(false)}>
          <NouveauTicketDemandeurForm
            onSucces={apresCreation}
            onAnnuler={() => setModalOuvert(false)}
          />
        </Modal>
      )}
    </div>
  );
}