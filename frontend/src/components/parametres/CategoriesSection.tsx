import { useEffect, useState } from 'react';
import type { FormEvent } from 'react';
import { FolderOpen, X } from 'lucide-react';
import { creerCategorie, getCategories, supprimerCategorie } from '../../api/referentielService';
import BoutonAjouter from '../common/BoutonAjouter';
import { messageErreur } from '../../utils/erreurs';
import EnTeteSection from './EnTeteSection';
import type { Categorie } from '../../types/referentiel';

const trierParNom = (liste: Categorie[]): Categorie[] => {
  return [...liste].sort((a, b) => a.nom.localeCompare(b.nom));
};

export default function CategoriesSection() {
  const [categories, setCategories] = useState<Categorie[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [erreur, setErreur] = useState<string | null>(null);
  const [erreurAction, setErreurAction] = useState<string | null>(null);
  const [nom, setNom] = useState<string>('');
  const [ajout, setAjout] = useState<boolean>(false);

  useEffect(() => {
    const charger = async () => {
      try {
        const liste = await getCategories();
        setCategories(trierParNom(liste));
      } catch (e) {
        setErreur(messageErreur(e, 'Impossible de charger les catégories.'));
      } finally {
        setLoading(false);
      }
    };

    charger();
  }, []);

  const ajouter = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const texte = nom.trim();
    if (texte === '') {
      return;
    }

    setErreurAction(null);
    setAjout(true);
    try {
      const cree = await creerCategorie(texte);
      setCategories((prev) => trierParNom([...prev, cree]));
      setNom('');
    } catch (e) {
      setErreurAction(messageErreur(e, "Impossible d'ajouter la catégorie."));
    } finally {
      setAjout(false);
    }
  };

  const supprimer = async (categorie: Categorie) => {
    if (!window.confirm(`Supprimer la catégorie « ${categorie.nom} » ?`)) {
      return;
    }

    setErreurAction(null);
    try {
      await supprimerCategorie(categorie.id);
      setCategories((prev) => prev.filter((c) => c.id !== categorie.id));
    } catch (e) {
      setErreurAction(messageErreur(e, 'Impossible de supprimer la catégorie.'));
    }
  };

  return (
    <div className="rounded-2xl bg-white p-6 shadow-md shadow-blue-900/5 ring-1 ring-slate-100">
      <EnTeteSection
        icone={FolderOpen}
        titre="Catégories"
        description="Utilisées pour classer les tickets et les articles de la base de connaissances."
      />

      {loading && <p className="mt-4 text-sm text-slate-500">Chargement...</p>}

      {erreur && (
        <p className="mt-4 rounded-lg bg-red-50 px-4 py-3 text-sm text-red-700">{erreur}</p>
      )}

      {!loading && !erreur && (
        <>
          {categories.length === 0 ? (
            <p className="mt-4 text-sm text-slate-500">Aucune catégorie pour le moment.</p>
          ) : (
            <ul className="mt-5 flex flex-wrap gap-3">
              {categories.map((categorie) => (
                <li
                  key={categorie.id}
                  className="flex items-center gap-2 rounded-full bg-slate-100 py-2 pl-4 pr-3 text-sm text-slate-700"
                >
                  {categorie.nom}
                  <button
                    onClick={() => supprimer(categorie)}
                    title="Supprimer"
                    aria-label={`Supprimer ${categorie.nom}`}
                    className="rounded-full p-0.5 text-slate-400 hover:bg-slate-200 hover:text-red-600"
                  >
                    <X size={14} />
                  </button>
                </li>
              ))}
            </ul>
          )}

          {erreurAction && (
            <p className="mt-4 rounded-lg bg-red-50 px-4 py-3 text-sm text-red-700">
              {erreurAction}
            </p>
          )}

          <form onSubmit={ajouter} className="mt-5 flex flex-wrap items-center gap-3">
            <input
              type="text"
              value={nom}
              onChange={(e) => setNom(e.target.value)}
              maxLength={100}
              placeholder="Nouvelle catégorie"
              aria-label="Nouvelle catégorie"
              className="w-full max-w-xs rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm text-slate-700 outline-none placeholder:text-slate-500 focus:border-blue-600 focus:ring-2 focus:ring-blue-600/20"
            />
            <BoutonAjouter type="submit" disabled={ajout || nom.trim() === ''}>
              {ajout ? 'Ajout...' : 'Ajouter une catégorie'}
            </BoutonAjouter>
          </form>
        </>
      )}
    </div>
  );
}