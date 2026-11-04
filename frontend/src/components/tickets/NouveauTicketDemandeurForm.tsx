import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { creerTicket } from '../../api/ticketService';
import { envoyerPiecesJointes } from '../../api/pieceJointeService';
import { getCategories, getPriorites } from '../../api/referentielService';
import { ajouterFichiers } from '../../utils/fichiers';
import { messageErreur } from '../../utils/erreurs';
import { classeChamp, classeLabel } from '../../utils/styles';
import ZoneDepotFichiers from './ZoneDepotFichiers';
import type { Categorie, Priorite } from '../../types/referentiel';
import type { Ticket } from '../../types/ticket';

interface FormulaireTicketDemandeur {
  sujet: string;
  categorie_id: string;
  priorite_id: string;
  description: string;
}

interface NouveauTicketDemandeurFormProps {
  onSucces: (ticket: Ticket) => void;
  onAnnuler: () => void;
}

export default function NouveauTicketDemandeurForm({
  onSucces,
  onAnnuler,
}: NouveauTicketDemandeurFormProps) {
  const [categories, setCategories] = useState<Categorie[]>([]);
  const [priorites, setPriorites] = useState<Priorite[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [erreurChargement, setErreurChargement] = useState<string | null>(null);
  const [erreur, setErreur] = useState<string | null>(null);
  const [fichiers, setFichiers] = useState<File[]>([]);
  const [erreurFichiers, setErreurFichiers] = useState<string | null>(null);
  const [ticketCree, setTicketCree] = useState<Ticket | null>(null);

  const {
    register,
    handleSubmit,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm<FormulaireTicketDemandeur>({
    defaultValues: { sujet: '', categorie_id: '', priorite_id: '', description: '' },
  });

  useEffect(() => {
    const charger = async () => {
      try {
        const [listeCategories, listePriorites] = await Promise.all([
          getCategories(),
          getPriorites(),
        ]);
        setCategories(listeCategories);
        setPriorites(listePriorites);
        const moyenne = listePriorites.find((p) => p.nom.toLowerCase() === 'moyenne');
        if (moyenne) {
          setValue('priorite_id', String(moyenne.id));
        }
      } catch (e) {
        setErreurChargement(messageErreur(e, 'Impossible de charger le formulaire.'));
      } finally {
        setLoading(false);
      }
    };

    charger();
  }, [setValue]);

  const ajouter = (nouveaux: File[]) => {
    const resultat = ajouterFichiers(fichiers, nouveaux);
    setFichiers(resultat.fichiers);
    setErreurFichiers(resultat.erreur);
  };

  const retirer = (index: number) => {
    setFichiers((prev) => prev.filter((_, i) => i !== index));
    setErreurFichiers(null);
  };

  const onSubmit = async (data: FormulaireTicketDemandeur) => {
    setErreur(null);

    let ticket: Ticket;
    try {
      ticket = await creerTicket({
        sujet: data.sujet.trim(),
        description: data.description.trim(),
        priorite_id: Number(data.priorite_id),
        categorie_id: Number(data.categorie_id),
      });
    } catch (e) {
      setErreur(messageErreur(e, "Impossible d'envoyer votre demande."));
      return;
    }

    if (fichiers.length === 0) {
      onSucces(ticket);
      return;
    }

    try {
      await envoyerPiecesJointes(ticket.id, fichiers);
      onSucces(ticket);
    } catch (e) {
      setTicketCree(ticket);
      setErreur(messageErreur(e, "Les fichiers n'ont pas pu être envoyés."));
    }
  };

  if (loading) {
    return <p className="text-sm text-slate-500">Chargement...</p>;
  }

  if (erreurChargement) {
    return (
      <div className="space-y-4">
        <p className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">{erreurChargement}</p>
        <button
          type="button"
          onClick={onAnnuler}
          className="rounded-lg border border-slate-300 px-5 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50"
        >
          Fermer
        </button>
      </div>
    );
  }

  if (ticketCree) {
    return (
      <div className="space-y-4">
        <p className="rounded-lg bg-orange-50 px-3 py-2 text-sm text-orange-700">
          Votre ticket {ticketCree.numero} a bien été créé, mais l'envoi des fichiers a échoué.
          {erreur ? ` ${erreur}` : ''} Vous pourrez réessayer depuis la page du ticket.
        </p>
        <button
          type="button"
          onClick={() => onSucces(ticketCree)}
          className="rounded-lg bg-blue-700 px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-800"
        >
          Voir le ticket
        </button>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-4">
      <div className="rounded-xl bg-indigo-50 p-4">
        <p className="text-sm font-semibold text-blue-700">Pour un traitement rapide</p>
        <ul className="mt-2 space-y-1 text-sm text-slate-600">
          <li>Indiquez le message d'erreur exact.</li>
          <li>Précisez depuis quand le problème existe.</li>
          <li>Ajoutez une capture d'écran si possible.</li>
          <li>Choisissez « Haute » seulement si vous ne pouvez plus travailler.</li>
        </ul>
      </div>

      <div>
        <label htmlFor="sujet" className={classeLabel}>
          Sujet
        </label>
        <input
          id="sujet"
          type="text"
          placeholder="Résumez le problème en une phrase"
          className={classeChamp}
          {...register('sujet', {
            required: 'Le sujet est obligatoire',
            maxLength: { value: 200, message: 'Le sujet ne doit pas dépasser 200 caractères' },
          })}
        />
        {errors.sujet && <p className="mt-1 text-sm text-red-600">{errors.sujet.message}</p>}
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="categorie_id" className={classeLabel}>
            Catégorie
          </label>
          <select
            id="categorie_id"
            className={classeChamp}
            {...register('categorie_id', { required: 'La catégorie est obligatoire' })}
          >
            <option value="">Choisir…</option>
            {categories.map((c) => (
              <option key={c.id} value={c.id}>
                {c.nom}
              </option>
            ))}
          </select>
          {errors.categorie_id && (
            <p className="mt-1 text-sm text-red-600">{errors.categorie_id.message}</p>
          )}
        </div>

        <div>
          <label htmlFor="priorite_id" className={classeLabel}>
            Urgence
          </label>
          <select
            id="priorite_id"
            className={classeChamp}
            {...register('priorite_id', { required: "L'urgence est obligatoire" })}
          >
            <option value="">Choisir…</option>
            {priorites.map((p) => (
              <option key={p.id} value={p.id}>
                {p.nom}
              </option>
            ))}
          </select>
          {errors.priorite_id && (
            <p className="mt-1 text-sm text-red-600">{errors.priorite_id.message}</p>
          )}
        </div>
      </div>

      <div>
        <label htmlFor="description" className={classeLabel}>
          Description
        </label>
        <textarea
          id="description"
          rows={5}
          placeholder="Que s'est-il passé ? Depuis quand ? Un message d'erreur s'affiche-t-il ?"
          className={classeChamp}
          {...register('description', { required: 'La description est obligatoire' })}
        />
        {errors.description && (
          <p className="mt-1 text-sm text-red-600">{errors.description.message}</p>
        )}
      </div>

      <div>
        <span className={classeLabel}>Capture d'écran ou fichier (facultatif)</span>
        <div className="mt-1">
          <ZoneDepotFichiers
            fichiers={fichiers}
            onAjouter={ajouter}
            onRetirer={retirer}
            disabled={isSubmitting}
          />
        </div>
        {erreurFichiers && <p className="mt-1 text-sm text-red-600">{erreurFichiers}</p>}
        <p className="mt-1 text-xs text-slate-400">
          3 fichiers maximum, 5 Mo chacun : images, PDF ou texte.
        </p>
      </div>

      {erreur && <p className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">{erreur}</p>}

      <div className="flex gap-3 pt-2">
        <button
          type="submit"
          disabled={isSubmitting}
          className="rounded-lg bg-blue-700 px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-800 disabled:opacity-60"
        >
          {isSubmitting ? 'Envoi...' : 'Envoyer ma demande'}
        </button>
        <button
          type="button"
          onClick={onAnnuler}
          disabled={isSubmitting}
          className="rounded-lg border border-slate-300 px-5 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-60"
        >
          Annuler
        </button>
      </div>
    </form>
  );
}