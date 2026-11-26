import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  BookOpen,
  ChevronRight,
  CircleCheck,
  CircleHelp,
  FileText,
  Handshake,
  Headset,
  Hourglass,
  Ticket as IconeTicket,
} from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import { getArticles } from '../api/articleService';
import { getTickets } from '../api/ticketService';
import Badge from '../components/common/Badge';
import EnTetePage from '../components/common/EnTetePage';
import ListeStylee from '../components/common/ListeStylee';
import type { ColonneListe } from '../components/common/ListeStylee';
import StatCard from '../components/common/StatCard';
import type { CouleurStat } from '../components/common/StatCard';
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

interface CarteAccueil {
  libelle: string;
  valeur: number;
  icone: LucideIcon;
  couleur: CouleurStat;
}

const classeCarte = 'rounded-2xl bg-white p-6 shadow-md shadow-blue-900/5 ring-1 ring-slate-100';

const colonnesTickets: ColonneListe<Ticket>[] = [
  {
    cle: 'numero',
    titre: 'N°',
    poids: 1.1,
    rendu: (t) => <span className="text-slate-500">{t.numero}</span>,
  },
  {
    cle: 'sujet',
    titre: 'Sujet',
    poids: 2.2,
    rendu: (t) => (
      <Link
        to={`/tickets/${t.id}`}
        className="block truncate font-medium text-slate-900 hover:text-blue-700"
      >
        {t.sujet}
      </Link>
    ),
  },
  {
    cle: 'statut',
    titre: 'Statut',
    rendu: (t) => (
      <Badge couleur={couleurStatutDemandeur(t)}>{libelleStatutDemandeur(t)}</Badge>
    ),
  },
  {
    cle: 'cree',
    titre: 'Créé',
    secondaire: true,
    rendu: (t) => <span className="text-slate-500">{dateCourte(t.date_creation)}</span>,
  },
];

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
        setErreur(messageErreur(e, 'Impossible de charger votre espace.'));
      } finally {
        setLoading(false);
      }
    };

    charger();
  }, []);

  const cartes = useMemo<CarteAccueil[]>(
    () => [
      {
        libelle: 'Tickets en cours',
        valeur: tickets.filter((t) => !t.est_final).length,
        icone: IconeTicket,
        couleur: 'bleu',
      },
      {
        libelle: 'En attente de ma réponse',
        valeur: tickets.filter(estEnAttenteDeReponse).length,
        icone: Hourglass,
        couleur: 'rouge',
      },
      {
        libelle: 'Résolus ce mois',
        valeur: tickets.filter(estResoluCeMois).length,
        icone: CircleCheck,
        couleur: 'vert',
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
      <EnTetePage icone={Headset} tuile titre="Accueil" sousTitre="Votre espace support" />

      {loading && <p className="mt-8 text-slate-500">Chargement...</p>}

      {erreur && (
        <p className="mt-8 rounded-lg bg-red-50 px-4 py-3 text-sm text-red-700">{erreur}</p>
      )}

      {!loading && !erreur && (
        <div className="mt-6 space-y-6">
          <div className="flex items-center gap-5 rounded-2xl border-l-4 border-blue-700 bg-white p-6 shadow-md shadow-blue-900/5 ring-1 ring-slate-100">
            <Handshake size={44} strokeWidth={1.6} className="shrink-0 text-blue-700" />
            <div>
              <h2 className="text-xl font-bold text-blue-950">
                Bonjour {prenom}, que pouvons-nous faire pour vous ?
              </h2>
              <p className="mt-1 text-sm text-slate-500">
                Suivez l'avancement de vos tickets ou cherchez une solution dans l'aide.
              </p>
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-3">
            {cartes.map((carte) => (
              <StatCard
                key={carte.libelle}
                label={carte.libelle}
                value={carte.valeur}
                icone={carte.icone}
                couleur={carte.couleur}
              />
            ))}
          </div>

          <div className="grid gap-6 lg:grid-cols-3">
            <div className={`${classeCarte} border-l-4 border-l-blue-700 lg:col-span-2`}>
              <div className="flex items-center justify-between gap-4">
                <h2 className="flex items-center gap-3 text-lg font-bold text-slate-900">
                  <FileText size={22} className="text-blue-700" />
                  Mes derniers tickets
                </h2>
                <Link
                  to="/tickets"
                  className="flex shrink-0 items-center gap-1 text-sm font-semibold text-blue-700 hover:underline"
                >
                  Voir tout
                  <ArrowRight size={16} />
                </Link>
              </div>

              {derniersTickets.length === 0 ? (
                <p className="mt-5 text-sm text-slate-500">
                  Vous n'avez encore envoyé aucun ticket.
                </p>
              ) : (
                <div className="mt-5">
                  <ListeStylee
                    integree
                    colonnes={colonnesTickets}
                    lignes={derniersTickets}
                    cleLigne={(t) => t.id}
                  />
                </div>
              )}
            </div>

            <div className={`${classeCarte} flex flex-col`}>
              <h2 className="flex items-center gap-3 text-lg font-bold text-slate-900">
                <CircleHelp size={22} className="text-blue-700" />
                Questions fréquentes
              </h2>

              {articlesPopulaires.length === 0 ? (
                <div className="mt-5 flex flex-1 flex-col items-center justify-center py-4 text-center">
                  <div className="flex h-20 w-20 items-center justify-center rounded-full bg-blue-50 text-blue-300">
                    <BookOpen size={40} strokeWidth={1.5} />
                  </div>
                  <p className="mt-4 text-sm text-slate-500">Aucun article disponible.</p>
                </div>
              ) : (
                <ul className="mt-5 flex-1 space-y-1">
                  {articlesPopulaires.map((article) => (
                    <li key={article.id}>
                      <Link
                        to={`/base-connaissances/${article.id}`}
                        className="flex items-center justify-between gap-2 rounded-xl px-3 py-2.5 text-sm text-slate-700 hover:bg-slate-50 hover:text-blue-700"
                      >
                        <span>{article.titre}</span>
                        <ChevronRight size={16} className="shrink-0 text-slate-400" />
                      </Link>
                    </li>
                  ))}
                </ul>
              )}

              <div className="mt-5 flex justify-center">
                <Link
                  to="/base-connaissances"
                  className="inline-flex items-center gap-2 rounded-xl border border-blue-600 bg-blue-600/5 px-4 py-2 text-sm font-semibold text-blue-700 transition-colors hover:bg-blue-600/10"
                >
                  <BookOpen size={16} />
                  Consulter l'aide
                </Link>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}