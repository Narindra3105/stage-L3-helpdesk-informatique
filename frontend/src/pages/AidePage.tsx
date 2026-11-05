import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ChevronRight } from 'lucide-react';
import { getArticles } from '../api/articleService';
import { getCategories } from '../api/referentielService';
import { extraitCourt } from '../utils/articles';
import { messageErreur } from '../utils/erreurs';
import type { Article } from '../types/article';
import type { Categorie } from '../types/referentiel';

export default function AidePage() {
  const [articles, setArticles] = useState<Article[]>([]);
  const [categories, setCategories] = useState<Categorie[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [erreur, setErreur] = useState<string | null>(null);

  const [recherche, setRecherche] = useState<string>('');
  const [categorieFiltre, setCategorieFiltre] = useState<string>('');

  useEffect(() => {
    const charger = async () => {
      try {
        const [listeArticles, listeCategories] = await Promise.all([
          getArticles(),
          getCategories(),
        ]);
        setArticles(listeArticles);
        setCategories(listeCategories);
      } catch (e) {
        setErreur(messageErreur(e, "Impossible de charger l'aide."));
      } finally {
        setLoading(false);
      }
    };

    charger();
  }, []);

  const categoriesAvecArticles = useMemo(
    () =>
      categories
        .map((c) => ({
          ...c,
          nombre: articles.filter((a) => a.categorie_id === c.id).length,
        }))
        .filter((c) => c.nombre > 0),
    [categories, articles]
  );

  const terme = recherche.trim().toLowerCase();
  const filtreActif = terme !== '' || categorieFiltre !== '';

  const articlesAffiches = useMemo(() => {
    if (!filtreActif) {
      return [...articles].sort((a, b) => b.nb_vues - a.nb_vues).slice(0, 4);
    }
    return articles.filter((a) => {
      if (
        terme &&
        !a.titre.toLowerCase().includes(terme) &&
        !(a.extrait ?? '').toLowerCase().includes(terme)
      ) {
        return false;
      }
      if (categorieFiltre && String(a.categorie_id) !== categorieFiltre) {
        return false;
      }
      return true;
    });
  }, [articles, terme, categorieFiltre, filtreActif]);

  const choisirCategorie = (id: number) => {
    const valeur = String(id);
    setCategorieFiltre((courante) => (courante === valeur ? '' : valeur));
  };

  return (
    <div>
      <h1 className="text-2xl font-bold text-slate-900">Aide</h1>
      <p className="mt-1 text-sm text-slate-500">Trouvez une solution avant de créer un ticket</p>

      {loading && <p className="mt-8 text-slate-500">Chargement...</p>}

      {erreur && (
        <p className="mt-8 rounded-lg bg-red-50 px-4 py-3 text-sm text-red-700">{erreur}</p>
      )}

      {!loading && !erreur && (
        <>
          <div className="mt-6">
            <input
              type="text"
              value={recherche}
              onChange={(e) => setRecherche(e.target.value)}
              placeholder="Rechercher une solution…"
              aria-label="Rechercher une solution"
              className="w-full max-w-xl rounded-xl border border-indigo-200 bg-white px-5 py-3 text-sm text-slate-700 outline-none placeholder:text-slate-500 focus:border-blue-600 focus:ring-2 focus:ring-blue-600/20"
            />
          </div>

          {categoriesAvecArticles.length > 0 && (
            <div className="mt-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
              {categoriesAvecArticles.map((categorie) => {
                const actif = categorieFiltre === String(categorie.id);
                return (
                  <button
                    key={categorie.id}
                    onClick={() => choisirCategorie(categorie.id)}
                    aria-pressed={actif}
                    className={`rounded-xl border p-5 text-left ${
                      actif
                        ? 'border-blue-600 bg-blue-50'
                        : 'border-slate-200 bg-white hover:border-slate-300 hover:shadow-sm'
                    }`}
                  >
                    <p className="text-sm font-semibold text-slate-900">{categorie.nom}</p>
                    <p className="mt-1 text-sm text-slate-500">
                      {categorie.nombre} article{categorie.nombre > 1 ? 's' : ''}
                    </p>
                  </button>
                );
              })}
            </div>
          )}

          <h2 className="mt-8 text-base font-semibold text-slate-900">
            {filtreActif ? `Résultats (${articlesAffiches.length})` : 'Articles populaires'}
          </h2>

          {articlesAffiches.length === 0 ? (
            <p className="mt-4 text-sm text-slate-500">
              {filtreActif
                ? 'Aucune solution ne correspond. Vous pouvez créer un ticket depuis « Mes tickets ».'
                : "Aucun article n'est disponible pour le moment."}
            </p>
          ) : (
            <div className="mt-4 grid gap-4 lg:grid-cols-2">
              {articlesAffiches.map((article) => (
                <Link
                  key={article.id}
                  to={`/base-connaissances/${article.id}`}
                  className="flex items-start justify-between gap-3 rounded-xl border border-slate-200 bg-white p-5 hover:border-slate-300 hover:shadow-sm"
                >
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-slate-900">{article.titre}</p>
                    {article.extrait && (
                      <p className="mt-1.5 text-sm text-slate-500">
                        {extraitCourt(article.extrait)}
                      </p>
                    )}
                  </div>
                  <ChevronRight size={18} className="mt-0.5 shrink-0 text-slate-400" />
                </Link>
              ))}
            </div>
          )}
        </>
      )}
    </div>
  );
}