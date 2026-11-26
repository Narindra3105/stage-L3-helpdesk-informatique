import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { Lock, ShieldCheck } from 'lucide-react';
import { changerMotDePasse } from '../../api/profilService';
import BoutonAjouter from '../common/BoutonAjouter';
import EnTeteSection from '../parametres/EnTeteSection';
import { codeStatut, erreursChamps, messageErreur } from '../../utils/erreurs';
import { formatDateHeure } from '../../utils/date';
import { classeChamp, classeLabel } from '../../utils/styles';
import { useAuth } from '../../hooks/useAuth';

interface FormulaireMdp {
  mdp_actuel: string;
  nouveau_mdp: string;
  confirmation: string;
}

const champsConnus: string[] = ['mdp_actuel', 'nouveau_mdp'];

const estChampConnu = (champ: string): champ is 'mdp_actuel' | 'nouveau_mdp' => {
  return champsConnus.includes(champ);
};

const classeCarte =
  'rounded-2xl bg-white p-6 shadow-md shadow-blue-900/5 ring-1 ring-slate-100';

const classeChampIcone = `${classeChamp} pl-11!`;

const classeIcone =
  'pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-blue-700';

interface MotDePasseFormProps {
  replie?: boolean;
  derniereConnexion?: string | null;
}

export default function MotDePasseForm({ replie = false, derniereConnexion }: MotDePasseFormProps) {
  const { mettreAJourToken } = useAuth();
  const [erreur, setErreur] = useState<string | null>(null);
  const [succes, setSucces] = useState<boolean>(false);
  const [afficher, setAfficher] = useState<boolean>(false);
  const [ouvert, setOuvert] = useState<boolean>(!replie);

  const {
    register,
    handleSubmit,
    setError,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<FormulaireMdp>({
    defaultValues: { mdp_actuel: '', nouveau_mdp: '', confirmation: '' },
  });

  const onSubmit = async (data: FormulaireMdp) => {
    setErreur(null);
    setSucces(false);

    try {
      const reponse = await changerMotDePasse({
        mdp_actuel: data.mdp_actuel,
        nouveau_mdp: data.nouveau_mdp,
      });
      mettreAJourToken(reponse.token);
      reset();
      setSucces(true);
      if (replie) {
        setOuvert(false);
      }
    } catch (e) {
      let champAssocie = false;
      for (const { champ, message } of erreursChamps(e)) {
        if (estChampConnu(champ)) {
          setError(champ, { message });
          champAssocie = true;
        }
      }

      if (!champAssocie && codeStatut(e) === 400) {
        setError('mdp_actuel', { message: messageErreur(e, 'Mot de passe incorrect') });
        champAssocie = true;
      }

      if (!champAssocie) {
        setErreur(messageErreur(e, 'Impossible de modifier le mot de passe.'));
      }
    }
  };

  const typeChamp = afficher ? 'text' : 'password';

  const annuler = () => {
    reset();
    setErreur(null);
    setOuvert(false);
  };

  if (!ouvert) {
    return (
      <div className={classeCarte}>
        <EnTeteSection
          icone={ShieldCheck}
          titre="Sécurité"
          description="Gérez vos options de sécurité"
        />

        {succes && (
          <p className="mt-4 rounded-lg bg-green-50 px-3 py-2 text-sm text-green-700">
            Votre mot de passe a été modifié.
          </p>
        )}

        <dl className="mt-4 divide-y divide-slate-100 text-sm">
          <div className="flex items-center justify-between py-2.5">
            <dt className="text-slate-500">Mot de passe</dt>
            <dd className="flex items-center gap-4">
              <span className="text-slate-900">••••••••</span>
              <button
                type="button"
                onClick={() => {
                  setSucces(false);
                  setOuvert(true);
                }}
                className="font-medium text-blue-700 hover:underline"
              >
                Modifier
              </button>
            </dd>
          </div>
          {derniereConnexion !== undefined && (
            <div className="flex justify-between py-2.5">
              <dt className="text-slate-500">Dernière connexion</dt>
              <dd className="font-medium text-slate-900">{formatDateHeure(derniereConnexion)}</dd>
            </div>
          )}
        </dl>
      </div>
    );
  }

  return (
    <div className={classeCarte}>
      <EnTeteSection
        icone={ShieldCheck}
        titre="Sécurité"
        description="Gérez vos options de sécurité"
      />

      <form onSubmit={handleSubmit(onSubmit)} noValidate className="mt-5 space-y-4">
        <div>
          <label htmlFor="mdp_actuel" className={classeLabel}>
            Mot de passe actuel
          </label>
          <div className="relative">
            <Lock size={18} className={classeIcone} />
            <input
              id="mdp_actuel"
              type={typeChamp}
              autoComplete="current-password"
              className={classeChampIcone}
              {...register('mdp_actuel', { required: 'Le mot de passe actuel est obligatoire' })}
            />
          </div>
          {errors.mdp_actuel && (
            <p className="mt-1 text-sm text-red-600">{errors.mdp_actuel.message}</p>
          )}
        </div>

        <div>
          <label htmlFor="nouveau_mdp" className={classeLabel}>
            Nouveau mot de passe
          </label>
          <div className="relative">
            <Lock size={18} className={classeIcone} />
            <input
              id="nouveau_mdp"
              type={typeChamp}
              autoComplete="new-password"
              className={classeChampIcone}
              {...register('nouveau_mdp', {
                required: 'Le nouveau mot de passe est obligatoire',
                minLength: { value: 8, message: 'Au moins 8 caractères' },
                maxLength: { value: 72, message: 'Au plus 72 caractères' },
                validate: (valeur, valeurs) =>
                  valeur !== valeurs.mdp_actuel || "Il doit être différent de l'actuel",
              })}
            />
          </div>
          {errors.nouveau_mdp && (
            <p className="mt-1 text-sm text-red-600">{errors.nouveau_mdp.message}</p>
          )}
        </div>

        <div>
          <label htmlFor="confirmation" className={classeLabel}>
            Confirmer le nouveau mot de passe
          </label>
          <div className="relative">
            <Lock size={18} className={classeIcone} />
            <input
              id="confirmation"
              type={typeChamp}
              autoComplete="new-password"
              className={classeChampIcone}
              {...register('confirmation', {
                required: 'Veuillez confirmer le mot de passe',
                validate: (valeur, valeurs) =>
                  valeur === valeurs.nouveau_mdp || 'Les deux mots de passe ne correspondent pas',
              })}
            />
          </div>
          {errors.confirmation && (
            <p className="mt-1 text-sm text-red-600">{errors.confirmation.message}</p>
          )}
        </div>

        <label className="flex items-center gap-2 text-sm text-slate-600">
          <input
            type="checkbox"
            checked={afficher}
            onChange={(e) => setAfficher(e.target.checked)}
            className="h-4 w-4 accent-blue-700"
          />
          Afficher les mots de passe
        </label>

        {erreur && <p className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">{erreur}</p>}

        {succes && (
          <p className="rounded-lg bg-green-50 px-3 py-2 text-sm text-green-700">
            Votre mot de passe a été modifié.
          </p>
        )}

        <div className="flex flex-wrap gap-3">
          <BoutonAjouter type="submit" disabled={isSubmitting}>
            {isSubmitting ? 'Enregistrement...' : 'Modifier le mot de passe'}
          </BoutonAjouter>
          {replie && (
            <button
              type="button"
              onClick={annuler}
              disabled={isSubmitting}
              className="rounded-xl border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-60"
            >
              Annuler
            </button>
          )}
        </div>
      </form>
    </div>
  );
}