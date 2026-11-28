import { useEffect, useState } from 'react';
import type { ChangeEvent } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  CircleCheck,
  FileText,
  SlidersHorizontal,
  Ticket as IconeTicket,
  Trash2,
} from 'lucide-react';
import {
  assignerTicket,
  changerStatut,
  getTicket,
  prendreTicket,
  supprimerTicket,
} from '../api/ticketService';
import { getStatuts } from '../api/referentielService';
import { getUtilisateurs } from '../api/utilisateurService';
import { useAuth } from '../hooks/useAuth';
import Badge from '../components/common/Badge';
import ModalConfirmation from '../components/common/ModalConfirmation';
import PriorityBadge from '../components/tickets/PriorityBadge';
import SlaCard from '../components/tickets/SlaCard';
import TicketActionsTechnicien from '../components/tickets/TicketActionsTechnicien';
import TicketComments from '../components/tickets/TicketComments';
import TicketInfo from '../components/tickets/TicketInfo';
import { retourListeTickets } from '../config/navigation';
import { couleurStatut } from '../utils/badges';
import { messageErreur } from '../utils/erreurs';
import { nomComplet } from '../utils/format';
import type { Statut } from '../types/referentiel';
import type { Ticket } from '../types/ticket';
import type { Utilisateur } from '../types/user';

const classeSelect =
  'mt-1.5 w-full rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm text-slate-700 outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-600/20 disabled:opacity-60';

export default function TicketDetailPage() {
  const { id } = useParams<{ id: string }>();
  const ticketId = Number(id);
  const idValide = Number.isInteger(ticketId) && ticketId >= 1;

  const navigate = useNavigate();
  const { user } = useAuth();
  const estAdmin = user?.role === 'admin';
  const estTechnicien = user?.role === 'technicien';

  const [ticket, setTicket] = useState<Ticket | null>(null);
  const [statuts, setStatuts] = useState<Statut[]>([]);
  const [utilisateurs, setUtilisateurs] = useState<Utilisateur[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [erreur, setErreur] = useState<string | null>(null);
  const [erreurAction, setErreurAction] = useState<string | null>(null);
  const [enCours, setEnCours] = useState<boolean>(false);
  const [suppressionOuverte, setSuppressionOuverte] = useState<boolean>(false);
  const [suppressionEnCours, setSuppressionEnCours] = useState<boolean>(false);
  const [erreurSuppression, setErreurSuppression] = useState<string | null>(null);

  useEffect(() => {
    if (!idValide) {
      return;
    }

    const charger = async () => {
      try {
        const [donneesTicket, listeStatuts, listeUtilisateurs] = await Promise.all([
          getTicket(ticketId),
          getStatuts(),
          estAdmin ? getUtilisateurs() : Promise.resolve<Utilisateur[]>([]),
        ]);
        setTicket(donneesTicket);
        setStatuts(listeStatuts);
        setUtilisateurs(listeUtilisateurs);
      } catch (e) {
        setErreur(messageErreur(e, 'Impossible de charger le ticket.'));
      } finally {
        setLoading(false);
      }
    };

    charger();
  }, [ticketId, idValide, estAdmin]);

  const appliquer = async (action: () => Promise<Ticket>) => {
    setErreurAction(null);
    setEnCours(true);
    try {
      const misAJour = await action();
      setTicket(misAJour);
    } catch (e) {
      setErreurAction(messageErreur(e, "L'action a échoué."));
    } finally {
      setEnCours(false);
    }
  };

  const surChangementStatut = (event: ChangeEvent<HTMLSelectElement>) => {
    if (!ticket) {
      return;
    }
    const statutId = Number(event.target.value);
    if (statutId === ticket.statut_id) {
      return;
    }
    appliquer(() => changerStatut(ticket.id, statutId));
  };

  const surChangementTechnicien = (event: ChangeEvent<HTMLSelectElement>) => {
    if (!ticket) {
      return;
    }
    const technicienId = event.target.value === '' ? null : Number(event.target.value);
    if (technicienId === ticket.technicien_id) {
      return;
    }
    appliquer(() => assignerTicket(ticket.id, technicienId));
  };

  const retour = user ? retourListeTickets[user.role] : retourListeTickets.admin;

  const fermerSuppression = () => {
    setSuppressionOuverte(false);
    setErreurSuppression(null);
  };

  const confirmerSuppression = async () => {
    if (!ticket) {
      return;
    }
    setErreurSuppression(null);
    setSuppressionEnCours(true);
    try {
      await supprimerTicket(ticket.id);
      navigate(retour.to);
    } catch (e) {
      setErreurSuppression(messageErreur(e, 'Impossible de supprimer le ticket.'));
      setSuppressionEnCours(false);
    }
  };

  const lienRetour = (
    <Link
      to={retour.to}
      className="inline-flex items-center gap-2 rounded-xl bg-white px-4 py-2 text-sm font-semibold text-blue-700 shadow-sm shadow-blue-900/5 ring-1 ring-slate-100 hover:bg-slate-50"
    >
      <ArrowLeft size={16} />
      {retour.label}
    </Link>
  );

  if (!idValide) {
    return (
      <div>
        {lienRetour}
        <p className="mt-6 rounded-lg bg-red-50 px-4 py-3 text-sm text-red-700">Ticket invalide.</p>
      </div>
    );
  }

  if (loading) {
    return <p className="text-slate-500">Chargement...</p>;
  }

  if (erreur || !ticket) {
    return (
      <div>
        {lienRetour}
        <p className="mt-6 rounded-lg bg-red-50 px-4 py-3 text-sm text-red-700">
          {erreur ?? 'Ticket introuvable.'}
        </p>
      </div>
    );
  }

  const statutResolu = statuts.find((s) => s.code === 'resolu');
  const techniciensActifs = utilisateurs.filter(
    (u) => u.role === 'technicien' && u.statut === 'actif'
  );
  const technicienCourantAbsent =
    ticket.technicien_id !== null &&
    !techniciensActifs.some((t) => t.id === ticket.technicien_id);

  return (
    <div>
      {lienRetour}

      <div className="mt-6 flex items-start gap-5">
        <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl bg-blue-700 text-white shadow-md shadow-blue-700/25">
          <IconeTicket size={32} />
        </div>
        <div className="min-w-0">
          <p className="text-sm font-semibold uppercase tracking-wide text-blue-700">
            {estTechnicien ? 'Traitement du ticket' : 'Détail du ticket'}
          </p>
          <h1 className="mt-1 text-3xl font-bold text-blue-950">
            {ticket.numero} · {ticket.sujet}
          </h1>
          <div className="mt-3 flex flex-wrap items-center gap-2">
            <PriorityBadge nom={ticket.priorite_nom} couleur={ticket.priorite_couleur} />
            <Badge couleur={couleurStatut(ticket.statut_code)}>{ticket.statut_nom}</Badge>
            {ticket.categorie_nom && <Badge couleur="gris">{ticket.categorie_nom}</Badge>}
          </div>
        </div>
      </div>

      {erreurAction && (
        <p className="mt-4 rounded-lg bg-red-50 px-4 py-3 text-sm text-red-700">{erreurAction}</p>
      )}

      <div className="mt-6 grid items-start gap-6 lg:grid-cols-3">
        <div className="space-y-6 lg:col-span-2">
          <div className="rounded-2xl bg-white p-6 shadow-md shadow-blue-900/5 ring-1 ring-slate-100">
            <h2 className="flex items-center gap-3 text-lg font-bold text-slate-900">
              <FileText size={22} className="text-blue-700" />
              Description
            </h2>
            <p className="mt-4 whitespace-pre-wrap text-sm text-slate-700">
              {ticket.description ?? 'Aucune description.'}
            </p>
          </div>

          <TicketComments ticket={ticket} variante={estTechnicien ? 'echanges' : 'historique'} />
        </div>

        <div className="space-y-6">
          {estTechnicien && (
            <TicketActionsTechnicien
              ticket={ticket}
              statuts={statuts}
              enCours={enCours}
              onStatut={(statutId) => appliquer(() => changerStatut(ticket.id, statutId))}
              onPrendre={() => appliquer(() => prendreTicket(ticket.id))}
              onTransfert={() => navigate('/mes-tickets')}
            />
          )}

          {estAdmin && (
            <div className="space-y-4 rounded-2xl bg-white p-6 shadow-md shadow-blue-900/5 ring-1 ring-slate-100">
              <h2 className="flex items-center gap-3 text-lg font-bold text-slate-900">
                <SlidersHorizontal size={22} className="text-blue-700" />
                Actions
              </h2>

              <div>
                <label htmlFor="statut" className="block text-sm font-medium text-slate-700">
                  Statut
                </label>
                <select
                  id="statut"
                  value={ticket.statut_id}
                  onChange={surChangementStatut}
                  disabled={enCours}
                  className={classeSelect}
                >
                  {statuts.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.nom}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label htmlFor="technicien" className="block text-sm font-medium text-slate-700">
                  Technicien
                </label>
                <select
                  id="technicien"
                  value={ticket.technicien_id ?? ''}
                  onChange={surChangementTechnicien}
                  disabled={enCours || Boolean(ticket.est_final)}
                  className={classeSelect}
                >
                  <option value="">Non assigné</option>
                  {technicienCourantAbsent && ticket.technicien_id !== null && (
                    <option value={ticket.technicien_id}>
                      {ticket.technicien_nom} (indisponible)
                    </option>
                  )}
                  {techniciensActifs.map((t) => (
                    <option key={t.id} value={t.id}>
                      {nomComplet(t.prenom, t.nom)}
                    </option>
                  ))}
                </select>
              </div>

              {statutResolu && !ticket.est_final && (
                <button
                  onClick={() => appliquer(() => changerStatut(ticket.id, statutResolu.id))}
                  disabled={enCours}
                  className="flex w-full items-center justify-center gap-2 rounded-xl border border-blue-600 bg-blue-600/5 px-4 py-2.5 text-sm font-semibold text-blue-700 hover:bg-blue-600/10 disabled:opacity-60"
                >
                  <CircleCheck size={18} />
                  Marquer comme résolu
                </button>
              )}

              <div className="border-t border-slate-100 pt-4">
                <button
                  onClick={() => setSuppressionOuverte(true)}
                  disabled={enCours}
                  className="flex w-full items-center justify-center gap-2 rounded-xl border border-red-300 bg-red-50 px-4 py-2.5 text-sm font-semibold text-red-700 hover:bg-red-100 disabled:opacity-60"
                >
                  <Trash2 size={18} />
                  Supprimer le ticket
                </button>
              </div>
            </div>
          )}

          <TicketInfo ticket={ticket} />
          <SlaCard ticket={ticket} />
        </div>
      </div>

      {suppressionOuverte && (
        <ModalConfirmation
          titre="Supprimer le ticket"
          message={`Le ticket ${ticket.numero} sera supprimé définitivement, avec ses commentaires et ses fichiers joints. Cette action est irréversible.`}
          libelleConfirmer="Supprimer définitivement"
          enCours={suppressionEnCours}
          erreur={erreurSuppression}
          onConfirmer={confirmerSuppression}
          onAnnuler={fermerSuppression}
        />
      )}
    </div>
  );
}