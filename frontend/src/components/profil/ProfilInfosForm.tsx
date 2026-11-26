import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { CalendarDays, Contact, Mail, ShieldCheck, User, Users } from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import { modifierProfil } from '../../api/profilService';
import Badge from '../common/Badge';
import BoutonAjouter from '../common/BoutonAjouter';
import EnTeteSection from '../parametres/EnTeteSection';
import { formatDateHeure } from '../../utils/date';
import { codeStatut, erreursChamps, messageErreur } from '../../utils/erreurs';
import { libellesRole } from '../../utils/roles';
import { initiales, nomComplet } from '../../utils/format';
import { classeChamp, classeLabel } from '../../utils/styles';
import type { Utilisateur } from '../../types/user';

interface FormulaireInfos {
  nom: string;
  prenom: string;
  email: string;
}

interface ProfilInfosFormProps {
  profil: Utilisateur;
  equipeNom: string | null;
  variante?: 'complet' | 'demandeur';
  onSucces: (utilisateur: Utilisateur) => void;
}

const champsConnus: string[] = ['nom', 'prenom', 'email'];

const estChampConnu = (champ: string): champ is keyof FormulaireInfos => {
  return champsConnus.includes(champ);
};

const classeChampIcone = `${classeChamp} pl-11!`;

const classeIcone =
  'pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-blue-700';

interface LigneInfoProps {
  icone: LucideIcon;
  label: string;
  children: React.ReactNode;
}

function LigneInfo({ icone: Icone, label, children }: LigneInfoProps) {
  return (
    <div className="flex items-center gap-4 py-3">
      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-blue-50 text-blue-700">
        <Icone size={20} />
      </div>
      <dt className="flex-1 font-medium text-slate-700">{label}</dt>
      <dd className="text-right font-medium text-slate-900">{children}</dd>
    </div>
  );
}

export default function ProfilInfosForm({
  profil,
  equipeNom,
  variante = 'complet',
  onSucces,
}: ProfilInfosFormProps) {
  const [erreur, setErreur] = useState<string | null>(null);
  const [succes, setSucces] = useState<boolean>(false);

  const {
    register,
    handleSubmit,
    setError,
    reset,
    formState: { errors, isSubmitting, isDirty },
  } = useForm<FormulaireInfos>({
    defaultValues: {
      nom: profil.nom,
      prenom: profil.prenom ?? '',
      email: profil.email,
    },
  });

  const onSubmit = async (data: FormulaireInfos) => {
    setErreur(null);
    setSucces(false);

    const prenom = data.prenom.trim();
    try {
      const misAJour = await modifierProfil({
        nom: data.nom.trim(),
        prenom: prenom === '' ? null : prenom,
        email: data.email.trim(),
      });
      onSucces(misAJour);
      reset({ nom: misAJour.nom, prenom: misAJour.prenom ?? '', email: misAJour.email });
      setSucces(true);
    } catch (e) {
      let champAssocie = false;
      for (const { champ, message } of erreursChamps(e)) {
        if (estChampConnu(champ)) {
          setError(champ, { message });
          champAssocie = true;
        }
      }

      if (!champAssocie && codeStatut(e) === 409) {
        setError('email', { message: messageErreur(e, 'Cet email est déjà utilisé') });
        champAssocie = true;
      }

      if (!champAssocie) {
        setErreur(messageErreur(e, "Impossible d'enregistrer vos informations."));
      }
    }
  };

  return (
    <div className="rounded-2xl bg-white p-6 shadow-md shadow-blue-900/5 ring-1 ring-slate-100">
      <EnTeteSection
        icone={User}
        titre="Mes informations"
        description="Mettez à jour vos informations personnelles"
      />

      {variante === 'demandeur' && (
        <div className="mt-5 flex items-center gap-3">
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-blue-700 text-sm font-bold text-white">
            {initiales(profil.prenom, profil.nom)}
          </div>
          <div className="min-w-0">
            <p className="truncate text-sm font-semibold text-slate-900">
              {nomComplet(profil.prenom, profil.nom)}
            </p>
            <p className="truncate text-xs text-slate-500">{profil.email}</p>
          </div>
        </div>
      )}

      <form onSubmit={handleSubmit(onSubmit)} noValidate className="mt-5 space-y-4">
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="nom" className={classeLabel}>
              Nom
            </label>
            <div className="relative">
              <User size={18} className={classeIcone} />
              <input
                id="nom"
                type="text"
                className={classeChampIcone}
                {...register('nom', {
                  required: 'Le nom est obligatoire',
                  maxLength: { value: 100, message: 'Le nom ne doit pas dépasser 100 caractères' },
                })}
              />
            </div>
            {errors.nom && <p className="mt-1 text-sm text-red-600">{errors.nom.message}</p>}
          </div>

          <div>
            <label htmlFor="prenom" className={classeLabel}>
              Prénom (facultatif)
            </label>
            <div className="relative">
              <Contact size={18} className={classeIcone} />
              <input
                id="prenom"
                type="text"
                className={classeChampIcone}
                {...register('prenom', {
                  maxLength: {
                    value: 100,
                    message: 'Le prénom ne doit pas dépasser 100 caractères',
                  },
                })}
              />
            </div>
            {errors.prenom && <p className="mt-1 text-sm text-red-600">{errors.prenom.message}</p>}
          </div>
        </div>

        <div>
          <label htmlFor="email" className={classeLabel}>
            Adresse e-mail
          </label>
          <div className="relative">
            <Mail size={18} className={classeIcone} />
            <input
              id="email"
              type="email"
              className={classeChampIcone}
              {...register('email', {
                required: "L'adresse e-mail est obligatoire",
                pattern: { value: /^\S+@\S+\.\S+$/, message: 'Adresse e-mail invalide' },
                maxLength: { value: 150, message: "L'e-mail ne doit pas dépasser 150 caractères" },
              })}
            />
          </div>
          {errors.email && <p className="mt-1 text-sm text-red-600">{errors.email.message}</p>}
        </div>

        {erreur && <p className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">{erreur}</p>}

        {succes && (
          <p className="rounded-lg bg-green-50 px-3 py-2 text-sm text-green-700">
            Vos informations ont été enregistrées.
          </p>
        )}

        <BoutonAjouter type="submit" disabled={isSubmitting || !isDirty}>
          {isSubmitting ? 'Enregistrement...' : 'Enregistrer'}
        </BoutonAjouter>
      </form>

      {(variante === 'complet' || equipeNom) && (
        <dl className="mt-6 divide-y divide-slate-100 border-t border-slate-100 text-sm">
          {variante === 'complet' && (
            <LigneInfo icone={ShieldCheck} label="Rôle">
              <Badge couleur="bleu">{libellesRole[profil.role]}</Badge>
            </LigneInfo>
          )}
          <LigneInfo icone={Users} label={variante === 'demandeur' ? 'Service' : 'Équipe'}>
            {equipeNom ?? '—'}
          </LigneInfo>
          {variante === 'complet' && (
            <LigneInfo icone={CalendarDays} label="Dernière connexion">
              {formatDateHeure(profil.derniere_activite)}
            </LigneInfo>
          )}
        </dl>
      )}
    </div>
  );
}