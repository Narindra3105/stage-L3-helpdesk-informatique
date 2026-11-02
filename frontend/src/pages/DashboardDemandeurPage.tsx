import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ChevronRight } from 'lucide-react';
import { getArticles } from '../api/articleService';
import { getTickets } from '../api/ticketService';
import Badge from '../components/common/Badge';
import { useAuth } from '../hooks/useAuth';
import {
  couleurStatutDemandeur,
  dateCourte,
  estEnAttenteDeReponse,
  estResoluCeMois,
  libelleStatutDemandeur,
} from '../utils/demandeur';
import { messageErreur } from '../utils/erreurs';
import type { Article } from '../types/article';
import type { Ticket } from '../types/ticket';

export default function DashboardDemandeurPage() {
  const { user } = useAuth();

  const [tickets, setTickets] = useState<Ticket[]>([]);
  const [articles, setArticles] = useState<Article[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [erreur, setErreur] = useState<string | null>(null);

  useEffect(() => {
    const charger = async () => {
      try {
        const [listeTickets, listeArticles] = await Promise.all([getTickets(), getArticles()]);
        setTickets(listeTickets);
        setArticles(listeArticles);
      } catch (e) {
        setErreur(messageErreur(e, "Impossible de charger votre espace."));
      } finally {
        setLoading(false);
      }
    };

    charger();
  }, []);

  const cartes = useMemo(
    () => [
      {
        libelle: 'Tickets en cours',
        valeur: tickets.filter((t) => !t.est_final).length,
      },
      {
        libelle: 'En attente de ma réponse',
        valeur: tickets.filter(estEnAttenteDeReponse).length,
      },
      {
        libelle: 'Résolus ce mois',
        valeur: tickets.filter(estResoluCeMois).length,
      },
    ],
    [tickets]
  );

  const derniersTickets = useMemo(() => tickets.slice(0, 5), [tickets]);

  const articlesPopulaires = useMemo(
    () => [...articles].sort((a, b) => b.nb_vues - a.nb_vues).slice(0, 4),
    [articles]
  );

  const prenom = user ? (user.prenom ?? user.nom) : '';

  return (
    <div>
      <h1 className="text-2xl font-bold text-slate-900">Accueil</h1>
      <p className="mt-1 text-sm text-slate-500">Votre espace support</p>

      {loading && <p className="mt-8 text-slate-500">Chargement...</p>}

      {erreur && (
        <p className="mt-8 rounded-lg bg-red-50 px-4 py-3 text-sm text-red-700">{erreur}</p>
      )}

      {!loading && !erreur && (
        <div className="mt-6 space-y-6">
          <div className="rounded-xl border border-slate-200 bg-white p-6">
            <h2 className="text-lg font-bold text-slate-900">
              Bonjour {prenom}, que pouvons-nous faire pour vous ?
            </h2>
            <p className="mt-1 text-sm text-slate-500">
              Suivez l'avancement de vos tickets ou cherchez une solution dans l'aide.
            </p>
          </div>

          <div className="grid gap-4 sm:grid-cols-3">
            {cartes.map((carte) => (
              <div key={carte.libelle} className="rounded-xl border border-slate-200 bg-white p-5">
                <p className="text-sm text-slate-500">{carte.libelle}</p>
                <p className="mt-2 text-3xl font-bold text-slate-900">{carte.valeur}</p>
              </div>
            ))}
          </div>

          <div className="grid gap-6 lg:grid-cols-3">
            <div className="rounded-xl border border-slate-200 bg-white p-5 lg:col-span-2">
              <div className="flex items-center justify-between">
                <h2 className="text-base font-semibold text-slate-900">Mes derniers tickets</h2>
                <Link to="/tickets" className="text-sm font-medium text-blue-700 hover:underline">
                  Voir tout
                </Link>
              </div>

              {derniersTickets.length === 0 ? (
                <p className="mt-4 text-sm text-slate-500">
                  Vous n'avez encore envoyé aucun ticket.
                </p>
              ) : (
                <table className="mt-4 w-full text-left text-sm">
                  <thead>
                    <tr className="border-b border-slate-200 text-xs uppercase text-slate-400">
                      <th className="pb-2 font-medium">N°</th>
                      <th className="pb-2 font-medium">Sujet</th>
                      <th className="pb-2 font-medium">Statut</th>
                      <th className="pb-2 text-right font-medium">Créé</th>
                    </tr>
                  </thead>
                  <tbody>
                    {derniersTickets.map((ticket) => (
                      <tr key={ticket.id} className="border-b border-slate-100 last:border-0">
                        <td className="py-3 pr-3 text-slate-500">{ticket.numero}</td>
                        <td className="py-3 pr-3">
                          <Link
                            to={`/tickets/${ticket.id}`}
                            className="font-medium text-slate-900 hover:text-blue-700"
                          >
                            {ticket.sujet}
                          </Link>
                        </td>
                        <td className="py-3 pr-3">
                          <Badge couleur={couleurStatutDemandeur(ticket)}>
                            {libelleStatutDemandeur(ticket)}
                          </Badge>
                        </td>
                        <td className="py-3 text-right text-slate-500">
                          {dateCourte(ticket.date_creation)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>

            <div className="rounded-xl border border-slate-200 bg-white p-5">
              <h2 className="text-base font-semibold text-slate-900">Questions fréquentes</h2>

              {articlesPopulaires.length === 0 ? (
                <p className="mt-4 text-sm text-slate-500">Aucun article disponible.</p>
              ) : (
                <ul className="mt-4 space-y-1">
                  {articlesPopulaires.map((article) => (
                    <li key={article.id}>
                      <Link
                        to={`/base-connaissances/${article.id}`}
                        className="flex items-center justify-between gap-2 rounded-lg px-2 py-2.5 text-sm text-slate-700 hover:bg-slate-50 hover:text-blue-700"
                      >
                        <span>{article.titre}</span>
                        <ChevronRight size={16} className="shrink-0 text-slate-400" />
                      </Link>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}