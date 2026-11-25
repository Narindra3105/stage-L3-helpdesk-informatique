import { useEffect, useState } from 'react';
import { Clock, CircleCheck, Headset, Hourglass, Percent, Ticket } from 'lucide-react';
import { getDashboardStats } from '../api/statsService';
import EnTetePage from '../components/common/EnTetePage';
import Modal from '../components/common/Modal';
import StatCard from '../components/common/StatCard';
import LatestTicketsTable from '../components/dashboard/LatestTicketsTable';
import WorkloadList from '../components/dashboard/WorkloadList';
import NouveauTicketForm from '../components/tickets/NouveauTicketForm';
import { formatDuree } from '../utils/format';
import type { DashboardStats } from '../types/stats';

export default function DashboardPage() {
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [erreur, setErreur] = useState<string | null>(null);
  const [modalOuvert, setModalOuvert] = useState<boolean>(false);
  const [rechargement, setRechargement] = useState<number>(0);

  useEffect(() => {
    const charger = async () => {
      try {
        const data = await getDashboardStats();
        setStats(data);
      } catch {
        setErreur('Impossible de charger les statistiques.');
      } finally {
        setLoading(false);
      }
    };

    charger();
  }, [rechargement]);

  const apresCreation = () => {
    setModalOuvert(false);
    setRechargement((n) => n + 1);
  };

  return (
    <div>
      <EnTetePage
        icone={Headset}
        tuile
        titre="Tableau de bord"
        sousTitre="Vue d'ensemble de l'activité du support"
        action={
          <button
            onClick={() => setModalOuvert(true)}
            className="flex items-center gap-2 rounded-2xl bg-blue-700 px-5 py-3 text-sm font-semibold text-white shadow-lg shadow-blue-700/30 hover:bg-blue-800"
          >
            <Ticket size={18} />
            Nouveau ticket
          </button>
        }
      />

      {loading && <p className="mt-8 text-slate-500">Chargement...</p>}

      {erreur && (
        <p className="mt-8 rounded-lg bg-red-50 px-4 py-3 text-sm text-red-700">{erreur}</p>
      )}

      {stats && (
        <>
          <div className="mt-6 grid grid-cols-2 gap-4 lg:grid-cols-5">
            <StatCard
              label="Tickets ouverts"
              value={stats.resume.tickets_ouverts}
              icone={Ticket}
              couleur="bleu"
            />
            <StatCard
              label="SLA dépassé"
              value={stats.resume.sla_depasse}
              danger={stats.resume.sla_depasse > 0}
              icone={Hourglass}
              couleur="rouge"
            />
            <StatCard
              label="Résolus aujourd'hui"
              value={stats.resume.resolus_aujourdhui}
              icone={CircleCheck}
              couleur="vert"
            />
            <StatCard
              label="Temps moyen de résolution"
              value={formatDuree(stats.resume.temps_moyen_minutes)}
              icone={Clock}
              couleur="violet"
            />
            <StatCard
              label="Respect du SLA"
              value={stats.resume.respect_sla === null ? '—' : `${stats.resume.respect_sla} %`}
              hint={`${stats.resume.sla_depasse} en retard sur ${stats.resume.tickets_ouverts} ouverts`}
              icone={Percent}
              couleur="orange"
            />
          </div>

          <div className="mt-6 grid gap-6 lg:grid-cols-3">
            <WorkloadList techniciens={stats.charge_techniciens} lienVoirPlus="/techniciens" />
            <div className="lg:col-span-2">
              <LatestTicketsTable tickets={stats.derniers_tickets} lienVoirTous="/tickets" />
            </div>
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