import { useEffect, useMemo, useState } from 'react';
import { Activity, CircleCheck, Clock, Percent } from 'lucide-react';
import { getTickets } from '../api/ticketService';
import EnTetePage from '../components/common/EnTetePage';
import StatCard from '../components/common/StatCard';
import ActivityChart from '../components/activite/ActivityChart';
import CategoryBreakdown from '../components/activite/CategoryBreakdown';
import { useAuth } from '../hooks/useAuth';
import { calculerActiviteTechnicien } from '../utils/activiteTechnicien';
import { messageErreur } from '../utils/erreurs';
import { formatDuree } from '../utils/format';
import type { Ticket } from '../types/ticket';

export default function ActivitePage() {
  const { user } = useAuth();

  const [tickets, setTickets] = useState<Ticket[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [erreur, setErreur] = useState<string | null>(null);

  useEffect(() => {
    const charger = async () => {
      try {
        const liste = await getTickets('mes-tickets');
        setTickets(liste);
      } catch (e) {
        setErreur(messageErreur(e, 'Impossible de charger votre activité.'));
      } finally {
        setLoading(false);
      }
    };

    charger();
  }, []);

  const activite = useMemo(() => {
    if (user === null) {
      return null;
    }
    return calculerActiviteTechnicien(tickets, user.id);
  }, [tickets, user]);

  return (
    <div>
      <EnTetePage
        icone={Activity}
        tuile
        titre="Mon activité"
        sousTitre="Vos résultats sur la semaine"
      />

      {loading && <p className="mt-8 text-slate-500">Chargement...</p>}

      {erreur && (
        <p className="mt-8 rounded-lg bg-red-50 px-4 py-3 text-sm text-red-700">{erreur}</p>
      )}

      {!loading && !erreur && activite && (
        <>
          <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-3">
            <StatCard
              label="Résolus cette semaine"
              value={activite.resolus}
              hint={activite.periode}
              icone={CircleCheck}
              couleur="vert"
            />
            <StatCard
              label="Respect du SLA"
              value={activite.respectSla === null ? '—' : `${activite.respectSla} %`}
              hint="tickets résolus avec un délai SLA"
              icone={Percent}
              couleur="orange"
            />
            <StatCard
              label="Temps moyen"
              value={formatDuree(activite.tempsMoyenMinutes)}
              hint="de la création à la résolution"
              icone={Clock}
              couleur="violet"
            />
          </div>

          <div className="mt-6 grid items-start gap-6 lg:grid-cols-3">
            <div className="lg:col-span-2">
              <ActivityChart jours={activite.parJour} />
            </div>
            <CategoryBreakdown categories={activite.parCategorie} />
          </div>
        </>
      )}
    </div>
  );
}