import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  CircleCheck,
  ClipboardList,
  Clock,
  Flag,
  LayoutDashboard,
  Ticket,
  TriangleAlert,
} from 'lucide-react';
import { getTickets } from '../api/ticketService';
import { getPriorites } from '../api/referentielService';
import EnTetePage from '../components/common/EnTetePage';
import StatCard from '../components/common/StatCard';
import WatchTable from '../components/dashboard/WatchTable';
import { useActualisationAuto } from '../hooks/useActualisationAuto';
import { useAuth } from '../hooks/useAuth';
import { messageErreur } from '../utils/erreurs';
import { formatDuree, nomComplet } from '../utils/format';
import { calculerStatsTechnicien } from '../utils/statsTechnicien';
import type { Priorite } from '../types/referentiel';
import type { Ticket as TicketType } from '../types/ticket';

export default function DashboardTechnicienPage() {
  const { user } = useAuth();

  const [tickets, setTickets] = useState<TicketType[]>([]);
  const [priorites, setPriorites] = useState<Priorite[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [erreur, setErreur] = useState<string | null>(null);

  useEffect(() => {
    const charger = async () => {
      try {
        const [listeTickets, listePriorites] = await Promise.all([
          getTickets('mes-tickets'),
          getPriorites(),
        ]);
        setTickets(listeTickets);
        setPriorites(listePriorites);
      } catch (e) {
        setErreur(messageErreur(e, 'Impossible de charger votre tableau de bord.'));
      } finally {
        setLoading(false);
      }
    };

    charger();
  }, []);

  const rafraichir = useCallback(async (): Promise<boolean> => {
    try {
      const liste = await getTickets('mes-tickets');
      setTickets(liste);
      return true;
    } catch {
      return false;
    }
  }, []);

  useActualisationAuto(rafraichir, { actif: !loading && !erreur });

  const stats = useMemo(() => {
    if (user === null) {
      return null;
    }
    const niveaux = new Map(priorites.map((p) => [p.id, p.niveau_ordre]));
    return calculerStatsTechnicien(tickets, user.id, niveaux);
  }, [tickets, priorites, user]);

  const nombreRetards = stats ? stats.enRetard.length : 0;
  const texteRetards =
    nombreRetards === 1
      ? '1 ticket a dépassé son délai SLA'
      : `${nombreRetards} tickets ont dépassé leur délai SLA`;

  return (
    <div>
      <EnTetePage
        icone={LayoutDashboard}
        tuile
        titre={`Bonjour, ${user ? nomComplet(user.prenom, user.nom) : ''}`}
        sousTitre="Voici votre journée"
      />

      {loading && <p className="mt-8 text-slate-500">Chargement...</p>}

      {erreur && (
        <p className="mt-8 rounded-lg bg-red-50 px-4 py-3 text-sm text-red-700">{erreur}</p>
      )}

      {!loading && !erreur && stats && (
        <>
          <div className="mt-6 grid grid-cols-2 gap-4 lg:grid-cols-4">
            <StatCard
              label="Mes tickets ouverts"
              value={stats.ouverts}
              icone={Ticket}
              couleur="bleu"
            />
            <StatCard
              label="À traiter en priorité"
              value={stats.prioritaires}
              hint="priorités de niveau 1 et 2"
              icone={Flag}
              couleur="orange"
            />
            <StatCard
              label="Résolus aujourd'hui"
              value={stats.resolusAujourdhui}
              icone={CircleCheck}
              couleur="vert"
            />
            <StatCard
              label="Temps moyen"
              value={formatDuree(stats.tempsMoyenMinutes)}
              hint="sur les 30 derniers jours"
              icone={Clock}
              couleur="violet"
            />
          </div>

          {nombreRetards > 0 && (
            <div className="mt-6 flex items-start gap-4 rounded-2xl bg-red-50 p-5 ring-1 ring-red-100">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-red-100 text-red-500">
                <TriangleAlert size={22} />
              </div>
              <div className="min-w-0 flex-1">
                <p className="text-sm font-semibold text-red-700">Attention : {texteRetards}</p>
                <ul className="mt-2 space-y-1.5">
                  {stats.enRetard.slice(0, 3).map((ticket) => (
                    <li
                      key={ticket.id}
                      className="flex items-center justify-between gap-4 text-sm"
                    >
                      <span className="min-w-0 truncate text-red-800">
                        {ticket.numero} · {ticket.sujet}
                      </span>
                      <Link
                        to={`/tickets/${ticket.id}`}
                        className="shrink-0 font-semibold text-red-700 underline"
                      >
                        Ouvrir le ticket
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          )}

          <div className="mt-6 rounded-2xl bg-white p-6 shadow-md shadow-blue-900/5 ring-1 ring-slate-100">
            <div className="flex items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-blue-50 text-blue-700">
                  <ClipboardList size={22} />
                </div>
                <div>
                  <h2 className="text-lg font-bold text-blue-950">Mes tickets à surveiller</h2>
                  <p className="text-sm text-slate-500">Les tickets qui vous sont assignés</p>
                </div>
              </div>
              <Link
                to="/mes-tickets"
                className="flex shrink-0 items-center gap-1.5 text-sm font-semibold text-blue-700 hover:underline"
              >
                Voir tous mes tickets
                <ArrowRight size={16} />
              </Link>
            </div>

            {stats.aSurveiller.length === 0 ? (
              <p className="mt-5 text-sm text-slate-500">
                Aucun ticket ne vous est assigné pour le moment.{' '}
                <Link to="/file-attente" className="font-medium text-blue-700 hover:underline">
                  Consulter la file d'attente
                </Link>
              </p>
            ) : (
              <div className="mt-5">
                <WatchTable tickets={stats.aSurveiller} />
              </div>
            )}
          </div>
        </>
      )}
    </div>
  );
}