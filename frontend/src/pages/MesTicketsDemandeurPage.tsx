import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { CircleCheck, Hourglass, Plus, Send, Ticket as IconeTicket } from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import { getTickets } from '../api/ticketService';
import { getPriorites, getStatuts } from '../api/referentielService';
import EnTetePage from '../components/common/EnTetePage';
import Modal from '../components/common/Modal';
import CarteTicketDemandeur from '../components/tickets/CarteTicketDemandeur';
import FiltresDemandeur from '../components/tickets/FiltresDemandeur';
import NouveauTicketDemandeurForm from '../components/tickets/NouveauTicketDemandeurForm';
import { groupeTicket, libelleStatut } from '../utils/demandeur';
import type { GroupeTicket } from '../utils/demandeur';
import { messageErreur } from '../utils/erreurs';
import type { Priorite, Statut } from '../types/referentiel';
import type { Ticket } from '../types/ticket';

interface InfoGroupe {
  cle: GroupeTicket;
  titre: string;
  vide: string;
  icone: LucideIcon;
  pastille: string;
  iconeVide: string;
}

const GROUPES: InfoGroupe[] = [
  {
    cle: 'envoyes',
    titre: 'Envoyés',
    vide: 'Aucun ticket envoyé',
    icone: Send,
    pastille: 'bg-blue-100 text-blue-600',
    iconeVide: 'bg-blue-50 text-blue-300',
  },
  {
    cle: 'traitement',
    titre: 'En traitement',
    vide: 'Aucun ticket en traitement',
    icone: Hourglass,
    pastille: 'bg-blue-100 text-blue-600',
    iconeVide: 'bg-blue-50 text-blue-300',
  },
  {
    cle: 'resolus',
    titre: 'Résolus',
    vide: 'Aucun ticket résolu',
    icone: CircleCheck,
    pastille: 'bg-green-100 text-green-600',
    iconeVide: 'bg-green-50 text-green-400',
  },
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
    libelle: libelleStatut(s),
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
      <EnTetePage
        icone={IconeTicket}
        tuile
        titre="Mes tickets"
        sousTitre="Suivez l'avancement de vos demandes"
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

          <div className="mt-6 grid items-start gap-6 lg:grid-cols-3">
            {GROUPES.map((groupe) => {
              const liste = ticketsFiltres.filter((t) => groupeTicket(t) === groupe.cle);
              const Icone = groupe.icone;
              return (
                <section
                  key={groupe.cle}
                  className="rounded-2xl bg-white p-5 shadow-md shadow-blue-900/5 ring-1 ring-slate-100"
                >
                  <div className="flex items-center gap-3 border-b border-slate-100 pb-4">
                    <div
                      className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-full ${groupe.pastille}`}
                    >
                      <Icone size={22} />
                    </div>
                    <h2 className="text-lg font-bold text-blue-950">{groupe.titre}</h2>
                    <span className="rounded-full bg-blue-50 px-2.5 py-0.5 text-xs font-semibold text-blue-700">
                      {liste.length}
                    </span>
                  </div>

                  <div className="mt-4 space-y-3">
                    {liste.length === 0 ? (
                      <div className="flex flex-col items-center py-10 text-center">
                        <div
                          className={`flex h-20 w-20 items-center justify-center rounded-full ${groupe.iconeVide}`}
                        >
                          <Icone size={40} strokeWidth={1.5} />
                        </div>
                        <p className="mt-4 text-sm font-semibold text-slate-500">{groupe.vide}</p>
                      </div>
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